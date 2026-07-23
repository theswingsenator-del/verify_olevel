import { requireOfficer } from '../_lib/auth.js';

export default requireOfficer((req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const { sub, name, role, avatar } = req.officer;
  res.status(200).json({ id: sub, name, role, avatar });
});
