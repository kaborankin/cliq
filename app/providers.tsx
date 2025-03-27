"use client";

import * as React from "react";
import { NextUIProvider } from "@nextui-org/system";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { CartProvider } from "@/context/CartContext";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from "next-auth/react";
import {CategoryProvider} from "@/context/CategoryContext"; // Import CategoryProvider
import { ThemeProvider } from "next-themes";



export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: Omit<React.ComponentProps<typeof NextThemesProvider>, "children">;
}

const queryClient = new QueryClient();

export function Providers({ children, themeProps }: ProvidersProps) {
    return (
        <SessionProvider>
       <QueryClientProvider client={queryClient}>
          <NextUIProvider>
             <NextThemesProvider {...themeProps}>
             <CategoryProvider>  {/* Wrap your application with CategoryProvider */}
                <CartProvider>
                    <ThemeProvider {...themeProps}>
                      {children}
                    </ThemeProvider>
                </CartProvider>
                </CategoryProvider>
               </NextThemesProvider>
             </NextUIProvider>
        </QueryClientProvider>
          </SessionProvider>
    );
}