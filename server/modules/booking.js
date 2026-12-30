const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    eventId: {
      type: Number,
      required: true,
    },
    eventTitle: {
      type: String,
      required: true,
      trim: true,
    },
    eventDate: {
      type: String,
      required: true,
      trim: true,
    },
    eventLocation: {
      type: String,
      default: 'Kolkata, India',
      trim: true,
    },
    guests: {
      type: Number,
      min: 1,
      max: 500,
      default: 1,
    },
    ticketTier: {
      type: String,
      enum: ['Standard', 'VIP', 'Group'],
      default: 'Standard',
    },
    status: {
      type: String,
      enum: ['confirmed', 'reschedule_requested', 'cancelled'],
      default: 'confirmed',
    },
    rescheduleDate: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
