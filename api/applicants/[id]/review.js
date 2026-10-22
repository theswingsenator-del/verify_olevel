import { z } from 'zod';
import { prisma } from '../../_lib/db.js';
import { requireOfficer } from '../../_lib/auth.js';
import { canSeeAll, isSupervisor } from '../../_lib/rbac.js';

const schema = z.object({
  action: z.enum(['flag', 'approve', 'reject']),
  reason: z.string().trim().max(300).optional(),
});

const NEW_STATUS = { flag: 'flagged', approve: 'approved', reject: 'rejected' };
const FINAL = new Set(['approved', 'rejected']);

/**
 * Officers flag applicants (only ones assigned to them; supervisors may flag any).
 * Supervisors decide flagged cases: approve or reject. Every step is written to the audit log.
 */
export default requireOfficer(async (req, res) => {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const { id } = req.query;

  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'Action must be flag, approve or reject.' });
    return;
  }
  const { action, reason } = parsed.data;

  if (action !== 'flag' && !isSupervisor(req.officer)) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Only a supervisor can decide a flagged case.' });
    return;
  }

  const applicant = await prisma.applicant.findUnique({ where: { id } });
  if (!applicant) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }

  if (!canSeeAll(req.officer) && applicant.officerRefId !== req.officer.sub) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'You can only act on applicants assigned to you.' });
    return;
  }

  if (action === 'flag' && (applicant.status === 'flagged' || FINAL.has(applicant.status))) {
    res.status(409).json({ error: 'INVALID_STATE', message: 'This applicant has already been flagged or decided.' });
    return;
  }
  if (action !== 'flag' && applicant.status !== 'flagged') {
    res.status(409).json({ error: 'INVALID_STATE', message: 'Only flagged cases can be approved or rejected.' });
    return;
  }

  const updated = await prisma.applicant.update({
    where: { id },
    data: { status: NEW_STATUS[action] },
  });
  await prisma.verificationLog.create({
    data: {
      applicantId: updated.id,
      token: updated.token,
      action,
      result: NEW_STATUS[action],
      reason: reason || null,
      actingOfficerId: req.officer.sub,
    },
  });

  res.status(200).json(updated);
});
