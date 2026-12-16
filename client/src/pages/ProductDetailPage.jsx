import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  Heart,
  Droplets,
  ShieldCheck,
  Plus,
  Minus,
  Star,
  ArrowLeft,
  Gift,
  Truck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Award,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';
import SmartImage from '../components/SmartImage';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';

const ACCORDION_ITEMS = [
  {
    id: 'craft',
    title: 'Craftsmanship & Materials',
    body: 'Forged from surgical-grade 316L stainless steel and vacuum-coated with genuine 18K PVD gold. Hypoallergenic, nickel-free, and engineered to resist tarnishing or fading.',
  },
  {
    id: 'care',
    title: 'Waterproof & Care Guide',
    body: '100% waterproof and sweatproof — wear it in the shower, during workouts, or in humid weather. Wipe gently with the complimentary Divik Tales microfiber cloth after perfume exposure.',
  },
  {
    id: 'shipping',
    title: 'Shipping, Returns & Exchanges',
    body: 'Dispatched within 24–48 hours in our signature keepsake box (Free shipping ₹999+, Online UPI / NetBanking only). Returns or exchanges are accepted strictly for Defective Products or Misplaced Orders with clear photo proof.',
  },
];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, setCartOpen, toggleWishlist, isWishlisted, user, showToast } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    customerName: user?.name || '',
    rating: 5,
    comment: '',
  });
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [giftWrap, setGiftWrap] = useState('Signature Box');
  const [openAccordion, setOpenAccordion] = useState('craft');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    apiFetch(`/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
        setSelectedImage(0);
        setQty(1);
        if (res.product?._id) {
          apiFetch(`/reviews?productId=${res.product._id}`)
            .then((r) => setReviews(Array.isArray(r) ? r : []))
            .catch(() => {});
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!product?._id) return;
    try {
      const created = await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: product._id,
          customerName: reviewForm.customerName || user?.name || 'Guest',
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewForm({ customerName: user?.name || '', rating: 5, comment: '' });
      showToast('Thank you for your review!');
    } catch (err) {
      showToast(err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-3xl bg-ivory-200 animate-pulse" />
          <div className="h-96 rounded-3xl bg-ivory-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-espresso-900">Product not found</h2>
        <Link
          to="/shop"
          className="mt-4 inline-block px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-semibold uppercase"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const unitPrice = product.retailPrice;
  const outOfStock = (product.stock ?? 0) <= 5;
  const discount = Math.round(((product.mrp - product.retailPrice) / product.mrp) * 100);
  const wished = isWishlisted(product._id);

  const mediaItems = [
    ...(product.images || []).map((src) => ({ type: 'image', src })),
    ...(product.videos || []).map((src) => ({ type: 'video', src })),
  ];
  const safeMediaIndex = mediaItems.length > 0 ? selectedImage % mediaItems.length : 0;
  const activeMedia = mediaItems[safeMediaIndex];
  const goPrevMedia = () =>
    setSelectedImage((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  const goNextMedia = () =>
    setSelectedImage((prev) => (prev + 1) % mediaItems.length);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-espresso-700 hover:text-gold-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Collection
        </button>
        <div className="text-xs text-espresso-600 hidden sm:flex items-center gap-2">
          <Link to="/" className="hover:text-gold-700">Home</Link>
          <span>/</span>
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-gold-700">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-espresso-900 font-medium">{product.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Luxury Image & Video Carousel */}
        <Reveal direction="right" className="lg:col-span-6 space-y-4 lg:sticky lg:top-28">
          <div className="group relative aspect-square rounded-[2rem] overflow-hidden bg-ivory-200 border border-gold-300/80 shadow-gold">
            <AnimatePresence mode="wait">
              {activeMedia?.type === 'video' ? (
                <motion.div
                  key={`video-${safeMediaIndex}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full bg-espresso-900"
                >
                  <video
                    src={activeMedia.src}
                    controls
                    playsInline
                    className={`w-full h-full object-cover ${outOfStock ? 'blur-sm opacity-65' : ''}`}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={`image-${safeMediaIndex}`}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full"
                >
                  <SmartImage
                    src={activeMedia?.src || product.images?.[0]}
                    alt={product.name}
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                      outOfStock ? 'blur-sm opacity-65 scale-105' : 'group-hover:scale-110'
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {mediaItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrevMedia}
                  aria-label="Previous media"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-ivory-50/90 hover:bg-ivory-50 border border-gold-300 text-espresso-900 flex items-center justify-center shadow-card transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNextMedia}
                  aria-label="Next media"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-ivory-50/90 hover:bg-ivory-50 border border-gold-300 text-espresso-900 flex items-center justify-center shadow-card transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <span className="absolute bottom-5 left-5 z-10 px-3 py-1 rounded-full bg-espresso-900/80 text-ivory-100 text-[11px] backdrop-blur-sm">
                  {safeMediaIndex + 1} / {mediaItems.length}
                </span>
              </>
            )}

            {outOfStock && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-espresso-900/25 backdrop-blur-[2px] pointer-events-none">
                <span className="px-6 py-3 rounded-full bg-espresso-900/95 text-ivory-100 border border-gold-400/70 text-sm font-bold uppercase tracking-[0.22em] shadow-gold">
                  Out of Stock
                </span>
              </div>
            )}
            {product.badge && (
              <span className="absolute top-5 left-5 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-espresso-900/90 text-gold-300 text-xs font-semibold backdrop-blur-sm shadow-sm pointer-events-none">
                <Award className="w-3.5 h-3.5" />
                {product.badge}
              </span>
            )}
            <span className="absolute bottom-5 right-5 z-10 px-3.5 py-1.5 rounded-full bg-ivory-50/90 backdrop-blur-sm border border-gold-300 text-[11px] font-semibold text-espresso-900 pointer-events-none">
              18K PVD Anti-Tarnish
            </span>
          </div>

          {mediaItems.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {mediaItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative w-24 h-24 shrink-0 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                    safeMediaIndex === idx
                      ? 'border-gold-500 scale-105 shadow-gold'
                      : 'border-gold-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  {item.type === 'video' ? (
                    <div className="relative w-full h-full bg-espresso-900">
                      <video src={item.src} muted playsInline className="w-full h-full object-cover opacity-80" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-8 h-8 rounded-full bg-ivory-50/90 text-espresso-900 flex items-center justify-center shadow">
                          <Play className="w-4 h-4 fill-espresso-900 ml-0.5" />
                        </span>
                      </span>
                    </div>
                  ) : (
                    <SmartImage src={item.src} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </Reveal>

        {/* Right: Editorial Details & Interactive Controls */}
        <Reveal direction="left" delay={100} className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.24em] text-gold-700 font-semibold">
                {product.category} • {product.sku}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ivory-50 border border-gold-200 text-xs font-semibold text-espresso-900">
                <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                {product.rating} ({product.numReviews} reviews)
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-espresso-900 mt-3 leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Pricing Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-ivory-50 to-ivory-200/70 border border-gold-300/80 shadow-card flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-espresso-600 font-semibold">
                Inclusive of all taxes
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-3xl sm:text-4xl font-bold text-espresso-900">
                  ₹{unitPrice}
                </span>
                <span className="text-base text-espresso-600 line-through">₹{product.mrp}</span>
              </div>
            </div>
            {discount > 0 && (
              <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-rose-100 text-rose-500 border border-rose-300/70">
                Save {discount}%
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-espresso-700 leading-relaxed">
            {product.description}
          </p>

          {/* Packaging Choice */}
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-wider font-semibold text-espresso-800 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-gold-600" /> Complimentary Presentation
            </p>
            <div className="flex flex-wrap gap-2.5">
              {['Signature Box', 'Velvet Travel Pouch', 'Gift-Wrapped Note'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setGiftWrap(opt)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-300 ${
                    giftWrap === opt
                      ? 'bg-espresso-900 text-gold-200 border-gold-500 shadow-sm scale-[1.02]'
                      : 'bg-ivory-50 text-espresso-800 border-gold-200 hover:border-gold-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-gold-300 rounded-full bg-ivory-50 px-2 py-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-espresso-800 hover:text-gold-700 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2 text-espresso-800 hover:text-gold-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => !outOfStock && addToCart(product, qty)}
                className={`flex-1 py-4 px-6 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 ${
                  outOfStock
                    ? 'bg-rose-100 text-rose-500 border border-rose-300 cursor-not-allowed'
                    : 'bg-espresso-900 hover:bg-gold-600 text-ivory-100 shadow-gold hover:-translate-y-0.5'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock ? 'Currently Out of Stock' : `Add to Bag — ₹${unitPrice * qty}`}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`p-4 rounded-full border transition-all duration-300 hover:scale-105 ${
                  wished
                    ? 'bg-rose-400 text-white border-rose-400'
                    : 'bg-ivory-50 text-espresso-800 border-gold-300 hover:bg-rose-100'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-5 h-5 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>

            {!outOfStock && (
              <button
                type="button"
                onClick={() => {
                  addToCart(product, qty, false);
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="w-full py-4 px-7 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 hover:from-gold-600 hover:to-gold-500 text-espresso-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-gold hover:-translate-y-0.5 transition-all duration-300"
              >
                Buy Now — ₹{unitPrice * qty}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 4-Pillar Trust Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { icon: Award, label: product.plating },
              { icon: Droplets, label: '100% Waterproof' },
              { icon: ShieldCheck, label: product.material },
              { icon: Truck, label: '24-48h Dispatch' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="p-3 rounded-2xl bg-ivory-50 border border-gold-200/80 text-center hover:border-gold-400 transition-colors"
              >
                <Icon className="w-4 h-4 text-gold-600 mx-auto mb-1.5" />
                <p className="text-[11px] font-semibold text-espresso-900 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Smooth Accordion Details */}
          <div className="border-t border-gold-200 pt-4 divide-y divide-gold-200">
            {ACCORDION_ITEMS.map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div key={item.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                    className="w-full flex items-center justify-between text-left font-serif text-lg font-bold text-espresso-900 hover:text-gold-700 transition-colors"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gold-600 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? 'max-h-40 opacity-100 pt-2' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="text-xs sm:text-sm text-espresso-700 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Return or Replace Policy & Action right on Product Details */}
          <div className="p-5 rounded-3xl bg-rose-50/70 border border-rose-200/80 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso-900 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-rose-500" /> Return or Replace Guarantee
                </h3>
                <p className="text-xs text-espresso-700 mt-1 leading-relaxed">
                  Accepted strictly for <strong>Defective Products</strong>,{' '}
                  <strong>Damaged in Transit</strong>, or <strong>Misplaced / Wrong Items</strong>{' '}
                  with a clear photo of the defect.{' '}
                  {!user && 'Sign in to store your Return/Replace request in your Order History.'}
                </p>
              </div>
            </div>
            <Link
              to={user ? '/returns' : '/login'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs uppercase tracking-wider transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {user ? 'Request Return / Replace' : 'Sign In to Return / Replace'}
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 pt-12 border-t border-gold-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold">
              Verified Feedback
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
              Customer Reviews
            </h2>
          </div>

          <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-5 flex items-center justify-between shadow-card">
            <div>
              <span className="font-serif text-4xl font-bold text-espresso-900">
                {reviews.length > 0
                  ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
                  : product.rating}
              </span>
              <span className="text-sm text-espresso-600 ml-1">/ 5</span>
              <p className="text-xs text-espresso-600 mt-0.5">
                Based on {reviews.length > 0 ? reviews.length : product.numReviews} ratings
              </p>
            </div>
            <div className="flex gap-1 text-gold-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-current" />
              ))}
            </div>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 space-y-4 shadow-card"
          >
            <h3 className="font-serif text-xl font-bold text-espresso-900">Write a Review</h3>
            <input
              required
              placeholder="Your Name"
              value={reviewForm.customerName}
              onChange={(e) => setReviewForm({ ...reviewForm, customerName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
            />

            <div>
              <p className="text-xs font-semibold text-espresso-700 mb-1.5">Your Rating</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= reviewForm.rating
                          ? 'fill-gold-400 text-gold-400'
                          : 'text-gold-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              required
              rows={3}
              placeholder="Share how this piece looks and feels..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider shadow-gold transition-colors"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-ivory-50 p-10 rounded-3xl border border-gold-200 text-center">
              <p className="font-serif text-xl font-semibold text-espresso-900">
                No reviews yet for this piece
              </p>
              <p className="text-xs text-espresso-600 mt-1">
                Be the first customer to share your experience!
              </p>
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r._id}
                className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 space-y-3 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gold-100 border border-gold-300 flex items-center justify-center font-serif font-bold text-espresso-900">
                      {r.customerName?.[0]?.toUpperCase() || 'D'}
                    </div>
                    <div>
                      <p className="font-serif text-lg font-bold text-espresso-900 leading-none">
                        {r.customerName}
                      </p>
                      <p className="text-[11px] text-espresso-600 mt-1">
                        {new Date(r.createdAt).toLocaleDateString()} • Verified Review
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < r.rating ? 'fill-current' : 'text-gold-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-espresso-800 leading-relaxed">“{r.comment}”</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-gold-200">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold">
              Complete Your Look
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1 mb-8">
              You May Also Adore
            </h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {related.map((p, idx) => (
              <Reveal key={p._id} delay={idx * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
