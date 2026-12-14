import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cartService from '../services/cartService';
import { apiMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useSystem } from './SystemContext';
import { useToast } from './ToastContext';

const GUEST_KEY = 'agniya_guest_cart';
const CartContext = createContext(null);

const readGuest = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const writeGuest = (items) => {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  } catch (error) {
    // Storage can be unavailable in private mode; state still works.
  }
};

const buildPricing = (items, discount = 0, config = {}) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const threshold = Number(config.freeDeliveryThreshold ?? 1500);
  const fee = Number(config.deliveryFee ?? 99);
  const deliveryFee = subtotal > 0 && subtotal < threshold ? fee : 0;
  return {
    subtotal,
    discount,
    deliveryFee,
    total: Math.max(0, Math.round(subtotal - discount + deliveryFee)),
    freeDeliveryThreshold: threshold,
    amountToFreeDelivery: Math.max(0, Math.round(threshold - subtotal)),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
};

const buildLocalCart = (items, config) => {
  const lines = items.map((item) => ({ ...item, lineTotal: item.price * item.quantity }));
  return { items: lines, coupon: null, pricing: buildPricing(lines, 0, config), removed: [] };
};

const normalizeProduct = (product, quantity) => ({
  productId: product._id || product.productId,
  name: product.name,
  slug: product.slug,
  image: product.images?.[0] || product.image || '',
  unit: product.unit || '',
  price: Number(product.price),
  mrp: Number(product.mrp),
  stock: Number(product.stock ?? 999),
  quantity,
  category: product.category
    ? { name: product.category.name, slug: product.category.slug }
    : null,
});

const EMPTY_CART = buildLocalCart([], {});

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { config } = useSystem();
  const { push } = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const previousUser = useRef(null);

  const pricingConfig = useMemo(
    () => ({
      freeDeliveryThreshold: config.freeDeliveryThreshold,
      deliveryFee: config.deliveryFee,
    }),
    [config.freeDeliveryThreshold, config.deliveryFee]
  );

  // Hydrate guest cart or sync the local cart into the server cart at sign-in.
  useEffect(() => {
    if (authLoading) return undefined;
    let cancelled = false;

    async function hydrate() {
      if (user) {
        setLoading(true);
        const guestItems = readGuest();
        if (guestItems.length) {
          setSyncing(true);
          for (const item of guestItems) {
            try {
              // eslint-disable-next-line no-await-in-loop
              await cartService.add(item.productId, item.quantity);
            } catch (error) {
              // Ignore unavailable items; server cart remains authoritative.
            }
          }
          writeGuest([]);
          setSyncing(false);
        }

        try {
          const data = await cartService.get();
          if (!cancelled) setCart(data.cart);
        } catch (error) {
          if (!cancelled && error?.response?.status !== 401) {
            push(apiMessage(error, 'Could not load your saved cart.'), 'error');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      } else {
        const guestItems = readGuest();
        if (!cancelled) {
          setCart(buildLocalCart(guestItems, pricingConfig));
          setLoading(false);
        }
      }
      previousUser.current = user?.id || null;
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [user?.id, authLoading, pricingConfig, push]);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(buildLocalCart(readGuest(), pricingConfig));
      return;
    }
    try {
      const data = await cartService.get();
      setCart(data.cart);
    } catch (error) {
      // Leave the last known cart intact.
    }
  }, [user, pricingConfig]);

  const addItem = useCallback(
    async (product, quantity = 1) => {
      setBusy(true);
      try {
        if (user) {
          const data = await cartService.add(product._id || product.productId, quantity);
          setCart(data.cart);
          push(data.message || 'Added to cart.');
          return true;
        }

        const items = readGuest();
        const id = product._id || product.productId;
        const stock = Number(product.stock ?? 999);
        const existing = items.find((item) => item.productId === id);
        const requested = (existing?.quantity || 0) + quantity;
        const allowed = Math.max(1, Math.min(requested, stock, 50));

        if (existing) {
          existing.quantity = allowed;
        } else {
          items.push(normalizeProduct(product, allowed));
        }
        writeGuest(items);
        setCart(buildLocalCart(items, pricingConfig));
        if (requested > stock) push(`Only ${stock} available — quantity adjusted.`, 'info');
        else push('Added to cart.');
        return true;
      } catch (error) {
        push(apiMessage(error, 'Could not add this item to your cart.'), 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [user, pricingConfig, push]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      setBusy(true);
      try {
        if (user) {
          const data = await cartService.update(productId, quantity);
          setCart(data.cart);
          return true;
        }

        let items = readGuest();
        if (quantity <= 0) {
          items = items.filter((item) => item.productId !== productId);
        } else {
          items = items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(quantity, item.stock || 50, 50) }
              : item
          );
        }
        writeGuest(items);
        setCart(buildLocalCart(items, pricingConfig));
        return true;
      } catch (error) {
        push(apiMessage(error, 'Could not update the quantity.'), 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [user, pricingConfig, push]
  );

  const removeItem = useCallback(
    async (productId) => {
      setBusy(true);
      try {
        if (user) {
          const data = await cartService.remove(productId);
          setCart(data.cart);
        } else {
          const items = readGuest().filter((item) => item.productId !== productId);
          writeGuest(items);
          setCart(buildLocalCart(items, pricingConfig));
        }
        push('Item removed from cart.', 'info');
        return true;
      } catch (error) {
        push(apiMessage(error, 'Could not remove this item.'), 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [user, pricingConfig, push]
  );

  const clearCart = useCallback(async () => {
    setBusy(true);
    try {
      if (user) {
        const data = await cartService.clear();
        setCart(data.cart);
      } else {
        writeGuest([]);
        setCart(buildLocalCart([], pricingConfig));
      }
      return true;
    } catch (error) {
      push(apiMessage(error, 'Could not clear your cart.'), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  }, [user, pricingConfig, push]);

  const applyCoupon = useCallback(
    async (code) => {
      if (!user) {
        push('Sign in to apply a coupon to your cart.', 'info');
        return false;
      }
      setBusy(true);
      try {
        const data = await cartService.applyCoupon(code);
        setCart(data.cart);
        push(data.cart?.coupon?.message || 'Coupon applied.');
        return true;
      } catch (error) {
        push(apiMessage(error, 'This coupon could not be applied.'), 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [user, push]
  );

  const removeCoupon = useCallback(async () => {
    if (!user) return false;
    setBusy(true);
    try {
      const data = await cartService.removeCoupon();
      setCart(data.cart);
      push('Coupon removed.', 'info');
      return true;
    } catch (error) {
      push(apiMessage(error, 'Could not remove the coupon.'), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  }, [user, push]);

  const itemCount = cart?.pricing?.itemCount ?? 0;

  const value = useMemo(
    () => ({
      cart,
      items: cart?.items || [],
      pricing: cart?.pricing || EMPTY_CART.pricing,
      coupon: cart?.coupon || null,
      itemCount,
      loading,
      busy,
      syncing,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      refreshCart,
    }),
    [
      cart,
      itemCount,
      loading,
      busy,
      syncing,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      refreshCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
