import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const SECRET_FILE = path.join(process.cwd(), 'data', '.session_secret');

let cachedSecret = null;

function getSessionSecret() {
  if (cachedSecret) return cachedSecret;
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    cachedSecret = process.env.SESSION_SECRET;
    return cachedSecret;
  }
  try {
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf-8').trim();
      if (existing.length >= 32) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
    fs.mkdirSync(path.dirname(SECRET_FILE), { recursive: true });
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
    cachedSecret = generated;
    return cachedSecret;
  } catch {
    // Fallback for read-only serverless filesystem when SESSION_SECRET isn't configured yet
    console.warn('⚠️ Set SESSION_SECRET environment variable on Vercel for persistent logins!');
    cachedSecret = crypto.createHash('sha256').update(process.env.TURSO_DATABASE_URL || 'ghristu-local-dev-secret').digest('hex');
    return cachedSecret;
  }
}

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Password hashing via built-in Node crypto scrypt
export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function isHashedPassword(value) {
  return typeof value === 'string' && value.startsWith('scrypt$');
}

export function verifyPassword(plainPassword, storedValue) {
  if (!plainPassword || !storedValue) return false;
  if (isHashedPassword(storedValue)) {
    const parts = storedValue.split('$');
    if (parts.length !== 3) return false;
    const [, salt, hashHex] = parts;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(String(plainPassword), salt, expected.length);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }
  const a = Buffer.from(String(plainPassword));
  const b = Buffer.from(String(storedValue));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function base64UrlEncode(str) {
  return Buffer.from(str).toString('base64url');
}

function sign(data) {
  return crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
}

export function createSessionToken(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'GHR' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
    })
  );
  const sig = sign(`${header}.${body}`);
  return `${header}.${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = sign(`${header}.${body}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getAuthUser(request) {
  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return verifySessionToken(token);
}

export function isAdminRole(user) {
  return Boolean(user && (user.role === 'admin' || user.role === 'supreme_admin'));
}

// Simple per-instance login rate limiter
const loginAttempts = new Map();
export function checkRateLimit(request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('cf-connecting-ip') ||
    'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + 5 * 60 * 1000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 5 * 60 * 1000;
  }
  entry.count += 1;
  loginAttempts.set(ip, entry);
  return entry.count <= 20;
}
