"""#5 Vault: a gloss-black safe with a round brushed-steel door, spoked handle wheel and a blank door plate (labelable)."""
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

g = C.group("vault", (0, 0, 0))
C.box("body", (1.6, 1.4, 1.6), (0, 0.4, 0.8), black, 0.06, parent=g)
door = C.cylinder("door", 0.62, 0.1, (0, -0.33, 0.85), steel, 0.02); door.rotation_euler = (math.radians(90), 0, 0); door.parent = g
C.torus("doorring", 0.64, 0.035, (0, -0.33, 0.85), black, rot=(math.radians(90), 0, 0), parent=g)
wheel = C.group("wheel", (0, -0.44, 0.85)); wheel.parent = g
C.cylinder("hub", 0.09, 0.08, (0, 0, 0), steel, 0.01).rotation_euler = (math.radians(90), 0, 0)
bpy = C.bpy; bpy.data.objects["hub"].parent = wheel
C.torus("rim", 0.3, 0.025, (0, -0.03, 0), steel, rot=(math.radians(90), 0, 0), parent=wheel)
for i in range(3):
    s = C.box("spoke%d" % i, (0.62, 0.035, 0.035), (0, -0.03, 0), steel, 0.01, parent=wheel)
    s.rotation_euler = (0, math.radians(60 * i), 0)
C.box("plate", (0.5, 0.02, 0.14), (0, -0.39, 0.38), black, 0.006, parent=g)
C.star_decal("star", 0.16, (0.56, -0.355, 1.45), rot=(math.radians(90), 0, 0), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.8), key=0.6)
C.camera((0.0, -6.4, 1.9), (0, 0, 0.8), lens=50)
def pose(t):
    g.rotation_euler = (0, 0, math.radians(-20 + 5 * math.sin(2 * math.pi * t)))
    wheel.rotation_euler = (0, math.radians(40 * math.sin(2 * math.pi * t)), 0)
C.run("vault", pose)
