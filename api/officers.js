import { prisma } from './_lib/db.js';

// Public: powers the officer picker on the admin login screen. No secrets returned.
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const officers = await prisma.officer.findMany({
    select: { id: true, name: true, role: true, avatar: true },
    orderBy: { id: 'asc' },
  });
  res.status(200).json(officers);
}
