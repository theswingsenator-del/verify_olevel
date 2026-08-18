"""
The 8-row outline rebuild (via compress+clone) overlapped: 8 rows of the
original 16pt/12pt fonts don't fit in the space 7 rows used. Delete all
row shapes and rebuild cleanly from scratch with slightly smaller fonts
sized to actually fit 8 rows without crowding.
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)
outline = prs.slides[1]

GOLD = RGBColor(0xd4, 0xa8, 0x43)
NAVY = RGBColor(0x1a, 0x10, 0x40)
GRAY = RGBColor(0x55, 0x55, 0x55)

# Remove every row shape (keep Text 0 title, Text 1 subtitle, Text 2 corner number)
to_remove = []
for shp in outline.shapes:
    if shp.name in ('Text 0', 'Text 1', 'Text 2'):
        continue
    to_remove.append(shp)
for shp in to_remove:
    shp._element.getparent().remove(shp._element)
print(f'Removed {len(to_remove)} old row shapes')


def textbox(slide, x, y, w, h, text, size, bold, color, font='Arial'):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = text
    r.font.size = Pt(size); r.font.bold = bold; r.font.name = font
    r.font.color.rgb = color
    return tb


rows = [
    ('01', 'Background & Context', 'The Nigerian admission setting and where verification fits'),
    ('02', 'Literature Review', 'Precedents, existing systems, and the identified research gap'),
    ('03', 'Statement of the Problem', 'Why the current manual process no longer scales'),
    ('04', 'Aim, Objectives & Significance', 'What the project sets out to achieve and why it matters'),
    ('05', 'Proposed Solution', 'System components and real-time validation design'),
    ('06', 'Methodology', 'Development approach, requirements, architecture, and the concurrency problem'),
    ('07', 'Simulation & Technology', 'The live-ready mock/stub approach and the real deployed stack'),
    ('08', 'Testing, Scope & Outcomes', 'What has been checked so far, boundaries, and what comes next'),
]

top0 = 1.55
row_h = 0.485
for i, (num, title, sub) in enumerate(rows):
    y = top0 + i * row_h
    textbox(outline, 0.5, y, 0.6, 0.4, num, size=16, bold=True, color=GOLD, font='Georgia')
    textbox(outline, 1.2, y, 7.8, 0.28, title, size=14, bold=True, color=NAVY)
    textbox(outline, 1.2, y + 0.27, 7.8, 0.24, sub, size=10.5, bold=False, color=GRAY)

prs.save(PATH)
print('Rebuilt outline slide with 8 clean rows. Saved.')
