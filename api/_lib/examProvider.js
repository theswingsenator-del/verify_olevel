import { prisma } from './db.js';

/**
 * Exam-body provider switch.
 *
 * VERIFY_PROVIDER=simulated (default): exam-body records are simulated in the ExamToken table.
 * VERIFY_PROVIDER=live: reserved for the real WAEC / NECO services once institutional access exists.
 *
 * Both providers expose the same two operations, so verify.js never needs to know which one is active:
 *   lookup(token)  -> the exam-body record for a token, or null
 *   redeem(token)  -> true only if this call marked the token used (atomic; false if already used)
 */
export class ProviderUnavailableError extends Error {
  constructor(name) {
    super(`Exam-body provider "${name}" is not configured`);
    this.code = 'PROVIDER_UNAVAILABLE';
  }
}

const simulated = {
  async lookup(token) {
    return prisma.examToken.findUnique({ where: { token } });
  },
  // Only succeeds if isUsed was still false at write time, so two concurrent
  // submissions of the same token can't both succeed.
  async redeem(token) {
    const result = await prisma.examToken.updateMany({
      where: { token, isUsed: false },
      data: { isUsed: true, usedAt: new Date() },
    });
    return result.count === 1;
  },
};

const live = {
  async lookup() {
    throw new ProviderUnavailableError('live');
  },
  async redeem() {
    throw new ProviderUnavailableError('live');
  },
};

export function getExamProvider() {
  const name = (process.env.VERIFY_PROVIDER || 'simulated').toLowerCase();
  return name === 'live' ? live : simulated;
}
