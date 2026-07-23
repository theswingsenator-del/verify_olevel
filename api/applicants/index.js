import { prisma } from '../_lib/db.js';
import { requireOfficer } from '../_lib/auth.js';
import { buildApplicantsWhere } from '../_lib/applicantsFilter.js';

export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const where = buildApplicantsWhere(req.query);
  const applicants = await prisma.applicant.findMany({
    where,
    orderBy: { submittedAt: 'desc' },
    include: { officer: { select: { name: true } } },
  });
  res.status(200).json(applicants);
});
