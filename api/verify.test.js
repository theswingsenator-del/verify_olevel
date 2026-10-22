import { describe, it, expect, vi, beforeEach } from 'vitest';
import httpMocks from 'node-mocks-http';

const mockPrisma = vi.hoisted(() => ({
  examToken: { findUnique: vi.fn(), updateMany: vi.fn() },
  applicant: { create: vi.fn(async (args) => ({ id: 'test-applicant-id', ...args.data })) },
  verificationLog: { create: vi.fn(async () => ({})) },
  officer: { findMany: vi.fn(async () => []) },
  courseRequirement: { findUnique: vi.fn(async () => null) },
}));
const mockEnforceRateLimit = vi.hoisted(() => vi.fn(async () => false));

vi.mock('./_lib/db.js', () => ({ prisma: mockPrisma }));
vi.mock('./_lib/rateLimit.js', () => ({ verifyRatelimit: {}, enforceRateLimit: mockEnforceRateLimit }));

const { default: handler } = await import('./verify.js');

const VALID_BODY = {
  firstName: 'Test', lastName: 'User', appNumber: 'UI/TEST/001',
  examType: 'WAEC', examYear: '2024', token: 'waec-2024-abc1234567',
};

function makeReq(body) {
  return httpMocks.createRequest({ method: 'POST', body, headers: {} });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockEnforceRateLimit.mockResolvedValue(false);
  mockPrisma.officer.findMany.mockResolvedValue([]);
  mockPrisma.courseRequirement.findUnique.mockResolvedValue(null);
  delete process.env.VERIFY_PROVIDER;
});

describe('POST /api/verify', () => {
  it('rejects non-POST methods', async () => {
    const req = httpMocks.createRequest({ method: 'GET' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(405);
  });

  it('400s on invalid input', async () => {
    const req = makeReq({ firstName: '' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
  });

  it('returns INVALID_TOKEN and logs a failed attempt when the token does not exist', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue(null);
    const req = makeReq(VALID_BODY);
    const res = httpMocks.createResponse();
    await handler(req, res);
    const body = res._getJSONData();
    expect(body).toMatchObject({ success: false, error: 'INVALID_TOKEN' });
    expect(mockPrisma.applicant.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: 'failed', failReason: 'INVALID_TOKEN' }),
    }));
  });

  it('returns TYPE_MISMATCH when the token belongs to a different exam body', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue({ type: 'NECO', isUsed: false, results: [] });
    const req = makeReq(VALID_BODY); // requests examType: WAEC
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res._getJSONData().error).toBe('TYPE_MISMATCH');
  });

  it('returns EXHAUSTED_TOKEN when the token is already used', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue({ type: 'WAEC', isUsed: true, results: [] });
    const req = makeReq(VALID_BODY);
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res._getJSONData().error).toBe('EXHAUSTED_TOKEN');
  });

  it('verifies successfully and atomically redeems the token', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue({
      type: 'WAEC', isUsed: false, candidateName: 'Adewale Ogundimu',
      year: '2024', centerNumber: 'LA001', results: [{ subject: 'English Language', grade: 'A1' }],
    });
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 1 });
    const req = makeReq(VALID_BODY);
    const res = httpMocks.createResponse();
    await handler(req, res);
    const body = res._getJSONData();
    expect(body.success).toBe(true);
    expect(body.data.candidateName).toBe('Adewale Ogundimu');
    expect(mockPrisma.examToken.updateMany).toHaveBeenCalledWith({
      where: { token: 'WAEC-2024-ABC1234567', isUsed: false },
      data: expect.objectContaining({ isUsed: true }),
    });
  });

  it('treats a lost redemption race as EXHAUSTED_TOKEN (concurrency guard)', async () => {
    // Read says unused, but the atomic update reports 0 rows affected —
    // another request won the race between our read and our write.
    mockPrisma.examToken.findUnique.mockResolvedValue({ type: 'WAEC', isUsed: false, results: [] });
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 0 });
    const req = makeReq(VALID_BODY);
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res._getJSONData().error).toBe('EXHAUSTED_TOKEN');
  });

  it('blocks when rate limited, without touching the database', async () => {
    mockEnforceRateLimit.mockImplementation(async (res) => {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return true;
    });
    const req = makeReq(VALID_BODY);
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(429);
    expect(mockPrisma.examToken.findUnique).not.toHaveBeenCalled();
  });

  it('assigns each new submission to the least-loaded active officer', async () => {
    mockPrisma.officer.findMany.mockResolvedValue([
      { id: 'OFF001', _count: { applicants: 5 } },
      { id: 'OFF004', _count: { applicants: 1 } },
      { id: 'OFF002', _count: { applicants: 3 } },
    ]);
    mockPrisma.examToken.findUnique.mockResolvedValue(null);
    const res = httpMocks.createResponse();
    await handler(makeReq(VALID_BODY), res);
    expect(mockPrisma.applicant.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ officerRefId: 'OFF004' }),
    }));
  });

  it('writes the failure reason into the audit log', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue(null);
    const res = httpMocks.createResponse();
    await handler(makeReq(VALID_BODY), res);
    expect(mockPrisma.verificationLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'verify', result: 'failed', reason: 'INVALID_TOKEN' }),
    });
  });

  it('checks subject/grade eligibility against the chosen course when one is submitted', async () => {
    mockPrisma.courseRequirement.findUnique.mockResolvedValue({
      id: 'CR001', courseName: 'Mechanical Engineering',
      compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'],
      optionalSubjects: [], optionalCount: 0, minCredits: 5,
    });
    mockPrisma.examToken.findUnique.mockResolvedValue({
      type: 'WAEC', isUsed: false, candidateName: 'Adewale Ogundimu', year: '2024', centerNumber: 'LA001',
      results: [
        { subject: 'English Language', grade: 'B2' }, { subject: 'Mathematics', grade: 'A1' },
        { subject: 'Physics', grade: 'B3' }, { subject: 'Chemistry', grade: 'C4' },
        { subject: 'Biology', grade: 'C6' },
      ],
    });
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 1 });
    const req = makeReq({ ...VALID_BODY, courseRequirementId: 'CR001' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    const body = res._getJSONData();
    expect(body.data.meetsRequirement).toBe(true);
    expect(body.data.courseName).toBe('Mechanical Engineering');
    expect(mockPrisma.applicant.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ courseRequirementId: 'CR001', meetsRequirement: true }),
    }));
  });

  it('marks a genuinely verified token as not meeting the course requirement when a subject is missing', async () => {
    mockPrisma.courseRequirement.findUnique.mockResolvedValue({
      id: 'CR001', courseName: 'Mechanical Engineering',
      compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'],
      optionalSubjects: [], optionalCount: 0, minCredits: 5,
    });
    mockPrisma.examToken.findUnique.mockResolvedValue({
      type: 'WAEC', isUsed: false, candidateName: 'Adewale Ogundimu', year: '2024', centerNumber: 'LA001',
      results: [{ subject: 'English Language', grade: 'B2' }, { subject: 'Mathematics', grade: 'A1' }],
    });
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 1 });
    const req = makeReq({ ...VALID_BODY, courseRequirementId: 'CR001' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    const body = res._getJSONData();
    expect(body.success).toBe(true); // the token itself is genuine and unused
    expect(body.data.meetsRequirement).toBe(false); // but the candidate doesn't meet the course's requirement
  });

  it('returns 503 when the live provider is selected but not configured', async () => {
    process.env.VERIFY_PROVIDER = 'live';
    const res = httpMocks.createResponse();
    await handler(makeReq(VALID_BODY), res);
    expect(res.statusCode).toBe(503);
    expect(res._getJSONData().error).toBe('PROVIDER_UNAVAILABLE');
    expect(mockPrisma.applicant.create).not.toHaveBeenCalled();
  });
});
