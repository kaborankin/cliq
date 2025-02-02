"use client";
import { useCart } from "@/context/CartContext";
import CartItem from "@/components/CartItem";
import { FaShoppingBag } from "react-icons/fa";
import { useState } from "react";

const CartPage = () => {
  const { state, removeFromCart, updateItemQuantity } = useCart();
  const { items, total } = state;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      if (!response.ok) throw new Error("Checkout failed");
      
      const { url } = await response.json();
      if (url) window.location.href = url;
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <FaShoppingBag className="text-4xl text-gray-400 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
        <p className="text-gray-500">Add some items to get started!</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      
      <div className="space-y-6">
        {items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onRemove={removeFromCart}
            onUpdateQuantity={updateItemQuantity}
          />
        ))}
      </div>

      <div className="mt-8 border-t pt-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg">Subtotal</span>
          <span className="text-lg font-semibold">£{total.toFixed(2)}</span>
        </div>

        {error && (
          <div className="text-red-500 text-sm mb-4">{error}</div>
        )}

        <button
          onClick={handleCheckout}
          disabled={isLoading}
          className="w-full bg-primary text-white py-3 rounded-lg font-semibold
            hover:bg-primary-dark transition-colors disabled:bg-gray-400"
        >
          {isLoading ? "Processing..." : "Proceed to Checkout"}
        </button>
      </div>
    </div>
  );
};

export default CartPage;