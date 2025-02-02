// src/actions/getId.ts
"use server"
import { Product } from "@/types/Product";
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from "@/lib/fetchWithRevalidate";

export default async function getIds() {
  const API_KEY = process.env.NEXT_PUBLIC_PRINTFUL_API_KEY;
  const API_URL = 'https://api.printful.com';
  const url = `${API_URL}/store/products`;

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch data');
  }

  const data = await res.json();
  const products: Product[] = data.result; // Removed await here

  return products.map(product => ({ id: product.id.toString() }));
}