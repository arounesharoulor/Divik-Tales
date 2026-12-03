import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'divik_tales_everyday_elegance_secret_2026';

function signToken(id) {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '14d' });
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    altPhone: user.altPhone || '',
  };
}

router.get('/admin-exists', async (_req, res) => {
  try {
    const exists = await User.exists({ role: 'admin' });
    res.json({ adminExists: Boolean(exists) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to check admin status', error: err.message });
  }
});

router.post('/setup-admin', async (req, res) => {
  try {
    const existingAdmin = await User.exists({ role: 'admin' });
    if (existingAdmin) {
      return res.status(403).json({ message: 'Admin account already exists.' });
    }
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const admin = await User.create({
      name,
      email,
      phone: phone || '',
      password,
      role: 'admin',
    });
    res.status(201).json({
      token: signToken(admin._id),
      user: sanitizeUser(admin),
    });
  } catch (err) {
    res.status(400).json({ message: 'Admin setup failed', error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, altPhone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
      phone: phone || '',
      altPhone: altPhone || '',
    });

    res.status(201).json({
      token: signToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(400).json({ message: 'Registration failed', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: signToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

router.get('/customers', protect, adminOnly, async (_req, res) => {
  try {
    const [registeredUsers, orders] = await Promise.all([
      User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 }).limit(200),
      Order.find().sort({ createdAt: -1 }).limit(200),
    ]);

    const customerMap = new Map();

    for (const u of registeredUsers) {
      const key = u.email.toLowerCase();
      customerMap.set(key, {
        _id: String(u._id),
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        altPhone: u.altPhone || '',
        address: u.address || {},
        type: 'Registered',
        lastOrderNumber: '',
      });
    }

    for (const o of orders) {
      const email = o.shippingAddress?.email?.toLowerCase();
      if (!email) continue;
      if (!customerMap.has(email)) {
        customerMap.set(email, {
          _id: `guest-${o._id}`,
          name: o.shippingAddress.fullName,
          email: o.shippingAddress.email,
          phone: o.shippingAddress.phone,
          altPhone: '',
          address: {
            street: o.shippingAddress.street,
            city: o.shippingAddress.city,
            state: o.shippingAddress.state,
            pincode: o.shippingAddress.pincode,
          },
          type: 'Guest Checkout',
          lastOrderNumber: o.orderNumber,
        });
      } else {
        const existing = customerMap.get(email);
        if (!existing.lastOrderNumber) existing.lastOrderNumber = o.orderNumber;
      }
    }

    res.json(Array.from(customerMap.values()));
  } catch (err) {
    res.status(500).json({ message: 'Failed to load customers', error: err.message });
  }
});

export default router;
