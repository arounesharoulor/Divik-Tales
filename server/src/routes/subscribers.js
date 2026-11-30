import express from 'express';
import Subscriber from '../models/Subscriber.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    const existing = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.json({ message: 'You are already part of the Divik Tales inner circle!' });
    }
    await Subscriber.create({ email });
    res.status(201).json({ message: 'Welcome to Divik Tales! Enjoy 10% off your first retail order.' });
  } catch (err) {
    res.status(500).json({ message: 'Subscription failed', error: err.message });
  }
});

export default router;
