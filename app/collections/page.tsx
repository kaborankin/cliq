"use client";

import { useState, useEffect } from "react";
import { getAllProducts } from "@/actions/getAllProducts";
import { Product } from "@/types/Product";
import ProductsGrid from "@/components/ProductsGrid";
import { Toaster } from "react-hot-toast";
import Link from "next/link";
import { FaSpinner, FaGamepad } from "react-icons/fa";
// Import the new PingTracker component
import PingTracker from "@/components/analytics/PingTracker";

// This ensures the page is dynamic and not statically generated
export const dynamic = 'force-dynamic';

export default function CollectionsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchProducts() {
      try {
        setIsLoading(true);
        const allProducts = await getAllProducts();
        setProducts(allProducts);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchProducts();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 mt-24">
      {/* Breadcrumb navigation */}
      <nav className="mb-8 text-sm bg-gray-100 p-2 rounded-md border-2 border-gray-200 shadow-sm">
        <ol className="flex flex-wrap items-center space-x-2">
          <li><Link href="/" className="text-primary hover:text-primary-dark">Home</Link></li>
          <li className="text-black">/</li>
          <li className="text-black font-bold">Collections</li>
        </ol>
      </nav>

      {/* Page Title */}
      <div className="border-4 border-gray-200 bg-white p-4 rounded-lg mb-8 text-center shadow-md">
        <h1 className="text-2xl lg:text-3xl font-bold text-primary" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          Explore Our Collections
        </h1>
        <p className="mt-2 text-slate-600" style={{ fontFamily: "'VT323', monospace", fontSize: "1.25rem" }}>
          Browse our range of retro game cartridges and nostalgic collectibles
        </p>
      </div>

      {/* Product Counter with PingTracker */}
      <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-md flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center">
          <FaGamepad className="text-indigo-600 mr-2" />
          <span className="text-indigo-900 font-medium">
            {isLoading ? 'Loading products...' : `Showing ${products.length} products`}
          </span>
        </div>
        
        {/* Add the new PingTracker component */}
        <PingTracker pageId="collections" />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <FaSpinner className="animate-spin text-4xl text-emerald-600 mb-4" />
          <p className="text-indigo-900">Loading retro treasures...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-20">
          <div className="text-red-500 mb-4 text-xl">⚠️ {error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-pixel bg-primary text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Products Grid with live visitor tracking on each card */}
      {!isLoading && !error && (
        <ProductsGrid products={products} />
      )}
      
      <Toaster position="bottom-center" />
    </div>
  );
}