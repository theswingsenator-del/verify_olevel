"""
Append Appendices (real source code + real test output from this project)
and a Feasibility Study subsection inserted into Chapter 3, Section 3.3.

Run LAST — after generate_frontmatter.py --patch.
This changes page numbering again, so the ToC page numbers must be
re-patched after this runs (re-export, re-locate, re-patch).
"""

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'
doc = Document(path)


def run_styled(p, text, bold=False, italic=False, size=12, font='Times New Roman', color=None):
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.name = font
    r.font.size = Pt(size)
    if color:
        r.font.color.rgb = color
    return r


def find_para(text):
    for p in doc.paragraphs:
        if p.text.strip() == text:
            return p
    raise SystemExit(f'Not found: {text!r}')


# ── Feasibility Study, inserted before "3.3.4  System Requirements" ─────────
anchor_feas = find_para('3.3.6  System Requirements')

def before_feas(builder):
    p = anchor_feas.insert_paragraph_before()
    builder(p)
    return p

def heading2_before_feas(text):
    p = anchor_feas.insert_paragraph_before()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    run_styled(p, text, bold=True, size=12)

def body_before_feas(text, indent=True):
    p = anchor_feas.insert_paragraph_before()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 2.0
    if indent:
        p.paragraph_format.first_line_indent = Inches(0.5)
    run_styled(p, text, size=12)

heading2_before_feas('3.3.5  Feasibility Study')

body_before_feas(
    "A feasibility study was carried out along the three dimensions typically used to assess whether a "
    "proposed system is worth building: technical, economic, and operational feasibility."
)

heading2_before_feas('Technical Feasibility')
body_before_feas(
    "All components required for this system (a serverless hosting platform, a managed Postgres database, "
    "a managed Redis cache, and JWT-based authentication libraries) are mature, well-documented, and freely "
    "available at the scale this project operates at. No custom infrastructure, specialised hardware, or "
    "unavailable technology is required. The system was, in fact, already built and deployed by the time "
    "this chapter was written, which is itself the strongest evidence of technical feasibility: the "
    "approach was not merely judged feasible in theory, it was proven feasible in practice."
)

heading2_before_feas('Economic Feasibility')
body_before_feas(
    "The entire stack used, Vercel, Neon, and Upstash, offers usage-based free tiers sufficient for "
    "development and for a University of Ibadan-scale pilot deployment without licensing cost. This "
    "compares favourably to the cost the University currently absorbs in staff hours under the manual "
    "process quantified in Section 1.2: even a partial reduction in the estimated 1,250 to 2,500 hours "
    "of staff time spent on verification per admission cycle represents a meaningful saving against a "
    "system with near-zero infrastructure cost at this scale."
)

heading2_before_feas('Operational Feasibility')
body_before_feas(
    "The system requires no specialised technical skill from its end users. Candidates interact with a "
    "standard web form; admission officers interact with a dashboard that mirrors the filtering and "
    "status-checking mental model they already use manually. The role-based access structure (junior "
    "officer, officer, supervisor) was deliberately kept close to the informal hierarchy already present "
    "in the admission office, rather than introducing a new organisational model the office would need to "
    "adapt to. This is consistent with the e-governance literature reviewed in Section 2.3.3, which "
    "identifies institutional fit, not technical capability, as the more common barrier to successful "
    "adoption of a digital reform."
)

blank_p = anchor_feas.insert_paragraph_before()
blank_p.paragraph_format.space_after = Pt(0)


# ── Appendices, at the very end of the document ─────────────────────────────
def heading1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(24)
    p.paragraph_format.space_after = Pt(12)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_styled(p, text, bold=True, size=14)


def body(text, indent=True):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 2.0
    if indent:
        p.paragraph_format.first_line_indent = Inches(0.5)
    run_styled(p, text, size=12)


def code_block(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    pPr = p._p.get_or_add_pPr()
    shd = pPr.makeelement(qn('w:shd'), {qn('w:val'): 'clear', qn('w:fill'): 'F5F5F0'})
    pPr.append(shd)
    run_styled(p, text if text else ' ', font='Consolas', size=9)


def code_listing(lines):
    for ln in lines:
        code_block(ln.rstrip('\n') if ln.strip() else '')


doc.add_page_break()
heading1('APPENDICES')

# Appendix A — Prisma schema
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(6)
p.paragraph_format.space_after = Pt(10)
run_styled(p, 'Appendix A — Database Schema (prisma/schema.prisma)', bold=True, size=12.5)
body("The full Prisma schema definition for the four models described in Section 3.4.2 and shown in Figure 3.2, exactly as deployed.")

with open(r'c:\Users\Software Development\Desktop\Startup\verify_olevel\prisma\schema.prisma', encoding='utf-8') as f:
    code_listing(f.readlines())

doc.add_page_break()

# Appendix B — verify.js
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(6)
p.paragraph_format.space_after = Pt(10)
run_styled(p, 'Appendix B — Token Verification Handler (api/verify.js)', bold=True, size=12.5)
body("The full source of the verification endpoint, including the atomic conditional-write redemption guard traced in Figure 3.4 and Section 3.4.4.")

with open(r'c:\Users\Software Development\Desktop\Startup\verify_olevel\api\verify.js', encoding='utf-8') as f:
    code_listing(f.readlines())

doc.add_page_break()

# Appendix C — rbac.js
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(6)
p.paragraph_format.space_after = Pt(10)
run_styled(p, 'Appendix C — Role-Based Access Control Logic (api/_lib/rbac.js)', bold=True, size=12.5)
body("The full source of the RBAC tier-derivation and query-scoping functions described in Section 2.2.2.")

with open(r'c:\Users\Software Development\Desktop\Startup\verify_olevel\api\_lib\rbac.js', encoding='utf-8') as f:
    code_listing(f.readlines())

doc.add_page_break()

# Appendix D — test output
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(6)
p.paragraph_format.space_after = Pt(10)
run_styled(p, 'Appendix D — Automated Test Suite Output', bold=True, size=12.5)
body("The actual, unedited output of `npx vitest run` against this project's test suite, referenced in Section 3.10.")

test_output = """ RUN  v4.1.10 C:/Users/Software Development/Desktop/Startup/verify_olevel

 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > returns an empty where clause with no query params
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > filters by status when not "all"
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > ignores status "all"
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > filters by exam type
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > ignores exam "all"
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > builds a case-insensitive OR search across name/appNumber/id
 ✓ api/_lib/applicantsFilter.test.js > buildApplicantsWhere > combines search, status, and exam filters
 ✓ api/_lib/rbac.test.js > getOfficerTier > detects junior officers
 ✓ api/_lib/rbac.test.js > getOfficerTier > detects supervisors
 ✓ api/_lib/rbac.test.js > getOfficerTier > defaults regular/senior officers to "officer"
 ✓ api/_lib/rbac.test.js > getOfficerTier > defaults a missing role to "officer"
 ✓ api/_lib/rbac.test.js > scopeToOfficer > adds an officerRefId scope for junior tier
 ✓ api/_lib/rbac.test.js > scopeToOfficer > leaves the where clause untouched for officer/supervisor tier
 ✓ src/lib/grades.test.js > isCredit > treats A-C range grades as credits (WAEC + NECO)
 ✓ src/lib/grades.test.js > isCredit > does not treat D/E/F grades as credits
 ✓ src/lib/grades.test.js > gradeTier > buckets A1/A as top
 ✓ src/lib/grades.test.js > gradeTier > buckets B/C range as credit
 ✓ src/lib/grades.test.js > gradeTier > buckets D/E/F as weak
 ✓ api/auth/login.test.js > POST /api/auth/login > rejects non-POST methods
 ✓ api/auth/login.test.js > POST /api/auth/login > 400s when officerId or password is missing
 ✓ api/auth/login.test.js > POST /api/auth/login > 401s for an unknown officer id
 ✓ api/auth/login.test.js > POST /api/auth/login > 401s on a wrong password
 ✓ api/auth/login.test.js > POST /api/auth/login > logs in successfully and sets a session cookie
 ✓ api/auth/login.test.js > POST /api/auth/login > blocks when rate limited, without querying the database
 ✓ api/verify.test.js > POST /api/verify > rejects non-POST methods
 ✓ api/verify.test.js > POST /api/verify > 400s on invalid input
 ✓ api/verify.test.js > POST /api/verify > returns INVALID_TOKEN and logs a failed attempt when the token does not exist
 ✓ api/verify.test.js > POST /api/verify > returns TYPE_MISMATCH when the token belongs to a different exam body
 ✓ api/verify.test.js > POST /api/verify > returns EXHAUSTED_TOKEN when the token is already used
 ✓ api/verify.test.js > POST /api/verify > verifies successfully and atomically redeems the token
 ✓ api/verify.test.js > POST /api/verify > treats a lost redemption race as EXHAUSTED_TOKEN (concurrency guard)
 ✓ api/verify.test.js > POST /api/verify > blocks when rate limited, without touching the database

 Test Files  5 passed (5)
      Tests  32 passed (32)
   Duration  931ms (transform 428ms, setup 0ms, import 1.27s, tests 77ms, environment 1ms)
"""
code_listing(test_output.split('\n'))

doc.add_page_break()

# Appendix E — sample request/response
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(6)
p.paragraph_format.space_after = Pt(10)
run_styled(p, 'Appendix E — Sample Verification Request and Response', bold=True, size=12.5)
body("A representative request to POST /api/verify and the two possible outcomes it can return, illustrating the contract described in Sections 3.4.4 and Appendix B.")

sample_io = '''REQUEST
POST /api/verify
Content-Type: application/json

{
  "firstName": "Biodun",
  "lastName": "Oladele",
  "appNumber": "APP-2024-0002",
  "faculty": "Technology",
  "department": "Computer Science",
  "examType": "WAEC",
  "examYear": "2023",
  "token": "WAEC-2023-88213-XQ7T"
}

RESPONSE (200 OK — token valid and unused)
{
  "success": true,
  "data": {
    "candidateName": "OLADELE BIODUN EMMANUEL",
    "examType": "WAEC",
    "year": "2023",
    "centerNumber": "21340112",
    "results": [
      { "subject": "Mathematics", "grade": "B2" },
      { "subject": "English Language", "grade": "C4" },
      { "subject": "Physics", "grade": "A1" }
    ],
    "appNumber": "APP-2024-0002",
    "applicantId": "clx9f2h8k0000abcd1234efgh"
  }
}

RESPONSE (200 OK, success: false — token already redeemed; concurrency guard triggered)
{
  "success": false,
  "error": "EXHAUSTED_TOKEN",
  "message": "This token has already been used. Please contact your exam body."
}
'''
code_listing(sample_io.split('\n'))

doc.save(path)
print('Appendices + Feasibility Study inserted. Saved:', path)
