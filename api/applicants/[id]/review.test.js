import { describe, it, expect, vi, beforeEach } from 'vitest';
import httpMocks from 'node-mocks-http';

const mockPrisma = vi.hoisted(() => ({
  applicant: { findUnique: vi.fn(), update: vi.fn(async (args) => ({ id: args.where.id, token: 'T', ...args.data })) },
  verificationLog: { create: vi.fn(async () => ({})) },
}));
vi.mock('../../_lib/db.js', () => ({ prisma: mockPrisma }));
vi.mock('../../_lib/auth.js', () => ({
  requireOfficer: (handler) => (req, res) => { req.officer = req.testOfficer; return handler(req, res); },
}));

const { default: handler } = await import('./review.js');

const OFFICER = { sub: 'OFF002', role: 'Admissions Officer' };
const OTHER_OFFICER = { sub: 'OFF003', role: 'Admissions Officer' };
const SUPERVISOR = { sub: 'OFF005', role: 'Admissions Supervisor' };

async function call(officer, action, id = 'APP-1', extra = {}) {
  const req = httpMocks.createRequest({ method: 'PATCH', query: { id }, body: { action, ...extra } });
  req.testOfficer = officer;
  const res = httpMocks.createResponse();
  await handler(req, res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockPrisma.applicant.findUnique.mockResolvedValue({ id: 'APP-1', token: 'T', status: 'failed', officerRefId: 'OFF002' });
});

describe('PATCH /api/applicants/:id/review', () => {
  it('lets an officer flag an applicant assigned to them and logs who did it', async () => {
    const res = await call(OFFICER, 'flag', 'APP-1', { reason: 'Looks altered' });
    expect(res.statusCode).toBe(200);
    expect(mockPrisma.verificationLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'flag', result: 'flagged', reason: 'Looks altered', actingOfficerId: 'OFF002' }),
    });
  });

  it('blocks an officer from flagging an applicant assigned to someone else', async () => {
    const res = await call(OTHER_OFFICER, 'flag');
    expect(res.statusCode).toBe(403);
    expect(mockPrisma.applicant.update).not.toHaveBeenCalled();
  });

  it('lets a supervisor flag any applicant', async () => {
    const res = await call(SUPERVISOR, 'flag');
    expect(res.statusCode).toBe(200);
  });

  it('does not let an officer approve or reject', async () => {
    mockPrisma.applicant.findUnique.mockResolvedValue({ id: 'APP-1', token: 'T', status: 'flagged', officerRefId: 'OFF002' });
    for (const action of ['approve', 'reject']) {
      const res = await call(OFFICER, action);
      expect(res.statusCode).toBe(403);
    }
    expect(mockPrisma.applicant.update).not.toHaveBeenCalled();
  });

  it('lets a supervisor approve a flagged case and logs the decision', async () => {
    mockPrisma.applicant.findUnique.mockResolvedValue({ id: 'APP-1', token: 'T', status: 'flagged', officerRefId: 'OFF002' });
    const res = await call(SUPERVISOR, 'approve', 'APP-1', { reason: 'Checked with exam body' });
    expect(res.statusCode).toBe(200);
    expect(mockPrisma.applicant.update).toHaveBeenCalledWith({ where: { id: 'APP-1' }, data: { status: 'approved' } });
    expect(mockPrisma.verificationLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'approve', result: 'approved', actingOfficerId: 'OFF005' }),
    });
  });

  it('lets a supervisor reject a flagged case', async () => {
    mockPrisma.applicant.findUnique.mockResolvedValue({ id: 'APP-1', token: 'T', status: 'flagged', officerRefId: 'OFF002' });
    const res = await call(SUPERVISOR, 'reject');
    expect(res.statusCode).toBe(200);
    expect(mockPrisma.applicant.update).toHaveBeenCalledWith({ where: { id: 'APP-1' }, data: { status: 'rejected' } });
  });

  it('only allows deciding cases that are currently flagged', async () => {
    const res = await call(SUPERVISOR, 'approve'); // status is "failed"
    expect(res.statusCode).toBe(409);
  });

  it('does not allow flagging a case that is already decided', async () => {
    mockPrisma.applicant.findUnique.mockResolvedValue({ id: 'APP-1', token: 'T', status: 'approved', officerRefId: 'OFF002' });
    const res = await call(SUPERVISOR, 'flag');
    expect(res.statusCode).toBe(409);
  });

  it('404s for an unknown applicant and 400s for an unknown action', async () => {
    mockPrisma.applicant.findUnique.mockResolvedValue(null);
    expect((await call(SUPERVISOR, 'flag')).statusCode).toBe(404);
    expect((await call(SUPERVISOR, 'delete')).statusCode).toBe(400);
  });
});
