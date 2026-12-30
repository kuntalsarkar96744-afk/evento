const User = require('../modules/model');
const { hashPassword, verifyPassword, signToken } = require('../utils/crypto');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, '');
}

async function signup(req, res, next) {
  try {
    const body = req.body || {};
    const fullName = String(body.fullName || body.name || body.username || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const rawUsername = body.username ? sanitizeUsername(body.username) : sanitizeUsername(email.split('@')[0] || fullName);
    const phone = String(body.phone || body.number || '').trim();
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : body.c_pass;

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!rawUsername || rawUsername.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters (letters, numbers, _, ., -).' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: 'Password and confirm password do not match.' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const existingUsername = await User.findOne({ username: rawUsername });
    if (existingUsername) {
      return res.status(409).json({ error: 'That username is already taken. Please choose another.' });
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      fullName,
      username: rawUsername,
      email,
      number: phone,
      password: hashedPassword,
    });

    const token = signToken({ sub: String(user._id), email: user.email });
    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toPublicProfile(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Email or username is already registered.' });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const body = req.body || {};
    const identifierRaw = String(body.identifier || body.email || body.username || '').trim().toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifierRaw || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifierRaw }, { username: identifierRaw }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your email/username and password.' });
    }

    const { valid, needsRehash } = await verifyPassword(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your email/username and password.' });
    }

    if (needsRehash) {
      user.password = await hashPassword(password);
      await user.save();
    }

    const token = signToken({ sub: String(user._id), email: user.email || user.username });
    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: user.toPublicProfile(),
    });
  } catch (err) {
    return next(err);
  }
}

async function getCurrentUser(req, res) {
  return res.status(200).json({ user: req.user.toPublicProfile() });
}

module.exports = {
  signup,
  login,
  getCurrentUser,
};
