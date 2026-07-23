import { clearSessionCookie } from '../_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
}
