import { describe, it, expect } from 'vitest';
import { checkRequirement } from './requirements.js';

const engineering = {
  compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'],
  optionalSubjects: [],
  optionalCount: 0,
  minCredits: 5,
};

const computerScience = {
  compulsorySubjects: ['English Language', 'Mathematics', 'Physics'],
  optionalSubjects: ['Biology', 'Chemistry', 'Agricultural Science', 'Economics', 'Geography'],
  optionalCount: 1,
  minCredits: 5,
};

function results(pairs) {
  return pairs.map(([subject, grade]) => ({ subject, grade }));
}

describe('checkRequirement', () => {
  it('passes a candidate who meets every compulsory subject and the credit count', () => {
    const r = checkRequirement(
      results([
        ['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3'], ['Chemistry', 'C4'],
        ['Biology', 'C6'],
      ]),
      engineering,
    );
    expect(r.meets).toBe(true);
    expect(r.compulsoryMet).toBe(true);
    expect(r.creditsMet).toBe(true);
  });

  it('fails a candidate missing one compulsory subject entirely', () => {
    const r = checkRequirement(
      results([['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3']]),
      engineering,
    );
    expect(r.meets).toBe(false);
    expect(r.compulsory.find((c) => c.subject === 'Chemistry').met).toBe(false);
  });

  it('fails a candidate whose compulsory subject grade is below credit', () => {
    const r = checkRequirement(
      results([
        ['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3'], ['Chemistry', 'D7'],
        ['Biology', 'C6'],
      ]),
      engineering,
    );
    expect(r.meets).toBe(false);
    expect(r.compulsory.find((c) => c.subject === 'Chemistry').met).toBe(false);
  });

  it('is case- and whitespace-insensitive when matching subject names', () => {
    const r = checkRequirement(
      results([
        ['english language ', 'B2'], [' MATHEMATICS', 'A1'], ['physics', 'B3'], ['CHEMISTRY', 'C4'],
        ['Biology', 'C6'],
      ]),
      engineering,
    );
    expect(r.meets).toBe(true);
  });

  it('fails when overall credit count is below the minimum, even if compulsory subjects pass', () => {
    const r = checkRequirement(
      results([['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3'], ['Chemistry', 'C4']]),
      engineering,
    );
    expect(r.compulsoryMet).toBe(true);
    expect(r.creditsMet).toBe(false);
    expect(r.meets).toBe(false);
  });

  it('honours an optional-subject pool: passes when enough of the pool is met', () => {
    const r = checkRequirement(
      results([
        ['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3'],
        ['Biology', 'C6'], ['Geography', 'C5'],
      ]),
      computerScience,
    );
    expect(r.optionalMetCount).toBe(2);
    expect(r.optionalMet).toBe(true);
    expect(r.meets).toBe(true);
  });

  it('fails an optional-subject pool when none of the pool is at credit level', () => {
    const r = checkRequirement(
      results([
        ['English Language', 'B2'], ['Mathematics', 'A1'], ['Physics', 'B3'],
        ['Biology', 'D7'], ['Economics', 'F9'],
      ]),
      computerScience,
    );
    expect(r.optionalMet).toBe(false);
    expect(r.meets).toBe(false);
  });

  it('treats a missing subject on the transcript the same as a non-credit grade', () => {
    const r = checkRequirement(results([['English Language', 'A1']]), engineering);
    expect(r.compulsory.find((c) => c.subject === 'Mathematics')).toMatchObject({ grade: null, met: false });
  });
});
