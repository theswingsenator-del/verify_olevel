import { prisma } from './_lib/db.js';
import { requireOfficer } from './_lib/auth.js';
import { canSeeAll } from './_lib/rbac.js';

// Audit trail feed for the admin dashboard's Activity tab.
export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const where = canSeeAll(req.officer)
    ? {}
    : { OR: [{ applicant: { officerRefId: req.officer.sub } }, { actingOfficerId: req.officer.sub }] };

  const logs = await prisma.verificationLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      applicant: { select: { name: true, appNumber: true } },
      actingOfficer: { select: { name: true } },
    },
  });

  res.status(200).json(logs);
});
