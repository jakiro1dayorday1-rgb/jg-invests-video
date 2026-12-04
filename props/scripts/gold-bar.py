"""#14 Gold bar: a single muted-gold ingot with a blank recessed stamp area (labelable) and the ink star stamped on top."""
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

gold = C.mat("gold", (0.83, 0.66, 0.36), metal=1.0, rough=0.24)
g = C.group("gb", (0, 0, 0))
bm = C.bmesh.new()
L, W, Ht, inset = 1.6, 0.8, 0.42, 0.14
v = [bm.verts.new(p) for p in [(-L/2, -W/2, 0), (L/2, -W/2, 0), (L/2, W/2, 0), (-L/2, W/2, 0),
     (-L/2 + inset, -W/2 + inset, Ht), (L/2 - inset, -W/2 + inset, Ht), (L/2 - inset, W/2 - inset, Ht), (-L/2 + inset, W/2 - inset, Ht)]]
for f in ([0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]):
    bm.faces.new([v[i] for i in f])
bar = C.bm_to_obj("bar", bm, gold, smooth=False); bar.parent = g
b = bar.modifiers.new("b", "BEVEL"); b.width = 0.03; b.segments = 4; b.limit_method = "ANGLE"
C.box("stamp", (0.8, 0.3, 0.012), (-0.1, 0, Ht - 0.004), C.mat("gold2", (0.7, 0.55, 0.3), metal=1.0, rough=0.4), 0.004, parent=g)
C.star_decal("star", 0.16, (0.47, 0, Ht + 0.002), white=False, parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.2), key=0.6)
C.camera((0.0, -4.4, 2.2), (0, 0, 0.2), lens=50)
C.run("gold-bar", C.sway(g, (0, 0, math.radians(-25)), 10))
