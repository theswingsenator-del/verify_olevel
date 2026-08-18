"""
Generate the 4 Chapter 3 diagrams as PNG images (matplotlib, no external
graphviz binary dependency — kept simple/reliable for a Windows environment).

Diagrams:
  1. fig_erd.png             - Entity Relationship Diagram (from prisma/schema.prisma)
  2. fig_architecture.png    - System architecture (Vercel/Prisma/Neon/Upstash stack)
  3. fig_usecase.png         - Use case diagram (Candidate / Officer / Supervisor actors)
  4. fig_sequence.png        - Sequence diagram: token verify + atomic redemption race guard

Run: python generate_diagrams.py
Output: PNGs saved alongside this script, in docs/figures/
"""

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
import os

OUT = os.path.join(os.path.dirname(__file__), 'figures')
os.makedirs(OUT, exist_ok=True)

NAVY = '#1c2b45'
GOLD = '#b8912f'
CREAM = '#faf6ec'
LINE = '#3a3a3a'


def box(ax, x, y, w, h, text, fc='white', ec=NAVY, fontsize=9.5, fontweight='normal', textcolor='black'):
    b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.06',
                        fc=fc, ec=ec, lw=1.4, zorder=2)
    ax.add_patch(b)
    ax.text(x + w / 2, y + h / 2, text, ha='center', va='center',
             fontsize=fontsize, fontweight=fontweight, color=textcolor,
             wrap=True, zorder=3)
    return b


def arrow(ax, x1, y1, x2, y2, text=None, style='-|>', color=LINE, connectionstyle=None, ls='-'):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=14,
                         color=color, lw=1.2, zorder=1, connectionstyle=connectionstyle, ls=ls)
    ax.add_patch(a)
    if text:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(mx, my + 0.12, text, ha='center', va='bottom', fontsize=7.8, color=LINE, zorder=4)


def newfig(w, h):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis('off')
    return fig, ax


# ═══════════════════════════════════════════════════════════════════════════
# 1. ENTITY RELATIONSHIP DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11, 7.2)

officer = box(ax, 0.4, 4.6, 2.6, 2.0,
    "OFFICER\n\nid (PK)\nname\nrole\navatar\npasswordHash\ncreatedAt",
    fc=CREAM, fontsize=8.5)

applicant = box(ax, 4.2, 4.2, 2.9, 2.6,
    "APPLICANT\n\nid (PK)\nname\nappNumber\nfaculty, department\nexamType, year\ntoken\nstatus\nsubmittedAt, verifiedAt\nresults, failReason\nofficerRefId (FK)",
    fc=CREAM, fontsize=8.2)

log = box(ax, 8.0, 4.6, 2.6, 2.2,
    "VERIFICATION_LOG\n\nid (PK)\napplicantId (FK)\ntoken\naction\nresult\nip\ncreatedAt\nactingOfficerId (FK)",
    fc=CREAM, fontsize=8.2)

token = box(ax, 4.2, 0.8, 2.9, 2.4,
    "EXAM_TOKEN\n\ntoken (PK)\ntype\nyear\ncandidateName\ncenterNumber\nresults\nisUsed\nusedAt\ncreatedAt",
    fc=CREAM, fontsize=8.2)

arrow(ax, 3.0, 5.7, 4.2, 5.5, '1 assigned  \nofficer scopes N')
arrow(ax, 7.1, 5.4, 8.0, 5.6, '1 applicant has\nN log entries')

arrow(ax, 5.9, 4.2, 5.9, 3.2, color=GOLD)
ax.text(6.05, 2.85, 'token string match\n(no FK — simulated\ndata layer)', fontsize=7.3, ha='left', color=GOLD)

ax.text(5.5, 0.25,
    'Note: Officer also attributes N VerificationLog entries directly (actingOfficerId), not drawn above to keep the diagram readable.',
    fontsize=7.3, ha='center', color=LINE, style='italic')

ax.text(5.5, 6.85, "Figure 3.2 — Entity Relationship Diagram (VerifyUI database schema)",
        ha='center', fontsize=10.5, fontweight='bold')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_erd.png'), dpi=220, facecolor='white')
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 2. SYSTEM ARCHITECTURE DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11, 8.0)

box(ax, 0.5, 6.6, 3.0, 1.0, "Candidate\n(Browser / Mobile)", fc=CREAM)
box(ax, 4.0, 6.6, 3.0, 1.0, "Admission Officer\n(Browser / Desktop)", fc=CREAM)
box(ax, 7.5, 6.6, 3.0, 1.0, "Supervisor\n(Browser / Desktop)", fc=CREAM)

box(ax, 1.0, 5.0, 9.0, 1.0, "React 18 + Vite Single-Page Application (Tailwind CSS v4)\nHosted as static assets on Vercel's global CDN",
    fc='white', fontsize=9)

box(ax, 1.0, 3.2, 9.0, 1.35,
    "Vercel Serverless Functions (Node.js runtime) — /api\n"
    "auth (JWT + bcrypt)  ·  applicants (paginated, RBAC-scoped)  ·  verify (atomic redemption)\n"
    "status (public lookup)  ·  activity  ·  export  ·  stats",
    fc='white', fontsize=8.8)

box(ax, 0.6, 1.6, 3.4, 1.1, "Neon Postgres\n(serverless, pooled connection\nvia Prisma driver adapter)", fc=CREAM, fontsize=8.5)
box(ax, 4.3, 1.6, 3.0, 1.1, "Upstash Redis\n(sliding-window\nrate limiting)", fc=CREAM, fontsize=8.5)
box(ax, 7.5, 1.6, 3.0, 1.1, "Simulated WAEC/NECO\ndata layer\n(ExamToken store)", fc=CREAM, fontsize=8.5)

box(ax, 7.5, 0.15, 3.0, 1.0, "Live WAEC / NECO API\n(future — swapped in behind\nsame interface, no\nstructural change)",
    fc='#f4ecd8', ec=GOLD, fontsize=7.8)

for x in (2.0, 5.5, 9.0):
    arrow(ax, x, 6.6, x, 6.0)
arrow(ax, 5.5, 5.0, 5.5, 4.55)
arrow(ax, 2.3, 3.2, 2.3, 2.7)
arrow(ax, 5.8, 3.2, 5.8, 2.7)
arrow(ax, 9.0, 3.2, 9.0, 2.7)
arrow(ax, 9.0, 1.6, 9.0, 1.15, style='-|>', color=GOLD, ls='--')
ax.text(9.0, 1.35, 'future swap', fontsize=7, color=GOLD, ha='center')

ax.text(5.5, 7.85, "Figure 3.1 — System Architecture", ha='center', fontsize=11, fontweight='bold')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_architecture.png'), dpi=220, facecolor='white')
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 3. USE CASE DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(10, 7.5)

def actor(ax, x, y, label):
    ax.plot(x, y + 0.55, 'o', ms=14, mfc='white', mec=NAVY, mew=1.6, zorder=3)
    ax.plot([x, x], [y + 0.1, y + 0.42], color=NAVY, lw=1.6, zorder=3)
    ax.plot([x - 0.22, x + 0.22], [y + 0.32, y + 0.32], color=NAVY, lw=1.6, zorder=3)
    ax.plot([x, x - 0.2], [y + 0.1, y - 0.15], color=NAVY, lw=1.6, zorder=3)
    ax.plot([x, x + 0.2], [y + 0.1, y - 0.15], color=NAVY, lw=1.6, zorder=3)
    ax.text(x, y - 0.35, label, ha='center', fontsize=8.6, fontweight='bold')

def usecase(ax, x, y, w, h, text):
    e = mpatches.Ellipse((x, y), w, h, fc=CREAM, ec=NAVY, lw=1.3, zorder=2)
    ax.add_patch(e)
    ax.text(x, y, text, ha='center', va='center', fontsize=7.8, zorder=3, wrap=True)
    return (x, y)

actor(ax, 0.7, 5.6, "Candidate")
actor(ax, 0.7, 2.6, "Admission\nOfficer")
actor(ax, 0.7, 0.5, "Supervisor")

uc1 = usecase(ax, 3.3, 6.5, 2.6, 0.85, "Submit O'Level\nresults for\nverification")
uc2 = usecase(ax, 3.3, 5.2, 2.6, 0.85, "Check verification\nstatus\n(app no. + surname)")
uc3 = usecase(ax, 6.8, 6.3, 2.6, 0.85, "System validates\ntoken atomically")
uc4 = usecase(ax, 6.8, 5.0, 2.6, 0.85, "View own scoped\napplicants\n(junior officer)")
uc5 = usecase(ax, 3.6, 3.4, 2.6, 0.85, "Log in\n(JWT + bcrypt)")
uc6 = usecase(ax, 3.6, 2.2, 2.6, 0.85, "Flag applicant /\nrecord decision")
uc7 = usecase(ax, 6.8, 3.4, 2.6, 0.85, "Export applicant\nrecords")
uc8 = usecase(ax, 6.8, 2.2, 2.6, 0.85, "View activity /\naudit trail")
uc9 = usecase(ax, 5.1, 0.6, 2.9, 0.85, "View all applicants\n& manage officers\n(supervisor, unscoped)")

for target in (uc1, uc2):
    arrow(ax, 1.15, 5.6, target[0] - 1.3, target[1])
for target in (uc5, uc4, uc6, uc7, uc8):
    arrow(ax, 1.15, 2.6, target[0] - 1.3, target[1])
arrow(ax, 1.15, 0.5, uc9[0] - 1.45, uc9[1])
arrow(ax, 1.15, 0.5, uc5[0] - 1.3, uc5[1] - 0.2, connectionstyle='arc3,rad=-0.15')

arrow(ax, uc1[0] + 1.3, uc1[1] - 0.2, uc3[0] - 1.3, uc3[1] + 0.1, '<<include>>', color=GOLD)
arrow(ax, uc2[0] + 1.3, uc2[1], uc3[0] - 1.3, uc3[1] - 0.5, '<<include>>', color=GOLD)

ax.text(5.0, 7.3, "Figure 3.3 — Use Case Diagram", ha='center', fontsize=11, fontweight='bold')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_usecase.png'), dpi=220, facecolor='white')
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 4. SEQUENCE DIAGRAM — token verify + atomic redemption race guard
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11, 8.2)

lanes = {
    'Candidate A': 1.0,
    'Candidate B': 3.0,
    '/api/verify': 5.4,
    'Prisma /\nNeon Postgres': 7.8,
    'ExamToken\nRow (token=X)': 10.0,
}
top = 7.5
bottom = 0.6
for label, x in lanes.items():
    box(ax, x - 0.9, top, 1.8, 0.55, label, fc=NAVY, textcolor='white', fontsize=8, fontweight='bold')
    ax.plot([x, x], [top, bottom], color='#999999', lw=1, ls=':', zorder=0)

def msg(y, x1, x2, text, dashed=False):
    arrow(ax, x1, y, x2, y, text=None, style='-|>' if not dashed else '-|>', ls='--' if dashed else '-')
    mx = (x1 + x2) / 2
    ax.text(mx, y + 0.1, text, ha='center', fontsize=7.3)

y = 6.9
msg(y, lanes['Candidate A'], lanes['/api/verify'], "POST /verify {token: X}  (t=0ms)")
y -= 0.45
msg(y, lanes['Candidate B'], lanes['/api/verify'], "POST /verify {token: X}  (t=4ms, concurrent)")
y -= 0.55
box(ax, lanes['/api/verify'] - 1.6, y - 0.28, 3.2, 0.56,
    "Both requests reach the handler\nbefore either has written", fc='#fdf3d8', ec=GOLD, fontsize=7.3)
y -= 0.75
msg(y, lanes['/api/verify'], lanes['Prisma /\nNeon Postgres'],
    "updateMany({ where: token=X, isUsed:false },\n{ data: isUsed:true })  — Request A")
y -= 0.6
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['ExamToken\nRow (token=X)'], "atomic conditional write (A wins the race)")
y -= 0.5
box(ax, lanes['ExamToken\nRow (token=X)'] - 1.0, y - 0.05, 2.0, 0.4, "isUsed: false → true", fc=CREAM, fontsize=7.2)
y -= 0.55
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['/api/verify'], "count: 1  (row matched & updated)")
y -= 0.55
msg(y, lanes['/api/verify'], lanes['Candidate A'], "200 OK — verified")
y -= 0.6
msg(y, lanes['/api/verify'], lanes['Prisma /\nNeon Postgres'],
    "updateMany({ where: token=X, isUsed:false }, ...)  — Request B")
y -= 0.55
box(ax, lanes['ExamToken\nRow (token=X)'] - 1.15, y - 0.05, 2.3, 0.4, "row already isUsed:true —\nWHERE clause matches 0 rows", fc='#fbeaea', ec='#a33', fontsize=7)
y -= 0.6
msg(y, lanes['Prisma /\nNeon Postgres'], lanes['/api/verify'], "count: 0  (no row matched)")
y -= 0.55
msg(y, lanes['/api/verify'], lanes['Candidate B'], "409 — token already redeemed")

ax.text(5.5, 7.95, "Figure 3.4 — Sequence Diagram: Concurrent Token Verification\nwith Atomic Redemption Race Guard",
        ha='center', fontsize=10.5, fontweight='bold')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_sequence.png'), dpi=220, facecolor='white')
plt.close(fig)

print('Saved 4 figures to', OUT)
