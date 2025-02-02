"use client";

import React, { createContext, useReducer, useContext } from "react";

export interface CartItem {
  id: number;
  name: string;
  productName?: string; // Add productName to CartItem
  thumbnail: string;
  quantity: number;
  size: string;
  variant_id: number;
  external_variant_id: string;
  price: string;
}

type CartState = { items: CartItem[]; total: number };

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: number }
  | { type: "UPDATE_ITEM_QUANTITY"; payload: { id: number; quantity: number } }
  | { type: "CLEAR_CART" };

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_ITEM": {
      const price = parseFloat(action.payload.price) || 0;
      const exists = state.items.find(
        (item) =>
          item.id === action.payload.id &&
          item.variant_id === action.payload.variant_id
      );

      if (exists) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id &&
            item.variant_id === action.payload.variant_id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
          total: state.total + price * action.payload.quantity,
        };
      }

      return {
        ...state,
        items: [...state.items, action.payload],
        total: state.total + price * action.payload.quantity,
      };
    }

    case "REMOVE_ITEM": {
      const itemToRemove = state.items.find((item) => item.id === action.payload);
      if (!itemToRemove) return state;

      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        total: state.total - parseFloat(itemToRemove.price) * itemToRemove.quantity,
      };
    }

    case "UPDATE_ITEM_QUANTITY": {
      const updatedItems = state.items.map((item) =>
        item.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      );
      return {
        ...state,
        items: updatedItems,
        total: updatedItems.reduce(
          (sum, item) => sum + parseFloat(item.price) * item.quantity,
          0
        ),
      };
    }

    case "CLEAR_CART":
      return { items: [], total: 0 };

    default:
      return state;
  }
};

const CartContext = createContext<
  | {
      state: CartState;
      dispatch: React.Dispatch<CartAction>;
      addToCart: (item: CartItem) => void;
      removeFromCart: (id: number) => void;
      clearCart: () => void;
      updateItemQuantity: (id: number, quantity: number) => void;
    }
  | undefined
>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 });

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        ...item,
        productName: item.name, // Use name directly
        quantity: 1,
      },
    });
  };

  const removeFromCart = (id: number) =>
    dispatch({ type: "REMOVE_ITEM", payload: id });
  const clearCart = () => dispatch({ type: "CLEAR_CART" });
  const updateItemQuantity = (id: number, quantity: number) =>
    dispatch({ type: "UPDATE_ITEM_QUANTITY", payload: { id, quantity } });

  return (
    <CartContext.Provider
      value={{ state, dispatch, addToCart, removeFromCart, clearCart, updateItemQuantity }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};