from pptx import Presentation
from pptx.util import Inches

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)

n = len(prs.slides)
print('total slides:', n)

xml_slides = prs.slides._sldIdLst
entries = list(xml_slides)
moved = entries[n - 1]
xml_slides.remove(moved)
xml_slides.insert(21, moved)  # right after ERD (idx 20), before Use Case (was idx 21)
print('Moved cardinality slide to position 22 (1-based)')

prs.save(PATH)

# Renumber corners from position 22 onward (1-based); 1-21 keep their numbers.
prs = Presentation(PATH)
CORNER_LEFT_MIN = Inches(8.3)
CORNER_TOP_MIN = Inches(4.7)

renumbered = 0
for idx, slide in enumerate(prs.slides, start=1):
    if idx <= 21:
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

print(f'Renumbered {renumbered} corner shapes (position 22+)')
prs.save(PATH)
print('Saved. Final slide count:', len(prs.slides))
