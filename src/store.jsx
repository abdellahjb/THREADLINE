import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getProduct, PROMO_CODES, SHIPPING } from './products.js';

const StoreContext = createContext(null);

function usePersist(key, initial) {
  const [value, setValue] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersist('tl-cart-v3', []);            // [{key, id, size, color, qty}]
  const [wishlist, setWishlist] = usePersist('tl-wishlist-v3', []); // [id]
  const [reviews, setReviews] = usePersist('tl-reviews-v3', {});    // {productId: [review]}
  const [orders, setOrders] = usePersist('tl-orders-v3', []);
  const [recent, setRecent] = usePersist('tl-recent-v3', []);       // [id]
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2400);
  }, []);

  // Drop lines whose product no longer exists in the catalog.
  const lines = useMemo(() => cart.map((l) => ({ ...l, product: getProduct(l.id) })).filter((l) => l.product), [cart]);

  const value = useMemo(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + l.qty * l.product.price, 0);

    const pricing = (shippingMethod = 'standard', promoCode = '') => {
      const promo = PROMO_CODES[promoCode];
      const promoValid = promo && (!promo.min || subtotal >= promo.min);
      const discount = promoValid && promo.percent ? +(subtotal * promo.percent / 100).toFixed(2) : 0;
      const m = SHIPPING[shippingMethod];
      const freeShip = (promoValid && promo.freeShipping) || (m.freeOver && subtotal >= m.freeOver) || subtotal === 0;
      const shipping = freeShip ? 0 : m.price;
      return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping), promoValid };
    };

    return {
      lines, count, subtotal, pricing,
      cartOpen, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
      addToCart(product, size, color, qty = 1) {
        const key = `${product.id}|${size}|${color}`;
        setCart((c) => {
          const existing = c.find((l) => l.key === key);
          if (existing) return c.map((l) => (l.key === key ? { ...l, qty: Math.min(product.stock, l.qty + qty) } : l));
          return [...c, { key, id: product.id, size, color, qty: Math.min(product.stock, qty) }];
        });
      },
      setQty: (key, qty) => setCart((c) => c.map((l) => {
        if (l.key !== key) return l;
        const p = getProduct(l.id);
        return { ...l, qty: Math.min(p.stock, qty) };
      }).filter((l) => l.qty > 0)),
      removeLine: (key) => setCart((c) => c.filter((l) => l.key !== key)),
      clearCart: () => setCart([]),

      wishlist,
      isWished: (id) => wishlist.includes(id),
      toggleWish(id) {
        const had = wishlist.includes(id);
        setWishlist((w) => (had ? w.filter((x) => x !== id) : [...w, id]));
        notify(had ? 'Removed from wishlist' : 'Saved to wishlist ♥');
      },

      userReviews: (id) => reviews[id] || [],
      addReview: (id, review) => setReviews((r) => ({ ...r, [id]: [{ ...review, id: Date.now(), date: new Date().toISOString().slice(0, 10) }, ...(r[id] || [])] })),

      orders,
      placeOrder(order) { setOrders((o) => [order, ...o]); setCart([]); },

      recent,
      markViewed: (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)),

      toast, notify,
    };
  }, [lines, cartOpen, wishlist, reviews, orders, recent, toast, notify, setCart, setWishlist, setReviews, setOrders, setRecent]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
