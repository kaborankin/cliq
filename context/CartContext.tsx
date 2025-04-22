'use client';

import React, { createContext, useContext, useReducer, useCallback, useState, useEffect, useMemo } from 'react';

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
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { id: number | string; variantId?: number | string } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: number | string; quantity: number; variantId?: number | string } }
  | { type: 'CLEAR_CART' }
  | { type: 'RESTORE_CART'; payload: CartState };

const initialState: CartState = {
  items: [],
  total: 0,
};

// Function to load cart from local storage, but only on client
function loadCartFromStorage(): CartState {
  if (typeof window === 'undefined') {
    return initialState;
  }

  try {
    const savedCart = localStorage.getItem('primedep-cart');
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        total: typeof parsed.total === 'number' ? parsed.total : 0,
      };
    }
  } catch (error) {
    console.error('Failed to load cart from storage', error);
  }
  
  return initialState;
}

// Function to save cart to local storage
function saveCartToStorage(state: CartState) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('primedep-cart', JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save cart to storage', error);
    }
  }
}

// Create context with proper typing
const CartContext = createContext<
  | {
      state: CartState;
      addToCart: (item: CartItem) => void;
      removeFromCart: (id: number | string, variantId?: number | string) => void;
      clearCart: () => void;
      updateItemQuantity: (id: number | string, quantity: number, variantId?: number | string) => void;
    }
  | undefined
>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Only use client-side state
  const [isClient, setIsClient] = useState(false);
  const [state, dispatch] = useReducer(cartReducer, initialState);
  
  // Load cart data after component mounts on client
  useEffect(() => {
    setIsClient(true);
    const cartData = loadCartFromStorage();
    
    // Only dispatch if there are items to restore
    if (cartData.items.length > 0) {
      dispatch({ 
        type: 'RESTORE_CART', 
        payload: cartData 
      });
    }
  }, []);

  // Memoize cart functions to prevent unnecessary re-renders
  const addToCart = useCallback((newItem: CartItem) => {
    // Ensure variant ID is properly set
    const variantId = newItem.variant_id || 0;
    
    // Make sure we don't store "0" as a variant_id string
    const processedItem = {
      ...newItem,
      variant_id: typeof variantId === "string" ? parseInt(variantId, 10) || 0 : variantId
    };
    
    // Log warning if variant ID is invalid
    if (!processedItem.variant_id || processedItem.variant_id === 0) {
      console.warn(`⚠️ Adding item to cart with invalid variant ID: ${JSON.stringify(processedItem)}`);
    }

    // Continue with existing logic
    dispatch({ type: 'ADD_ITEM', payload: processedItem });
  }, []);

  const removeFromCart = useCallback((itemId: number | string, variantId?: number | string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id: itemId, variantId } });
  }, []);

  const updateItemQuantity = useCallback((itemId: number | string, quantity: number, variantId?: number | string) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: itemId, quantity, variantId } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  // Return the context value (state + actions)
  const contextValue = useMemo(() => ({
    state,
    addToCart,
    removeFromCart,
    updateItemQuantity,
    clearCart
  }), [state, addToCart, removeFromCart, updateItemQuantity, clearCart]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  let newState: CartState;

  switch (action.type) {
    // Add this case to handle cart restoration
    case 'RESTORE_CART': {
      return action.payload;
    }

    case 'ADD_ITEM': {
      const price = parseFloat(action.payload.price) || 0;
      const exists = state.items.find(
        (item) =>
          item.id === action.payload.id &&
          item.variant_id === action.payload.variant_id
      );

      if (exists) {
        newState = {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id &&
            item.variant_id === action.payload.variant_id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
          total: state.total + price * action.payload.quantity,
        };
      } else {
        newState = {
          ...state,
          items: [...state.items, action.payload],
          total: state.total + price * action.payload.quantity,
        };
      }
      saveCartToStorage(newState);
      return newState;
    }

    case 'REMOVE_ITEM': {
      const itemToRemove = state.items.find(
        (item) =>
          item.id === action.payload.id &&
          item.variant_id === action.payload.variantId
      );
      if (!itemToRemove) return state;

      newState = {
        ...state,
        items: state.items.filter(
          (item) =>
            item.id !== action.payload.id ||
            item.variant_id !== action.payload.variantId
        ),
        total: state.total - parseFloat(itemToRemove.price) * itemToRemove.quantity,
      };
      saveCartToStorage(newState);
      return newState;
    }

    case 'UPDATE_QUANTITY': {
      const updatedItems = state.items.map((item) =>
        item.id === action.payload.id &&
        item.variant_id === action.payload.variantId
          ? { ...item, quantity: action.payload.quantity }
          : item
      );
      newState = {
        ...state,
        items: updatedItems,
        total: updatedItems.reduce(
          (sum, item) => sum + parseFloat(item.price) * item.quantity,
          0
        ),
      };
      saveCartToStorage(newState);
      return newState;
    }

    case 'CLEAR_CART': {
      newState = {
        items: [],
        total: 0,
      };
      saveCartToStorage(newState);
      return newState;
    }

    default:
      return state;
  }
}