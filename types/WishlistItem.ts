import { Product } from './Product';

export interface WishlistItem {
  id: string;
  name: string;
  price: string;
  image: string;
  productData?: Product; // Optional full product data if available
}
