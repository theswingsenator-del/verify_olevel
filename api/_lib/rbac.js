/** Derives an access tier from an officer's free-text display role. */
export function getOfficerTier(role) {
  if (!role) return 'officer';
  if (/junior/i.test(role)) return 'junior';
  if (/supervisor/i.test(role)) return 'supervisor';
  return 'officer';
}

/** Supervisors see everything; junior and ordinary officers only see applicants assigned to them. */
export function canSeeAll(officer) {
  return getOfficerTier(officer.role) === 'supervisor';
}

export function scopeToOfficer(where, officer) {
  if (canSeeAll(officer)) return where;
  return { ...where, officerRefId: officer.sub };
}

/** Only supervisors may decide flagged cases and manage officer accounts. */
export function isSupervisor(officer) {
  return getOfficerTier(officer.role) === 'supervisor';
}
