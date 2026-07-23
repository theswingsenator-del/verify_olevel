import { prisma } from './_lib/db.js';
import { requireOfficer } from './_lib/auth.js';

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const [total, verified, pending, failed, flagged, waec, neco] = await Promise.all([
    prisma.applicant.count(),
    prisma.applicant.count({ where: { status: 'verified' } }),
    prisma.applicant.count({ where: { status: 'pending' } }),
    prisma.applicant.count({ where: { status: 'failed' } }),
    prisma.applicant.count({ where: { status: 'flagged' } }),
    prisma.applicant.count({ where: { examType: 'WAEC' } }),
    prisma.applicant.count({ where: { examType: 'NECO' } }),
  ]);

  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const recent = await prisma.applicant.findMany({
    where: { submittedAt: { gte: since } },
    select: { submittedAt: true, status: true },
  });

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const trendData = days.map((d) => {
    const dayApplicants = recent.filter((a) => sameDay(a.submittedAt, d));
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
  });
});
