"""
Generate Chapter 1 (corrected) — VerifyUI Final Year Project
University of Ibadan · Department of Computer Science · 500 Level

Base content: the supervisor-reviewed "Chapter 1 Oladele_supervisor.docx".
Fixes applied per supervisor feedback + project owner instructions:
  - 1.2 Problem Statement consolidated into one flowing statement
    (was fragmented into 1.2.1-1.2.6 numbered sub-problems)
  - WAEC/NECO integration reframed as simulated-now, live-later
    (matches proposal.pptx's own "Simulation Strategy" slide, and reality)
  - Real title page details filled in
  - Trimmed Definition of Terms section added (8 core terms)

Run: python generate_chapter1_v2.py
Output: Chapter1_2_3_VerifyUI.docx (this chapter only, for review;
        chapters 2-3 get appended into the same file afterward)
"""

from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

doc = Document()

section = doc.sections[0]
section.page_width  = Inches(8.5)
section.page_height = Inches(11)
section.left_margin   = Inches(1.5)
section.right_margin  = Inches(1.0)
section.top_margin    = Inches(1.0)
section.bottom_margin = Inches(1.0)


def set_spacing(para, before=0, after=6, line=480):
    pf = para.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line / 240.0  # 240 = single, 360 = 1.5x, 480 = double


def body(text, bold=False, italic=False, indent=False):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=6, line=480)
    if indent:
        p.paragraph_format.first_line_indent = Inches(0.5)
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    return p


def heading1(text):
    p = doc.add_paragraph()
    set_spacing(p, before=24, after=12, line=240)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(14)
    return p


def heading2(text):
    p = doc.add_paragraph()
    set_spacing(p, before=18, after=6, line=240)
    run = p.add_run(text)
    run.bold = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    return p


def blank():
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=0, line=240)
    run = p.add_run('')
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)


def numbered(label, text):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=4, line=480)
    p.paragraph_format.left_indent = Inches(0.5)
    p.paragraph_format.first_line_indent = Inches(-0.4)
    r1 = p.add_run(f'{label}  ')
    r1.bold = True
    r1.font.name = 'Times New Roman'
    r1.font.size = Pt(12)
    r2 = p.add_run(text)
    r2.font.name = 'Times New Roman'
    r2.font.size = Pt(12)
    return p


def definition(term, text):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=6, line=480)
    r1 = p.add_run(f'{term}: ')
    r1.bold = True
    r1.font.name = 'Times New Roman'
    r1.font.size = Pt(12)
    r2 = p.add_run(text)
    r2.font.name = 'Times New Roman'
    r2.font.size = Pt(12)
    return p


def center(text, bold=True, italic=False, size=12, after=6, line=240):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_spacing(p, before=0, after=after, line=line)
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.name = 'Times New Roman'
    run.font.size = Pt(size)
    return p


# ════════════════════════════════════════════════════════════════════════════
# TITLE PAGE
# ════════════════════════════════════════════════════════════════════════════
blank(); blank(); blank()

center('UNIVERSITY OF IBADAN', size=14)
center('FACULTY OF COMPUTING', size=13, after=6)
center('DEPARTMENT OF COMPUTER SCIENCE', size=12, after=24)

blank(); blank()

center(
    "DESIGN AND IMPLEMENTATION OF AN AUTOMATED O'LEVEL RESULTS\n"
    "VERIFICATION SYSTEM FOR UNIVERSITY ADMISSIONS:\n"
    "A CASE STUDY OF THE UNIVERSITY OF IBADAN ADMISSIONS OFFICE",
    size=14, after=18, line=360
)

blank(); blank()

center('A Project Proposal Submitted in Partial Fulfilment of the Requirements\nfor the Award of Bachelor of Science (B.Sc.) Degree in Computer Science',
       bold=False, size=12)

blank(); blank()

center('By', bold=False, italic=True, size=12)
blank()
center('OLADELE EMMANUEL BIODUN', size=12)
center('Matric No: 231221', bold=False, size=12)

blank(); blank()

center('Supervisor: Dr. Abiola', bold=False, size=12)

blank(); blank()

center('2026', bold=False, size=12)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════════════════
# CHAPTER ONE
# ════════════════════════════════════════════════════════════════════════════
heading1('CHAPTER ONE')
blank()
heading1('INTRODUCTION')
blank()

# ── 1.1 Background ──────────────────────────────────────────────────────────
heading2('1.1     Background to the Study')

body(
    "Getting into a Nigerian university is not straightforward. For most candidates, the journey starts "
    "years before they ever submit an application, and it ends at a desk somewhere in an admission office "
    "where a staff member is manually checking whether the O'Level results they submitted are real. This "
    "study looks at that final step, specifically how the University of Ibadan verifies O'Level results, "
    "and what can be done to make the process faster, more reliable, and less prone to errors.",
    indent=True
)

heading2("1.1.1  Overview of the Nigerian Education System and Admission Context")

body(
    "Nigeria's education system follows a 6-3-3-4 structure: six years of primary school, three years of "
    "junior secondary, three years of senior secondary, and four years at the university level. At the end "
    "of senior secondary, students sit for either the West African Senior School Certificate Examination "
    "(WASSCE) conducted by WAEC, or the Senior Secondary Certificate Examination (SSCE) conducted by NECO. "
    "These are what Nigerians refer to as O'Level results. They determine whether a student qualifies for "
    "university admission, and they are the primary academic credential that universities rely on when "
    "screening applicants.",
    indent=True
)

body(
    "The demand for university places in Nigeria far exceeds what is available. Each year, hundreds of "
    "thousands of candidates sit UTME, but only a fraction gain admission. This makes the process "
    "high-stakes for everyone involved. For candidates, admission can change the direction of their lives. "
    "For universities, maintaining a credible and consistent screening process is not optional; it is an "
    "institutional responsibility.",
    indent=True
)

body(
    "The University of Ibadan, established in 1948, is Nigeria's oldest university and remains one of the "
    "most sought-after institutions on the continent. Located in Ibadan, Oyo State, it receives thousands of "
    "applications every admission cycle across its faculties, including Science, Social Sciences, "
    "Technology, Law, Clinical Sciences and Dentistry, and Arts. The volume of applications processed each "
    "year means the admission office carries a significant workload, and O'Level result verification sits "
    "at the heart of that workload. Every applicant must have their results checked. That process, "
    "currently done manually, is where this study focuses.",
    indent=True
)

heading2("1.1.2  O'Level Results Verification as a Core Admission Requirement")

body(
    "O'Level results serve two main purposes in the admission process. First, they are evidence of academic "
    "performance at the secondary level. A student who performs well in their O'Level examinations has "
    "demonstrated that they can handle structured academic work, and there is a reasonable expectation that "
    "this will carry forward into university. Universities use these results not just to check a box, but "
    "as a genuine measure of academic readiness.",
    indent=True
)

body(
    "Second, O'Level results confirm that a candidate meets the minimum subject requirements for their "
    "chosen programme. Science programmes require credits in mathematics and the sciences. Social science "
    "programmes have their own subject requirements. And across all programmes, English Language is "
    "compulsory. Without verified O'Level results, a university has no way of knowing whether a candidate "
    "actually meets these baseline standards.",
    indent=True
)

body(
    "This is also why result forgery is a real concern. Fake scratch cards, manipulated results, and "
    "recycled tokens have all been documented in the Nigerian education system. Admitting a student based "
    "on forged results does not just affect that student; it takes a spot from someone who earned theirs. "
    "The integrity of the verification process is, at its core, a fairness issue.",
    indent=True
)

heading2("1.1.3  Examination Bodies and Result Distribution Methods")

body(
    "WAEC was established in 1952 and serves five West African countries, including Nigeria. NECO was "
    "established in 1999 as a national alternative and has grown to become widely accepted by Nigerian "
    "institutions. Both bodies issue results in two formats: physical scratch cards, which contain a "
    "candidate's registration number and a PIN used to access results online, and digital tokens, which "
    "serve the same function but are distributed electronically. Either format can be submitted for "
    "verification.",
    indent=True
)

body(
    "A scratch card works simply: the candidate scratches off a surface to reveal a PIN, enters that PIN "
    "along with their exam number on the WAEC or NECO portal, and their results are displayed. For "
    "verification purposes, universities use the same process. An admission officer takes the scratch card "
    "submitted by the candidate, accesses the portal, and manually confirms whether the results match what "
    "the candidate claimed in their application.",
    indent=True
)

body(
    "Both WAEC and NECO have made their result portals available online, which means the verification "
    "process does not require physical documents at every step. However, in practice, many candidates still "
    "submit physical scratch cards, and some tokens submitted are already used or expired, creating "
    "additional back-and-forth between the admission office and the candidate. This mix of old and new, "
    "physical and digital, is part of what makes the current process difficult to manage at scale.",
    indent=True
)

heading2('1.1.4  Current Manual Verification Processes in Nigerian Universities')

body(
    "To understand the problem this study addresses, it helps to walk through what actually happens when a "
    "candidate submits their results for verification at the University of Ibadan. A candidate arrives at "
    "the admission office or submits documents through the designated portal. They hand over a WAEC or NECO "
    "scratch card along with their application details. An admission officer takes that scratch card, goes "
    "to the examination body's website, enters the PIN and the candidate's exam number, and checks whether "
    "the result that comes up matches what the candidate wrote in their form. If everything matches, the "
    "officer marks the candidate as verified and moves to the next one. If something does not match, the "
    "officer flags the case and contacts the candidate to resolve it. This is the manual process. It is not "
    "complicated in concept, but it becomes a serious operational challenge when multiplied across thousands "
    "of applicants every session.",
    indent=True
)

body(
    "The University of Ibadan processes over 5,000 applications per admission session. If each verification "
    "takes an average of fifteen minutes, that is over 1,250 hours of staff time, just for this one task. "
    "Admission officers are not doing only this; they are managing correspondence, handling walk-in "
    "queries, and dealing with all the other demands of the admission cycle. The verification backlog "
    "grows, admission decisions get delayed, and candidates keep calling and emailing to ask about their "
    "status.",
    indent=True
)

body(
    "There is also no standardised way of recording what has been verified. Different officers may log "
    "results differently, and there is no central dashboard showing how many verifications are pending or "
    "complete at any given time. One officer might be thorough with cross-checking while another, under "
    "pressure, moves faster and misses something. The process works, but it is fragile, and it is not "
    "built to handle the volumes the University now deals with.",
    indent=True
)

blank()

# ── 1.2 Problem Statement (CONSOLIDATED — single flowing statement) ─────────
heading2('1.2     Statement of the Problem')

body(
    "The O'Level result verification process at the University of Ibadan is entirely manual. Staff check "
    "each submission individually, contact WAEC or NECO portals to confirm results, and record outcomes by "
    "hand. This has worked in the past, but it is not holding up as application numbers rise. With more "
    "than 5,000 applicants per admission session and each verification taking an estimated fifteen to "
    "thirty minutes, the admission office spends between 1,250 and 2,500 hours of staff time per cycle on "
    "verification alone, a workload that grows in direct proportion to application volume and leaves no "
    "room to absorb the spikes that happen during peak periods. It is made heavier by a second problem: "
    "roughly ten to fifteen percent of submissions involve scratch card PINs that have already been "
    "redeemed or have expired, often without the candidate knowing. Because nothing in the current process "
    "checks a token at the point of submission, this only comes to light during verification itself, "
    "sometimes weeks after the candidate applied. At that point the officer has to track the candidate "
    "down, explain the problem, and wait for a replacement, which extends the timeline for that applicant "
    "and adds rework to a process that could have caught the error immediately.",
    indent=True
)

body(
    "Underlying both of these problems is the lack of any real integration between the University's "
    "admission workflow and the result databases kept by WAEC and NECO. Every confirmation depends on an "
    "officer manually cross-checking a scratch card against an examination body's website and typing the "
    "candidate's details in by hand, which is slow and introduces its own errors: a mistyped name or exam "
    "number produces a mismatch that then has to be investigated separately, sometimes after an admission "
    "decision has already been made. On top of this, verification outcomes are tracked informally, through "
    "spreadsheets or paper records that give no single reliable source of truth. If a record is misplaced "
    "or not updated, the office has no way of knowing a gap exists, and a candidate who disputes their "
    "result has no official trail on either side to resolve it. The same lack of centralised records also "
    "means there is no dashboard or report showing, at any point in the cycle, how many candidates have "
    "been verified, how many are pending, or where the process is stuck. This leaves the office unable to "
    "manage its own workload with any precision, and leaves candidates with no visibility into their own "
    "status, so they call and email the office directly, adding more load to an already strained system. "
    "Taken together, these are not separate inconveniences but one systemic failure: a manual process that "
    "worked at a smaller scale can no longer keep up with the volume, accuracy, and accountability the "
    "University of Ibadan's admissions office now needs.",
    indent=True
)

blank()

# ── 1.3 Aim and Objectives ───────────────────────────────────────────────────
heading2('1.3     Aim and Objectives')

heading2('1.3.1  Project Aim')

body(
    "This study aims to design and implement an automated O'Level results verification system for the "
    "University of Ibadan admission office, one that validates candidate results against a "
    "WAEC/NECO-representative token database, reduces the manual workload currently carried by admission "
    "staff, and improves the overall reliability and speed of the verification process. The system is "
    "implemented and deployed against a simulated exam-body data layer, built to the same structure and "
    "behaviour as the real WAEC/NECO verification services, with an architecture designed so that a live "
    "integration can be substituted in without structural change once a formal data-access agreement with "
    "the examination bodies is in place.",
    indent=True
)

blank()
heading2('1.3.2  Specific Objectives')

body('The following objectives guide the design and implementation of the system:')
blank()

numbered('i.', "To analyse and document the current O'Level verification workflow at the University of "
    "Ibadan Admissions Office, identifying its process bottlenecks, stakeholder requirements, and technical "
    "constraints.")
blank()
numbered('ii.', "To design and implement an automated verification system, backed by a real persistent "
    "database and a simulated WAEC/NECO data layer, that validates submitted O'Level results, detects "
    "invalid and exhausted tokens automatically, and provides a usable interface for both candidates and "
    "admission staff.")
blank()
numbered('iii.', "To implement role-based access control and an officer-attributed audit trail so that "
    "verification activity is secure, accountable, and traceable.")
blank()
numbered('iv.', "To test and evaluate the system across realistic admission scenarios, including "
    "concurrent submissions of the same token, to confirm that it performs reliably, handles edge cases "
    "correctly, and meets the operational needs of the University of Ibadan admission office.")
blank()

# ── 1.4 Significance ─────────────────────────────────────────────────────────
heading2('1.4     Significance of the Study')

body(
    "The O'Level verification problem at the University of Ibadan is not a minor inconvenience. It affects "
    "thousands of candidates each year, puts pressure on admission staff, and introduces delays into a "
    "process that directly determines who gets into one of Nigeria's most competitive universities. This "
    "study matters because it addresses something real and consequential.",
    indent=True
)

heading2('1.4.1  Operational Benefits and Resource Efficiency')
body(
    "Automating result validation frees up admission staff from a task that currently consumes a "
    "disproportionate amount of their time. Instead of checking scratch cards one by one, officers can "
    "focus on cases that genuinely require human judgment. Over the course of an admission cycle, that "
    "shift in workload is significant.",
    indent=True
)

heading2('1.4.2  Accelerated Processing Timeline and Enhanced Candidate Experience')
body(
    "Candidates currently wait days or weeks to find out whether their verification has been completed. "
    "With a real-time system, they get feedback almost immediately. If there is a problem with their "
    "submission, they know early enough to fix it. That kind of responsiveness improves the experience for "
    "applicants and reduces the volume of status enquiries directed at the admission office.",
    indent=True
)

heading2('1.4.3  Enhanced Data Integrity and Fraud Resistance')
body(
    "Validating results against a structured, database-backed token store removes the manual transcription "
    "step entirely. There is no opportunity for a name or exam number to be entered incorrectly, and every "
    "verification outcome is recorded automatically. This also makes it considerably harder to submit "
    "forged or reused credentials without detection.",
    indent=True
)

heading2('1.4.4  Data-Driven Decision Making and Process Improvement')
body(
    "With a system that logs every verification action, the admission office gains visibility it has never "
    "had before. Leadership can see how many verifications are pending, how long cases are taking, and "
    "where the bottlenecks are. That kind of data makes it possible to manage the process proactively "
    "rather than reactively.",
    indent=True
)

heading2('1.4.5  Institutional Security and Data Protection')
body(
    "Candidate results and personal details are sensitive information. The system is designed with "
    "role-based access controls, hashed credential storage, rate-limited endpoints, and a full audit log, "
    "so that only authorised personnel can access verification records and every access is attributable.",
    indent=True
)

blank()

# ── 1.5 Scope and Limitations ────────────────────────────────────────────────
heading2('1.5     Scope and Limitations')

heading2('1.5.1  Project Scope and Boundaries')
body(
    "This study covers the design, development, and testing of an automated O'Level verification system "
    "for the University of Ibadan admission office. It is scoped specifically to O'Level results from WAEC "
    "and NECO. The system includes a candidate submission portal, a self-service status-lookup facility, a "
    "simulated exam-body data layer, automated validation, a role-based officer dashboard, and security "
    "controls. It does not extend to other parts of the admission process.",
    indent=True
)

heading2('1.5.2  Institutional Context and Customisation Requirements')
body(
    "The system is built around the specific context of the University of Ibadan. While the underlying "
    "architecture could potentially be adapted for other institutions, that adaptation is outside the "
    "scope of this study.",
    indent=True
)

heading2('1.5.3  Technical Constraints and Dependencies')
body(
    "Direct API access to WAEC and NECO's live verification infrastructure requires a formal data-access "
    "agreement between the examination bodies and the University, a process that involves institutional "
    "negotiation and regulatory consideration well beyond the scope of a final year study. The system is "
    "therefore implemented against a simulated exam-body data layer that mirrors the structure and "
    "behaviour of the real services, with the integration isolated behind a single interface so that a "
    "live connection can be substituted in later with minimal structural change.",
    indent=True
)

heading2('1.5.4  Functional Limitations and Out-of-Scope Elements')
body(
    "The study does not cover verification of other qualifications such as A'Level results or professional "
    "certificates. It also does not address admission decisions or candidate selection, which remain "
    "human-led processes outside the scope of this system.",
    indent=True
)

blank()

# ── 1.6 Project Synopsis ─────────────────────────────────────────────────────
heading2('1.6     Project Synopsis')

body(
    "This study builds an automated O'Level results verification system designed for the University of "
    "Ibadan admission office. The system addresses the key weaknesses of the current manual process: slow "
    "throughput, reliance on physical scratch cards, inconsistent documentation, and no real-time "
    "visibility into progress.",
    indent=True
)

body(
    "The system has several components. Candidates submit their verification documents through a digital "
    "portal, and can separately check the status of an existing submission without re-entering their "
    "token. The system checks submitted tokens against a structured, database-backed token store built to "
    "mirror WAEC and NECO's real data, and flags any that are invalid or already used, using an atomic "
    "database operation that prevents the same token from being redeemed twice even under concurrent "
    "submission. An officer dashboard shows verification status across all applicants, with filters, "
    "server-side pagination, and reporting tools that give the admission office a clear picture of where "
    "things stand at any point during the cycle. All records are stored in a persistent, secured database "
    "with role-based access controls, so that junior officers see only the applicants assigned to them "
    "while senior officers and supervisors retain full visibility.",
    indent=True
)

body(
    "Security is built into the system at multiple levels: hashed officer credentials, signed session "
    "tokens, rate-limited authentication and submission endpoints, database-level access scoping, and a "
    "full, officer-attributed audit log of all verification and administrative activity. The architecture "
    "is designed to handle large volumes of concurrent requests without performance degradation.",
    indent=True
)

body(
    "The study follows an iterative development approach: an initial phase established the core "
    "verification pipeline, database, and dashboards, and a second phase added role-based access control, "
    "pagination at production-representative data volumes, a self-service status-lookup facility, security "
    "hardening, and an automated test suite. Each phase was built, deployed, and verified before the next "
    "began.",
    indent=True
)

body(
    "The expected outcome is a working verification system that the University of Ibadan admission office "
    "could adopt in production once a live WAEC/NECO data-access agreement is in place. Admission staff "
    "should see a significant reduction in manual workload, candidates should receive faster and clearer "
    "feedback, and the office should have reliable data for managing the verification process from start "
    "to finish. Beyond the University of Ibadan, this study has broader relevance: O'Level result "
    "verification is a shared challenge across Nigerian tertiary institutions, and the approach developed "
    "here (a simulated-then-live integration layer, real-time validation, role-based officer access, and "
    "a centralised dashboard) can serve as a practical template for other universities facing the same "
    "problem.",
    indent=True
)

blank()

# ── 1.7 Definition of Terms (trimmed) ────────────────────────────────────────
heading2('1.7     Definition of Terms')

body('The following terms are used throughout this report and are defined here for clarity and consistency:', indent=True)
blank()

definition("O'Level Results",
    "Senior Secondary School Certificate Examination results obtained through WAEC or NECO, representing a "
    "candidate's graded performance across a set of subjects at the Ordinary Level of the Nigerian "
    "secondary school curriculum, and serving as a minimum academic entry requirement for undergraduate "
    "admission.")
blank()
definition('Scratch Card / Token',
    "A physical scratch card or digital token issued by WAEC or NECO to a candidate, containing or "
    "unlocking a PIN that, when entered into the examination body's verification portal or an integrated "
    "institutional system, retrieves the associated candidate's examination results.")
blank()
definition('Exhausted Token',
    "A token that has already been successfully redeemed on a previous occasion and is therefore no longer "
    "valid for a fresh verification request.")
blank()
definition('Invalid Token',
    "A token that does not correspond to any record in the examination body's database, typically due to "
    "typographical error, a fabricated credential, or a token submitted under the wrong examination body.")
blank()
definition('Admission Officer',
    "A member of the University of Ibadan Admissions Office staff who accesses the system's administrative "
    "dashboard to monitor verification statuses, review applicant records, and flag submissions for "
    "review, with access scoped according to their assigned role.")
blank()
definition('Role-Based Access Control (RBAC)',
    "A security model in which access to system features and data is governed by the authenticated user's "
    "assigned role. In this system it distinguishes junior officers, officers, and supervisors by the "
    "scope of applicant records each can view and act on.")
blank()
definition('Audit Trail',
    "A chronologically ordered, officer-attributed log of every verification and administrative action "
    "performed within the system, providing an accountability record for institutional governance.")
blank()
definition('Simulated Integration',
    "An implementation strategy in which the exam-body data layer is built to mirror the structure and "
    "behaviour of the real WAEC/NECO verification services, isolated behind a single interface so that a "
    "live connection can later be substituted in without changing the rest of the system.")

blank()

# ── 1.8 Organisation of the Report ───────────────────────────────────────────
heading2('1.8     Organisation of the Report')

body(
    "The remainder of this report is organised as follows. Chapter Two reviews the literature underpinning "
    "the system's key technical components (role-based access control, token-based authentication, "
    "database concurrency in serverless architectures, and API security), alongside related O'Level and "
    "academic-credential verification systems already deployed in Nigeria and the wider region, closing "
    "with the specific research gap this study addresses. Chapter Three sets out the methodology followed: "
    "the Agile, two-phase development approach adopted, the system analysis and requirements gathering "
    "process, the architectural, database, and process design (including the entity relationship, system "
    "architecture, use case, and sequence diagrams), the actual deployed technology stack, the "
    "implementation history across both build phases, the testing strategy, a feasibility study, and the "
    "results of testing and evaluating the deployed system against realistic data volumes. The report "
    "closes with a full reference list and a set of appendices containing selected source-code listings and "
    "the automated test suite's actual output.",
    indent=True
)

blank()

# ── Save ─────────────────────────────────────────────────────────────────────
output_path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'
doc.save(output_path)
print(f'Saved: {output_path}')
