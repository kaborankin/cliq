import { Product } from './api';

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id?: number;
  products?: number[]; // Keep products as number[] in Category
}

export interface CategoryWithProducts extends Omit<Category, 'products'> {
  products: Product[]; // Override products to be Product[] in CategoryWithProducts
}
