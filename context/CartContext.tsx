"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, sizeLabel: string, heightLabel: string) => void;
  updateQuantity: (productId: string, sizeLabel: string, heightLabel: string, quantity: number) => void;
  repriceItems: (updates: { productId: string; sizeLabel: string; heightLabel: string; unitPrice: number; originalUnitPrice: number }[]) => void;
  clearCart: () => void;
  subtotal: number;
  originalSubtotal: number;
  totalSavings: number;
  itemsCount: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

// The previous key may contain demo products with obsolete prices.
const STORAGE_KEY = "abo_arab_cart_core_20261219";
// السلة القديمة كانت بتخزن سعر المنتج قبل الخصم. بنقراها وننقلها بدل ما نرميها،
// وصفحة السلة بتعيد تسعير كل سطر من الكتالوج قبل ما يظهر أو يتطلب.
const LEGACY_STORAGE_KEY = "abo_arab_cart_core_20261122";
const DISCOUNT_STORAGE_KEY = "abo_arab_discount";

function itemKey(productId: string, sizeLabel: string, heightLabel: string) {
  return `${productId}__${sizeLabel}__${heightLabel}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
      window.localStorage.removeItem(DISCOUNT_STORAGE_KEY);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      const key = itemKey(item.productId, item.sizeLabel, item.heightLabel);
      const existingIndex = prev.findIndex(
        (i) => itemKey(i.productId, i.sizeLabel, i.heightLabel) === key
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + item.quantity,
        };
        return next;
      }
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((productId: string, sizeLabel: string, heightLabel: string) => {
    setItems((prev) =>
      prev.filter((i) => itemKey(i.productId, i.sizeLabel, i.heightLabel) !== itemKey(productId, sizeLabel, heightLabel))
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, sizeLabel: string, heightLabel: string, quantity: number) => {
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.productId, i.sizeLabel, i.heightLabel) === itemKey(productId, sizeLabel, heightLabel)
            ? { ...i, quantity: Math.max(1, quantity) }
            : i
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // إعادة تسعير السطور اللي سعرها اتغير (خصم جديد أو تعديل سعر) من غير ما نلمس الكمية.
  const repriceItems = useCallback(
    (updates: { productId: string; sizeLabel: string; heightLabel: string; unitPrice: number; originalUnitPrice: number }[]) => {
      if (!updates.length) return;
      setItems((prev) =>
        prev.map((item) => {
          const match = updates.find(
            (u) =>
              u.productId === item.productId &&
              u.sizeLabel === item.sizeLabel &&
              u.heightLabel === item.heightLabel
          );
          return match ? { ...item, unitPrice: match.unitPrice, originalUnitPrice: match.originalUnitPrice } : item;
        })
      );
    },
    []
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );
  const originalSubtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.originalUnitPrice * i.quantity, 0),
    [items]
  );
  const totalSavings = originalSubtotal - subtotal;
  const itemsCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    repriceItems,
    clearCart,
    subtotal,
    originalSubtotal,
    totalSavings,
    itemsCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
