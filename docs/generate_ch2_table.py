"""
Insert a comparative summary table into Chapter 2, Section 2.3, right after
the "Existing O'Level Verification Channels" subsection (2.3.2) and before
"E-Governance and Digital Public Service Delivery" (2.3.3).

Run AFTER generate_chapter2.py and BEFORE generate_chapter3.py (it locates
2.3.3's heading paragraph and inserts before it).
"""

from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.shared import RGBColor

path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'
doc = Document(path)

ANCHOR_TEXT = '2.3.3  E-Governance and Digital Public Service Delivery in Nigeria'

anchor = None
for p in doc.paragraphs:
    if p.text.strip() == ANCHOR_TEXT:
        anchor = p
        break

if anchor is None:
    raise SystemExit(f'Anchor paragraph not found: {ANCHOR_TEXT!r}')


def styled_run(p, text, bold=False, italic=False, size=12):
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.name = 'Times New Roman'
    r.font.size = Pt(size)
    return r


# ── Caption paragraph, inserted before the anchor ───────────────────────────
cap = anchor.insert_paragraph_before()
cap.paragraph_format.space_before = Pt(12)
cap.paragraph_format.space_after = Pt(4)
styled_run(cap, 'Table 2.1 — Comparative Summary of Reviewed Verification Systems', bold=True, italic=True, size=10.5)
cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

# ── Table, inserted at the same position via XML manipulation ──────────────
rows = [
    ('System / Study', 'Approach', 'Scope', 'Automated at Admission?'),
    ('Said et al. (2023) — Tanzania', 'Blockchain conceptual model', 'Post-graduation certificates', 'No'),
    ('Olaiya & Akinyede (2024)', 'Decentralised blockchain, Nigerian university', 'Post-graduation certificates', 'No'),
    ('Balogun (2025) — U.I.', 'Ethereum + IPFS + PostgreSQL, QR-coded certs', 'Post-graduation certificates', 'No'),
    ('Onoshioze et al. (2025) — BIU', 'Ethereum + NFT-minted certificates', 'Post-graduation certificates', 'No'),
    ('WAEC / NECO result portals', "Online PIN + exam-number lookup", "O'Level results (self-check)", 'Manual (per-lookup, no admission integration)'),
    ('Olabisi Onabanjo Univ. portal', 'Online capture + printable slip', "O'Level admission intake", 'No (manual backend validation)'),
    ('Obilikwu et al. (2019)', 'PHP/MySQL certificate lookup, OOADM', 'General university certificates', 'No (faster manual lookup only)'),
    ('This study', 'Atomic DB validation + RBAC dashboard', "O'Level results, at admission", 'Yes'),
]

tbl = doc.add_table(rows=len(rows), cols=len(rows[0]))
tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
tbl.style = 'Table Grid'

widths = [Inches(1.7), Inches(2.3), Inches(1.8), Inches(1.7)]
for ci, w in enumerate(widths):
    for row in tbl.rows:
        row.cells[ci].width = w

for ri, row_data in enumerate(rows):
    for ci, text in enumerate(row_data):
        cell = tbl.cell(ri, ci)
        cell.text = ''
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(2)
        run = styled_run(p, text, bold=(ri == 0), size=9)
        if ri == 0:
            shd = cell._tc.get_or_add_tcPr()
            fill = shd.makeelement(qn('w:shd'), {qn('w:val'): 'clear', qn('w:fill'): '1c2b45'})
            shd.append(fill)
            run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            run.bold = True

# Move the freshly-created table (appended at document end by add_table)
# to sit right before the caption/anchor.
tbl_element = tbl._tbl
tbl_element.getparent().remove(tbl_element)
cap._p.addnext(tbl_element)

# small spacer paragraph after the table, before the anchor heading
spacer = anchor.insert_paragraph_before()
spacer.paragraph_format.space_after = Pt(6)

note = anchor.insert_paragraph_before()
note.paragraph_format.space_after = Pt(12)
r = styled_run(note,
    "As Table 2.1 shows, every reviewed blockchain-based system, and both existing O'Level-facing portals, "
    "stop short of automated validation at the point of admission. That is the specific capability this study "
    "implements.", size=11)
note.paragraph_format.first_line_indent = Inches(0.5)
note.paragraph_format.line_spacing = 2.0

doc.save(path)
print('Table inserted. Saved:', path)
