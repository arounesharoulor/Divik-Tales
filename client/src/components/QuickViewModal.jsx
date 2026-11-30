import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Heart, Plus, Minus, Sparkles, Droplets, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import SmartImage from './SmartImage';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!product) return null;

  const wished = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 5;
  const discount = Math.round(((product.mrp - product.retailPrice) / product.mrp) * 100);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-espresso-900/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-ivory-100 border border-gold-300 rounded-3xl shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-ivory-50/95 border border-gold-300 flex items-center justify-center text-espresso-900 hover:bg-rose-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-square bg-ivory-200 overflow-hidden">
          <SmartImage
            src={product.images?.[0]}
            alt={product.name}
            className={`w-full h-full object-cover ${outOfStock ? 'blur-sm opacity-65 scale-105' : ''}`}
          />
          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-espresso-900/25 backdrop-blur-[2px]">
              <span className="px-5 py-2.5 rounded-full bg-espresso-900/95 text-ivory-100 border border-gold-400/70 text-xs font-bold uppercase tracking-[0.2em] shadow-gold">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="text-[11px] uppercase tracking-[0.2em] text-gold-700 font-semibold block">
              {product.category} • {product.sku}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900 leading-tight">
              {product.name}
            </h3>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-espresso-900">₹{product.retailPrice}</span>
              <span className="text-sm text-espresso-600 line-through">₹{product.mrp}</span>
              {discount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold-100 text-gold-800">
                  {discount}% OFF
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-espresso-700 leading-relaxed">
              {product.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-espresso-800">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory-200 border border-gold-200">
                <Sparkles className="w-3 h-3 text-gold-600" /> {product.plating}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory-200 border border-gold-200">
                <Droplets className="w-3 h-3 text-gold-600" /> Waterproof
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory-200 border border-gold-200">
                <ShieldCheck className="w-3 h-3 text-gold-600" /> 316L Steel
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-gold-300 rounded-full bg-ivory-50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1.5 text-espresso-800 hover:text-gold-700"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-1.5 text-espresso-800 hover:text-gold-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  if (outOfStock) return;
                  addToCart(product, qty);
                  onClose();
                }}
                className={`flex-1 py-3 px-5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                  outOfStock
                    ? 'bg-rose-100 text-rose-500 border border-rose-300 cursor-not-allowed'
                    : 'bg-espresso-900 hover:bg-gold-600 text-ivory-100'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock ? 'Out of Stock' : `Add • ₹${product.retailPrice * qty}`}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-full border transition-colors ${
                  wished
                    ? 'bg-rose-400 text-white border-rose-400'
                    : 'bg-ivory-50 text-espresso-800 border-gold-300 hover:bg-rose-100'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="block text-center text-xs font-semibold text-gold-700 hover:text-espresso-900 underline"
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
