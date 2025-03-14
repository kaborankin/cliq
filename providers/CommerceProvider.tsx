'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface CommerceContextType {
  client: any;
  cart: any;
  domain: string;
  storefrontAccessToken: string;
}

const CommerceContext = createContext<CommerceContextType | undefined>(undefined);

export interface CommerceProviderProps {
  children: React.ReactNode;
  storefrontAccessToken: string;
  domain: string;
}

export function CommerceProvider({ children, storefrontAccessToken, domain }: CommerceProviderProps) {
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
  }, [cart]);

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
  if (context === undefined) {
    throw new Error('useCommerce must be used within a CommerceProvider');
  }
  return context;
}
