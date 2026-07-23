export const gradeLabels = {
  A1: 'Distinction', A: 'Distinction',
  B2: 'Very Good', B3: 'Good', B: 'Very Good',
  C4: 'Credit', C5: 'Credit', C6: 'Credit', C: 'Credit',
  D7: 'Pass', D: 'Pass',
  E8: 'Fail', F9: 'Fail', F: 'Fail',
};

export function isCredit(grade) {
  return ['A1', 'A', 'B2', 'B3', 'B', 'C4', 'C5', 'C6', 'C'].includes(grade);
}

/** Tier a grade into a semantic bucket for styling (distinction / credit / weak). */
export function gradeTier(grade) {
  if (grade === 'A1' || grade === 'A') return 'top';
  if (isCredit(grade)) return 'credit';
  return 'weak';
}
