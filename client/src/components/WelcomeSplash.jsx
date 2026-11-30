import { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function WelcomeSplash() {
  const [show, setShow] = useState(() => !sessionStorage.getItem('dt_welcomed'));
  const [closing, setClosing] = useState(false);

  const dismiss = () => {
    setClosing(true);
    sessionStorage.setItem('dt_welcomed', '1');
    setTimeout(() => setShow(false), 500);
  };

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(dismiss, 3200);
    return () => clearTimeout(timer);
  }, [show]);

  if (!show) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gradient-to-br from-ivory-50/95 via-ivory-200/95 to-rose-100/95 backdrop-blur-md transition-opacity duration-500 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="animate-welcome-in relative max-w-md w-full bg-ivory-50 border border-gold-300 rounded-[2.5rem] p-8 sm:p-10 text-center shadow-gold overflow-hidden">
        {/* Soft background glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gold-300/25 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-rose-300/25 blur-3xl" />

        {/* Dropping Logo */}
        <div className="relative w-32 h-32 mx-auto mb-6 animate-logo-drop">
          <div className="absolute -inset-3 rounded-full border border-dashed border-gold-400/70 animate-spin-slow" />
          <div className="relative w-full h-full rounded-full p-1.5 bg-gradient-to-br from-gold-400 via-gold-200 to-gold-600 shadow-gold">
            <img
              src="/logo.jpg"
              alt="Divik Tales — Everyday Elegance"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        <p className="text-[11px] uppercase tracking-[0.28em] text-gold-700 font-semibold flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-gold-500" /> Welcome To
        </p>

        <h2 className="font-serif text-4xl font-bold gold-gradient-text mt-1">
          DIVIK TALES
        </h2>
        <p className="text-xs uppercase tracking-[0.26em] text-espresso-700 font-semibold mt-1">
          Everyday Elegance
        </p>

        <p className="text-sm text-espresso-700 mt-4 leading-relaxed">
          18K PVD Anti-Tarnish &amp; Waterproof Jewelry, crafted to shine through every moment.
        </p>

        <button
          type="button"
          onClick={dismiss}
          className="mt-7 px-7 py-3 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-gold transition-all"
        >
          Explore Collection
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
