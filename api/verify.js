import { z } from 'zod';
import { prisma } from './_lib/db.js';
import { getClientIp } from './_lib/auth.js';
import { enforceRateLimit, verifyRatelimit } from './_lib/rateLimit.js';

const schema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  appNumber: z.string().trim().min(1),
  faculty: z.string().trim().optional().default(''),
  department: z.string().trim().optional().default(''),
  examType: z.enum(['WAEC', 'NECO']),
  examYear: z.string().trim().min(4).max(4),
  token: z.string().trim().min(6).transform((v) => v.toUpperCase()),
});

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const ip = getClientIp(req);
  if (await enforceRateLimit(res, verifyRatelimit, ip)) return;

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'Please check your form details.' });
    return;
  }
  const data = parsed.data;
  const name = `${data.firstName} ${data.lastName}`;

  async function recordApplicant(status, failReason, results) {
    const applicant = await prisma.applicant.create({
      data: {
        name,
        appNumber: data.appNumber,
        faculty: data.faculty || null,
        department: data.department || null,
        examType: data.examType,
        year: data.examYear,
        token: data.token,
        status,
        failReason: failReason ?? null,
        results: results ?? [],
        verifiedAt: status === 'verified' ? new Date() : null,
      },
    });
    await prisma.verificationLog.create({
      data: { applicantId: applicant.id, token: data.token, action: 'verify', result: status, ip },
    });
    return applicant;
  }

  const tokenRecord = await prisma.examToken.findUnique({ where: { token: data.token } });

  if (!tokenRecord) {
    await recordApplicant('failed', 'INVALID_TOKEN');
    res.status(200).json({ success: false, error: 'INVALID_TOKEN', message: 'Token not found in WAEC/NECO database.' });
    return;
  }
  if (tokenRecord.type !== data.examType) {
    await recordApplicant('failed', 'INVALID_TOKEN');
    res.status(200).json({ success: false, error: 'TYPE_MISMATCH', message: `Token belongs to ${tokenRecord.type}, not ${data.examType}.` });
    return;
  }
  if (tokenRecord.isUsed) {
    await recordApplicant('flagged', 'EXHAUSTED_TOKEN');
    res.status(200).json({ success: false, error: 'EXHAUSTED_TOKEN', message: 'This token has already been used. Please contact your exam body.' });
    return;
  }

  // Atomic redemption: only succeeds if isUsed was still false at write time,
  // so two concurrent submissions of the same token can't both succeed.
  const redeemed = await prisma.examToken.updateMany({
    where: { token: data.token, isUsed: false },
    data: { isUsed: true, usedAt: new Date() },
  });

  if (redeemed.count === 0) {
    await recordApplicant('flagged', 'EXHAUSTED_TOKEN');
    res.status(200).json({ success: false, error: 'EXHAUSTED_TOKEN', message: 'This token has already been used. Please contact your exam body.' });
    return;
  }

  const applicant = await recordApplicant('verified', null, tokenRecord.results);

  res.status(200).json({
    success: true,
    data: {
      candidateName: tokenRecord.candidateName,
      examType: tokenRecord.type,
      year: tokenRecord.year,
      centerNumber: tokenRecord.centerNumber,
      results: tokenRecord.results,
      appNumber: data.appNumber,
      applicantId: applicant.id,
    },
  });
}
