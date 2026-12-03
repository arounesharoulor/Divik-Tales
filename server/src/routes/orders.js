import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { optionalAuth, protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_PAYMENT_METHODS = ['UPI', 'NETBANKING'];
const ALLOWED_RETURN_REASONS = ['Defective Product', 'Misplaced / Wrong Item'];

// POST /api/orders
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod = 'UPI' } = req.body;
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        message: 'Only online transactions (UPI or NetBanking) are accepted. COD and Card are not available.',
      });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street) {
      return res.status(400).json({ message: 'Complete shipping address is required' });
    }

    const productIds = items.map((i) => i.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = productMap.get(String(item.productId));
      if (!product) {
        return res.status(404).json({ message: 'One or more products are no longer available' });
      }
      const qty = Math.max(1, Number(item.quantity) || 1);
      if ((product.stock ?? 0) <= 5 || (product.stock ?? 0) < qty) {
        return res.status(400).json({
          message:
            (product.stock ?? 0) <= 5
              ? `${product.name} is currently Out of Stock.`
              : `Only ${product.stock} left for ${product.name}.`,
        });
      }
      const unitPrice = product.retailPrice;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        image: product.images[0] || '',
        quantity: qty,
        unitPrice,
        lineTotal,
      });
    }

    const shippingFee = subtotal >= 999 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;
    const orderNumber = `DT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : null,
      mode: 'retail',
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingFee,
      totalAmount,
    });

    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        phone: shippingAddress.phone,
        address: {
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
        },
      });
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order', error: err.message });
  }
});

// POST /api/orders/return-request
router.post('/return-request', async (req, res) => {
  try {
    const { orderNumber, email, type, reason, description, photoData } = req.body;

    if (!orderNumber || !email) {
      return res.status(400).json({ message: 'Order Number and Email are required' });
    }
    if (!['Return', 'Exchange'].includes(type)) {
      return res.status(400).json({ message: 'Request type must be Return or Exchange' });
    }
    if (!ALLOWED_RETURN_REASONS.includes(reason)) {
      return res.status(400).json({
        message: 'Returns and exchanges are only accepted for Defective Product or Misplaced / Wrong Item.',
      });
    }
    if (!photoData || typeof photoData !== 'string' || !photoData.startsWith('data:image/')) {
      return res.status(400).json({
        message: 'A clear photo of the defective or wrong product must be uploaded.',
      });
    }
    if (!description || description.trim().length < 10) {
      return res.status(400).json({
        message: 'Please describe the defect or misplaced item clearly (at least 10 characters).',
      });
    }

    const order = await Order.findOne({
      orderNumber: orderNumber.trim(),
      'shippingAddress.email': email.trim().toLowerCase(),
    });

    if (!order) {
      return res.status(404).json({
        message: 'No matching order found for that Order Number and Email.',
      });
    }

    if (order.returnRequest) {
      return res.status(409).json({
        message: `A ${order.returnRequest.type} request is already ${order.returnRequest.status} for this order.`,
      });
    }

    order.returnRequest = {
      type,
      reason,
      description: description.trim(),
      photoData,
      status: 'Pending Review',
      requestedAt: new Date(),
    };

    await order.save();
    res.status(201).json({
      message: `${type} request submitted! Our quality team will review your uploaded photo within 24 hours.`,
      order,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit return/exchange request', error: err.message });
  }
});

// GET /api/orders/mine
router.get('/mine', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

// POST /api/orders/:id/cancel (customer)
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason || reason.trim().length < 3) {
      return res.status(400).json({ message: 'Please provide a cancellation reason.' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }
    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return res.status(400).json({ message: `Cannot cancel an order that is already ${order.status}.` });
    }

    order.status = 'Cancelled';
    order.cancelReason = reason.trim();
    await order.save();

    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
      )
    );

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel order', error: err.message });
  }
});

// GET /api/orders (admin)
router.get('/', protect, adminOnly, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch all orders', error: err.message });
  }
});

// PATCH /api/orders/:id/status (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    const wasCancelled = existing.status === 'Cancelled';
    const isNowCancelled = status === 'Cancelled';

    existing.status = status;
    await existing.save();

    // Restore stock automatically if an active order is cancelled
    if (!wasCancelled && isNowCancelled) {
      await Promise.all(
        existing.items.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
        )
      );
    }

    res.json(existing);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update order status', error: err.message });
  }
});

// PATCH /api/orders/:id/return-status (admin)
router.patch('/:id/return-status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order || !order.returnRequest) {
      return res.status(404).json({ message: 'Return request not found' });
    }
    order.returnRequest.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update return status', error: err.message });
  }
});

export default router;
