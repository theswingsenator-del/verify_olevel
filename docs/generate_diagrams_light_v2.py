"""
Reworked System Architecture + Database Design (ERD) diagrams, light theme,
sized to a wide/short aspect so they actually fill the slide instead of
sitting tiny in the middle of it.
"""

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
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


def box(ax, x, y, w, h, text, fc=CARD, ec=NAVY2, fontsize=13, fontweight='bold', textcolor=TEXT, lw=1.8, sub=None, subsize=10):
    b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.06',
                        fc=fc, ec=ec, lw=lw, zorder=2)
    ax.add_patch(b)
    if sub:
        ax.text(x + w / 2, y + h / 2 + h * 0.16, text, ha='center', va='center',
                 fontsize=fontsize, fontweight=fontweight, color=textcolor, zorder=3)
        ax.text(x + w / 2, y + h / 2 - h * 0.2, sub, ha='center', va='center',
                 fontsize=subsize, color=SUBTEXT, zorder=3)
    else:
        ax.text(x + w / 2, y + h / 2, text, ha='center', va='center',
                 fontsize=fontsize, fontweight=fontweight, color=textcolor, zorder=3)
    return b


def arrow(ax, x1, y1, x2, y2, color=LINE, lw=2.0):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle='-|>', mutation_scale=16,
                         color=color, lw=lw, zorder=1)
    ax.add_patch(a)


def newfig(w, h):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis('off')
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    return fig, ax


# ═══════════════════════════════════════════════════════════════════════════
# SYSTEM ARCHITECTURE — wide/short aspect, 3 sectioned actor lanes
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(15.6, 6.0)

lanes = [
    (0.4, 'CANDIDATES', 'submit results, check status'),
    (5.5, 'ADMISSION OFFICERS', 'review, flag, scoped to own applicants'),
    (10.6, 'SUPERVISORS', 'unrestricted, manage officers'),
]
lane_w = 4.5
for x, title, sub in lanes:
    box(ax, x, 4.95, lane_w, 0.8, title, fc=CARD2, ec=GOLD, fontsize=13.5, sub=sub, subsize=9.5)

for x, _, _ in lanes:
    arrow(ax, x + lane_w / 2, 4.95, x + lane_w / 2, 4.55)

box(ax, 0.4, 3.75, 14.2, 0.7, "React 18 + Vite Single-Page Application", fontsize=14,
    sub="Candidate portal, Officer dashboard, Supervisor view (same app, role-scoped)")

arrow(ax, 7.5, 3.75, 7.5, 3.35)

box(ax, 0.4, 2.25, 14.2, 1.0, "API Layer, Vercel Serverless Functions", fc=CARD, ec=GOLD, fontsize=14,
    sub="/api/auth (JWT+bcrypt)   /api/verify (atomic redemption)   /api/applicants (RBAC-scoped, paginated)   /api/status (public)   /api/activity   /api/export",
    subsize=9.5)

for x in (2.3, 7.5, 12.7):
    arrow(ax, x, 2.25, x, 1.85)

box(ax, 0.4, 0.3, 4.4, 1.45, "Neon Postgres", sub="Officer, Applicant,\nExamToken, VerificationLog\n(pooled, via Prisma)", subsize=9.5)
box(ax, 5.5, 0.3, 4.4, 1.45, "Upstash Redis", sub="sliding-window\nrate limiting on\npublic endpoints", subsize=9.5)
box(ax, 10.6, 0.3, 4.4, 1.45, "Simulated Exam Data", fc='#f4ecd8', ec=GOLD, sub="mirrors real WAEC/NECO\nrecord shape, swappable\nfor a live API later", subsize=9.5)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_architecture.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.3)
plt.close(fig)
print('Saved fig_architecture.png')


# ═══════════════════════════════════════════════════════════════════════════
# DATABASE DESIGN — 4 entities in a single row, real schema fields + cardinality
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(19, 7.0)

ROW_H = 0.27
HEADER_H = 0.7
PAD_BOTTOM = 0.15


def entity_height(n_fields):
    return HEADER_H + n_fields * ROW_H + PAD_BOTTOM


def entity(ax, x, y, w, title, fields, fc=CARD, ec=NAVY2):
    h = entity_height(len(fields))
    box(ax, x, y, w, h, '', fc=fc, ec=ec, lw=1.8)
    ax.text(x + w / 2, y + h - 0.28, title, ha='center', va='center', fontsize=12.5, fontweight='bold', color=TEXT)
    ax.plot([x + 0.15, x + w - 0.15], [y + h - 0.46, y + h - 0.46], color=ec, lw=1.1)
    for i, (fname, tag) in enumerate(fields):
        fy = y + h - 0.68 - i * ROW_H
        color = GOLD if tag in ('PK', 'FK') else SUBTEXT
        label = f'{fname}' + (f'  ({tag})' if tag else '')
        ax.text(x + 0.22, fy, label, ha='left', va='center', fontsize=8.8,
                 fontweight=('bold' if tag == 'PK' else 'normal'), color=color)
    return h


officer_fields = [('id', 'PK'), ('name', ''), ('role', ''), ('avatar', ''), ('passwordHash', ''), ('createdAt', '')]
applicant_fields = [('id', 'PK'), ('name', ''), ('appNumber', ''), ('faculty', ''), ('department', ''),
                     ('examType', ''), ('token', ''), ('status', ''), ('submittedAt', ''), ('verifiedAt', ''),
                     ('officerRefId', 'FK')]
examtoken_fields = [('token', 'PK'), ('type', ''), ('year', ''), ('candidateName', ''),
                     ('centerNumber', ''), ('isUsed', ''), ('usedAt', '')]
verificationlog_fields = [('id', 'PK'), ('applicantId', 'FK'), ('token', ''), ('action', ''),
                           ('result', ''), ('ip', ''), ('actingOfficerId', 'FK')]

ENTW = 3.9
GAP = 0.9
xs = [0.3, 0.3 + ENTW + GAP, 0.3 + 2 * (ENTW + GAP), 0.3 + 3 * (ENTW + GAP)]
BASE_Y = 0.5

h_off = entity_height(len(officer_fields))
h_app = entity_height(len(applicant_fields))
h_tok = entity_height(len(examtoken_fields))
h_log = entity_height(len(verificationlog_fields))
top_edge = BASE_Y + max(h_off, h_app, h_tok, h_log)

entity(ax, xs[0], top_edge - h_off, ENTW, 'OFFICER', officer_fields)
entity(ax, xs[1], top_edge - h_app, ENTW, 'APPLICANT', applicant_fields, fc=CARD2, ec=GOLD)
entity(ax, xs[2], top_edge - h_tok, ENTW, 'EXAM_TOKEN', examtoken_fields)
entity(ax, xs[3], top_edge - h_log, ENTW, 'VERIFICATION_LOG', verificationlog_fields)

link_y = top_edge - 1.1

arrow(ax, xs[0] + ENTW, link_y, xs[1], link_y)
ax.text(xs[0] + ENTW + 0.06, link_y + 0.16, '1', fontsize=11, fontweight='bold', color=GOLD)
ax.text(xs[1] - 0.24, link_y + 0.16, 'N', fontsize=11, fontweight='bold', color=GOLD)
ax.text(xs[0] + ENTW + 0.06, link_y - 0.24, 'assigns', fontsize=8.5, color=SUBTEXT)

arrow(ax, xs[1] + ENTW, link_y, xs[2], link_y, color=GOLD)
ax.text(xs[1] + ENTW + 0.06, link_y + 0.16, 'N', fontsize=11, fontweight='bold', color=GOLD)
ax.text(xs[2] - 0.24, link_y + 0.16, '1', fontsize=11, fontweight='bold', color=GOLD)
ax.text(xs[1] + ENTW + 0.06, link_y - 0.24, 'token match', fontsize=8, color=GOLD, fontweight='bold')

arrow(ax, xs[2] + ENTW, link_y, xs[3], link_y)
ax.text(xs[2] + ENTW + 0.06, link_y + 0.16, '', fontsize=11)
ax.text(xs[1] + ENTW * 1.5 + GAP + 0.06, link_y + 0.5, '1', fontsize=11, fontweight='bold', color=GOLD)

# Applicant -> VerificationLog (1:N), drawn as a gentle arc above since they are not adjacent
arrow(ax, xs[1] + ENTW / 2, top_edge - h_app, xs[1] + ENTW / 2, top_edge + 0.5, color=NAVY2)
arrow(ax, xs[1] + ENTW / 2, top_edge + 0.5, xs[3] + ENTW / 2, top_edge + 0.5, color=NAVY2)
arrow(ax, xs[3] + ENTW / 2, top_edge + 0.5, xs[3] + ENTW / 2, top_edge - h_log)
ax.text(xs[1] + ENTW / 2 + 0.1, top_edge + 0.3, '1', fontsize=10.5, fontweight='bold', color=NAVY2)
ax.text(xs[3] + ENTW / 2 - 0.3, top_edge + 0.3, 'N', fontsize=10.5, fontweight='bold', color=NAVY2)
ax.text((xs[1] + xs[3]) / 2 + ENTW / 2, top_edge + 0.67, 'produces', fontsize=8.5, color=NAVY2, ha='center')

ax.text(9, 0.15,
        'Note: Officer also attributes VerificationLog entries directly via actingOfficerId (1 : N) - not drawn above to keep the diagram readable.',
        fontsize=8, color=SUBTEXT, ha='center', style='italic')

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_erd.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.3)
plt.close(fig)
print('Saved fig_erd.png')
