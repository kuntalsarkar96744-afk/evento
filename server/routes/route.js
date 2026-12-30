const express = require('express');
const router = express.Router();

const { requireAuth, optionalAuth } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/security');
const { signup, login, getCurrentUser } = require('../controller/authController');
const {
  getProfile,
  updateProfile,
  updatePassword,
  updateRequirements,
} = require('../controller/profileController');
const { listBookings, createBooking, updateBooking } = require('../controller/bookingController');
const {
  submitContact,
  createChatTicket,
  listMyTickets,
  chatbotQuery,
} = require('../controller/supportController');

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});

const supportLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Too many requests. Please wait a moment before sending another inquiry.',
});

// Authentication
router.post('/api/auth/signup', authLimiter, signup);
router.post('/api/auth/login', authLimiter, login);
router.get('/api/auth/me', requireAuth, getCurrentUser);

// Backward-compatible POST aliases (credentials in JSON body only)
router.post('/register', authLimiter, signup);
router.post('/login', authLimiter, login);

// Profile & User Requirements
router.get('/api/profile', requireAuth, getProfile);
router.put('/api/profile', requireAuth, updateProfile);
router.put('/api/profile/password', requireAuth, updatePassword);
router.put('/api/profile/requirements', requireAuth, updateRequirements);

// Bookings
router.get('/api/bookings', requireAuth, listBookings);
router.post('/api/bookings', requireAuth, createBooking);
router.patch('/api/bookings/:id', requireAuth, updateBooking);

// Contact, Support Tickets & Booking Chatbot
router.post('/api/contact', supportLimiter, optionalAuth, submitContact);
router.post('/api/support/tickets', supportLimiter, optionalAuth, createChatTicket);
router.get('/api/support/tickets', requireAuth, listMyTickets);
router.post('/api/chatbot/query', optionalAuth, chatbotQuery);

module.exports = router;
