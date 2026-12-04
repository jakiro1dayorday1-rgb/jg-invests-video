"""#7 Balance scales: brushed-steel scales on a gloss-black base; two empty pans (labelable: Remotion puts the two sides on them)."""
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

g = C.group("sc", (0, 0, 0))
C.cylinder("base", 0.55, 0.12, (0, 0, 0.06), black, 0.03).parent = g
C.cylinder("post", 0.04, 1.9, (0, 0, 1.07), steel, 0.01).parent = g
C.sphere("top", 0.07, (0, 0, 2.05), steel, parent=g)
beam = C.group("beam", (0, 0, 1.98)); beam.parent = g
C.box("bar", (1.7, 0.05, 0.05), (0, 0, 0), steel, 0.015, parent=beam)
pans = []
for sx in (-1, 1):
    hang = C.group("hang%d" % sx, (sx * 0.83, 0, 0)); hang.parent = beam
    for a in range(3):
        ang = a * 2 * math.pi / 3
        r = C.cylinder("rod%d%d" % (sx, a), 0.006, 0.95, (0.2 * math.cos(ang) / 2, 0.2 * math.sin(ang) / 2, -0.47), steel, 0)
        r.rotation_euler = (-math.sin(ang) * 0.2, math.cos(ang) * 0.2, 0); r.parent = hang
    pan = C.lathe("pan%d" % sx, [(0, -0.95), (0.38, -0.92), (0.42, -0.86), (0.40, -0.86), (0.36, -0.9), (0, -0.93)], black); pan.parent = hang
    pans.append(hang)
C.star_decal("star", 0.14, (0, -0.551, 0.06), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 1.1), key=0.6)
C.camera((0.0, -7.9, 1.9), (0, 0, 1.08), lens=50)
def pose(t):
    a = math.radians(6 * math.sin(2 * math.pi * t))
    g.rotation_euler = (0, 0, math.radians(-10))
    beam.rotation_euler = (0, a, 0)
    for h in pans: h.rotation_euler = (0, -a, 0)
C.run("balance-scales", pose)
