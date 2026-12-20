"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/types";

export interface CartLine {
  productId: string;
  title: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  sellerName?: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  add: (product: Product, quantity?: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (product, quantity = 1) =>
        set((state) => {
          if (state.lines.some((l) => l.productId === product._id)) return state;
          return {
            lines: [
              ...state.lines,
              {
                productId: product._id,
                title: product.name,
                thumbnail: product.thumbnail,
                price: product.price,
                discountPrice: product.discountPrice ?? null,
                sellerName: product.sellerName,
                quantity,
              },
            ],
          };
        }),
      remove: (productId) => set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
      count: () => get().lines.length,
      subtotal: () =>
        get().lines.reduce((sum, line) => {
          const effective = line.discountPrice && line.discountPrice > 0 ? line.discountPrice : line.price;
          return sum + effective * line.quantity;
        }, 0),
    }),
    { name: "pixelmart-cart", version: 1 }
  )
);
