// ─── Mock WAEC/NECO Token Database ────────────────────────────────────────────
export const mockTokens = {
  // WAEC Tokens
  'WAEC-2024-A1B2C3D4E5': {
    type: 'WAEC',
    year: '2024',
    candidateName: 'Adewale Ogundimu',
    centerNumber: 'LA001',
    results: [
      { subject: 'English Language', grade: 'A1' },
      { subject: 'Mathematics', grade: 'B2' },
      { subject: 'Physics', grade: 'B3' },
      { subject: 'Chemistry', grade: 'C4' },
      { subject: 'Biology', grade: 'B2' },
      { subject: 'Further Mathematics', grade: 'C5' },
      { subject: 'Geography', grade: 'C4' },
      { subject: 'Economics', grade: 'B3' },
      { subject: 'Literature in English', grade: 'C6' },
    ],
    isUsed: false,
  },
  'WAEC-2024-F6G7H8I9J0': {
    type: 'WAEC',
    year: '2024',
    candidateName: 'Chidinma Okonkwo',
    centerNumber: 'IM002',
    results: [
      { subject: 'English Language', grade: 'A1' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'A1' },
      { subject: 'Chemistry', grade: 'B2' },
      { subject: 'Biology', grade: 'A1' },
      { subject: 'Further Mathematics', grade: 'B2' },
      { subject: 'Computer Science', grade: 'A1' },
      { subject: 'Economics', grade: 'B3' },
      { subject: 'Civic Education', grade: 'B2' },
    ],
    isUsed: false,
  },
  'WAEC-2023-K1L2M3N4O5': {
    type: 'WAEC',
    year: '2023',
    candidateName: 'Emeka Nwachukwu',
    centerNumber: 'EN003',
    results: [
      { subject: 'English Language', grade: 'B2' },
      { subject: 'Mathematics', grade: 'C4' },
      { subject: 'Agric Science', grade: 'C5' },
      { subject: 'Biology', grade: 'C4' },
      { subject: 'Chemistry', grade: 'D7' },
      { subject: 'Geography', grade: 'C6' },
      { subject: 'Economics', grade: 'C5' },
      { subject: 'Yoruba', grade: 'B3' },
      { subject: 'Civic Education', grade: 'C4' },
    ],
    isUsed: false,
  },
  'WAEC-2024-EXHAUSTED': {
    type: 'WAEC',
    year: '2024',
    isUsed: true,
  },
  // NECO Tokens
  'NECO-2024-X1Y2Z3A4B5': {
    type: 'NECO',
    year: '2024',
    candidateName: 'Fatimah Ibrahim',
    centerNumber: 'KN001',
    results: [
      { subject: 'English Language', grade: 'A' },
      { subject: 'Mathematics', grade: 'B' },
      { subject: 'Physics', grade: 'B' },
      { subject: 'Chemistry', grade: 'C' },
      { subject: 'Biology', grade: 'A' },
      { subject: 'Hausa', grade: 'A' },
      { subject: 'Islamic Studies', grade: 'A' },
      { subject: 'Economics', grade: 'B' },
      { subject: 'Civic Education', grade: 'B' },
    ],
    isUsed: false,
  },
  'NECO-2023-C6D7E8F9G0': {
    type: 'NECO',
    year: '2023',
    candidateName: 'Oluwaseun Adeyemi',
    centerNumber: 'OY002',
    results: [
      { subject: 'English Language', grade: 'B' },
      { subject: 'Mathematics', grade: 'C' },
      { subject: 'Chemistry', grade: 'C' },
      { subject: 'Physics', grade: 'D' },
      { subject: 'Biology', grade: 'C' },
      { subject: 'Yoruba', grade: 'B' },
      { subject: 'Economics', grade: 'C' },
      { subject: 'Geography', grade: 'C' },
      { subject: 'Civic Education', grade: 'B' },
    ],
    isUsed: false,
  },
};

// ─── Mock Admission Officers ───────────────────────────────────────────────────
export const mockOfficers = [
  { id: 'OFF001', name: 'Dr. Taiwo Adeyemi', role: 'Senior Admissions Officer', avatar: 'TA', password: 'officer123' },
  { id: 'OFF002', name: 'Mrs. Ngozi Okonkwo', role: 'Admissions Officer', avatar: 'NO', password: 'officer123' },
  { id: 'OFF003', name: 'Mr. Aliyu Ibrahim', role: 'Admissions Officer', avatar: 'AI', password: 'officer123' },
  { id: 'OFF004', name: 'Miss Blessing Eze', role: 'Junior Admissions Officer', avatar: 'BE', password: 'officer123' },
  { id: 'OFF005', name: 'Mr. Segun Fashola', role: 'Admissions Supervisor', avatar: 'SF', password: 'officer123' },
];

// ─── Mock Applicants (Pre-seeded for Dashboard) ───────────────────────────────
export const mockApplicants = [
  {
    id: 'APP-2024-0001',
    name: 'Adewale Ogundimu',
    appNumber: 'UI/2024/ENG/001',
    faculty: 'Engineering',
    department: 'Computer Engineering',
    examType: 'WAEC',
    year: '2024',
    token: 'WAEC-2024-A1B2C3D4E5',
    status: 'verified',
    submittedAt: '2024-03-01T08:34:00Z',
    verifiedAt: '2024-03-01T08:34:12Z',
    officerRef: 'OFF001',
    results: [
      { subject: 'English Language', grade: 'A1' },
      { subject: 'Mathematics', grade: 'B2' },
      { subject: 'Physics', grade: 'B3' },
      { subject: 'Chemistry', grade: 'C4' },
      { subject: 'Biology', grade: 'B2' },
      { subject: 'Further Mathematics', grade: 'C5' },
      { subject: 'Geography', grade: 'C4' },
      { subject: 'Economics', grade: 'B3' },
      { subject: 'Literature in English', grade: 'C6' },
    ],
  },
  {
    id: 'APP-2024-0002',
    name: 'Chidinma Okonkwo',
    appNumber: 'UI/2024/SCI/002',
    faculty: 'Science',
    department: 'Physics',
    examType: 'WAEC',
    year: '2024',
    token: 'WAEC-2024-F6G7H8I9J0',
    status: 'verified',
    submittedAt: '2024-03-02T09:10:00Z',
    verifiedAt: '2024-03-02T09:10:08Z',
    officerRef: 'OFF002',
    results: [
      { subject: 'English Language', grade: 'A1' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'A1' },
      { subject: 'Chemistry', grade: 'B2' },
      { subject: 'Biology', grade: 'A1' },
      { subject: 'Further Mathematics', grade: 'B2' },
      { subject: 'Computer Science', grade: 'A1' },
      { subject: 'Economics', grade: 'B3' },
      { subject: 'Civic Education', grade: 'B2' },
    ],
  },
  {
    id: 'APP-2024-0003',
    name: 'Fatimah Ibrahim',
    appNumber: 'UI/2024/ART/003',
    faculty: 'Arts',
    department: 'Arabic & Islamic Studies',
    examType: 'NECO',
    year: '2024',
    token: 'NECO-2024-X1Y2Z3A4B5',
    status: 'verified',
    submittedAt: '2024-03-02T10:45:00Z',
    verifiedAt: '2024-03-02T10:45:15Z',
    officerRef: 'OFF003',
    results: [
      { subject: 'English Language', grade: 'A' },
      { subject: 'Mathematics', grade: 'B' },
      { subject: 'Physics', grade: 'B' },
      { subject: 'Chemistry', grade: 'C' },
      { subject: 'Biology', grade: 'A' },
      { subject: 'Hausa', grade: 'A' },
      { subject: 'Islamic Studies', grade: 'A' },
      { subject: 'Economics', grade: 'B' },
      { subject: 'Civic Education', grade: 'B' },
    ],
  },
  {
    id: 'APP-2024-0004',
    name: 'Tunde Bakare',
    appNumber: 'UI/2024/SOC/004',
    faculty: 'Social Sciences',
    department: 'Economics',
    examType: 'WAEC',
    year: '2023',
    token: 'WAEC-2023-INVALID-999',
    status: 'failed',
    submittedAt: '2024-03-03T11:20:00Z',
    verifiedAt: null,
    officerRef: 'OFF001',
    results: [],
    failReason: 'INVALID_TOKEN',
  },
  {
    id: 'APP-2024-0005',
    name: 'Oluwaseun Adeyemi',
    appNumber: 'UI/2024/EDU/005',
    faculty: 'Education',
    department: 'Education & Biology',
    examType: 'NECO',
    year: '2023',
    token: 'NECO-2023-C6D7E8F9G0',
    status: 'verified',
    submittedAt: '2024-03-03T14:05:00Z',
    verifiedAt: '2024-03-03T14:05:20Z',
    officerRef: 'OFF002',
    results: [
      { subject: 'English Language', grade: 'B' },
      { subject: 'Mathematics', grade: 'C' },
      { subject: 'Chemistry', grade: 'C' },
      { subject: 'Physics', grade: 'D' },
      { subject: 'Biology', grade: 'C' },
      { subject: 'Yoruba', grade: 'B' },
      { subject: 'Economics', grade: 'C' },
      { subject: 'Geography', grade: 'C' },
      { subject: 'Civic Education', grade: 'B' },
    ],
  },
  {
    id: 'APP-2024-0006',
    name: 'Aisha Mohammed',
    appNumber: 'UI/2024/LAW/006',
    faculty: 'Law',
    department: 'Law',
    examType: 'WAEC',
    year: '2024',
    token: 'WAEC-2024-EXHAUSTED',
    status: 'flagged',
    submittedAt: '2024-03-04T08:00:00Z',
    verifiedAt: null,
    officerRef: 'OFF004',
    results: [],
    failReason: 'EXHAUSTED_TOKEN',
  },
  {
    id: 'APP-2024-0007',
    name: 'Emeka Nwachukwu',
    appNumber: 'UI/2024/AGR/007',
    faculty: 'Agriculture',
    department: 'Agronomy',
    examType: 'WAEC',
    year: '2023',
    token: 'WAEC-2023-K1L2M3N4O5',
    status: 'verified',
    submittedAt: '2024-03-04T09:30:00Z',
    verifiedAt: '2024-03-04T09:30:10Z',
    officerRef: 'OFF005',
    results: [
      { subject: 'English Language', grade: 'B2' },
      { subject: 'Mathematics', grade: 'C4' },
      { subject: 'Agric Science', grade: 'C5' },
      { subject: 'Biology', grade: 'C4' },
      { subject: 'Chemistry', grade: 'D7' },
      { subject: 'Geography', grade: 'C6' },
      { subject: 'Economics', grade: 'C5' },
      { subject: 'Yoruba', grade: 'B3' },
      { subject: 'Civic Education', grade: 'C4' },
    ],
  },
  {
    id: 'APP-2024-0008',
    name: 'Blessing Okeke',
    appNumber: 'UI/2024/MED/008',
    faculty: 'Medicine',
    department: 'Medicine & Surgery',
    examType: 'WAEC',
    year: '2024',
    token: 'WAEC-2024-PENDING',
    status: 'pending',
    submittedAt: '2024-03-05T07:15:00Z',
    verifiedAt: null,
    officerRef: null,
    results: [],
  },
  {
    id: 'APP-2024-0009',
    name: 'Yusuf Abubakar',
    appNumber: 'UI/2024/SCI/009',
    faculty: 'Science',
    department: 'Chemistry',
    examType: 'NECO',
    year: '2024',
    token: 'NECO-2024-PENDING-002',
    status: 'pending',
    submittedAt: '2024-03-05T08:45:00Z',
    verifiedAt: null,
    officerRef: null,
    results: [],
  },
  {
    id: 'APP-2024-0010',
    name: 'Grace Eze',
    appNumber: 'UI/2024/ENG/010',
    faculty: 'Engineering',
    department: 'Electrical Engineering',
    examType: 'WAEC',
    year: '2023',
    token: 'WAEC-2023-INVALID-456',
    status: 'failed',
    submittedAt: '2024-03-05T10:00:00Z',
    verifiedAt: null,
    officerRef: 'OFF003',
    results: [],
    failReason: 'INVALID_TOKEN',
  },
];

// ─── Grade Color Map ──────────────────────────────────────────────────────────
export const gradeColors = {
  A1: '#00e5a0', A: '#00e5a0',
  B2: '#4ade80', B3: '#4ade80', B: '#4ade80',
  C4: '#facc15', C5: '#facc15', C6: '#facc15', C: '#facc15',
  D7: '#f97316', D: '#f97316',
  E8: '#ef4444', F9: '#ef4444', F: '#ef4444',
};

export const gradeLabels = {
  A1: 'Distinction', A: 'Distinction',
  B2: 'Very Good', B3: 'Good', B: 'Very Good',
  C4: 'Credit', C5: 'Credit', C6: 'Credit', C: 'Credit',
  D7: 'Pass', D: 'Pass',
  E8: 'Fail', F9: 'Fail', F: 'Fail',
};

// ─── Verification Simulation ──────────────────────────────────────────────────
export function simulateVerification(token, examType) {
  return new Promise((resolve) => {
    const delay = 2500 + Math.random() * 1500;
    setTimeout(() => {
      const tokenData = mockTokens[token];
      if (!tokenData) {
        resolve({ success: false, error: 'INVALID_TOKEN', message: 'Token not found in WAEC/NECO database.' });
        return;
      }
      if (tokenData.type !== examType) {
        resolve({ success: false, error: 'TYPE_MISMATCH', message: `Token belongs to ${tokenData.type}, not ${examType}.` });
        return;
      }
      if (tokenData.isUsed) {
        resolve({ success: false, error: 'EXHAUSTED_TOKEN', message: 'This token has already been used. Please contact your exam body.' });
        return;
      }
      // Mark as used (in session only — no real persistence in mock)
      tokenData.isUsed = true;
      resolve({
        success: true,
        data: {
          candidateName: tokenData.candidateName,
          examType: tokenData.type,
          year: tokenData.year,
          centerNumber: tokenData.centerNumber,
          results: tokenData.results,
        },
      });
    }, delay);
  });
}

// ─── Stats ────────────────────────────────────────────────────────────────────
export function getDashboardStats(applicants) {
  const total = applicants.length;
  const verified = applicants.filter(a => a.status === 'verified').length;
  const pending = applicants.filter(a => a.status === 'pending').length;
  const failed = applicants.filter(a => a.status === 'failed').length;
  const flagged = applicants.filter(a => a.status === 'flagged').length;
  return { total, verified, pending, failed, flagged };
}

export const trendData = [
  { date: 'Mar 1', verified: 120, failed: 8, flagged: 3 },
  { date: 'Mar 2', verified: 245, failed: 15, flagged: 7 },
  { date: 'Mar 3', verified: 389, failed: 22, flagged: 11 },
  { date: 'Mar 4', verified: 520, failed: 30, flagged: 14 },
  { date: 'Mar 5', verified: 678, failed: 41, flagged: 18 },
  { date: 'Mar 6', verified: 812, failed: 55, flagged: 23 },
  { date: 'Mar 7', verified: 950, failed: 63, flagged: 27 },
];
