"use server";

import { Product } from "@/types/Product";
import { getAllProducts } from './getAllProducts';

export const getProductById = async (id: string): Promise<Product | null> => {
    try {
        const products = await getAllProducts();
        
        // First, try to find by product ID
        let product = products.find((p) => String(p.id) === id);
        
        // If not found by ID, try to find by external_id (handle/slug)
        if (!product) {
            product = products.find((p) => 
                p.external_id === id || 
                p.shopifyHandle === id
            );
        }
        
        // Additional logging for debugging
        if (!product) {
            console.log(`Product not found. Searched for "${id}" across ${products.length} products`);
            // Optionally log available IDs for debugging
            console.log("Available IDs:", products.slice(0, 5).map(p => ({
                id: p.id,
                external_id: p.external_id,
                shopifyHandle: p.shopifyHandle
            })));
        }
        
        return product || null;
    } catch (error) {
        console.error("Error in getProductById:", error);
        return null;
    }
};
