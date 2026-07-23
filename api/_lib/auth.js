import jwt from 'jsonwebtoken';
import { parseCookie, stringifySetCookie } from 'cookie';

const COOKIE_NAME = 'officer_session';
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hour shift

function secret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  return process.env.JWT_SECRET;
}

export function signOfficerToken(officer) {
  return jwt.sign(
    { sub: officer.id, name: officer.name, role: officer.role, avatar: officer.avatar },
    secret(),
    { expiresIn: MAX_AGE_SECONDS }
  );
}

export function verifyOfficerToken(token) {
  try {
    return jwt.verify(token, secret());
  } catch {
    return null;
  }
}

export function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', stringifySetCookie({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  }));
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', stringifySetCookie({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  }));
}

export function getOfficerFromRequest(req) {
  const header = req.headers.cookie;
  if (!header) return null;
  const parsed = parseCookie(header);
  const token = parsed[COOKIE_NAME];
  if (!token) return null;
  return verifyOfficerToken(token);
}

/** Wrap a handler so it 401s if there's no valid officer session. Passes the officer payload as req.officer. */
export function requireOfficer(handler) {
  return async (req, res) => {
    const officer = getOfficerFromRequest(req);
    if (!officer) {
      res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Sign in required.' });
      return;
    }
    req.officer = officer;
    return handler(req, res);
  };
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}
