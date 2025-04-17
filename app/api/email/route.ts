import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/utils/email';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, subject, text, html } = body;
    
    if (!to) {
      return NextResponse.json({ error: 'Recipient email is required' }, { status: 400 });
    }
    
    if (!subject) {
      return NextResponse.json({ error: 'Email subject is required' }, { status: 400 });
    }
    
    if (!text && !html) {
      return NextResponse.json({ error: 'Email body (text or html) is required' }, { status: 400 });
    }
    
    // Log email configuration status
    console.log('Email configuration check:', {
      EMAIL_SERVER_HOST: Boolean(process.env.EMAIL_SERVER_HOST),
      EMAIL_SERVER_USER: Boolean(process.env.EMAIL_SERVER_USER),
      EMAIL_SERVER_PASSWORD: Boolean(process.env.EMAIL_SERVER_PASSWORD),
      EMAIL_SERVER_PORT: Boolean(process.env.EMAIL_SERVER_PORT)
    });
    
    const result = await sendEmail({ to, subject, text, html });
    
    if (!result) {
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in email API:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
