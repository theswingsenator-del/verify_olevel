import { describe, it, expect } from 'vitest';
import { checkRequirement } from './requirements.js';

const scienceReq = {
  compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'],
  optionalSubjects: ['Biology', 'Further Mathematics', 'Geography'],
  optionalCount: 1,
  minCredits: 5,
};

describe('checkRequirement', () => {
  it('passes when all compulsory + enough optional credits', () => {
    const results = [
      { subject: 'English Language', grade: 'B3' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'C4' },
      { subject: 'Chemistry', grade: 'B2' },
      { subject: 'Biology', grade: 'C5' },
    ];
    const r = checkRequirement(results, scienceReq);
    expect(r.meets).toBe(true);
    expect(r.compulsoryMet).toBe(true);
    expect(r.optionalMet).toBe(true);
    expect(r.creditsMet).toBe(true);
    expect(r.totalCredits).toBe(5);
  });

  it('fails when a compulsory subject has a non-credit grade', () => {
    const results = [
      { subject: 'English Language', grade: 'D7' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'C4' },
      { subject: 'Chemistry', grade: 'B2' },
      { subject: 'Biology', grade: 'C5' },
    ];
    const r = checkRequirement(results, scienceReq);
    expect(r.meets).toBe(false);
    expect(r.compulsoryMet).toBe(false);
  });

  it('fails when optional credits are insufficient', () => {
    const results = [
      { subject: 'English Language', grade: 'B3' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'C4' },
      { subject: 'Chemistry', grade: 'B2' },
    ];
    const r = checkRequirement(results, scienceReq);
    expect(r.meets).toBe(false);
    expect(r.optionalMet).toBe(false);
  });

  it('fails when total credits below minimum', () => {
    const results = [
      { subject: 'English Language', grade: 'B3' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'D7' },
      { subject: 'Chemistry', grade: 'F9' },
      { subject: 'Biology', grade: 'C5' },
    ];
    const r = checkRequirement(results, scienceReq);
    expect(r.meets).toBe(false);
    expect(r.creditsMet).toBe(false);
  });

  it('handles case-insensitive subject matching', () => {
    const results = [
      { subject: 'ENGLISH LANGUAGE', grade: 'B3' },
      { subject: 'mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'C4' },
      { subject: 'CHEMISTRY', grade: 'B2' },
      { subject: 'biology', grade: 'C5' },
    ];
    const r = checkRequirement(results, scienceReq);
    expect(r.meets).toBe(true);
  });

  it('handles null or empty results gracefully', () => {
    const r = checkRequirement(null, scienceReq);
    expect(r.meets).toBe(false);
    expect(r.totalCredits).toBe(0);
  });
});
