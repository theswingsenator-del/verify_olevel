"""
Part 4: renumber every slide's corner index to match the final merged
order, and rewrite the Presentation Outline slide to describe the new,
longer structure (proposal + methodology combined).

Run AFTER reorder_and_renumber.py.
"""

from pptx import Presentation
from pptx.util import Inches, Pt

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)

CORNER_LEFT_MIN = Inches(8.3)
CORNER_TOP_MIN = Inches(4.7)

renumbered = 0
for idx, slide in enumerate(prs.slides, start=1):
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
print(f'Renumbered {renumbered} corner shapes.')

# ── Rewrite Presentation Outline (slide 2, 0-based index 1) ────────────
outline = prs.slides[1]
new_outline = [
    ('01', 'Background & Context', 'The Nigerian admission setting and where verification fits'),
    ('02', 'Literature Review', 'Precedents, existing systems, and the identified research gap'),
    ('03', 'Statement of the Problem', 'Why the current manual process no longer scales'),
    ('04', 'Aim, Objectives & Significance', 'What the project sets out to achieve and why it matters'),
    ('05', 'Proposed Solution', 'System components and real-time validation design'),
    ('06', 'Methodology', 'Development approach, requirements, architecture, and the concurrency problem'),
    ('07', 'Simulation & Technology', 'The live-ready mock/stub approach and the real deployed stack'),
    ('08', 'Testing, Scope & Outcomes', 'What has been checked so far, boundaries, and what comes next'),
]
shapes_by_name = {shp.name: shp for shp in outline.shapes}
row_starts = [3, 6, 9, 12, 15, 18, 21]
# Outline currently has 7 rows (indices 3..23); we need 8 rows now, so add one more row of shapes
# by cloning the last row's shapes and shifting everything to fit 8 rows in the same vertical space.
existing_rows = []
for start in row_starts:
    existing_rows.append((shapes_by_name[f'Text {start}'], shapes_by_name[f'Text {start+1}'], shapes_by_name[f'Text {start+2}']))

# Reposition the 7 existing rows into 8 evenly-spaced slots (compress spacing),
# then clone the last row's shapes for the 8th slot.
top0 = existing_rows[0][0].top
row_height = existing_rows[1][0].top - existing_rows[0][0].top  # original spacing
n_rows = 8
available = existing_rows[-1][0].top + row_height - top0  # span originally used by 7 rows + 1 gap
new_spacing = available // n_rows

for i in range(7):
    num_shp, title_shp, sub_shp = existing_rows[i]
    new_top = top0 + i * new_spacing
    delta = new_top - num_shp.top
    for shp in (num_shp, title_shp, sub_shp):
        shp.top = shp.top + delta

# Clone row index 6 (last existing) shapes for an 8th row via XML deepcopy
import copy
last_num, last_title, last_sub = existing_rows[6]
clones = []
for shp in (last_num, last_title, last_sub):
    new_el = copy.deepcopy(shp._element)
    shp._element.addnext(new_el)
    clones.append(new_el)
# Re-fetch the newly added shapes as python-pptx objects
outline_shapes_list = list(outline.shapes)
clone_shapes = outline_shapes_list[-3:]
row8_num, row8_title, row8_sub = clone_shapes
delta8 = (top0 + 7 * new_spacing) - row8_num.top
for shp in (row8_num, row8_title, row8_sub):
    shp.top = shp.top + delta8

all_rows = [ (existing_rows[i][0], existing_rows[i][1], existing_rows[i][2]) for i in range(7) ] + [(row8_num, row8_title, row8_sub)]

for i, (num, title, sub) in enumerate(new_outline):
    num_shp, title_shp, sub_shp = all_rows[i]
    for shp, text in ((num_shp, num), (title_shp, title), (sub_shp, sub)):
        tf = shp.text_frame
        if tf.paragraphs and tf.paragraphs[0].runs:
            tf.paragraphs[0].runs[0].text = text

prs.save(PATH)
print('Renumbered corners and rewrote outline (now 8 rows). Saved.')
