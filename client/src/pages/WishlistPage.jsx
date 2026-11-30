import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-gold-200 mb-8">
        <p className="text-xs uppercase tracking-[0.22em] text-rose-500 font-semibold">Saved Pieces</p>
        <h1 className="font-serif text-4xl font-bold text-espresso-900 mt-1">My Wishlist</h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-ivory-50 rounded-3xl border border-gold-200">
          <Heart className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-bold text-espresso-900">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-espresso-600 mt-1">
            Tap the heart icon on any piece to save it for later.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-bold uppercase tracking-wider"
          >
            Explore Jewelry
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
