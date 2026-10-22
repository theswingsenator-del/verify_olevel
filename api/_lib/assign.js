import { prisma } from './db.js';

/**
 * Picks the active, non-supervisor officer with the fewest assigned applicants,
 * so every new submission lands on someone's desk. Returns null if there is none.
 */
export async function pickOfficerId() {
  const officers = await prisma.officer.findMany({
    where: { active: true, NOT: { role: { contains: 'supervisor', mode: 'insensitive' } } },
    select: { id: true, _count: { select: { applicants: true } } },
    orderBy: { id: 'asc' },
  });
  if (officers.length === 0) return null;
  officers.sort((a, b) => a._count.applicants - b._count.applicants);
  return officers[0].id;
}
