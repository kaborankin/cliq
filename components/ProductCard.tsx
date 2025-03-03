// components/product/ProductCard.tsx
"use client";
import { Product } from '@/types/Product';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Image from "next/image";
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
// import { FaHeart } from "react-icons/fa"; // REMOVE
import Wishlist from "@/components/Wishlist"; // Import Wishlist component

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  // const [liked, setLiked] = useState(false); // REMOVE
  const price = product.sync_variants?.[0]?.retail_price || product.price || '0';
  const currency = product.sync_variants?.[0]?.currency || 'GBP';
  const imageUrl = product.sync_product?.thumbnail_url || product.thumbnail;

  // const toggleLike = (e: React.MouseEvent) => { // REMOVE
  //   e.preventDefault(); // Prevent navigating when clicking the like button
  //   setLiked((prev) => !prev);
  // };

  return (
    <Link href={`/products/${product.sync_product.id}`}>
      <Card className="overflow-hidden relative">
        <CardContent className="p-0">
          <Image
            width={300}
            height={300}
            alt={`Product thumbnail of ${product.sync_product.name}`}
            className="w-full object-cover h-auto"
            src={imageUrl}
            priority
          />
          {/* Like button positioned at top-right */}
          <Wishlist productId={String(product.id)} />
        </CardContent>
        <CardFooter className="text-sm flex flex-col justify-between">
          <b>{product.sync_product.name}</b>
          <p className="text-current">£{parseFloat(price).toFixed(2)} {currency}</p>
          {/* Added Add to Cart button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              const priceInPounds = parseFloat(price); // Pass price in pounds
              const item = {
                ...product,
                variant_id: product.variant_id ?? 0,
                price: priceInPounds.toFixed(2), // convert number to string
                // Removed currency property as it's not part of CartItem
              };
              addToCart(item);
              window.dataLayer = window.dataLayer || [];
              // Updated dataLayer push using type assertion
              window.dataLayer.push({
                event: 'addToCart',
                productName: product.sync_product.name,
                productId: product.id,
                productPrice: price,
              });

            }}
            className="bg-primary text-white px-4 py-2 mt-2 rounded-md"
          >
            Add to Cart
          </button>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ProductCard;