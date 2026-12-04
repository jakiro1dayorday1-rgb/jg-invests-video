"""#6 Lock on a stack of shares: a stack of white share tiles with a brushed-steel padlock in front; blank lock plate (labelable)."""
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

g = C.group("lock", (0, 0, 0))
for i in range(6):
    C.box("tile%d" % i, (1.4, 0.9, 0.12), (0.02 * ((i % 2) * 2 - 1), 0.3, 0.07 + i * 0.135), white, 0.02, parent=g)
C.box("lockbody", (0.62, 0.22, 0.52), (0, -0.32, 0.56), steel, 0.05, parent=g)
C.torus("shackle", 0.2, 0.045, (0, -0.32, 0.86), steel, rot=(math.radians(90), 0, 0), parent=g, arc=0.0)
C.box("plate", (0.38, 0.02, 0.14), (0, -0.435, 0.5), black, 0.005, parent=g)
C.star_decal("star", 0.1, (0.21, -0.43, 0.72), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.5), key=0.6)
C.camera((0.0, -5.4, 2.0), (0, 0, 0.5), lens=50)
C.run("lock-on-shares", C.sway(g, (0, 0, math.radians(-22)), 8))
