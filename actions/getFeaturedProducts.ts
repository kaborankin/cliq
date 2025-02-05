import { Product } from '@/types/Product';
import { getAllProducts } from "@/actions/getAllProducts";

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const allProducts = await getAllProducts();    
    // Sort by most recent and take first 5
    // You can modify this logic to use different criteria
    const featuredProducts = allProducts
    .sort((a, b) => {
      if (a.id < b.id) return -1;
      if (a.id > b.id) return 1;
      return 0;
    })
    .slice(0, 4);
    
    return featuredProducts;
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
}