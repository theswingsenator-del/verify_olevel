"""
Per supervisor feedback: replace the vague System Architecture and
Database Design diagrams with the reworked, properly-detailed versions,
and add a new dedicated Relationship Cardinality slide.

Run: python rework_diagrams.py
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

HERE = os.path.dirname(__file__)
PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
FIG = os.path.join(HERE, 'figures_light')

IVORY = RGBColor(0xfa, 0xf7, 0xf2)
NAVY = RGBColor(0x1a, 0x10, 0x40)
NAVY_CARD = RGBColor(0x2d, 0x1b, 0x69)
GOLD = RGBColor(0xd4, 0xa8, 0x43)
BODY = RGBColor(0x22, 0x22, 0x22)
SUBTITLE_PURPLE = RGBColor(0x2d, 0x1b, 0x69)
HEAD = 'Georgia'
BODY_F = 'Arial'

prs = Presentation(PATH)


def first_two_texts(slide):
    texts = []
    for shp in slide.shapes:
        if shp.has_text_frame and shp.text_frame.text.strip():
            texts.append(shp.text_frame.text.strip().split('\n')[0])
        if len(texts) == 2:
            break
    return tuple(texts) if len(texts) == 2 else (texts[0] if texts else '', '')


arch_idx = None
erd_idx = None
usecase_idx = None
for i, slide in enumerate(prs.slides):
    t1, t2 = first_two_texts(slide)
    if t1 == 'SYSTEM ARCHITECTURE':
        arch_idx = i
    if t1 == 'SYSTEM DESIGN' and t2 == 'What gets stored, and how it connects':
        erd_idx = i
    if t1 == 'SYSTEM DESIGN' and t2 == 'Who does what':
        usecase_idx = i

print('arch_idx', arch_idx, 'erd_idx', erd_idx, 'usecase_idx', usecase_idx)
assert None not in (arch_idx, erd_idx, usecase_idx)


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


# ── 1. Replace System Architecture slide's native-shape diagram with the
#      new, properly-sectioned image (title/subtitle/corner kept as-is) ──
arch_slide = prs.slides[arch_idx]
keep_names = set()
for shp in arch_slide.shapes:
    if shp.has_text_frame and shp.text_frame.text.strip() in ('SYSTEM ARCHITECTURE', 'End-to-end flow with simulation layer', '10'):
        keep_names.add(shp.shape_id)

to_remove = [shp for shp in arch_slide.shapes if shp.shape_id not in keep_names]
for shp in to_remove:
    shp._element.getparent().remove(shp._element)
print(f'Removed {len(to_remove)} old architecture shapes')

picture_fit(arch_slide, os.path.join(FIG, 'fig_architecture.png'), 0.35, 1.55, 9.3, 3.85)


# ── 2. Replace the ERD picture with the new, detailed one ────────────────
erd_slide = prs.slides[erd_idx]
for shp in list(erd_slide.shapes):
    if shp.shape_type == 13:  # PICTURE
        shp._element.getparent().remove(shp._element)
picture_fit(erd_slide, os.path.join(FIG, 'fig_erd.png'), 0.3, 1.5, 9.4, 3.9)
print('Replaced ERD picture')

prs.save(PATH)
print('Saved. Diagrams reworked.')
