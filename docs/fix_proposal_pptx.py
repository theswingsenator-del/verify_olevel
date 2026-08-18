"""
Fix proposal.pptx per supervisor feedback:
  1. Reposition Literature Review early (right after Background), not at
     position 7 of 7 near the end.
  2. Merge "Statement of the Problem" + "Problem Breakdown" (which fragmented
     into 6 separate named sub-problems) into ONE flowing problem statement,
     matching the fix already applied to Chapter 1 of the docx.
  3. Sharpen the title-page headline to explicitly name the University of
     Ibadan case-study framing.

Operates on c:\\Users\\Software Development\\Desktop\\Startup\\verify_olevel\\proposal.pptx
in place (a backup, proposal_ORIGINAL_BACKUP.pptx, was already made).
"""

from pptx import Presentation
from pptx.util import Emu

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
CORNER_POS = (Emu(8686800), Emu(4886325))  # (left, top) of the per-slide index number shape

prs = Presentation(PATH)
slides = prs.slides

# ── 1. Rewrite the merged Statement of the Problem (slide 4, still at its
#      original position at this point in the script) ──────────────────────
problem_slide = slides[3]
for shp in problem_slide.shapes:
    if shp.name == 'Text 3':
        tf = shp.text_frame
        tf.clear()
        p = tf.paragraphs[0]
        run = p.add_run()
        run.text = (
            "The O'Level result verification process at the University of Ibadan is entirely manual: staff "
            "check each submission individually, contact WAEC or NECO portals to confirm results, and "
            "record outcomes by hand. This approach has worked historically, but its shortcomings now "
            "compound rather than sit in isolation: verification workload grows directly with application "
            "volume, with nothing at the point of submission to catch an invalid or already-used token "
            "before it reaches an officer's desk; there is no live integration with WAEC or NECO, so every "
            "confirmation depends on manual cross-checking and hand-transcription; and verification "
            "outcomes are tracked informally, leaving no reliable audit trail and no dashboard showing what "
            "is verified, pending, or bottlenecked at any point in the cycle. Individually these read as "
            "inconveniences; together, they are a single manual process that was adequate at a smaller "
            "scale but can no longer scale with the volume, accuracy, and accountability the University of "
            "Ibadan's admissions operation now requires."
        )
        # preserve existing run formatting (font/size/color) from the first original run if present
        break

# ── 2. Sharpen the title-page headline ───────────────────────────────────────
title_slide = slides[0]
for shp in title_slide.shapes:
    if shp.name == 'Text 3':
        tf = shp.text_frame
        # keep existing formatting of the first run, just change its text
        first_para = tf.paragraphs[0]
        if first_para.runs:
            first_para.runs[0].text = (
                "Design and Implementation of an Automated O'Level Results Verification System for "
                "University Admissions: A Case Study of the University of Ibadan Admissions Office"
            )
        break

# ── 3. Rewrite the Presentation Outline (slide 2) to the new order ──────────
outline_slide = slides[1]
new_outline = [
    ('01', 'Background & Context', 'The Nigerian admission setting and where verification fits'),
    ('02', 'Literature Review', 'Precedents, existing systems, and the identified research gap'),
    ('03', 'Statement of the Problem', 'Why the current manual process no longer scales'),
    ('04', 'Aim, Objectives & Significance', 'What the project sets out to achieve and why it matters'),
    ('05', 'Proposed Solution & Architecture', 'System components and real-time validation design'),
    ('06', 'Simulation Strategy', 'The live-ready mock/stub approach for development'),
    ('07', 'Methodology, Technology & Outcomes', 'Development approach, tech stack, and deliverables'),
]

# The outline slide has repeating groups of 3 shapes per row: number, title, subtitle
# (shapes 3,4,5 = row1 number/title/subtitle; 6,7,8 = row2; ... 21,22,23 = row7)
number_shapes = []
title_shapes = []
subtitle_shapes = []
shapes_by_name = {shp.name: shp for shp in outline_slide.shapes}
row_starts = [3, 6, 9, 12, 15, 18, 21]
for start in row_starts:
    number_shapes.append(shapes_by_name[f'Text {start}'])
    title_shapes.append(shapes_by_name[f'Text {start + 1}'])
    subtitle_shapes.append(shapes_by_name[f'Text {start + 2}'])

for i, (num, title, subtitle) in enumerate(new_outline):
    for shp, text in ((number_shapes[i], num), (title_shapes[i], title), (subtitle_shapes[i], subtitle)):
        tf = shp.text_frame
        if tf.paragraphs and tf.paragraphs[0].runs:
            tf.paragraphs[0].runs[0].text = text
        else:
            tf.text = text

# ── 4. Update every content slide's corner index number to its NEW position ─
# Mapping: old 1-based slide index -> new 1-based slide index (slide 5,
# "Problem Breakdown", is deleted and has no new index).
old_to_new = {
    1: 1, 2: 2, 3: 3,
    14: 4, 15: 5,
    4: 6,
    6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 14,
    16: 15, 17: 16, 18: 17,
}

for old_idx, slide in enumerate(slides, start=1):
    if old_idx not in old_to_new:
        continue
    new_idx = old_to_new[old_idx]
    for shp in slide.shapes:
        if shp.left == CORNER_POS[0] and shp.top == CORNER_POS[1]:
            tf = shp.text_frame
            if tf.paragraphs and tf.paragraphs[0].runs:
                tf.paragraphs[0].runs[0].text = f'{new_idx:02d}'

prs.save(PATH)
print('Content edits + corner renumbering applied. Saved (pre-reorder):', PATH)
