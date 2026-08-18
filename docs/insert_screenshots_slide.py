"""
Adds a new "THE SYSTEM, AS BUILT" slide with real live screenshots
(landing page, candidate portal, officer sign-in) into proposal.pptx,
right after "METHODOLOGY - PHASE 2 OF 2" and before "SYSTEM ANALYSIS".

Answers the direct complaint: nothing in the deck showed the actual
running app. Uses the same ivory/navy/gold visual system as the rest
of the appended methodology section.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from PIL import Image

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
SHOTS = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\docs\shots'

IVORY = RGBColor(0xfa, 0xf7, 0xf2)
NAVY = RGBColor(0x1a, 0x10, 0x40)
NAVY_CARD = RGBColor(0x2d, 0x1b, 0x69)
GOLD = RGBColor(0xd4, 0xa8, 0x43)
SUBTITLE_PURPLE = RGBColor(0x2d, 0x1b, 0x69)
BODY = RGBColor(0x22, 0x22, 0x22)

HEAD = 'Georgia'
BODY_F = 'Arial'

prs = Presentation(PATH)
IVORY_LAYOUT = prs.slide_layouts[2]


def textbox(slide, x, y, w, h, text, size=14, bold=False, italic=False, color=BODY,
            font=BODY_F, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.size = Pt(size); r.font.bold = bold; r.font.italic = italic
    r.font.name = font; r.font.color.rgb = color
    return tb


slide = prs.slides.add_slide(IVORY_LAYOUT)
textbox(slide, 0.5, 0.2, 9.0, 0.6, 'THE SYSTEM, AS BUILT', size=28, bold=True, color=NAVY, font=HEAD)
textbox(slide, 0.5, 0.9, 9.0, 0.4, 'Live screenshots — not a mockup', size=16, color=SUBTITLE_PURPLE, font=BODY_F)
textbox(slide, 9.35, 5.28, 0.55, 0.3, '0', size=11, color=NAVY, align=PP_ALIGN.RIGHT)

shots = [
    (os.path.join(SHOTS, 'landing_final.png'), 'Landing — public entry point'),
    (os.path.join(SHOTS, 'applicant_portal_final.png'), 'Candidate portal — result submission'),
    (os.path.join(SHOTS, 'officer_login_final.png'), 'Officer sign-in — role-based access'),
]

card_w = 2.95
gap = 0.2
x0 = 0.5
y0 = 1.5
card_h = 3.55

for i, (path, caption) in enumerate(shots):
    x = x0 + i * (card_w + gap)
    img = Image.open(path)
    aspect = img.width / img.height
    frame_w, frame_h = card_w - 0.1, card_h - 0.55
    if frame_w / aspect <= frame_h:
        w = frame_w
        h = w / aspect
    else:
        h = frame_h
        w = h * aspect
    px = x + (card_w - w) / 2
    py = y0 + (frame_h - h) / 2 + 0.05
    slide.shapes.add_picture(path, Inches(px), Inches(py), Inches(w), Inches(h))
    # thin border frame
    from pptx.enum.shapes import MSO_SHAPE
    frame = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y0), Inches(card_w), Inches(frame_h + 0.1))
    frame.fill.background()
    frame.line.color.rgb = NAVY_CARD
    frame.line.width = Pt(1.0)
    frame.shadow.inherit = False
    textbox(slide, x, y0 + frame_h + 0.15, card_w, 0.5, caption, size=11, bold=True,
            color=NAVY_CARD, align=PP_ALIGN.CENTER)

textbox(slide, 0.5, 5.15, 9.0, 0.3,
        'All three run against the real Vercel deployment — Neon Postgres, Upstash Redis, JWT auth.',
        size=9.5, italic=True, color=SUBTITLE_PURPLE)

# ── Insert into slide order right after "PHASE 2 OF 2", before "SYSTEM ANALYSIS" ──
xml_slides = prs.slides._sldIdLst
slide_ids = list(xml_slides)
new_id = slide_ids[-1]  # the one we just added, currently last

titles = []
for s in prs.slides:
    t = ''
    for shp in s.shapes:
        if shp.has_text_frame and shp.text_frame.text.strip():
            t = shp.text_frame.text.strip()
            break
    titles.append(t)

insert_after_idx = None
for i, t in enumerate(titles):
    if 'PHASE 2' in t.upper():
        insert_after_idx = i
        break

xml_slides.remove(new_id)
xml_slides.insert(insert_after_idx + 1, new_id)

prs.save(PATH)
print('Inserted screenshots slide after index', insert_after_idx, '-> new total slides:', len(prs.slides._sldIdLst))
