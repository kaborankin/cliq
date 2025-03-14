// components/product/ProductCard.tsx
"use client";
import { Product } from '@/types/Product';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Image from "next/image";
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import Wishlist from "@/components/Wishlist";
import { useShopifyOrders } from '@/hooks/useShopifyOrders';
import { useToast } from '@/components/ui/use-toast';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { updateInventory, isLoading } = useShopifyOrders();
  const { toast } = useToast();
  const price = product.sync_variants?.[0]?.retail_price || product.price || '0';
  const currency = product.sync_variants?.[0]?.currency || 'GBP';
  const imageUrl = product.sync_product?.thumbnail_url || product.thumbnail;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    try {
      // First, check inventory
      await updateInventory([
        {
          variantId: String(product.variant_id),
          quantity: -1 // Check one item
        }
      ]);

      const priceInPounds = parseFloat(price);
      const item = {
        ...product,
        variant_id: product.variant_id ?? 0,
        price: priceInPounds.toFixed(2),
      };

      addToCart(item);
      
      // Show success toast
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
      });

      // Track event
      window.dataLayer?.push({
        event: 'addToCart',
        productName: product.name,
        productId: product.id,
        productPrice: price,
      });
    } catch {
      // Show error toast
      toast({
        title: "Error",
        description: "Could not add item to cart",
        variant: "destructive",
      });
    }
  };

  if (!product) {
    return <div className="rounded-lg bg-gray-100 p-4">Product not found</div>;
  }

  return (
    <Link href={`/products/${product.external_id}`}>
      <Card className="overflow-hidden relative group">
        <CardContent className="p-0">
          {/* Add consistent aspect ratio wrapper */}
          <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
            <Image
              width={300}
              height={300}
              alt={`Product thumbnail of ${product.name}`}
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              src={imageUrl}
              priority
            />
            {/* Position wishlist button absolutely within the image container */}
            <div className="absolute top-2 right-2 z-10">
              <Wishlist productId={String(product.id)} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="text-sm flex flex-col justify-between">
          <b>{product.name}</b>
          <p className="text-current">£{parseFloat(price).toFixed(2)} {currency}</p>
          <button
            onClick={handleAddToCart}
            disabled={isLoading}
            className={`bg-primary text-white px-4 py-2 mt-2 rounded-md 
              ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-dark'}
            `}
          >
            {isLoading ? (
              <span className="flex items-center">
                <span className="animate-spin mr-2">⌛</span>
                Adding...
              </span>
            ) : (
              'Add to Cart'
            )}
          </button>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ProductCard;