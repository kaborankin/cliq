"use client";

import * as React from "react";
import { NextUIProvider } from "@nextui-org/react";
import { CartProvider } from "@/context/CartContext";
import { CategoryProvider } from "@/context/CategoryContext";
import { ThemeProvider, ThemeProviderProps } from "next-themes";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from "next-auth/react";
import { WishlistProvider } from '@/context/WishlistContext'; // Import WishlistProvider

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
              <WishlistProvider> {/* Wrap with WishlistProvider */}
                <CategoryProvider>
                  {children}
                </CategoryProvider>
              </WishlistProvider>
            </CartProvider>
          </ThemeProvider>
        </NextUIProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}