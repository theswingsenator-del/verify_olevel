import { prisma } from '../../_lib/db.js';
import { requireOfficer } from '../../_lib/auth.js';
import { getOfficerTier } from '../../_lib/rbac.js';

export default requireOfficer(async (req, res) => {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const { id } = req.query;

  if (getOfficerTier(req.officer.role) === 'junior') {
    const owned = await prisma.applicant.findFirst({ where: { id, officerRefId: req.officer.sub }, select: { id: true } });
    if (!owned) {
      res.status(403).json({ error: 'FORBIDDEN', message: 'You can only act on applicants assigned to you.' });
      return;
    }
  }

  const applicant = await prisma.applicant.update({
    where: { id },
    data: { status: 'flagged' },
  });
  await prisma.verificationLog.create({
    data: {
      applicantId: applicant.id,
      token: applicant.token,
      action: 'flag',
      result: 'flagged',
      actingOfficerId: req.officer.sub,
    },
  });

  res.status(200).json(applicant);
});
