import { z } from 'zod';
import { prisma } from './_lib/db.js';
import { getClientIp } from './_lib/auth.js';
import { enforceRateLimit, verifyRatelimit } from './_lib/rateLimit.js';
import { getExamProvider, ProviderUnavailableError } from './_lib/examProvider.js';
import { pickOfficerId } from './_lib/assign.js';
import { checkRequirement } from './_lib/requirements.js';

const schema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  appNumber: z.string().trim().min(1),
  faculty: z.string().trim().optional().default(''),
  department: z.string().trim().optional().default(''),
  courseRequirementId: z.string().trim().optional(),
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

  const provider = getExamProvider();

  let courseRequirement = null;
  if (data.courseRequirementId) {
    courseRequirement = await prisma.courseRequirement.findUnique({ where: { id: data.courseRequirementId } });
  }

  async function recordApplicant(status, failReason, results) {
    const officerRefId = await pickOfficerId();
    // Eligibility is only meaningful once we have real results to check it
    // against -- an invalid or exhausted token never reaches this with results.
    let meetsRequirement = null;
    let requirementDetail = null;
    if (courseRequirement && results?.length) {
      requirementDetail = checkRequirement(results, courseRequirement);
      meetsRequirement = requirementDetail.meets;
    }
    const applicant = await prisma.applicant.create({
      data: {
        officerRefId,
        name,
        appNumber: data.appNumber,
        faculty: data.faculty || null,
        department: courseRequirement?.courseName ?? data.department ?? null,
        courseRequirementId: courseRequirement?.id ?? null,
        meetsRequirement,
        requirementDetail,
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
      data: { applicantId: applicant.id, token: data.token, action: 'verify', result: status, reason: failReason ?? null, ip },
    });
    return applicant;
  }

  let tokenRecord;
  try {
    tokenRecord = await provider.lookup(data.token);
  } catch (err) {
    if (err instanceof ProviderUnavailableError) {
      res.status(503).json({ success: false, error: 'PROVIDER_UNAVAILABLE', message: 'The exam-body service is not available right now.' });
      return;
    }
    throw err;
  }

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

  // Atomic redemption (see examProvider.js): only the first of two concurrent
  // submissions of the same token can succeed.
  const redeemed = await provider.redeem(data.token);

  if (!redeemed) {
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
      courseName: courseRequirement?.courseName ?? null,
      meetsRequirement: applicant.meetsRequirement,
      requirementDetail: applicant.requirementDetail,
    },
  });
}
