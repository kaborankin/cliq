// app/api/reviews/clear/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Review from '@/models/review';

export async function DELETE(request: Request) {
    await dbConnect();
    const { searchParams } = new URL(request.url)
    const productIdStr = searchParams.get('productId');

    if (!productIdStr || isNaN(Number(productIdStr))) {
        return NextResponse.json({ message: "Invalid productId" }, { status: 400 });
    }

    const productId = Number(productIdStr);

    try {
        await Review.deleteMany({ productId }); // Delete all reviews for this productId

        return NextResponse.json({ message: "Reviews cleared successfully" }, { status: 200 });

    } catch (error: unknown) {  // Changed 'any' to 'unknown'
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error("Error clearing reviews:", error);
        return NextResponse.json({ message: "Failed to clear reviews", error: errorMessage }, { status: 500 });
    }
}