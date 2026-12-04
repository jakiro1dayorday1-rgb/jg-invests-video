"""#11 Coin stacks (steel + one red): three stacks of brushed-steel coins; one coin is red (the loss / the premium at risk)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
bpy = C.bpy
sc = C.reset()
glass = C.mat("glass", (0.9, 0.92, 0.95), rough=0.02, trans=1.0, ior=1.5)
smoke = C.mat("smoke", (0.42, 0.44, 0.47), rough=0.04, trans=1.0, ior=1.5)
black = C.mat("black", (0.03, 0.03, 0.033), rough=0.35, coat=0.7)
steel = C.mat("steel", (0.82, 0.82, 0.83), metal=1.0, rough=0.22)
white = C.mat("white", (0.86, 0.86, 0.84), rough=0.3, coat=0.4)
red = C.mat("red", C.RED, rough=0.3, coat=0.6)

import random
random.seed(3)
red = C.mat("red", (0.72, 0.05, 0.05), rough=0.28, metal=0.3, coat=0.6)  # loss red (reads as red, not pink, under AgX)
g = C.group("coins", (0, 0, 0))
def stack(x, y, n, red_i=-1):
    for i in range(n):
        c = C.cylinder("c%.1f%.1f_%d" % (x, y, i), 0.42, 0.07, (x + random.uniform(-.025, .025), y + random.uniform(-.025, .025), 0.04 + i * 0.074), red if i == red_i else steel, 0.012)
        c.parent = g
stack(0.0, 0.0, 12, red_i=7); stack(-1.0, 0.45, 7); stack(0.85, 0.55, 4)
C.star_decal("star", 0.16, (0.0, 0.0, 0.04 + 11 * 0.074 + 0.036), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.5), key=0.6)
C.camera((0.0, -6.6, 2.5), (0, 0.15, 0.45), lens=50)
C.run("coin-stacks", C.sway(g, (0, 0, math.radians(-8)), 10))
