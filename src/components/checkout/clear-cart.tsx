"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";

export function ClearCartOnSuccess() {
  const clear = useCart((state) => state.clear);
  useEffect(() => {
    clear();
  }, [clear]);
  return null;
}
