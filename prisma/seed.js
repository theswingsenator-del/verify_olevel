import bcrypt from 'bcryptjs';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client.ts';
import { checkRequirement } from '../api/_lib/requirements.js';

neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const prisma = new PrismaClient({ adapter });

const officers = [
  { id: 'OFF001', name: 'Dr. Taiwo Adeyemi', role: 'Senior Admissions Officer', avatar: 'TA' },
  { id: 'OFF002', name: 'Mrs. Ngozi Okonkwo', role: 'Admissions Officer', avatar: 'NO' },
  { id: 'OFF003', name: 'Mr. Aliyu Ibrahim', role: 'Admissions Officer', avatar: 'AI' },
  { id: 'OFF004', name: 'Miss Blessing Eze', role: 'Junior Admissions Officer', avatar: 'BE' },
  { id: 'OFF005', name: 'Mr. Segun Fashola', role: 'Admissions Supervisor', avatar: 'SF' },
];

const examTokens = [
  {
    token: '487215039284', type: 'WAEC', year: '2024',
    candidateName: 'Adewale Ogundimu', centerNumber: 'LA001',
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
    token: '512873049561', type: 'WAEC', year: '2024',
    candidateName: 'Biodun Oladele', centerNumber: 'IM002',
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
    token: '639284710562', type: 'WAEC', year: '2023',
    candidateName: 'Emeka Nwachukwu', centerNumber: 'EN003',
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
  { token: '725103948267', type: 'WAEC', year: '2024', isUsed: true },
  // These three match the exact values the candidate portal's "Demo Tokens"
  // buttons autofill (ApplicantPortal.jsx DEMO_TOKENS). They previously
  // pointed at tokens that didn't exist in this table at all, so every demo
  // click returned INVALID_TOKEN regardless of which button was pressed.
  {
    token: 'WAEC-2024-A1B2C3D4E5', type: 'WAEC', year: '2024', isUsed: false,
    candidateName: 'Chidinma Okonkwo', centerNumber: 'OY010',
    results: [
      { subject: 'English Language', grade: 'B2' },
      { subject: 'Mathematics', grade: 'A1' },
      { subject: 'Physics', grade: 'B3' },
      { subject: 'Chemistry', grade: 'C4' },
      { subject: 'Biology', grade: 'C6' },
    ],
  },
  {
    token: 'NECO-2024-X1Y2Z3A4B5', type: 'NECO', year: '2024', isUsed: false,
    candidateName: 'Ifeoma Chukwu', centerNumber: 'EN011',
    results: [
      { subject: 'English Language', grade: 'A' },
      { subject: 'Mathematics', grade: 'B' },
      { subject: 'Economics', grade: 'B' },
      { subject: 'Government', grade: 'C' },
      { subject: 'Literature in English', grade: 'C' },
    ],
  },
  { token: 'WAEC-2024-EXHAUSTED', type: 'WAEC', year: '2024', isUsed: true },
  // WAEC-FAKE-000000000 is deliberately absent: the portal's "Invalid Token"
  // demo button is supposed to hit INVALID_TOKEN, which only works if
  // nothing in this table matches it.
  {
    token: '918273645502', type: 'NECO', year: '2024',
    candidateName: 'Fatimah Ibrahim', centerNumber: 'KN001',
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
    token: '837465920154', type: 'NECO', year: '2023',
    candidateName: 'Oluwaseun Adeyemi', centerNumber: 'OY002',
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
];

const applicants = [
  { id: 'APP-2024-0001', name: 'Adewale Ogundimu', appNumber: '202412345671EG', faculty: 'Engineering', department: 'Computer Engineering', examType: 'WAEC', year: '2024', token: '487215039284', status: 'verified', officerRefId: 'OFF001' },
  { id: 'APP-2024-0002', name: 'Biodun Oladele', appNumber: '202412345672FA', faculty: 'Science', department: 'Physics', examType: 'WAEC', year: '2024', token: '512873049561', status: 'verified', officerRefId: 'OFF002' },
  { id: 'APP-2024-0003', name: 'Fatimah Ibrahim', appNumber: '202412345673GB', faculty: 'Arts', department: 'Arabic & Islamic Studies', examType: 'NECO', year: '2024', token: '918273645502', status: 'verified', officerRefId: 'OFF003' },
  { id: 'APP-2024-0004', name: 'Tunde Bakare', appNumber: '202312345674HC', faculty: 'Social Sciences', department: 'Economics', examType: 'WAEC', year: '2023', token: '100200300999', status: 'failed', officerRefId: 'OFF001', failReason: 'INVALID_TOKEN' },
  { id: 'APP-2024-0005', name: 'Oluwaseun Adeyemi', appNumber: '202312345675ID', faculty: 'Education', department: 'Education & Biology', examType: 'NECO', year: '2023', token: '837465920154', status: 'verified', officerRefId: 'OFF002' },
  { id: 'APP-2024-0006', name: 'Aisha Mohammed', appNumber: '202412345676JE', faculty: 'Law', department: 'Law', examType: 'WAEC', year: '2024', token: '725103948267', status: 'flagged', officerRefId: 'OFF004', failReason: 'EXHAUSTED_TOKEN' },
  { id: 'APP-2024-0007', name: 'Emeka Nwachukwu', appNumber: '202312345677KF', faculty: 'Agriculture', department: 'Agronomy', examType: 'WAEC', year: '2023', token: '639284710562', status: 'verified', officerRefId: 'OFF005' },
  { id: 'APP-2024-0008', name: 'Blessing Okeke', appNumber: '202412345678LG', faculty: 'Medicine', department: 'Medicine & Surgery', examType: 'WAEC', year: '2024', token: '200300400555', status: 'pending' },
  { id: 'APP-2024-0009', name: 'Yusuf Abubakar', appNumber: '202412345679MH', faculty: 'Science', department: 'Chemistry', examType: 'NECO', year: '2024', token: '300400500666', status: 'pending' },
  { id: 'APP-2024-0010', name: 'Grace Eze', appNumber: '202312345680NI', faculty: 'Engineering', department: 'Electrical Engineering', examType: 'WAEC', year: '2023', token: '400500600456', status: 'failed', officerRefId: 'OFF003', failReason: 'INVALID_TOKEN' },
];

// O'Level subject/grade entry requirements. compulsorySubjects must ALL be at
// credit level; optionalSubjects is a pool to pick optionalCount credits from
// on top of that. minCredits is UI's own published rule (5 credits in one
// sitting). Sourced from UI's admissions office page (ui.edu.ng/node/2447,
// English compulsory for all courses, Mathematics for science-based courses
// and Economics) and JAMB's UTME subject-combination brochure, cross-checked
// against multiple independent course listings. Only courses whose real rule
// maps cleanly onto "all of these, plus N credits from this pool" are
// seeded here; a course with a strict either/or compulsory subject (e.g.
// Political Science's "Government or History") is left for a supervisor to
// add by hand, since that shape isn't one this model can express precisely.
const courseRequirements = [
  { courseName: 'Medicine and Surgery', compulsorySubjects: ['English Language', 'Biology', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Nursing', compulsorySubjects: ['English Language', 'Physics', 'Biology', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Pharmacy', compulsorySubjects: ['English Language', 'Biology', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Biochemistry', compulsorySubjects: ['English Language', 'Biology', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Civil Engineering', compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Electrical/Electronics Engineering', compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Mechanical Engineering', compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Agricultural Engineering', compulsorySubjects: ['English Language', 'Mathematics', 'Physics', 'Chemistry'], optionalSubjects: [], optionalCount: 0, minCredits: 5 },
  { courseName: 'Computer Science', compulsorySubjects: ['English Language', 'Mathematics', 'Physics'], optionalSubjects: ['Biology', 'Chemistry', 'Agricultural Science', 'Economics', 'Geography'], optionalCount: 1, minCredits: 5 },
  { courseName: 'Architecture', compulsorySubjects: ['English Language', 'Physics', 'Mathematics'], optionalSubjects: ['Chemistry', 'Geography', 'Fine Art', 'Biology', 'Economics'], optionalCount: 1, minCredits: 5 },
  { courseName: 'Economics', compulsorySubjects: ['English Language', 'Mathematics', 'Economics'], optionalSubjects: ['Government', 'History', 'Geography', 'Literature in English'], optionalCount: 1, minCredits: 5 },
  { courseName: 'Accounting', compulsorySubjects: ['English Language', 'Mathematics', 'Economics'], optionalSubjects: ['Government', 'History', 'Geography', 'Literature in English'], optionalCount: 1, minCredits: 5 },
  { courseName: 'Business Administration', compulsorySubjects: ['English Language', 'Mathematics', 'Economics'], optionalSubjects: ['Government', 'History', 'Geography', 'Literature in English'], optionalCount: 1, minCredits: 5 },
  { courseName: 'Law', compulsorySubjects: ['English Language', 'Literature in English'], optionalSubjects: ['Economics', 'Government', 'History'], optionalCount: 2, minCredits: 5 },
  { courseName: 'Mass Communication', compulsorySubjects: ['English Language', 'Literature in English'], optionalSubjects: ['Economics', 'Government', 'History'], optionalCount: 2, minCredits: 5 },
];

async function main() {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error('Set SEED_PASSWORD (12+ characters) before seeding. It is never stored in the repo.');
  }
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  for (const o of officers) {
    await prisma.officer.upsert({
      where: { id: o.id },
      update: { name: o.name, role: o.role, avatar: o.avatar, passwordHash },
      create: { ...o, passwordHash },
    });
  }

  for (const t of examTokens) {
    await prisma.examToken.upsert({
      where: { token: t.token },
      update: t,
      create: t,
    });
  }

  for (const a of applicants) {
    const source = examTokens.find(t => t.token === a.token);
    await prisma.applicant.upsert({
      where: { id: a.id },
      update: { appNumber: a.appNumber, token: a.token },
      create: {
        ...a,
        results: source?.results ?? [],
        verifiedAt: a.status === 'verified' ? new Date() : null,
      },
    });
  }

  for (const c of courseRequirements) {
    await prisma.courseRequirement.upsert({
      where: { courseName: c.courseName },
      update: c,
      create: c,
    });
  }

  // Demo pairing, so the dashboard shows both outcomes: a genuinely verified
  // token whose candidate does meet the course requirement, and one that is
  // just as genuinely verified but falls short on a specific subject --
  // the distinction the lecturer's feedback was about.
  const demoLinks = [
    { applicantId: 'APP-2024-0001', courseName: 'Computer Science' },
    { applicantId: 'APP-2024-0005', courseName: 'Civil Engineering' },
  ];
  for (const link of demoLinks) {
    const req = await prisma.courseRequirement.findUnique({ where: { courseName: link.courseName } });
    const applicant = await prisma.applicant.findUnique({ where: { id: link.applicantId } });
    if (!req || !applicant?.results?.length) continue;
    const detail = checkRequirement(applicant.results, req);
    await prisma.applicant.update({
      where: { id: link.applicantId },
      data: {
        department: req.courseName,
        courseRequirementId: req.id,
        meetsRequirement: detail.meets,
        requirementDetail: detail,
      },
    });
  }

  console.log(`Seeded ${officers.length} officers, ${examTokens.length} exam tokens, ${applicants.length} applicants, ${courseRequirements.length} course requirements.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
