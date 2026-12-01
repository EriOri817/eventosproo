"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, EventDetails } from "@/types";
import { lineTotal } from "@/lib/utils";

export const defaultEvent: EventDetails = {
  type: "boda",
  date: "",
  startTime: "18:00",
  endTime: "23:00",
  guests: 100,
  city: "Ciudad de México",
  venue: "",
  notes: "",
};

type CartState = {
  items: CartItem[];
  event: EventDetails;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  updateHours: (sku: string, hours: number) => void;
  setEvent: (event: Partial<EventDetails>) => void;
  clear: () => void;
  itemCount: () => number;
  subtotal: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      event: defaultEvent,
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((line) => line.sku === item.sku);
          if (existing) {
            return {
              items: state.items.map((line) =>
                line.sku === item.sku
                  ? {
                      ...line,
                      quantity: line.quantity + quantity,
                      hours: item.kind === "staff" ? item.hours ?? line.hours : line.hours,
                    }
                  : line,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                ...item,
                quantity,
                hours: item.kind === "staff" ? item.hours ?? 4 : undefined,
              },
            ],
          };
        });
      },
      removeItem: (sku) =>
        set((state) => ({ items: state.items.filter((item) => item.sku !== sku) })),
      updateQuantity: (sku, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.sku !== sku)
              : state.items.map((item) =>
                  item.sku === sku ? { ...item, quantity } : item,
                ),
        })),
      updateHours: (sku, hours) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.sku === sku
              ? { ...item, hours: Math.max(1, Math.min(24, hours)) }
              : item,
          ),
        })),
      setEvent: (event) =>
        set((state) => ({ event: { ...state.event, ...event } })),
      clear: () => set({ items: [], event: defaultEvent }),
      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: () => get().items.reduce((sum, item) => sum + lineTotal(item), 0),
    }),
    {
      name: "eventospro-cart-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items, event: state.event }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
