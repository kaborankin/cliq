"use client";
import React from "react";
import { CartItem as CartItemType } from "@/types/Product";  // Changed from @/types/Cart
import Image from "next/image";
import { FaTrash } from "react-icons/fa";

interface CartItemProps {
  item: CartItemType;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
  compact?: boolean;
}

const CartItem: React.FC<CartItemProps> = ({ 
  item, 
  onRemove, 
  onUpdateQuantity, 
  compact = false 
}) => {
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuantity = Math.max(1, Math.min(99, parseInt(e.target.value) || 1));
    onUpdateQuantity(item.id, newQuantity);
  };

  const itemTotal = parseFloat(item.price) * item.quantity;

  return (
    <div className={`cart-item flex items-center ${compact ? 'py-2' : 'py-4'} border-b`}>
      <div className="relative flex-shrink-0">
        <Image
          src={item.thumbnail || '/placeholder.jpg'}
          alt={`Product image of ${item.name}`}
          width={compact ? 48 : 64}
          height={compact ? 48 : 64}
          className="object-cover rounded bg-gray-100"
          priority
        />
      </div>

      {/* Details */}
      <div className="flex-grow ml-4">
        <div className="flex items-center justify-between">
          <h3 className={`font-medium ${compact ? 'text-sm' : 'text-lg'}`}>
            {item.name}
          </h3>
          <p className={`font-medium ${compact ? 'text-sm' : 'text-base'}`}>
            £{itemTotal.toFixed(2)}
          </p>
        </div>
        
        <div className="flex items-center justify-between mt-2">
          <p className="text-sm text-gray-500">Size: {item.size}</p>
          
          <div className="flex items-center space-x-2">
            {/* Quantity Input */}
            <input
              type="number"
              value={item.quantity}
              onChange={handleQuantityChange}
              className={`w-16 border rounded text-center focus:ring focus:ring-primary-200
                ${compact ? 'text-sm py-1' : 'py-2'}`}
              min="1"
              max="99"
            />
            
            {/* Remove Button */}
            <button
              onClick={() => onRemove(item.id)}
              className={`text-red-500 hover:text-red-600 transition-colors
                ${compact ? 'p-1' : 'p-2'}`}
              aria-label="Remove item"
            >
              <FaTrash />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;