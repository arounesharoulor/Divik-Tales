import { useState } from 'react';
import { Heart, ShoppingBag, Star, Sparkles, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import SmartImage from './SmartImage';
import QuickViewModal from './QuickViewModal';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);

  const wished = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 5;
  const discount = Math.round(((product.mrp - product.retailPrice) / product.mrp) * 100);
  const hasSecondImage = product.images && product.images.length > 1;

  return (
    <>
      <div className="group relative bg-ivory-50 border border-gold-200/80 hover:border-gold-400 rounded-3xl overflow-hidden shadow-card hover:shadow-gold hover:-translate-y-1.5 transition-all duration-500 flex flex-col">
        {/* Shimmer sweep overlay on hover */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-3xl">
          <div className="card-shimmer w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full" />
        </div>

        <div className="relative aspect-[4/4.3] bg-ivory-200 overflow-hidden">
          <Link to={`/product/${product.slug}`} className="block w-full h-full relative">
            <SmartImage
              src={product.images?.[0]}
              alt={product.name}
              className={`w-full h-full object-cover transition-all duration-700 ${
                outOfStock
                  ? 'blur-sm opacity-65 scale-105'
                  : hasSecondImage
                  ? 'group-hover:opacity-0 group-hover:scale-105'
                  : 'group-hover:scale-110'
              }`}
            />
            {!outOfStock && hasSecondImage && (
              <SmartImage
                src={product.images[1]}
                alt={`${product.name} alternate view`}
                className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700"
              />
            )}
          </Link>

          {/* Centered Out of Stock Overlay */}
          {outOfStock && (
            <Link
              to={`/product/${product.slug}`}
              className="absolute inset-0 z-20 flex items-center justify-center bg-espresso-900/25 backdrop-blur-[2px]"
            >
              <span className="px-5 py-2.5 rounded-full bg-espresso-900/95 text-ivory-100 border border-gold-400/70 text-xs font-bold uppercase tracking-[0.2em] shadow-gold">
                Out of Stock
              </span>
            </Link>
          )}

          {/* Top Badges */}
          {!outOfStock && (
            <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
              {product.badge && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-espresso-900/90 text-ivory-100 backdrop-blur-sm">
                  <Sparkles className="w-3 h-3 text-gold-300" />
                  {product.badge}
                </span>
              )}
              {discount > 0 && (
                <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gold-100/95 text-gold-800 border border-gold-300/60">
                  {discount}% OFF
                </span>
              )}
            </div>
          )}

          {/* Right Action Icons: Wishlist + Quick View */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle Wishlist"
              className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 border ${
                wished
                  ? 'bg-rose-400 text-white border-rose-400 scale-105'
                  : 'bg-ivory-50/90 text-espresso-800 border-gold-200 hover:bg-rose-100 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="Quick View"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-ivory-50/90 text-espresso-800 border border-gold-200 hover:bg-gold-500 hover:text-white hover:border-gold-500 backdrop-blur-sm transition-all duration-300 lg:opacity-0 lg:translate-x-2 lg:group-hover:opacity-100 lg:group-hover:translate-x-0"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* Slide-up Quick Add (hidden when out of stock) */}
          {!outOfStock && (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="
                absolute bottom-3 left-3 right-3 z-20 py-2.5 px-4 rounded-2xl
                bg-espresso-900/95 hover:bg-gold-600 text-ivory-100
                text-xs font-semibold tracking-wider uppercase
                flex items-center justify-center gap-2
                opacity-100 lg:opacity-0 lg:translate-y-3 lg:group-hover:opacity-100 lg:group-hover:translate-y-0
                transition-all duration-300 shadow-lg backdrop-blur-sm
              "
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Bag
            </button>
          )}
        </div>

        <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-wider text-gold-700 font-semibold mb-1">
              <span className="truncate">{product.category}</span>
              <span className="inline-flex items-center gap-1 text-espresso-700 shrink-0">
                <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
                {product.rating}
              </span>
            </div>
            <Link
              to={`/product/${product.slug}`}
              className="font-serif text-sm sm:text-lg font-semibold text-espresso-900 hover:text-gold-700 transition-colors line-clamp-1"
            >
              {product.name}
            </Link>
            <p className="text-[11px] sm:text-xs text-espresso-600 mt-0.5 line-clamp-1">
              {product.plating} • Waterproof
            </p>
          </div>

          <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-gold-200/60 flex items-center justify-between gap-1">
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-base sm:text-lg font-bold text-espresso-900">₹{product.retailPrice}</span>
              <span className="text-[11px] sm:text-xs text-espresso-600 line-through">₹{product.mrp}</span>
            </div>
            <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider text-rose-500">
              Anti-Tarnish
            </span>
          </div>
        </div>
      </div>

      {quickOpen && <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />}
    </>
  );
}
