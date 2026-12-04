"""#10 Glass dice: two clear glass dice with white pips, mid-tumble above the floor."""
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

def die(name, loc):
    d = C.group(name, loc)
    C.box(name + "b", (0.7, 0.7, 0.7), (0, 0, 0), glass, 0.08, parent=d)
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (-1, 1), (1, -1), (1, 1)],
         5: [(-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
    faces = {1: ((0, 0, 1), 0), 6: ((0, 0, -1), 0), 2: ((0, -1, 0), 1), 5: ((0, 1, 0), 1), 3: ((1, 0, 0), 2), 4: ((-1, 0, 0), 2)}
    for n, (nrm, ax) in faces.items():
        for a, b in P[n]:
            off = [0, 0, 0]
            free = [i for i in range(3) if nrm[i] == 0]
            off[free[0]] = a * 0.18; off[free[1]] = b * 0.18
            loc2 = tuple(off[i] + nrm[i] * 0.345 for i in range(3))
            C.sphere(name + "p%d%d%d" % (n, a + 1, b + 1), 0.055, loc2, white, parent=d)
    return d
d1 = die("d1", (-0.5, 0, 0.36)); d2 = die("d2", (0.55, -0.15, 0.95))
C.star_decal("star", 0.12, (0.9, -0.6, 0.002))
C.shadow_floor(0.0)
C.studio(target=(0, 0, 0.6), key=0.6)
C.camera((0.0, -5.6, 2.0), (0, 0, 0.6), lens=50)
def pose(t):
    s = math.sin(2 * math.pi * t)
    d1.rotation_euler = (0, 0, math.radians(-20 + 6 * s))
    d2.rotation_euler = (math.radians(25 + 25 * s), math.radians(30), math.radians(40 + 30 * s))
    d2.location.z = 0.95 + 0.06 * math.sin(2 * math.pi * t)
C.run("glass-dice", pose)
