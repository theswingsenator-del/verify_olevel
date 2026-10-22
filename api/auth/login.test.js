import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import httpMocks from 'node-mocks-http';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret-not-for-production';

const mockPrisma = vi.hoisted(() => ({ officer: { findUnique: vi.fn() } }));
const mockEnforceRateLimit = vi.hoisted(() => vi.fn(async () => false));

vi.mock('../_lib/db.js', () => ({ prisma: mockPrisma }));
vi.mock('../_lib/rateLimit.js', () => ({ loginRatelimit: {}, enforceRateLimit: mockEnforceRateLimit }));

const { default: handler } = await import('./login.js');

let passwordHash;
beforeAll(async () => {
  passwordHash = await bcrypt.hash('officer123', 4); // low cost factor — fast tests, not production
});

function makeReq(body) {
  return httpMocks.createRequest({ method: 'POST', body, headers: {} });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockEnforceRateLimit.mockResolvedValue(false);
});

describe('POST /api/auth/login', () => {
  it('rejects non-POST methods', async () => {
    const req = httpMocks.createRequest({ method: 'GET' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(405);
  });

  it('400s when officerId or password is missing', async () => {
    const req = makeReq({ officerId: 'OFF001' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
  });

  it('401s for an unknown officer id', async () => {
    mockPrisma.officer.findUnique.mockResolvedValue(null);
    const req = makeReq({ officerId: 'OFF999', password: 'whatever' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(401);
  });

  it('401s on a wrong password', async () => {
    mockPrisma.officer.findUnique.mockResolvedValue({
      id: 'OFF001', name: 'Dr. Taiwo Adeyemi', role: 'Senior Admissions Officer', avatar: 'TA', passwordHash, active: true,
    });
    const req = makeReq({ officerId: 'OFF001', password: 'wrong-password' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(401);
  });

  it('logs in successfully and sets a session cookie', async () => {
    mockPrisma.officer.findUnique.mockResolvedValue({
      id: 'OFF001', name: 'Dr. Taiwo Adeyemi', role: 'Senior Admissions Officer', avatar: 'TA', passwordHash, active: true,
    });
    const req = makeReq({ officerId: 'OFF001', password: 'officer123' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(200);
    expect(res._getJSONData()).toMatchObject({ id: 'OFF001', name: 'Dr. Taiwo Adeyemi' });
    expect(res.getHeader('Set-Cookie')).toMatch(/^officer_session=/);
  });

  it('401s for a deactivated officer even with the right password', async () => {
    mockPrisma.officer.findUnique.mockResolvedValue({
      id: 'OFF001', name: 'Dr. Taiwo Adeyemi', role: 'Senior Admissions Officer', avatar: 'TA', passwordHash, active: false,
    });
    const req = makeReq({ officerId: 'OFF001', password: 'officer123' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(401);
  });

  it('blocks when rate limited, without querying the database', async () => {
    mockEnforceRateLimit.mockImplementation(async (res) => {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return true;
    });
    const req = makeReq({ officerId: 'OFF001', password: 'officer123' });
    const res = httpMocks.createResponse();
    await handler(req, res);
    expect(res.statusCode).toBe(429);
    expect(mockPrisma.officer.findUnique).not.toHaveBeenCalled();
  });
});
