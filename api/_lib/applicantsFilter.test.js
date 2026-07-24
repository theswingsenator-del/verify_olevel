import { describe, it, expect } from 'vitest';
import { buildApplicantsWhere } from './applicantsFilter.js';

describe('buildApplicantsWhere', () => {
  it('returns an empty where clause with no query params', () => {
    expect(buildApplicantsWhere({})).toEqual({});
    expect(buildApplicantsWhere()).toEqual({});
  });

  it('filters by status when not "all"', () => {
    expect(buildApplicantsWhere({ status: 'verified' })).toEqual({ status: 'verified' });
  });

  it('ignores status "all"', () => {
    expect(buildApplicantsWhere({ status: 'all' })).toEqual({});
  });

  it('filters by exam type', () => {
    expect(buildApplicantsWhere({ exam: 'WAEC' })).toEqual({ examType: 'WAEC' });
  });

  it('ignores exam "all"', () => {
    expect(buildApplicantsWhere({ exam: 'all' })).toEqual({});
  });

  it('builds a case-insensitive OR search across name/appNumber/id', () => {
    const where = buildApplicantsWhere({ search: 'chi' });
    expect(where.OR).toEqual([
      { name: { contains: 'chi', mode: 'insensitive' } },
      { appNumber: { contains: 'chi', mode: 'insensitive' } },
      { id: { contains: 'chi', mode: 'insensitive' } },
    ]);
  });

  it('combines search, status, and exam filters', () => {
    const where = buildApplicantsWhere({ search: 'a', status: 'failed', exam: 'NECO' });
    expect(where.status).toBe('failed');
    expect(where.examType).toBe('NECO');
    expect(where.OR).toHaveLength(3);
  });
});
