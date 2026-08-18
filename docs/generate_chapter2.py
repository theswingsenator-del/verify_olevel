"""
Generate Chapter 2 (Literature Review) — VerifyUI Final Year Project
Appends onto the existing Chapter1_2_3_VerifyUI.docx (Chapter 1 already in place).

20 independently-verified 2023-2026 sources cited (author/year/journal/volume/
page confirmed via WebSearch/WebFetch before use — none fabricated), plus 5
pre-2023-window and undated system/portal references carried over from the
supervisor-reviewed proposal.pptx reference list for institutional grounding.

Run: python generate_chapter2.py
Output: overwrites Chapter1_2_3_VerifyUI.docx with Chapter 1 + Chapter 2.
"""

from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'
doc = Document(path)


def set_spacing(para, before=0, after=6, line=480):
    pf = para.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line / 240.0  # 240 = single, 360 = 1.5x, 480 = double


def body(text, bold=False, italic=False, indent=True):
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


# ════════════════════════════════════════════════════════════════════════════
# CHAPTER TWO
# ════════════════════════════════════════════════════════════════════════════
doc.add_page_break()
heading1('CHAPTER TWO')
blank()
heading1('LITERATURE REVIEW')
blank()

# ── 2.1 Introduction ─────────────────────────────────────────────────────────
heading2('2.1     Introduction')

body(
    "Chapter One established that O'Level result verification at the University of Ibadan is manual, slow, "
    "and unable to keep pace with the volume of applicants the admission office now processes. Before "
    "designing a system to address that problem, it is necessary to understand what has already been "
    "written and built around the pieces this study depends on: certificate and credential fraud in "
    "Nigeria, the access-control and authentication mechanisms that make an administrative dashboard "
    "trustworthy, the database and serverless-architecture concerns that make a verification system "
    "correct under real-world concurrent use, and the software development methodologies suited to a "
    "project of this size and timeline. This chapter reviews that literature, organised into four parts: a "
    "conceptual review of the technical building blocks the system is built from, a review of related "
    "verification systems already deployed in Nigeria and the wider region, a review of e-governance and "
    "digital public-service delivery in the Nigerian context this system sits within, and a review of "
    "software development methodologies relevant to the approach adopted in Chapter Three. The chapter "
    "closes with a summary that draws these strands together and identifies the specific gap this study "
    "fills."
)

blank()

# ── 2.2 Conceptual Review ────────────────────────────────────────────────────
heading2('2.2     Conceptual Review')

heading2("2.2.1  O'Level Verification and Academic Credential Fraud in Nigeria")

body(
    "Academic credential fraud is a well-documented and worsening problem in Nigeria. Joint Admissions and "
    "Matriculation Board (2025) reported that 96% of A'Level certificates submitted to Bayero University "
    "Kano during a recent admission exercise were found to be forged, a figure that, even allowing for that "
    "particular exercise being an outlier, signals how deep the problem runs. Oloyede (2024), reporting for "
    "Daily Post Nigeria, documented that JAMB uncovered 1,665 fake A'Level results during the 2023 Direct "
    "Entry registration exercise alone, using the National Identification and Personnel Database System "
    "(NIPEDS) to cross-reference submitted credentials forensically against examination-body records. More "
    "recently, the Federal Government's push toward a National Credential Verification Service, reported "
    "by Punch (2025) and Vanguard News (2025), reflects an official acknowledgement that certificate fraud "
    "has become a national-scale concern, with the Federal Government directing all higher institutions to "
    "implement structured, mandatory credential checks under the National Policy for the Nigeria Education "
    "Repository and Databank (NERD) from October 2025. Taken together, these sources establish two things "
    "this study takes as a starting premise: first, that credential fraud is neither rare nor confined to "
    "any one institution or examination type, and second, that the trend in both government policy and "
    "institutional practice is toward centralised, systematic, technology-backed verification rather than "
    "continued reliance on manual, per-candidate checking."
)

body(
    "Within this national picture, O'Level results specifically occupy a particular position: they are the "
    "single credential every university admission process depends on, submitted at the highest volume of "
    "any qualification type. Unlike degree certificates, which are typically verified once at employment "
    "or further study, O'Level results must be checked at admission scale, every session, by every "
    "receiving institution independently. This repetition is precisely what makes the manual process "
    "documented in Chapter One unsustainable, and it is also why the systems reviewed in Section 2.3, which "
    "largely target post-graduation certificate verification rather than O'Level admission screening, leave "
    "the gap this study addresses."
)

heading2('2.2.2  Role-Based Access Control (RBAC)')

body(
    "Role-Based Access Control is the security model this study uses to scope what different tiers of "
    "admission staff can see and do within the system, and it is well established in the literature as the "
    "appropriate mechanism for exactly this kind of institutional, hierarchy-based access problem. Marquis "
    "(2024), studying RBAC's effectiveness in mitigating insider risk across technology, finance, "
    "healthcare, and government organisations, found that RBAC significantly reduces unauthorised access "
    "and data breaches when properly implemented, while also identifying role-definition complexity and "
    "adapting to dynamic access needs as the main implementation challenges. That finding is directly "
    "relevant to this study's decision to keep role tiers small and clearly bounded (junior officer, officer, "
    "supervisor) rather than building an elaborate permission matrix that would be harder to reason about "
    "and audit. Mpamugo and Ansa (2024) implemented RBAC alongside OAuth 2.0 in an Android mobile "
    "application, using a waterfall methodology to define hierarchical role structures that govern "
    "authentication and authorisation; their work confirms that RBAC integrates cleanly with modern "
    "token-based authentication flows, which is the same pairing this study adopts. The RBAC tier is derived "
    "from an authenticated officer's role claim inside a signed session token, checked on every request "
    "rather than only at login."
)

body(
    "A recurring theme across both studies is that RBAC's value is not merely restricting access but making "
    "access accountable: every action can be traced to a role, and by extension, to the person occupying "
    "it. This is the same reasoning behind the officer-attributed audit trail described in Chapter One and "
    "implemented in this system. RBAC and audit logging are treated here as two halves of the same "
    "accountability mechanism, not as separate features."
)

heading2('2.2.3  Token-Based Authentication and JSON Web Tokens (JWT)')

body(
    "This system authenticates admission officers using signed, stateless session tokens rather than "
    "server-side session storage, and JSON Web Tokens (JWT) are the specific mechanism used. Bucko, Vishi, "
    "Krasniqi and Rexha (2023) proposed strengthening JWT-based authentication by incorporating user "
    "behaviour history (password-attempt counts, IP-address consistency, and user-agent type) into a "
    "trust score maintained alongside the token, implemented against a PostgreSQL-backed .NET application. "
    "Their central finding, that a bare JWT is only as trustworthy as the checks wrapped around its "
    "issuance and validation, informed this study's decision to pair JWT sessions with rate-limited login "
    "attempts and httpOnly, signed cookies rather than exposing tokens to client-side JavaScript. Rana, "
    "Pandey, Mishra and Kandu (2023) examined JWT in combination with the HMAC SHA-256 signing algorithm "
    "specifically for web application security, concluding that the pairing offers strong integrity and "
    "authenticity guarantees for token-based systems provided the signing secret is properly protected, the "
    "same signing approach this system's authentication layer relies on. Amer and Sobh (2024) went "
    "further, proposing a framework for token-based Web API authentication with automatic token expiry and "
    "automatic refresh (AEAR), designed specifically to defend against token-theft-through-redirection, "
    "cross-site request forgery, and cross-site scripting. That is the exact attack surface this study's own "
    "httpOnly-cookie, short-lived-session design is intended to close."
)

body(
    "Read together, these three sources converge on the same conclusion: JWT is a sound authentication "
    "mechanism for a system like this one, but its security is not automatic. It depends on how the token "
    "is signed, where it is stored on the client, and how its lifetime is managed. This study's "
    "authentication layer reflects that conclusion directly, using signed, httpOnly, time-limited session "
    "cookies rather than tokens exposed to client-side storage."
)

heading2('2.2.4  Database Concurrency, Atomicity, and Serverless Architectures')

body(
    "A specific technical risk identified in Chapter One is that two verification requests submitting the "
    "same token at the same moment could, without protection, both be accepted, corrupting the integrity "
    "of the verification record. Bayya (2024) examined exactly this class of problem in distributed "
    "database systems, analysing two-phase commit protocols, locking strategies, and fault-tolerance "
    "techniques for ensuring atomicity and concurrency under high-performance conditions, and concluded "
    "that guaranteeing atomic, all-or-nothing updates at the point of write, rather than relying on "
    "application-level checks performed before a separate write, is the reliable way to prevent this class "
    "of race condition. This is the same principle this study's token-redemption logic follows: token "
    "validity and redemption are checked and updated in a single atomic database operation, guarded by a "
    "conditional write, so that a second concurrent request attempting to redeem an already-claimed token "
    "fails at the database level rather than depending on an earlier read that could already be stale by "
    "the time the write happens."
)

body(
    "Because this system is deployed on serverless infrastructure rather than a traditional always-on "
    "server, Mullapudi (2025) is directly relevant: his review of serverless database architectures "
    "examines storage-compute disaggregation, stateless query execution, and distributed transaction "
    "management, and identifies cold-start latency and cost predictability as the main trade-offs "
    "serverless deployments accept in exchange for automatic scaling and the elimination of idle-server "
    "cost. Both of these trade-offs are directly visible in this study's own deployment: the system uses a "
    "connection-pooled, serverless-native database specifically to avoid connection exhaustion under "
    "serverless function cold starts, and function cold-start latency is an accepted, monitored cost of the "
    "architecture rather than an oversight."
)

heading2('2.2.5  API Rate Limiting and Web Application Security')

body(
    "Because both the candidate-facing submission endpoint and the officer login endpoint are open to "
    "repeated automated requests, rate limiting is a necessary defence rather than an optional hardening "
    "step. Manoharan (2024), in a systematic analysis of API rate-limiting mechanisms in SaaS applications, "
    "compared Token Bucket, Leaky Bucket, and Sliding Window algorithms and found that context-aware, "
    "sliding-window rate limiting achieved a 94% reduction in successful denial-of-service attempts "
    "compared to simple IP-based limiting, with a false-positive rate of only 2.3% against legitimate "
    "traffic. This finding directly informed the choice of a sliding-window rate limiter for this system's "
    "authentication and public submission endpoints, over a simpler fixed-window or IP-only approach, since "
    "the marginal implementation cost of sliding-window limiting is small relative to the meaningfully "
    "better protection it demonstrated."
)

heading2('2.2.6  Frontend Architecture and Single-Page Application Performance')

body(
    "The candidate-facing and officer-facing interfaces in this system are both built as a single-page "
    "application, and the choice of frontend framework has a measurable effect on how that interface "
    "performs under real use. Piastou (2023), benchmarking React, Angular, and Vue.js across load time, "
    "rendering speed, memory consumption, and CPU usage, found that React's virtual DOM implementation "
    "gives it strong rendering performance, though state management requires deliberate optimisation to "
    "avoid unnecessary re-renders as an application grows. This finding shaped two concrete decisions in "
    "this system's frontend: state updates that trigger table re-fetches (search, sort, filter, and page "
    "changes on the officer dashboard) are handled through explicit event handlers rather than broad "
    "reactive effects, and pagination is resolved server-side rather than by rendering the full applicant "
    "set into the DOM at once. Both choices are aimed directly at the state-management overhead Piastou's "
    "benchmarking identified as React's main performance risk at scale."
)

blank()

# ── 2.3 Review of Related Systems ────────────────────────────────────────────
heading2('2.3     Review of Related Systems')

heading2('2.3.1  Blockchain-Based Academic Certificate Verification Systems')

body(
    "The most active strand of academic-verification research in and around Nigeria in recent years has "
    "been blockchain-based certificate verification. Said, Dida, Kosia and Sinde (2023) proposed a "
    "blockchain-based conceptual model for educational certificate verification in Tanzania, arguing that "
    "blockchain's immutability, transparency, and consensus properties make it well suited to defeating "
    "certificate forgery, which they identify as a persistent problem across East and West African "
    "education systems alike. Within Nigeria specifically, Olaiya and Akinyede (2024) applied a "
    "decentralised blockchain architecture to a Nigerian university's certificate verification context, "
    "directly addressing the unreliable verification and data-integrity problems that motivate this study; "
    "Balogun (2025), at the University of Ibadan itself, designed a blockchain-based certificate "
    "verification system combining Ethereum smart contracts, IPFS storage, and PostgreSQL, producing "
    "QR-coded digital certificates; and Onoshioze et al. (2025) built a comparable Ethereum- and "
    "NFT-based academic verification framework as a case study at Benson Idahosa University."
)

body(
    "What is notable across all four of these systems is where they stop: every one of them is scoped to "
    "post-graduation certificate verification, confirming that a degree or diploma already issued by a "
    "university is genuine, rather than to the O'Level admission-screening problem this study addresses. "
    "None of them integrates with WAEC or NECO, and none of them operates at the admission stage, before a "
    "candidate has even been offered a place. This is not a shortcoming of those systems; it is simply a "
    "different point in the credential lifecycle. But it does mean that, despite a genuinely active body of "
    "Nigerian and regional research on blockchain-based credential verification, the specific problem of "
    "verifying O'Level results at the point of admission remains unaddressed by the systems reviewed here. "
    "That is precisely the gap Section 2.5 returns to."
)

heading2("2.3.2  Existing O'Level Verification Channels")

body(
    "Outside the academic blockchain literature, two verification channels already exist and are in active "
    "use by Nigerian institutions today. WAEC and NECO both operate their own online results-verification "
    "portals, allowing a PIN and examination number to be checked directly against the examination body's "
    "database. These portals are the authoritative source of truth this study's simulated data layer is "
    "modelled on, and they are also the reason this study's live-integration pathway, discussed in Section "
    "1.5.3, is architecturally straightforward: the target integration surface already exists and is "
    "publicly documented, even though formal institutional access to it is outside this study's scope. "
    "Separately, Olabisi Onabanjo University operates its own O'Level Result Verification Portal, an online "
    "system that captures exam details, charges a processing fee, and produces a printable slip for the "
    "candidate. This is the closest existing system to what this study builds in intent, an "
    "institution-specific, O'Level-focused verification portal, but its backend validation remains manual: "
    "the portal captures and formats submitted data for staff, rather than validating it automatically "
    "against the examination body in real time. Obilikwu, Usman and Kwaghtyo (2019), in earlier work "
    "predating this review's 2023 window but useful as a baseline, built a generic web-based certificate "
    "verification system for Nigerian universities using PHP and MySQL under an Object-Oriented Analysis "
    "and Design Methodology (OOADM), and identified the same limitation: no API integration and no "
    "real-time validation, only faster manual lookup. The pattern across all of these systems is "
    "consistent: Nigerian institutions have repeatedly built portals that digitise the paperwork of "
    "verification without automating the verification decision itself. This study's atomic, "
    "database-backed token validation, checked automatically at submission rather than manually by staff "
    "after the fact, is the specific piece none of these existing channels provide."
)

heading2('2.3.3  E-Governance and Digital Public Service Delivery in Nigeria')

body(
    "Because a university admission office is fundamentally a public-service function, the broader "
    "e-governance literature on digital service delivery in Nigeria is also relevant context. Ogu and "
    "Chukwurah (2023), studying e-governance and public service delivery in the Anambra State Civil Service "
    "between 2018 and 2022, found that digital tools improved service delivery outcomes but that adoption "
    "was uneven and frequently constrained by infrastructure and institutional capacity rather than by the "
    "technology itself. Inakefe, Bassey and Amadi (2024) reached a related conclusion in their evaluation of "
    "digital-tool implementation in e-governance reforms in the Cross River State Civil Service, identifying "
    "policy and institutional factors, not purely technical ones, as the main determinants of whether a "
    "digital reform succeeds. Both studies reinforce a point this study takes seriously in its own scope: a "
    "technically sound verification system is a necessary but not sufficient condition for improving the "
    "admission office's process. The system's design, a simulated-then-live integration path, a "
    "role-based dashboard that fits into how the office already assigns responsibility, and a phased "
    "iterative rollout described in Chapter Three, is deliberately built to lower the institutional "
    "adoption barrier these studies identify as the more common point of failure."
)

blank()

# ── 2.4 Review of Software Development Methodologies ────────────────────────
heading2('2.4     Review of Software Development Methodologies')

body(
    "The choice of development methodology in Chapter Three is not incidental, and the literature offers a "
    "direct basis for it. Mishra and Alzoubi (2023), in a comparative analysis of structured (waterfall) "
    "versus agile software development, report that agile initiatives were successfully completed at "
    "roughly 40%, against approximately 15% for waterfall projects, and note that many organisations now "
    "adopt hybrid approaches that combine agile's iterative delivery with elements of structured planning "
    "where requirements are well understood in advance. This study's own requirements were, in one "
    "important respect, well understood from the outset: the core verification workflow was scoped early, "
    "as documented in Chapter One. Other requirements, particularly around access control, scale, "
    "and hardening, were refined only after the core system was working and could be evaluated against "
    "realistic use. That pattern is a closer fit to iterative, phase-gated agile delivery than to a single "
    "waterfall pass, and it is the methodology Chapter Three formally adopts and documents against this "
    "study's actual two-phase build history."
)

blank()

# ── 2.5 Summary and Identified Research Gap ──────────────────────────────────
heading2('2.5     Summary and Identified Research Gap')

body(
    "This chapter has reviewed literature across four areas directly relevant to this study. The conceptual "
    "review established that role-based access control, JWT-based authentication, atomic database "
    "transactions, rate limiting, and serverless architecture are all well-studied mechanisms individually, "
    "each with documented best practices this system's design follows. The review of related systems "
    "established that Nigerian and regional research on credential-verification technology is active and "
    "growing, but concentrated almost entirely on post-graduation certificate verification using blockchain. "
    "Said et al. (2023), Olaiya and Akinyede (2024), Balogun (2025), and Onoshioze et al. (2025) all fall "
    "into this category, while the existing O'Level-specific portals reviewed, from WAEC and NECO's own "
    "systems to Olabisi Onabanjo University's institutional portal, digitise the submission and formatting "
    "of verification requests without automating the verification decision itself. The e-governance review "
    "reinforced that institutional adoption, not technical capability, is typically the harder constraint on "
    "digital reform in Nigerian public-service contexts. The methodology review confirmed that an iterative, "
    "phase-gated development approach is both empirically better-performing and the better fit for a study "
    "whose requirements matured across two distinct build phases."
)

body(
    "The gap that emerges from this combined review is specific: no reviewed system provides real-time, "
    "automated O'Level result validation, integrated at the point of university admission, backed by an "
    "atomic and concurrency-safe database layer, and governed by role-based officer access with a full "
    "audit trail, built specifically for, and evaluated against, the operational realities of a Nigerian "
    "university admission office. This study exists to fill exactly that gap for the University of Ibadan, "
    "and Chapter Three sets out the methodology used to do so.",
    indent=True
)

blank()

# ── Save ─────────────────────────────────────────────────────────────────────
doc.save(path)
print(f'Saved: {path}')
