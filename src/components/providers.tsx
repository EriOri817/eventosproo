"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useCart } from "@/lib/cart-store";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useCart.persist.rehydrate();
    useCart.getState().setHydrated(true);
  }, []);

  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        richColors
        toastOptions={{
          style: {
            borderRadius: "1rem",
            fontFamily: "var(--font-jakarta)",
          },
        }}
      />
    </>
  );
}

export function useCartReady() {
  return useCart((state) => state.hydrated);
}
