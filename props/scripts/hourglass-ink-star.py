"""#3 Hourglass with ink star etched: clear glass hourglass, off-white sand mid-fall, gloss-black caps and posts,
a small blank black plate on the base (labelable) and the ink star etched on the top cap."""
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

sand = C.mat("sand", (0.85, 0.82, 0.76), rough=0.9)
g = C.group("hg", (0, 0, 0))
Hh = 2.4; prof = []
for i in range(41):
    t = i / 40; z = 0.12 + t * (Hh - 0.24); u = abs(t - 0.5) * 2
    prof.append((0.07 + 0.62 * math.sin(min(u, 1) * math.pi / 2) ** 1.4, z))
C.lathe("glass", prof, glass).parent = g
C.cylinder("capB", 0.85, 0.12, (0, 0, 0.06), black, 0.03).parent = g
C.cylinder("capT", 0.85, 0.12, (0, 0, Hh - 0.06), black, 0.03).parent = g
for a in range(3):
    ang = a * 2 * math.pi / 3 + 0.5
    C.cylinder("post%d" % a, 0.045, Hh - 0.24, (0.78 * math.cos(ang), 0.78 * math.sin(ang), Hh / 2), steel, 0.01).parent = g
C.lathe("sandTop", [(0.0, Hh/2 + 0.12), (0.42, Hh/2 + 0.55), (0.5, Hh/2 + 0.62), (0, Hh/2 + 0.62)], sand).parent = g
C.lathe("sandBot", [(0, 0.12), (0.6, 0.12), (0.0, 0.62)], sand).parent = g
C.cylinder("stream", 0.012, Hh/2 - 0.05, (0, 0, (0.6 + Hh/2 + 0.12)/2), sand, 0.0).parent = g
p = C.box("plate", (0.62, 0.02, 0.09), (0, -0.86, 0.06), steel, bevel=0.005, parent=g)
C.star_decal("star", 0.26, (0, 0, Hh + 0.001), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 1.2), key=0.7)
C.camera((0.0, -7.6, 2.3), (0, 0, 1.2), lens=50)
C.run("hourglass-ink-star", C.sway(g, (0, 0, math.radians(-12)), 10))
