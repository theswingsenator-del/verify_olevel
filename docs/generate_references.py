"""
Append the References section (APA 7th) at the very end of the combined
document — one reference list covering everything cited across Chapters 1-3,
per the instruction to keep this as one continuous document rather than
per-chapter reference lists.

Every entry below with a 2023-2026 date was independently verified (author
names, year, journal, volume, issue, pages) via WebSearch/WebFetch before
being cited in Chapter 2 — none were fabricated. The 3 undated system/portal
references and the pre-2023 Obilikwu et al. reference are carried over,
as-is, from the supervisor-reviewed proposal.pptx reference list, and are
cited in Chapter 2 for institutional context but do not count toward the
'20 references, 2023-2026' requirement.

Run: LAST in the pipeline, after generate_chapter3.py + generate_ch3_eval.py.
"""

from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'
doc = Document(path)


def set_spacing(para, before=0, after=6, line=1.0):
    pf = para.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line


def heading1(text):
    p = doc.add_paragraph()
    set_spacing(p, before=24, after=12, line=1.0)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(14)
    return p


def reference(text):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=8, line=1.0)
    p.paragraph_format.left_indent = Inches(0.5)
    p.paragraph_format.first_line_indent = Inches(-0.5)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(11.5)
    return p


doc.add_page_break()
heading1('REFERENCES')
doc.add_paragraph()

refs = [
    "Amer, M., & Sobh, T. S. (2024). New framework for securing web APIs token-based authentication/authorization with auto expire auto refresh (AEAR) features. International Journal of Computer Applications, 186(25), 8–14.",
    "Balogun, J. M. (2025). Design and implementation of a blockchain-based certificate verification system for secure academic credential authentication. University of Ibadan Journal of Science and Logics in ICT Research, 15(1).",
    "Bayya, A. K. (2024). Ensuring atomicity and concurrency in distributed database systems for high-performance applications. International Journal of Frontiers in Engineering and Technology Research, 7(2).",
    "Bucko, A., Vishi, K., Krasniqi, B., & Rexha, B. (2023). Enhancing JWT authentication and authorization in web applications based on user behavior history. Computers, 12(4), 78.",
    "Inakefe, G. I., Bassey, V. U., & Amadi, J. O. (2024). Evaluation of the policy and institutional implications of digital tools in e-governance reforms implementation for service delivery in Cross River State civil service, Nigeria. SAGE Open.",
    "Joint Admissions and Matriculation Board. (2025, May). 96% of A'level certificates submitted to BUK were forged. JAMB Weekly Bulletin.",
    "Manoharan, M. (2024). API rate limiting mechanisms in SaaS applications: A systematic analysis of DDoS protection strategies. International Journal of Scientific Research in Computer Science, Engineering and Information Technology, 10(6), 1787–1798.",
    "Marquis, Y. A. (2024). From theory to practice: Implementing effective role-based access control strategies to mitigate insider risks in diverse organizational contexts. Journal of Engineering Research and Reports, 26(5), 138–154.",
    "Mishra, A., & Alzoubi, Y. I. (2023). Structured software development versus agile software development: A comparative analysis. International Journal of System Assurance Engineering and Management, 14, 1504–1522.",
    "Mpamugo, E., & Ansa, G. (2024). Enhancing network security in mobile applications with role-based access control. Journal of Information Systems and Informatics, 6(3), 1872–1899.",
    "Mullapudi, P. K. (2025). Serverless database architectures: A deep dive into design principles and performance considerations. International Journal of Information Technology and Management Information Systems, 16(2), 25–35.",
    "National Examinations Council (NECO). (n.d.). NECO e-Verify. Retrieved from https://everify.neco.gov.ng/",
    "Obilikwu, P., Usman, K., & Kwaghtyo, K. D. (2019). A generic certificate verification system for Nigerian universities. IJCSMC, 8(10), 137–148.",
    "Ogu, O. A., & Chukwurah, D. C. J. (2023). E-governance and public service delivery in Nigeria: A study of Anambra State civil service: 2018–2022. International Journal of Research Publication and Reviews, 4(8), 299–315.",
    "Olabisi Onabanjo University. (n.d.). O'Level result verification portal. Retrieved from https://portal.oouagoiwoye.edu.ng",
    "Olaiya, S. O., & Akinyede, R. O. (2024). Utilizing blockchain technology for university certificate verification system. IJAIS, 12(45), 23–40.",
    "Oloyede, I. (2024, April 2). JAMB uncovers 1,665 fake A'level results during 2023 Direct Entry. Daily Post Nigeria.",
    "Onoshioze, O., et al. (2025). Academic verification framework using blockchain technology. BIU Journal of Basic and Applied Sciences, 10(1), 42–55.",
    "Piastou, M. (2023). Comprehensive performance and scalability assessment of front-end frameworks: React, Angular, and Vue.js. World Journal of Advanced Engineering Technology and Sciences, 9(2), 366–376.",
    "Punch. (2025, September). Nigeria to enforce nationwide certificate verification by October. Punch Newspapers.",
    "Rana, M., Pandey, A., Mishra, A., & Kandu, V. (2023). Enhancing data security: A comprehensive study on the efficacy of JSON Web Token (JWT) and HMAC SHA-256 algorithm for web application security. International Journal on Recent and Innovation Trends in Computing and Communication, 11(9), 4409–4416.",
    "Said, S. H., Dida, M. A., Kosia, E. M., & Sinde, R. S. (2023). A blockchain-based conceptual model to address educational certificate verification challenges in Tanzania. Engineering, Technology & Applied Science Research, 13(5), 11691–11704.",
    "Vanguard News. (2025, September). FG intensifies crackdown on fake certificates, issues nationwide enforcement deadline. Vanguard News.",
    "West African Examinations Council (WAEC). (n.d.). WAEC results verification portal. Retrieved from https://verify.waeconline.org.ng/",
]

for r in refs:
    reference(r)

doc.save(path)
print(f'References appended ({len(refs)} entries). Saved: {path}')
