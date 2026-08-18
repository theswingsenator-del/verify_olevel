"""
Part 2 of 2: insert the real methodology content into proposal.pptx as new
slides, styled to match the existing ivory/navy/gold visual system exactly
(reusing MASTER_IVORY / MASTER_INDIGO layouts, which already carry the
correct background fill + gold divider — nothing hand-drawn that could
drift from the established look).

Run AFTER merge_proposal_methodology.py (which fixes the 3 existing-slide
errors first, while shape names/positions are still predictable).

New slides, in final order, inserted right after "Proposed Solution" and
before "System Architecture":
  Why This Approach -> Phase 1 -> Phase 2 -> Requirements -> Architecture
  (existing) -> Database Design -> Who Uses It -> Hardest Problem (setup)
  -> Hardest Problem (diagram) -> Simulation Strategy (existing) ->
  Technology Stack (existing) -> Testing So Far -> Roadmap

The old one-slide "METHODOLOGY" stub (structured-SDLC framing, which
contradicted the Agile framing used everywhere else) is deleted — its
content is superseded by the new Why-This-Approach + Phase 1 + Phase 2
slides.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

HERE = os.path.dirname(__file__)
PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
FIG = os.path.join(HERE, 'figures_light')

IVORY = RGBColor(0xfa, 0xf7, 0xf2)
INDIGO_BG = RGBColor(0x1a, 0x10, 0x40)
NAVY = RGBColor(0x1a, 0x10, 0x40)
NAVY_CARD = RGBColor(0x2d, 0x1b, 0x69)
GOLD = RGBColor(0xd4, 0xa8, 0x43)
CREAM = RGBColor(0xf5, 0xf0, 0xe8)
BODY = RGBColor(0x22, 0x22, 0x22)
SUBTITLE_PURPLE = RGBColor(0x2d, 0x1b, 0x69)
LAVENDER = RGBColor(0xe8, 0xe0, 0xf0)
GREEN = RGBColor(0x1f, 0x8a, 0x5f)
RED = RGBColor(0xb3, 0x35, 0x2a)
GREEN_BG = RGBColor(0xe3, 0xf3, 0xea)
RED_BG = RGBColor(0xf6, 0xde, 0xdb)

HEAD = 'Georgia'
BODY_F = 'Arial'

prs = Presentation(PATH)
IVORY_LAYOUT = prs.slide_layouts[2]
INDIGO_LAYOUT = prs.slide_layouts[1]
SW, SH = 10, 5.625


def textbox(slide, x, y, w, h, text, size=14, bold=False, italic=False, color=BODY,
            font=BODY_F, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.0):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    for i, line in enumerate(text.split('\n')):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = line_spacing
        r = p.add_run()
        r.text = line
        r.font.size = Pt(size); r.font.bold = bold; r.font.italic = italic
        r.font.name = font; r.font.color.rgb = color
    return tb


def card(slide, x, y, w, h, fill=None, border=None, line_w=1.0):
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill is not None:
        shp.fill.solid(); shp.fill.fore_color.rgb = fill
    else:
        shp.fill.background()
    if border is not None:
        shp.line.color.rgb = border; shp.line.width = Pt(line_w)
    else:
        shp.line.fill.background()
    shp.shadow.inherit = False
    return shp


def new_slide(layout, title, subtitle, num, dark=False):
    slide = prs.slides.add_slide(layout)
    title_color = CREAM if dark else NAVY
    sub_color = LAVENDER if dark else SUBTITLE_PURPLE
    textbox(slide, 0.5, 0.2, 9.0, 0.6, title, size=28, bold=True, color=title_color, font=HEAD)
    textbox(slide, 0.5, 0.9, 9.0, 0.4, subtitle, size=16, color=sub_color, font=BODY_F)
    num_color = GOLD if dark else NAVY
    textbox(slide, 9.35, 5.28, 0.55, 0.3, str(num), size=11, color=num_color, align=PP_ALIGN.RIGHT)
    return slide


slides_created = []  # keep references in creation order for later reordering


# ─────────────────────────────────────────────────────────────────────────
# 1. WHY THIS APPROACH
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'WHY THIS APPROACH', 'An iterative, Agile methodology', 0)
reasons = [
    ('Requirements were partly known, partly not', 'The core verification flow was clear from day one. Access control and scale needs only became clear once something existed to react to.'),
    ('Working software beats a working document', 'A small piece that runs and gets tested teaches more than a diagram of a piece that does not exist yet.'),
    ('Each step gets checked before the next starts', 'Build a slice, test it, then decide what the next slice should be, rather than guessing the whole system up front.'),
]
y = 1.55
for t, d in reasons:
    card(s, 0.5, y, 9.0, 1.15, fill=RGBColor(0xf3, 0xef, 0xe6))
    textbox(s, 0.75, y + 0.15, 8.5, 0.4, t, size=14.5, bold=True, color=NAVY_CARD)
    textbox(s, 0.75, y + 0.55, 8.5, 0.55, d, size=11.5, color=BODY, line_spacing=1.15)
    y += 1.32
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 2. PHASE 1
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(INDIGO_LAYOUT, 'METHODOLOGY \u00b7 PHASE 1 OF 2', 'Core verification pipeline', 0, dark=True)
card(s, 0.5, 1.5, 9.0, 3.3, fill=NAVY_CARD)
textbox(s, 0.8, 1.7, 5, 0.3, 'WHAT WAS BUILT', size=11, bold=True, color=GOLD)
items1 = ['A real database and backend, not a mocked one', 'A candidate submission portal',
          'Automated checking of submitted tokens', 'An officer dashboard, built from scratch']
for i, it in enumerate(items1):
    textbox(s, 0.8, 2.15 + i * 0.5, 8.4, 0.45, '\u00b7  ' + it, size=13.5, color=CREAM)
textbox(s, 0.8, 4.35, 8.4, 0.4, 'Outcome: a working pipeline, end to end, ready to react to.', size=11.5, italic=True, color=GOLD)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 3. PHASE 2
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'METHODOLOGY \u00b7 PHASE 2 OF 2', 'Access control, scale, hardening', 0)
textbox(s, 0.5, 1.5, 8.8, 0.4, 'What Phase 1 exposed once it existed and could be tested.', size=12, color=SUBTITLE_PURPLE)
card(s, 0.5, 2.0, 9.0, 3.0, fill=RGBColor(0xf3, 0xef, 0xe6))
textbox(s, 0.8, 2.2, 5, 0.3, 'WHAT WAS ADDED', size=11, bold=True, color=NAVY_CARD)
items2 = ['Role-based access, three tiers of officer', 'Pagination tested against thousands of records',
          'A self-service status check for candidates', 'Security headers and an automated test suite']
for i, it in enumerate(items2):
    textbox(s, 0.8, 2.65 + i * 0.5, 8.4, 0.45, '\u00b7  ' + it, size=13.5, color=BODY)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 4. REQUIREMENTS
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'SYSTEM ANALYSIS', 'What the system needs to do', 0)
reqs = [
    ('Candidates', 'Submit results, and check status later without resubmitting a token.'),
    ('Officers', 'See applicants assigned to them, review, and flag anything unusual.'),
    ('Supervisors', 'See everything, across all officers, unrestricted.'),
    ('The system itself', 'Catch a bad or reused token immediately, never twice.'),
]
for i, (t, d) in enumerate(reqs):
    r, c = divmod(i, 2)
    x = 0.5 + c * 4.6
    y = 1.55 + r * 1.85
    card(s, x, y, 4.35, 1.65, fill=RGBColor(0xf3, 0xef, 0xe6))
    textbox(s, x + 0.25, y + 0.18, 3.9, 0.35, t, size=14.5, bold=True, color=NAVY_CARD)
    textbox(s, x + 0.25, y + 0.6, 3.9, 0.95, d, size=11.5, color=BODY, line_spacing=1.2)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 5. DATABASE DESIGN (ERD)
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'SYSTEM DESIGN', 'What gets stored, and how it connects', 0)
pic = s.shapes.add_picture(os.path.join(FIG, 'fig_erd.png'), Inches(0.4), Inches(1.6), width=Inches(9.2))
if pic.height > Inches(3.7):
    scale = Inches(3.7) / pic.height
    pic.width = int(pic.width * scale); pic.height = Inches(3.7)
    pic.left = Inches((SW - Emu(pic.width) / 914400) / 2)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 6. USE CASE
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'SYSTEM DESIGN', 'Who does what', 0)
pic = s.shapes.add_picture(os.path.join(FIG, 'fig_usecase.png'), Inches(1.2), Inches(1.5), height=Inches(3.9))
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 7. HARDEST PROBLEM — setup
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(INDIGO_LAYOUT, 'THE HARDEST TECHNICAL PROBLEM', 'What if two people submit the same token at once?', 0, dark=True)
textbox(s, 0.5, 1.45, 8.8, 0.7,
        'A candidate could submit twice by accident, or a slow connection could retry a\nsubmission. Either way, the same token could arrive twice, at nearly the same time.',
        size=11.5, color=LAVENDER, line_spacing=1.2)
card(s, 0.5, 2.35, 4.35, 2.6, fill=NAVY_CARD, border=RED, line_w=1.5)
textbox(s, 0.75, 2.55, 3.9, 0.3, 'IF THIS IS NOT HANDLED', size=10.5, bold=True, color=RGBColor(0xf0, 0x9a, 0x8f))
textbox(s, 0.75, 2.95, 3.9, 1.8, 'Both requests could read the token as unused before either finishes writing, and both would go through as verified.', size=11.5, color=CREAM, line_spacing=1.3)
card(s, 5.15, 2.35, 4.35, 2.6, fill=NAVY_CARD, border=GREEN, line_w=1.5)
textbox(s, 5.4, 2.55, 3.9, 0.3, 'WHAT THIS SYSTEM DOES', size=10.5, bold=True, color=RGBColor(0x7d, 0xe0, 0xb5))
textbox(s, 5.4, 2.95, 3.9, 1.8, 'The check-and-mark-used step happens as one single database operation. Whichever request arrives first wins; the second is rejected automatically.', size=11.5, color=CREAM, line_spacing=1.3)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 8. HARDEST PROBLEM — sequence diagram
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'THE HARDEST TECHNICAL PROBLEM', 'Traced step by step', 0)
pic = s.shapes.add_picture(os.path.join(FIG, 'fig_sequence.png'), Inches(0.4), Inches(1.55), width=Inches(9.2))
if pic.height > Inches(3.8):
    scale = Inches(3.8) / pic.height
    pic.width = int(pic.width * scale); pic.height = Inches(3.8)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 9. TESTING SO FAR
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(IVORY_LAYOUT, 'TESTING', 'What has been checked so far', 0)
card(s, 0.5, 1.5, 5.4, 3.7, fill=RGBColor(0x0a, 0x0c, 0x14))
textbox(s, 0.75, 1.65, 4.9, 0.3, 'TERMINAL \u2014 npx vitest run', size=9.5, bold=True, color=RGBColor(0x8a, 0x8a, 0x8a), font='Consolas')
term = ['applicantsFilter.test.js  (7 tests)', 'rbac.test.js  (6 tests)', 'grades.test.js  (5 tests)',
        'auth/login.test.js  (6 tests)', 'verify.test.js  (8 tests, incl. race guard)']
for i, text in enumerate(term):
    textbox(s, 0.75, 2.0 + i * 0.34, 0.25, 0.3, '\u2713', size=11, color=GREEN, font='Consolas', bold=True)
    textbox(s, 1.05, 2.0 + i * 0.34, 4.6, 0.3, text, size=10.5, color=CREAM, font='Consolas')
textbox(s, 0.75, 3.85, 4.6, 0.3, 'Test Files  5 passed (5)', size=11, color=GREEN, font='Consolas', bold=True)
textbox(s, 0.75, 4.15, 4.6, 0.3, 'Tests       32 passed (32)', size=11, color=GREEN, font='Consolas', bold=True)
textbox(s, 0.75, 4.5, 4.7, 0.6, 'Unit tests against a mocked database,\nnot yet a full integration or user test.', size=9, color=RGBColor(0x8a, 0x8a, 0x8a), font='Consolas', line_spacing=1.2)

card(s, 6.1, 1.5, 3.4, 3.7, fill=RGBColor(0xf3, 0xef, 0xe6))
textbox(s, 6.35, 1.7, 3.0, 0.3, 'ALSO CHECKED', size=10.5, bold=True, color=NAVY_CARD)
checks = [('5,437', 'test records used to check pagination at scale'),
          ('3', 'access tiers checked for correct scoping'),
          ('0', 'double-redemptions produced under retry testing')]
for i, (num, label) in enumerate(checks):
    y = 2.15 + i * 1.05
    textbox(s, 6.35, y, 3.0, 0.4, num, size=22, bold=True, color=NAVY_CARD)
    textbox(s, 6.35, y + 0.42, 3.0, 0.55, label, size=9.5, color=BODY, line_spacing=1.15)
slides_created.append(s)

# ─────────────────────────────────────────────────────────────────────────
# 10. ROADMAP
# ─────────────────────────────────────────────────────────────────────────
s = new_slide(INDIGO_LAYOUT, 'ROADMAP', 'What comes next', 0, dark=True)
roadmap = [
    ('Live WAEC / NECO integration', 'Move from the simulated data layer to a real connection once the institutional agreement is in place.'),
    ('Wider testing at scale', 'Extend beyond the current automated suite to broader scenario and load testing.'),
    ('Pilot with the admission office', 'Put the current build in front of real admission staff for hands-on feedback.'),
    ('Refinement', 'Tighten remaining edge cases as more real-world use surfaces them.'),
]
for i, (t, d) in enumerate(roadmap):
    r, c = divmod(i, 2)
    x = 0.5 + c * 4.6
    y = 1.55 + r * 1.85
    card(s, x, y, 4.35, 1.65, fill=NAVY_CARD)
    top_bar = card(s, x, y, 4.35, 0.06, fill=GOLD)
    textbox(s, x + 0.25, y + 0.18, 3.9, 0.35, t, size=13, bold=True, color=GOLD)
    textbox(s, x + 0.25, y + 0.58, 3.9, 1.0, d, size=10.5, color=CREAM, line_spacing=1.2)
slides_created.append(s)


prs.save(PATH)
print(f'Created {len(slides_created)} new slides (appended at end). Saved.')
print('Next: run reorder_and_renumber.py to place them correctly and fix all numbering.')
