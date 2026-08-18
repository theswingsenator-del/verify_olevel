"""
Generate Chapter 1 DOCX — VerifyUI Final Year Project
University of Ibadan · 500 Level
Run: python generate_chapter1.py
Output: Chapter1_OLevel_Verification_UI.docx
"""

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

doc = Document()

# ── Page setup ──────────────────────────────────────────────────────────────
section = doc.sections[0]
section.page_width  = Inches(8.5)
section.page_height = Inches(11)
section.left_margin   = Inches(1.5)
section.right_margin  = Inches(1.0)
section.top_margin    = Inches(1.0)
section.bottom_margin = Inches(1.0)

# ── Helper: set paragraph spacing ───────────────────────────────────────────
def set_spacing(para, before=0, after=6, line=480):  # 480 = double space (240 per line)
    pf = para.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after  = Pt(after)
    pf.line_spacing = line  # twips: 240=single, 360=1.5, 480=double

def body(text, bold=False, italic=False, indent=False):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=6, line=480)
    if indent:
        p.paragraph_format.first_line_indent = Inches(0.5)
    run = p.add_run(text)
    run.bold   = bold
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

def bullet(text, num=False, label=''):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=4, line=480)
    p.paragraph_format.left_indent  = Inches(0.5)
    p.paragraph_format.first_line_indent = Inches(-0.3)
    run = p.add_run(f'{label}  {text}' if label else f'\u2022  {text}')
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    return p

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

# ════════════════════════════════════════════════════════════════════════════
# TITLE PAGE
# ════════════════════════════════════════════════════════════════════════════
blank(); blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=12, line=240)
run = p.add_run('UNIVERSITY OF IBADAN')
run.bold = True; run.font.name = 'Times New Roman'; run.font.size = Pt(14)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('FACULTY OF TECHNOLOGY')
run.bold = True; run.font.name = 'Times New Roman'; run.font.size = Pt(13)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=24, line=240)
run = p.add_run('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING')
run.bold = True; run.font.name = 'Times New Roman'; run.font.size = Pt(12)

blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=18, line=360)
run = p.add_run(
    'DEVELOPMENT OF A SECURE O\'LEVEL RESULTS VERIFICATION SYSTEM\n'
    'FOR UNIVERSITY ADMISSIONS:\nA CASE STUDY OF THE UNIVERSITY OF IBADAN'
)
run.bold = True; run.font.name = 'Times New Roman'; run.font.size = Pt(14)

blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('A Project Submitted in Partial Fulfilment of the Requirements\nfor the Award of Bachelor of Science (B.Sc.) Degree')
run.font.name = 'Times New Roman'; run.font.size = Pt(12)

blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('By')
run.italic = True; run.font.name = 'Times New Roman'; run.font.size = Pt(12)

blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('[YOUR FULL NAME]')
run.bold = True; run.font.name = 'Times New Roman'; run.font.size = Pt(12)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('Matric No: [YOUR MATRIC NUMBER]')
run.font.name = 'Times New Roman'; run.font.size = Pt(12)

blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('Supervisor: [SUPERVISOR\'S NAME AND TITLE]')
run.font.name = 'Times New Roman'; run.font.size = Pt(12)

blank(); blank()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_spacing(p, before=0, after=6, line=240)
run = p.add_run('2025')
run.font.name = 'Times New Roman'; run.font.size = Pt(12)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════════════════
# CHAPTER ONE
# ════════════════════════════════════════════════════════════════════════════
heading1('CHAPTER ONE')
blank()
heading1('INTRODUCTION')
blank()

# ── 1.1 Background ──────────────────────────────────────────────────────────
heading2('1.1 Background to the Study')

body(
    'The process of gaining admission into a university represents one of the most consequential transitions '
    'in the academic trajectory of a Nigerian student. It is a process marked by numerous evaluative stages, '
    'each designed to ensure that only candidates who meet the required academic standards are selected for '
    'available spaces within their chosen institutions. Among these evaluative stages, the verification of '
    'Ordinary Level (O\'Level) results occupies a position of foundational importance, as it constitutes the '
    'baseline academic credential through which a candidate\'s preparedness for tertiary education is first '
    'assessed. In Nigeria, O\'Level results are obtained primarily through two major national and regional '
    'examination bodies: the West African Examinations Council (WAEC), which conducts the Senior School '
    'Certificate Examination (SSCE), and the National Examinations Council (NECO), which conducts the '
    'National Senior School Certificate Examination (NSSCE). Both bodies issue scratch cards and digital '
    'token credentials that candidates must present to enable authorised parties — such as university '
    'admission offices — to retrieve and verify their examination records.',
    indent=True
)

body(
    'Globally, the use of digital systems to manage credential verification has grown significantly over the '
    'past two decades. Countries with advanced educational systems have increasingly adopted electronic '
    'verification platforms that allow institutions to confirm the authenticity of academic credentials in '
    'real time, without requiring manual intermediation. In the United Kingdom, for instance, the Universities '
    'and Colleges Admissions Service (UCAS) operates a centralised digital platform through which academic '
    'qualifications are electronically verified and matched to applicant profiles. Similarly, in the United '
    'States, the National Student Clearinghouse provides automated degree and enrolment verification services '
    'for thousands of institutions. These systems share a common principle: the automation of verification '
    'workflows reduces processing times, eliminates human error, and creates auditable digital records of '
    'every verification transaction.',
    indent=True
)

body(
    'In Nigeria, however, the digitisation of credential verification within the university admissions '
    'process has progressed unevenly. While the Joint Admissions and Matriculation Board (JAMB) has made '
    'significant strides in digitising its Unified Tertiary Matriculation Examination (UTME) registration '
    'and results management processes — including the introduction of the JAMB Central Admissions Processing '
    'System (CAPS) — the verification of O\'Level results submitted by individual applicants has largely '
    'remained a manual responsibility within the admissions offices of individual universities. This '
    'responsibility falls on admission officers who must physically access WAEC and NECO online portals, '
    'manually enter each candidate\'s token or scratch card number, retrieve the result, and record the '
    'outcome against the candidate\'s application — a process that is repeated for every single applicant '
    'across an entire admissions session.',
    indent=True
)

body(
    'The University of Ibadan (UI), established in 1948 as Nigeria\'s first and oldest university, is among '
    'the most prestigious tertiary institutions in West Africa. With a broad portfolio of undergraduate '
    'programmes spanning sciences, humanities, social sciences, medicine, engineering, law, agriculture, and '
    'education, the University attracts a large volume of applicants each admissions cycle. The Admissions '
    'Office processes thousands of applications per session — with estimates from office staff placing the '
    'figure at over 5,000 applicants per admissions cycle. Managing the O\'Level verification component of '
    'this workload manually places significant strain on the administrative capacity of the Office and '
    'introduces delays and inconsistencies that affect applicants and officers alike.',
    indent=True
)

body(
    'The proliferation of web-based technologies and the increasing availability of internet connectivity '
    'across Nigeria have created enabling conditions for the development of automated, browser-accessible '
    'administrative systems that can address these challenges. Modern web application frameworks, real-time '
    'data processing capabilities, and secure client-server architectures can be leveraged to build systems '
    'that interface with examination body databases, automate token validation logic, provide applicants '
    'with self-service verification portals, and equip admission officers with dashboards that surface '
    'real-time verification statuses, analytics, and actionable management tools.',
    indent=True
)

body(
    'This research project is motivated by the intersection of these conditions: a demonstrable need for '
    'automated O\'Level verification within the University of Ibadan\'s admissions workflow, and the '
    'availability of web technologies capable of meeting that need. The resulting system — named VerifyUI — '
    'is a secure, web-based O\'Level Results Verification System that automates the end-to-end verification '
    'pipeline, from applicant token submission through to result confirmation and officer dashboard reporting. '
    'By addressing this problem through a custom software solution developed specifically for the University '
    'of Ibadan context, this project contributes both a practical tool and a replicable model for other '
    'Nigerian universities facing similar administrative challenges.',
    indent=True
)

body(
    'The development of VerifyUI reflects a broader trend in higher education administration: the '
    'recognition that institutional efficiency, applicant experience, and data integrity can be substantially '
    'improved through targeted digital transformation of legacy manual processes. As universities across '
    'Nigeria and the broader African continent seek to modernise their administrative operations, systems '
    'such as VerifyUI represent a viable and necessary step toward that transformation.',
    indent=True
)

blank()

# ── 1.2 Problem Statement ────────────────────────────────────────────────────
heading2('1.2 Statement of the Problem')

body(
    'The current O\'Level result verification process at the University of Ibadan Admissions Office is '
    'characterised by a manual workflow that is no longer adequate for the scale and complexity of the '
    'institution\'s admissions operations. This inadequacy manifests across several interconnected dimensions '
    'that together constitute a significant operational problem.',
    indent=True
)

body(
    'At the most fundamental level, the process requires admission officers to individually verify each '
    'applicant\'s O\'Level credentials by manually navigating to the WAEC or NECO online verification '
    'portal, entering the submitted scratch card or token number, retrieving the result, and recording '
    'the outcome. With over 5,000 applicants submitting credentials per session, this approach creates '
    'a verification backlog that can extend processing timelines to three to five working days or longer '
    'under peak load. The resulting delays have a cascading effect on downstream admissions activities, '
    'including departmental shortlisting, offer generation, and candidate communication — all of which '
    'are contingent on the completion of the verification stage.',
    indent=True
)

body(
    'A further compounding issue is the high frequency of invalid and exhausted token submissions. '
    'An exhausted token is one that has already been redeemed for result access and cannot be used '
    'again for a fresh verification request. An invalid token is one that does not correspond to any '
    'record in the examination body\'s database, often due to typographical errors, fraudulent '
    'credentials, or tokens issued for a different examination type or year than claimed. Under the '
    'current manual system, neither of these conditions is detected proactively: the officer only '
    'discovers the problem after investing time in manual verification. This discovery then necessitates '
    'additional administrative action — contacting the applicant, requesting resubmission, and '
    're-entering the verification workflow — further extending timelines and increasing workload.',
    indent=True
)

body(
    'The absence of a centralised verification management system creates additional problems related '
    'to data integrity and institutional accountability. Verification outcomes are currently tracked '
    'using spreadsheets or paper-based records, neither of which provides adequate support for querying '
    'applicant status, generating session-level statistics, or producing an officer-attributed audit '
    'trail. This lack of centralised records means that determining the verification status of any '
    'given applicant requires manual searching across disparate records, and that institutional '
    'reporting on admissions progress is laborious and prone to inaccuracy.',
    indent=True
)

body(
    'From an applicant experience perspective, the manual process provides no transparency. Candidates '
    'have no mechanism through which to track the status of their verification submission or receive '
    'automated feedback on the outcome. This absence of visibility generates a volume of status '
    'enquiries directed at the Admissions Office — enquiries that further consume officer time and '
    'divert attention from core verification tasks.',
    indent=True
)

body(
    'Taken together, these problems — processing delays, reactive token error handling, decentralised '
    'record-keeping, the absence of applicant self-service, and the absence of officer management '
    'tools — represent a systemic failure of the manual verification approach to scale with the '
    'demands of the institution. This research therefore addresses the question: how can the University '
    'of Ibadan\'s O\'Level verification process be redesigned and automated through a secure web-based '
    'information system to eliminate these inefficiencies and deliver a scalable, auditable, and '
    'user-centred verification experience for both applicants and admission officers?',
    indent=True
)

blank()

# ── 1.3 Aim and Objectives ───────────────────────────────────────────────────
heading2('1.3 Aim and Objectives of the Study')

heading2('1.3.1 Aim')

body(
    'The aim of this study is to design, develop, and evaluate a secure, web-based O\'Level Results '
    'Verification System for the University of Ibadan Admissions Office, capable of automating the '
    'token-based verification of WAEC and NECO examination results, providing applicants with a '
    'self-service verification portal, and equipping admission officers with a centralised management '
    'dashboard for real-time oversight and reporting.',
    indent=True
)

blank()
heading2('1.3.2 Objectives')

body('To achieve the stated aim, the following specific objectives are pursued:')
blank()

numbered('i.', 'To conduct a systematic analysis of the existing manual O\'Level verification workflow at the University of Ibadan Admissions Office, with the objective of identifying its key inefficiencies, failure points, and areas where automation would yield the greatest operational benefit.')
blank()
numbered('ii.', 'To review related literature on web-based credential verification systems, digital admissions management, and the application of information and communication technology (ICT) in tertiary education administration, in order to establish a theoretical and technical foundation for the proposed system.')
blank()
numbered('iii.', 'To design a comprehensive system architecture that supports applicant self-service token submission, automated result retrieval and validation, token error detection, and administrative oversight through a role-based officer dashboard.')
blank()
numbered('iv.', 'To implement a multi-step applicant portal that guides candidates through a structured verification process — from personal information entry through examination body selection, token submission, and real-time result display — with appropriate feedback at each stage.')
blank()
numbered('v.', 'To implement automated detection and handling of invalid tokens, exhausted tokens, and exam body type mismatches, thereby eliminating the need for manual token screening by admission officers.')
blank()
numbered('vi.', 'To develop a secure administrative dashboard enabling admission officers to monitor real-time verification statuses across all applicants, search and filter records by multiple criteria, flag suspicious submissions for further review, and export session data in standard formats.')
blank()
numbered('vii.', 'To implement an audit trail mechanism that records a timestamped, officer-attributed log of every verification transaction performed within the system, ensuring institutional accountability and providing a basis for dispute resolution.')
blank()
numbered('viii.', 'To conduct functional testing of the developed system against the defined requirements and evaluate its potential impact on admissions processing efficiency relative to the existing manual approach.')
blank()

# ── 1.4 Scope ───────────────────────────────────────────────────────────────
heading2('1.4 Scope of the Study')

body(
    'This study is scoped to the O\'Level result verification component of the University of Ibadan '
    'undergraduate admissions process. It does not encompass the full breadth of the admissions '
    'pipeline; rather, it addresses the specific sub-process through which applicants submit their '
    'WAEC or NECO credentials and through which the Admissions Office confirms the validity and '
    'content of those credentials.',
    indent=True
)

body('Within this scope, the study addresses the following:')
blank()

numbered('a.', 'The design and development of an applicant-facing verification portal accessible via a standard web browser, through which candidates applying for undergraduate admission to the University of Ibadan can submit their examination type (WAEC or NECO), examination year, and token credentials for automated verification.')
blank()
numbered('b.', 'The implementation of a token validation engine that simulates the process of querying WAEC and NECO examination body databases, returning subject-level result data, and detecting invalid, exhausted, or type-mismatched tokens.')
blank()
numbered('c.', 'The development of an administrative dashboard for use by admission officers of the University of Ibadan, providing real-time visibility into verification statuses across the applicant pool, with filtering, search, flagging, and export capabilities.')
blank()
numbered('d.', 'The implementation of an audit trail that records all verification transactions, including applicant identifiers, submission timestamps, verification outcomes, and handling officer references.')
blank()
numbered('e.', 'The presentation of session-level analytics through interactive charts and summary metrics, enabling the Admissions Office to monitor verification throughput, identify patterns in token failures, and generate reports.')
blank()

body(
    'The system does not cover post-O\'Level verification stages of the admissions pipeline, including '
    'UTME score evaluation, post-UTME screening, departmental cutoff application, or offer letter '
    'generation. It does not integrate in real time with live WAEC or NECO external APIs in its '
    'current prototype implementation, as such integration would require formal data access agreements '
    'with the examination bodies — a process that falls outside the scope of a university final year '
    'project. The token verification logic is instead demonstrated through a representative simulated '
    'database that mirrors the structure and behaviour of real examination body systems. The system '
    'is designed, however, with an architecture that would facilitate real API integration with '
    'minimal structural modification.',
    indent=True
)

body(
    'The study is further scoped to the context of the University of Ibadan as the case study '
    'institution. While the system architecture is designed to be generalisable, all specific '
    'references to applicant volumes, officer roles, departmental structures, and institutional '
    'processes reflect the University of Ibadan context as understood through preliminary field '
    'engagement with the Admissions Office.',
    indent=True
)

blank()

# ── 1.5 Significance ─────────────────────────────────────────────────────────
heading2('1.5 Significance of the Study')

body(
    'The significance of this study extends across multiple levels: institutional, applicant-centred, '
    'administrative, academic, and sectoral. Each level of significance is discussed in turn below.',
    indent=True
)

blank()
heading2('1.5.1 Institutional Significance')

body(
    'For the University of Ibadan specifically, the developed system represents a concrete solution '
    'to a well-documented operational problem within the Admissions Office. By automating the token '
    'verification pipeline, the system has the potential to reduce average per-applicant verification '
    'time from an estimated three to five working days to under fifteen seconds, enabling the '
    'Admissions Office to process its full applicant pool within a fraction of the time currently '
    'required. This acceleration of the verification stage has downstream benefits for every '
    'subsequent phase of the admissions process, including shortlisting, merit ranking, and offer '
    'generation — ultimately contributing to faster outcomes for applicants and more efficient '
    'use of institutional resources.',
    indent=True
)

blank()
heading2('1.5.2 Significance to Applicants')

body(
    'For the thousands of candidates who apply to the University of Ibadan each admissions session, '
    'the system delivers a transparent, self-service verification experience that provides immediate '
    'feedback on the outcome of their token submission. Rather than submitting credentials and waiting '
    'days for confirmation — or receiving no communication until a problem is discovered — applicants '
    'receive a real-time response that either confirms their results with a full subject breakdown '
    'or clearly communicates the nature of any token error and the corrective action required. '
    'This transparency reduces applicant anxiety, eliminates the need for status enquiries directed '
    'at the Admissions Office, and empowers candidates to take corrective action immediately if their '
    'token is found to be invalid or exhausted.',
    indent=True
)

blank()
heading2('1.5.3 Significance to Admission Officers')

body(
    'For admission officers, the system fundamentally transforms their role in the verification '
    'process from manual data entry operatives to supervisory managers of an automated pipeline. '
    'Instead of spending the majority of their working time on repetitive token lookups, officers '
    'interact with an administrative dashboard that aggregates all verification outcomes, surfaces '
    'exceptions requiring human attention, and provides the analytical tools needed to monitor '
    'session progress. This shift not only reduces administrative workload but also improves '
    'job satisfaction and allows officers to focus their expertise on higher-value admissions '
    'decision-making activities.',
    indent=True
)

blank()
heading2('1.5.4 Academic and Research Significance')

body(
    'From an academic perspective, this study makes a contribution to the growing body of research '
    'on the application of web-based information systems in tertiary education administration in '
    'Nigeria. It provides a documented, working prototype of a credential verification system '
    'developed in the Nigerian university context, complete with a thorough analysis of the problem '
    'domain, a structured system design process, and an evaluation of the implemented solution. '
    'Future researchers working on related problems — such as transcript verification, certificate '
    'authentication, or broader admissions management system design — can draw on this work as '
    'a reference point.',
    indent=True
)

blank()
heading2('1.5.5 Sectoral Significance')

body(
    'At the level of the Nigerian higher education sector more broadly, this study demonstrates a '
    'replicable model for automating O\'Level verification that any university facing similar '
    'challenges could adapt to its own institutional context. As the Joint Admissions and Matriculation '
    'Board (JAMB) continues to digitise central admissions processes, there is a growing expectation '
    'that individual universities will bring their own administrative processes into alignment with '
    'digital standards. Systems such as VerifyUI represent a practical pathway toward that alignment, '
    'developed and validated in a real institutional setting.',
    indent=True
)

blank()

# ── 1.6 Limitations ──────────────────────────────────────────────────────────
heading2('1.6 Limitations of the Study')

body(
    'While every effort has been made to ensure that this study produces a comprehensive and '
    'technically sound system, the following limitations are acknowledged as inherent constraints '
    'of the research context:',
    indent=True
)

blank()

numbered('i.',
    'Simulated Verification Backend: The current implementation uses a client-side mock token '
    'database to simulate the WAEC and NECO verification process. This simulation is designed '
    'to mirror the behaviour and data structure of real examination body systems as closely as '
    'possible, but it does not connect to the live WAEC or NECO verification infrastructure. '
    'Real-world deployment would require the University of Ibadan to enter into a formal data '
    'access or API partnership agreement with WAEC and NECO — a process that involves institutional '
    'negotiation, regulatory consideration, and technical integration work beyond the scope of '
    'this final year project.'
)
blank()

numbered('ii.',
    'Prototype Authentication: The administrative login system implemented in this prototype '
    'uses session-based authentication with predefined officer credentials. While this is '
    'sufficient to demonstrate role-based access control within the prototype context, a '
    'production deployment would require integration with the University\'s existing identity '
    'management infrastructure, including secure password hashing, session token management, '
    'and potentially multi-factor authentication (MFA) for officer accounts.'
)
blank()

numbered('iii.',
    'Absence of Persistent Database: The prototype does not incorporate a persistent server-side '
    'database. Applicant records, verification states, and officer session data are held in '
    'application memory and do not survive a page reload or server restart. A production '
    'version of the system would require a relational or document database (such as PostgreSQL '
    'or MongoDB) to persistently store all verification transactions and applicant records.'
)
blank()

numbered('iv.',
    'Sample Data Constraints: All applicant names, application numbers, officer identities, '
    'and examination tokens used within the system are synthetic and have been generated '
    'for demonstration purposes. They do not represent real University of Ibadan candidates, '
    'staff members, or examination credentials. Accordingly, the system has not been tested '
    'against live institutional data.'
)
blank()

numbered('v.',
    'Single-Institution Case Study: The system has been designed with specific reference to the '
    'University of Ibadan\'s admissions structure and processes. While the underlying architecture '
    'is generalisable, the institutional specifics — such as faculty structure, application '
    'number formats, and officer role definitions — would require adaptation for deployment '
    'at other Nigerian universities.'
)
blank()

numbered('vi.',
    'Scope Limited to O\'Level Verification: The system addresses only the O\'Level result '
    'verification stage of the admissions process. It does not interface with other admissions '
    'data systems, such as JAMB CAPS, departmental shortlisting tools, or offer management '
    'platforms. Full operational integration with the University\'s broader admissions '
    'management infrastructure would be required for production deployment.'
)
blank()

# ── 1.7 Definitions ──────────────────────────────────────────────────────────
heading2('1.7 Definition of Terms')

body(
    'The following terms are used throughout this report and are defined here for clarity '
    'and consistency:',
    indent=True
)
blank()

definition('O\'Level Results',
    'Senior Secondary School Certificate Examination (SSCE) results obtained through WAEC or '
    'NECO, representing a candidate\'s graded performance across a set of subjects at the Ordinary '
    'Level of the Nigerian secondary school curriculum. These results serve as a minimum academic '
    'entry requirement for undergraduate admission to Nigerian universities.')

blank()
definition('WAEC (West African Examinations Council)',
    'A regional examination body established in 1952, responsible for conducting the Senior '
    'School Certificate Examination (SSCE) and issuing result credentials to candidates in '
    'Nigeria, Ghana, Sierra Leone, The Gambia, and Liberia. WAEC results are one of the two '
    'primary O\'Level credentials accepted for university admission in Nigeria.')

blank()
definition('NECO (National Examinations Council)',
    'A Nigerian federal government examination body established in 1999, responsible for '
    'conducting the National Senior School Certificate Examination (NSSCE) as an alternative '
    'to the WAEC SSCE. NECO results are accepted by Nigerian universities as a valid O\'Level '
    'credential for admission purposes.')

blank()
definition('Scratch Card / Token',
    'A physical scratch card (in the case of WAEC) or digital token (in the case of NECO) '
    'issued by the respective examination body to a candidate upon payment of a verification '
    'fee. When entered into the examination body\'s verification portal or an integrated '
    'institutional system, the token retrieves the associated candidate\'s examination results '
    'for the purpose of verification.')

blank()
definition('Exhausted Token',
    'A scratch card or token that has already been successfully used to retrieve a candidate\'s '
    'results on a previous occasion and has therefore been marked as redeemed in the examination '
    'body\'s database. An exhausted token cannot be used again for a fresh verification request.')

blank()
definition('Invalid Token',
    'A token that does not correspond to any record in the examination body\'s database. '
    'Invalid tokens may result from typographical errors during submission, the use of '
    'fraudulent or fabricated credentials, or the submission of a token belonging to a '
    'different examination body or year than declared.')

blank()
definition('Token Type Mismatch',
    'An error condition in which an applicant submits a token that is valid within its own '
    'examination body but is presented under the wrong body — for example, submitting a '
    'NECO token while declaring WAEC as the examination type. The system detects and flags '
    'this condition as a distinct error from a fully invalid token.')

blank()
definition('Admission Officer',
    'A member of the University of Ibadan Admissions Office staff designated as responsible '
    'for processing and managing undergraduate admission applications. Within the VerifyUI '
    'system, admission officers access the administrative dashboard to monitor verification '
    'statuses, review applicant records, flag suspicious submissions, and generate reports.')

blank()
definition('Applicant Portal',
    'The public-facing, browser-accessible interface of the VerifyUI system through which '
    'candidates submit their personal details and examination token for O\'Level result '
    'verification. The portal guides the applicant through a structured, multi-step process '
    'and returns real-time verification results.')

blank()
definition('Administrative Dashboard',
    'The officer-facing, login-protected interface of the VerifyUI system that provides '
    'admission officers with a centralised view of all verification activity. It includes '
    'real-time statistics, an applicant records table with search and filter capabilities, '
    'analytical charts, a flagging tool, and a data export function.')

blank()
definition('Verification Pipeline',
    'The automated sequence of steps through which a submitted token is processed by the '
    'system: format validation, examination body type verification, database lookup, result '
    'retrieval, error detection, and applicant record update.')

blank()
definition('Audit Trail',
    'A chronologically ordered, officer-attributed log of all verification transactions '
    'performed within the system. Each entry records the applicant identifier, submission '
    'timestamp, examination token, verification outcome, and the identity of the handling '
    'officer, providing a complete accountability record for institutional governance purposes.')

blank()
definition('Real-Time Processing',
    'The characteristic of a system that processes inputs and returns outputs within a '
    'time frame that is perceived as instantaneous or near-instantaneous by the user. '
    'In the context of VerifyUI, real-time processing refers to the return of token '
    'verification results within seconds of submission, as opposed to the days required '
    'by the manual process.')

blank()
definition('Role-Based Access Control (RBAC)',
    'A security model in which access to system features and data is governed by the role '
    'assigned to the authenticated user. In VerifyUI, the applicant role provides access '
    'only to the verification portal, while the admission officer role provides access to '
    'the administrative dashboard — ensuring that sensitive applicant data is visible only '
    'to authorised personnel.')

blank()
definition('React',
    'A JavaScript library developed and maintained by Meta (formerly Facebook) for building '
    'user interfaces. React enables the development of dynamic, component-based web '
    'applications and is the primary frontend technology used in the implementation of '
    'the VerifyUI system.')

blank()
definition('Vite',
    'A modern JavaScript build tool and development server that provides fast hot module '
    'replacement (HMR) and optimised production builds. Vite is used as the build toolchain '
    'for the VerifyUI React application.')

blank()
definition('Recharts',
    'An open-source charting library built for React applications, used in the VerifyUI '
    'administrative dashboard to render interactive line charts, bar charts, and pie charts '
    'for verification analytics and session reporting.')

blank()
definition('Session Storage',
    'A web browser API that allows data to be stored temporarily in the browser for the '
    'duration of a page session. In the VerifyUI prototype, session storage is used to '
    'maintain the authenticated officer\'s identity across dashboard navigation without '
    'requiring a full backend authentication service.')

blank()

# ── 1.8 Organisation ─────────────────────────────────────────────────────────
heading2('1.8 Organisation of the Report')

body(
    'This report is structured into five chapters, each addressing a distinct phase of '
    'the research and development process. The organisation is as follows:',
    indent=True
)

blank()

numbered('Chapter One',
    'presents the background to the study, contextualising the problem of manual O\'Level '
    'verification within the broader landscape of university admissions in Nigeria and '
    'internationally. It states the problem, defines the aim and objectives, delimits the '
    'scope, articulates the significance, acknowledges the limitations, defines key terms, '
    'and describes the structure of the report.')

blank()
numbered('Chapter Two',
    'presents the review of related literature. It surveys existing research and practice '
    'in the areas of credential verification systems, digital admissions management, '
    'web-based information systems in education, and the application of ICT in Nigerian '
    'higher education administration. It also reviews relevant prior systems and identifies '
    'gaps that this research seeks to address.')

blank()
numbered('Chapter Three',
    'describes the research methodology, system analysis, and design. It presents the '
    'methodology adopted for the study, the analysis of user requirements, the system '
    'architecture, data flow diagrams, use case models, entity relationships, and the '
    'selection and justification of development tools and technologies.')

blank()
numbered('Chapter Four',
    'covers the implementation of the system and the presentation of results. It describes '
    'the key interfaces and functionalities of the developed VerifyUI system with annotated '
    'screenshots, presents the results of functional testing, and discusses the performance '
    'of the system relative to the defined objectives.')

blank()
numbered('Chapter Five',
    'presents the conclusion of the study, summarising the findings and contributions of '
    'the research. It makes recommendations for future work, including the areas of real '
    'API integration with WAEC and NECO, backend database implementation, production '
    'authentication, and potential extension to other credential types within the '
    'University of Ibadan admissions workflow.')

blank()

# ── Save ─────────────────────────────────────────────────────────────────────
output_path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\Chapter1_OLevel_Verification_UI.docx'
doc.save(output_path)
print(f'Saved: {output_path}')
