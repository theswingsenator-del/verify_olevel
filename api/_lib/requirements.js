import { isCredit } from '../../src/lib/grades.js';

/**
 * Checks a candidate's O'Level subject/grade results against a course's
 * entry requirement. Mirrors UI's published rule: a credit pass in every
 * compulsory subject, at least `optionalCount` credits from the optional
 * pool, and `minCredits` credit passes overall.
 *
 * Deliberately a pure function, independent of the database, so the rule
 * itself can be tested without a schema or a mocked Prisma client.
 *
 * Known limitation, stated rather than silently ignored: UI accepts five
 * credits at one sitting or six at two sittings. This system verifies one
 * exam-body token (one sitting) per applicant, so it checks the one-sitting
 * rule only; combining two sittings' results is out of scope.
 */
export function checkRequirement(results, requirement) {
  const bySubject = new Map();
  for (const r of results ?? []) {
    if (r?.subject) bySubject.set(normalise(r.subject), r.grade);
  }

  const compulsory = (requirement.compulsorySubjects ?? []).map((subject) => {
    const grade = bySubject.get(normalise(subject));
    return { subject, grade: grade ?? null, met: grade != null && isCredit(grade) };
  });

  const optionalPool = (requirement.optionalSubjects ?? []).map((subject) => {
    const grade = bySubject.get(normalise(subject));
    return { subject, grade: grade ?? null, met: grade != null && isCredit(grade) };
  });
  const optionalMetCount = optionalPool.filter((o) => o.met).length;
  const optionalCount = requirement.optionalCount ?? 0;

  const totalCredits = [...bySubject.values()].filter((grade) => isCredit(grade)).length;

  const compulsoryMet = compulsory.every((c) => c.met);
  const optionalMet = optionalMetCount >= optionalCount;
  const creditsMet = totalCredits >= (requirement.minCredits ?? 5);

  return {
    meets: compulsoryMet && optionalMet && creditsMet,
    compulsory,
    optionalPool,
    optionalRequired: optionalCount,
    optionalMetCount,
    totalCredits,
    minCredits: requirement.minCredits ?? 5,
    compulsoryMet,
    optionalMet,
    creditsMet,
  };
}

function normalise(subject) {
  return String(subject).trim().toLowerCase();
}
