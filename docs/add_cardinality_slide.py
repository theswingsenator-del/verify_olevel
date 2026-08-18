"""
Add a dedicated Relationship Cardinality slide, per supervisor's explicit
request (he wants the one-to-many / many-to-one relationships stated
plainly, DB-course style, not just implied on the ERD). Inserted right
after the Database Design (ERD) slide, before Use Case.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'

IVORY = RGBColor(0xfa, 0xf7, 0xf2)
NAVY = RGBColor(0x1a, 0x10, 0x40)
NAVY_CARD = RGBColor(0x2d, 0x1b, 0x69)
GOLD = RGBColor(0xd4, 0xa8, 0x43)
BODY = RGBColor(0x22, 0x22, 0x22)
SUBTITLE_PURPLE = RGBColor(0x2d, 0x1b, 0x69)
LIGHT_CARD = RGBColor(0xf3, 0xef, 0xe6)
HEAD = 'Georgia'
BODY_F = 'Arial'

prs = Presentation(PATH)
IVORY_LAYOUT = prs.slide_layouts[2]


def textbox(slide, x, y, w, h, text, size=14, bold=False, color=BODY, font=BODY_F,
            align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.0):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing
    r = p.add_run()
    r.text = text
    r.font.size = Pt(size); r.font.bold = bold; r.font.name = font; r.font.color.rgb = color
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


def pill(slide, x, y, w, h, text, color):
    card(slide, x, y, w, h, fill=color)
    textbox(slide, x, y, w, h, text, size=13, bold=True, color=RGBColor(0xff, 0xff, 0xff),
            align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)


slide = prs.slides.add_slide(IVORY_LAYOUT)
textbox(slide, 0.5, 0.2, 9.0, 0.6, 'SYSTEM DESIGN', size=28, bold=True, color=NAVY, font=HEAD)
textbox(slide, 0.5, 0.9, 9.0, 0.4, 'How the tables relate: relationship cardinality', size=16, color=SUBTITLE_PURPLE)
textbox(slide, 9.35, 5.28, 0.55, 0.3, '00', size=11, color=NAVY, align=PP_ALIGN.RIGHT)  # renumbered later

relationships = [
    ('Officer', 'Applicant', '1 : N', 'One officer is assigned many applicants to review; each applicant is assigned to at most one officer at a time (officerRefId).'),
    ('Applicant', 'Verification Log', '1 : N', 'One applicant submission can generate several log entries over its lifecycle (submitted, flagged, re-checked); each log entry belongs to exactly one applicant.'),
    ('Officer', 'Verification Log', '1 : N', 'One officer can be the acting officer behind many log entries (actingOfficerId); each log entry has at most one acting officer.'),
    ('Applicant', 'Exam Token', 'N : 1', "Many submissions can reference the same token over its lifetime; each is matched against exactly one exam-body record, by value, not a formal foreign key."),
]

y = 1.42
row_h = 0.965
for a, b, card_type, desc in relationships:
    card(slide, 0.5, y, 9.0, row_h - 0.1, fill=LIGHT_CARD)
    textbox(slide, 0.75, y + 0.1, 2.5, 0.32, a, size=13.5, bold=True, color=NAVY_CARD)
    textbox(slide, 3.15, y + 0.1, 0.5, 0.32, '\u2192', size=13.5, bold=True, color=GOLD, align=PP_ALIGN.CENTER)
    textbox(slide, 3.6, y + 0.1, 2.8, 0.32, b, size=13.5, bold=True, color=NAVY_CARD)
    pill(slide, 7.3, y + 0.08, 1.0, 0.38, card_type, NAVY_CARD)
    textbox(slide, 0.75, y + 0.46, 8.55, 0.42, desc, size=9, color=BODY, line_spacing=1.1)
    y += row_h

prs.save(PATH)
print('Cardinality slide appended at the end (index', len(prs.slides) - 1, '). Reorder next.')
