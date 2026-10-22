import { describe, it, expect } from 'vitest';
import { getOfficerTier, scopeToOfficer, isSupervisor, canSeeAll } from './rbac.js';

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
  it('scopes junior officers to their own applicants', () => {
    const where = scopeToOfficer({ status: 'verified' }, { sub: 'OFF004', role: 'Junior Admissions Officer' });
    expect(where).toEqual({ status: 'verified', officerRefId: 'OFF004' });
  });

  it('scopes ordinary and senior officers to their own applicants', () => {
    expect(scopeToOfficer({}, { sub: 'OFF002', role: 'Admissions Officer' })).toEqual({ officerRefId: 'OFF002' });
    expect(scopeToOfficer({}, { sub: 'OFF001', role: 'Senior Admissions Officer' })).toEqual({ officerRefId: 'OFF001' });
  });

  it('leaves the where clause untouched for supervisors', () => {
    const base = { status: 'verified' };
    expect(scopeToOfficer(base, { sub: 'OFF005', role: 'Admissions Supervisor' })).toEqual(base);
  });
});

describe('isSupervisor / canSeeAll', () => {
  it('only supervisors may decide cases and see everything', () => {
    expect(isSupervisor({ role: 'Admissions Supervisor' })).toBe(true);
    expect(canSeeAll({ role: 'Admissions Supervisor' })).toBe(true);
    expect(isSupervisor({ role: 'Admissions Officer' })).toBe(false);
    expect(canSeeAll({ role: 'Junior Admissions Officer' })).toBe(false);
  });
});
