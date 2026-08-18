"""
Insert front matter — Table of Contents, List of Figures, List of Tables —
between the title page and Chapter One.

Two-pass approach:
  Pass 1 (--placeholder): insert with placeholder page-number tokens (PG0,
  PG1, ...), save. Then export to PDF and locate each heading's real final
  page number (now that front matter has shifted everything).
  Pass 2 (--patch): re-open the doc, find each PGn token run, replace its
  text with the real page number, save.

Run:
  python generate_frontmatter.py --placeholder
  (export PDF, run the page-locator, then)
  python generate_frontmatter.py --patch <PG0> <PG1> ... <PGn>   (in order)
"""

import sys
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER, WD_BREAK

path = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\Chapter1_2_3_VerifyUI.docx'

# (indent_level, label) in document order — must match the real heading text.
TOC_ENTRIES = [
    (0, 'CHAPTER ONE: INTRODUCTION'),
    (1, '1.1     Background to the Study'),
    (1, '1.2     Statement of the Problem'),
    (1, '1.3     Aim and Objectives'),
    (1, '1.4     Significance of the Study'),
    (1, '1.5     Scope and Limitations'),
    (1, '1.6     Project Synopsis'),
    (1, '1.7     Definition of Terms'),
    (1, '1.8     Organisation of the Report'),
    (0, 'CHAPTER TWO: LITERATURE REVIEW'),
    (1, '2.1     Introduction'),
    (1, '2.2     Conceptual Review'),
    (1, '2.3     Review of Related Systems'),
    (1, '2.4     Review of Software Development Methodologies'),
    (1, '2.5     Summary and Identified Research Gap'),
    (0, 'CHAPTER THREE: METHODOLOGY'),
    (1, '3.1     Introduction'),
    (1, '3.2     Development Methodology'),
    (1, '3.3     System Analysis'),
    (1, '3.4     System Design'),
    (1, '3.5     Technology Stack'),
    (1, '3.6     Implementation'),
    (1, '3.7     Testing Strategy'),
    (1, '3.8     Simulated-to-Live Integration Strategy'),
    (1, '3.9     Requirements Traceability'),
    (1, '3.10   Testing and Evaluation Results'),
    (1, '3.11   Summary'),
    (0, 'REFERENCES'),
    (0, 'APPENDICES'),
]

LOF_ENTRIES = [
    'Figure 3.1 — System Architecture',
    'Figure 3.2 — Entity Relationship Diagram',
    'Figure 3.3 — Use Case Diagram',
    'Figure 3.4 — Sequence Diagram: Concurrent Token Verification',
]

LOT_ENTRIES = [
    'Table 2.1 — Comparative Summary of Reviewed Verification Systems',
    'Table 3.1 — Functional Requirements Traceability',
]


def add_toc_run(doc):
    doc_ = doc
    def run(p, text, bold=False, size=12, italic=False):
        r = p.add_run(text)
        r.bold = bold
        r.italic = italic
        r.font.name = 'Times New Roman'
        r.font.size = Pt(size)
        return r
    return run


def build_frontmatter(placeholder=True, page_values=None):
    doc = Document(path)
    run_ = add_toc_run(doc)

    anchor = None
    for p in doc.paragraphs:
        if p.text.strip() == 'CHAPTER ONE':
            anchor = p
            break
    if anchor is None:
        raise SystemExit('Could not find CHAPTER ONE heading anchor')

    counter = [0]

    def entry_line(label, indent_level, bold_top=False):
        p = anchor.insert_paragraph_before()
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.left_indent = Inches(0.3 * indent_level)
        tab_stops = p.paragraph_format.tab_stops
        tab_stops.add_tab_stop(Inches(6.3), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        run_(p, label, bold=bold_top, size=11.5 if indent_level else 12)
        run_(p, '\t', size=11.5)
        idx = counter[0]
        token = f'PG{idx}'
        counter[0] += 1
        if placeholder:
            run_(p, token, size=11.5)
        else:
            run_(p, str(page_values[idx]), size=11.5)
        return p

    title_p = anchor.insert_paragraph_before()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(18)
    run_(title_p, 'TABLE OF CONTENTS', bold=True, size=14)

    for level, label in TOC_ENTRIES:
        entry_line(label, level, bold_top=(level == 0))

    spacer = anchor.insert_paragraph_before()
    spacer.paragraph_format.space_after = Pt(0)

    lof_title = anchor.insert_paragraph_before()
    lof_title.paragraph_format.space_before = Pt(18)
    lof_title.paragraph_format.space_after = Pt(10)
    run_(lof_title, 'LIST OF FIGURES', bold=True, size=13)

    for label in LOF_ENTRIES:
        entry_line(label, 1)

    spacer2 = anchor.insert_paragraph_before()
    spacer2.paragraph_format.space_after = Pt(0)

    lot_title = anchor.insert_paragraph_before()
    lot_title.paragraph_format.space_before = Pt(18)
    lot_title.paragraph_format.space_after = Pt(10)
    run_(lot_title, 'LIST OF TABLES', bold=True, size=13)

    for label in LOT_ENTRIES:
        entry_line(label, 1)

    # page break before real Chapter One
    pb = anchor.insert_paragraph_before()
    pb.add_run().add_break(WD_BREAK.PAGE)

    doc.save(path)
    print(f'Front matter inserted ({counter[0]} entries). Saved: {path}')


def patch_placeholders(page_values):
    doc = Document(path)
    replaced = 0
    for p in doc.paragraphs:
        for r in p.runs:
            if r.text.startswith('PG') and r.text[2:].isdigit():
                idx = int(r.text[2:])
                if idx < len(page_values):
                    r.text = str(page_values[idx])
                    replaced += 1
    doc.save(path)
    print(f'Patched {replaced} page-number tokens. Saved: {path}')


if __name__ == '__main__':
    if '--placeholder' in sys.argv:
        build_frontmatter(placeholder=True)
    elif '--patch' in sys.argv:
        vals = sys.argv[sys.argv.index('--patch') + 1:]
        patch_placeholders([int(v) for v in vals])
    else:
        print('Usage: --placeholder | --patch <p0> <p1> ...')
