"""#2 Strike-price dial: a satin-black dial with a brushed-steel bezel, 60 tick marks and a steel knob whose pointer sweeps.
No numbers on the ticks on purpose: Remotion prints the strike prices (labelable area: the dial face / tick ring).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _common as C
bpy = C.bpy

sc = C.reset()
face = C.mat('face', (0.03, 0.03, 0.033), rough=0.38, coat=0.7)
steel = C.mat('steel', (0.82, 0.82, 0.83), metal=1.0, rough=0.22)
tick_w = C.mat('tick', (0.9, 0.9, 0.88), rough=0.4)
tick_d = C.mat('tick_dim', (0.35, 0.35, 0.34), rough=0.4)

import bpy
root = bpy.data.objects.new('dial', None); bpy.context.scene.collection.objects.link(root)
R = 1.0
base = C.cylinder('face', R, 0.14, (0, 0, 0), face, bevel=0.02); base.parent = root
bez = C.lathe('bezel', [(R - 0.02, -0.08), (R + 0.06, -0.08), (R + 0.09, 0.0), (R + 0.07, 0.1), (R - 0.01, 0.1), (R - 0.03, 0.07)], steel)
bez.parent = root
for i in range(60):
    a = 2 * math.pi * i / 60
    long = i % 5 == 0
    L = 0.14 if long else 0.07
    t = C.rounded_slab(f't{i}', 0.014 if long else 0.008, L, 0.01, 0.003, tick_w if long else tick_d, bevel=0.001)
    rr = R - 0.1 - L / 2
    t.location = (rr * math.sin(a), rr * math.cos(a), 0.075)
    t.rotation_euler = (0, 0, -a)
    t.parent = root
knob = C.cylinder('knob', 0.34, 0.22, (0, 0, 0.18), steel, bevel=0.03); knob.parent = root
cap = C.cylinder('cap', 0.29, 0.02, (0, 0, 0.29), face, bevel=0.006); cap.parent = knob
ptr = C.rounded_slab('pointer', 0.03, 0.5, 0.02, 0.01, tick_w, bevel=0.003); ptr.location = (0, 0.38, 0.11); ptr.parent = knob
C.star_decal('star', 0.16, (0, -0.55, 0.0705), parent=root)

C.shadow_floor(-0.62)
C.studio(target=(0, 0, 0.3), key=0.6)
C.camera((0.0, -6.6, 3.4), (0, 0, 0.15), lens=50)
root.location = (0, 0, 0.35)
root.rotation_euler = (math.radians(58), 0, 0)


def pose(t):
    root.rotation_euler = (math.radians(58), 0, math.radians(-10 + 6 * math.sin(2 * math.pi * t)))
    knob.rotation_euler = (0, 0, math.radians(-25 * math.sin(2 * math.pi * t)))


C.run('strike-price-dial', pose)
