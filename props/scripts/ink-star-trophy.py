"""#12 Ink-star trophy / plaque: a brushed-steel star on a gloss-black plinth with a blank plaque (labelable)."""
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

g = C.group("tr", (0, 0, 0))
C.box("plinth", (0.9, 0.9, 0.7), (0, 0, 0.35), black, 0.04, parent=g)
C.box("plinth2", (0.7, 0.7, 0.14), (0, 0, 0.77), black, 0.03, parent=g)
C.cylinder("stem", 0.05, 0.4, (0, 0, 1.04), steel, 0.01).parent = g
st = C.star_solid("star3d", 0.62, 0.26, 0.14, steel, bevel=0.035); st.location = (0, 0, 1.75); st.rotation_euler = (math.radians(90), 0, 0); st.parent = g
C.box("plaque", (0.56, 0.02, 0.2), (0, -0.455, 0.4), steel, 0.006, parent=g)
C.star_decal("mark", 0.12, (0.3, -0.451, 0.6), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 1.1), key=0.6)
C.camera((0.0, -6.8, 2.0), (0, 0, 1.15), lens=50)
C.run("ink-star-trophy", C.sway(g, (0, 0, math.radians(-14)), 12))
