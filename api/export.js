import { prisma } from './_lib/db.js';
import { requireOfficer } from './_lib/auth.js';
import { buildApplicantsWhere } from './_lib/applicantsFilter.js';
import { scopeToOfficer } from './_lib/rbac.js';

function csvEscape(value) {
  let s = String(value ?? '');
  // Neutralise spreadsheet formulas (=, +, -, @) so exported names can't run in Excel.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default requireOfficer(async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const where = scopeToOfficer(buildApplicantsWhere(req.query), req.officer);
  const applicants = await prisma.applicant.findMany({ where, orderBy: { submittedAt: 'desc' } });

  const header = ['ID', 'Name', 'JAMB Reg No', 'Faculty', 'Exam Type', 'Year', 'Status', 'Submitted At'];
  const rows = applicants.map((a) => [
    a.id, a.name, a.appNumber, a.faculty ?? '', a.examType, a.year, a.status, a.submittedAt.toISOString(),
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="applicants.csv"');
  res.status(200).send(csv);
});
