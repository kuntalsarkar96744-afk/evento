const crypto = require('crypto');
const { JWT_SECRET, JWT_EXPIRES_IN_SECONDS } = require('../config/env');

const SCRYPT_KEYLEN = 64;

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

/**
 * Hashes a plaintext password using per-user salt and scrypt.
 * Format: scrypt$<saltHex>$<derivedHex>
 */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(String(password), salt);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Verifies a password against a stored scrypt hash (or legacy plaintext for seamless migration).
 */
async function verifyPassword(password, storedPassword) {
  if (!storedPassword || typeof password !== 'string') {
    return { valid: false, needsRehash: false };
  }

  if (storedPassword.startsWith('scrypt$')) {
    const parts = storedPassword.split('$');
    if (parts.length !== 3) return { valid: false, needsRehash: false };
    const [, salt, hashHex] = parts;
    const expectedBuffer = Buffer.from(hashHex, 'hex');
    const actualBuffer = await scryptAsync(password, salt);
    if (expectedBuffer.length !== actualBuffer.length) {
      return { valid: false, needsRehash: false };
    }
    return {
      valid: crypto.timingSafeEqual(expectedBuffer, actualBuffer),
      needsRehash: false,
    };
  }

  // Legacy plaintext compatibility: verify safely and signal caller to upgrade hash
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(String(storedPassword), 'utf8');
  if (a.length !== b.length) {
    return { valid: false, needsRehash: false };
  }
  const valid = crypto.timingSafeEqual(a, b);
  return { valid, needsRehash: valid };
}

function base64UrlEncode(input) {
  const raw = Buffer.isBuffer(input) ? input : Buffer.from(JSON.stringify(input), 'utf8');
  return raw.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

function signToken(payload, expiresInSeconds = JWT_EXPIRES_IN_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode({ alg: 'HS256', typ: 'JWT' });
  const body = base64UrlEncode({
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  });
  const unsigned = `${header}.${body}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(unsigned).digest()
  );
  return `${unsigned}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const unsigned = `${header}.${body}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(unsigned).digest()
  );

  const actualBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(body));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
};
