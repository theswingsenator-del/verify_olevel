"""
Part 3: delete the old SDLC "METHODOLOGY" stub slide, move the 10 new
slides (currently appended at the end) into their correct position in the
deck, renumber every slide's corner index, and update the Presentation
Outline slide to describe the new, longer structure.

Run AFTER insert_methodology_slides.py.
"""

from pptx import Presentation
from pptx.util import Pt
from pptx.enum.text import PP_ALIGN

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
prs = Presentation(PATH)


def first_two_texts(slide):
    texts = []
    for shp in slide.shapes:
        if shp.has_text_frame and shp.text_frame.text.strip():
            texts.append(shp.text_frame.text.strip().split('\n')[0])
        if len(texts) == 2:
            break
    return tuple(texts) if len(texts) == 2 else (texts[0] if texts else '', '')


# (title, subtitle) -> label. Only slides with an ambiguous title (appears
# more than once) need the subtitle to disambiguate; others just need the
# title, so subtitle is left as None (wildcard) for those.
IDENT = [
    (('FINAL YEAR PROJECT  \u00b7  PROPOSAL DEFENSE', None), 'Title'),
    (('PRESENTATION OUTLINE', None), 'Outline'),
    (('BACKGROUND & CONTEXT', None), 'Background'),
    (('LITERATURE REVIEW (1/2)', None), 'LitReview1'),
    (('LITERATURE REVIEW (2/2)', None), 'LitReview2'),
    (('STATEMENT OF THE PROBLEM', None), 'ProblemStmt'),
    (('AIM & OBJECTIVES', None), 'AimObj'),
    (('SIGNIFICANCE OF THE STUDY', None), 'Significance'),
    (('PROPOSED SOLUTION', None), 'ProposedSolution'),
    (('SYSTEM ARCHITECTURE', None), 'Architecture'),
    (('SIMULATION STRATEGY', None), 'SimulationStrategy'),
    (('METHODOLOGY', None), 'MethodologyStub'),  # exact match only, phases have extra text
    (('PROPOSED TECHNOLOGY STACK', None), 'TechStack'),
    (('SCOPE & LIMITATIONS', None), 'ScopeLimitations'),
    (('EXPECTED OUTCOMES', None), 'ExpectedOutcomes'),
    (('REFERENCES', None), 'References'),
    (('THANK YOU', None), 'ThankYou'),
    (('WHY THIS APPROACH', None), 'WhyApproach'),
    (('METHODOLOGY \u00b7 PHASE 1 OF 2', None), 'Phase1'),
    (('METHODOLOGY \u00b7 PHASE 2 OF 2', None), 'Phase2'),
    (('SYSTEM ANALYSIS', None), 'Requirements'),
    (('SYSTEM DESIGN', 'What gets stored, and how it connects'), 'ERD'),
    (('SYSTEM DESIGN', 'Who does what'), 'UseCase'),
    (('THE HARDEST TECHNICAL PROBLEM', 'What if two people submit the same token at once?'), 'HardSetup'),
    (('THE HARDEST TECHNICAL PROBLEM', 'Traced step by step'), 'HardSeq'),
    (('TESTING', None), 'Testing'),
    (('ROADMAP', None), 'Roadmap'),
]


def identify(slide):
    t1, t2 = first_two_texts(slide)
    for (want_t1, want_t2), label in IDENT:
        if t1 == want_t1 and (want_t2 is None or t2 == want_t2):
            return label
    raise SystemExit(f'Could not identify slide with texts: {t1!r} / {t2!r}')


labels = [identify(s) for s in prs.slides]
print('Current order:', labels)
assert labels.count('MethodologyStub') == 1, 'expected exactly one old stub'
assert len(set(labels)) == len(labels), f'duplicate label detected: {labels}'


def delete_slide(prs, index0):
    xml_slides = prs.slides._sldIdLst
    entries = list(xml_slides)
    rId = entries[index0].rId
    prs.part.drop_rel(rId)
    xml_slides.remove(entries[index0])


def move_slide(prs, old_index0, new_index0):
    xml_slides = prs.slides._sldIdLst
    entries = list(xml_slides)
    xml_slides.remove(entries[old_index0])
    xml_slides.insert(new_index0, entries[old_index0])


# ── delete the old stub ─────────────────────────────────────────────────
stub_idx = labels.index('MethodologyStub')
delete_slide(prs, stub_idx)
labels.pop(stub_idx)
print('Deleted MethodologyStub at', stub_idx)

# ── target final order ──────────────────────────────────────────────────
TARGET = [
    'Title', 'Outline', 'Background', 'LitReview1', 'LitReview2', 'ProblemStmt',
    'AimObj', 'Significance', 'ProposedSolution',
    'WhyApproach', 'Phase1', 'Phase2', 'Requirements',
    'Architecture', 'ERD', 'UseCase', 'HardSetup', 'HardSeq',
    'SimulationStrategy', 'TechStack', 'Testing', 'Roadmap',
    'ScopeLimitations', 'ExpectedOutcomes', 'References', 'ThankYou',
]
assert sorted(TARGET) == sorted(labels), 'TARGET and current labels do not match sets'

working = list(labels)
for i, label in enumerate(TARGET):
    j = working.index(label)
    if j != i:
        val = working.pop(j)
        working.insert(i, val)
        move_slide(prs, j, i)
assert working == TARGET
print('Reordered. Final order:', working)

prs.save(PATH)
print('Saved reordered deck. Next: renumber corners + fix outline slide.')
