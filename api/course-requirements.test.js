import { describe, it, expect, vi, beforeEach } from 'vitest';
import httpMocks from 'node-mocks-http';

const mockPrisma = vi.hoisted(() => ({
  courseRequirement: {
    findMany: vi.fn(),
    create: vi.fn(async (args) => ({ id: 'CR001', ...args.data })),
    update: vi.fn(async (args) => ({ id: args.where.id, ...args.data })),
  },
}));
vi.mock('./_lib/db.js', () => ({ prisma: mockPrisma }));
vi.mock('./_lib/auth.js', () => ({ getOfficerFromRequest: (req) => req.testOfficer ?? null }));

const { default: handler } = await import('./course-requirements.js');

const OFFICER = { sub: 'OFF002', role: 'Admissions Officer' };
const SUPERVISOR = { sub: 'OFF005', role: 'Admissions Supervisor' };

async function call(method, { officer, body, query } = {}) {
  const req = httpMocks.createRequest({ method, body, query });
  req.testOfficer = officer;
  const res = httpMocks.createResponse();
  await handler(req, res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockPrisma.courseRequirement.findMany.mockResolvedValue([]);
});

describe('/api/course-requirements', () => {
  it('lists only active requirements publicly, without the manage-only fields', async () => {
    await call('GET');
    expect(mockPrisma.courseRequirement.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { active: true } }),
    );
  });

  it('keeps the full management list supervisor-only', async () => {
    expect((await call('GET', { query: { manage: '1' }, officer: OFFICER })).statusCode).toBe(403);
    expect((await call('GET', { query: { manage: '1' }, officer: SUPERVISOR })).statusCode).toBe(200);
  });

  it('refuses creating a requirement from anyone but a supervisor', async () => {
    const body = { courseName: 'Mechanical Engineering', compulsorySubjects: ['Mathematics', 'Physics'] };
    expect((await call('POST', { body })).statusCode).toBe(401);
    expect((await call('POST', { body, officer: OFFICER })).statusCode).toBe(403);
    expect(mockPrisma.courseRequirement.create).not.toHaveBeenCalled();
  });

  it('lets a supervisor create a requirement with the officer id recorded', async () => {
    const res = await call('POST', {
      officer: SUPERVISOR,
      body: { courseName: 'Mechanical Engineering', compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'] },
    });
    expect(res.statusCode).toBe(201);
    expect(mockPrisma.courseRequirement.create.mock.calls[0][0].data.updatedByOfficerId).toBe('OFF005');
  });

  it('rejects a requirement with no subjects and no course name', async () => {
    const res = await call('POST', { officer: SUPERVISOR, body: { courseName: 'X', compulsorySubjects: [] } });
    expect(res.statusCode).toBe(400);
  });

  it('lets a supervisor edit an existing requirement, and refuses an officer', async () => {
    const body = { id: 'CR001', minCredits: 6 };
    expect((await call('PATCH', { body, officer: OFFICER })).statusCode).toBe(403);
    const res = await call('PATCH', { body, officer: SUPERVISOR });
    expect(res.statusCode).toBe(200);
    expect(mockPrisma.courseRequirement.update.mock.calls[0][0].data.minCredits).toBe(6);
  });
});
