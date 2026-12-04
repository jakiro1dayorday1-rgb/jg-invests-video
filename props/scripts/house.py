"""#13 House: a minimal gloss-white house with a black roof and a blank black door sign (labelable)."""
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

g = C.group("h", (0, 0, 0))
C.box("walls", (1.3, 1.1, 0.95), (0, 0, 0.475), white, 0.03, parent=g)
bm = C.bmesh.new()
w, d, hh = 0.75, 0.63, 0.6
v = [bm.verts.new(p) for p in [(-w, -d, 0), (w, -d, 0), (w, d, 0), (-w, d, 0), (-w, 0, hh), (w, 0, hh)]]
bm.faces.new([v[0], v[1], v[5], v[4]]); bm.faces.new([v[3], v[4], v[5], v[2]]); bm.faces.new([v[0], v[4], v[3]]); bm.faces.new([v[1], v[2], v[5]]); bm.faces.new([v[0], v[3], v[2], v[1]])
roof = C.bm_to_obj("roof", bm, black, smooth=False); roof.location = (0, 0, 0.95); roof.parent = g
b = roof.modifiers.new("b", "BEVEL"); b.width = 0.02; b.segments = 3; b.limit_method = "ANGLE"
C.box("door", (0.3, 0.03, 0.5), (0, -0.555, 0.25), black, 0.01, parent=g)
C.box("sign", (0.4, 0.02, 0.14), (0.38, -0.555, 0.68), black, 0.005, parent=g)
C.box("chim", (0.16, 0.16, 0.4), (0.4, 0.2, 1.3), white, 0.01, parent=g)
C.star_decal("star", 0.11, (-0.4, -0.552, 0.68), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.7), key=0.6)
C.camera((0.0, -5.8, 2.1), (0, 0, 0.7), lens=50)
C.run("house", C.sway(g, (0, 0, math.radians(-28)), 10))
