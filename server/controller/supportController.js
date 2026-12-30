const crypto = require('crypto');
const Inquiry = require('../modules/inquiry');
const Booking = require('../modules/booking');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateTicketCode() {
  return `SUP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function submitContact(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const message = String(body.message || '').trim();
    const subject = String(body.subject || 'Contact Page Inquiry').trim();

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (message.length < 5) {
      return res.status(400).json({ error: 'Message should be at least 5 characters.' });
    }

    const inquiry = await Inquiry.create({
      user: req.user ? req.user._id : null,
      ticketCode: generateTicketCode(),
      name,
      email,
      category: 'general',
      subject,
      message,
    });

    return res.status(201).json({
      message: 'Thank you! Your message has been received by the Evento team.',
      ticketCode: inquiry.ticketCode,
    });
  } catch (err) {
    return next(err);
  }
}

async function createChatTicket(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || req.user?.fullName || req.user?.username || '').trim();
    const email = String(body.email || req.user?.email || '').trim().toLowerCase();
    const allowedCategories = ['general', 'booking_issue', 'reschedule', 'refund', 'requirements'];
    const category = allowedCategories.includes(body.category) ? body.category : 'booking_issue';
    const bookingCode = String(body.bookingCode || '').trim().toUpperCase().slice(0, 30);
    const subject = String(body.subject || 'Booking Support Request').trim().slice(0, 160);
    const message = String(body.message || '').trim();

    if (!name || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'Name and a valid email are required to log a support ticket.' });
    }
    if (message.length < 5) {
      return res.status(400).json({ error: 'Please describe your booking issue in at least 5 characters.' });
    }

    const ticket = await Inquiry.create({
      user: req.user ? req.user._id : null,
      ticketCode: generateTicketCode(),
      name,
      email,
      category,
      bookingCode,
      subject,
      message,
    });

    return res.status(201).json({
      message: `Support ticket ${ticket.ticketCode} created. Our team will respond shortly.`,
      ticket,
    });
  } catch (err) {
    return next(err);
  }
}

async function listMyTickets(req, res, next) {
  try {
    const tickets = await Inquiry.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    return res.status(200).json({ tickets });
  } catch (err) {
    return next(err);
  }
}

async function chatbotQuery(req, res, next) {
  try {
    const rawMsg = String(req.body?.message || '').trim();
    if (!rawMsg) {
      return res.status(400).json({ error: 'Please enter a message.' });
    }

    const msg = rawMsg.toLowerCase();
    let userBookings = [];
    if (req.user) {
      userBookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5);
    }

    // Check if user mentioned a booking code
    const codeMatch = rawMsg.toUpperCase().match(/EVT-[A-F0-9]{4,8}/);
    if (codeMatch && req.user) {
      const target = userBookings.find((b) => b.bookingCode === codeMatch[0]);
      if (target) {
        return res.status(200).json({
          reply: `I found your booking **${target.bookingCode}** for **${target.eventTitle}** (${target.eventDate}) — Guests: ${target.guests}, Tier: ${target.ticketTier}, Status: **${target.status.replace('_', ' ')}**. You can request a reschedule or cancel anytime from Profile → My Bookings, or click "Raise Support Ticket" below if you have an issue.`,
          suggestions: ['Reschedule this booking', 'Cancel or refund policy', 'Raise Support Ticket'],
          bookings: userBookings,
        });
      }
    }

    if (msg.includes('status') || msg.includes('my booking') || msg.includes('check booking') || msg.includes('ticket')) {
      if (!req.user) {
        return res.status(200).json({
          reply: 'To view your live bookings and booking codes, please **log in** first. Once logged in, visit **Profile → My Bookings** or ask me again with your `EVT-XXXXXX` code!',
          suggestions: ['Go to Login', 'Reschedule policy', 'Contact support'],
        });
      }
      if (userBookings.length === 0) {
        return res.status(200).json({
          reply: `Hi ${req.user.fullName || req.user.username}! You don't have any active bookings yet. Head over to the **Events** page to reserve seats for any upcoming event.`,
          suggestions: ['Browse Events', 'Update my requirements', 'Pricing & VIP tiers'],
          bookings: [],
        });
      }
      const summary = userBookings
        .slice(0, 3)
        .map((b) => `• ${b.bookingCode}: ${b.eventTitle} (${b.status.replace('_', ' ')}, ${b.guests} guest${b.guests > 1 ? 's' : ''})`)
        .join('\n');
      return res.status(200).json({
        reply: `Here are your latest bookings:\n${summary}\n\nNeed to reschedule, modify guests, or report an issue with any of these?`,
        suggestions: ['Reschedule a booking', 'Cancel / refund help', 'Raise Support Ticket'],
        bookings: userBookings,
      });
    }

    if (msg.includes('reschedule') || msg.includes('change date') || msg.includes('postpone')) {
      return res.status(200).json({
        reply: 'You can reschedule directly in **Profile → My Bookings** by clicking **Request Reschedule** on your booking card and choosing a new preferred date. Reschedule requests made at least 48 hours before the event carry zero fee!',
        suggestions: ['Check my booking status', 'Raise Support Ticket', 'Cancel / refund policy'],
      });
    }

    if (msg.includes('cancel') || msg.includes('refund') || msg.includes('payment') || msg.includes('double') || msg.includes('failed')) {
      return res.status(200).json({
        reply: 'For cancellations & payment issues:\n• Full refunds are eligible up to 72 hours before the event start.\n• For failed or duplicate charges, please open a **Booking Issue Ticket** with your `EVT-` booking code and our billing desk resolves it within 24 hours.',
        suggestions: ['Raise Support Ticket', 'Check my booking status', 'Contact team directly'],
      });
    }

    if (msg.includes('requirement') || msg.includes('profile') || msg.includes('catering') || msg.includes('budget') || msg.includes('custom')) {
      return res.status(200).json({
        reply: 'You can save or update your event preferences (event types, guest count, budget, city, catering & accessibility notes) in **Profile → Event Requirements**. Our team uses those details to tailor event recommendations for you!',
        suggestions: ['Open Profile Requirements', 'Browse Events', 'Raise Support Ticket'],
      });
    }

    if (msg.includes('event') || msg.includes('book') || msg.includes('price') || msg.includes('vip')) {
      return res.status(200).json({
        reply: 'Browse all upcoming events on the **Events** page — click any event card to view full details, choose a **Standard**, **VIP**, or **Group** pass, and confirm your booking instantly.',
        suggestions: ['Check my booking status', 'Update my requirements', 'Reschedule a booking'],
      });
    }

    if (msg.includes('contact') || msg.includes('phone') || msg.includes('email') || msg.includes('human') || msg.includes('agent')) {
      return res.status(200).json({
        reply: 'You can reach our event desk directly via the **Contact Us** page, call `+91 9674427575`, or submit a **Support Ticket** right here in this chat for priority follow-up.',
        suggestions: ['Raise Support Ticket', 'Check my booking status', 'Cancel / refund help'],
      });
    }

    return res.status(200).json({
      reply: 'I am the **Evento Booking Assistant**. I can help you check booking statuses, reschedule dates, resolve payment/refund issues, update your event requirements, or file a booking support ticket. What would you like help with?',
      suggestions: ['Check my booking status', 'Reschedule a booking', 'Payment / refund issue', 'Raise Support Ticket'],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitContact,
  createChatTicket,
  listMyTickets,
  chatbotQuery,
};
