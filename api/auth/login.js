import bcrypt from 'bcryptjs';
import { prisma } from '../_lib/db.js';
import { signOfficerToken, setSessionCookie, getClientIp } from '../_lib/auth.js';
import { enforceRateLimit, loginRatelimit } from '../_lib/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const ip = getClientIp(req);
  if (await enforceRateLimit(res, loginRatelimit, ip)) return;

  const { officerId, password } = req.body ?? {};
  if (!officerId || !password) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'Select an officer and enter a password.' });
    return;
  }

  const officer = await prisma.officer.findUnique({ where: { id: officerId } });
  const valid = officer && officer.active && (await bcrypt.compare(password, officer.passwordHash));
  if (!valid) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Incorrect password. Please try again.' });
    return;
  }

  setSessionCookie(res, signOfficerToken(officer));
  res.status(200).json({ id: officer.id, name: officer.name, role: officer.role, avatar: officer.avatar });
}
