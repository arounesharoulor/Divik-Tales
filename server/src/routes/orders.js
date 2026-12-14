import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { optionalAuth, protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_PAYMENT_METHODS = ['UPI', 'NETBANKING'];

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
    const orderNumber = `DT-${Math.floor(1000 + Math.random() * 9000)}`;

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

// POST /api/orders/return-request (requires logged-in customer)
router.post('/return-request', protect, async (req, res) => {
  try {
    const { orderNumber, email, type, reason, description, photoData } = req.body;

    if (!orderNumber) {
      return res.status(400).json({ message: 'Order ID is required' });
    }
    if (!['Return', 'Replace', 'Exchange'].includes(type)) {
      return res.status(400).json({ message: 'Request type must be Return or Replace' });
    }
    if (!reason || reason.trim().length < 3) {
      return res.status(400).json({
        message: 'Please select a valid defect/misplaced reason or write a custom reason.',
      });
    }
    if (!photoData || typeof photoData !== 'string' || !photoData.startsWith('data:image/')) {
      return res.status(400).json({
        message: 'A clear photo of the defective or misplaced product must be uploaded.',
      });
    }
    if (!description || description.trim().length < 10) {
      return res.status(400).json({
        message: 'Please describe the defect or misplaced item clearly (at least 10 characters).',
      });
    }

    const cleanId = orderNumber.trim();
    const lookupEmail = (email || req.user.email).trim().toLowerCase();

    const order = await Order.findOne({
      $or: [
        { orderNumber: cleanId },
        { orderNumber: { $regex: `${cleanId.replace(/^DT-/i, '')}$`, $options: 'i' } },
      ],
      $and: [
        {
          $or: [{ user: req.user._id }, { 'shippingAddress.email': lookupEmail }],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        message: 'No matching order found in your account for that Order ID.',
      });
    }

    if (order.returnRequest) {
      return res.status(409).json({
        message: `A ${order.returnRequest.type} request is already ${order.returnRequest.status} for this order.`,
      });
    }

    order.returnRequest = {
      type,
      reason: reason.trim(),
      description: description.trim(),
      photoData,
      status: 'Pending Review',
      requestedAt: new Date(),
    };

    await order.save();
    res.status(201).json({
      message: `${type} request submitted and saved to your Order History!`,
      order,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit return/replace request', error: err.message });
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
