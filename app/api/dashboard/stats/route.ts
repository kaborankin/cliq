// app/api/dashboard/stats/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Simulate fetching dashboard stats (replace with actual data fetching)
    const stats = {
      totalOrders: 75,
      averageOrderValue: 150,
      newCustomers: 20,
      orderChange: 10
    };
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { message: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}