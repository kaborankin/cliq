"use client"; // Keep this directive

import HeroSection from '@/components/HeroSection';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Gamepad2, Rss, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getShopifyProducts } from '@/actions/getShopifyProducts';
import { Product } from '@/types/Product';
import { useCart } from '@/context/CartContext'; // Import useCart hook
import { toast } from 'react-hot-toast'; // Optional: Import toast for notifications
import ReviewsSection from '@/components/ReviewsSection'; // Import ReviewsSection

export const dynamic = 'force-dynamic'; 

export default function Home() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart(); // Get addToCart function from cart context

  // Fetch products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Get all products from Shopify
        const allProducts = await getShopifyProducts();
        
        // Filter out products that don't have images or are invalid
        const validProducts = allProducts.filter(p => 
          p.thumbnail && p.name && p.price && !isNaN(parseFloat(String(p.price)))
        );
        
        // Select 4 random products, or fewer if not enough products
        const randomProducts = getRandomProducts(validProducts, 4);
        
        setFeaturedProducts(randomProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, []);
  
  // Helper function to get random products
  const getRandomProducts = (products: Product[], count: number): Product[] => {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, products.length));
  };

  const handleImageError = (id: number | string) => {
    setFailedImages(prev => ({
      ...prev,
      [id]: true
    }));
  };

  const handleAddToCart = (product: Product) => {
    if (!product.external_variant_id && !product.variant_id) {
      window.location.assign('/products/' + (product.external_id || product.id));
      return;
    }
    try {
      // Ensure price is always a string before adding to cart
      const priceAsString = typeof product.price === 'number' 
        ? product.price.toFixed(2) 
        : String(product.price || '0.00');

      const item = {
        id: Number(product.id),
        name: product.name,
        variant_id: product.variant_id || 0,
        external_variant_id: product.external_variant_id || '',
        quantity: 1,
        price: priceAsString, // Use the string version of the price
        thumbnail: product.thumbnail,
        size: product.size || ''
      };
      
      addToCart(item);
      // Fix the unused expressions by using proper conditional calls
      if (toast?.success) {
        toast.success(`Added ${product.name} to cart!`);
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      // Fix the unused expressions by using proper conditional calls
      if (toast?.error) {
        toast.error('Failed to add to cart');
      }
    }
  };

  // Add a function to get a color based on index
  const getColorByIndex = (index: number) => {
    const colors = [
      { bg: "bg-sky-400", border: "border-sky-500", text: "text-sky-600", hover: "hover:border-sky-400" }, // Light blue
      { bg: "bg-red-300", border: "border-red-400", text: "text-red-500", hover: "hover:border-red-300" }, // Light red
      { bg: "bg-green-300", border: "border-green-400", text: "text-green-600", hover: "hover:border-green-300" }, // Light green
      { bg: "bg-amber-300", border: "border-amber-400", text: "text-amber-600", hover: "hover:border-amber-300" }, // Gold
    ];
    return colors[index % colors.length];
  };

  return (
    <>
      <main className="bg-yellow-50 text-indigo-900">
        <HeroSection />

        {/* === USP Section === */}
        <section className="w-full bg-white border-y border-indigo-100 py-6 mb-8">
          <div className="container mx-auto flex flex-col md:flex-row justify-center items-center gap-8">
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl mb-2">🔄</span>
              <span className="font-bold text-indigo-900">Easy Returns</span>
              <span className="text-sm text-slate-600">30-day hassle-free returns on all orders</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl mb-2">🚚</span>
              <span className="font-bold text-indigo-900">Free Shipping</span>
              <span className="text-sm text-slate-600">On all orders over £10</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl mb-2">🔒</span>
              <span className="font-bold text-indigo-900">Secure Payment</span>
              <span className="text-sm text-slate-600">100% safe & encrypted checkout</span>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 container mx-auto">
          <h2 className="text-3xl md:text-4xl text-center mb-12" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            Featured Games
          </h2>
          
          {/* Product grid - Using real products from Shopify */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {loading ? (
              // Show loading placeholders
              Array(4).fill(0).map((_, index) => (
                <div key={index} className="border-4 border-indigo-900 rounded-lg overflow-hidden shadow-lg h-full animate-pulse">
                  <div className="bg-gray-300 h-10"></div>
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4 bg-white">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
                    <div className="h-5 bg-gray-300 rounded w-1/2 mx-auto"></div>
                  </div>
                </div>
              ))
            ) : featuredProducts.length > 0 ? (
              featuredProducts.map((product, index) => {
                // Get color scheme based on index
                const colorScheme = getColorByIndex(index);
                
                return (
                    <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5, boxShadow: "0px 10px 20px rgba(49, 46, 129, 0.3)" }}
                    className="group"
                    >
                    <Link href={`/products/${product.external_id || product.id}`} className="block">
                      <div className={`border-4 ${colorScheme.border} rounded-lg overflow-hidden shadow-lg h-full flex flex-col bg-opacity-20 ${colorScheme.hover} transition-colors`}>
                      <div className={`${colorScheme.bg} h-10 flex items-center justify-center text-white font-bold text-xs`}>
                        {product.name.split(' ')[0]}
                      </div>
                      <div className="relative h-48 bg-slate-100 p-4 flex items-center justify-center">
                        <Image
                        src={failedImages[product.id] ? 
                          // Append .png to request PNG format
                          `https://placehold.co/300x200/f87171/4a044e.png?text=${encodeURIComponent(product.name)}` : 
                          product.thumbnail}
                        alt={product.name}
                        width={150}
                        height={100}
                        className="object-contain max-h-full max-w-full transition-transform duration-300 group-hover:scale-110"
                        onError={() => handleImageError(product.id)}
                        />
                      </div>
                      <div className="p-4 flex flex-col flex-grow bg-white">
                        <h3 className="text-sm mb-2 uppercase text-center text-indigo-900" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                        {product.name}
                        </h3>
                        <p className="text-xs text-slate-600 mb-3 flex-grow text-center" style={{ fontFamily: "'VT323', monospace" }}>
                        {product.description?.slice(0, 60)}
                        {product.description && product.description.length > 60 ? '...' : ''}
                        </p>
                        <p className={`text-lg ${colorScheme.text} font-bold text-center`} style={{ fontFamily: "'VT323', monospace" }}>
                          £{(() => {
                            // Extract price formatting to a function for clarity
                            if (typeof product.price === 'string') {
                              return parseFloat(product.price).toFixed(2);
                            } else if (typeof product.price === 'number') {
                              return product.price.toFixed(2);
                            } else {
                              return '0.00';
                            }
                          })()}
                        </p>
                        
                        {/* Add to Cart Button - Changed from orange back to red */}
                        <button
                        onClick={(e) => {
                          e.preventDefault(); // Prevent navigation when clicking button
                          handleAddToCart(product);
                        }}
                        className="mt-3 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-md text-xs font-bold transition-colors"
                        >
                        Add to Cart
                        </button>
                      </div>
                      </div>
                    </Link>
                    </motion.div>
                );
              })
            ) : (
              // Fallback message if no products
              <div className="col-span-4 text-center py-8">
                <p className="text-lg text-gray-500">No products available at the moment. Please check back later.</p>
              </div>
            )}
          </div>
          
          {/* View all collections button - Make sure this links to /collections */}
          <div className="text-center mt-12">
            <Link
              href="/collections"
              className="btn-pixel bg-primary text-primary-foreground hover:bg-emerald-700"
            >
              View All Collections
            </Link>
          </div>
        </section>

        {/* Why Go Retro section */}
        <section className="py-16 bg-indigo-900 text-yellow-100 px-4">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl mb-4 text-emerald-400" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              Why Go Retro?
            </h2>
            <p className="text-xl mb-12 max-w-3xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
              Rediscover the magic of classic gaming. Simple, challenging, and endlessly fun. It&apos;s nostalgia you can hold in your hand.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: 'Pure Gameplay', desc: 'No distractions, just pure pixel-perfect fun.', icon: <Gamepad2 size={48} className="mx-auto mb-4 text-emerald-400" /> },
                { title: 'Collectible Treasures', desc: 'Own a piece of gaming history.', icon: <Sparkles size={48} className="mx-auto mb-4 text-emerald-400" /> },
                { title: 'Techy Nostalgia', desc: 'The iconic designs that started it all.', icon: <Rss size={48} className="mx-auto mb-4 text-emerald-400" /> },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ delay: i * 0.15 }}
                  className="p-6 border-2 border-emerald-400 rounded-md bg-indigo-800 hover:bg-indigo-700 transition-colors"
                >
                  {feature.icon}
                  <h3 className="text-lg mb-2 text-yellow-100" style={{ fontFamily: "'Press Start 2P', cursive" }}>{feature.title}</h3>
                  <p className="text-md text-yellow-200" style={{ fontFamily: "'VT323', monospace" }}>{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        {/* === SEO/Descriptive Section for Pokemon FireRed Collection === */}
        <section className="container mx-auto px-4 my-16">
          <div className="bg-white border-4 border-red-500 rounded-lg shadow-xl overflow-hidden p-8 md:p-12 text-center">
            <div className="mb-6 flex justify-center">
              <Image
                src="/images/pokemon-firered.png"
                alt="Pokémon FireRed Collection"
                width={300}
                height={200}
                className="object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  // Append .png to request PNG format for the fallback
                  target.src = "https://placehold.co/300x200/ef4444/ffffff.png?text=Pokemon+FireRed";
                }}
              />
            </div>
            <h2 className="text-3xl text-red-600 mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              Discover the Pokémon FireRed Collection
            </h2>
            <p className="text-lg text-indigo-800 mb-6 max-w-2xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
              Relive the adventure that defined a generation! Our Pokémon FireRed collection brings you authentic retro cartridges, exclusive pixel art accessories, and nostalgic memorabilia inspired by the iconic Kanto journey. Whether you&apos;re a seasoned trainer or new to the world of Pokémon, this collection is designed to ignite your passion for classic gaming.
            </p>
            <p className="text-md text-slate-700 mb-6 max-w-2xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
              Catch, train, and battle with your favorite Pokémon, and experience the thrill of exploring Pallet Town, Viridian Forest, and beyond. Each item in our FireRed collection is carefully curated for quality and authenticity, making it the perfect gift for collectors and fans alike.
            </p>
            <Link
              href="/collections"
              className="btn-pixel bg-red-600 text-white hover:bg-red-700"
            >
              Explore Pokémon FireRed Collection
            </Link>

            {/* Newsletter section */}
            <section className="container mx-auto px-4 my-16">
              <div className="bg-white border-4 border-indigo-900 rounded-lg shadow-xl overflow-hidden p-8 md:p-12 text-center">
                <h2 className="text-3xl text-emerald-600 mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  Stay in the Loop, Playa!
                </h2>
                <p className="text-lg text-indigo-800 mb-8 max-w-xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
                  Get updates on new arrivals, exclusive retro drops, and special offers delivered straight to your inbox.
                </p>
                <form className="flex flex-col sm:flex-row max-w-lg mx-auto gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email..."
                    className="input-pixel flex-grow"
                    required
                  />
                  <button
                    type="submit"
                    className="btn-pixel bg-accent text-accent-foreground hover:bg-pink-700"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
            </section>
          </div>
        </section>

        {/* Add ReviewsSection before the end of main */}
        <section className="container mx-auto px-4 mb-16">
          <ReviewsSection />
        </section>
      </main>
    </>
  );
}
