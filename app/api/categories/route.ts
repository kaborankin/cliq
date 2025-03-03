// app/api/categories/route.ts
import { getCategories } from '@/actions/getCategories'; // Adjust path if needed
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const categories = await getCategories();
        return NextResponse.json(categories);
    } catch (error) {
        console.error("Error in GET /api/categories:", error);
        return new NextResponse(JSON.stringify({ message: "Failed to fetch categories" }), {
            status: 500,
            headers: {
                "Content-Type": "application/json"
            }
        });
    }
}