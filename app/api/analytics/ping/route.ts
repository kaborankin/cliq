import { NextResponse } from 'next/server';

// Store active sessions with expiration
// In a production app, this would use a database or Redis
type SessionData = {
  pageId: string;
  timestamp: string;
  sessionId: string;
};

const ACTIVE_THRESHOLD = 2 * 60 * 1000; // 2 minutes in milliseconds
let activeSessions: SessionData[] = [];

// Clean up expired sessions
function cleanupSessions() {
  const now = Date.now();
  activeSessions = activeSessions.filter((session) => {
    const sessionTime = new Date(session.timestamp).getTime();
    return now - sessionTime < ACTIVE_THRESHOLD;
  });
}

export async function POST(request: Request) {
  try {
    // Clean up expired sessions first
    cleanupSessions();
    
    // Process the new ping with better error handling
    let pageId, timestamp, sessionId;
    
    try {
      // Parse JSON with explicit error handling
      const body = await request.text();
      
      if (!body || body.trim() === '') {
        throw new Error('Empty request body');
      }
      
      const data = JSON.parse(body);
      
      // Validate required fields
      if (!data.pageId || !data.sessionId) {
        throw new Error('Missing required fields: pageId or sessionId');
      }
      
      pageId = data.pageId;
      timestamp = data.timestamp || new Date().toISOString();
      sessionId = data.sessionId;
      
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      return NextResponse.json(
        { success: false, error: 'Invalid request format' },
        { status: 400 }
      );
    }

    // Update or add the session
    const existingSessionIndex = activeSessions.findIndex(
      (s) => s.sessionId === sessionId && s.pageId === pageId
    );

    if (existingSessionIndex >= 0) {
      // Update existing session timestamp
      activeSessions[existingSessionIndex].timestamp = timestamp;
    } else {
      // Add new session
      activeSessions.push({ pageId, timestamp, sessionId });
    }

    // Count active users on this page
    const activeUsers = activeSessions.filter(
      (session) => session.pageId === pageId
    ).length;

    // In a real app, you might log this data to your analytics system
    // logToAnalytics({ pageId, activeUsers, timestamp });

    return NextResponse.json({ 
      activeUsers,
      success: true 
    });
  } catch (error) {
    console.error('Error processing ping:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process ping' },
      { status: 500 }
    );
  }
}

export const revalidate = 0; // Disable caching for this endpoint
