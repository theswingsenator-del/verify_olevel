"""
The merged Statement of the Problem text overflowed its box (built for a
much shorter two-paragraph blurb). Shorten the statement to a single tight
paragraph, shrink the font slightly, and grow the box to use the available
vertical space up to the stat-chip row, so it reads as one clean statement
without overlapping the title or the chips.
"""

from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.enum.text import MSO_ANCHOR

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)
slide = prs.slides[5]  # Statement of the Problem, new position 6 (0-based 5)

for shp in slide.shapes:
    if shp.name == 'Text 3':
        shp.top = Emu(1188720)
        shp.height = Emu(2469600)  # extend down to just above the stat-chip row (top=3749040)

        tf = shp.text_frame
        tf.word_wrap = True
        tf.vertical_anchor = MSO_ANCHOR.TOP
        tf.margin_top = Emu(0)
        tf.margin_bottom = Emu(0)
        tf.clear()
        p = tf.paragraphs[0]
        run = p.add_run()
        run.text = (
            "The O'Level verification process at the University of Ibadan is entirely manual, and its "
            "shortcomings compound: workload grows directly with volume, with nothing at submission to "
            "catch a bad token until it reaches an officer weeks later; there is no live link to WAEC or "
            "NECO, so every check means manual cross-referencing; and outcomes are tracked informally, with "
            "no audit trail and no dashboard — a process adequate at a smaller scale but unable to scale "
            "with the volume, accuracy, and accountability admissions now requires."
        )
        run.font.size = Pt(13)
        run.font.name = 'Arial'

        from pptx.dml.color import RGBColor
        run.font.color.rgb = RGBColor(0x22, 0x22, 0x22)
        break

prs.save(PATH)
print('Fixed problem-statement slide layout. Saved:', PATH)
