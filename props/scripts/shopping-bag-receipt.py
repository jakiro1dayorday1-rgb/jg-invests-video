"""#15 Shopping bag + receipt: a matte black paper bag with steel-grey cord handles and a long blank white receipt (labelable) curling out."""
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

paper = C.mat("paper", (0.04, 0.04, 0.045), rough=0.75)
rec = C.mat("rec", (0.93, 0.93, 0.9), rough=0.6)
g = C.group("bag", (0, 0, 0))
C.box("bag", (1.0, 0.55, 1.2), (0, 0.1, 0.6), paper, 0.012, parent=g)
for x in (-0.22, 0.22):
    C.torus("h%.2f" % x, 0.15, 0.014, (x, 0.1, 1.2), steel, rot=(math.radians(90), 0, 0), parent=g, arc=0.0)
bm = C.bmesh.new(); N = 24; vs = []
for i in range(N + 1):
    t = i / N; z = 1.05 - t * 1.0; y = -0.18 - 0.12 * math.sin(t * math.pi * 1.3)
    vs.append((bm.verts.new((-0.18, y, z)), bm.verts.new((0.18, y, z))))
for i in range(N):
    bm.faces.new([vs[i][0], vs[i][1], vs[i + 1][1], vs[i + 1][0]])
r = C.bm_to_obj("receipt", bm, rec); r.parent = g
r.modifiers.new("s", "SOLIDIFY").thickness = 0.004
r.location = (0.12, 0, 0.0)
C.star_decal("star", 0.13, (-0.33, -0.176, 0.98), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.6), key=0.6)
C.camera((0.0, -5.4, 1.9), (0, 0, 0.62), lens=50)
C.run("shopping-bag-receipt", C.sway(g, (0, 0, math.radians(-20)), 8))
