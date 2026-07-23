export function buildApplicantsWhere(query = {}) {
  const { search, status, exam } = query;
  const where = {};
  if (status && status !== 'all') where.status = status;
  if (exam && exam !== 'all') where.examType = exam;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { appNumber: { contains: search, mode: 'insensitive' } },
      { id: { contains: search, mode: 'insensitive' } },
    ];
  }
  return where;
}
