import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken } from './api';
import type { Cart } from './types';

type CartContextValue = {
  cart: Cart | null;
  itemCount: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  getProductQuantity: (productId: string, variantId?: string | null) => number;
  addToCart: (productId: string, quantity?: number, variantId?: string | null) => Promise<void>;
  setItemQuantity: (productId: string, quantity: number, variantId?: string | null) => Promise<void>;
  clearLocalCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const next = await apiRequest<Cart>('/v1/cart', {}, true);
      setCart(next);
    } catch {
      // Keep previous cart state if transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const getProductQuantity = useCallback(
    (productId: string, variantId?: string | null) => {
      if (!cart) return 0;
      const found = cart.items.find(
        (item) => item.productId === productId && (item.variantId ?? null) === (variantId ?? null),
      );
      return found?.quantity ?? 0;
    },
    [cart],
  );

  const addToCart = useCallback(
    async (productId: string, quantity = 1, variantId?: string | null) => {
      await apiRequest(
        '/v1/cart/items',
        {
          method: 'POST',
          body: JSON.stringify({
            productId,
            quantity,
            ...(variantId ? { variantId } : {}),
          }),
        },
        true,
      );
      await refreshCart();
    },
    [refreshCart],
  );

  const setItemQuantity = useCallback(
    async (productId: string, quantity: number, variantId?: string | null) => {
      await apiRequest(
        '/v1/cart/items',
        {
          method: 'PATCH',
          body: JSON.stringify({
            productId,
            quantity,
            ...(variantId ? { variantId } : {}),
          }),
        },
        true,
      );
      await refreshCart();
    },
    [refreshCart],
  );

  const clearLocalCart = useCallback(() => {
    setCart(null);
  }, []);

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        loading,
        refreshCart,
        getProductQuantity,
        addToCart,
        setItemQuantity,
        clearLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
