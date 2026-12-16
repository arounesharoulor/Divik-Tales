import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_CATEGORIES = [
  { label: 'All Jewelry', to: '/shop' },
  { label: 'Hair Accessories', to: '/shop?category=Hair%20Accessories' },
  { label: 'Necklaces', to: '/shop?category=Necklaces' },
  { label: 'Bracelets', to: '/shop?category=Bracelets' },
  { label: 'Earrings', to: '/shop?category=Earrings' },
  { label: 'Watch', to: '/shop?category=Watch' },
  { label: 'Men', to: '/shop?category=Men%20Accessories' },
  { label: 'Phone Charms', to: '/shop?category=Phone%20Charms' },
];

export default function Navbar() {
  const { cartCount, wishlist, user, setCartOpen } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-espresso-900 text-ivory-100 text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide border-b border-gold-600/40">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <span>
            <strong className="text-gold-300">18K Anti-Tarnish &amp; Waterproof Jewelry</strong> • Free
            Pan-India Shipping on Orders ₹999+ •{' '}
            <Link to="/shop?maxPrice=299" className="underline decoration-rose-300 text-rose-200 hover:text-white font-medium">
              Shop Everyday Picks Under ₹299
            </Link>
          </span>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-ivory-100/95 backdrop-blur-md border-b border-gold-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-espresso-900 hover:bg-ivory-200 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0 group min-w-0">
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full p-0.5 bg-gradient-to-br from-gold-400 via-gold-500 to-gold-700 shadow-gold shrink-0">
                <img
                  src="/logo.jpg"
                  alt="Divik Tales Logo"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="leading-tight truncate">
                <span className="font-serif text-lg sm:text-2xl font-bold tracking-wider gold-gradient-text block">
                  DIVIK TALES
                </span>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-espresso-700 font-semibold block">
                  Everyday Elegance
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              {NAV_CATEGORIES.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-sm font-medium text-espresso-800 hover:text-gold-600 transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2 sm:p-2.5 rounded-full hover:bg-ivory-200 text-espresso-800 transition-colors"
                aria-label="Search"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <Link
                to="/wishlist"
                className="relative p-2.5 rounded-full hover:bg-ivory-200 text-espresso-800 transition-colors hidden sm:flex"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-400 text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to={user ? '/account' : '/login'}
                className="p-2 sm:p-2.5 rounded-full hover:bg-ivory-200 text-espresso-800 transition-colors"
                aria-label="Account"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 transition-colors"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="text-xs font-bold">{cartCount}</span>
              </button>
            </div>
          </div>

          {/* Expandable Search Bar */}
          {searchOpen && (
            <form onSubmit={handleSearch} className="pb-4 pt-1">
              <div className="relative max-w-2xl mx-auto">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search anti-tarnish necklaces, bracelets, hoops, rings..."
                  className="w-full pl-5 pr-24 py-3 rounded-full bg-ivory-50 border border-gold-300 text-sm text-espresso-900 focus:outline-none focus:ring-2 focus:ring-gold-500"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-full bg-espresso-900 text-ivory-100 text-xs font-semibold hover:bg-gold-600 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-espresso-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-ivory-100 h-full shadow-2xl flex flex-col p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gold-200 mb-4">
              <div className="flex items-center gap-2.5">
                <img src="/logo.jpg" alt="Divik Tales" className="w-10 h-10 rounded-full object-cover" />
                <span className="font-serif text-xl font-bold text-espresso-900">DIVIK TALES</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full hover:bg-ivory-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {NAV_CATEGORIES.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-3 rounded-xl text-sm font-medium text-espresso-900 hover:bg-ivory-200"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 px-3 rounded-xl text-sm font-medium text-espresso-900 hover:bg-ivory-200"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                to={user ? '/account' : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 px-3 rounded-xl text-sm font-medium text-espresso-900 hover:bg-ivory-200"
              >
                {user ? `Account (${user.name})` : 'Sign In / Register'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
