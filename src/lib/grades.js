export const gradeLabels = {
  A1: 'Distinction', A: 'Distinction',
  B2: 'Very Good', B3: 'Good', B: 'Very Good',
  C4: 'Credit', C5: 'Credit', C6: 'Credit', C: 'Credit',
  D7: 'Pass', E8: 'Pass', D: 'Pass',
  F9: 'Fail', F: 'Fail',
};

const norm = (g) => String(g ?? '').trim().toUpperCase();

export function isCredit(grade) {
  return ['A1', 'A', 'B2', 'B3', 'B', 'C4', 'C5', 'C6', 'C'].includes(norm(grade));
}

/** Tier a grade into a semantic bucket for styling (distinction / credit / weak). */
export function gradeTier(grade) {
  if (norm(grade) === 'A1' || norm(grade) === 'A') return 'top';
  if (isCredit(grade)) return 'credit';
  return 'weak';
}
