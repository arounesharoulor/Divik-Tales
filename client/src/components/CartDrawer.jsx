import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore, getEffectiveUnitPrice } from '../context/StoreContext';
import SmartImage from './SmartImage';

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
  } = useStore();

  if (!cartOpen) return null;

  const targetThreshold = 999;
  const progress = Math.min(100, Math.round((cartSubtotal / targetThreshold) * 100));
  const remaining = Math.max(0, targetThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-espresso-900/50 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-ivory-100 h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gold-200 flex items-center justify-between bg-ivory-50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-gold-600" />
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Your Jewelry Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-ivory-200 text-espresso-800"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3 bg-ivory-200/80 border-b border-gold-200">
          <div className="flex items-center justify-between text-xs font-medium text-espresso-800 mb-1.5">
            <span>
              {remaining > 0 ? (
                <>Add ₹{remaining} more for Free Pan-India Shipping</>
              ) : (
                <span className="text-gold-700 font-semibold">Unlocked Free Pan-India Shipping!</span>
              )}
            </span>
          </div>
          <div className="w-full h-1.5 bg-gold-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold-500 to-rose-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-20 h-20 rounded-full bg-ivory-200 border border-gold-200 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-gold-600" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso-900">Your bag is empty</h3>
              <p className="text-sm text-espresso-600 mt-1 max-w-xs">
                Discover anti-tarnish 18K gold-plated pieces crafted for everyday elegance.
              </p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-semibold uppercase tracking-wider hover:bg-gold-600 transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.map(({ product, quantity }) => {
              const unitPrice = getEffectiveUnitPrice(product);
              const lineTotal = unitPrice * quantity;
              return (
                <div
                  key={product._id}
                  className="flex gap-4 p-3 rounded-2xl bg-ivory-50 border border-gold-200/70"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-ivory-200 shrink-0"
                  >
                    <SmartImage
                      src={product.images?.[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="font-serif text-base font-semibold text-espresso-900 line-clamp-1 hover:text-gold-700"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product._id)}
                        className="text-espresso-600 hover:text-rose-500 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-espresso-600">₹{unitPrice}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-gold-200 rounded-full bg-ivory-100">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product._id, quantity - 1)}
                          className="p-1.5 text-espresso-800 hover:text-gold-700"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product._id, quantity + 1)}
                          className="p-1.5 text-espresso-800 hover:text-gold-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-espresso-900">₹{lineTotal}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-gold-200 bg-ivory-50 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-espresso-700">Subtotal</span>
              <span className="text-xl font-bold text-espresso-900">₹{cartSubtotal}</span>
            </div>
            <Link
              to="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
