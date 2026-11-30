import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, RotateCcw } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';

export default function AccountPage() {
  const { user, logout } = useStore();
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      apiFetch('/orders/mine')
        .then(setOrders)
        .catch(() => setOrders([]));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-espresso-900">Sign in to view your account</h2>
        <Link
          to="/login"
          className="mt-5 inline-block px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-bold uppercase tracking-wider"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-gold-700 font-semibold">
            {user.role} Account
          </span>
          <h1 className="font-serif text-3xl font-bold text-espresso-900 mt-1">{user.name}</h1>
          <p className="text-sm text-espresso-600">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-5 py-2.5 rounded-full bg-gold-500 text-espresso-900 text-xs font-bold uppercase"
            >
              Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-5 py-2.5 rounded-full border border-gold-300 text-espresso-800 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div>
        <h2 className="font-serif text-2xl font-bold text-espresso-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-gold-600" /> Order History
        </h2>
        {orders.length === 0 ? (
          <div className="bg-ivory-50 border border-gold-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-espresso-600">You have not placed any orders yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-ivory-50 border border-gold-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-serif text-lg font-bold text-espresso-900">
                    {order.orderNumber}{' '}
                    <span className="text-xs font-sans uppercase px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-800 ml-2">
                      {order.status}
                    </span>
                  </p>
                  <p className="text-xs text-espresso-600 mt-1">
                    {order.items.length} items • {order.paymentMethod} •{' '}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {order.returnRequest ? (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-rose-100 text-rose-500">
                      {order.returnRequest.type}: {order.returnRequest.status}
                    </span>
                  ) : (
                    <Link
                      to={`/returns?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.shippingAddress?.email || user.email)}`}
                      className="text-xs font-semibold text-gold-700 hover:text-espresso-900 inline-flex items-center gap-1 underline"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Return / Exchange
                    </Link>
                  )}
                  <p className="text-lg font-bold text-espresso-900">₹{order.totalAmount}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
