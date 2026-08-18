"""
Reworked Use Case diagram, light theme, matching the wide/short style and
palette of generate_diagrams_light_v2.py (architecture + ERD rework).

Fixes the "vague" complaint: proper UML system boundary, actors grouped and
labelled with their real RBAC scope, <<include>> relationship for the
automatic token check, and a generalization line showing Supervisor extends
Officer's access rather than being an unrelated third actor.
"""

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
import os

OUT = os.path.join(os.path.dirname(__file__), 'figures_light')
os.makedirs(OUT, exist_ok=True)

BG = '#faf7f2'
CARD = '#ffffff'
CARD2 = '#e8e0f0'
NAVY = '#1a1040'
NAVY2 = '#2d1b69'
GOLD = '#b8862f'
TEXT = '#1a1040'
SUBTEXT = '#4a4560'
LINE = '#8b84a0'


def newfig(w, h):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis('off')
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    return fig, ax


def actor(ax, x, y, label, sub=None):
    ax.plot(x, y + 0.58, 'o', ms=17, mfc=CARD, mec=TEXT, mew=2.0, zorder=3)
    ax.plot([x, x], [y + 0.12, y + 0.42], color=TEXT, lw=2.0, zorder=3)
    ax.plot([x - 0.24, x + 0.24], [y + 0.32, y + 0.32], color=TEXT, lw=2.0, zorder=3)
    ax.plot([x, x - 0.22], [y + 0.12, y - 0.16], color=TEXT, lw=2.0, zorder=3)
    ax.plot([x, x + 0.22], [y + 0.12, y - 0.16], color=TEXT, lw=2.0, zorder=3)
    ax.text(x, y - 0.36, label, ha='center', fontsize=11.5, fontweight='bold', color=TEXT, zorder=3)
    if sub:
        ax.text(x, y - 0.58, sub, ha='center', fontsize=8.3, color=SUBTEXT, zorder=3, style='italic')


def usecase(ax, x, y, w, h, text, fc=CARD, ec=NAVY2, fontsize=10.8):
    e = mpatches.Ellipse((x, y), w, h, fc=fc, ec=ec, lw=1.8, zorder=2)
    ax.add_patch(e)
    ax.text(x, y, text, ha='center', va='center', fontsize=fontsize, fontweight='bold', zorder=3, color=TEXT)
    return (x, y, w, h)


def assoc(ax, x1, y1, x2, y2, color=LINE, lw=1.8):
    ax.plot([x1, x2], [y1, y2], color=color, lw=lw, zorder=1, solid_capstyle='round')


def assoc_elbow(ax, x1, y1, midy, x2, y2, color=LINE, lw=1.8):
    ax.plot([x1, x1, x2, x2], [y1, midy, midy, y2], color=color, lw=lw, zorder=1, solid_capstyle='round')


def include_arrow(ax, x1, y1, x2, y2, label):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle='-|>', mutation_scale=14,
                         color=GOLD, lw=1.6, linestyle=(0, (5, 3)), zorder=1)
    ax.add_patch(a)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    ax.text(mx, my + 0.22, '<<include>>', ha='center', fontsize=8.2, color=GOLD, fontweight='bold', style='italic')
    ax.text(mx, my - 0.02, label, ha='center', fontsize=7.6, color=SUBTEXT)


fig, ax = newfig(17.5, 8.2)

# ── System boundary ─────────────────────────────────────────────────────
boundary = FancyBboxPatch((2.9, 0.35), 11.0, 7.35, boxstyle='round,pad=0.02,rounding_size=0.05',
                           fc='#fffefb', ec=NAVY2, lw=2.0, ls='--', zorder=0)
ax.add_patch(boundary)
ax.text(2.9 + 11.0 / 2, 7.5, 'RESULT VERIFICATION SYSTEM', ha='center', fontsize=13, fontweight='bold', color=NAVY2, zorder=2)

# ── Actors (left) ────────────────────────────────────────────────────────
actor(ax, 1.1, 6.6, 'CANDIDATE', 'no account —\nreg. no. + surname')
actor(ax, 1.1, 3.9, 'OFFICER', 'scoped to own\nassigned applicants')
actor(ax, 1.1, 1.1, 'SUPERVISOR', 'unrestricted —\nextends Officer')

# Generalization: Supervisor extends Officer (open line, hollow-triangle style label)
assoc(ax, 1.1, 1.75, 1.1, 3.15, color=NAVY2, lw=1.6)
ax.plot(1.1, 3.15, marker=(3, 0, 0), ms=13, mfc=BG, mec=NAVY2, mew=1.6, zorder=3)
ax.text(1.75, 2.45, 'extends\n(same actions,\nno scope limit)', fontsize=7.8, color=NAVY2, ha='left', va='center', style='italic')

# ── Actor (right) — external data source ────────────────────────────────
actor(ax, 16.6, 4.6, 'EXAM RECORDS', 'simulated WAEC / NECO\ndata source')

# ── Use cases ────────────────────────────────────────────────────────────
uc_submit  = usecase(ax, 5.3, 6.6, 3.3, 1.15, 'Submit Exam\nResult')
uc_status  = usecase(ax, 5.3, 5.05, 3.3, 1.05, 'Check Status')
uc_verify  = usecase(ax, 9.9, 5.85, 3.5, 1.15, 'Automatically Verify\nToken', fc=CARD2, ec=GOLD)
uc_review  = usecase(ax, 5.3, 3.55, 3.3, 1.05, 'Review Applicants\n(own scope)')
uc_flag    = usecase(ax, 5.3, 2.15, 3.3, 1.05, 'Flag Suspicious\nRecord')
uc_viewall = usecase(ax, 9.9, 3.55, 3.5, 1.05, 'View All\nApplicants')
uc_manage  = usecase(ax, 9.9, 2.15, 3.5, 1.05, 'Manage Officer\nAccounts')

# Candidate associations
assoc(ax, 1.6, 6.6, uc_submit[0] - uc_submit[2] / 2, uc_submit[1])
assoc(ax, 1.6, 6.4, uc_status[0] - uc_status[2] / 2, uc_status[1] + 0.15)

# Officer associations
assoc(ax, 1.6, 3.9, uc_review[0] - uc_review[2] / 2, uc_review[1])
assoc(ax, 1.6, 3.7, uc_flag[0] - uc_flag[2] / 2, uc_flag[1] + 0.15)

# Supervisor associations (own use cases only — Officer's use cases inherited via the extends line)
# Routed low, under the Officer-only ellipses, so the lines never cross Review/Flag.
assoc_elbow(ax, 1.6, 1.1, 0.65, uc_viewall[0], uc_viewall[1] - uc_viewall[3] / 2, color=NAVY2)
assoc_elbow(ax, 1.65, 1.05, 0.55, uc_manage[0], uc_manage[1] - uc_manage[3] / 2, color=NAVY2)

# Include relationship: submitting triggers the automatic check
include_arrow(ax, uc_submit[0] + uc_submit[2] / 2, uc_submit[1] - 0.1,
              uc_verify[0] - uc_verify[2] / 2, uc_verify[1] + 0.1, '')

# Automatic check consults the exam records source
assoc(ax, uc_verify[0] + uc_verify[2] / 2, uc_verify[1], 16.1, 4.6, color=GOLD)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_usecase.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.35)
plt.close(fig)
print('Saved reworked fig_usecase.png')
