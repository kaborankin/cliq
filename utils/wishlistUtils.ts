import { Product } from '@/types/Product';
import { WishlistItem } from '@/types/WishlistItem';
import { getProductById } from '@/actions/getAllProducts'; // Import the server action

// Cache for products to reduce API calls
const productCache: Record<string, Product> = {};

/**
 * Fetches a single product by ID
 */
export async function getProductDetails(id: string): Promise<WishlistItem> {
  try {
    // Check if product is in cache first
    if (!productCache[id]) {
      // Use the server action instead of direct fetch
      const product = await getProductById(id);
      
      if (!product) {
        throw new Error(`Failed to fetch product with ID: ${id}`);
      }
      
      productCache[id] = product;
    }
    
    const product = productCache[id];
    
    // Transform product to WishlistItem format
    return {
      id: String(product.id),
      name: product.name || `Product ${id}`,
      price: product.sync_variants?.[0]?.retail_price 
        ? `£${parseFloat(product.sync_variants[0].retail_price).toFixed(2)}` 
        : 'Price unavailable',
      image: product.thumbnail || '/placeholder.jpg',
      productData: product
    };
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    
    // Return fallback data if fetch fails
    return {
      id,
      name: `Product ${id}`,
      price: 'Price unavailable',
      image: '/placeholder.jpg'
    };
  }
}

/**
 * Gets all wishlist items from localStorage and fetches their details
 */
export async function getWishlistItems(): Promise<WishlistItem[]> {
  if (typeof window === 'undefined') {
    return []; // Server-side rendering safety check
  }
  
  try {
    const storedWishlist = localStorage.getItem('wishlist') || '[]';
    const wishlistIds = JSON.parse(storedWishlist);
    
    if (wishlistIds.length === 0) {
      return [];
    }
    
    // Fetch details for each product ID in parallel
    const items = await Promise.all(
      wishlistIds.map((id: string) => getProductDetails(id))
    );
    
    return items;
  } catch (error) {
    console.error('Error getting wishlist items:', error);
    return [];
  }
}

/**
 * Adds a product to the wishlist
 */
export function addToWishlist(productId: string | number): void {
  if (typeof window === 'undefined') {
    return; // Server-side rendering safety check
  }
  
  const id = String(productId);
  const storedWishlist = localStorage.getItem('wishlist') || '[]';
  const wishlistIds = JSON.parse(storedWishlist);
  
  if (!wishlistIds.includes(id)) {
    wishlistIds.push(id);
    localStorage.setItem('wishlist', JSON.stringify(wishlistIds));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('storage'));
  }
}

/**
 * Removes a product from the wishlist
 */
export function removeFromWishlist(productId: string | number): void {
  if (typeof window === 'undefined') {
    return; // Server-side rendering safety check
  }
  
  const id = String(productId);
  const storedWishlist = localStorage.getItem('wishlist') || '[]';
  const wishlistIds = JSON.parse(storedWishlist);
  
  const updatedWishlist = wishlistIds.filter((itemId: string) => itemId !== id);
  localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
  
  // Dispatch event to notify other components
  window.dispatchEvent(new Event('storage'));
}

/**
 * Checks if a product is in the wishlist
 */
export function isInWishlist(productId: string | number): boolean {
  if (typeof window === 'undefined') {
    return false; // Server-side rendering safety check
  }
  
  const id = String(productId);
  const storedWishlist = localStorage.getItem('wishlist') || '[]';
  const wishlistIds = JSON.parse(storedWishlist);
  
  return wishlistIds.includes(id);
}
