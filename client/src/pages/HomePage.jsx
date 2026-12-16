import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  Droplets,
  ShieldCheck,
  Truck,
  ArrowRight,
  Star,
  Crown,
  Gem,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import ProductCard from '../components/ProductCard';
import SmartImage from '../components/SmartImage';
import Reveal from '../components/Reveal';

const CATEGORY_CARDS = [
  {
    name: 'Hair Accessories',
    tagline: 'Tulip Bow, Vines & Clips',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Watch',
    tagline: 'Traditional & Occasional',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Earrings',
    tagline: 'Western, Studs & Hoops',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Necklaces',
    tagline: 'Pendant & Western Chain',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Bracelets',
    tagline: 'Kada, Hand Cuff & Charm',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Anklets',
    tagline: 'Waterproof Chains',
    image: 'https://images.unsplash.com/photo-1601121141797-c2d4222ef7ed?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Men Accessories',
    tagline: 'Studs & Hoops',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Phone Charms',
    tagline: 'Beaded & Pearl Charms',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=600&q=80',
  },
];

const TRUST_ITEMS = [
  { icon: Droplets, title: '100% Waterproof', desc: 'Shower, sweat & perfume resistant' },
  { icon: Gem, title: '18K PVD Gold', desc: 'Long-lasting anti-tarnish finish' },
  { icon: ShieldCheck, title: 'Skin-Safe 316L Steel', desc: 'Hypoallergenic & nickel-free' },
  { icon: Truck, title: 'Free Shipping ₹999+', desc: 'Pan-India dispatch in 24-48 hrs' },
];

const MOOD_TABS = [
  { id: 'all', label: 'All Bestsellers', filter: (p) => p.bestseller },
  { id: 'under299', label: 'Under ₹299', filter: (p) => p.retailPrice <= 299 },
  {
    id: 'office',
    label: 'Everyday & Men',
    filter: (p) => ['Necklaces', 'Earrings', 'Watch', 'Men Accessories'].includes(p.category),
  },
  {
    id: 'festive',
    label: 'Hair & Bracelets',
    filter: (p) => ['Hair Accessories', 'Bracelets', 'Anklets', 'Phone Charms'].includes(p.category),
  },
];

const FALLBACK_CATEGORIES = [
  { name: 'Hair Accessories', varieties: ['Tulip Bow', 'Hair Vines', 'Korean Tips', 'Tulip Band', 'Korean Clips'] },
  { name: 'Watch', varieties: ['Traditional Wear', 'Occasional Wear'] },
  { name: 'Earrings', varieties: ['Western Earrings', 'Studs', 'Ball Back Studs', 'Ear Climbers', 'Hoop Earrings', 'Ear Cuff', 'Non Piercing Studs'] },
  { name: 'Necklaces', varieties: ['Pendant', 'Western Chain', 'Charm Necklace', 'Double Layer Chain'] },
  { name: 'Bracelets', varieties: ['Kada', 'Hand Cuff', 'Charm Bracelet'] },
  { name: 'Anklets', varieties: [] },
  { name: 'Men Accessories', varieties: ['Studs', 'Hoop'] },
  { name: 'Phone Charms', varieties: [] },
];

export default function HomePage() {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [activeMood, setActiveMood] = useState('all');
  const [loading, setLoading] = useState(true);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);
  const [stylePage, setStylePage] = useState(0);
  const [stylePaused, setStylePaused] = useState(false);
  const [heroWordIndex, setHeroWordIndex] = useState(0);
  const heroRef = useRef(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const crestY = useSpring(useTransform(heroProgress, [0, 1], [0, -55]), {
    stiffness: 100,
    damping: 22,
  });
  const crestScale = useSpring(useTransform(heroProgress, [0, 1], [1, 1.07]), {
    stiffness: 100,
    damping: 22,
  });
  const textY = useSpring(useTransform(heroProgress, [0, 1], [0, 32]), {
    stiffness: 100,
    damping: 22,
  });

  useEffect(() => {
    apiFetch('/products?limit=50')
      .then((res) => setAllProducts(res.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));

    apiFetch('/categories')
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setCategories(res);
      })
      .catch(() => {});
  }, []);

  const heroRunningWords = useMemo(() => {
    const words = [];
    categories.forEach((c) => {
      if (Array.isArray(c.varieties) && c.varieties.length > 0) {
        c.varieties.forEach((v) => words.push(`${c.name} • ${v}`));
      } else {
        words.push(c.name);
      }
    });
    return words.length > 0 ? words : ['Hair Accessories', 'Watch', 'Earrings', 'Men Accessories'];
  }, [categories]);

  useEffect(() => {
    const t = setInterval(() => {
      setHeroWordIndex((prev) => (prev + 1) % heroRunningWords.length);
    }, 2400);
    return () => clearInterval(t);
  }, [heroRunningWords.length]);

  useEffect(() => {
    if (spotlightPaused || categories.length === 0) return undefined;
    const t = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % categories.length);
    }, 4500);
    return () => clearInterval(t);
  }, [spotlightPaused, categories.length]);

  const totalStylePages = Math.ceil(CATEGORY_CARDS.length / 4);
  useEffect(() => {
    if (stylePaused || totalStylePages <= 1) return undefined;
    const t = setInterval(() => {
      setStylePage((prev) => (prev + 1) % totalStylePages);
    }, 4500);
    return () => clearInterval(t);
  }, [stylePaused, totalStylePages]);
  const visibleStyleCards = CATEGORY_CARDS.slice(stylePage * 4, stylePage * 4 + 4);

  const activeSpotlight = categories[spotlightIndex % categories.length] || categories[0];
  const spotlightMeta =
    CATEGORY_CARDS.find((c) => c.name === activeSpotlight?.name) || CATEGORY_CARDS[0];
  const spotlightProducts = allProducts
    .filter((p) => p.category === activeSpotlight?.name)
    .slice(0, 4);

  const currentMood = MOOD_TABS.find((t) => t.id === activeMood) || MOOD_TABS[0];
  const moodProducts = allProducts.filter(currentMood.filter).slice(0, 8);
  const budgetPicks = allProducts.filter((p) => p.retailPrice <= 299).slice(0, 4);

  return (
    <div className="overflow-x-hidden">
      {/* Top Scrolling Category & Variety Marquee */}
      <div className="bg-gradient-to-r from-ivory-100 via-gold-100/60 to-rose-50/60 text-espresso-800 py-2 border-b border-gold-200/80 overflow-hidden">
        <div className="animate-marquee text-[11px] tracking-[0.18em] uppercase">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-8 px-4">
              {categories.map((cat) => (
                <Link
                  key={`${idx}-${cat.name}`}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="hover:text-gold-700 transition-colors whitespace-nowrap inline-flex items-center gap-2"
                >
                  <span className="text-gold-600">✦</span>
                  <span className="text-espresso-900">{cat.name}</span>
                  {cat.varieties?.length > 0 && (
                    <span className="text-espresso-600">
                      : {cat.varieties.join(' • ')}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-ivory-50 via-ivory-200 to-rose-50 border-b border-gold-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div style={{ y: textY }} className="lg:col-span-7 space-y-6">
              <Reveal direction="right" className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ivory-50 border border-gold-300/70 text-xs font-semibold text-gold-700 shadow-sm min-w-[230px]">
                <Crown className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={heroRunningWords[heroWordIndex % heroRunningWords.length]}
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {heroRunningWords[heroWordIndex % heroRunningWords.length]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.6rem] font-bold text-espresso-900 leading-[1.08] tracking-tight">
                Everyday Elegance,{' '}
                <span className="gold-gradient-text italic">Crafted to Never Fade</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-[1.06rem] text-espresso-700 max-w-xl leading-relaxed">
                Discover waterproof 18K PVD gold-plated necklaces, kadas, hoops, and solitaire
                rings — designed for effortless daily luxury across India.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/shop"
                  className="px-7 py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-gold hover:-translate-y-0.5 transition-all"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?maxPrice=299"
                  className="px-7 py-3.5 rounded-full bg-ivory-50 hover:bg-rose-100 text-espresso-900 border border-gold-400 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:-translate-y-0.5 transition-all"
                >
                  Everyday Picks Under ₹299
                </Link>
              </div>
              </Reveal>
            </motion.div>

            {/* Orbital Hero Crest with Scroll-Linked Parallax */}
            <motion.div
              style={{ y: crestY, scale: crestScale }}
              className="lg:col-span-5 flex justify-center"
            >
              <Reveal direction="left" delay={120}>
              <div className="relative w-60 h-60 sm:w-80 sm:h-80 lg:w-96 lg:h-96 animate-float-slow">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-gold-300/40 via-rose-200/40 to-gold-100/60 blur-2xl" />
                {/* Rotating dashed gold ring */}
                <div className="absolute -inset-4 rounded-full border border-dashed border-gold-400/60 animate-spin-slow" />
                <div className="relative w-full h-full rounded-full p-2 bg-gradient-to-br from-gold-400 via-gold-200 to-gold-600 shadow-gold">
                  <img
                    src="/logo.jpg"
                    alt="Divik Tales — Everyday Elegance"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="hidden sm:flex items-center gap-1.5 absolute top-4 -left-6 bg-ivory-50/95 backdrop-blur-sm border border-gold-300 rounded-full px-3.5 py-1.5 shadow-card text-[11px] font-semibold text-espresso-900">
                  <Droplets className="w-3.5 h-3.5 text-gold-600" /> Waterproof
                </div>
                <div className="hidden sm:flex items-center gap-1.5 absolute bottom-12 -right-6 bg-ivory-50/95 backdrop-blur-sm border border-rose-300 rounded-full px-3.5 py-1.5 shadow-card text-[11px] font-semibold text-espresso-900">
                  <Gem className="w-3.5 h-3.5 text-rose-500" /> 18K PVD Gold
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-ivory-50/95 backdrop-blur-sm border border-gold-300 rounded-full px-5 py-2 shadow-card whitespace-nowrap">
                  <span className="text-xs font-semibold text-espresso-900">
                    Everyday Luxury Starting at <strong className="text-gold-700">₹229</strong>
                  </span>
                </div>
              </div>
              </Reveal>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-ivory-50 border-b border-gold-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_ITEMS.map(({ icon: Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 70}>
                <div className="flex items-center gap-3.5 group">
                  <div className="w-11 h-11 rounded-2xl bg-ivory-200 border border-gold-200 flex items-center justify-center shrink-0 text-gold-600 group-hover:bg-gold-500 group-hover:text-white transition-colors duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-espresso-900">{title}</h3>
                    <p className="text-xs text-espresso-600">{desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Auto-Changing Category & Variety Showcase (includes Men Accessories) */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
        onMouseEnter={() => setSpotlightPaused(true)}
        onMouseLeave={() => setSpotlightPaused(false)}
      >
        <div className="rounded-3xl bg-ivory-50 border border-gold-200/90 shadow-card p-6 sm:p-8 overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-gold-200/70">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-gold-700">
                Live Category Spotlight • Auto-Switching
              </p>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activeSpotlight?.name}
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif text-2xl sm:text-4xl text-espresso-900 mt-1"
                >
                  {activeSpotlight?.name}
                </motion.h2>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat, idx) => {
                const isActive = idx === spotlightIndex % categories.length;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSpotlightIndex(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs border transition-all ${
                      isActive
                        ? 'bg-espresso-900 text-gold-200 border-gold-500 shadow-sm'
                        : 'bg-ivory-100 text-espresso-700 border-gold-200 hover:border-gold-400'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSpotlight?.name}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="pt-6 space-y-6"
            >
              {/* Varieties row + CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-espresso-600 mr-1">
                    Varieties:
                  </span>
                  {activeSpotlight?.varieties?.length > 0 ? (
                    activeSpotlight.varieties.map((v) => (
                      <Link
                        key={v}
                        to={`/shop?category=${encodeURIComponent(activeSpotlight.name)}&subcategory=${encodeURIComponent(v)}`}
                        className="px-3 py-1 rounded-full bg-ivory-200/80 hover:bg-gold-200 border border-gold-200 text-xs text-espresso-900 transition-colors"
                      >
                        {v}
                      </Link>
                    ))
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-ivory-200/80 border border-gold-200 text-xs text-espresso-800">
                      Signature Everyday Collection
                    </span>
                  )}
                </div>

                <Link
                  to={`/shop?category=${encodeURIComponent(activeSpotlight?.name || '')}`}
                  className="text-xs uppercase tracking-wider text-gold-700 hover:text-espresso-900 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  Shop {activeSpotlight?.name} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Products for this Category (or curated category banner if no products yet) */}
              {spotlightProducts.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                  {spotlightProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center rounded-2xl bg-ivory-100 border border-gold-200 p-6">
                  <div className="md:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-ivory-200">
                    <SmartImage
                      src={spotlightMeta.image}
                      alt={activeSpotlight?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="md:col-span-8 space-y-3">
                    <p className="text-xs uppercase tracking-widest text-gold-700">
                      {spotlightMeta.tagline}
                    </p>
                    <h3 className="font-serif text-2xl text-espresso-900">
                      Explore {activeSpotlight?.name}
                    </h3>
                    <p className="text-sm text-espresso-700 max-w-xl">
                      Crafted for everyday comfort and lasting shine. Browse all{' '}
                      {activeSpotlight?.name} styles including{' '}
                      {activeSpotlight?.varieties?.length > 0
                        ? activeSpotlight.varieties.join(', ')
                        : 'signature waterproof pieces'}
                      .
                    </p>
                    <Link
                      to={`/shop?category=${encodeURIComponent(activeSpotlight?.name || '')}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs uppercase tracking-wider transition-colors"
                    >
                      View {activeSpotlight?.name} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Shop By Category (Auto-Rotating Arched Luxury Frames) */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
        onMouseEnter={() => setStylePaused(true)}
        onMouseLeave={() => setStylePaused(false)}
      >
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold">
                Curated Categories • Auto-Changing
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
                Shop by Jewelry Style
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {[...Array(totalStylePages)].map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStylePage(idx)}
                    aria-label={`Show category page ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      stylePage === idx ? 'w-6 bg-espresso-900' : 'w-2 bg-gold-300 hover:bg-gold-500'
                    }`}
                  />
                ))}
              </div>
              <Link
                to="/shop"
                className="text-xs font-bold uppercase tracking-wider text-gold-700 hover:text-espresso-900 inline-flex items-center gap-1"
              >
                View All Categories <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={stylePage}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {visibleStyleCards.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group block bg-ivory-50 border border-gold-200/80 rounded-t-[80px] rounded-b-2xl p-3 text-center hover:shadow-gold hover:border-gold-400 hover:-translate-y-1.5 transition-all duration-500"
              >
                <div className="aspect-square rounded-t-[70px] rounded-b-xl overflow-hidden bg-ivory-200 mb-3">
                  <SmartImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-espresso-900 group-hover:text-gold-700">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-espresso-600">{cat.tagline}</p>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Interactive Occasion Mood Tabs + Product Showcase */}
      <section className="bg-ivory-200/60 border-y border-gold-200/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-rose-500 font-semibold">
                  Curated For Every Mood
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
                  Discover Your Signature Shine
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {MOOD_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveMood(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                      activeMood === tab.id
                        ? 'bg-espresso-900 text-ivory-100 border-espresso-900 shadow-sm'
                        : 'bg-ivory-50 text-espresso-800 border-gold-200 hover:border-gold-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-80 rounded-3xl bg-ivory-300/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {moodProducts.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 60}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Signature Promise Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Reveal direction="scale">
          <div className="rounded-3xl bg-gradient-to-r from-espresso-900 via-espresso-800 to-espresso-900 text-ivory-100 p-8 sm:p-12 border border-gold-500/50 shadow-gold grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/20 border border-gold-400/50 text-gold-300 text-xs font-semibold">
                The Divik Tales Promise
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory-50">
                Wear It Every Day — Through Rain, Coffee Runs &amp; Celebrations
              </h2>
              <p className="text-sm sm:text-base text-ivory-300 max-w-2xl leading-relaxed">
                Every piece is forged from surgical-grade 316L stainless steel and vacuum-coated in
                18K PVD gold so it stays luminous without turning your skin green or losing its shine.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                to="/shop"
                className="px-6 py-3.5 rounded-full bg-gold-500 hover:bg-gold-400 text-espresso-900 text-xs font-bold uppercase tracking-wider text-center transition-colors"
              >
                Explore Full Collection
              </Link>
              <Link
                to="/shop?category=Necklaces"
                className="px-6 py-3.5 rounded-full border border-gold-400/60 hover:bg-ivory-100/10 text-ivory-100 text-xs font-bold uppercase tracking-wider text-center transition-colors"
              >
                View Signature Necklaces
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Under ₹299 Everyday Picks */}
      {budgetPicks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold">
                  Pocket-Friendly Luxury
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
                  Everyday Picks Under ₹299
                </h2>
              </div>
              <Link
                to="/shop?maxPrice=299"
                className="text-xs font-bold uppercase tracking-wider text-gold-700 hover:text-espresso-900 inline-flex items-center gap-1"
              >
                Explore Under ₹299 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {budgetPicks.map((product, idx) => (
              <Reveal key={product._id} delay={idx * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="bg-rose-50/70 border-t border-gold-200/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs uppercase tracking-[0.22em] text-rose-500 font-semibold">
                Loved Across India
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
                Stories from Our Patrons
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Ananya Sharma',
                city: 'Mumbai',
                quote:
                  'I have worn the Aurelia Clover necklace daily for 4 months — even in Mumbai humidity — and the 18K gold finish still looks brand new.',
              },
              {
                name: 'Kavya Deshmukh',
                city: 'Pune',
                quote:
                  'The Zara Nail Kada and Tulip Tennis Bracelet look like fine gold jewelry at a fraction of the price. Zero tarnish after daily showers!',
              },
              {
                name: 'Meera Nair',
                city: 'Bengaluru',
                quote:
                  'The layered herringbone chain and twisted hoops are so lightweight and classy. Packaging feels truly royal!',
              },
            ].map((review, idx) => (
              <Reveal key={review.name} delay={idx * 90}>
                <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card hover:shadow-gold hover:-translate-y-1 transition-all duration-300">
                  <div className="flex gap-1 mb-3 text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-espresso-800 leading-relaxed italic">“{review.quote}”</p>
                  <div className="mt-4 pt-4 border-t border-gold-200/60">
                    <p className="font-serif text-base font-bold text-espresso-900">{review.name}</p>
                    <p className="text-xs text-espresso-600">{review.city} • Verified Buyer</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
