import { describe, it, expect } from 'vitest';
import { gradeTier, isCredit } from './grades.js';

describe('isCredit', () => {
  it('treats A-C range grades as credits (WAEC + NECO)', () => {
    for (const g of ['A1', 'A', 'B2', 'B3', 'B', 'C4', 'C5', 'C6', 'C']) {
      expect(isCredit(g)).toBe(true);
    }
  });

  it('does not treat D/E/F grades as credits', () => {
    for (const g of ['D7', 'D', 'E8', 'F9', 'F']) {
      expect(isCredit(g)).toBe(false);
    }
  });
});

describe('gradeTier', () => {
  it('buckets A1/A as top', () => {
    expect(gradeTier('A1')).toBe('top');
    expect(gradeTier('A')).toBe('top');
  });

  it('buckets B/C range as credit', () => {
    expect(gradeTier('B2')).toBe('credit');
    expect(gradeTier('C')).toBe('credit');
  });

  it('buckets D/E/F as weak', () => {
    expect(gradeTier('D7')).toBe('weak');
    expect(gradeTier('F9')).toBe('weak');
  });
});
