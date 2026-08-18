"""
Merge methodology content into proposal.pptx as ONE combined deck, per
supervisor's explicit request: he wants to see the combined final of both
proposal and methodology, not two separate decks.

Step 1 of 2 (this script): fix 3 real errors found in an audit of
proposal.pptx, in place, before any slide insertion/reordering happens
(so shape names/positions stay predictable):
  - "System Architecture" and "Proposed Technology Stack" used a generic
    guessed stack (Node.js+Express, plain PostgreSQL, REST Adapters,
    Cloud+TLS) that contradicts the REAL deployed stack documented in the
    docx Chapter 3 and the methodology deck (Vercel Serverless Functions,
    Prisma+Neon Postgres, Upstash Redis, JWT+bcrypt, React+Vite).
  - "Expected Outcomes" has a pre-existing text-overlap bug on its 4th
    item (title overlapping its own description).

Run: python merge_proposal_methodology.py
(Step 2, inserting the new methodology slides, is a separate script run
after this one, so each stage can be verified independently.)
"""

import shutil
from pptx import Presentation
from pptx.util import Emu

PATH = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal.pptx'
BACKUP = r'c:\Users\Software Development\Desktop\Startup\verify_olevel\proposal_PRE_MERGE_BACKUP.pptx'

shutil.copy(PATH, BACKUP)
print('Backed up pre-merge file to', BACKUP)

prs = Presentation(PATH)


def set_run_text(shp, text):
    tf = shp.text_frame
    if tf.paragraphs and tf.paragraphs[0].runs:
        tf.paragraphs[0].runs[0].text = text


def set_multiline(shp, lines):
    """These architecture boxes hold each line as its OWN paragraph+run
    (not \\n within one run) — set each paragraph's first run individually
    so no stale paragraph is left behind."""
    tf = shp.text_frame
    for p, line in zip(tf.paragraphs, lines):
        if p.runs:
            p.runs[0].text = line


# --- System Architecture (0-based index 9): real stack ------------------
arch = prs.slides[9]
for shp in arch.shapes:
    if not shp.has_text_frame:
        continue
    t = shp.text_frame.text
    if 'Node.js + Express' in t:
        set_multiline(shp, ['Serverless API Layer', '(Vercel Functions)'])
    elif 'Secure Database' in t:
        set_multiline(shp, ['Neon Postgres', '(via Prisma, pooled)'])
    elif 'Officer Dashboard' in t and 'React.js' in t:
        set_multiline(shp, ['Officer Dashboard', '(React + Vite)'])
print('Fixed: System Architecture slide')

# --- Proposed Technology Stack (0-based index 12): real stack -----------
stack = prs.slides[12]
sshapes = {s.name: s for s in stack.shapes}
edits = {
    'Text 5': 'React 18 + Vite',
    'Text 6': 'Responsive candidate portal and officer dashboard, server-paginated',
    'Text 9': 'Vercel Functions',
    'Text 10': 'Stateless serverless handlers, one function per route',
    'Text 13': 'Neon Postgres',
    'Text 14': 'Prisma 7 driver adapter, pooled connection',
    'Text 16': 'CACHING',
    'Text 17': 'Upstash Redis',
    'Text 18': 'Sliding-window rate limiting on public endpoints',
    'Text 21': 'JWT + bcrypt',
    'Text 22': 'Signed, httpOnly session cookies',
    'Text 25': 'Vercel',
    'Text 26': 'Preview-then-merge deploy flow, global CDN',
}
for name, text in edits.items():
    set_run_text(sshapes[name], text)
print('Fixed: Proposed Technology Stack slide')

# --- Expected Outcomes (0-based index 14): overlap fix -------------------
# 4th item's description ("...clearing the verification bottleneck.") is
# long enough to wrap to 2 lines but sits right against the title above it
# with no gap, so it visually crowds/overlaps the title. Give it headroom
# and a touch more height to hold 2 lines cleanly.
outcomes = prs.slides[14]
oshapes = {s.name: s for s in outcomes.shapes}
oshapes['Text 18'].top = Emu(oshapes['Text 18'].top + 91440)  # +0.1in gap below title
oshapes['Text 18'].height = Emu(oshapes['Text 18'].height + 182880)  # room for 2 lines
print('Fixed: Expected Outcomes overlap')

prs.save(PATH)
print('Saved. Part 1 of 2 complete.')
