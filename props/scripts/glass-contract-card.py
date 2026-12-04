"""#1 Glass contract card (CALL / PUT): a thick clear-glass card with a frosted label panel and the ink star etched in the corner.
The label panel is left blank on purpose: Remotion prints CALL/PUT, strike, expiry and premium over it per video.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
bpy = C.bpy

sc = C.reset()
glass = C.mat('glass', (0.42, 0.44, 0.47), rough=0.04, trans=1.0, ior=1.5)  # smoked glass
frost = C.mat('frost', (0.035, 0.035, 0.038), rough=0.42, coat=0.6)  # satin black panel so white text reads on it
edge = C.mat('edge', (0.85, 0.85, 0.85), metal=1.0, rough=0.3)

W, H, D = 1.7, 1.06, 0.07
card = C.rounded_slab('card', W, H, D, 0.11, glass, bevel=0.018)
# frosted label panel (inset, slightly proud of the top face) + thin divider lines
panel = C.rounded_slab('panel', W - 0.26, H - 0.36, 0.006, 0.05, frost, bevel=0.002)
panel.location = (0, -0.06, D / 2 + 0.0035); panel.parent = card
for i, y in enumerate((-0.08, -0.22)):
    ln = C.rounded_slab(f'rule{i}', W - 0.5, 0.006, 0.004, 0.002, edge, bevel=0.0005)
    ln.location = (0, y, D / 2 + 0.008); ln.parent = card
C.star_decal('star', 0.17, (W / 2 - 0.2, H / 2 - 0.15, D / 2 + 0.004), parent=card)

C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.8), key=0.45)
C.camera((0.0, -5.6, 1.55), (0, 0, 0.78), lens=50)


def pose(t):
    # gentle seamless sway around a 3/4 view; card stands on its long edge, leaning back
    a = math.sin(2 * math.pi * t)
    card.location = (0, 0, 0.8 + 0.03 * math.sin(4 * math.pi * t))
    card.rotation_euler = (math.radians(82), math.radians(0), math.radians(-22 + 8 * a))


C.run('glass-contract-card', pose)
