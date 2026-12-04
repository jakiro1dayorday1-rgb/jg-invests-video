"""#8 Glass pressure gauge: steel-ringed gauge with a black face, arc of ticks, white needle and a glass dome. No numbers (labelable face)."""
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

g = C.group("gg", (0, 0, 1.0))
R = 0.9
face = C.cylinder("face", R, 0.08, (0, 0, 0), black, 0.01); face.parent = g
C.lathe("ring", [(R - 0.02, -0.1), (R + 0.1, -0.1), (R + 0.12, 0.05), (R + 0.06, 0.14), (R - 0.01, 0.12)], steel).parent = g
C.lathe("dome", [(0, 0.22), (R * 0.5, 0.2), (R * 0.85, 0.14), (R - 0.01, 0.1)], glass).parent = g
for i in range(41):
    a = math.radians(-135 + 270 * i / 40); L = 0.12 if i % 5 == 0 else 0.06
    t = C.box("t%d" % i, (0.012 if i % 5 == 0 else 0.007, L, 0.008), ((R - 0.12 - L / 2) * math.sin(a), (R - 0.12 - L / 2) * math.cos(a), 0.045), white, 0.001, parent=g)
    t.rotation_euler = (0, 0, -a)
needle = C.group("needle", (0, 0, 0.06)); needle.parent = g
C.box("nd", (0.025, 0.7, 0.012), (0, 0.3, 0), white, 0.004, parent=needle)
C.cylinder("hub", 0.06, 0.05, (0, 0, 0.07), steel, 0.01).parent = g
C.star_decal("star", 0.14, (0, -0.42, 0.0405), parent=g)
C.shadow_floor(0.0)
C.studio(target=(0, 0, 1.0), key=0.6)
C.camera((0.0, -6.8, 1.75), (0, 0, 1.0), lens=50)
def pose(t):
    g.rotation_euler = (math.radians(78), 0, math.radians(-14 + 5 * math.sin(2 * math.pi * t)))
    needle.rotation_euler = (0, 0, math.radians(-30 - 40 * math.sin(2 * math.pi * t)))
C.run("glass-pressure-gauge", pose)
