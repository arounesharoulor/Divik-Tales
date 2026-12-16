import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Trash2,
  PlusCircle,
  Package,
  RotateCcw,
  Tag,
  MessageSquare,
  Check,
  X,
  Save,
  Users,
  Upload,
  IndianRupee,
  Search,
  LogOut,
  Eye,
  Menu,
  RefreshCw,
  AlertTriangle,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useStore } from '../context/StoreContext';
import SmartImage from '../components/SmartImage';

const DEFAULT_CATEGORY_LIST = [
  'Hair Accessories',
  'Watch',
  'Earrings',
  'Necklaces',
  'Bracelets',
  'Anklets',
  'Men Accessories',
  'Phone Charms',
];

const DESCRIPTION_PRESETS = [
  '18K PVD gold-plated 316L anti-tarnish stainless steel jewelry. Waterproof, sweatproof, and skin-safe for everyday elegance.',
  'Handcrafted traditional & occasional wear piece with lustrous finish and secure clasp.',
  'Lightweight western statement piece designed for effortless day-to-night styling.',
  'Minimalist gift-ready accessory crafted for comfort, durability, and timeless shine.',
  'Own (Write Custom Description)',
];

const STATUS_COLORS = {
  Confirmed: 'bg-gold-100 text-gold-800 border-gold-300',
  Processing: 'bg-ivory-200 text-espresso-900 border-gold-300',
  Shipped: 'bg-blue-50 text-blue-700 border-blue-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-600 border-rose-200',
};

export default function AdminPage() {
  const { user, loginSuccess, logout, showToast } = useStore();
  const [adminCreds, setAdminCreds] = useState({ email: '', password: '' });
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const [tab, setTab] = useState('overview'); // 'overview' | 'orders' | 'returns' | 'add-product' | 'catalog' | 'customers' | 'reviews'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chartRange, setChartRange] = useState('7d'); // '7d' | '30d'
  const [hoveredDay, setHoveredDay] = useState(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newVarietyName, setNewVarietyName] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);
  const [showAddVar, setShowAddVar] = useState(false);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [editingPrices, setEditingPrices] = useState({});
  const [zoomPhoto, setZoomPhoto] = useState(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'Hair Accessories',
    subcategory: 'Tulip Bow',
    retailPrice: 399,
    mrp: 799,
    stock: 100,
    badge: 'New Arrival',
    descriptionOption: DESCRIPTION_PRESETS[0],
    customDescription: '',
    images: [],
    videos: [],
  });
  const [creating, setCreating] = useState(false);

  const loadAll = async () => {
    setRefreshing(true);
    await Promise.all([
      apiFetch('/products?limit=100').then((res) => setProducts(res.products || [])).catch(() => {}),
      apiFetch('/categories').then((res) => setCategories(Array.isArray(res) ? res : [])).catch(() => {}),
      apiFetch('/orders').then((res) => setOrders(Array.isArray(res) ? res : [])).catch(() => {}),
      apiFetch('/auth/customers').then((res) => setCustomers(Array.isArray(res) ? res : [])).catch(() => {}),
      apiFetch('/reviews').then((res) => setReviews(Array.isArray(res) ? res : [])).catch(() => {}),
    ]);
    setRefreshing(false);
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
      const timer = setInterval(loadAll, 15000);
      return () => clearInterval(timer);
    }
  }, [user]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(adminCreds),
      });
      if (res.user?.role !== 'admin') {
        setAdminError('Access denied. Only the Divik Tales Admin account can sign in here.');
        setAdminLoading(false);
        return;
      }
      loginSuccess(res.token, res.user);
      showToast('Welcome to Divik Tales Admin');
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminLoading(false);
    }
  };

  const handlePhotoSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.slice(0, 4).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please select valid image files (JPG, PNG, WEBP).');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast('Each photo must be under 3 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, reader.result].slice(0, 4),
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFormPhoto = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleVideoSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.slice(0, 2).forEach((file) => {
      if (!file.type.startsWith('video/')) {
        showToast('Please select valid video files (MP4, WEBM, MOV).');
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        showToast('Each product video must be under 12 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          videos: [...prev.videos, reader.result].slice(0, 2),
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFormVideo = (idx) => {
    setForm((prev) => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== idx),
    }));
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const created = await apiFetch('/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      setNewCategoryName('');
      setShowAddCat(false);
      await loadAll();
      setForm((prev) => ({ ...prev, category: created.name, subcategory: created.varieties?.[0] || '' }));
      showToast(`Category "${created.name}" added!`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddVariety = async () => {
    const selectedCat = categories.find((c) => c.name === form.category);
    if (!selectedCat || !newVarietyName.trim()) return;
    try {
      const updated = await apiFetch(`/categories/${selectedCat._id}/variety`, {
        method: 'POST',
        body: JSON.stringify({ variety: newVarietyName.trim() }),
      });
      setNewVarietyName('');
      setShowAddVar(false);
      await loadAll();
      setForm((prev) => ({ ...prev, subcategory: newVarietyName.trim() }));
      showToast(`Variety "${updated.varieties[updated.varieties.length - 1]}" added to ${updated.name}!`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      showToast('Please upload at least 1 product photo.');
      return;
    }
    const isCustomDesc = form.descriptionOption === 'Own (Write Custom Description)';
    const finalDescription = isCustomDesc ? form.customDescription.trim() : form.descriptionOption;
    if (!finalDescription || finalDescription.length < 5) {
      showToast('Please enter a product description.');
      return;
    }

    setCreating(true);
    try {
      const slug = form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          category: form.category,
          subcategory: form.subcategory || 'Everyday',
          badge: form.badge,
          description: finalDescription,
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          images: form.images,
          videos: form.videos,
          retailPrice: Number(form.retailPrice),
          mrp: Number(form.mrp),
          wholesalePrice: Number(form.retailPrice),
          stock: Number(form.stock),
        }),
      });
      showToast('New jewelry piece added to catalog!');
      setForm((prev) => ({
        ...prev,
        name: '',
        sku: '',
        customDescription: '',
        images: [],
        videos: [],
      }));
      await loadAll();
      setTab('catalog');
    } catch (err) {
      showToast(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleSavePrice = async (product) => {
    const edits = editingPrices[product._id];
    if (!edits) return;
    try {
      await apiFetch(`/products/${product._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: edits.name ?? product.name,
          retailPrice: Number(edits.retailPrice ?? product.retailPrice),
          mrp: Number(edits.mrp ?? product.mrp),
          stock: Number(edits.stock ?? product.stock),
        }),
      });
      showToast(`Saved updates for ${edits.name ?? product.name}`);
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      showToast('Product removed');
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleToggleStock = async (product) => {
    const nextStock = (product.stock ?? 0) > 0 ? 0 : 50;
    try {
      await apiFetch(`/products/${product._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: nextStock }),
      });
      showToast(
        nextStock === 0
          ? `${product.name} marked Out of Stock`
          : `${product.name} restocked (50 pcs)`
      );
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Order marked ${status}`);
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleReturnStatus = async (orderId, status) => {
    try {
      await apiFetch(`/orders/${orderId}/return-status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Return request ${status}`);
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
      showToast('Review deleted');
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-ivory-100">
        <div className="w-full max-w-md bg-ivory-50 border border-gold-300 rounded-[2rem] p-8 shadow-gold space-y-5">
          <div className="text-center">
            <img
              src="/logo.jpg"
              alt="Divik Tales"
              className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-gold-400 object-cover shadow-gold"
            />
            <h1 className="font-sans tracking-tight text-3xl font-bold text-espresso-900">Studio Admin</h1>
            <p className="text-xs text-espresso-600 mt-1">
              Restricted to the single Divik Tales administrator.
            </p>
          </div>

          {adminError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-600 text-xs">
              {adminError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              required
              type="email"
              placeholder="Admin Email"
              value={adminCreds.email}
              onChange={(e) => setAdminCreds({ ...adminCreds, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
            />
            <input
              required
              type="password"
              placeholder="Admin Password"
              value={adminCreds.password}
              onChange={(e) => setAdminCreds({ ...adminCreds, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
            />
            <button
              type="submit"
              disabled={adminLoading}
              className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider transition-colors shadow-gold"
            >
              {adminLoading ? 'Verifying...' : 'Sign In as Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const returnOrders = orders.filter((o) => o.returnRequest);
  const pendingReturns = returnOrders.filter((o) => o.returnRequest?.status === 'Pending Review').length;
  const validOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.returnRequest?.status !== 'Approved'
  );
  const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const totalPiecesOrdered = validOrders.reduce(
    (sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.quantity || 0), 0),
    0
  );
  const lowStockProducts = products.filter((p) => (p.stock ?? 0) <= 10);

  // Weekly (last 7 days) & Monthly (last 30 days) Pieces & Revenue
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const weeklyOrders = validOrders.filter((o) => new Date(o.createdAt) >= sevenDaysAgo);
  const monthlyOrders = validOrders.filter((o) => new Date(o.createdAt) >= thirtyDaysAgo);

  const weeklyPieces = weeklyOrders.reduce(
    (sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.quantity || 0), 0),
    0
  );
  const weeklyRevenue = weeklyOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const monthlyPieces = monthlyOrders.reduce(
    (sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.quantity || 0), 0),
    0
  );
  const monthlyRevenue = monthlyOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  // 7-day daily chart data
  const last7DaysChart = [...Array(7)].map((_, idx) => {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + idx);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayOrders = weeklyOrders.filter(
      (o) => new Date(o.createdAt).toDateString() === d.toDateString()
    );
    const pieces = dayOrders.reduce(
      (sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.quantity || 0), 0),
      0
    );
    const revenue = dayOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { label, pieces, revenue };
  });
  const maxDayPieces = Math.max(1, ...last7DaysChart.map((d) => d.pieces));

  const categoryNames =
    categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CATEGORY_LIST;
  const activeCatObj = categories.find((c) => c.name === form.category);
  const activeVarieties = activeCatObj?.varieties || [];

  // Analytics: Category Breakdown
  const categoryStats = categoryNames.map((cat) => {
    const items = products.filter((p) => p.category === cat);
    const totalStock = items.reduce((s, p) => s + (p.stock ?? 0), 0);
    return { name: cat, count: items.length, totalStock };
  });
  const maxCatStock = Math.max(1, ...categoryStats.map((c) => c.totalStock));

  // Analytics: Order Status Breakdown
  const orderStatusCounts = ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
    (status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    })
  );

  // Analytics: Top Ordered Products
  const productSalesMap = new Map();
  orders.forEach((o) => {
    if (o.status === 'Cancelled') return;
    (o.items || []).forEach((item) => {
      const prev = productSalesMap.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
      prev.qty += item.quantity || 1;
      prev.revenue += item.lineTotal || 0;
      productSalesMap.set(item.name, prev);
    });
  });
  const topSellingProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const maxProductRev = Math.max(1, ...topSellingProducts.map((p) => p.revenue));

  const filteredOrders = orders
    .filter((o) => {
      const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
      const term = orderSearch.trim().toLowerCase();
      const matchesSearch =
        !term ||
        o.orderNumber?.toLowerCase().includes(term) ||
        o.shippingAddress?.fullName?.toLowerCase().includes(term) ||
        o.shippingAddress?.phone?.includes(term);
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Segregate orders by Day + Date across every category
  const ordersByDate = filteredOrders.reduce((groups, order) => {
    const dateKey = new Date(order.createdAt).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(order);
    return groups;
  }, {});

  const filteredProducts = products.filter((p) => {
    const term = catalogSearch.trim().toLowerCase();
    return (
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  });

  const NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', count: orders.length, icon: Package },
    { id: 'returns', label: 'Returns & Photos', count: returnOrders.length, icon: RotateCcw },
    { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
    { id: 'catalog', label: 'Catalog & Pricing', count: products.length, icon: Tag },
    { id: 'customers', label: 'Customers', count: customers.length, icon: Users },
    { id: 'reviews', label: 'Customer Reviews', count: reviews.length, icon: MessageSquare },
  ];

  const activeNav = NAV_ITEMS.find((n) => n.id === tab) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-espresso-900 via-espresso-800 to-espresso-900 text-ivory-100 border-r border-gold-600/40">
      {/* Brand */}
      <div className="p-6 border-b border-gold-600/30 flex items-center gap-3">
        <img
          src="/logo.jpg"
          alt="Divik Tales"
          className="w-12 h-12 rounded-full border-2 border-gold-400 object-cover shadow-gold shrink-0"
        />
        <div>
          <span className="font-serif text-xl font-bold tracking-wider text-gold-300 block">
            DIVIK TALES
          </span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-ivory-300 block">
            Studio Admin
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, count, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-espresso-900 font-bold shadow-gold'
                  : 'text-ivory-200 hover:bg-ivory-100/10 hover:text-gold-300'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </span>
              {count !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-espresso-900 text-gold-200' : 'bg-ivory-100/10 text-ivory-200'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Profile + Sign Out */}
      <div className="p-4 border-t border-gold-600/30 space-y-3">
        <div className="px-3 py-2.5 rounded-2xl bg-ivory-100/5 border border-gold-500/20">
          <p className="text-[10px] uppercase tracking-wider text-gold-300 font-semibold">
            Signed in as
          </p>
          <p className="font-sans tracking-tight text-base font-bold text-ivory-50 truncate">{user.name}</p>
          <p className="text-[11px] text-ivory-300 truncate">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 px-4 rounded-full border border-gold-400/50 hover:bg-rose-500/20 hover:border-rose-300 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory-100 text-espresso-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-espresso-900/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-ivory-50/90 backdrop-blur-md border-b border-gold-200 px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-ivory-200 text-espresso-900"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-700 font-semibold">
                Divik Tales Management
              </p>
              <h1 className="font-sans tracking-tight text-2xl sm:text-3xl font-bold text-espresso-900">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={loadAll}
            className="px-4 py-2 rounded-full bg-ivory-200 hover:bg-gold-100 border border-gold-300 text-xs font-bold text-espresso-900 inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 space-y-8">
          {/* Automatic Low Stock / Out of Stock Intimation Banner (Dashboard & Catalog only) */}
          {(tab === 'overview' || tab === 'catalog') && lowStockProducts.length > 0 && (
            <div className="rounded-3xl bg-rose-50 border border-rose-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-500 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-sans tracking-tight text-lg font-bold text-espresso-900">
                    Low Stock Alert ({lowStockProducts.length}{' '}
                    {lowStockProducts.length === 1 ? 'item' : 'items'} need attention)
                  </p>
                  <p className="text-xs text-espresso-700 mt-0.5">
                    {lowStockProducts
                      .slice(0, 4)
                      .map((p) => `${p.name} (${p.stock <= 0 ? 'Out of Stock' : `${p.stock} left`})`)
                      .join(' • ')}
                    {lowStockProducts.length > 4 ? ` • +${lowStockProducts.length - 4} more` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider shrink-0 transition-colors"
              >
                Restock Now
              </button>
            </div>
          )}

          {/* SCREEN 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
                {[
                  { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, accent: 'text-gold-700 bg-gold-100' },
                  { label: 'Total Orders', value: orders.length, icon: Package, accent: 'text-espresso-900 bg-ivory-200' },
                  { label: 'Pending Returns', value: pendingReturns, icon: RotateCcw, accent: 'text-rose-500 bg-rose-100' },
                  { label: 'Catalog Items', value: products.length, icon: Tag, accent: 'text-gold-700 bg-gold-100' },
                  { label: 'Customers', value: customers.length, icon: Users, accent: 'text-espresso-900 bg-ivory-200' },
                ].map(({ label, value, icon: Icon, accent }) => (
                  <div
                    key={label}
                    className="bg-ivory-50 border border-gold-200 rounded-3xl p-5 shadow-card flex items-center gap-3.5"
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-espresso-600 font-semibold">{label}</p>
                      <p className="font-sans tracking-tight text-2xl font-bold text-espresso-900">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Weekly & Monthly Order Volume + Revenue Chart */}
              <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-gold-700 font-semibold flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5" /> Sales &amp; Piece Volume Analytics
                    </p>
                    <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">
                      Weekly &amp; Monthly Pieces Ordered
                    </h2>
                    <p className="text-xs text-espresso-600 mt-0.5">
                      Net revenue &amp; pieces ordered (excludes Cancelled &amp; Approved-Return orders). Stock decreases automatically per order.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs">
                    <div className="px-4 py-2.5 rounded-2xl bg-ivory-100 border border-gold-200">
                      <p className="text-[10px] uppercase text-espresso-600 font-semibold">Weekly (7 Days)</p>
                      <p className="font-bold text-espresso-900">
                        {weeklyPieces} pcs • <span className="text-gold-700">₹{weeklyRevenue.toLocaleString()}</span>
                      </p>
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-ivory-100 border border-gold-200">
                      <p className="text-[10px] uppercase text-espresso-600 font-semibold">Monthly (30 Days)</p>
                      <p className="font-bold text-espresso-900">
                        {monthlyPieces} pcs • <span className="text-gold-700">₹{monthlyRevenue.toLocaleString()}</span>
                      </p>
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-ivory-100 border border-gold-200">
                      <p className="text-[10px] uppercase text-espresso-600 font-semibold">All-Time Net</p>
                      <p className="font-bold text-espresso-900">
                        {totalPiecesOrdered} pcs • <span className="text-gold-700">₹{totalRevenue.toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactive SVG Area + Line Chart */}
                {(() => {
                  const series =
                    chartRange === '7d'
                      ? last7DaysChart
                      : [...Array(6)].map((_, idx) => {
                          const end = new Date(now);
                          end.setDate(now.getDate() - (5 - idx) * 5);
                          const start = new Date(end);
                          start.setDate(end.getDate() - 4);
                          start.setHours(0, 0, 0, 0);
                          end.setHours(23, 59, 59, 999);
                          const sliceOrders = monthlyOrders.filter((o) => {
                            const dt = new Date(o.createdAt);
                            return dt >= start && dt <= end;
                          });
                          return {
                            label: `${start.getDate()} ${start.toLocaleDateString('en-IN', { month: 'short' })}`,
                            pieces: sliceOrders.reduce(
                              (s, o) => s + (o.items || []).reduce((a, it) => a + Number(it.quantity || 0), 0),
                              0
                            ),
                            revenue: sliceOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
                          };
                        });

                  const maxVal = Math.max(1, ...series.map((d) => d.pieces));
                  const W = 680;
                  const H = 170;
                  const padX = 28;
                  const padY = 22;
                  const pts = series.map((d, i) => {
                    const x = padX + (i / Math.max(1, series.length - 1)) * (W - padX * 2);
                    const y = H - padY - (d.pieces / maxVal) * (H - padY * 2);
                    return { x, y, ...d };
                  });

                  const linePath = pts
                    .map((p, i) => {
                      if (i === 0) return `M ${p.x} ${p.y}`;
                      const prev = pts[i - 1];
                      const cx = (prev.x + p.x) / 2;
                      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
                    })
                    .join(' ');
                  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;

                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="inline-flex bg-ivory-200 p-1 rounded-full border border-gold-200 text-xs">
                          {[
                            { id: '7d', label: 'Last 7 Days' },
                            { id: '30d', label: 'Last 30 Days' },
                          ].map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => {
                                setChartRange(r.id);
                                setHoveredDay(null);
                              }}
                              className={`px-3.5 py-1 rounded-full transition-colors ${
                                chartRange === r.id
                                  ? 'bg-espresso-900 text-ivory-100'
                                  : 'text-espresso-700 hover:text-espresso-900'
                              }`}
                            >
                              {r.label}
                            </button>
                          ))}
                        </div>

                        {hoveredDay && (
                          <div className="px-3.5 py-1 rounded-full bg-espresso-900 text-ivory-100 text-xs">
                            {hoveredDay.label}: <strong>{hoveredDay.pieces} pcs</strong> •{' '}
                            <span className="text-gold-300">₹{hoveredDay.revenue.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      <div className="bg-ivory-100/80 rounded-2xl border border-gold-200/80 p-3 sm:p-4">
                        <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full h-48 overflow-visible">
                          <defs>
                            <linearGradient id="dtGoldArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#B6832C" stopOpacity="0.38" />
                              <stop offset="100%" stopColor="#B6832C" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>

                          {[0.25, 0.5, 0.75, 1].map((g) => {
                            const gy = H - padY - g * (H - padY * 2);
                            return (
                              <line
                                key={g}
                                x1={padX}
                                y1={gy}
                                x2={W - padX}
                                y2={gy}
                                stroke="#E8D4A2"
                                strokeDasharray="4 4"
                                strokeWidth="1"
                              />
                            );
                          })}

                          <motion.path
                            key={`area-${chartRange}`}
                            d={areaPath}
                            fill="url(#dtGoldArea)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.7 }}
                          />

                          <motion.path
                            key={`line-${chartRange}`}
                            d={linePath}
                            fill="none"
                            stroke="#8A5810"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.9, ease: 'easeOut' }}
                          />

                          {pts.map((p) => (
                            <g
                              key={p.label}
                              onMouseEnter={() => setHoveredDay(p)}
                              onMouseLeave={() => setHoveredDay(null)}
                              className="cursor-pointer"
                            >
                              <circle
                                cx={p.x}
                                cy={p.y}
                                r={hoveredDay?.label === p.label ? 6.5 : 4.5}
                                fill={p.pieces > 0 ? '#B6832C' : '#FAF3E3'}
                                stroke="#2C1E14"
                                strokeWidth="1.8"
                              />
                              <text
                                x={p.x}
                                y={p.y - 11}
                                textAnchor="middle"
                                className="fill-espresso-900 text-[10px]"
                              >
                                {p.pieces > 0 ? `${p.pieces}p` : ''}
                              </text>
                              <text
                                x={p.x}
                                y={H + 10}
                                textAnchor="middle"
                                className="fill-espresso-700 text-[11px]"
                              >
                                {p.label}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Product & Order Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Category Inventory Bar Chart + Stock Health Donut */}
                <div className="lg:col-span-7 bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-gold-700 font-semibold flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5" /> Inventory Analytics
                      </p>
                      <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">
                        Stock &amp; Products by Category
                      </h2>
                      <p className="text-xs text-espresso-600 mt-0.5">
                        Live remaining pieces per category; decreases automatically when customers order.
                      </p>
                    </div>

                    {/* Mini Stock Health Ring */}
                    {(() => {
                      const outCount = products.filter((p) => (p.stock ?? 0) <= 5).length;
                      const lowCount = products.filter((p) => (p.stock ?? 0) > 5 && (p.stock ?? 0) <= 10).length;
                      const healthyCount = Math.max(0, products.length - outCount - lowCount);
                      const total = Math.max(1, products.length);
                      const circ = 2 * Math.PI * 22;
                      const healthyLen = (healthyCount / total) * circ;
                      const lowLen = (lowCount / total) * circ;
                      return (
                        <div className="flex items-center gap-3 bg-ivory-100 px-3.5 py-2 rounded-2xl border border-gold-200">
                          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 56 56">
                            <circle cx="28" cy="28" r="22" fill="none" stroke="#F2C6CC" strokeWidth="6" />
                            <circle
                              cx="28"
                              cy="28"
                              r="22"
                              fill="none"
                              stroke="#E5C76B"
                              strokeWidth="6"
                              strokeDasharray={`${healthyLen + lowLen} ${circ}`}
                            />
                            <circle
                              cx="28"
                              cy="28"
                              r="22"
                              fill="none"
                              stroke="#2C1E14"
                              strokeWidth="6"
                              strokeDasharray={`${healthyLen} ${circ}`}
                            />
                          </svg>
                          <div className="text-[11px] space-y-0.5">
                            <p className="text-espresso-900">● In Stock: {healthyCount}</p>
                            <p className="text-gold-700">● Low: {lowCount}</p>
                            <p className="text-rose-500">● Out: {outCount}</p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-3 pt-1">
                    {categoryStats.map((cat, idx) => {
                      const pct = Math.round((cat.totalStock / maxCatStock) * 100);
                      return (
                        <div key={cat.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-espresso-900">
                              {cat.name}{' '}
                              <span className="text-espresso-600 font-normal">
                                ({cat.count} {cat.count === 1 ? 'design' : 'designs'})
                              </span>
                            </span>
                            <span className="font-bold text-gold-700">{cat.totalStock} pcs</span>
                          </div>
                          <div className="w-full h-2.5 bg-ivory-200 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(4, pct)}%` }}
                              transition={{ duration: 0.7, delay: idx * 0.05, ease: 'easeOut' }}
                              className="h-full rounded-full bg-gradient-to-r from-espresso-900 via-gold-500 to-rose-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Status & Top Selling Products */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-4">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-rose-500 font-semibold flex items-center gap-1.5">
                      <PieChart className="w-3.5 h-3.5" /> Fulfillment Breakdown
                    </p>
                    <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">
                      Orders by Status
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {orderStatusCounts.map(({ status, count }) => (
                        <div
                          key={status}
                          className="p-3 rounded-2xl bg-ivory-100 border border-gold-200/70 text-center"
                        >
                          <p className="font-sans tracking-tight text-2xl font-bold text-espresso-900">{count}</p>
                          <p className="text-[11px] font-semibold text-espresso-600">{status}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-4">
                    <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">
                      Top Selling Jewelry
                    </h2>
                    {topSellingProducts.length === 0 ? (
                      <p className="text-xs text-espresso-600 py-4 text-center">
                        Sales analytics will appear once orders are placed.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {topSellingProducts.map((item) => (
                          <div key={item.name} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-espresso-900 truncate pr-2">
                                {item.name} ({item.qty} sold)
                              </span>
                              <span className="font-bold text-gold-700 shrink-0">
                                ₹{item.revenue}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-ivory-200 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-espresso-900"
                                style={{
                                  width: `${Math.round((item.revenue / maxProductRev) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-bold text-gold-700 underline"
                    >
                      View All
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="text-sm text-espresso-600 py-6 text-center">No orders placed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 4).map((o) => (
                        <div key={o._id} className="flex items-center justify-between p-3 rounded-2xl bg-ivory-100 border border-gold-200/70 text-xs">
                          <div>
                            <p className="font-bold text-espresso-900">{o.orderNumber} — {o.shippingAddress?.fullName}</p>
                            <p className="text-espresso-600">{o.items.length} items • {o.status}</p>
                          </div>
                          <span className="font-bold text-sm text-espresso-900">₹{o.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 shadow-card space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans tracking-tight text-2xl font-bold text-espresso-900">Quick Actions</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTab('add-product')}
                      className="p-4 rounded-2xl bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-left transition-colors"
                    >
                      <PlusCircle className="w-5 h-5 text-gold-300 mb-2" />
                      <p className="font-sans tracking-tight text-lg font-bold">Add Jewelry</p>
                      <p className="text-[11px] text-ivory-300">Upload photos directly from device</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('returns')}
                      className="p-4 rounded-2xl bg-ivory-200 hover:bg-rose-100 border border-gold-300 text-espresso-900 text-left transition-colors"
                    >
                      <RotateCcw className="w-5 h-5 text-rose-500 mb-2" />
                      <p className="font-sans tracking-tight text-lg font-bold">Inspect Returns</p>
                      <p className="text-[11px] text-espresso-600">{pendingReturns} pending photo review</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 2: ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order #, customer, phone..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-ivory-50 border border-gold-300 text-xs focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => {
                    const count =
                      s === 'All' ? orders.length : orders.filter((o) => o.status === s).length;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setOrderStatusFilter(s)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          orderStatusFilter === s
                            ? 'bg-espresso-900 text-ivory-100 border-espresso-900'
                            : 'bg-ivory-50 text-espresso-800 border-gold-200 hover:border-gold-400'
                        }`}
                      >
                        {s} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-sm text-espresso-600 bg-ivory-50 p-10 rounded-3xl border border-gold-200 text-center">
                  No orders in “{orderStatusFilter}” yet.
                </p>
              ) : (
                <div className="bg-ivory-50 border border-gold-200 rounded-3xl overflow-x-auto shadow-card">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-ivory-200/90 uppercase text-espresso-700">
                      <tr>
                        <th className="p-3">S.No</th>
                        <th className="p-3">Customer Name</th>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Delivery Address</th>
                        <th className="p-3">Ordered Jewelry</th>
                        <th className="p-3">Payment</th>
                        <th className="p-3">Total (₹)</th>
                        <th className="p-3">Status &amp; Reason</th>
                        <th className="p-3 text-right">Update Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold-200/70">
                      {(() => {
                        let serial = 0;
                        return Object.entries(ordersByDate).map(([dateLabel, dayOrders]) => [
                          <tr key={`date-${dateLabel}`} className="bg-ivory-200/60">
                            <td colSpan={9} className="px-4 py-2.5">
                              <div className="flex items-center justify-between">
                                <span className="font-sans tracking-tight text-sm font-bold text-espresso-900">
                                  {dateLabel}
                                </span>
                                <span className="text-xs font-bold text-gold-700">
                                  {dayOrders.length} {dayOrders.length === 1 ? 'Order' : 'Orders'}
                                </span>
                              </div>
                            </td>
                          </tr>,
                          ...dayOrders.map((order) => {
                            serial += 1;
                            const shortOrderId =
                              order.orderNumber?.length > 8
                                ? `DT-${order.orderNumber.replace(/[^0-9]/g, '').slice(-4)}`
                                : order.orderNumber;
                            return (
                              <tr key={order._id} className="hover:bg-ivory-100/60 align-top">
                                <td className="p-3 font-bold text-espresso-900 whitespace-nowrap">
                                  {serial}
                                </td>

                                <td className="p-3 min-w-[150px]">
                                  <p className="font-bold text-espresso-900">
                                    {order.shippingAddress?.fullName}
                                  </p>
                                  <p className="text-espresso-700">{order.shippingAddress?.phone}</p>
                                  <p className="text-espresso-600">{order.shippingAddress?.email}</p>
                                </td>

                                <td className="p-3 whitespace-nowrap">
                                  <p className="font-sans tracking-tight text-sm font-bold text-espresso-900">
                                    {shortOrderId}
                                  </p>
                                  <p className="text-[11px] text-espresso-600">
                                    {new Date(order.createdAt).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </p>
                                </td>

                                <td className="p-3 min-w-[190px] text-espresso-700">
                                  {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                                  {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                                </td>

                                <td className="p-3 min-w-[190px] space-y-1.5">
                                  {order.items.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                      <SmartImage
                                        src={item.image}
                                        alt={item.name}
                                        className="w-7 h-7 rounded-lg object-cover shrink-0 border border-gold-200"
                                      />
                                      <span className="text-espresso-900 font-medium">
                                        {item.name} × {item.quantity} (₹{item.lineTotal})
                                      </span>
                                    </div>
                                  ))}
                                </td>

                                <td className="p-3 whitespace-nowrap font-semibold text-espresso-800">
                                  {order.paymentMethod}
                                </td>

                                <td className="p-3 whitespace-nowrap font-bold text-sm text-espresso-900">
                                  ₹{order.totalAmount}
                                </td>

                                <td className="p-3 min-w-[150px] space-y-1.5">
                                  <span
                                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                      STATUS_COLORS[order.status] || 'bg-ivory-200 text-espresso-900'
                                    }`}
                                  >
                                    {order.status}
                                  </span>
                                  {order.status === 'Cancelled' && order.cancelReason && (
                                    <p className="text-[11px] text-rose-600">
                                      Cancel: “{order.cancelReason}”
                                    </p>
                                  )}
                                  {order.returnRequest && (
                                    <div className="flex items-center gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setZoomPhoto(order.returnRequest.photoData)}
                                        className="w-9 h-9 rounded-lg overflow-hidden border border-rose-300 shrink-0"
                                        title="View return photo"
                                      >
                                        <img
                                          src={order.returnRequest.photoData}
                                          alt="Return"
                                          className="w-full h-full object-cover"
                                        />
                                      </button>
                                      <span className="text-[11px] font-semibold text-rose-600">
                                        {order.returnRequest.type}: {order.returnRequest.reason}
                                      </span>
                                    </div>
                                  )}
                                </td>

                                <td className="p-3 text-right whitespace-nowrap">
                                  <select
                                    value={order.status}
                                    onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                                    className="px-3 py-1.5 rounded-full bg-ivory-100 border border-gold-300 text-xs font-semibold text-espresso-900"
                                  >
                                    {[
                                      'Confirmed',
                                      'Processing',
                                      'Shipped',
                                      'Delivered',
                                      'Cancelled',
                                    ].map((s) => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              </tr>
                            );
                          }),
                        ]);
                      })()}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SCREEN 3: RETURNS & REPLACE REQUESTS */}
          {tab === 'returns' && (
            <div className="space-y-4">
              {returnOrders.length === 0 ? (
                <p className="text-sm text-espresso-600 bg-ivory-50 p-10 rounded-3xl border border-gold-200 text-center">
                  No return or replace requests yet.
                </p>
              ) : (
                returnOrders.map((order) => {
                  const shortOrderId =
                    order.orderNumber?.length > 8
                      ? `DT-${order.orderNumber.replace(/[^0-9]/g, '').slice(-4)}`
                      : order.orderNumber;
                  return (
                    <div
                      key={order._id}
                      className="bg-ivory-50 border border-gold-200 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-card"
                    >
                      <div className="md:col-span-3">
                        <button
                          type="button"
                          onClick={() => setZoomPhoto(order.returnRequest.photoData)}
                          className="group relative block w-full aspect-square rounded-2xl overflow-hidden border border-gold-300"
                        >
                          <img
                            src={order.returnRequest.photoData}
                            alt="Customer defect upload"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-0 bg-espresso-900/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs gap-1">
                            <Eye className="w-4 h-4" /> Zoom Photo
                          </span>
                        </button>
                      </div>

                      <div className="md:col-span-6 space-y-2.5 text-sm">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-sans tracking-tight text-xl font-bold text-espresso-900">
                            {order.shippingAddress?.fullName}
                          </span>
                          <span className="px-3 py-0.5 rounded-full text-xs bg-ivory-200 border border-gold-300 text-espresso-900">
                            Order ID: {shortOrderId}
                          </span>
                          <span className="px-3 py-0.5 rounded-full text-xs bg-rose-100 text-rose-600">
                            {order.returnRequest.type} • {order.returnRequest.status}
                          </span>
                        </div>

                        <p className="text-xs text-gold-700">
                          <strong>Reason:</strong> {order.returnRequest.reason}
                        </p>

                        <p className="text-xs text-espresso-800 bg-ivory-100 p-3.5 rounded-xl border border-gold-200/70">
                          “{order.returnRequest.description}”
                        </p>

                        <div className="text-xs text-espresso-600 space-y-1">
                          <p>
                            <strong>Previous Order:</strong>{' '}
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}{' '}
                            • ₹{order.totalAmount} •{' '}
                            {order.items.map((it) => `${it.name} × ${it.quantity}`).join(', ')}
                          </p>
                          <p>
                            <strong>Contact:</strong> {order.shippingAddress?.phone} •{' '}
                            {order.shippingAddress?.email}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-3 flex flex-col gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleReturnStatus(order._id, 'Approved')}
                          className="py-3 px-4 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Check className="w-4 h-4" /> Approve {order.returnRequest.type}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReturnStatus(order._id, 'Rejected')}
                          className="py-3 px-4 rounded-full border border-rose-300 text-rose-500 hover:bg-rose-50 text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <X className="w-4 h-4" /> Reject {order.returnRequest.type}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* SCREEN 4: ADD NEW PRODUCT (DIRECT DEVICE PHOTO UPLOAD) */}
          {tab === 'add-product' && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-ivory-50 border border-gold-300 rounded-3xl p-6 sm:p-8 shadow-gold space-y-6 max-w-4xl"
            >
              <div>
                <h2 className="font-sans tracking-tight text-3xl font-bold text-espresso-900">
                  Add New Jewelry Piece
                </h2>
                <p className="text-xs text-espresso-600 mt-1">
                  Upload photos directly from your device to publish straight to the Divik Tales storefront.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    required
                    placeholder="e.g. Tulip Satin Bow Clip"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    SKU (Product Code) *
                  </label>
                  <input
                    required
                    placeholder="e.g. DT-HR-001"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>

                {/* Category + Add New Category */}
                <div className="space-y-2">
                  <label className="block text-xs text-espresso-700">
                    Category *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={form.category}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        const found = categories.find((c) => c.name === nextCat);
                        setForm({
                          ...form,
                          category: nextCat,
                          subcategory: found?.varieties?.[0] || '',
                        });
                      }}
                      className="flex-1 px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                    >
                      {categoryNames.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddCat((v) => !v)}
                      className="px-3.5 py-2 rounded-xl bg-ivory-200 hover:bg-gold-200 border border-gold-300 text-xs text-espresso-900 whitespace-nowrap"
                    >
                      + Category
                    </button>
                  </div>
                  {showAddCat && (
                    <div className="flex gap-2">
                      <input
                        placeholder="New Category Name..."
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-ivory-100 border border-gold-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        className="px-3.5 py-2 rounded-xl bg-espresso-900 text-ivory-100 text-xs"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {/* Variety (Subcategory) + Add New Variety */}
                <div className="space-y-2">
                  <label className="block text-xs text-espresso-700">
                    Variety
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={form.subcategory}
                      onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                      className="flex-1 px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                    >
                      {activeVarieties.length === 0 ? (
                        <option value="Everyday">Everyday</option>
                      ) : (
                        activeVarieties.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddVar((v) => !v)}
                      className="px-3.5 py-2 rounded-xl bg-ivory-200 hover:bg-gold-200 border border-gold-300 text-xs text-espresso-900 whitespace-nowrap"
                    >
                      + Variety
                    </button>
                  </div>
                  {showAddVar && (
                    <div className="flex gap-2">
                      <input
                        placeholder={`New variety in ${form.category}...`}
                        value={newVarietyName}
                        onChange={(e) => setNewVarietyName(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-ivory-100 border border-gold-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddVariety}
                        className="px-3.5 py-2 rounded-xl bg-espresso-900 text-ivory-100 text-xs"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    Badge
                  </label>
                  <input
                    placeholder="e.g. Bestseller, New Arrival"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    Selling Price (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    placeholder="e.g. 399"
                    value={form.retailPrice}
                    onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    MRP (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    placeholder="e.g. 799"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-espresso-700 mb-1.5">
                    Stock Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    placeholder="e.g. 100"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>

                {/* Description Preset or Own Custom */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs text-espresso-700">
                    Product Description Option *
                  </label>
                  <select
                    value={form.descriptionOption}
                    onChange={(e) => setForm({ ...form, descriptionOption: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-200 text-sm focus:outline-none focus:border-gold-500"
                  >
                    {DESCRIPTION_PRESETS.map((desc) => (
                      <option key={desc} value={desc}>
                        {desc}
                      </option>
                    ))}
                  </select>
                  {form.descriptionOption === 'Own (Write Custom Description)' && (
                    <textarea
                      required
                      rows={3}
                      placeholder="Write your own custom product description..."
                      value={form.customDescription}
                      onChange={(e) => setForm({ ...form, customDescription: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-ivory-100 border border-gold-300 text-sm focus:outline-none focus:border-gold-500"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-2">
                  Product Photos (Upload directly from device, up to 4 photos) *
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-32 h-32 rounded-2xl border-2 border-dashed border-gold-400 hover:border-gold-600 bg-ivory-100 flex flex-col items-center justify-center cursor-pointer text-center p-2 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                    <Upload className="w-6 h-6 text-gold-600 mb-1" />
                    <span className="text-[11px] font-semibold text-espresso-800">
                      Upload Photo
                    </span>
                  </label>

                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative w-32 h-32 rounded-2xl overflow-hidden border border-gold-300 shadow-sm">
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFormPhoto(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-espresso-900/80 text-white flex items-center justify-center hover:bg-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-2">
                  Product Videos (Optional — Upload directly from device, up to 2 videos, max 12 MB each)
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-32 h-32 rounded-2xl border-2 border-dashed border-gold-400 hover:border-gold-600 bg-ivory-100 flex flex-col items-center justify-center cursor-pointer text-center p-2 transition-colors">
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={handleVideoSelect}
                      className="hidden"
                    />
                    <Upload className="w-6 h-6 text-gold-600 mb-1" />
                    <span className="text-[11px] font-semibold text-espresso-800">
                      Upload Video
                    </span>
                  </label>

                  {form.videos.map((vid, idx) => (
                    <div key={idx} className="relative w-40 h-32 rounded-2xl overflow-hidden border border-gold-300 shadow-sm bg-espresso-900">
                      <video src={vid} controls playsInline className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFormVideo(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-espresso-900/80 text-white flex items-center justify-center hover:bg-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="px-8 py-3.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-gold transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                {creating ? 'Saving to MongoDB...' : 'Publish Product'}
              </button>
            </form>
          )}

          {/* SCREEN 5: CATALOG & PRICING */}
          {tab === 'catalog' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search catalog by name, SKU, category..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-ivory-50 border border-gold-300 text-xs focus:outline-none focus:border-gold-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setTab('add-product')}
                  className="px-5 py-2.5 rounded-full bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" /> Add Product
                </button>
              </div>

              <div className="bg-ivory-50 border border-gold-200 rounded-3xl overflow-x-auto shadow-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-ivory-200 text-xs uppercase text-espresso-700">
                    <tr>
                      <th className="p-4">Photo</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price (₹)</th>
                      <th className="p-4">MRP (₹)</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-200/70">
                    {filteredProducts.map((p) => {
                      const edit = editingPrices[p._id] || {};
                      return (
                        <tr key={p._id} className="hover:bg-ivory-100/60">
                          <td className="p-3">
                            <SmartImage
                              src={p.images?.[0]}
                              alt={p.name}
                              className="w-12 h-12 rounded-xl object-cover border border-gold-200"
                            />
                          </td>
                          <td className="p-4 font-semibold text-espresso-900">
                            <input
                              value={edit.name ?? p.name}
                              onChange={(e) =>
                                setEditingPrices({
                                  ...editingPrices,
                                  [p._id]: { ...edit, name: e.target.value },
                                })
                              }
                              className="w-full min-w-[180px] px-2.5 py-1 rounded-lg border border-transparent hover:border-gold-300 focus:border-gold-500 bg-transparent focus:bg-ivory-100 text-sm font-semibold"
                            />
                          </td>
                          <td className="p-4 text-xs text-espresso-700">{p.category}</td>
                          <td className="p-4">
                            <input
                              type="number"
                              value={edit.retailPrice ?? p.retailPrice}
                              onChange={(e) =>
                                setEditingPrices({
                                  ...editingPrices,
                                  [p._id]: { ...edit, retailPrice: e.target.value },
                                })
                              }
                              className="w-20 px-2.5 py-1 rounded-lg border border-gold-300 bg-ivory-100 text-xs font-bold"
                            />
                          </td>
                          <td className="p-4">
                            <input
                              type="number"
                              value={edit.mrp ?? p.mrp}
                              onChange={(e) =>
                                setEditingPrices({
                                  ...editingPrices,
                                  [p._id]: { ...edit, mrp: e.target.value },
                                })
                              }
                              className="w-20 px-2.5 py-1 rounded-lg border border-gold-300 bg-ivory-100 text-xs"
                            />
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                value={edit.stock ?? p.stock}
                                onChange={(e) =>
                                  setEditingPrices({
                                    ...editingPrices,
                                    [p._id]: { ...edit, stock: e.target.value },
                                  })
                                }
                                className="w-16 px-2.5 py-1 rounded-lg border border-gold-300 bg-ivory-100 text-xs"
                              />
                              {(p.stock ?? 0) <= 5 ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-600 whitespace-nowrap">
                                  Out of Stock
                                </span>
                              ) : (p.stock ?? 0) <= 10 ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 whitespace-nowrap">
                                  Low ({p.stock})
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 whitespace-nowrap">
                                  In Stock
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStock(p)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                                (p.stock ?? 0) <= 5
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                              }`}
                            >
                              {(p.stock ?? 0) <= 5 ? 'Restock' : 'Out of Stock'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSavePrice(p)}
                              className="px-3 py-1.5 rounded-full bg-gold-100 hover:bg-gold-500 hover:text-white text-gold-800 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                            >
                              <Save className="w-3.5 h-3.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id)}
                              className="text-rose-500 hover:text-rose-700 p-1.5"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SCREEN 6: CUSTOMERS */}
          {tab === 'customers' && (
            <div className="bg-ivory-50 border border-gold-200 rounded-3xl overflow-x-auto shadow-card">
              {customers.length === 0 ? (
                <p className="text-sm text-espresso-600 p-10 text-center">
                  No registered customers yet.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-ivory-200 text-xs uppercase text-espresso-700">
                    <tr>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Last Order #</th>
                      <th className="p-4">Saved Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-200/70">
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td className="p-4 font-semibold text-espresso-900">{c.name}</td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              c.type === 'Guest Checkout'
                                ? 'bg-ivory-200 text-espresso-800'
                                : 'bg-gold-100 text-gold-800'
                            }`}
                          >
                            {c.type || 'Registered'}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-espresso-700">{c.email}</td>
                        <td className="p-4 text-xs">{c.phone || '—'}</td>
                        <td className="p-4 text-xs font-semibold text-gold-700">
                          {c.lastOrderNumber || '—'}
                        </td>
                        <td className="p-4 text-xs text-espresso-700">
                          {c.address?.street
                            ? `${c.address.street}, ${c.address.city}, ${c.address.state} - ${c.address.pincode}`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* SCREEN 7: REVIEWS */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-espresso-600 bg-ivory-50 p-10 rounded-3xl border border-gold-200 text-center">
                  No customer reviews submitted yet.
                </p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r._id}
                    className="bg-ivory-50 border border-gold-200 rounded-2xl p-5 flex items-center justify-between gap-4 shadow-card"
                  >
                    <div>
                      <p className="font-sans tracking-tight text-lg font-bold text-espresso-900">
                        {r.customerName}{' '}
                        <span className="text-xs font-sans text-gold-700 ml-2">
                          ★ {r.rating}/5 on {r.productName}
                        </span>
                      </p>
                      <p className="text-sm text-espresso-700 mt-1">“{r.comment}”</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r._id)}
                      className="text-rose-500 hover:text-rose-700 p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>

      {/* Zoom Photo Modal */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-espresso-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
        >
          <img
            src={zoomPhoto}
            alt="Zoomed defect photo"
            className="max-w-full max-h-[85vh] rounded-3xl border-2 border-gold-400 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
