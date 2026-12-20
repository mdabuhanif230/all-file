import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { ChatWidget } from "@/components/chatbot/ChatWidget";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PixelMart — Digital Product Marketplace",
    template: "%s · PixelMart",
  },
  description:
    "PixelMart is a multi-vendor marketplace where creators sell website templates, UI kits, source code, graphics, e-books and more — with instant, secure downloads.",
  keywords: ["digital products", "marketplace", "templates", "ui kits", "source code", "creators"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="pixelmart"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-ink antialiased">
        <Providers>
          {children}
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
