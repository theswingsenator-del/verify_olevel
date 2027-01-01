import { describe, it, expect } from 'vitest';
import { getOfficerTier, canSeeAll, isSupervisor, scopeToOfficer } from './rbac.js';

describe('getOfficerTier', () => {
  it('returns supervisor for supervisor roles', () => {
    expect(getOfficerTier('Supervisor')).toBe('supervisor');
    expect(getOfficerTier('Chief Supervisor')).toBe('supervisor');
  });

  it('returns junior for junior roles', () => {
    expect(getOfficerTier('Junior Officer')).toBe('junior');
  });

  it('returns officer for standard roles', () => {
    expect(getOfficerTier('Verification Officer')).toBe('officer');
  });

  it('returns officer for null or undefined', () => {
    expect(getOfficerTier(null)).toBe('officer');
    expect(getOfficerTier(undefined)).toBe('officer');
  });
});

describe('canSeeAll', () => {
  it('supervisors can see all applicants', () => {
    expect(canSeeAll({ role: 'Supervisor' })).toBe(true);
  });

  it('regular officers cannot see all', () => {
    expect(canSeeAll({ role: 'Officer' })).toBe(false);
    expect(canSeeAll({ role: 'Junior Officer' })).toBe(false);
  });
});

describe('isSupervisor', () => {
  it('returns true for supervisor roles only', () => {
    expect(isSupervisor({ role: 'Supervisor' })).toBe(true);
    expect(isSupervisor({ role: 'Officer' })).toBe(false);
  });
});

describe('scopeToOfficer', () => {
  it('leaves query unscoped for supervisors', () => {
    const where = { status: 'pending' };
    const result = scopeToOfficer(where, { role: 'Supervisor', sub: 'abc' });
    expect(result).toEqual({ status: 'pending' });
  });

  it('adds officerRefId for non-supervisors', () => {
    const where = { status: 'pending' };
    const result = scopeToOfficer(where, { role: 'Officer', sub: 'xyz' });
    expect(result).toEqual({ status: 'pending', officerRefId: 'xyz' });
  });
});
