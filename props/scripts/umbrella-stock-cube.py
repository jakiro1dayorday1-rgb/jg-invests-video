"""#9 Umbrella over a stock cube: a gloss-white cube (blank faces, labelable) sheltered by a black umbrella with a steel shaft."""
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

g = C.group("um", (0, 0, 0))
C.box("cube", (0.9, 0.9, 0.9), (0, 0, 0.45), white, 0.05, parent=g)
u = C.group("umb", (0, 0, 1.45)); u.parent = g
C.lathe("canopy", [(0, 0.62), (0.4, 0.55), (0.8, 0.34), (1.05, 0.08), (1.08, 0.0), (1.04, 0.02), (0.78, 0.3), (0.38, 0.5), (0, 0.57)], black, segs=8).parent = u
C.cylinder("shaft", 0.018, 1.15, (0, 0, 0.1), steel, 0).parent = u
C.torus("handle", 0.1, 0.022, (0.1, 0, -0.48), steel, rot=(math.radians(90), 0, 0), parent=u, arc=0.0)
C.sphere("tip", 0.03, (0, 0, 0.66), steel, parent=u)
C.star_decal("star", 0.14, (0.3, -0.451, 0.75), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.9), key=0.6)
C.camera((0.0, -6.0, 2.4), (0, 0, 0.95), lens=50)
def pose(t):
    g.rotation_euler = (0, 0, math.radians(-25 + 6 * math.sin(2 * math.pi * t)))
    u.rotation_euler = (math.radians(4 * math.sin(2 * math.pi * t)), math.radians(-6), math.radians(20 * math.sin(2 * math.pi * t)))
C.run("umbrella-stock-cube", pose)
