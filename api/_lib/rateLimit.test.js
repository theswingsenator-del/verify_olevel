import { describe, it, expect, vi } from 'vitest';
import { enforceRateLimit } from './rateLimit.js';

function mockRes() {
  return {
    _status: null,
    _body: null,
    _headers: {},
    setHeader(k, v) { this._headers[k] = v; },
    status(code) { this._status = code; return this; },
    json(body) { this._body = body; return this; },
  };
}

describe('enforceRateLimit', () => {
  it('allows the request through when the limiter accepts it', async () => {
    const res = mockRes();
    const limiter = { limit: vi.fn().mockResolvedValue({ success: true, reset: Date.now() + 1000 }) };
    const blocked = await enforceRateLimit(res, limiter, 'ip:1');
    expect(blocked).toBe(false);
    expect(res._status).toBeNull();
  });

  it('blocks with 429 when the limiter rejects it', async () => {
    const res = mockRes();
    const limiter = { limit: vi.fn().mockResolvedValue({ success: false, reset: Date.now() + 5000 }) };
    const blocked = await enforceRateLimit(res, limiter, 'ip:2');
    expect(blocked).toBe(true);
    expect(res._status).toBe(429);
    expect(res._body.error).toBe('RATE_LIMITED');
  });

  it('fails open (allows the request) when the rate-limit store is unreachable', async () => {
    const res = mockRes();
    const limiter = { limit: vi.fn().mockRejectedValue(new Error('getaddrinfo ENOTFOUND')) };
    const blocked = await enforceRateLimit(res, limiter, 'ip:3');
    expect(blocked).toBe(false);
    expect(res._status).toBeNull();
  });
});
