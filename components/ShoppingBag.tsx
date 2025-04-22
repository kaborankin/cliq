"use client";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import CartItem from "@/components/CartItem";
import { FaShoppingBag, FaTimes } from "react-icons/fa";
import { CartItem as CartItemType } from "@/types/Product";
import { useRouter } from "next/navigation";
// Import the tracking function
import { trackCheckoutStep } from "@/lib/utils/analytics";

// Define extended CartItemType that includes external_variant_id
interface ExtendedCartItem extends CartItemType {
  external_variant_id?: string;
}

interface ShoppingBagProps {
    className?: string;
    totalItems?: number;
}

const ShoppingBag: React.FC<ShoppingBagProps> = ({ className }) => {
    const { state, removeFromCart, updateItemQuantity } = useCart();
    const { items } = state;
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false); // Added to track client-side rendering
    const bagRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    
    // Set isClient to true once component mounts on client
    useEffect(() => {
      setIsClient(true);
    }, []);
    
    // Calculate total price
    const total = isClient ? state.total : 0;
    
    // Calculate item count - only on client side
    const totalItemsDisplay = isClient ? items.length : 0;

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
          // Track checkout step 1 - beginning checkout
          trackCheckoutStep(1, items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            variant: item.size
          })));
          
          // Ensure we're constructing a valid JSON payload
          const payload = {
            items: items.map(item => ({
              id: item.id,
              name: item.name,
              variant_id: item.variant_id,
              external_variant_id: item.external_variant_id,
              price: item.price,
              quantity: item.quantity,
              size: item.size || 'One size',
              thumbnail: item.thumbnail,
              description: `${item.name} - Size: ${item.size || 'One size'}`
            }))
          };
      
          console.log("Sending checkout payload:", payload);
      
          const response = await fetch("/api/checkout", {
            method: "POST",
            headers: { 
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload), // Ensure the payload is properly stringified
          });
      
          // Validate response
          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to create checkout session");
          }
      
          let data;
          try {
            data = await response.json();
          } catch (error) {
            // Just use error variable without prefix to satisfy linter
            console.error("JSON parsing error:", error);
            throw new Error("Invalid response from server");
          }
      
          if (!data || !data.url) {
            throw new Error("Invalid checkout session URL");
          }
      
          // Redirect to Stripe Checkout URL
          router.push(data.url);
        } catch (err) {
          console.error("Checkout error:", err);
          setError(err instanceof Error ? err.message : "Checkout failed");
        } finally {
          setIsLoading(false);
        }
      };
      
      // Generate a unique key for cart items
      const getItemKey = (item: CartItemType) => {
        const extItem = item as ExtendedCartItem;
        return `${item.id}-${item.variant_id}-${extItem.external_variant_id ?? 'no-variant'}`;
      };

    return (
      <div className="relative" ref={bagRef}>
        <button
          onClick={(e) => {
            e.stopPropagation(); // Stop event bubbling
            setIsOpen(!isOpen);
          }}
          className="relative flex items-center p-2"
          aria-label="Shopping cart"
        >
          <FaShoppingBag className={`text-2xl ${className}`} />
          {isClient && totalItemsDisplay > 0 && (
            <span 
              className="absolute -top-1 -right-1 bg-red-500 text-white 
                text-xs rounded-full w-5 h-5 flex items-center justify-center"
            >
              {totalItemsDisplay}
            </span>
          )}
        </button>

        {/* Dropdown Panel - Updated with extremely high z-index */}
        {isOpen && (
          <div
            className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-gray-800 border border-indigo-200 rounded-lg shadow-2xl z-[9999] flex flex-col"
            style={{
              minHeight: "320px",
              maxHeight: "80vh",
              transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
              position: "fixed", // Use fixed positioning for mobile
              top: "6rem", // Position below navbar
              right: "1rem",
              zIndex: 9999, // Extra-high z-index
            }}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
          >
            {/* Header */}
            <div className="flex justify-between items-center p-3 border-b">
              <h2 className="text-lg font-semibold">Shopping Cart</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
                aria-label="Close shopping cart"
              >
                <FaTimes />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-3" style={{ maxHeight: "220px" }}>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <FaShoppingBag className="text-4xl text-gray-400 mb-4" />
                  <p className="text-gray-500">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <CartItem
                      key={getItemKey(item)}
                      item={item}
                      onRemove={() => removeFromCart(item.id, item.variant_id)}
                      onUpdateQuantity={updateItemQuantity}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t p-3 bg-white dark:bg-gray-800">
              <div className="flex justify-between mb-2">
                <span className="font-semibold">Total</span>
                <span className="font-semibold">£{total.toFixed(2)}</span>
              </div>
              {error && (
                <div className="text-red-500 text-xs mb-2">
                  {error}
                </div>
              )}
              <button
                onClick={handleCheckout}
                disabled={isLoading || items.length === 0}
                className="w-full bg-red-600 text-white py-2 rounded-md font-semibold
                  hover:bg-red-700 transition-colors disabled:bg-gray-400 text-sm"
              >
                {isLoading ? "Processing..." : "Checkout"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
};

export default ShoppingBag;