"""
Final step: proposal.pptx currently has the original 17 slides (1-16
proposal, 17 = old Thank You) followed by the 10 new methodology slides
appended at the end (18-27). Move the old Thank You slide to the very end
(so it closes the WHOLE deck, not just the proposal section), then
renumber every corner index from 17 onward to match the new positions.

Slides 1-16 are untouched and keep their original numbers.
"""

from pptx import Presentation
from pptx.util import Inches

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)

n = len(prs.slides)
print('total slides before move:', n)


def first_text(slide):
    for shp in slide.shapes:
        if shp.has_text_frame and shp.text_frame.text.strip():
            return shp.text_frame.text.strip().split('\n')[0]
    return ''


titles = [first_text(s) for s in prs.slides]
thankyou_idx = titles.index('THANK YOU')
print('Thank You currently at 0-based index', thankyou_idx)

xml_slides = prs.slides._sldIdLst
entries = list(xml_slides)
xml_slides.remove(entries[thankyou_idx])
xml_slides.insert(n - 1, entries[thankyou_idx])
print('Moved Thank You to the end')

# Renumber every corner index from position 17 onward (1-based); 1-16 keep
# their existing numbers since they are untouched.
CORNER_LEFT_MIN = Inches(8.3)
CORNER_TOP_MIN = Inches(4.7)

renumbered = 0
for idx, slide in enumerate(prs.slides, start=1):
    if idx <= 16:
        continue
    for shp in slide.shapes:
        if not shp.has_text_frame:
            continue
        if shp.left is None or shp.top is None:
            continue
        if shp.left >= CORNER_LEFT_MIN and shp.top >= CORNER_TOP_MIN:
            t = shp.text_frame.text.strip()
            if t == '' or t.isdigit():
                tf = shp.text_frame
                if tf.paragraphs and tf.paragraphs[0].runs:
                    tf.paragraphs[0].runs[0].text = f'{idx:02d}'
                    renumbered += 1

print(f'Renumbered {renumbered} corner shapes (slides 17+)')

prs.save(PATH)
print('Saved. Final slide count:', len(prs.slides))
