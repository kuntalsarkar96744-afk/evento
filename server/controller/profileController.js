const User = require('../modules/model');
const Booking = require('../modules/booking');
const Inquiry = require('../modules/inquiry');
const { hashPassword, verifyPassword } = require('../utils/crypto');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getProfile(req, res, next) {
  try {
    const [totalBookings, activeBookings, openTickets] = await Promise.all([
      Booking.countDocuments({ user: req.user._id }),
      Booking.countDocuments({ user: req.user._id, status: { $ne: 'cancelled' } }),
      Inquiry.countDocuments({ user: req.user._id, status: { $ne: 'resolved' } }),
    ]);

    return res.status(200).json({
      user: req.user.toPublicProfile(),
      stats: { totalBookings, activeBookings, openTickets },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const body = req.body || {};
    const updates = {};

    if (body.fullName !== undefined) {
      const fullName = String(body.fullName).trim();
      if (fullName.length < 2 || fullName.length > 100) {
        return res.status(400).json({ error: 'Full name must be between 2 and 100 characters.' });
      }
      updates.fullName = fullName;
    }

    if (body.username !== undefined) {
      const username = String(body.username)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_.-]/g, '');
      if (username.length < 3) {
        return res.status(400).json({ error: 'Username must be at least 3 valid characters.' });
      }
      const taken = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (taken) {
        return res.status(409).json({ error: 'That username is already in use.' });
      }
      updates.username = username;
    }

    if (body.email !== undefined) {
      const email = String(body.email).trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (taken) {
        return res.status(409).json({ error: 'That email address is already registered.' });
      }
      updates.email = email;
    }

    if (body.phone !== undefined) {
      updates.number = String(body.phone).trim().slice(0, 30);
    }
    if (body.location !== undefined) {
      updates.location = String(body.location).trim().slice(0, 120);
    }
    if (body.organization !== undefined) {
      updates.organization = String(body.organization).trim().slice(0, 120);
    }
    if (body.bio !== undefined) {
      updates.bio = String(body.bio).trim().slice(0, 500);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: 'Profile details updated successfully.',
      user: updatedUser.toPublicProfile(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Email or username is already taken.' });
    }
    return next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const body = req.body || {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const confirmNewPassword = typeof body.confirmNewPassword === 'string' ? body.confirmNewPassword : '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (confirmNewPassword && newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'New password and confirmation do not match.' });
    }

    const userWithPass = await User.findById(req.user._id).select('+password');
    const { valid } = await verifyPassword(currentPassword, userWithPass.password);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    userWithPass.password = await hashPassword(newPassword);
    await userWithPass.save();

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

async function updateRequirements(req, res, next) {
  try {
    const body = req.body || {};
    const eventTypes = Array.isArray(body.eventTypes)
      ? body.eventTypes.map((t) => String(t).trim()).filter(Boolean).slice(0, 12)
      : [];

    const requirements = {
      eventTypes,
      guestCount: String(body.guestCount || '').trim().slice(0, 60),
      budgetRange: String(body.budgetRange || '').trim().slice(0, 60),
      preferredCity: String(body.preferredCity || '').trim().slice(0, 80),
      venuePreference: String(body.venuePreference || '').trim().slice(0, 60),
      preferredDate: String(body.preferredDate || '').trim().slice(0, 40),
      cateringNeeds: String(body.cateringNeeds || '').trim().slice(0, 160),
      specialNotes: String(body.specialNotes || '').trim().slice(0, 1000),
      newsletterOptIn: body.newsletterOptIn !== undefined ? Boolean(body.newsletterOptIn) : true,
      updatedAt: new Date(),
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { requirements } },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: 'Your event & information requirements have been saved.',
      user: updatedUser.toPublicProfile(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  updatePassword,
  updateRequirements,
};
