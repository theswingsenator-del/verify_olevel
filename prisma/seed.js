import bcrypt from 'bcryptjs';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client.ts';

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
    token: 'WAEC-2024-A1B2C3D4E5', type: 'WAEC', year: '2024',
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
    token: 'WAEC-2024-F6G7H8I9J0', type: 'WAEC', year: '2024',
    candidateName: 'Chidinma Okonkwo', centerNumber: 'IM002',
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
    token: 'WAEC-2023-K1L2M3N4O5', type: 'WAEC', year: '2023',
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
  { token: 'WAEC-2024-EXHAUSTED', type: 'WAEC', year: '2024', isUsed: true },
  {
    token: 'NECO-2024-X1Y2Z3A4B5', type: 'NECO', year: '2024',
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
    token: 'NECO-2023-C6D7E8F9G0', type: 'NECO', year: '2023',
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
  { id: 'APP-2024-0001', name: 'Adewale Ogundimu', appNumber: 'UI/2024/ENG/001', faculty: 'Engineering', department: 'Computer Engineering', examType: 'WAEC', year: '2024', token: 'WAEC-2024-A1B2C3D4E5', status: 'verified', officerRefId: 'OFF001' },
  { id: 'APP-2024-0002', name: 'Chidinma Okonkwo', appNumber: 'UI/2024/SCI/002', faculty: 'Science', department: 'Physics', examType: 'WAEC', year: '2024', token: 'WAEC-2024-F6G7H8I9J0', status: 'verified', officerRefId: 'OFF002' },
  { id: 'APP-2024-0003', name: 'Fatimah Ibrahim', appNumber: 'UI/2024/ART/003', faculty: 'Arts', department: 'Arabic & Islamic Studies', examType: 'NECO', year: '2024', token: 'NECO-2024-X1Y2Z3A4B5', status: 'verified', officerRefId: 'OFF003' },
  { id: 'APP-2024-0004', name: 'Tunde Bakare', appNumber: 'UI/2024/SOC/004', faculty: 'Social Sciences', department: 'Economics', examType: 'WAEC', year: '2023', token: 'WAEC-2023-INVALID-999', status: 'failed', officerRefId: 'OFF001', failReason: 'INVALID_TOKEN' },
  { id: 'APP-2024-0005', name: 'Oluwaseun Adeyemi', appNumber: 'UI/2024/EDU/005', faculty: 'Education', department: 'Education & Biology', examType: 'NECO', year: '2023', token: 'NECO-2023-C6D7E8F9G0', status: 'verified', officerRefId: 'OFF002' },
  { id: 'APP-2024-0006', name: 'Aisha Mohammed', appNumber: 'UI/2024/LAW/006', faculty: 'Law', department: 'Law', examType: 'WAEC', year: '2024', token: 'WAEC-2024-EXHAUSTED', status: 'flagged', officerRefId: 'OFF004', failReason: 'EXHAUSTED_TOKEN' },
  { id: 'APP-2024-0007', name: 'Emeka Nwachukwu', appNumber: 'UI/2024/AGR/007', faculty: 'Agriculture', department: 'Agronomy', examType: 'WAEC', year: '2023', token: 'WAEC-2023-K1L2M3N4O5', status: 'verified', officerRefId: 'OFF005' },
  { id: 'APP-2024-0008', name: 'Blessing Okeke', appNumber: 'UI/2024/MED/008', faculty: 'Medicine', department: 'Medicine & Surgery', examType: 'WAEC', year: '2024', token: 'WAEC-2024-PENDING', status: 'pending' },
  { id: 'APP-2024-0009', name: 'Yusuf Abubakar', appNumber: 'UI/2024/SCI/009', faculty: 'Science', department: 'Chemistry', examType: 'NECO', year: '2024', token: 'NECO-2024-PENDING-002', status: 'pending' },
  { id: 'APP-2024-0010', name: 'Grace Eze', appNumber: 'UI/2024/ENG/010', faculty: 'Engineering', department: 'Electrical Engineering', examType: 'WAEC', year: '2023', token: 'WAEC-2023-INVALID-456', status: 'failed', officerRefId: 'OFF003', failReason: 'INVALID_TOKEN' },
];

async function main() {
  const passwordHash = await bcrypt.hash('officer123', 10);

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
      update: {},
      create: {
        ...a,
        results: source?.results ?? [],
        verifiedAt: a.status === 'verified' ? new Date() : null,
      },
    });
  }

  console.log(`Seeded ${officers.length} officers, ${examTokens.length} exam tokens, ${applicants.length} applicants.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
