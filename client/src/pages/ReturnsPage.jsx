import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Upload, CheckCircle2, AlertTriangle, Camera, ArrowLeft, Lock } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';
import Reveal from '../components/Reveal';

const RETURN_REASONS = [
  'Defective Product (Broken clasp / stone missing)',
  'Damaged in Transit',
  'Misplaced / Wrong Item Received',
  'Others (Specify defect/issue)',
];

export default function ReturnsPage() {
  const [searchParams] = useSearchParams();
  const { user, showToast } = useStore();
  const [myOrders, setMyOrders] = useState([]);

  const [form, setForm] = useState({
    orderNumber: searchParams.get('order') || '',
    email: searchParams.get('email') || user?.email || '',
    type: 'Return',
    reasonOption: RETURN_REASONS[0],
    customReason: '',
    description: '',
    photoData: '',
  });
  const [photoName, setPhotoName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, email: prev.email || user.email || '' }));
      apiFetch('/orders/mine')
        .then((orders) => {
          const eligible = (orders || []).filter(
            (o) => o.status !== 'Cancelled' && !o.returnRequest
          );
          setMyOrders(eligible);
          if (!form.orderNumber && eligible.length > 0) {
            setForm((prev) => ({ ...prev, orderNumber: eligible[0].orderNumber }));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handlePhotoUpload = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Photo size must be under 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photoData: reader.result }));
      setPhotoName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const isOther = form.reasonOption === 'Others (Specify defect/issue)';
    const finalReason = isOther ? `Others: ${form.customReason.trim()}` : form.reasonOption;

    if (isOther && form.customReason.trim().length < 5) {
      setError('Please write your custom defect/replacement reason.');
      return;
    }
    if (!form.photoData) {
      setError('You must upload a clear photo showing the defect or wrong item received.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/orders/return-request', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: form.orderNumber,
          email: form.email,
          type: form.type,
          reason: finalReason,
          description: form.description,
          photoData: form.photoData,
        }),
      });
      setSubmittedOrder(res.order);
      showToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-ivory-50 border border-gold-300 rounded-3xl p-8 sm:p-10 shadow-gold space-y-4">
          <Lock className="w-12 h-12 text-gold-600 mx-auto" />
          <h1 className="font-serif text-3xl font-bold text-espresso-900">
            Sign In Required for Returns &amp; Replace
          </h1>
          <p className="text-sm text-espresso-700 leading-relaxed">
            Return and Replace requests are stored directly in your account’s Order History. Please
            sign in to submit a request. (Guest orders without an account are not stored here.)
          </p>
          <Link
            to="/login"
            className="inline-block px-7 py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  if (submittedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-ivory-50 border border-gold-300 rounded-3xl p-8 sm:p-12 shadow-gold">
          <CheckCircle2 className="w-16 h-16 text-gold-600 mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold">
            {submittedOrder.returnRequest.type} Request Saved
          </p>
          <h1 className="font-serif text-3xl font-bold text-espresso-900 mt-2">
            Order {submittedOrder.orderNumber}
          </h1>
          <p className="text-sm text-espresso-700 mt-3">
            Reason: <strong>{submittedOrder.returnRequest.reason}</strong> • Status:{' '}
            <strong className="text-gold-700">{submittedOrder.returnRequest.status}</strong>. This
            has been saved to your Order History.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/account"
              className="px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-bold uppercase tracking-wider"
            >
              View in My Orders
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-full border border-gold-400 text-espresso-900 text-xs font-bold uppercase tracking-wider"
            >
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-700 hover:text-gold-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <Reveal>
        <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 sm:p-10 shadow-gold space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-rose-500 font-semibold">
              Strict Quality &amp; Return Policy
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
              Return &amp; Replace Request
            </h1>
            <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs sm:text-sm text-espresso-800">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-espresso-900">
                  Only requests meeting these criteria are accepted:
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-xs">
                  <li>Item arrived <strong>Defective</strong> (broken clasp, missing stone) or <strong>Damaged in Transit</strong>.</li>
                  <li><strong>Misplaced / Wrong Item</strong> was delivered instead of your ordered piece.</li>
                  <li>A <strong>clear photo showing the defect</strong> or wrong item is mandatory.</li>
                </ul>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                  Select or Enter Order ID *
                </label>
                {myOrders.length > 0 ? (
                  <select
                    value={form.orderNumber}
                    onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  >
                    {myOrders.map((o) => (
                      <option key={o._id} value={o.orderNumber}>
                        {o.orderNumber} — ₹{o.totalAmount} ({new Date(o.createdAt).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    placeholder="e.g. DT-4821"
                    value={form.orderNumber}
                    onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                  Request Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Return', 'Replace'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t })}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                        form.type === t
                          ? 'bg-espresso-900 text-ivory-100 border-espresso-900'
                          : 'bg-ivory-100 text-espresso-800 border-gold-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Purpose of {form.type} *
              </label>
              <select
                value={form.reasonOption}
                onChange={(e) => setForm({ ...form, reasonOption: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              >
                {RETURN_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {form.reasonOption === 'Others (Specify defect/issue)' && (
              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                  Custom Reason (Required) *
                </label>
                <input
                  required
                  minLength={5}
                  placeholder="Write your specific reason for returning or replacing..."
                  value={form.customReason}
                  onChange={(e) => setForm({ ...form, customReason: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-300 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Describe the Defect or Misplaced Item *
              </label>
              <textarea
                required
                rows={3}
                minLength={10}
                placeholder="Explain clearly what is defective or which wrong item arrived..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Upload Clear Defect / Product Photo (Mandatory) *
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gold-300 hover:border-gold-500 rounded-2xl p-6 bg-ivory-100/80 cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                {form.photoData ? (
                  <div className="flex flex-col items-center gap-3">
                    <img
                      src={form.photoData}
                      alt="Uploaded defect preview"
                      className="w-40 h-40 object-cover rounded-2xl border border-gold-300 shadow-sm"
                    />
                    <span className="text-xs font-semibold text-gold-700 inline-flex items-center gap-1.5">
                      <Camera className="w-4 h-4" /> {photoName} (Click to replace)
                    </span>
                  </div>
                ) : (
                  <div className="text-center space-y-1.5">
                    <Upload className="w-8 h-8 text-gold-600 mx-auto" />
                    <p className="text-xs font-semibold text-espresso-900">
                      Click to upload a clear photo showing the defect
                    </p>
                    <p className="text-[11px] text-espresso-600">JPG, PNG or WEBP up to 4 MB</p>
                  </div>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider transition-colors shadow-gold disabled:opacity-60"
            >
              {submitting ? 'Submitting Request...' : `Submit ${form.type} Request`}
            </button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
