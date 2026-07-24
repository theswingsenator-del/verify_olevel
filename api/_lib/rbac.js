/** Derives an access tier from an officer's free-text display role. */
export function getOfficerTier(role) {
  if (!role) return 'officer';
  if (/junior/i.test(role)) return 'junior';
  if (/supervisor/i.test(role)) return 'supervisor';
  return 'officer';
}

/** Junior officers are scoped to applicants assigned to them; everyone else sees all. */
export function scopeToOfficer(where, officer) {
  if (getOfficerTier(officer.role) !== 'junior') return where;
  return { ...where, officerRefId: officer.sub };
}
