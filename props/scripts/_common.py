"""Shared Blender setup for jg.invests hero props (Minimal 3D look).

Run a prop:  python3 props/scripts/<slug>.py [--preview | --still | --loop | --all]
  --preview  540x960, 16 samples -> props/_preview/<slug>.png (not committed)
  --still    1080x1920, 96 samples, transparent bg -> props/stills/<slug>.png
  --loop     720x1280, 15 fps, 3.2 s seamless loop, alpha -> props/loops/<slug>.webm (VP9 + alpha)
Needs: pip install bpy (Blender 5.x as a Python module), ffmpeg. Cycles CPU.
Transparent film + a shadow-catcher floor, so the prop drops onto any Remotion scene with its shadow.
"""
import bpy, bmesh, math, os, sys, subprocess, shutil, time
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # props/
REPO = os.path.dirname(ROOT)
STAR_PNG = os.path.join(REPO, 'minimal3d', 'public', 'star_white.png')
LOOP_SAMPLES = 10   # loops: denoised, 10 samples is clean at 720x1280
GREEN = (0.13, 0.66, 0.36)   # #22a95b gains
RED = (0.90, 0.28, 0.30)     # #e5484d losses


def mode():
    a = sys.argv[1:]
    for m in ('--preview', '--still', '--loop', '--all'):
        if m in a:
            return m[2:]
    return 'preview'


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.cycles.max_bounces = 10
    sc.cycles.transmission_bounces = 10
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.012, 0.012, 0.014, 1)
    return sc


def mat(name, col=(0.8, 0.8, 0.8), metal=0.0, rough=0.4, trans=0.0, ior=1.45, coat=0.0, emit=None, alpha_img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    p.inputs['Transmission Weight'].default_value = trans
    p.inputs['IOR'].default_value = ior
    p.inputs['Coat Weight'].default_value = coat
    if emit:
        p.inputs['Emission Color'].default_value = (*emit[0], 1)
        p.inputs['Emission Strength'].default_value = emit[1]
    if alpha_img:
        img = bpy.data.images.load(alpha_img)
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img
        nt.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
    return m


def link(o, m=None, smooth=True):
    bpy.context.scene.collection.objects.link(o)
    if m:
        o.data.materials.append(m)
    if smooth and o.type == 'MESH':
        for f in o.data.polygons:
            f.use_smooth = True
    return o


def bm_to_obj(name, bm, m=None, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return link(bpy.data.objects.new(name, me), m, smooth)


def rounded_slab(name, w, h, d, r, m, bevel=0.012, seg=12):
    """Card-like slab: rounded rectangle in XY, thickness d along Z, edge bevel."""
    bm = bmesh.new()
    pts = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    vs = [bm.verts.new((x, y, -d/2)) for x, y in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, d), verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = bm_to_obj(name, bm, m)
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 5; b.limit_method = 'ANGLE'
    o.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return o


def lathe(name, prof, m, segs=128):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i+1])) for i in range(len(vs)-1)]
    bmesh.ops.spin(bm, geom=vs+es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2*math.pi, steps=segs, use_merge=True)
    return bm_to_obj(name, bm, m)


def cylinder(name, r, d, loc, m, bevel=0.01, segs=128):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r, depth=d)
    o = bm_to_obj(name, bm, m); o.location = loc
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    return o


def star_decal(name, size, loc, rot=(0, 0, 0), white=True, parent=None):
    """The real ink star as a thin decal plane (alpha from star_white.png)."""
    col = (0.95, 0.95, 0.93) if white else (0.03, 0.03, 0.03)
    m = mat(name + '_m', col, rough=0.35, alpha_img=STAR_PNG)
    bpy.ops.mesh.primitive_plane_add(size=size, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def shadow_floor(z=0.0, size=40):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    f = bpy.context.object; f.name = 'shadow_catcher'; f.is_shadow_catcher = True
    f.data.materials.append(mat('floor', (0.02, 0.02, 0.022), rough=0.45))  # what reflections see (dark studio floor)
    return f


def area(name, loc, size, energy, target=(0, 0, 1), col=(1, 1, 1), shape='RECTANGLE', size_y=None, visible=False):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.color = col
    l.shape = shape; l.size = size; l.size_y = size_y or size
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = visible
    return o


def studio(target=(0, 0, 1), scale=1.0, key=1.0):
    """Soft studio: big key, rim, top strip, low fill. Lights invisible to camera."""
    s = scale
    area('key', (-4.2*s, -2.6*s, 4.6*s), 3.2*s, 1100*s*s*key, target, shape='RECTANGLE')
    area('rim', (3.2*s, 3.8*s, 3.4*s), 2.2*s, 800*s*s, target, col=(0.92, 0.96, 1.0))
    area('strip', (0, -1.0*s, 6.5*s), 0.5*s, 500*s*s, target, size_y=5*s)
    area('fill', (4.5*s, -4.0*s, 1.2*s), 4.0*s, 160*s*s, target)


def camera(loc, target, lens=50, fstop=None):
    cam = bpy.data.cameras.new('cam'); cam.lens = lens
    o = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    if fstop:
        cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop
        cam.dof.focus_distance = (Vector(target) - Vector(loc)).length
    return o


def _render(path, w, h, samples):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def run(slug, animate, loop_seconds=3.2, fps=15):
    """animate(t) poses the scene for loop phase t in [0,1) (t=0 is the still's pose)."""
    m = mode()
    t0 = time.time()
    animate(0.0)
    if m == 'preview':
        os.makedirs(os.path.join(ROOT, '_preview'), exist_ok=True)
        _render(os.path.join(ROOT, '_preview', slug + '.png'), 540, 960, 16)
    if m in ('still', 'all'):
        os.makedirs(os.path.join(ROOT, 'stills'), exist_ok=True)
        _render(os.path.join(ROOT, 'stills', slug + '.png'), 1080, 1920, 96)
    if m in ('loop', 'all'):
        n = int(round(loop_seconds * fps))
        tmp = os.path.join(ROOT, '_frames', slug); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        sc = bpy.context.scene
        sc.cycles.max_bounces = 6; sc.cycles.transmission_bounces = 6
        sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.05
        for i in range(n):
            animate(i / n)
            _render(os.path.join(tmp, f'{i:04d}.png'), 720, 1280, LOOP_SAMPLES)
            print(f'frame {i+1}/{n} {round(time.time()-t0)}s', flush=True)
        os.makedirs(os.path.join(ROOT, 'loops'), exist_ok=True)
        out = os.path.join(ROOT, 'loops', slug + '.webm')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(tmp, '%04d.png'),
                        '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-row-mt', '1',
                        '-auto-alt-ref', '0', out], check=True)
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{slug} {m} done in {round(time.time()-t0)}s', flush=True)


# ---------- extra shape helpers ----------
def group(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = loc
    return o


def box(name, size, loc, m, bevel=0.02, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 5; b.limit_method = 'ANGLE'
        o.modifiers.new('wn', 'WEIGHTED_NORMAL')
    if parent:
        o.parent = parent
    return o


def sphere(name, r, loc, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    if parent:
        o.parent = parent
    return o


def torus(name, R, r, loc, m, rot=(0, 0, 0), parent=None, arc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=24)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    if arc is not None:  # keep only the upper half (shackles, handles): delete verts below local z
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < arc], context='VERTS')
        bm.to_mesh(o.data); bm.free()
    if parent:
        o.parent = parent
    return o


def star_solid(name, r_out, r_in, depth, m, bevel=0.02):
    bm = bmesh.new()
    vs = []
    for i in range(10):
        r = r_out if i % 2 == 0 else r_in
        a = math.pi / 2 + i * math.pi / 5
        vs.append(bm.verts.new((r * math.cos(a), r * math.sin(a), -depth / 2)))
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = bm_to_obj(name, bm, m, smooth=False)
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    return o


def sway(obj, base_rot, amp_deg=8, bob=0.0, base_z=None):
    """Seamless loop pose: slow yaw sway (+ optional bob)."""
    bz = obj.location.z if base_z is None else base_z
    def pose(t):
        obj.rotation_euler = (base_rot[0], base_rot[1], base_rot[2] + math.radians(amp_deg) * math.sin(2 * math.pi * t))
        obj.location.z = bz + bob * math.sin(4 * math.pi * t)
    return pose
