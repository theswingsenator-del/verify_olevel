import { describe, it, expect } from 'vitest';
import { getOfficerTier, scopeToOfficer } from './rbac.js';

describe('getOfficerTier', () => {
  it('detects junior officers', () => {
    expect(getOfficerTier('Junior Admissions Officer')).toBe('junior');
  });

  it('detects supervisors', () => {
    expect(getOfficerTier('Admissions Supervisor')).toBe('supervisor');
  });

  it('defaults regular/senior officers to "officer"', () => {
    expect(getOfficerTier('Admissions Officer')).toBe('officer');
    expect(getOfficerTier('Senior Admissions Officer')).toBe('officer');
  });

  it('defaults a missing role to "officer"', () => {
    expect(getOfficerTier(undefined)).toBe('officer');
    expect(getOfficerTier('')).toBe('officer');
  });
});

describe('scopeToOfficer', () => {
  it('adds an officerRefId scope for junior tier', () => {
    const where = scopeToOfficer({ status: 'verified' }, { sub: 'OFF004', role: 'Junior Admissions Officer' });
    expect(where).toEqual({ status: 'verified', officerRefId: 'OFF004' });
  });

  it('leaves the where clause untouched for officer/supervisor tier', () => {
    const base = { status: 'verified' };
    expect(scopeToOfficer(base, { sub: 'OFF001', role: 'Admissions Officer' })).toEqual(base);
    expect(scopeToOfficer(base, { sub: 'OFF005', role: 'Admissions Supervisor' })).toEqual(base);
  });
});
