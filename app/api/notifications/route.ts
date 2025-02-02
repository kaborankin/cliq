// app/api/notifications/route.ts
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    // Simulate fetching notifications
    const notifications = [
      {
        id: uuidv4(),
        title: 'New Order',
        message: 'A new order has been placed',
        type: 'order',
        timestamp: new Date().toISOString(),
      },
      {
        id: uuidv4(),
        title: 'Low Stock Alert',
        message: 'Product X is running low on stock',
        type: 'alert',
          timestamp: new Date().toISOString()
      },
        {
            id: uuidv4(),
            title: 'System Update',
            message: 'System has been updated',
            type: 'system',
            timestamp: new Date().toISOString()
        }
    ];

    return NextResponse.json({ notifications });
  } catch (error) {
      console.error('Error fetching notifications:', error);
    return NextResponse.json({ message: 'Failed to fetch notifications' }, { status: 500 });
  }
}