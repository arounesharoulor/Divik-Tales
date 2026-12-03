import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, RotateCcw, XCircle, X } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';

const CANCEL_PRESETS = [
  'Ordered by mistake',
  'Changed my mind',
  'Delivery taking too long',
  'Want to change shipping address',
  'Found another design I prefer',
  'Other (Write custom reason)',
];

export default function AccountPage() {
  const { user, logout, showToast } = useStore();
  const [orders, setOrders] = useState([]);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [selectedPreset, setSelectedPreset] = useState(CANCEL_PRESETS[0]);
  const [customReason, setCustomReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  const loadOrders = () => {
    if (user) {
      apiFetch('/orders/mine')
        .then(setOrders)
        .catch(() => setOrders([]));
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const isOther = selectedPreset === 'Other (Write custom reason)';
    const finalReason = isOther ? customReason.trim() : selectedPreset;
    if (!finalReason || finalReason.length < 3) {
      showToast('Please enter your cancellation reason.');
      return;
    }

    setCancelling(true);
    try {
      await apiFetch(`/orders/${cancelTarget._id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: finalReason }),
      });
      showToast(`Order ${cancelTarget.orderNumber} cancelled`);
      setCancelTarget(null);
      setCustomReason('');
      loadOrders();
    } catch (err) {
      showToast(err.message);
    } finally {
      setCancelling(false);
    }
  };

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
                  {order.status === 'Cancelled' && order.cancelReason && (
                    <p className="text-xs text-rose-500 mt-1">
                      Cancelled Reason: {order.cancelReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelTarget(order);
                        setSelectedPreset(CANCEL_PRESETS[0]);
                        setCustomReason('');
                      }}
                      className="text-xs font-semibold text-rose-500 hover:text-rose-700 inline-flex items-center gap-1 underline"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel Order
                    </button>
                  )}

                  {order.returnRequest ? (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-rose-100 text-rose-500">
                      {order.returnRequest.type}: {order.returnRequest.status}
                    </span>
                  ) : (
                    order.status !== 'Cancelled' && (
                      <Link
                        to={`/returns?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.shippingAddress?.email || user.email)}`}
                        className="text-xs font-semibold text-gold-700 hover:text-espresso-900 inline-flex items-center gap-1 underline"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return / Exchange
                      </Link>
                    )
                  )}
                  <p className="text-lg font-bold text-espresso-900">₹{order.totalAmount}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Order Modal with Preset + Custom Reason */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-ivory-50 border border-gold-300 rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-ivory-200"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-serif text-2xl font-bold text-espresso-900">
              Cancel Order {cancelTarget.orderNumber}
            </h3>
            <p className="text-xs text-espresso-600">
              Please select a reason or write your own custom reason below.
            </p>
            <form onSubmit={handleConfirmCancel} className="space-y-4">
              <div className="space-y-2">
                {CANCEL_PRESETS.map((preset) => (
                  <label
                    key={preset}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      selectedPreset === preset
                        ? 'bg-gold-100 border-gold-400 text-espresso-900'
                        : 'bg-ivory-100 border-gold-200 text-espresso-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancelPreset"
                      checked={selectedPreset === preset}
                      onChange={() => setSelectedPreset(preset)}
                    />
                    <span>{preset}</span>
                  </label>
                ))}
              </div>

              {selectedPreset === 'Other (Write custom reason)' && (
                <textarea
                  required
                  rows={3}
                  minLength={3}
                  placeholder="Write your custom cancellation reason..."
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100 border border-gold-300 text-sm focus:outline-none focus:border-gold-500"
                />
              )}

              <button
                type="submit"
                disabled={cancelling}
                className="w-full py-3 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
