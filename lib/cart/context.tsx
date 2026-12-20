'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/client';
import { CartItem, Cart } from '@/types';
import { useToast } from '@/components/ui/Toast';

interface CartContextType {
  cart: Cart;
  isLoading: boolean;
  addToCart: (productId: string, variantId: string | null, quantity: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState<Cart>({ items: [], subtotal: 0, total_items: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string>('');
  const supabase = createClient();

  useEffect(() => {
    // Get or create session ID for guest users
    let storedSessionId = localStorage.getItem('cart_session_id');
    if (!storedSessionId) {
      storedSessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cart_session_id', storedSessionId);
    }
    setSessionId(storedSessionId);
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          variant_id,
          quantity,
          created_at,
          product:products(id, name, slug, price),
          variant:product_variants(id, name, price, stock_quantity)
        `);

      if (isAuthenticated && user) {
        query = query.eq('user_id', user.id);
      } else {
        const storedSessionId = localStorage.getItem('cart_session_id');
        if (storedSessionId) {
          query = query.eq('session_id', storedSessionId);
        }
      }

      const { data, error } = await query;

      if (error) throw error;

      const items: CartItem[] = (data || []).map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: item.product?.name || '',
        product_slug: item.product?.slug || '',
        variant_name: item.variant?.name || null,
        sku: (item as any).variant?.sku || (item as any).product?.sku || '',
        quantity: item.quantity,
        unit_price: (item as any).variant?.price || (item as any).product?.price || 0,
        image_url: undefined,
      }));

      const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

      setCart({
        items,
        subtotal,
        total_items: items.reduce((sum, item) => sum + item.quantity, 0),
      });
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId: string, variantId: string | null, quantity: number) => {
    try {
      // Check if item already exists
      const existingItem = cart.items.find(
        (item) => item.product_id === productId && item.variant_id === variantId
      );

      if (existingItem) {
        await updateQuantity(existingItem.id, existingItem.quantity + quantity);
        showToast({
          type: 'success',
          message: 'Added to cart!',
          description: 'Item quantity updated.',
        });
        return;
      }

      // Get or create cart first
      let cartId: string;
      
      // Check if cart exists
      let cartQuery = supabase.from('carts').select('id').limit(1);
      
      if (isAuthenticated && user) {
        cartQuery = cartQuery.eq('user_id', user.id);
      } else {
        cartQuery = cartQuery.eq('session_id', sessionId);
      }

      const { data: existingCart } = await cartQuery.single();

      if (existingCart) {
        cartId = (existingCart as any).id;
      } else {
        // Create new cart
        const cartData: any = {};
        
        if (isAuthenticated && user) {
          cartData.user_id = user.id;
        } else {
          cartData.session_id = sessionId;
        }

        const { data: newCart, error: cartError } = await supabase
          .from('carts')
          .insert([cartData as any])
          .select('id')
          .single();

        if (cartError) throw cartError;
        cartId = (newCart as any).id;
      }

      // Get product details for optimistic update
      const { data: product } = await supabase
        .from('products')
        .select('name, slug, price')
        .eq('id', productId)
        .single();

      let price = (product as any)?.price || 0;
      let variantName = null;

      // If variant selected, get variant price
      if (variantId) {
        const { data: variant } = await supabase
          .from('product_variants')
          .select('name, price')
          .eq('id', variantId)
          .single();
        
        if ((variant as any)?.price) {
          price = (variant as any).price;
        }
        variantName = (variant as any)?.name || null;
      }

      // Now add item to cart
      const insertData: any = {
        cart_id: cartId,
        product_id: productId,
        variant_id: variantId,
        quantity,
        price,
      };

      if (isAuthenticated && user) {
        insertData.user_id = user.id;
      } else {
        insertData.session_id = sessionId;
      }

      const { data: newItem, error } = await supabase
        .from('cart_items')
        .insert([insertData as any])
        .select('id')
        .single();

      if (error) throw error;

      // Optimistic update - add to cart immediately
      const newCartItem: CartItem = {
        id: (newItem as any).id,
        product_id: productId,
        variant_id: variantId,
        product_name: (product as any)?.name || '',
        product_slug: (product as any)?.slug || '',
        variant_name: variantName,
        sku: '',
        quantity,
        unit_price: price,
      };

      setCart((prevCart) => {
        const newItems = [...prevCart.items, newCartItem];
        return {
          items: newItems,
          subtotal: newItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
          total_items: newItems.reduce((sum, item) => sum + item.quantity, 0),
        };
      });

      showToast({
        type: 'success',
        message: 'Added to cart!',
        description: 'Item has been added to your cart.',
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast({
        type: 'error',
        message: 'Failed to add to cart',
        description: (error as Error).message,
      });
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) {
      await removeFromCart(itemId);
      return;
    }

    // Optimistic update - update UI immediately
    setCart((prevCart) => ({
      ...prevCart,
      items: prevCart.items.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      ),
      subtotal: prevCart.items.reduce(
        (sum, item) => sum + (item.id === itemId ? item.unit_price * quantity : item.unit_price * item.quantity),
        0
      ),
      total_items: prevCart.items.reduce(
        (sum, item) => sum + (item.id === itemId ? quantity : item.quantity),
        0
      ),
    }));

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity } as any)
        .eq('id', itemId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating quantity:', error);
      // Revert on error
      await fetchCart();
      showToast({
        type: 'error',
        message: 'Failed to update quantity',
        description: (error as Error).message,
      });
    }
  };

  const removeFromCart = async (itemId: string) => {
    // Optimistic update - remove from UI immediately
    const itemToRemove = cart.items.find((item) => item.id === itemId);
    if (!itemToRemove) return;

    setCart((prevCart) => {
      const newItems = prevCart.items.filter((item) => item.id !== itemId);
      return {
        items: newItems,
        subtotal: newItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
        total_items: newItems.reduce((sum, item) => sum + item.quantity, 0),
      };
    });

    try {
      const { error } = await supabase.from('cart_items').delete().eq('id', itemId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Removed from cart',
      });
    } catch (error) {
      console.error('Error removing from cart:', error);
      // Revert on error
      await fetchCart();
      showToast({
        type: 'error',
        message: 'Failed to remove item',
        description: (error as Error).message,
      });
    }
  };

  const clearCart = async () => {
    try {
      let query = supabase.from('cart_items').delete();

      if (isAuthenticated && user) {
        query = query.eq('user_id', user.id);
      } else {
        query = query.eq('session_id', sessionId);
      }

      const { error } = await query;

      if (error) throw error;

      setCart({ items: [], subtotal: 0, total_items: 0 });
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const refreshCart = async () => {
    await fetchCart();
  };

  const value: CartContextType = {
    cart,
    isLoading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
