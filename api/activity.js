import { prisma } from './_lib/db.js';
import { requireOfficer } from './_lib/auth.js';

// Audit trail feed for the admin dashboard's Activity tab.
export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const logs = await prisma.verificationLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { applicant: { select: { name: true, appNumber: true } } },
  });

  res.status(200).json(logs);
});
