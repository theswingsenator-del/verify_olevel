import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPrisma = vi.hoisted(() => ({
  examToken: { findUnique: vi.fn(), updateMany: vi.fn() },
}));
vi.mock('./db.js', () => ({ prisma: mockPrisma }));

const { getExamProvider, ProviderUnavailableError } = await import('./examProvider.js');

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.VERIFY_PROVIDER;
});

describe('exam-body provider switch', () => {
  it('defaults to the simulated provider backed by the ExamToken table', async () => {
    mockPrisma.examToken.findUnique.mockResolvedValue({ token: 'T1' });
    expect(await getExamProvider().lookup('T1')).toEqual({ token: 'T1' });
    expect(mockPrisma.examToken.findUnique).toHaveBeenCalledWith({ where: { token: 'T1' } });
  });

  it('redeems a token only when exactly one unused row was updated', async () => {
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 1 });
    expect(await getExamProvider().redeem('T1')).toBe(true);
    mockPrisma.examToken.updateMany.mockResolvedValue({ count: 0 });
    expect(await getExamProvider().redeem('T1')).toBe(false);
  });

  it('routes to the live provider when VERIFY_PROVIDER=live, which is not configured yet', async () => {
    process.env.VERIFY_PROVIDER = 'live';
    await expect(getExamProvider().lookup('T1')).rejects.toBeInstanceOf(ProviderUnavailableError);
    await expect(getExamProvider().redeem('T1')).rejects.toBeInstanceOf(ProviderUnavailableError);
    expect(mockPrisma.examToken.findUnique).not.toHaveBeenCalled();
  });
});
