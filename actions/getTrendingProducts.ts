import { Product } from '@/types/Product';
import dynamic from 'next/dynamic';
import { getAllProducts } from "@/actions/getAllProducts";

export async function getTrendingProducts(): Promise<Product[]> {
    try {
        const allProducts = await getAllProducts();    

       // Sort by most recent (assuming IDs are sequential) and take the last 4
        const trendingProducts = allProducts
            .sort((a, b) => {
                // Compare ids as numbers to assume they are sequential IDs.
               const idA = Number(a.id);
               const idB = Number(b.id);
                if (idA > idB) return -1;
                if (idA < idB) return 1;
                return 0
            })
            .slice(0, 4);

        return trendingProducts;
    } catch (error) {
        console.error('Error fetching trending products:', error);
        return [];
    }
}