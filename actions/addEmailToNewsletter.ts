// actions/addEmailToNewsletter.ts
"use server";
import connectDb from '@/lib/mongodb';

export async function addEmailToNewsletter(email: string): Promise<{ success: boolean; message: string }> {
  try {
    const client = await connectDb(); // Call and await connectDb
    const db = client.db();
    const newsletter = db.collection('newsletter');
    const existingEmail = await newsletter.findOne({ email });

    if (existingEmail) {
      return { success: false, message: 'You are already subscribed.' };
    }

    await newsletter.insertOne({ email, subscribedAt: new Date() });

    return { success: true, message: 'Successfully subscribed!' };
  } catch (error: any) {
    console.error('Newsletter subscription error:', error);
    return { success: false, message: error.message || 'Failed to subscribe to newsletter' }
  }
}