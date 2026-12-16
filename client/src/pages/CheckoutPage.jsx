import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Lock,
  ArrowLeft,
  Smartphone,
  Landmark,
  ShieldCheck,
  MapPin,
  LocateFixed,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore, getEffectiveUnitPrice } from '../context/StoreContext';
import SmartImage from '../components/SmartImage';
import InteractiveDeliveryMap from '../components/InteractiveDeliveryMap';

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, user, showToast } = useStore();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'UPI',
  });
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [pinningTyped, setPinningTyped] = useState(false);
  const [locationHint, setLocationHint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const mapSectionRef = useRef(null);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  // Auto-fill when logged in
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        street: prev.street || user.address?.street || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        pincode: prev.pincode || user.address?.pincode || '',
      }));
    }
  }, [user]);

  const reverseGeocodeAndFill = async (latitude, longitude, accuracy) => {
    setCoords({ lat: latitude, lon: longitude, accuracy: Math.round(accuracy || 0) });
    try {
      const [nomRes, photonRes, bdcRes] = await Promise.allSettled([
        fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
        ).then((r) => r.json()),
        fetch(
          `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}`
        ).then((r) => r.json()),
        fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        ).then((r) => r.json()),
      ]);

      const nom = nomRes.status === 'fulfilled' ? nomRes.value : {};
      const photonFeat =
        photonRes.status === 'fulfilled' ? photonRes.value?.features?.[0]?.properties || {} : {};
      const bdc = bdcRes.status === 'fulfilled' ? bdcRes.value : {};
      const addr = nom.address || {};

      const rawParts = [
        addr.house_number || photonFeat.housenumber,
        addr.building || photonFeat.name,
        addr.road || addr.pedestrian || addr.residential || photonFeat.street,
        addr.neighbourhood || addr.quarter || addr.hamlet,
        addr.suburb || addr.city_district || photonFeat.district || bdc.locality,
        addr.village || addr.town,
      ].filter(Boolean);

      const uniqueStreet = [...new Set(rawParts)].join(', ');
      const detectedCity =
        addr.city ||
        addr.town ||
        addr.state_district ||
        photonFeat.city ||
        bdc.city ||
        addr.county ||
        '';
      const detectedState = addr.state || photonFeat.state || bdc.principalSubdivision || '';

      const pinCandidates = [
        addr.postcode,
        photonFeat.postcode,
        bdc.postcode,
        nom.display_name?.match(/\b\d{6}\b/)?.[0],
      ].filter(Boolean);
      const exactPin =
        pinCandidates.find((p) => /^\d{6}$/.test(String(p).trim())) || pinCandidates[0] || '';

      setForm((prev) => ({
        ...prev,
        street:
          uniqueStreet ||
          nom.display_name?.split(',').slice(0, 4).join(', ') ||
          prev.street,
        city: detectedCity || prev.city,
        state: detectedState || prev.state,
        pincode: exactPin ? String(exactPin).trim() : prev.pincode,
      }));

      if (accuracy && accuracy > 2000) {
        showToast(
          `Approximate desktop IP location (±${(accuracy / 1000).toFixed(1)} km). Enter your 6-digit PIN code or street & click "Pin Typed Address" for exact location.`
        );
      } else {
        showToast(
          exactPin
            ? `Exact location & PIN ${exactPin} detected!`
            : 'Exact location pinned on map!'
        );
      }
    } catch {
      showToast('Location pinned on map — please verify address fields.');
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setError('');

    let bestPos = null;
    let settled = false;
    let watchId = null;

    const finalize = async () => {
      if (settled) return;
      settled = true;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      if (bestPos) {
        const acc = bestPos.coords.accuracy || 0;
        if (acc > 5000) {
          setLocationHint(
            `This device has no GPS (approximate ISP estimate ±${(acc / 1000).toFixed(0)} km). Search your area/PIN below or press directly on the map to pin your exact doorstep.`
          );
          showToast('Search your area/PIN or press on the map for your exact location.');
          mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          setLocationHint('');
          await reverseGeocodeAndFill(
            bestPos.coords.latitude,
            bestPos.coords.longitude,
            acc
          );
        }
      }
      setLocating(false);
    };

    const timer = setTimeout(finalize, 3500);

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestPos || (pos.coords.accuracy || Infinity) < (bestPos.coords.accuracy || Infinity)) {
          bestPos = pos;
        }
        if (pos.coords.accuracy && pos.coords.accuracy <= 80) {
          clearTimeout(timer);
          finalize();
        }
      },
      () => {
        clearTimeout(timer);
        if (bestPos) {
          finalize();
        } else {
          settled = true;
          if (watchId !== null) navigator.geolocation.clearWatch(watchId);
          setLocating(false);
          setError('Unable to access your location. Please allow location permission or enter your PIN code.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handlePincodeChange = async (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 6);
    setForm((prev) => ({ ...prev, pincode: cleaned }));
    if (cleaned.length !== 6) return;

    try {
      const [postalRes, nomRes] = await Promise.allSettled([
        fetch(`https://api.postalpincode.in/pincode/${cleaned}`).then((r) => r.json()),
        fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&postalcode=${cleaned}&country=India&limit=1`
        ).then((r) => r.json()),
      ]);

      const postOffice =
        postalRes.status === 'fulfilled' && postalRes.value?.[0]?.Status === 'Success'
          ? postalRes.value[0].PostOffice?.[0]
          : null;

      if (postOffice) {
        setForm((prev) => ({
          ...prev,
          city: postOffice.District || prev.city,
          state: postOffice.State || prev.state,
        }));
      }

      if (nomRes.status === 'fulfilled' && Array.isArray(nomRes.value) && nomRes.value[0]) {
        const hit = nomRes.value[0];
        setCoords({ lat: Number(hit.lat), lon: Number(hit.lon), accuracy: 0 });
      }
      if (postOffice) {
        showToast(`PIN ${cleaned}: ${postOffice.Name}, ${postOffice.District}`);
      }
    } catch {
      // silent fallback
    }
  };

  const handlePinTypedAddress = async () => {
    const queryParts = [form.street, form.city, form.state, form.pincode, 'India'].filter(Boolean);
    if (queryParts.length <= 1) {
      showToast('Enter your street, area, or 6-digit PIN code first.');
      return;
    }
    setPinningTyped(true);
    try {
      const q = encodeURIComponent(queryParts.join(', '));
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&limit=1`);
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        setCoords({ lat: Number(data[0].lat), lon: Number(data[0].lon), accuracy: 0 });
        showToast('Exact typed address pinned on map!');
      } else {
        showToast('Could not match that exact street; try entering your 6-digit PIN code.');
      }
    } catch {
      showToast('Unable to look up address right now.');
    } finally {
      setPinningTyped(false);
    }
  };

  const shippingFee = cartSubtotal >= 999 ? 0 : 79;
  const totalAmount = cartSubtotal + shippingFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        items: cart.map(({ product, quantity }) => ({
          productId: product._id,
          quantity,
        })),
        shippingAddress: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        paymentMethod: form.paymentMethod,
      };
      const order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      clearCart();
      setOrderConfirmation(order);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (orderConfirmation) {
    const confettiParticles = Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 70 + (i % 3) * 32;
      return {
        id: i,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 10,
        color:
          i % 3 === 0
            ? 'bg-gold-400'
            : i % 3 === 1
            ? 'bg-rose-300'
            : 'bg-gold-600',
        size: i % 2 === 0 ? 'w-2.5 h-2.5' : 'w-1.5 h-1.5',
      };
    });

    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          className="relative overflow-hidden bg-ivory-50 border border-gold-300 rounded-[2rem] p-8 sm:p-12 shadow-gold"
        >
          {/* Animated Checkmark + Pulse Rings + Gold Sparkle Burst */}
          <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            {confettiParticles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: p.x,
                  y: p.y,
                  scale: [0, 1.3, 0.5],
                }}
                transition={{ duration: 1.4, delay: 0.25, ease: 'easeOut' }}
                className={`absolute rounded-full ${p.color} ${p.size}`}
              />
            ))}

            <motion.span
              initial={{ scale: 0.8, opacity: 0.7 }}
              animate={{ scale: [0.9, 1.65], opacity: [0.6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full border-2 border-gold-400"
            />
            <motion.span
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: [0.9, 1.95], opacity: [0.45, 0] }}
              transition={{ duration: 1.8, delay: 0.4, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full border border-rose-300"
            />

            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-gold-100 to-ivory-200 border-2 border-gold-500 flex items-center justify-center shadow-gold">
              <svg className="w-10 h-10 text-gold-700" viewBox="0 0 24 24" fill="none">
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.65, delay: 0.2, ease: 'easeOut' }}
                />
              </svg>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-xs uppercase tracking-[0.24em] text-gold-700 font-semibold"
          >
            Online Payment Confirmed
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48 }}
            className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-2"
          >
            Thank You, {orderConfirmation.shippingAddress.fullName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-sm text-espresso-700 mt-3"
          >
            Your order{' '}
            <strong className="text-espresso-900 px-2.5 py-0.5 rounded-full bg-gold-100 border border-gold-300">
              {orderConfirmation.orderNumber}
            </strong>{' '}
            has been placed via{' '}
            <strong>{orderConfirmation.paymentMethod === 'UPI' ? 'Online UPI' : 'NetBanking'}</strong>{' '}
            for <strong>₹{orderConfirmation.totalAmount}</strong>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.72 }}
            className="mt-8 flex flex-wrap justify-center gap-4"
          >
            <Link
              to="/shop"
              className="px-7 py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider shadow-gold transition-colors"
            >
              Continue Shopping
            </Link>
            {user && (
              <Link
                to="/account"
                className="px-7 py-3.5 rounded-full border border-gold-400 hover:bg-ivory-200 text-espresso-900 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                View My Orders
              </Link>
            )}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-espresso-900">Your bag is empty</h2>
        <Link
          to="/shop"
          className="mt-5 inline-block px-6 py-3 rounded-full bg-espresso-900 text-ivory-100 text-xs font-bold uppercase tracking-wider"
        >
          Browse Jewelry
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-700 hover:text-gold-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Continue Shopping
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
          Secure Online Checkout
        </h1>
        {!user && (
          <span className="text-xs text-espresso-700 bg-ivory-50 border border-gold-200 px-3.5 py-1.5 rounded-full">
            Guest Checkout enabled — no login required
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-600 text-sm">
              {error}
            </div>
          )}

          <div className="bg-ivory-50 border border-gold-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-bold text-espresso-900">Shipping Details</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePinTypedAddress}
                  disabled={pinningTyped}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory-100 hover:bg-ivory-200 text-espresso-800 border border-gold-300 text-xs transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-gold-600" />
                  {pinningTyped ? 'Finding...' : 'Pin Typed Address'}
                </button>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold-100 hover:bg-gold-200 text-gold-800 border border-gold-300 text-xs font-bold transition-colors"
                >
                  <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                  {locating ? 'Detecting...' : 'Use Current Location'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
              <input
                required
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
              <input
                required
                placeholder="PIN Code (6 digits)"
                value={form.pincode}
                onChange={(e) => handlePincodeChange(e.target.value)}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
            </div>

            <input
              required
              placeholder="Street Address, Building, Landmark"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
              <input
                required
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Interactive Click-to-Pin Delivery Location Map */}
            <div ref={mapSectionRef} className="pt-2 space-y-2">
              {locationHint && (
                <div className="p-3 rounded-xl bg-gold-100/70 border border-gold-300 text-espresso-800 text-xs">
                  {locationHint}
                </div>
              )}
              <p className="text-xs font-semibold text-espresso-700 flex flex-wrap items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold-600" />
                {coords
                  ? `Pinned Delivery Location (${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)})`
                  : 'Delivery Location Map — Search your area or press on the map to pin your doorstep'}
              </p>
              <InteractiveDeliveryMap
                coords={coords}
                onPickLocation={(lat, lon) => {
                  setLocationHint('');
                  reverseGeocodeAndFill(lat, lon, 0);
                }}
              />
            </div>
          </div>

          <div className="bg-ivory-50 border border-gold-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-serif text-2xl font-bold text-espresso-900">
                Online Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700 bg-gold-100 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Online Prepaid Only
              </span>
            </div>
            <p className="text-xs text-espresso-600">
              Only instant online transactions are supported (Cash on Delivery &amp; Cards are not
              available).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'UPI', label: 'UPI / GPay / PhonePe / Paytm', icon: Smartphone },
                { id: 'NETBANKING', label: 'NetBanking / IMPS / Online', icon: Landmark },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: id })}
                  className={`py-3.5 px-4 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-all ${
                    form.paymentMethod === id
                      ? 'bg-espresso-900 text-ivory-100 border-espresso-900 shadow-sm'
                      : 'bg-ivory-100 text-espresso-800 border-gold-200 hover:border-gold-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-gold transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Processing Online Payment...' : `Pay Online & Place Order • ₹${totalAmount}`}
          </button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-ivory-50 border border-gold-200 rounded-2xl p-6 space-y-4 sticky top-28">
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Order Summary</h2>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {cart.map(({ product, quantity }) => {
                const unitPrice = getEffectiveUnitPrice(product);
                return (
                  <div key={product._id} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-ivory-200 shrink-0">
                      <SmartImage
                        src={product.images?.[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-espresso-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-espresso-600">
                        {quantity} × ₹{unitPrice}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-espresso-900">
                      ₹{unitPrice * quantity}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="pt-4 border-t border-gold-200 space-y-2 text-sm">
              <div className="flex justify-between text-espresso-700">
                <span>Subtotal</span>
                <span>₹{cartSubtotal}</span>
              </div>
              <div className="flex justify-between text-espresso-700">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-espresso-900 pt-2 border-t border-gold-200">
                <span>Total</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
