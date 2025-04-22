import { Press_Start_2P, VT323 } from 'next/font/google';

// Define the retro fonts
export const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-press-start',
});

export const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-vt323',
});

// Combine the CSS variables for usage in layout
export const fontVariables = `${pressStart2P.variable} ${vt323.variable}`;
