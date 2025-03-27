'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Client from 'shopify-buy';

interface CommerceContextType {
  client: any;
  cart: any;
  domain: string;
  storefrontAccessToken: string;
}


interface CommerceProviderProps {
    children: ReactNode;
    storefrontAccessToken: string;
    domain: string;
}

// First, Define the CommerceContext
const CommerceContext = createContext<CommerceContextType | undefined>(undefined);

// Exporting as default to match the import in layout.tsx
export default function CommerceProvider({
  children,
  storefrontAccessToken,
  domain
}: CommerceProviderProps) {
  if (!domain || !storefrontAccessToken) {
    console.warn('Commerce configuration is incomplete. Please check your environment variables.');
  }

  const [cart, setCart] = useState<any>(null);

  // Initialize commerce client (placeholder for now)
  const client = {
    checkout: {
      create: async () => ({}),
      fetch: async (id: string) => ({})
    }
  };

  useEffect(() => {
    // Initialize cart
    const initCart = async () => {
      try {
        const newCart = await client.checkout.create();
        setCart(newCart);
      } catch (error) {
        console.error('Failed to create cart:', error);
      }
    };

    if (!cart) {
      initCart();
    }
  }, [cart, client.checkout]);

  return (
    <CommerceContext.Provider
      value={{
      client,
      cart,
      domain,
      storefrontAccessToken,
      }}
    >
      {children}
    </CommerceContext.Provider>
  );
}

export function useCommerce() {
  const context = useContext(CommerceContext);
  if (!context) {
    throw new Error('useCommerce must be used within a CommerceProvider');
  }
  return context;
}