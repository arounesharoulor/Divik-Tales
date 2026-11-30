import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, User, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';
import Reveal from '../components/Reveal';

export default function LoginPage() {
  const [adminExists, setAdminExists] = useState(true);
  const [portal, setPortal] = useState('customer'); // 'customer' | 'adminSetup'
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    altPhone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess, showToast } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/auth/admin-exists')
      .then((res) => setAdminExists(Boolean(res.adminExists)))
      .catch(() => setAdminExists(true));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const isCreating = portal === 'adminSetup' || isRegister;
    if (isCreating && form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    try {
      let endpoint = '/auth/login';
      let body = { email: form.email, password: form.password };

      if (portal === 'adminSetup') {
        endpoint = '/auth/setup-admin';
        body = {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        };
      } else if (isRegister) {
        endpoint = '/auth/register';
        body = {
          name: form.name,
          email: form.email,
          phone: form.phone,
          altPhone: form.altPhone,
          password: form.password,
        };
      }

      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      loginSuccess(res.token, res.user);
      showToast(`Welcome, ${res.user.name}`);
      navigate(res.user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden border border-gold-300 shadow-gold bg-ivory-50">
          {/* Left Editorial Brand Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-espresso-900 via-espresso-800 to-espresso-900 text-ivory-100 p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-gold-500/10 blur-2xl" />
            <div className="space-y-5 relative z-10">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="Divik Tales"
                  className="w-14 h-14 rounded-full border-2 border-gold-400 object-cover"
                />
                <div>
                  <span className="font-serif text-2xl font-bold tracking-wider text-gold-300 block">
                    DIVIK TALES
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-ivory-300">
                    Everyday Elegance
                  </span>
                </div>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-ivory-50 pt-4">
                {portal === 'adminSetup'
                  ? 'Create Your Studio Admin Account'
                  : isRegister
                  ? 'Join the Divik Tales Circle'
                  : 'Welcome Back to Timeless Shine'}
              </h2>
              <p className="text-sm text-ivory-300 leading-relaxed">
                {portal === 'adminSetup'
                  ? 'One-time setup for the single Divik Tales administrator. Once created, this option is hidden from customers.'
                  : 'Save your contact details for faster checkout, track your orders, and manage returns effortlessly.'}
              </p>
            </div>

            <div className="pt-8 border-t border-gold-700/40 text-xs text-gold-300 flex items-center gap-2 relative z-10">
              <Sparkles className="w-4 h-4" />
              <span>18K PVD Anti-Tarnish • Waterproof Jewelry</span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            {/* Show Admin Switch ONLY if no admin has been created yet */}
            {!adminExists && (
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-ivory-200 rounded-2xl border border-gold-200 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setPortal('customer');
                    setError('');
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    portal === 'customer'
                      ? 'bg-espresso-900 text-ivory-100 shadow-sm'
                      : 'text-espresso-700 hover:text-espresso-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPortal('adminSetup');
                    setError('');
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    portal === 'adminSetup'
                      ? 'bg-gold-600 text-white shadow-sm'
                      : 'text-espresso-700 hover:text-espresso-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Setup Admin
                </button>
              </div>
            )}

            <h1 className="font-serif text-3xl font-bold text-espresso-900 mb-1">
              {portal === 'adminSetup'
                ? 'Create Admin Account'
                : isRegister
                ? 'Create Customer Account'
                : 'Sign In'}
            </h1>
            <p className="text-xs text-espresso-600 mb-6">
              {portal === 'adminSetup'
                ? 'This single admin account will be permanently stored in MongoDB.'
                : isRegister
                ? 'Enter your name, email, phone numbers, and password.'
                : 'Enter your email and password to continue.'}
            </p>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-600 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {(portal === 'adminSetup' || isRegister) && (
                <>
                  <div className="relative">
                    <User className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      placeholder="Full Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                    />
                  </div>

                  <div
                    className={`grid grid-cols-1 ${
                      portal === 'customer' ? 'sm:grid-cols-2' : ''
                    } gap-3`}
                  >
                    <div className="relative">
                      <Phone className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        placeholder="Phone Number"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                      />
                    </div>
                    {portal === 'customer' && (
                      <div className="relative">
                        <Phone className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          placeholder="Alternative Number"
                          value={form.altPhone}
                          onChange={(e) => setForm({ ...form, altPhone: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="relative">
                <Mail className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Password (min 6 characters)"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              {(portal === 'adminSetup' || isRegister) && (
                <div className="relative">
                  <Lock className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="password"
                    minLength={6}
                    placeholder="Confirm Password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-gold ${
                  portal === 'adminSetup'
                    ? 'bg-gold-600 hover:bg-gold-500 text-white'
                    : 'bg-espresso-900 hover:bg-gold-600 text-ivory-100'
                }`}
              >
                {loading
                  ? 'Please wait...'
                  : portal === 'adminSetup'
                  ? 'Create Admin Account'
                  : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
            </form>

            {portal === 'customer' && (
              <p className="text-center text-xs text-espresso-700 mt-6">
                {isRegister ? 'Already have an account?' : 'New to Divik Tales?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister((prev) => !prev);
                    setError('');
                  }}
                  className="font-bold text-gold-700 underline"
                >
                  {isRegister ? 'Sign In' : 'Create one'}
                </button>
              </p>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
