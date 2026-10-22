import { z } from 'zod';
import { prisma } from './_lib/db.js';
import { getOfficerFromRequest } from './_lib/auth.js';
import { isSupervisor } from './_lib/rbac.js';

const subjectList = z.array(z.string().trim().min(1)).max(12);

const createSchema = z.object({
  courseName: z.string().trim().min(3).max(100),
  compulsorySubjects: subjectList,
  optionalSubjects: subjectList.default([]),
  optionalCount: z.number().int().min(0).max(12).default(0),
  minCredits: z.number().int().min(1).max(9).default(5),
});
const patchSchema = createSchema.partial().extend({ id: z.string().min(1), active: z.boolean().optional() });

/**
 * GET   public: active course requirements, name + subjects only, for the
 *       candidate portal's course picker.
 * GET   ?manage=1 (supervisor): every requirement, full detail, for editing.
 * POST  (supervisor): add a course requirement.
 * PATCH (supervisor): edit one (subjects, counts, or active flag).
 */
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query?.manage === '1') {
      const me = getOfficerFromRequest(req);
      if (!me || !isSupervisor(me)) return res.status(403).json({ error: 'FORBIDDEN' });
      const all = await prisma.courseRequirement.findMany({ orderBy: { courseName: 'asc' } });
      return res.status(200).json(all);
    }
    const active = await prisma.courseRequirement.findMany({
      where: { active: true },
      select: { id: true, courseName: true, compulsorySubjects: true, optionalSubjects: true, optionalCount: true, minCredits: true },
      orderBy: { courseName: 'asc' },
    });
    return res.status(200).json(active);
  }

  if (req.method !== 'POST' && req.method !== 'PATCH') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  const me = getOfficerFromRequest(req);
  if (!me) return res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Sign in required.' });
  if (!isSupervisor(me)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Only a supervisor can edit course requirements.' });
  }

  if (req.method === 'POST') {
    const parsed = createSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Check the course name and subject lists.' });
    }
    const created = await prisma.courseRequirement.create({
      data: { ...parsed.data, updatedByOfficerId: me.sub },
    });
    return res.status(201).json(created);
  }

  const parsed = patchSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const { id, ...rest } = parsed.data;
  const updated = await prisma.courseRequirement.update({
    where: { id },
    data: { ...rest, updatedByOfficerId: me.sub },
  });
  return res.status(200).json(updated);
}
