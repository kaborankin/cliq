"use client";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import CartItem from "@/components/CartItem";
import { FaShoppingBag, FaTimes } from "react-icons/fa";
import { CartItem as CartItemType } from "@/types/Product";  // Add this import

interface ShoppingBagProps {
    className?: string;
    totalItems?: number;
}

const ShoppingBag: React.FC<ShoppingBagProps> = ({ className, totalItems}) => {
  const { state, removeFromCart, updateItemQuantity } = useCart();
  const { items, total } = state;
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bagRef = useRef<HTMLDivElement>(null);
 const totalItemsDisplay = totalItems || items.length;

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (bagRef.current && !bagRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, handleClickOutside]);

  const handleCheckout = async () => {
    const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    
    if (!stripeKey || items.length === 0) {
      setError("Unable to proceed with checkout");
      return;
    }
  
    setIsLoading(true);
    setError(null);
  
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
          items: items.map(item => ({
            ...item,
            name: item.name,
            sync_product: {
              name: item.name
            },
            description: `${item.name} - Size: ${item.size || 'One size'}`,
            thumbnail: item.thumbnail
          })),
          email: "guest@example.com"
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || "Checkout failed");
      }
      
      if (!data.url) {
        throw new Error("Invalid checkout session URL");
      }
  
      window.location.href = data.url;
      
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsLoading(false);
    }
  };
  // Generate a unique key for cart items
  const getItemKey = (item: CartItemType) => {
    return `${item.id}-${item.variant_id}-${item.external_variant_id}`;
  };

  return (
    <div className="relative" ref={bagRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center p-2"
        aria-label="Shopping cart"
      >
        <FaShoppingBag className={`text-2xl ${className}`} />
        {totalItemsDisplay > 0 && (
          <span 
            key="cart-count"
            className="absolute -top-1 -right-1 bg-red-500 text-white 
              text-xs rounded-full w-5 h-5 flex items-center justify-center"
          >
            {totalItemsDisplay}
          </span>
        )}
      </button>

      {isOpen && (
        <div 
          key="shopping-bag-overlay"
          className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex justify-end"
        >
          <div className="relative z-60">
            <div className="bg-white w-full max-w-md h-full overflow-hidden flex flex-col">
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-semibold">Shopping Cart</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {items.length === 0 ? (
                  <div 
                    key="empty-cart"
                    className="flex flex-col items-center justify-center h-full"
                  >
                    <FaShoppingBag className="text-4xl text-gray-400 mb-4" />
                    <p className="text-gray-500">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item) => (
                      <CartItem
                        key={getItemKey(item)}
                        item={item}
                        onRemove={removeFromCart}
                        onUpdateQuantity={updateItemQuantity}
                        compact
                      />
                    ))}
                  </div>
                )}
              </div>

              {items.length > 0 && (
                <div 
                  key="cart-footer"
                  className="border-t p-4 bg-white"
                >
                  <div className="flex justify-between mb-4">
                    <span className="font-semibold">Total</span>
                    <span className="font-semibold">£{total.toFixed(2)}</span>
                  </div>

                  {error && (
                    <div 
                      key="error-message"
                      className="text-red-500 text-sm mb-4"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleCheckout}
                    disabled={isLoading}
                    className="w-full bg-primary text-white py-3 rounded-lg font-semibold
                      hover:bg-primary-dark transition-colors disabled:bg-gray-400"
                  >
                    {isLoading ? "Processing..." : "Checkout"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingBag;