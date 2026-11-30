import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const { showToast } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await apiFetch('/subscribers', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus(res.message);
      setEmail('');
      showToast(res.message);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <footer className="bg-espresso-900 text-ivory-200 border-t-2 border-gold-500/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Divik Tales"
                onDoubleClick={() => navigate('/admin')}
                className="w-12 h-12 rounded-full object-cover border border-gold-400 cursor-default"
              />
              <div>
                <h3 className="font-serif text-2xl font-bold text-gold-300 tracking-wide">
                  DIVIK TALES
                </h3>
                <p className="text-[10px] uppercase tracking-[0.22em] text-ivory-300">
                  Everyday Elegance
                </p>
              </div>
            </div>
            <p className="text-sm text-ivory-300/90 leading-relaxed">
              Crafted in 316L stainless steel with 18K PVD gold plating. Anti-tarnish, waterproof
              jewelry designed for effortless everyday elegance.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-gold-300 mb-4">Collections</h4>
            <ul className="space-y-2.5 text-sm text-ivory-300">
              <li><Link to="/shop?category=Necklaces" className="hover:text-gold-300">Anti-Tarnish Necklaces</Link></li>
              <li><Link to="/shop?category=Bracelets" className="hover:text-gold-300">Bracelets &amp; Kada</Link></li>
              <li><Link to="/shop?category=Earrings" className="hover:text-gold-300">Earrings &amp; Ear Cuffs</Link></li>
              <li><Link to="/shop?category=Rings" className="hover:text-gold-300">Solitaire &amp; Stack Rings</Link></li>
              <li><Link to="/shop?category=Watches" className="hover:text-gold-300">Jewelry Watches</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-gold-300 mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm text-ivory-300">
              <li><Link to="/shop" className="hover:text-gold-300">Shop All Jewelry</Link></li>
              <li><Link to="/shop?maxPrice=299" className="hover:text-gold-300">Everyday Picks Under ₹299</Link></li>
              <li><Link to="/wishlist" className="hover:text-gold-300">My Wishlist</Link></li>
              <li><Link to="/returns" className="hover:text-gold-300">Returns &amp; Exchanges</Link></li>
              <li><Link to="/account" className="hover:text-gold-300">Track Orders &amp; Account</Link></li>
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-gold-300 mb-4">
              Join the Inner Circle
            </h4>
            <p className="text-xs text-ivory-300 mb-3">
              Get early access to new anti-tarnish drops &amp; exclusive member offers.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-espresso-800 border border-gold-600/50 text-xs text-ivory-100 placeholder:text-ivory-300/60 focus:outline-none focus:border-gold-400"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-espresso-900 font-bold text-xs transition-colors"
              >
                Join
              </button>
            </form>
            {status && <p className="text-xs text-rose-200 mt-2">{status}</p>}

            <div className="mt-5 space-y-2 text-xs text-ivory-300">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-gold-400" /> care@diviktales.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gold-400" /> +91 98765 43210
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-gold-400" /> Surat &amp; Mumbai, India
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-gold-700/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory-300/80">
          <p>© {new Date().getFullYear()} Divik Tales — Everyday Elegance. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-gold-300">
            <Sparkles className="w-3.5 h-3.5" /> 18K PVD Anti-Tarnish • Waterproof Jewelry
          </p>
        </div>
      </div>
    </footer>
  );
}
