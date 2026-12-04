"""#4 Expiration calendar, page tearing: a desk tear-off calendar (gloss-black stand, white page stack, steel rings).
The top page is blank (labelable: Remotion prints the date) and peels up in the loop."""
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

g = C.group("cal", (0, 0, 0))
C.box("stand", (1.5, 0.5, 0.18), (0, 0.15, 0.09), black, 0.04, parent=g)
C.box("back", (1.5, 0.12, 1.55), (0, 0.36, 0.86), black, 0.04, parent=g)
C.box("stack", (1.36, 0.16, 1.32), (0, 0.22, 0.86), white, 0.01, parent=g)
C.box("header", (1.36, 0.02, 0.26), (0, 0.135, 1.42), black, 0.006, parent=g)
for x in (-0.42, 0.0, 0.42):
    C.torus("ring%.1f" % x, 0.07, 0.012, (x, 0.2, 1.56), steel, rot=(0, math.radians(90), 0), parent=g)
hinge = C.group("hinge", (0, 0.13, 1.53)); hinge.parent = g
pg = C.box("page", (1.36, 0.006, 1.24), (0, 0.0, -0.66), white, 0.004, parent=hinge)
C.star_decal("star", 0.14, (0.55, 0.12, 1.42), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.8), key=0.6)
C.camera((0.0, -6.2, 1.8), (0, 0, 0.82), lens=50)
g.rotation_euler = (0, 0, math.radians(-18))
def pose(t):
    g.rotation_euler = (0, 0, math.radians(-18 + 5 * math.sin(2 * math.pi * t)))
    hinge.rotation_euler = (math.radians(-38 * (0.5 - 0.5 * math.cos(2 * math.pi * t))), 0, 0)
C.run("expiration-calendar", pose)
