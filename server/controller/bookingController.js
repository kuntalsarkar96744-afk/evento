const crypto = require('crypto');
const Booking = require('../modules/booking');

function generateBookingCode() {
  return `EVT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function listBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ bookings });
  } catch (err) {
    return next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const body = req.body || {};
    const eventId = Number(body.eventId);
    const eventTitle = String(body.eventTitle || '').trim();
    const eventDate = String(body.eventDate || '').trim();
    const eventLocation = String(body.eventLocation || 'Kolkata, India').trim();
    const guests = Math.min(500, Math.max(1, Number(body.guests) || 1));
    const allowedTiers = ['Standard', 'VIP', 'Group'];
    const ticketTier = allowedTiers.includes(body.ticketTier) ? body.ticketTier : 'Standard';
    const notes = String(body.notes || '').trim().slice(0, 500);

    if (!eventId || !eventTitle || !eventDate) {
      return res.status(400).json({ error: 'Event ID, title, and date are required to book.' });
    }

    const booking = await Booking.create({
      user: req.user._id,
      bookingCode: generateBookingCode(),
      eventId,
      eventTitle,
      eventDate,
      eventLocation,
      guests,
      ticketTier,
      notes,
      status: 'confirmed',
    });

    return res.status(201).json({
      message: 'Booking confirmed!',
      booking,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateBooking(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const booking = await Booking.findOne({ _id: id, user: req.user._id });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    if (body.status && ['confirmed', 'reschedule_requested', 'cancelled'].includes(body.status)) {
      booking.status = body.status;
    }
    if (body.rescheduleDate !== undefined) {
      booking.rescheduleDate = String(body.rescheduleDate).trim().slice(0, 60);
    }
    if (body.guests !== undefined) {
      booking.guests = Math.min(500, Math.max(1, Number(body.guests) || booking.guests));
    }
    if (body.notes !== undefined) {
      booking.notes = String(body.notes).trim().slice(0, 500);
    }

    await booking.save();
    return res.status(200).json({
      message: 'Booking updated successfully.',
      booking,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listBookings,
  createBooking,
  updateBooking,
};
