import mongoose, { Model } from 'mongoose'; // Import Model type
import dbConnect from '@/lib/dbConnect';

// Define schema for analytics
interface IChatAnalytics extends mongoose.Document {
  question: string;
  normalizedQuestion: string;
  category: string;
  count: number;
  lastAsked: Date;
}

// Define interface for the return type of analytics queries
interface QuestionAnalytics {
  _id: mongoose.Types.ObjectId;
  question: string;
  normalizedQuestion: string;
  category: string;
  count: number;
  lastAsked: Date;
}

// Define the schema
const ChatAnalyticsSchema = new mongoose.Schema<IChatAnalytics>({
  question: { type: String, required: true },
  normalizedQuestion: { type: String, required: true, index: true },
  category: { type: String, required: true, index: true },
  count: { type: Number, default: 1 },
  lastAsked: { type: Date, default: Date.now }
});

// Prevent model overwrite error by checking mongoose.models
const ChatAnalytics: Model<IChatAnalytics> = mongoose.models.ChatAnalytics || mongoose.model<IChatAnalytics>('ChatAnalytics', ChatAnalyticsSchema);

// Categories for questions
const QUESTION_CATEGORIES = [
  { name: 'shipping', keywords: ['shipping', 'delivery', 'arrive', 'send', 'track'] },
  { name: 'returns', keywords: ['return', 'refund', 'exchange', 'money back'] },
  { name: 'product', keywords: ['product', 'item', 'cartridge', 'game', 'console'] },
  { name: 'payment', keywords: ['payment', 'pay', 'card', 'checkout', 'money', 'price'] },
  { name: 'account', keywords: ['account', 'login', 'register', 'password', 'sign'] },
  { name: 'other', keywords: [] } // Default category
];

/**
 * Categorize a question based on keywords
 */
export const categorizeQuestion = (question: string): string => {
  const lowercaseQuestion = question.toLowerCase();
  
  for (const category of QUESTION_CATEGORIES) {
    if (category.keywords.some(keyword => lowercaseQuestion.includes(keyword))) {
      return category.name;
    }
  }
  
  return 'other';
};

/**
 * Track a question for analytics
 */
export const trackQuestion = async (question: string, normalizedQuestion: string): Promise<void> => {
  try {
    await dbConnect();
    
    const category = categorizeQuestion(question);
    
    // Update or create analytics record
    await ChatAnalytics.findOneAndUpdate(
      { normalizedQuestion },
      { 
        $inc: { count: 1 },
        $set: { 
          lastAsked: new Date(),
          question: question.length < normalizedQuestion.length ? question : normalizedQuestion,
          category 
        }
      },
      { upsert: true }
    );
  } catch (error) {
    console.error('Error tracking question:', error);
  }
};

/**
 * Get the most common questions
 */
export const getTopQuestions = async (limit = 10): Promise<QuestionAnalytics[]> => {
  try {
    await dbConnect();
    // Explicitly cast the result of .lean() using a double cast
    const results = await ChatAnalytics.find({})
      .sort({ count: -1 })
      .limit(limit)
      .lean() as unknown as QuestionAnalytics[]; // Double cast here
    return results;
  } catch (error) {
    console.error('Error getting top questions:', error);
    return [];
  }
};

/**
 * Get questions by category
 */
export const getQuestionsByCategory = async (category: string, limit = 10): Promise<QuestionAnalytics[]> => {
  try {
    await dbConnect();
    // Explicitly cast the result of .lean() using a double cast
    const results = await ChatAnalytics.find({ category })
      .sort({ count: -1 })
      .limit(limit)
      .lean() as unknown as QuestionAnalytics[]; // Double cast here
    return results;
  } catch (error) {
    console.error(`Error getting ${category} questions:`, error);
    return [];
  }
};
