import { z } from 'zod';
import { prisma } from './_lib/db.js';
import { getClientIp } from './_lib/auth.js';
import { enforceRateLimit, statusRatelimit } from './_lib/rateLimit.js';

const schema = z.object({
  appNumber: z.string().trim().min(1),
  lastName: z.string().trim().min(2),
});

const NOT_FOUND = { found: false, message: 'No matching submission found. Check your application number and last name.' };

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  if ('health' in req.query) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return res.status(200).json({ status: 'ok', db: 'connected' });
    } catch {
      return res.status(503).json({ status: 'degraded', db: 'unreachable' });
    }
  }

  const ip = getClientIp(req);
  if (await enforceRateLimit(res, statusRatelimit, ip)) return;

  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'Application number and last name are required.' });
    return;
  }
  const { appNumber, lastName } = parsed.data;

  // Look up by application number, then require the last name to match one
  // whole word of the stored name. A substring match would let a single
  // letter ("a") unlock any record, defeating the second factor.
  const candidate = await prisma.applicant.findFirst({ where: { appNumber } });
  const wanted = lastName.toLowerCase();
  const applicant =
    candidate && candidate.name.toLowerCase().split(/[\s,.-]+/).includes(wanted) ? candidate : null;

  // Same generic response whether the app number doesn't exist or the last
  // name just doesn't match it — no signal either way for enumeration.
  if (!applicant) {
    res.status(200).json(NOT_FOUND);
    return;
  }

  res.status(200).json({
    found: true,
    name: applicant.name,
    appNumber: applicant.appNumber,
    examType: applicant.examType,
    year: applicant.year,
    status: applicant.status,
    failReason: applicant.failReason,
    results: applicant.results,
    submittedAt: applicant.submittedAt,
    verifiedAt: applicant.verifiedAt,
  });
}
