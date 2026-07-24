import { prisma } from '../_lib/db.js';
import { requireOfficer } from '../_lib/auth.js';
import { buildApplicantsWhere } from '../_lib/applicantsFilter.js';
import { scopeToOfficer } from '../_lib/rbac.js';

const SORTABLE_FIELDS = new Set(['name', 'status', 'submittedAt', 'examType']);

export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const where = scopeToOfficer(buildApplicantsWhere(req.query), req.officer);

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
  const sortField = SORTABLE_FIELDS.has(req.query.sortField) ? req.query.sortField : 'submittedAt';
  const sortDir = req.query.sortDir === 'asc' ? 'asc' : 'desc';

  const [data, total] = await Promise.all([
    prisma.applicant.findMany({
      where,
      orderBy: { [sortField]: sortDir },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { officer: { select: { name: true } } },
    }),
    prisma.applicant.count({ where }),
  ]);

  res.status(200).json({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
});
