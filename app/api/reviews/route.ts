// app/api/reviews/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Review from '@/models/review';

export async function GET(request: Request) {
    await dbConnect();
    const { searchParams } = new URL(request.url)
    const productIdStr = searchParams.get('productId');

    if (!productIdStr || isNaN(Number(productIdStr))) {
        return NextResponse.json({ message: "Invalid productId" }, { status: 400 });
    }

    const productId = Number(productIdStr);

    try {
        const reviews = await Review.find({ productId }).sort({ createdAt: -1 });

        return NextResponse.json({
            reviews
        }, { status: 200 });

    } catch (error: unknown) {  // Changed 'any' to 'unknown'
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error("Error fetching reviews:", error);
        return NextResponse.json({ message: "Failed to get reviews", error: errorMessage }, { status: 500 });
    }

}

export async function POST(request: Request) {
    await dbConnect();

    try {
        const { rating, text, images, productId, email } = await request.json();
        
        // Ensure the email field is provided by the client
        if (!email) {
            return new Response("Email is required", { status: 400 });
        }

        const newReview = await Review.create({
            rating,
            text,
            images,
            productId,
            email
        });

        return NextResponse.json(newReview, { status: 200 });

    } catch (error: unknown) { // Changed 'any' to 'unknown'
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error("Error creating review:", error);
        return NextResponse.json({ message: "Failed to create review", error: errorMessage }, { status: 500 });
    }
}