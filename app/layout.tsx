import localFont from "next/font/local";
import "./globals.css";
import { Metadata } from 'next';
import { LayoutWrapper } from './LayoutWrapper';

const workSans = localFont({
  src: [
    { path: "./fonts/WorkSans-Black.ttf", weight: "900" },
    { path: "./fonts/WorkSans-ExtraBold.ttf", weight: "800" },
    { path: "./fonts/WorkSans-Bold.ttf", weight: "700" },
    { path: "./fonts/WorkSans-SemiBold.ttf", weight: "600" },
    { path: "./fonts/WorkSans-Medium.ttf", weight: "500" },
    { path: "./fonts/WorkSans-Regular.ttf", weight: "400" },
    { path: "./fonts/WorkSans-Thin.ttf", weight: "200" },
    { path: "./fonts/WorkSans-ExtraLight.ttf", weight: "100" },
  ],
  variable: '--font-work-sans',
  preload: true,
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cliqsaver',
  description: 'Your digital commerce solution',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <LayoutWrapper workSans={workSans}>{children}</LayoutWrapper>;
}
