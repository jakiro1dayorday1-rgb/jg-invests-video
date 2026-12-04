import bpy, bmesh, math, random, sys, time
from mathutils import Vector
random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'
sc.cycles.samples=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 96
sc.cycles.use_denoising=True
sc.render.resolution_x=1080; sc.render.resolution_y=1920
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
w.node_tree.nodes['Background'].inputs[0].default_value=(0.004,0.004,0.005,1)
def mat(name,col,metal=0,rough=0.4,trans=0,ior=1.45,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*col,1); p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough; p.inputs['Transmission Weight'].default_value=trans
    p.inputs['IOR'].default_value=ior; p.inputs['Coat Weight'].default_value=coat
    return m
def obj(name,mesh,m):
    o=bpy.data.objects.new(name,mesh); sc.collection.objects.link(o); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=True
    return o
def lathe(name,prof,m,segs=96):
    bm=bmesh.new(); vs=[bm.verts.new((r,0,z)) for r,z in prof]
    es=[bm.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)]
    bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=2*math.pi,steps=segs,use_merge=True)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(name,me,m)
def cyl(name,r,d,loc,m,bev=0.01):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=96,radius1=r,radius2=r,depth=d)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=obj(name,me,m); o.location=loc
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; return o
floor=mat('floor',(0.02,0.02,0.022),rough=0.35)
bpy.ops.mesh.primitive_plane_add(size=60); f=bpy.context.object; f.data.materials.append(floor)
glass=mat('glass',(1,1,1),rough=0.01,trans=1)
black=mat('black',(0.015,0.015,0.016),rough=0.25,coat=1)
sand=mat('sand',(0.85,0.82,0.76),rough=0.9)
red=mat('red',(0.75,0.04,0.03),metal=0.2,rough=0.3,coat=1)
silver=mat('silver',(0.9,0.9,0.92),metal=1,rough=0.22)
# hourglass at origin
H=2.4; prof=[]
for i in range(41):
    t=i/40; z=0.12+t*(H-0.24); u=abs(t-0.5)*2
    prof.append((0.07+0.62*math.sin(min(u,1)*math.pi/2)**1.4, z))
lathe('glass',prof,glass)
cyl('capB',0.85,0.12,(0,0,0.06),black,0.03); cyl('capT',0.85,0.12,(0,0,H-0.06),black,0.03)
for a in range(3):
    ang=a*2*math.pi/3+0.5; cyl('post%d'%a,0.045,H-0.24,(0.78*math.cos(ang),0.78*math.sin(ang),H/2),black,0.01)
# sand: top remaining (cone pointing down), bottom pile, stream
lathe('sandTop',[(0.0,H/2+0.12),(0.42,H/2+0.55),(0.5,H/2+0.62),(0,H/2+0.62)],sand)
lathe('sandBot',[(0,0.12),(0.6,0.12),(0.0,0.62)],sand)
cyl('stream',0.012,H/2-0.05,(0,0,(0.6+H/2+0.12)/2),sand,0.0)
# coin stack (premium) to the right, one red
for i in range(12):
    m=red if i==7 else silver
    cyl('coin%d'%i,0.42,0.07,(1.55+random.uniform(-.03,.03),-0.35+random.uniform(-.03,.03),0.04+i*0.074),m,0.012)
for i in range(4):
    cyl('coinB%d'%i,0.42,0.07,(-1.35+random.uniform(-.03,.03),0.55,0.04+i*0.074),silver,0.012)
# lights
def area(name,loc,size,energy,col=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA'); l.size=size; l.energy=energy; l.color=col
    o=bpy.data.objects.new(name,l); sc.collection.objects.link(o); o.location=loc
    d=Vector((0,0,1.0))-o.location; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); return o
area('key',(-3,-3,5),3,900)
area('rim',(3,4,3),2,700,(0.9,0.95,1))
area('fill',(4,-4,1.5),4,150)
# camera
cam=bpy.data.cameras.new('c'); cam.lens=50; cam.dof.use_dof=True; cam.dof.aperture_fstop=2.8
co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0.15,-9.6,2.6); tgt=Vector((0.1,0,1.15))
co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.dof.focus_distance=(tgt-co.location).length
sc.render.filepath=sys.argv[-2] if len(sys.argv)>2 and sys.argv[-2].endswith('.png') else '//hero.png'
t=time.time(); bpy.ops.render.render(write_still=True); print('render s',round(time.time()-t))
