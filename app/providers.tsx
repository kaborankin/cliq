"use client";

import * as React from "react";
// Import from @nextui-org/react, not system
import { NextUIProvider } from "@nextui-org/react";
import { CartProvider } from "@/context/CartContext";
// Remove WishlistProvider if it's causing issues or doesn't exist
// import { WishlistProvider } from "@/context/WishlistContext";
import { CategoryProvider } from "@/context/CategoryContext";
import { ThemeProvider, ThemeProviderProps } from "next-themes";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from "next-auth/react";

export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
}

const queryClient = new QueryClient();

export function Providers({ children, themeProps }: ProvidersProps) {
  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <NextUIProvider>
          <ThemeProvider {...themeProps}>
          
              <CartProvider>
                <CategoryProvider>
                  {children}
                </CategoryProvider>
              </CartProvider>
            
          </ThemeProvider>
        </NextUIProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}