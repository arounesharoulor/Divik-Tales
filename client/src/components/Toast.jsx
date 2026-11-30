import { Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed top-5 left-1/2 z-50 animate-toast-in pointer-events-none">
      <div className="px-6 py-3 rounded-full bg-espresso-900/95 text-ivory-100 border border-gold-400/70 backdrop-blur-md shadow-gold flex items-center gap-2.5 text-xs font-semibold tracking-wide">
        <span className="w-6 h-6 rounded-full bg-gold-500/20 border border-gold-400/60 flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-gold-300" />
        </span>
        <span>{toast}</span>
      </div>
    </div>
  );
}
