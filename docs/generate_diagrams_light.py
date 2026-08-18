"""
Light-theme (ivory/navy/gold) presentation-scale diagrams matching
proposal.pptx's palette exactly, for the merged proposal+methodology deck.
Same simplified, big-font approach as figures_deck (dark) — legible when
projected — just recoloured to match the academic cream theme instead.

Run: python generate_diagrams_light.py
Output: docs/figures_light/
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
GREEN = '#1f8a5f'
RED = '#b3352a'
TEXT = '#1a1040'
SUBTEXT = '#4a4560'
LINE = '#8b84a0'


def box(ax, x, y, w, h, text, fc=CARD, ec=NAVY2, fontsize=17, fontweight='bold', textcolor=TEXT, lw=2.0, sub=None, subsize=12):
    b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.09',
                        fc=fc, ec=ec, lw=lw, zorder=2)
    ax.add_patch(b)
    if sub:
        ax.text(x + w / 2, y + h / 2 + h * 0.14, text, ha='center', va='center',
                 fontsize=fontsize, fontweight=fontweight, color=textcolor, zorder=3)
        ax.text(x + w / 2, y + h / 2 - h * 0.22, sub, ha='center', va='center',
                 fontsize=subsize, color=SUBTEXT, zorder=3)
    else:
        ax.text(x + w / 2, y + h / 2, text, ha='center', va='center',
                 fontsize=fontsize, fontweight=fontweight, color=textcolor,
                 wrap=True, zorder=3)
    return b


def arrow(ax, x1, y1, x2, y2, color=LINE, lw=2.2, style='-|>'):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=20,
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
# 1. DATABASE — entity names + relationship only
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(13.5, 6.2)

box(ax, 0.5, 3.9, 2.9, 1.5, 'Officer', sub='who is checking')
box(ax, 5.3, 3.9, 2.9, 1.5, 'Applicant', fc=CARD2, ec=GOLD, sub='what is being checked')
box(ax, 10.1, 3.9, 2.9, 1.5, 'Log Entry', sub='what happened, when')
box(ax, 5.3, 0.9, 2.9, 1.5, 'Exam Record', sub='the result to match against')

arrow(ax, 3.4, 4.65, 5.3, 4.65)
ax.text(4.35, 4.95, 'assigns', ha='center', fontsize=13, fontweight='bold', color=SUBTEXT)
arrow(ax, 8.2, 4.65, 10.1, 4.65)
ax.text(9.15, 4.95, 'is logged', ha='center', fontsize=13, fontweight='bold', color=SUBTEXT)
arrow(ax, 6.75, 3.9, 6.75, 2.4, color=GOLD)
ax.text(7.05, 3.15, 'matched by token', ha='left', va='center', fontsize=13, fontweight='bold', color=GOLD)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_erd.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.3)
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 2. USE CASE
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11.5, 6.6)

def actor(ax, x, y, label):
    ax.plot(x, y + 0.62, 'o', ms=20, mfc=BG, mec=TEXT, mew=2.2, zorder=3)
    ax.plot([x, x], [y + 0.1, y + 0.48], color=TEXT, lw=2.2, zorder=3)
    ax.plot([x - 0.28, x + 0.28], [y + 0.36, y + 0.36], color=TEXT, lw=2.2, zorder=3)
    ax.plot([x, x - 0.26], [y + 0.1, y - 0.2], color=TEXT, lw=2.2, zorder=3)
    ax.plot([x, x + 0.26], [y + 0.1, y - 0.2], color=TEXT, lw=2.2, zorder=3)
    ax.text(x, y - 0.45, label, ha='center', fontsize=14, fontweight='bold', color=TEXT)

def usecase(ax, x, y, w, h, text):
    e = mpatches.Ellipse((x, y), w, h, fc=CARD, ec=NAVY2, lw=2.0, zorder=2)
    ax.add_patch(e)
    ax.text(x, y, text, ha='center', va='center', fontsize=13.5, fontweight='bold', zorder=3, color=TEXT)
    return (x, y)

actor(ax, 0.8, 5.4, "Candidate")
actor(ax, 0.8, 3.0, "Officer")
actor(ax, 0.8, 0.6, "Supervisor")

uc1 = usecase(ax, 4.2, 5.7, 3.1, 1.05, "Submit results")
uc2 = usecase(ax, 4.2, 4.3, 3.1, 1.05, "Check status")
uc3 = usecase(ax, 8.6, 5.0, 3.1, 1.05, "Automatic check")
uc4 = usecase(ax, 4.2, 2.4, 3.1, 1.05, "Review applicants")
uc5 = usecase(ax, 4.2, 1.0, 3.1, 1.05, "Flag a record")
uc6 = usecase(ax, 8.6, 2.4, 3.1, 1.05, "See everything")
uc7 = usecase(ax, 8.6, 1.0, 3.1, 1.05, "Manage officers")

arrow(ax, 1.5, 5.4, uc1[0] - 1.55, uc1[1])
arrow(ax, 1.5, 5.4, uc2[0] - 1.55, uc2[1])
arrow(ax, 1.5, 3.0, uc4[0] - 1.55, uc4[1])
arrow(ax, 1.5, 3.0, uc5[0] - 1.55, uc5[1])
arrow(ax, 1.5, 0.6, uc6[0] - 1.55, uc6[1] - 0.4)
arrow(ax, 1.5, 0.6, uc7[0] - 1.55, uc7[1])
arrow(ax, uc1[0] + 1.55, uc1[1] - 0.15, uc3[0] - 1.55, uc3[1] + 0.15, color=GOLD)
arrow(ax, uc2[0] + 1.55, uc2[1], uc3[0] - 1.55, uc3[1] - 0.25, color=GOLD)

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_usecase.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.3)
plt.close(fig)


# ═══════════════════════════════════════════════════════════════════════════
# 3. SEQUENCE — plain language, big text
# ═══════════════════════════════════════════════════════════════════════════
fig, ax = newfig(11.5, 6.8)

lanes = {'Person A': 1.3, 'Person B': 4.1, 'The System': 7.1, 'The Record': 10.0}
top = 6.1
bottom = 0.5
for label, x in lanes.items():
    box(ax, x - 1.1, top, 2.2, 0.65, label, fc=NAVY2, ec=GOLD, textcolor='#f5f0e8', fontsize=14)
    ax.plot([x, x], [top, bottom], color=LINE, lw=1.4, ls=':', zorder=0)

def msg(y, x1, x2, text, fontsize=13):
    arrow(ax, x1, y, x2, y)
    mx = (x1 + x2) / 2
    ax.text(mx, y + 0.14, text, ha='center', fontsize=fontsize, color=SUBTEXT, fontweight='bold')

y = 5.5
msg(y, lanes['Person A'], lanes['The System'], "Submits the same token")
y -= 0.35
msg(y, lanes['Person B'], lanes['The System'], "at nearly the same moment")
y -= 0.55
box(ax, lanes['The System'] - 1.9, y - 0.35, 3.8, 0.65, "Both requests arrive together", fc='#fbeecb', ec=GOLD, fontsize=13, fontweight='bold', textcolor='#7a5a10')
y -= 0.95
arrow(ax, lanes['The System'], y, lanes['The Record'], y)
ax.text((lanes['The System'] + lanes['The Record']) / 2, y + 0.14, 'checks the record', ha='center', fontsize=13, color=SUBTEXT, fontweight='bold')
y -= 0.55
box(ax, lanes['The Record'] - 1.4, y - 0.3, 2.8, 0.6, "Marked used\n(first one wins)", fc='#e3f3ea', ec=GREEN, fontsize=12.5, fontweight='bold', textcolor=GREEN)
y -= 0.85
msg(y, lanes['The System'], lanes['Person A'], "Verified")
y -= 0.55
arrow(ax, lanes['The System'], y, lanes['The Record'], y)
ax.text((lanes['The System'] + lanes['The Record']) / 2, y + 0.14, 'checks again', ha='center', fontsize=13, color=SUBTEXT, fontweight='bold')
y -= 0.55
box(ax, lanes['The Record'] - 1.5, y - 0.3, 3.0, 0.6, "Already used,\nrejected automatically", fc='#f6dedb', ec=RED, fontsize=12.5, fontweight='bold', textcolor=RED)
y -= 0.85
msg(y, lanes['The System'], lanes['Person B'], "Rejected: already used")

fig.tight_layout()
fig.savefig(os.path.join(OUT, 'fig_sequence.png'), dpi=200, facecolor=BG, bbox_inches='tight', pad_inches=0.3)
plt.close(fig)

print('Saved light-theme diagrams to', OUT)
