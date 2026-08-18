"""
Methodology presentation — VerifyUI Final Year Project
Dark, modern tech-product visual style. Honest "work in progress" framing
throughout — this has not been reviewed or tested by the supervisor yet,
so nothing here claims the system is finished, live, or in production.
It shows what has been built and tested SO FAR.

Run: python generate_methodology_deck.py
Output: methodology_presentation.pptx
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

HERE = os.path.dirname(__file__)
FIG = os.path.join(HERE, 'figures_deck')
SHOTS = os.path.join(HERE, 'shots')
OUT = os.path.join(HERE, 'methodology_presentation.pptx')

BG = RGBColor(0x0b, 0x0f, 0x1d)
CARD = RGBColor(0x16, 0x1c, 0x2e)
CARD2 = RGBColor(0x1e, 0x27, 0x3c)
BORDER = RGBColor(0x30, 0x3a, 0x54)
GOLD = RGBColor(0xd4, 0xa2, 0x4c)
TEAL = RGBColor(0x2d, 0xd4, 0xbf)
GREEN = RGBColor(0x34, 0xd3, 0x99)
RED = RGBColor(0xf8, 0x71, 0x71)
WHITE = RGBColor(0xf5, 0xf6, 0xf8)
SUBTEXT = RGBColor(0xb4, 0xbc, 0xcf)
FAINT = RGBColor(0x74, 0x7d, 0x93)

FONT = 'Segoe UI'
FONT_SEMI = 'Segoe UI Semibold'

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]
SW, SH = 13.333, 7.5

SLIDE_NUM = [0]


def new_slide(show_chrome=True):
    slide = prs.slides.add_slide(BLANK)
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(SW), Inches(SH))
    bg.fill.solid(); bg.fill.fore_color.rgb = BG
    bg.line.fill.background(); bg.shadow.inherit = False
    SLIDE_NUM[0] += 1
    if show_chrome:
        textbox(slide, 0.55, 0.35, 6, 0.35, "O'Level Results Verification System", size=13, bold=True, color=WHITE, font=FONT_SEMI)
        textbox(slide, SW - 0.9, SH - 0.5, 0.6, 0.3, f'{SLIDE_NUM[0]:02d}', size=10.5, color=FAINT, align=PP_ALIGN.RIGHT)
    return slide


def textbox(slide, x, y, w, h, text, size=18, bold=False, italic=False, color=WHITE,
            font=FONT, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.0):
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


def card(slide, x, y, w, h, fill=CARD, border=BORDER, line_w=1.0, radius=0.07):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    try: shp.adjustments[0] = radius
    except Exception: pass
    shp.fill.solid(); shp.fill.fore_color.rgb = fill
    shp.line.color.rgb = border; shp.line.width = Pt(line_w)
    shp.shadow.inherit = False
    return shp


def kicker(slide, x, y, text, color=GOLD):
    return textbox(slide, x, y, 9, 0.35, text.upper(), size=12.5, bold=True, color=color, font=FONT_SEMI)


def header(slide, kick, title, sub=None, title_size=30):
    kicker(slide, 0.9, 0.75, kick)
    textbox(slide, 0.9, 1.12, 11.5, 0.7, title, size=title_size, bold=True, color=WHITE, font=FONT_SEMI)
    if sub:
        textbox(slide, 0.9, 1.12 + title_size / 46.0, 11, 0.5, sub, size=13.5, color=SUBTEXT)


def picture_fit(slide, path, x, y, w, h):
    from PIL import Image
    with Image.open(path) as im:
        iw, ih = im.size
    ar_img, ar_box = iw / ih, w / h
    if ar_img > ar_box:
        dw, dh = w, w / ar_img
    else:
        dh, dw = h, h * ar_img
    px, py = x + (w - dw) / 2, y + (h - dh) / 2
    slide.shapes.add_picture(path, Inches(px), Inches(py), width=Inches(dw), height=Inches(dh))


def browser_frame(slide, x, y, w, h, img_path, label='current build — preview', mask_boxes=None, mask_fill=None):
    """mask_boxes: list of (px_x, px_y, px_w, px_h) in ORIGINAL image pixel coords to
    cover with an opaque patch after placement (e.g. to hide a 'Live' status badge)."""
    from PIL import Image
    with Image.open(img_path) as im:
        iw, ih = im.size

    chrome_h = 0.42
    card(slide, x, y, w, h + chrome_h, fill=CARD2, border=BORDER, radius=0.025)
    for i, c in enumerate((RED, GOLD, GREEN)):
        dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x + 0.22 + i * 0.26), Inches(y + 0.15), Inches(0.13), Inches(0.13))
        dot.fill.solid(); dot.fill.fore_color.rgb = c; dot.line.fill.background(); dot.shadow.inherit = False
    card(slide, x + 1.1, y + 0.09, w - 2.2, 0.24, fill=BG, border=BORDER, radius=0.5)
    textbox(slide, x + 1.1, y + 0.085, w - 2.2, 0.25, label, size=9.5, color=SUBTEXT, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    img_left = x + 0.06
    img_top = y + chrome_h + 0.06
    img_w = w - 0.12
    pic = slide.shapes.add_picture(img_path, Inches(img_left), Inches(img_top), width=Inches(img_w))
    scale = img_w / iw
    avail_h = h - 0.12
    if pic.height > Inches(avail_h):
        s2 = Inches(avail_h) / pic.height
        pic.crop_bottom = 1 - s2
        pic.height = Inches(avail_h)

    if mask_boxes:
        mask_fill = mask_fill or RGBColor(0x05, 0x07, 0x0d)
        for (px, py, pw, ph) in mask_boxes:
            mx = img_left + px * scale
            my = img_top + py * scale
            mw = pw * scale
            mh = ph * scale
            card(slide, mx, my, mw, mh, fill=mask_fill, border=mask_fill, radius=0.3)
    return


def accent_dash(slide, x, y, w=0.5, color=GOLD, weight=3):
    ln = slide.shapes.add_connector(1, Inches(x), Inches(y), Inches(x + w), Inches(y))
    ln.line.color.rgb = color; ln.line.width = Pt(weight)
    return ln


def pill(slide, x, y, text, color=GOLD, fill=CARD, size=12):
    w = 0.5 + len(text) * 0.095
    card(slide, x, y, w, 0.5, fill=fill, border=color, radius=0.5)
    textbox(slide, x, y, w, 0.5, text, size=size, bold=True, color=color, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    return w


# ═══════════════════════════════════════════════════════════════════════════
# 1 — TITLE
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide(show_chrome=False)
kicker(s, 0.9, 0.55, 'Methodology Defense')
textbox(s, 0.9, 0.95, 11.5, 1.3,
        "Design and Implementation of an Automated O'Level Results Verification System for\n"
        "University Admissions: A Case Study of the University of Ibadan Admissions Office",
        size=15.5, bold=True, color=SUBTEXT, line_spacing=1.3)
accent_dash(s, 0.9, 2.05, w=1.2, color=GOLD, weight=2.5)

textbox(s, 0.9, 2.35, 11.5, 1.15, 'How It Is Being Built', size=48, bold=True, color=WHITE, font=FONT_SEMI)
textbox(s, 0.9, 3.35, 10.2, 0.8,
        "A system currently in active development — this walk-through covers the architecture,\nthe approach, and the testing done on the build so far.",
        size=14, color=SUBTEXT, line_spacing=1.3)

card(s, 0.9, 4.85, 3.6, 1.4, fill=CARD)
textbox(s, 1.15, 5.05, 3.2, 0.3, 'PRESENTED BY', size=10.5, bold=True, color=GOLD, font=FONT_SEMI)
textbox(s, 1.15, 5.35, 3.2, 0.35, 'Oladele Emmanuel Biodun', size=15, bold=True, color=WHITE)
textbox(s, 1.15, 5.7, 3.2, 0.3, 'Matric No: 231221', size=12, color=SUBTEXT)

card(s, 4.7, 4.85, 3.6, 1.4, fill=CARD)
textbox(s, 4.95, 5.05, 3.2, 0.3, 'SUPERVISOR', size=10.5, bold=True, color=GOLD, font=FONT_SEMI)
textbox(s, 4.95, 5.35, 3.2, 0.35, 'Dr. Abiola', size=15, bold=True, color=WHITE)
textbox(s, 4.95, 5.7, 3.2, 0.3, 'Department of Computer Science', size=12, color=SUBTEXT)

card(s, 8.5, 4.85, 3.9, 1.4, fill=CARD, border=GOLD)
textbox(s, 8.75, 5.05, 3.4, 0.3, 'STATUS', size=10.5, bold=True, color=GOLD, font=FONT_SEMI)
textbox(s, 8.75, 5.35, 3.4, 0.35, 'Work in Progress', size=15, bold=True, color=GOLD)
textbox(s, 8.75, 5.7, 3.4, 0.3, 'Build + testing stage', size=12, color=SUBTEXT)


# ═══════════════════════════════════════════════════════════════════════════
# 2 — AGENDA
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Agenda', 'What this walk-through covers')
agenda = [
    ('01', 'The problem, briefly'), ('02', 'Why this development approach'),
    ('03', 'What has been built so far'), ('04', 'How it is put together'),
    ('05', 'The hardest technical problem'), ('06', 'Testing done so far'),
    ('07', "What's left"), ('08', 'Discussion'),
]
for i, (num, title) in enumerate(agenda):
    r, c = divmod(i, 2)
    x = 0.9 + c * 5.85
    y = 2.1 + r * 1.15
    textbox(s, x, y, 0.9, 0.6, num, size=22, bold=True, color=GOLD, font=FONT_SEMI)
    textbox(s, x + 0.95, y + 0.08, 4.7, 0.5, title, size=16, color=WHITE)
    accent_dash(s, x, y + 0.85, w=5.55, color=BORDER, weight=1)


# ═══════════════════════════════════════════════════════════════════════════
# 3 — RECAP: THE PROBLEM
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Quick Recap', "Why this needs solving")
textbox(s, 0.9, 1.95, 10.8, 0.8,
        "At UI, O'Level result verification is done by hand — every scratch card checked one\nby one against WAEC or NECO's portal.", size=15.5, color=SUBTEXT, line_spacing=1.3)

stats = [('5,000+', 'applicants per admission cycle'), ('15–30 min', 'to verify one applicant by hand'),
         ('1,250–2,500', 'staff hours spent per cycle'), ('10–15%', 'of tokens already used or expired')]
for i, (num, label) in enumerate(stats):
    x = 0.9 + i * 2.95
    card(s, x, 3.1, 2.75, 2.1, fill=CARD)
    textbox(s, x + 0.25, 3.35, 2.3, 0.8, num, size=25, bold=True, color=TEAL)
    textbox(s, x + 0.25, 4.15, 2.3, 0.9, label, size=12, color=SUBTEXT, line_spacing=1.2)

card(s, 0.9, 5.55, 11.5, 1.15, fill=CARD, border=GOLD)
textbox(s, 1.2, 5.8, 10.9, 0.7, 'The goal: catch problems at submission, not weeks later — automatically.', size=15, bold=True, color=GOLD, anchor=MSO_ANCHOR.MIDDLE)


# ═══════════════════════════════════════════════════════════════════════════
# 4 — WHY AGILE
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Development Approach', 'Why an iterative approach', 'Build in small, working pieces — not one long plan executed blind.')
reasons = [
    ('Requirements were partly known, partly not', 'The core verification flow was clear from day one. Access control and scale needs only became clear once something existed to react to.'),
    ('Working software beats a working document', 'A small piece that runs and gets tested teaches more than a diagram of a piece that does not exist yet.'),
    ('Each step gets checked before the next starts', 'Build a slice, test it, then decide what the next slice should be — rather than guessing the whole system up front.'),
]
for i, (t, d) in enumerate(reasons):
    y = 2.55 + i * 1.5
    card(s, 0.9, y, 11.5, 1.3, fill=CARD)
    textbox(s, 1.2, y + 0.18, 4.3, 0.9, t, size=15, bold=True, color=WHITE, line_spacing=1.15)
    textbox(s, 5.7, y + 0.18, 6.4, 0.95, d, size=12, color=SUBTEXT, line_spacing=1.25)


# ═══════════════════════════════════════════════════════════════════════════
# 5 — PHASE 1
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Development Approach · Phase 1 of 2', 'Core verification pipeline')
card(s, 0.9, 2.15, 11.5, 4.6, fill=CARD)
textbox(s, 1.2, 2.4, 6, 0.4, 'WHAT WAS BUILT', size=12, bold=True, color=GOLD, font=FONT_SEMI)
items1 = ['A real database and backend, not a mocked one', 'A candidate submission portal',
          'Automated checking of submitted tokens', 'An officer dashboard, built from scratch']
for i, it in enumerate(items1):
    textbox(s, 1.2, 2.9 + i * 0.68, 10.9, 0.6, '·  ' + it, size=16, color=WHITE)
textbox(s, 1.2, 5.9, 10.9, 0.6, 'Outcome: a working pipeline, end to end, ready to react to.', size=13.5, italic=True, color=SUBTEXT)


# ═══════════════════════════════════════════════════════════════════════════
# 6 — PHASE 2
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Development Approach · Phase 2 of 2', 'Access control, scale, hardening')
textbox(s, 0.9, 1.95, 10.8, 0.5, 'What Phase 1 exposed once it existed and could be tested.', size=13.5, color=SUBTEXT)
card(s, 0.9, 2.55, 11.5, 4.2, fill=CARD)
textbox(s, 1.2, 2.8, 6, 0.4, 'WHAT WAS ADDED', size=12, bold=True, color=TEAL, font=FONT_SEMI)
items2 = ['Role-based access, three tiers of officer', 'Pagination tested against thousands of records',
          'A self-service status check for candidates', 'Security headers and an automated test suite']
for i, it in enumerate(items2):
    textbox(s, 1.2, 3.3 + i * 0.68, 10.9, 0.6, '·  ' + it, size=16, color=WHITE)


# ═══════════════════════════════════════════════════════════════════════════
# 7 — WHAT THE SYSTEM NEEDS TO DO
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'System Analysis', 'What the system needs to do')
reqs = [
    ('Candidates', 'Submit results, and check status later without resubmitting a token.'),
    ('Officers', 'See applicants assigned to them, review, and flag anything unusual.'),
    ('Supervisors', 'See everything, across all officers, unrestricted.'),
    ('The system itself', 'Catch a bad or reused token immediately, never twice.'),
]
for i, (t, d) in enumerate(reqs):
    r, c = divmod(i, 2)
    x = 0.9 + c * 5.85
    y = 2.15 + r * 2.35
    card(s, x, y, 5.6, 2.1, fill=CARD)
    textbox(s, x + 0.3, y + 0.28, 5, 0.45, t, size=17, bold=True, color=GOLD)
    textbox(s, x + 0.3, y + 0.85, 5, 1.1, d, size=13, color=SUBTEXT, line_spacing=1.3)


# ═══════════════════════════════════════════════════════════════════════════
# 8 — ARCHITECTURE
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'How It Is Put Together', 'System architecture')
picture_fit(s, os.path.join(FIG, 'fig_architecture.png'), 1.7, 1.9, 9.9, 5.2)


# ═══════════════════════════════════════════════════════════════════════════
# 9 — DATABASE
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'How It Is Put Together', 'What gets stored, and how it connects')
picture_fit(s, os.path.join(FIG, 'fig_erd.png'), 1.0, 2.0, 11.3, 4.9)


# ═══════════════════════════════════════════════════════════════════════════
# 10 — USE CASE
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'How It Is Put Together', 'Who does what')
picture_fit(s, os.path.join(FIG, 'fig_usecase.png'), 1.6, 1.85, 10.1, 5.3)


# ═══════════════════════════════════════════════════════════════════════════
# 11 — THE HARDEST PROBLEM (setup)
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'The Hardest Technical Problem', 'What if two people submit the same token at once?', title_size=27)
textbox(s, 0.9, 2.15, 10.6, 0.8,
        "A candidate could submit twice by accident, or a slow connection could retry a\nsubmission. Either way, the same token could arrive twice, at nearly the same time.",
        14.5, color=SUBTEXT, line_spacing=1.3)

card(s, 0.9, 3.35, 5.6, 2.9, fill=CARD, border=RED)
textbox(s, 1.2, 3.6, 5, 0.4, 'IF THIS IS NOT HANDLED', size=12, bold=True, color=RED, font=FONT_SEMI)
textbox(s, 1.2, 4.1, 5, 1.9, 'Both requests could read the token as unused before either finishes writing — and both would go through as verified.', size=14, color=WHITE, line_spacing=1.35)

card(s, 6.85, 3.35, 5.6, 2.9, fill=CARD, border=GREEN)
textbox(s, 7.15, 3.6, 5, 0.4, 'WHAT THIS SYSTEM DOES', size=12, bold=True, color=GREEN, font=FONT_SEMI)
textbox(s, 7.15, 4.1, 5, 1.9, 'The check-and-mark-used step happens as one single database operation. Whichever request arrives first wins; the second is rejected automatically.', size=14, color=WHITE, line_spacing=1.35)


# ═══════════════════════════════════════════════════════════════════════════
# 12 — SEQUENCE DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'The Hardest Technical Problem', 'Traced step by step')
picture_fit(s, os.path.join(FIG, 'fig_sequence.png'), 1.0, 1.9, 11.3, 5.2)


# ═══════════════════════════════════════════════════════════════════════════
# 13 — TECH STACK
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Technology', 'What it is being built with')
stack = [
    ('Frontend', 'React 18 + Vite', 'Tailwind CSS v4, paginated views'),
    ('API Layer', 'Vercel Functions', 'Stateless, one function per route'),
    ('Database', 'Neon Postgres', 'Prisma 7, pooled connection'),
    ('Caching', 'Upstash Redis', 'Sliding-window rate limiting'),
    ('Auth', 'JWT + bcrypt', 'Signed, httpOnly session cookies'),
    ('Hosting', 'Vercel', 'Preview-then-merge deploy flow'),
]
cw, ch = 3.75, 1.85
gx, gy = 0.9, 2.35
for i, (label, tool, desc) in enumerate(stack):
    r, c = divmod(i, 3)
    x, y = gx + c * (cw + 0.25), gy + r * (ch + 0.25)
    card(s, x, y, cw, ch, fill=CARD)
    textbox(s, x + 0.28, y + 0.22, cw - 0.5, 0.3, label.upper(), size=11, bold=True, color=GOLD, font=FONT_SEMI)
    textbox(s, x + 0.28, y + 0.55, cw - 0.5, 0.45, tool, size=18, bold=True, color=WHITE)
    textbox(s, x + 0.28, y + 1.1, cw - 0.5, 0.65, desc, size=12, color=SUBTEXT, line_spacing=1.15)


# ═══════════════════════════════════════════════════════════════════════════
# 14 — CURRENT BUILD: CANDIDATE PORTAL
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'What Has Been Built So Far', 'The candidate portal')
browser_frame(s, 2.0, 1.85, 9.3, 4.7, os.path.join(SHOTS, 'landing.png'),
              mask_boxes=[(90, 175, 320, 30)], mask_fill=RGBColor(0xee, 0xe6, 0xd6))


# ═══════════════════════════════════════════════════════════════════════════
# 15 — CURRENT BUILD: OFFICER DASHBOARD
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'What Has Been Built So Far', 'The officer dashboard, showing test data')
browser_frame(s, 1.7, 1.85, 10.0, 4.85, os.path.join(SHOTS, 'dashboard.png'), mask_boxes=[(1338, 16, 102, 50)])


# ═══════════════════════════════════════════════════════════════════════════
# 16 — TESTING SO FAR
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, 'Testing', 'What has been checked so far')

card(s, 0.9, 2.05, 6.6, 4.85, fill=RGBColor(0x0a, 0x0c, 0x14), border=BORDER)
textbox(s, 1.2, 2.25, 5, 0.3, 'TERMINAL — npx vitest run', size=10.5, bold=True, color=FAINT, font='Consolas')
term = [('✓', GREEN, 'applicantsFilter.test.js  (7 tests)'), ('✓', GREEN, 'rbac.test.js  (6 tests)'),
        ('✓', GREEN, 'grades.test.js  (5 tests)'), ('✓', GREEN, 'auth/login.test.js  (6 tests)'),
        ('✓', GREEN, 'verify.test.js  (8 tests, incl. race guard)')]
for i, (mark, c, text) in enumerate(term):
    textbox(s, 1.2, 2.7 + i * 0.42, 0.3, 0.35, mark, size=13, color=c, font='Consolas', bold=True)
    textbox(s, 1.55, 2.7 + i * 0.42, 5.6, 0.35, text, size=12.5, color=WHITE, font='Consolas')
accent_dash(s, 1.2, 5.05, w=6.0, color=BORDER, weight=1)
textbox(s, 1.2, 5.2, 5.8, 0.4, 'Test Files  5 passed (5)', size=13, color=GREEN, font='Consolas', bold=True)
textbox(s, 1.2, 5.6, 5.8, 0.4, 'Tests       32 passed (32)', size=13, color=GREEN, font='Consolas', bold=True)
textbox(s, 1.2, 6.0, 5.8, 0.4, 'These are unit tests against a mocked database —', size=11.5, color=FAINT, font='Consolas')
textbox(s, 1.2, 6.3, 5.8, 0.4, 'not yet a full integration or user test.', size=11.5, color=FAINT, font='Consolas')

card(s, 7.85, 2.05, 4.6, 4.85, fill=CARD)
textbox(s, 8.1, 2.3, 4.1, 0.3, 'ALSO CHECKED', size=11, bold=True, color=GOLD, font=FONT_SEMI)
for i, (num, label) in enumerate([('5,437', 'test records used to check pagination at scale'),
                                    ('3', 'access tiers checked for correct scoping'),
                                    ('0', 'double-redemptions produced under retry testing')]):
    y = 2.8 + i * 1.4
    textbox(s, 8.1, y, 4.1, 0.55, num, size=28, bold=True, color=TEAL)
    textbox(s, 8.1, y + 0.6, 4.1, 0.75, label, size=12, color=SUBTEXT, line_spacing=1.2)


# ═══════════════════════════════════════════════════════════════════════════
# 17 — NEXT STEPS
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide()
header(s, "Roadmap", "What comes next")
left = [
    ('Live WAEC / NECO integration', 'Move from the simulated data layer to a real connection once the institutional agreement is in place.'),
    ('Wider testing at scale', 'Extend beyond the current automated suite to broader scenario and load testing.'),
    ('Pilot with the admission office', 'Put the current build in front of real admission staff for hands-on feedback.'),
    ('Refinement', 'Tighten remaining edge cases as more real-world use surfaces them.'),
]
for i, (t, d) in enumerate(left):
    r, c = divmod(i, 2)
    x = 0.9 + c * 5.85
    y = 2.1 + r * 2.35
    card(s, x, y, 5.6, 2.1, fill=CARD, border=GOLD)
    textbox(s, x + 0.3, y + 0.25, 5, 0.45, t, size=16, bold=True, color=GOLD)
    textbox(s, x + 0.3, y + 0.8, 5, 1.2, d, size=12.5, color=SUBTEXT, line_spacing=1.3)


# ═══════════════════════════════════════════════════════════════════════════
# 18 — CLOSING
# ═══════════════════════════════════════════════════════════════════════════
s = new_slide(show_chrome=False)
kicker(s, 0.9, 2.3, 'Thank You')
textbox(s, 0.9, 2.7, 11, 1.2, 'Questions & Discussion', size=44, bold=True, color=WHITE, font=FONT_SEMI)
textbox(s, 0.9, 3.85, 9.5, 0.5, 'In progress — being built and tested one phase at a time.', size=15, color=SUBTEXT)

cx = 0.9
for chip in ['5,437 test records', '32/32 tests passing', 'Race-condition safe', 'Work in progress']:
    w = pill(s, cx, 4.65, chip)
    cx += w + 0.2

textbox(s, 0.9, 6.7, 8, 0.4, 'Oladele Emmanuel Biodun  ·  231221  ·  Supervisor: Dr. Abiola', size=11.5, color=FAINT)


prs.save(OUT)
print('Saved:', OUT, '—', SLIDE_NUM[0], 'slides')
