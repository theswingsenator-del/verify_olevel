import { prisma } from '../../_lib/db.js';
import { requireOfficer } from '../../_lib/auth.js';

export default requireOfficer(async (req, res) => {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const { id } = req.query;

  const applicant = await prisma.applicant.update({
    where: { id },
    data: { status: 'flagged' },
  });
  await prisma.verificationLog.create({
    data: { applicantId: applicant.id, token: applicant.token, action: 'flag', result: 'flagged' },
  });

  res.status(200).json(applicant);
});
