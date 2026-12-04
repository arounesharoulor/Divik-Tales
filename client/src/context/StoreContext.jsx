import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const StoreContext = createContext(null);

export function getEffectiveUnitPrice(product) {
  if (!product) return 0;
  return product.retailPrice;
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dt_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dt_wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('dt_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('dt_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    const token = localStorage.getItem('dt_token');
    if (token) {
      apiFetch('/auth/me')
        .then((res) => setUser(res.user))
        .catch(() => {
          localStorage.removeItem('dt_token');
          setUser(null);
        });
    }
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const addToCart = (product, qty = 1, openDrawer = true) => {
    const addQty = Math.max(1, qty);
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + addQty }
            : item
        );
      }
      return [...prev, { product, quantity: addQty }];
    });
    if (openDrawer) {
      setCartOpen(true);
      showToast(`Added "${product.name}" to your bag`);
    }
  };

  const updateCartQty = (productId, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product._id === productId ? { ...item, quantity: nextQty } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((p) => p._id !== product._id);
      }
      showToast('Saved to wishlist');
      return [...prev, product];
    });
  };

  const isWishlisted = (productId) => wishlist.some((p) => p._id === productId);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + getEffectiveUnitPrice(item.product) * item.quantity,
    0
  );

  const loginSuccess = (token, userData) => {
    localStorage.setItem('dt_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('dt_token');
    setUser(null);
    showToast('Signed out');
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        user,
        loginSuccess,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
