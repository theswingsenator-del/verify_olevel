"""
Dark-theme variants of the 4 Chapter 3 diagrams, for the methodology
presentation deck (which uses a dark tech-product visual style rather than
the docx's cream/navy academic theme). Same layouts as generate_diagrams.py,
recoloured, with baked-in titles removed (captions live in the deck instead)
so the PNGs drop onto a dark slide background with no visible seam.

Run: python generate_diagrams_dark.py
Output: PNGs saved to docs/figures_dark/
"""

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
import os

OUT = os.path.join(os.path.dirname(__file__), 'figures_dark')
os.makedirs(OUT, exist_ok=True)

BG = '#0b0f1d'
CARD = '#151b2c'
CARD2 = '#1c2438'
GOLD = '#d4a24c'
TEAL = '#2dd4bf'
GREEN = '#34d399'
RED = '#f87171'
LINE = '#5b6478'
TEXT = '#f5f6f8'
SUBTEXT = '#aab2c5'


def box(ax, x, y, w, h, text, fc=CARD, ec=LINE, fontsize=9.5, fontweight='normal', textcolor=TEXT, lw=1.4):
    b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.06',
                        fc=fc, ec=ec, lw=lw, zorder=2)
    ax.add_patch(b)
    ax.text(x + w / 2, y + h / 2, text, ha='center', va='center',
             fontsize=fontsize, fontweight=fontweight, color=textcolor,
             wrap=True, zorder=3)
    return b


def arrow(ax, x1, y1, x2, y2, text=None, style='-|>', color=LINE, connectionstyle=None, ls='-', textcolor=SUBTEXT):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=14,
                         color=color, lw=1.3, zorder=1, connectionstyle=connectionstyle, ls=ls)
    ax.add_patch(a)
    if text:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(mx, my + 0.12, text, ha='center', va='bottom', fontsize=7.8, color=textcolor, zorder=4)


def newfig(w, h):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis('off')
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    return fig, ax


# ═══════════════════════════════════════════════════════════════════════════
# 1. ENTITY RELATIONSHIP DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11, 6.6)

box(ax, 0.4, 4.0, 2.6, 2.0,
    "OFFICER\n\nid (PK)\nname\nrole\navatar\npasswordHash\ncreatedAt",
    fontsize=8.5)

box(ax, 4.2, 3.6, 2.9, 2.6,
    "APPLICANT\n\nid (PK)\nname\nappNumber\nfaculty, department\nexamType, year\ntoken\nstatus\nsubmittedAt, verifiedAt\nresults, failReason\nofficerRefId (FK)",
    fontsize=8.2)

box(ax, 8.0, 4.0, 2.6, 2.2,
    "VERIFICATION_LOG\n\nid (PK)\napplicantId (FK)\ntoken\naction\nresult\nip\ncreatedAt\nactingOfficerId (FK)",
    fontsize=8.2)

box(ax, 4.2, 0.5, 2.9, 2.2,
    "EXAM_TOKEN\n\ntoken (PK)\ntype\nyear\ncandidateName\ncenterNumber\nresults\nisUsed\nusedAt\ncreatedAt",
    fontsize=8.2)

arrow(ax, 3.0, 5.1, 4.2, 4.9, '1 officer scopes N', color=TEAL, textcolor=TEAL)
arrow(ax, 7.1, 4.8, 8.0, 5.0, '1 applicant : N logs', color=TEAL, textcolor=TEAL)
arrow(ax, 5.9, 3.6, 5.9, 2.7, color=GOLD)
ax.text(6.05, 2.3, 'token string match\n(no FK, simulated layer)', fontsize=7.3, ha='left', color=GOLD)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_erd.png'), dpi=220, facecolor=BG)
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 2. SYSTEM ARCHITECTURE DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11, 8.5)

box(ax, 0.5, 7.1, 3.0, 1.0, "Candidate\n(Browser / Mobile)", fontsize=9.5)
box(ax, 4.0, 7.1, 3.0, 1.0, "Admission Officer\n(Browser / Desktop)", fontsize=9.5)
box(ax, 7.5, 7.1, 3.0, 1.0, "Supervisor\n(Browser / Desktop)", fontsize=9.5)

box(ax, 1.0, 5.5, 9.0, 1.0, "React 18 + Vite Single-Page Application (Tailwind CSS v4)\nHosted as static assets on Vercel's global CDN",
    fc=CARD2, fontsize=9.5)

box(ax, 1.0, 3.7, 9.0, 1.35,
    "Vercel Serverless Functions (Node.js runtime)  ·  /api\n"
    "auth (JWT + bcrypt)   applicants (paginated, RBAC-scoped)   verify (atomic redemption)\n"
    "status (public lookup)   activity   export   stats",
    fc=CARD2, fontsize=9, ec=GOLD)

box(ax, 0.6, 2.1, 3.4, 1.1, "Neon Postgres\n(serverless, pooled connection\nvia Prisma driver adapter)", fontsize=8.5)
box(ax, 4.3, 2.1, 3.0, 1.1, "Upstash Redis\n(sliding-window\nrate limiting)", fontsize=8.5)
box(ax, 7.5, 2.1, 3.0, 1.1, "Simulated WAEC/NECO\ndata layer\n(ExamToken store)", fontsize=8.5)

box(ax, 7.5, 0.55, 3.0, 1.1, "Live WAEC / NECO API\n(future swap, same\ninterface)",
    fc='#241d0d', ec=GOLD, fontsize=7.8, textcolor=GOLD)

for x in (2.0, 5.5, 9.0):
    arrow(ax, x, 7.1, x, 6.5)
arrow(ax, 5.5, 5.5, 5.5, 5.05)
arrow(ax, 2.3, 3.7, 2.3, 3.2)
arrow(ax, 5.8, 3.7, 5.8, 3.2)
arrow(ax, 9.0, 3.7, 9.0, 3.2)
arrow(ax, 9.0, 2.1, 9.0, 1.65, style='-|>', color=GOLD, ls='--')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_architecture.png'), dpi=220, facecolor=BG)
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 3. USE CASE DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(10, 7.2)

def actor(ax, x, y, label):
    ax.plot(x, y + 0.55, 'o', ms=14, mfc=BG, mec=TEXT, mew=1.6, zorder=3)
    ax.plot([x, x], [y + 0.1, y + 0.42], color=TEXT, lw=1.6, zorder=3)
    ax.plot([x - 0.22, x + 0.22], [y + 0.32, y + 0.32], color=TEXT, lw=1.6, zorder=3)
    ax.plot([x, x - 0.2], [y + 0.1, y - 0.15], color=TEXT, lw=1.6, zorder=3)
    ax.plot([x, x + 0.2], [y + 0.1, y - 0.15], color=TEXT, lw=1.6, zorder=3)
    ax.text(x, y - 0.35, label, ha='center', fontsize=8.6, fontweight='bold', color=TEXT)

def usecase(ax, x, y, w, h, text):
    e = mpatches.Ellipse((x, y), w, h, fc=CARD, ec=LINE, lw=1.3, zorder=2)
    ax.add_patch(e)
    ax.text(x, y, text, ha='center', va='center', fontsize=7.8, zorder=3, wrap=True, color=TEXT)
    return (x, y)

actor(ax, 0.7, 5.4, "Candidate")
actor(ax, 0.7, 2.5, "Admission\nOfficer")
actor(ax, 0.7, 0.5, "Supervisor")

uc1 = usecase(ax, 3.3, 6.3, 2.6, 0.85, "Submit O'Level\nresults for\nverification")
uc2 = usecase(ax, 3.3, 5.0, 2.6, 0.85, "Check verification\nstatus\n(app no. + surname)")
uc3 = usecase(ax, 6.8, 6.1, 2.6, 0.85, "System validates\ntoken atomically")
uc4 = usecase(ax, 6.8, 4.8, 2.6, 0.85, "View own scoped\napplicants\n(junior officer)")
uc5 = usecase(ax, 3.6, 3.3, 2.6, 0.85, "Log in\n(JWT + bcrypt)")
uc6 = usecase(ax, 3.6, 2.1, 2.6, 0.85, "Flag applicant /\nrecord decision")
uc7 = usecase(ax, 6.8, 3.3, 2.6, 0.85, "Export applicant\nrecords")
uc8 = usecase(ax, 6.8, 2.1, 2.6, 0.85, "View activity /\naudit trail")
uc9 = usecase(ax, 5.1, 0.6, 2.9, 0.85, "View all applicants\n& manage officers\n(supervisor, unscoped)")

for target in (uc1, uc2):
    arrow(ax, 1.15, 5.4, target[0] - 1.3, target[1])
for target in (uc5, uc4, uc6, uc7, uc8):
    arrow(ax, 1.15, 2.5, target[0] - 1.3, target[1])
arrow(ax, 1.15, 0.5, uc9[0] - 1.45, uc9[1])
arrow(ax, 1.15, 0.5, uc5[0] - 1.3, uc5[1] - 0.2, connectionstyle='arc3,rad=-0.15')

arrow(ax, uc1[0] + 1.3, uc1[1] - 0.2, uc3[0] - 1.3, uc3[1] + 0.1, '<<include>>', color=GOLD, textcolor=GOLD)
arrow(ax, uc2[0] + 1.3, uc2[1], uc3[0] - 1.3, uc3[1] - 0.5, '<<include>>', color=GOLD, textcolor=GOLD)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_usecase.png'), dpi=220, facecolor=BG)
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 4. SEQUENCE DIAGRAM — token verify + atomic redemption race guard
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(12, 7.6)

lanes = {
    'Candidate A': 1.0,
    'Candidate B': 2.9,
    '/api/verify': 5.1,
    'Prisma /\nNeon Postgres': 7.6,
    'ExamToken\nRow (token=X)': 10.6,
}
top = 7.0
bottom = 0.5
for label, x in lanes.items():
    box(ax, x - 0.9, top, 1.8, 0.5, label, fc=CARD2, textcolor=TEXT, fontsize=8, fontweight='bold', ec=GOLD)
    ax.plot([x, x], [top, bottom], color=LINE, lw=1, ls=':', zorder=0)

def msg(y, x1, x2, text):
    arrow(ax, x1, y, x2, y)
    mx = (x1 + x2) / 2
    ax.text(mx, y + 0.1, text, ha='center', fontsize=7.3, color=SUBTEXT)

y = 6.45
msg(y, lanes['Candidate A'], lanes['/api/verify'], "POST /verify {token: X}  (t=0ms)")
y -= 0.42
msg(y, lanes['Candidate B'], lanes['/api/verify'], "POST /verify {token: X}  (t=4ms, concurrent)")
y -= 0.5
box(ax, lanes['/api/verify'] - 1.6, y - 0.26, 3.2, 0.5,
    "Both requests reach the handler\nbefore either has written", fc='#241d0d', ec=GOLD, fontsize=7.3, textcolor=GOLD)
y -= 0.68
msg(y, lanes['/api/verify'], lanes['Prisma /\nNeon Postgres'],
    "updateMany(where: token=X, isUsed:false,\ndata: isUsed:true)  — Request A")
y -= 0.55
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['ExamToken\nRow (token=X)'], "atomic conditional write (A wins)")
y -= 0.46
box(ax, lanes['ExamToken\nRow (token=X)'] - 1.0, y - 0.05, 2.0, 0.36, "isUsed: false → true", fc='#0f2a1e', ec=GREEN, fontsize=7.2, textcolor=GREEN)
y -= 0.5
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['/api/verify'], "count: 1  (row matched)")
y -= 0.5
msg(y, lanes['/api/verify'], lanes['Candidate A'], "200 OK — verified")
y -= 0.55
msg(y, lanes['/api/verify'], lanes['Prisma /\nNeon Postgres'],
    "updateMany(where: token=X, isUsed:false, ...)  — Request B")
y -= 0.5
box(ax, lanes['ExamToken\nRow (token=X)'] - 1.15, y - 0.05, 2.3, 0.4, "already isUsed:true —\nWHERE matches 0 rows", fc='#2a1414', ec=RED, fontsize=7, textcolor=RED)
y -= 0.55
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['/api/verify'], "count: 0  (no row matched)")
y -= 0.5
msg(y, lanes['/api/verify'], lanes['Candidate B'], "409 — token already redeemed")

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_sequence.png'), dpi=220, facecolor=BG)
plt.close(fig)

print('Saved 4 dark figures to', OUT)
