// Bulk-generates realistic historical applicant volume on top of the
// hand-crafted "story" applicants seeded by seed.js. Run after seed.js.
// Usage: node --env-file=.env.local prisma/seed-scale.js
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client.ts';

neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const prisma = new PrismaClient({ adapter });

const TARGET_TOTAL = 5437;

const FIRST_NAMES_M = [
  'Adewale', 'Oluwaseun', 'Emeka', 'Chukwudi', 'Ibrahim', 'Musa', 'Segun', 'Tunde',
  'Chidi', 'Kayode', 'Femi', 'Yusuf', 'Aliyu', 'Babatunde', 'Chinedu', 'Emmanuel',
  'Damilola', 'Kunle', 'Nnamdi', 'Suleiman', 'Abdullahi', 'Gbenga', 'Olumide',
  'Ikechukwu', 'Sani', 'Wale', 'Chibuzor', 'Adekunle', 'Uche', 'Bashir', 'Rotimi',
  'Obinna', 'Lekan', 'Ismail', 'Anthony', 'Michael', 'Daniel', 'Samuel', 'David',
  'Peter', 'Victor', 'Kingsley', 'Godwin', 'Friday', 'Chidozie', 'Abiodun',
];
const FIRST_NAMES_F = [
  'Chidinma', 'Ngozi', 'Aisha', 'Fatimah', 'Blessing', 'Grace', 'Amina', 'Halima',
  'Funmilayo', 'Bukola', 'Yetunde', 'Adaeze', 'Chiamaka', 'Zainab', 'Hauwa',
  'Folake', 'Temitope', 'Ifeoma', 'Nkechi', 'Rukayat', 'Kudirat', 'Modupe',
  'Oluchi', 'Chinwe', 'Adaobi', 'Ronke', 'Aminat', 'Khadija', 'Maryam',
  'Titilayo', 'Omolara', 'Nneka', 'Comfort', 'Patience', 'Mercy', 'Precious',
  'Amaka', 'Ejiro', 'Success', 'Blessing', 'Faith', 'Joy',
];
const LAST_NAMES = [
  'Okonkwo', 'Adeyemi', 'Ibrahim', 'Eze', 'Bello', 'Nwachukwu', 'Okafor', 'Abubakar',
  'Ogundimu', 'Fashola', 'Balogun', 'Chukwu', 'Yusuf', 'Mohammed', 'Adewale',
  'Nwosu', 'Uche', 'Suleiman', 'Danjuma', 'Okoro', 'Afolabi', 'Ojo', 'Lawal',
  'Ahmed', 'Musa', 'Obi', 'Onwuka', 'Ekwueme', 'Adisa', 'Sanni', 'Aliyu',
  'Ogunleye', 'Nwankwo', 'Ude', 'Yakubu', 'Garba', 'Usman', 'Adegoke', 'Oyelaran',
  'Igwe', 'Chikezie', 'Adamu', 'Ibekwe', 'Olawale', 'Salisu', 'Ogbonna', 'Ikpe',
  'Adebisi', 'Etim',
];

const FACULTIES = [
  { faculty: 'Engineering', code: 'ENG', departments: ['Computer Engineering', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering'] },
  { faculty: 'Science', code: 'SCI', departments: ['Physics', 'Chemistry', 'Biochemistry', 'Microbiology'] },
  { faculty: 'Arts', code: 'ART', departments: ['Arabic & Islamic Studies', 'English', 'History', 'Linguistics'] },
  { faculty: 'Social Sciences', code: 'SOC', departments: ['Economics', 'Political Science', 'Sociology', 'Psychology'] },
  { faculty: 'Education', code: 'EDU', departments: ['Education & Biology', 'Education & Mathematics', 'Guidance & Counselling'] },
  { faculty: 'Law', code: 'LAW', departments: ['Law'] },
  { faculty: 'Medicine', code: 'MED', departments: ['Medicine & Surgery', 'Nursing', 'Physiotherapy', 'Pharmacy'] },
  { faculty: 'Agriculture', code: 'AGR', departments: ['Agronomy', 'Animal Science', 'Forestry'] },
  { faculty: 'Veterinary Medicine', code: 'VET', departments: ['Veterinary Medicine'] },
  { faculty: 'Environmental Design', code: 'EVD', departments: ['Architecture', 'Estate Management', 'Urban & Regional Planning'] },
  { faculty: 'Technology', code: 'TEC', departments: ['Computer Science', 'Information Technology'] },
  { faculty: 'Management Sciences', code: 'MGT', departments: ['Accounting', 'Business Administration'] },
  { faculty: 'Clinical Sciences', code: 'CLS', departments: ['Radiography', 'Medical Laboratory Science'] },
  { faculty: 'Basic Medical Sciences', code: 'BMS', departments: ['Anatomy', 'Physiology'] },
];

const WAEC_SUBJECTS = [
  'English Language', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Further Mathematics', 'Geography', 'Economics', 'Literature in English',
  'Government', 'Agric Science', 'Computer Science', 'Civic Education',
  'Yoruba', 'Christian Religious Studies', 'Commerce',
];
const NECO_SUBJECTS = [
  'English Language', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Hausa', 'Islamic Studies', 'Economics', 'Civic Education', 'Geography',
  'Yoruba', 'Government', 'Accounting',
];
const WAEC_GRADES = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'];
const NECO_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'];
// Weighted toward credits — plausible for a system that mostly processes legitimate results.
const GRADE_WEIGHTS = [3, 5, 5, 6, 6, 5, 3, 1, 1];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function weightedPick(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomResults(examType) {
  const subjects = examType === 'WAEC' ? WAEC_SUBJECTS : NECO_SUBJECTS;
  const grades = examType === 'WAEC' ? WAEC_GRADES : NECO_GRADES;
  const weights = examType === 'WAEC' ? GRADE_WEIGHTS : GRADE_WEIGHTS.slice(0, grades.length);
  const count = 8 + Math.floor(Math.random() * 2); // 8-9 subjects
  const chosen = [...subjects].sort(() => Math.random() - 0.5).slice(0, count);
  return chosen.map((subject) => ({ subject, grade: weightedPick(grades, weights) }));
}

function randomSubmittedAt() {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  let daysAgo;
  if (Math.random() < 0.8) {
    // Recent bias: skews toward 0, up to ~90 days.
    daysAgo = Math.floor(Math.pow(Math.random(), 2) * 90);
  } else {
    // Older tail: 90-180 days back, for the "been running a while" feel.
    daysAgo = 90 + Math.floor(Math.random() * 90);
  }
  return new Date(now - daysAgo * dayMs - Math.floor(Math.random() * dayMs));
}

function randomToken() {
  // WAEC PIN and NECO Token are both real-world 12-digit numeric strings.
  let digits = '';
  for (let i = 0; i < 12; i++) digits += Math.floor(Math.random() * 10);
  return digits;
}

const JAMB_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function randomJambRegNumber(year) {
  // Real JAMB Registration Number shape: YYYY + 8 digits + 2 letters, e.g. 202412345678EG
  let digits = '';
  for (let i = 0; i < 8; i++) digits += Math.floor(Math.random() * 10);
  const l1 = JAMB_LETTERS[Math.floor(Math.random() * 26)];
  const l2 = JAMB_LETTERS[Math.floor(Math.random() * 26)];
  return `${year}${digits}${l1}${l2}`;
}

const OFFICER_IDS = ['OFF001', 'OFF002', 'OFF003', 'OFF004', 'OFF005'];
const YEARS = ['2021', '2022', '2023', '2024'];

async function main() {
  const existing = await prisma.applicant.count();
  const toGenerate = TARGET_TOTAL - existing;
  if (toGenerate <= 0) {
    console.log(`Already at or above target (${existing} existing >= ${TARGET_TOTAL}). Nothing to do.`);
    return;
  }
  console.log(`Generating ${toGenerate} applicants (existing: ${existing}, target: ${TARGET_TOTAL})...`);

  const BATCH_SIZE = 1000;
  let seq = existing + 1;
  let created = 0;

  while (created < toGenerate) {
    const batchCount = Math.min(BATCH_SIZE, toGenerate - created);
    const rows = [];

    for (let i = 0; i < batchCount; i++) {
      const isFemale = Math.random() < 0.5;
      const first = pick(isFemale ? FIRST_NAMES_F : FIRST_NAMES_M);
      const last = pick(LAST_NAMES);
      const name = `${first} ${last}`;
      const fac = pick(FACULTIES);
      const department = pick(fac.departments);
      const examType = Math.random() < 0.7 ? 'WAEC' : 'NECO';
      const year = pick(YEARS);
      const appNumber = randomJambRegNumber(year);
      seq++;

      const roll = Math.random();
      let status, results, failReason, officerRefId, verifiedAt;
      if (roll < 0.78) {
        status = 'verified'; results = randomResults(examType); failReason = null;
        officerRefId = pick(OFFICER_IDS);
      } else if (roll < 0.81) {
        status = 'pending'; results = []; failReason = null; officerRefId = null;
      } else if (roll < 0.93) {
        status = 'failed'; results = []; failReason = 'INVALID_TOKEN'; officerRefId = pick(OFFICER_IDS);
      } else {
        status = 'flagged'; results = []; failReason = 'EXHAUSTED_TOKEN'; officerRefId = pick(OFFICER_IDS);
      }

      const submittedAt = randomSubmittedAt();
      verifiedAt = status === 'verified'
        ? new Date(submittedAt.getTime() + (8000 + Math.random() * 12000))
        : null;

      rows.push({
        name, appNumber, faculty: fac.faculty, department,
        examType, year, token: randomToken(),
        status, results, failReason, officerRefId,
        submittedAt, verifiedAt,
      });
    }

    await prisma.applicant.createMany({ data: rows });
    created += batchCount;
    console.log(`  ${created}/${toGenerate} inserted...`);
  }

  console.log(`Done. Total applicants now: ${existing + created}.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
