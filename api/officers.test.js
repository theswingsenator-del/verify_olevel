import { describe, it, expect, vi, beforeEach } from 'vitest';
import httpMocks from 'node-mocks-http';

const mockPrisma = vi.hoisted(() => ({
  officer: {
    findMany: vi.fn(),
    create: vi.fn(async (args) => ({ ...args.data, active: true })),
    update: vi.fn(async (args) => ({ id: args.where.id, ...args.data })),
  },
}));
vi.mock('./_lib/db.js', () => ({ prisma: mockPrisma }));
vi.mock('./_lib/auth.js', () => ({ getOfficerFromRequest: (req) => req.testOfficer ?? null }));

const { default: handler } = await import('./officers.js');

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
  mockPrisma.officer.findMany.mockResolvedValue([{ id: 'OFF001' }, { id: 'OFF005' }]);
});

describe('/api/officers', () => {
  it('lists only active officers publicly', async () => {
    await call('GET');
    expect(mockPrisma.officer.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { active: true } }));
  });

  it('keeps the management list supervisor-only', async () => {
    expect((await call('GET', { query: { manage: '1' }, officer: OFFICER })).statusCode).toBe(403);
    expect((await call('GET', { query: { manage: '1' }, officer: SUPERVISOR })).statusCode).toBe(200);
  });

  it('refuses account creation from anyone but a supervisor', async () => {
    const body = { name: 'New Officer', role: 'Admissions Officer', password: 'longenough1' };
    expect((await call('POST', { body })).statusCode).toBe(401);
    expect((await call('POST', { body, officer: OFFICER })).statusCode).toBe(403);
    expect(mockPrisma.officer.create).not.toHaveBeenCalled();
  });

  it('lets a supervisor add an officer with a hashed password and the next free id', async () => {
    const res = await call('POST', { officer: SUPERVISOR, body: { name: 'Ada Lovelace', role: 'Admissions Officer', password: 'longenough1' } });
    expect(res.statusCode).toBe(201);
    const data = mockPrisma.officer.create.mock.calls[0][0].data;
    expect(data.id).toBe('OFF006');
    expect(data.avatar).toBe('AL');
    expect(data.passwordHash).not.toBe('longenough1');
  });

  it('rejects weak input', async () => {
    const res = await call('POST', { officer: SUPERVISOR, body: { name: 'Ada Lovelace', role: 'Admissions Officer', password: 'short' } });
    expect(res.statusCode).toBe(400);
  });

  it('lets a supervisor deactivate another officer but not themselves', async () => {
    expect((await call('PATCH', { officer: SUPERVISOR, body: { id: 'OFF002', active: false } })).statusCode).toBe(200);
    expect((await call('PATCH', { officer: SUPERVISOR, body: { id: 'OFF005', active: false } })).statusCode).toBe(409);
    expect((await call('PATCH', { officer: OFFICER, body: { id: 'OFF003', active: false } })).statusCode).toBe(403);
  });
});
