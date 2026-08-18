"""
Second pass: delete the old "Problem Breakdown" slide (index 5, now folded
into the merged Statement of the Problem slide) and move the two Literature
Review slides to right after Background.

Run AFTER fix_proposal_pptx.py.
"""

from pptx import Presentation

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)


def delete_slide(prs, index0):
    xml_slides = prs.slides._sldIdLst
    slides = list(xml_slides)
    rId = slides[index0].rId
    prs.part.drop_rel(rId)
    xml_slides.remove(slides[index0])


def move_slide(prs, old_index0, new_index0):
    xml_slides = prs.slides._sldIdLst
    slides = list(xml_slides)
    xml_slides.remove(slides[old_index0])
    xml_slides.insert(new_index0, slides[old_index0])


# 0-based indices, matching the plan:
#   delete index 4  (slide 5, "Problem Breakdown")
#   move   index 12 -> 3  (Literature Review 1/2, was slide 14)
#   move   index 13 -> 4  (Literature Review 2/2, was slide 15)
delete_slide(prs, 4)
move_slide(prs, 12, 3)
move_slide(prs, 13, 4)

prs.save(PATH)
print('Reordered. Saved:', PATH)

# Verify
prs2 = Presentation(PATH)
for i, slide in enumerate(prs2.slides, 1):
    title = ''
    for shp in slide.shapes:
        if shp.has_text_frame and shp.text_frame.text.strip():
            title = shp.text_frame.text.strip().split('\n')[0]
            break
    print(i, title)
