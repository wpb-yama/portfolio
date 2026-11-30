import { Geist, Geist_Mono } from "next/font/google";

// Typeface for pages on the new design (.geist-page in globals.css); the navbar matches on those routes
export const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
