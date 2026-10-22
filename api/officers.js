import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from './_lib/db.js';
import { getOfficerFromRequest } from './_lib/auth.js';
import { isSupervisor } from './_lib/rbac.js';

const OFFICER_ROLES = [
  'Junior Admissions Officer',
  'Admissions Officer',
  'Senior Admissions Officer',
  'Admissions Supervisor',
];

const createSchema = z.object({
  name: z.string().trim().min(3).max(80),
  role: z.enum(OFFICER_ROLES),
  password: z.string().min(8).max(100),
});
const patchSchema = z.object({ id: z.string().min(1), active: z.boolean() });

function initials(name) {
  return name.split(/\s+/).filter((p) => /^[A-Za-z]/.test(p)).map((p) => p[0].toUpperCase()).join('').slice(0, 2) || 'OF';
}

/**
 * GET   public: active officers for the sign-in picker (no secrets).
 * GET   ?manage=1 (supervisor): every officer, with status and workload.
 * POST  (supervisor): add an officer account.
 * PATCH (supervisor): activate or deactivate an officer account.
 */
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query?.manage === '1') {
      const me = getOfficerFromRequest(req);
      if (!me || !isSupervisor(me)) return res.status(403).json({ error: 'FORBIDDEN' });
      const officers = await prisma.officer.findMany({
        select: { id: true, name: true, role: true, avatar: true, active: true, _count: { select: { applicants: true } } },
        orderBy: { id: 'asc' },
      });
      return res.status(200).json(officers);
    }
    const officers = await prisma.officer.findMany({
      where: { active: true },
      select: { id: true, name: true, role: true, avatar: true },
      orderBy: { id: 'asc' },
    });
    return res.status(200).json(officers);
  }

  if (req.method !== 'POST' && req.method !== 'PATCH') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  const me = getOfficerFromRequest(req);
  if (!me) return res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Sign in required.' });
  if (!isSupervisor(me)) return res.status(403).json({ error: 'FORBIDDEN', message: 'Only a supervisor can manage officers.' });

  if (req.method === 'POST') {
    const parsed = createSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Enter a name, a role and a password of at least 8 characters.' });
    }
    const { name, role, password } = parsed.data;
    const existing = await prisma.officer.findMany({ select: { id: true } });
    const next = existing.reduce((max, o) => Math.max(max, parseInt(o.id.replace(/\D/g, ''), 10) || 0), 0) + 1;
    const created = await prisma.officer.create({
      data: {
        id: `OFF${String(next).padStart(3, '0')}`,
        name,
        role,
        avatar: initials(name),
        passwordHash: await bcrypt.hash(password, 10),
      },
      select: { id: true, name: true, role: true, avatar: true, active: true },
    });
    return res.status(201).json(created);
  }

  const parsed = patchSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  if (parsed.data.id === me.sub && !parsed.data.active) {
    return res.status(409).json({ error: 'INVALID_STATE', message: 'You cannot deactivate your own account.' });
  }
  const updated = await prisma.officer.update({
    where: { id: parsed.data.id },
    data: { active: parsed.data.active },
    select: { id: true, name: true, role: true, avatar: true, active: true },
  });
  return res.status(200).json(updated);
}
