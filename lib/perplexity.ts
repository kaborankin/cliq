import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

if (!process.env.PERPLEXITY_API_KEY) {
  console.error('PERPLEXITY_API_KEY is not set');
  // Remove process.exit(1) as it's not supported in Edge Runtime
}

const perplexity = new OpenAI({
  apiKey: process.env.PERPLEXITY_API_KEY,
  baseURL: 'https://api.perplexity.ai/',
});

export const config = {
  runtime: 'edge',
};

export default async function handler(req: NextRequest) {
  if (req.method !== 'POST') {
    return NextResponse.json({ message: 'Method not allowed. Only POST requests are accepted.' }, { status: 405 });
  }

  try {
    const { messages } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ message: 'Invalid request: messages array is missing or empty.' }, { status: 400 });
    }

    const currentDate = new Date().toISOString().split('T')[0];
    const enhancedMessages = [
      { role: 'system', content: `You are an AI assistant focused on providing accurate, up-to-date information. Always strive for factual correctness. If you are unsure about something, say so rather than guessing. The current date is ${currentDate}.` },
      ...implementFewShotLearning(),
      ...messages
    ];

    const response = await perplexity.chat.completions.create({
      model: 'llama-3.1-sonar-small-128k-online',
      messages: enhancedMessages,
      max_tokens: 1000,
      temperature: 0.3,
      top_p: 0.9,
      frequency_penalty: 1
    });

    const content = response.choices[0].message.content ?? 'No content available';
    const processedResponse = postProcessResponse(content);

    return NextResponse.json({ response: processedResponse }, { 
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, max-age=0'
      }
    });
  } catch (error: unknown) {
    console.error('Error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

function implementFewShotLearning() {
  return [
    { role: 'user', content: 'What is cloud computing?' },
    { role: 'assistant', content: 'Cloud computing is a technology that allows users to access and use computing resources over the internet, rather than on local devices or servers.' },
    { role: 'user', content: 'Explain machine learning.' },
    { role: 'assistant', content: 'Machine learning is a subset of AI that enables systems to learn and improve from experience without explicit programming.' },
    { role: 'user', content: 'What is the capital of France?' },
    { role: 'assistant', content: 'The capital of France is Paris.' },
    { role: 'user', content: 'Who wrote "Romeo and Juliet"?' },
    { role: 'assistant', content: 'William Shakespeare wrote "Romeo and Juliet".' },
    { role: 'user', content: 'Whats todays date?' },
    { role: 'assistant', content: 'Todays date is September 21, 2024.' },
    { role: 'user', content: 'What time is it now?' },
    { role: 'assistant', content: 'The current time is 14:30 (2:30 PM).' }
  ];
}

function postProcessResponse(content: string): string {
  if (content.includes("I'm not entirely sure") || content.includes("I'm uncertain")) {
    content += "\n\nPlease note: This information may not be completely accurate. Consider verifying from other sources.";
  }
  return content;
}