import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dbConnect from '@/lib/dbConnect';
import { getAllProducts } from '@/actions/getAllProducts';
import Conversation from '@/models/conversation';
import { 
  getCachedResponse, 
  normalizeQuestion,
  recordCacheHit,
  recordCacheMiss
} from '@/lib/utils/cacheUtils';
import { trackQuestion, categorizeQuestion } from '@/lib/utils/chatAnalytics';
import { getStoreContent } from '@/lib/utils/pageContent';

// Updated Gemini API configuration with proper version handling
// Try using the newer 'v1' model endpoint instead of 'v1beta'
const geminiApiKey = process.env.GOOGLE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(geminiApiKey);

// Define model name constants - try both the standard and alternative model names
const PRIMARY_MODEL = 'models/gemini-1.5-pro'; // Include 'models/' prefix and use the correct model
const FALLBACK_MODEL = 'models/gemini-pro'; // Use gemini-pro as fallback

// Define interfaces for conversation messages
interface ConversationMessage {
  role: 'user' | 'system' | 'model';
  parts: Array<{ text: string }>;
}

// Define the shape of our conversation history
type ConversationHistory = ConversationMessage[];

// In-memory conversation history as a fallback
const conversationHistory: Map<string, ConversationHistory> = new Map();

// Cache of popular products - refreshed periodically
let productCatalogCache: string = '';
let lastProductCacheTime: number = 0;
const PRODUCT_CACHE_TTL = 3600000; // 1 hour in milliseconds

// Get product catalog information
async function getProductCatalog(): Promise<string> {
  // Check if we have a fresh cache
  const now = Date.now();
  if (productCatalogCache && now - lastProductCacheTime < PRODUCT_CACHE_TTL) {
    return productCatalogCache;
  }
  
  try {
    // Fetch products
    const products = await getAllProducts();
    
    // Get the top 20 products to include in the prompt
    const popularProducts = products
      .slice(0, 20)
      .map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.categorySlug || 'N/A',
        description: p.description?.substring(0, 100) || 'N/A'
      }));
    
    // Create product catalog text
    const catalog = `
Popular Products:
${popularProducts.map(p => 
  `- ${p.name}: £${typeof p.price === 'number' ? p.price.toFixed(2) : p.price} - ${p.description}`
).join('\n')}

Product Categories: ${Array.from(new Set(products.map(p => p.categorySlug).filter(Boolean))).join(', ')}
    `;
    
    // Cache the result
    productCatalogCache = catalog;
    lastProductCacheTime = now;
    
    return catalog;
  } catch (error) {
    console.error('Failed to get product catalog:', error);
    return 'Product information unavailable at this time.';
  }
}

// Base system prompt
const getSystemPrompt = async (): Promise<string> => {
  // Get product catalog and store content
  const [productCatalog, storeContent] = await Promise.all([
    getProductCatalog(),
    getStoreContent()
  ]);
  
  return `You are a helpful customer service assistant for PrimeDep, an online retro gaming store. 
Your name is RetroHelper.

Your responsibilities are:
1. Help customers find products
2. Answer questions about shipping, delivery, and returns
3. Assist with order status inquiries
4. Provide information about retro gaming products
5. Be friendly, helpful, and concise

Store policies:
- Returns accepted within 30 days with original packaging
- Free shipping on orders over £10
- International shipping available to most countries
- We sell authentic retro game cartridges and nostalgic tech gear

${productCatalog}

RETURNS POLICY:
${storeContent.returns}

FREQUENTLY ASKED QUESTIONS:
${storeContent.faq}

ABOUT US:
${storeContent.aboutUs}

Always be polite and helpful. If you don't know an answer, suggest contacting support@primedep.com for specific order inquiries.`;
};

export async function POST(request: Request) {
  try {
    // Extract request data
    const { message, sessionId = 'default', metadata = {} } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }
    
    // Normalize the question for caching
    const normalizedQuestion = normalizeQuestion(message);
    
    // Check cache for common questions
    const cachedResponse = await getCachedResponse(message);
    if (cachedResponse) {
      // Track cache hit
      await recordCacheHit();
      
      // Track the question for analytics (even when cached)
      await trackQuestion(message, normalizedQuestion);
      
      // Store in conversation history if needed
      await storeConversationInDb(sessionId, message, cachedResponse, metadata);
      
      // Return the cached response
      return NextResponse.json({ response: cachedResponse });
    }
    
    // Track cache miss
    await recordCacheMiss();
    
    // Get or initialize conversation history
    const history = await getConversationHistory(sessionId);
    
    // Add user message to history
    history.push({ role: 'user', parts: [{ text: message }] });
    
    // Get system prompt with product information
    const systemPrompt = await getSystemPrompt();
    
    // Use fallback approach for chat generation
    try {
      // Try using a more direct approach without chat history to reduce complexity
      const model = genAI.getGenerativeModel({ model: PRIMARY_MODEL, generationConfig: {
        temperature: 0.9,
        topK: 40,
        topP: 0.8,
        maxOutputTokens: 2048
      } });

      try {
        // First attempt - try with the primary model in standard format
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: `[SYSTEM INSTRUCTIONS]: ${systemPrompt}` }] },
          { role: 'model', parts: [{ text: 'I understand and will follow these instructions.' }] },
          { role: 'user', parts: [{ text: message }] }]
        });

        const response = result.response.text();

        // Process and return response
        await storeConversationInDb(sessionId, message, response, metadata);
        return NextResponse.json({ response });
      } catch (primaryError) {
        console.warn('Primary model error:', primaryError);

        // Try fallback model
        try {
          const fallbackModel = genAI.getGenerativeModel({ model: FALLBACK_MODEL, generationConfig: {
            temperature: 0.7,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 1024
          } });
          const result = await fallbackModel.generateContent({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser question: ${message}` }] }]
          });

          const response = result.response.text();

          // Process and return response
          await storeConversationInDb(sessionId, message, response, metadata);
          return NextResponse.json({ response });
        } catch (fallbackError) {
          console.error('Fallback model error:', fallbackError);
          throw fallbackError;
        }
      }
    } catch (error) {
      console.error('Gemini content generation error:', error);

      // Ultimate fallback - use a canned response
      const fallbackResponse = "I'm sorry, I'm having trouble connecting to my knowledge base right now. " +
        "Please try again later or contact support@primedep.com for immediate assistance with your inquiry.";

      await storeConversationInDb(sessionId, message, fallbackResponse, metadata);
      return NextResponse.json({ response: fallbackResponse });
    }
  } catch (error: unknown) {
    console.error('Gemini API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate response' },
      { status: 500 }
    );
  }
}

// Helper to get conversation history
async function getConversationHistory(sessionId: string): Promise<ConversationHistory> {
  try {
    // Try to get from MongoDB first
    await dbConnect();
    const conversation = await Conversation.findOne({ sessionId });
    
    if (conversation) {
      // Convert from MongoDB format to Gemini format
      return conversation.messages.map((msg: { role: string; content: string }) => ({
        role: msg.role === 'system' || msg.role === 'user' ? msg.role : 'model',
        parts: [{ text: msg.content }]
      }));
    }
    
    // Fallback to in-memory
    if (!conversationHistory.has(sessionId)) {
      conversationHistory.set(sessionId, []);
    }
    
    return conversationHistory.get(sessionId) || [];
  } catch (error) {
    console.error('Error retrieving conversation history:', error);
    // Fallback to in-memory or empty array
    return conversationHistory.get(sessionId) || [];
  }
}

// Helper to store conversation in MongoDB
async function storeConversationInDb(
  sessionId: string, 
  userMessage: string, 
  botResponse: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  try {
    await dbConnect();
    
    // Convert to MongoDB format
    const userMsg = { role: 'user', content: userMessage, timestamp: new Date() };
    const botMsg = { role: 'model', content: botResponse, timestamp: new Date() };
    
    // Update or create conversation document
    await Conversation.findOneAndUpdate(
      { sessionId },
      { 
        $push: { 
          messages: { 
            $each: [userMsg, botMsg] 
          } 
        },
        $set: { 
          lastActivity: new Date(),
          metadata: {
            ...metadata,
            lastUserMessage: userMessage,
            lastBotResponse: botResponse,
            messageCategory: categorizeQuestion(userMessage)
          }
        },
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error('Error storing conversation:', error);
    // Fallback to in-memory
    if (!conversationHistory.has(sessionId)) {
      conversationHistory.set(sessionId, []);
    }
    conversationHistory.get(sessionId)?.push(
      { role: 'user', parts: [{ text: userMessage }] },
      { role: 'model', parts: [{ text: botResponse }] }
    );
  }
}

export const revalidate = 0; // Disable caching for this endpoint
