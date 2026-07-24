import { prisma } from './_lib/db.js';
import { requireOfficer } from './_lib/auth.js';
import { scopeToOfficer } from './_lib/rbac.js';

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const scope = (extra = {}) => scopeToOfficer(extra, req.officer);

  const [total, verified, pending, failed, flagged, waec, neco] = await Promise.all([
    prisma.applicant.count({ where: scope() }),
    prisma.applicant.count({ where: scope({ status: 'verified' }) }),
    prisma.applicant.count({ where: scope({ status: 'pending' }) }),
    prisma.applicant.count({ where: scope({ status: 'failed' }) }),
    prisma.applicant.count({ where: scope({ status: 'flagged' }) }),
    prisma.applicant.count({ where: scope({ examType: 'WAEC' }) }),
    prisma.applicant.count({ where: scope({ examType: 'NECO' }) }),
  ]);

  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [recentForTrend, recentApplicants] = await Promise.all([
    prisma.applicant.findMany({
      where: scope({ submittedAt: { gte: since } }),
      select: { submittedAt: true, status: true },
    }),
    prisma.applicant.findMany({
      where: scope(),
      orderBy: { submittedAt: 'desc' },
      take: 5,
    }),
  ]);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const trendData = days.map((d) => {
    const dayApplicants = recentForTrend.filter((a) => sameDay(a.submittedAt, d));
    return {
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      verified: dayApplicants.filter((a) => a.status === 'verified').length,
      failed: dayApplicants.filter((a) => a.status === 'failed').length,
      flagged: dayApplicants.filter((a) => a.status === 'flagged').length,
    };
  });

  res.status(200).json({
    stats: { total, verified, pending, failed, flagged },
    examSplit: { WAEC: waec, NECO: neco },
    trendData,
    recent: recentApplicants,
  });
});
