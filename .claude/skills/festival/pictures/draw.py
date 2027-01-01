"""Models dry fruit, lets it fall into bowls and takes a picture. See README.md.

python draw.py <scene>[-tall] <size> <samples> <out.png>
"""
import bpy, sys, math, random
import numpy as np
from mathutils import noise, Vector, Matrix, Euler, Quaternion
what, size, samples, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
random.seed(7); rnd = random.random
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
def rgb(h): # sRGB hex to linear
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def ridged(p, f, oct=4): return noise.ridged_multi_fractal(Vector(p)*f, 1.0, 2.1, oct, 1.0, 2.0)
def fbm(p, f, oct=3): return noise.fractal(Vector(p)*f, 1.0, 2.0, oct)

# ---------- shapes: a point on the unit ball becomes a point on the fruit ----------
def almond(x,y,z,s):
    r=math.hypot(y,z); a=math.atan2(z,y)
    w=(1-.30*x)*(r**(.35*max(x,0)))
    g=1+.020*noise.noise(Vector((math.cos(a)*5+s,math.sin(a)*5,x*.7)))+.018*math.sin(a*22+3*noise.noise(Vector((x*1.5,s,a))))*r
    return (x*1.12, y*.62*w*g, z*.36*w*g)
def cashew(x,y,z,s):
    t=x*1.72; R=.66; q=.31+.075*x-.03*math.exp(-(x/.30)**2); q*=1+.05*fbm((x+s,y,z),2.0)
    sn,cs=math.sin(t),math.cos(t); u=y*q
    return (R*sn-u*sn, R*(1-cs)+u*cs-.33, z*q*.88)
def walnut(x,y,z,s):
    seam=math.exp(-(y/.055)**2)
    d=1+.045*(ridged((x+s,y*1.3,z),1.7)-1.1)+.02*fbm((x,y+s,z),5)+.055*seam
    return (x*1.10*d*(1+.06*max(x,0)**3), y*.98*d, z*1.0*d)
def kernel(x,y,z,s):
    # half a walnut kernel: two lobes with rounded folds like a brain, hollow below
    wx=noise.noise(Vector((x*1.5+s,y*1.5,z*1.5))); wy=noise.noise(Vector((x*1.5,y*1.5+s,z*1.5+4)))
    fold=math.sin(7.5*(x+.55*wx)+2.2*math.sin(3.2*(y+.5*wy)))*.5+math.sin(6.5*(abs(y)+.5*wy)+3*wx)*.5
    cleft=math.exp(-(y/.12)**2); notch=math.exp(-((x-.95)/.25)**2)
    d=1+.105*fold+.03*fbm((x+s,y,z),4.5)-.26*cleft*(.35+max(z,0))-.18*notch
    zz=z*.72*(1-.25*cleft) if z>0 else z*(.30-.35*math.exp(-((x*x+y*y)/.35)))
    return (x*1.08*d, y*.94*d, zz*d)
def date(x,y,z,s):
    a=math.atan2(z,y); r=math.hypot(y,z)
    w=ridged((x*.55+s,math.cos(a)*1.05,math.sin(a)*1.05),1.45,3)-1.15
    d=1+.085*w+.015*fbm((x,y,z+s),6)
    return (x*1.18, y*.56*d*(1-.10*x), z*.50*d*(1-.10*x))
def cherry(x,y,z,s):
    w=ridged((x+s,y,z),1.25,4)-1.15
    d=1+.17*w+.02*fbm((x,y,z+s),7); return (x*d*1.02,y*d*.94,z*d*.74)
def apricot(x,y,z,s):
    r=math.hypot(x,y); w=ridged((x+s,y,z*.6),1.25,4)-1.1; fine=ridged((x,y+s,z),3.1,3)-1.1
    d=1+.085*w+.030*fine; dim=math.exp(-((x*x+(y*1.8)**2)/.22))*(1 if z>0 else .45)
    return (x*d*(1+.10*fbm((s,x,y),1.1)), y*.86*d, (z*(.38-.24*dim)+.13*z*math.exp(-((r-.75)/.2)**2))*d+.12*x*x-.07*y*y)
def ball(sub, fn, seed, scale):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o=bpy.context.object; me=o.data
    if fn is almond or fn is date or fn is cashew: pass
    co=[fn(*v.co, seed) for v in me.vertices]
    for v,c in zip(me.vertices,co): v.co=Vector(c)*scale
    me.shade_smooth(); me.update(); bpy.data.objects.remove(o); return me

# ---------- materials ----------
def material(name, dark, light, rough=.5, sss=0, sss_color=None, coat=0, bump=.15, bump_scale=14, stretch=(1,1,1), patches=2.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n["Principled BSDF"]
    tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=stretch; l.new(tc.outputs["Object"],mp.inputs[0])
    info=n.new("ShaderNodeObjectInfo"); no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=patches; no.inputs["Detail"].default_value=6; l.new(mp.outputs[0],no.inputs["Vector"])
    mix=n.new("ShaderNodeMath"); mix.operation="MULTIPLY_ADD"; mix.inputs[1].default_value=.45; l.new(info.outputs["Random"],mix.inputs[0]);
    sc=n.new("ShaderNodeMath"); sc.operation="MULTIPLY"; sc.inputs[1].default_value=.75; l.new(no.outputs[0],sc.inputs[0]); l.new(sc.outputs[0],mix.inputs[2])
    ramp=n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position=.22; ramp.color_ramp.elements[1].position=.82; ramp.color_ramp.elements[0].color=rgb(dark); ramp.color_ramp.elements[1].color=rgb(light)
    l.new(mix.outputs[0],ramp.inputs[0])
    if name in ("kernel","walnut","apricot","date"):
        geo=n.new("ShaderNodeNewGeometry"); pr=n.new("ShaderNodeValToRGB"); pr.color_ramp.elements[0].position=.44; pr.color_ramp.elements[1].position=.53; pr.color_ramp.elements[0].color=(.34,.24,.17,1); l.new(geo.outputs["Pointiness"],pr.inputs[0])
        mu=n.new("ShaderNodeMix"); mu.data_type="RGBA"; mu.blend_type="MULTIPLY"; mu.inputs["Factor"].default_value=.9; l.new(ramp.outputs[0],mu.inputs["A"]); l.new(pr.outputs[0],mu.inputs["B"]); l.new(mu.outputs["Result"],b.inputs["Base Color"])
    else: l.new(ramp.outputs[0],b.inputs["Base Color"])
    b.inputs["Roughness"].default_value=rough; b.inputs["Subsurface Weight"].default_value=sss; b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.18
    if sss: b.inputs["Subsurface Radius"].default_value=(1,.42,.18); b.inputs["Subsurface Scale"].default_value=.35
    n2=n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value=bump_scale; n2.inputs["Detail"].default_value=8; l.new(mp.outputs[0],n2.inputs["Vector"])
    bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=.12; l.new(n2.outputs[0],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"])
    return m
MATS=dict(
  almond=lambda:material("almond","#7A3F1D","#C98A52",.62,.06,bump=.55,bump_scale=9,stretch=(.55,3.2,3.2),patches=2.2),
  cashew=lambda:material("cashew","#D2A766","#F3DEB4",.48,.18,bump=.22,bump_scale=5,stretch=(.6,2,2),patches=1.6),
  walnut=lambda:material("walnut","#9C6B3E","#D9AE79",.68,.03,bump=.45,bump_scale=5),
  kernel=lambda:material("kernel","#9A5F2C","#E2B674",.46,.16,bump=.28,bump_scale=6,patches=3),
  date=lambda:material("date","#1E0A05","#5A2412",.28,.10,coat=.35,bump=.18,bump_scale=6,patches=1.6),
  cherry=lambda:material("cherry","#2A0207","#6E0D17",.30,.12,coat=.30,bump=.22,bump_scale=6,patches=1.5),
  apricot=lambda:material("apricot","#8E3D0A","#DD8526",.44,.22,coat=.08,bump=.38,bump_scale=6,patches=1.3),
)
# name: shape, half size in cm, how many fill the bowl, simple body for the drop
ITEMS=dict(almond=(almond,1.18,150),cashew=(cashew,1.42,118),walnut=(walnut,1.85,24),kernel=(kernel,1.28,104),date=(date,1.75,46),cherry=(cherry,.92,190),apricot=(apricot,1.85,62))

def lathe(profile, name, mat, steps=128, sub=True):
    me=bpy.data.meshes.new(name); n=len(profile); vs=[]; fs=[]
    for i in range(steps):
        a=2*math.pi*i/steps
        vs+=[(r*math.cos(a),r*math.sin(a),z) for r,z in profile]
    for i in range(steps):
        j=(i+1)%steps
        for k in range(n-1): fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(mat); o=bpy.data.objects.new(name,me); scene.collection.objects.link(o)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.shade_smooth()
    return o
def curve(points, k=10):
    # smooth line through points
    p=[points[0]]+list(points)+[points[-1]]; r=[]
    for i in range(1,len(p)-2):
        for s in range(k):
            t=s/k; r.append(tuple(.5*((2*p[i][d])+(-p[i-1][d]+p[i+1][d])*t+(2*p[i-1][d]-5*p[i][d]+4*p[i+1][d]-p[i+2][d])*t*t+(-p[i-1][d]+3*p[i][d]-3*p[i+1][d]+p[i+2][d])*t**3) for d in (0,1)))
    return r+[points[-1]]
def glaze(color="#2C4024"):
    m=bpy.data.materials.new("glaze"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n["Principled BSDF"]
    no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=2.2; no.inputs["Detail"].default_value=10; ramp=n.new("ShaderNodeValToRGB")
    c=rgb(color); ramp.color_ramp.elements[0].color=tuple(x*.62 for x in c[:3])+(1,); ramp.color_ramp.elements[1].color=tuple(min(1,x*1.5) for x in c[:3])+(1,); ramp.color_ramp.elements[0].position=.3; ramp.color_ramp.elements[1].position=.75
    l.new(no.outputs[0],ramp.inputs[0]); l.new(ramp.outputs[0],b.inputs["Base Color"]); b.inputs["Roughness"].default_value=.32; b.inputs["Coat Weight"].default_value=.4
    n2=n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value=1.4; bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=.10; l.new(n2.outputs[0],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"]); return m
def bowl(R=6.2, H=3.1, at=(0,0), mat=None):
    p=curve([(0,.15),(R*.42,.15),(R*.50,.05),(R*.56,.28),(R*.80,H*.42),(R*.97,H*.90),(R,H),(R*.965,H*1.02),(R*.93,H*.92),(R*.76,H*.60),(R*.48,H*.48),(0,H*.46)])
    o=lathe(p,"bowl",mat or glaze()); o.location=(at[0],at[1],0); return o

def body(o, kind, shape, mass=1):
    bpy.context.view_layer.objects.active=o
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); b=o.rigid_body; b.collision_shape=shape; b.friction=.65; b.restitution=.02; b.mass=mass; b.use_margin=True; b.collision_margin=.01
    if kind=="ACTIVE": b.linear_damping=.12; b.angular_damping=.3
def pour(groups, frames=110, loose=9, near=-11, bowls=((0,0,6.2),), left=-60, back=60):
    """groups: (item, count, centre x, centre y, spread, scale). Drops light bodies, then swaps in the detailed ones."""
    if not scene.rigidbody_world: bpy.ops.rigidbody.world_add()
    scene.rigidbody_world.substeps_per_frame=8; scene.rigidbody_world.solver_iterations=20; scene.gravity=(0,0,-98); scene.rigidbody_world.point_cache.frame_end=frames
    for o in list(scene.collection.objects):
        if o.name.startswith(("bowl","floor","tray")): body(o,"PASSIVE","MESH")
    fine={}; drops=[]
    for item,count,cx,cy,spread,k in groups:
        fn,hs,_=ITEMS[item]; hs*=k; key=(item,k)
        if key not in fine:
            m=MATS[item](); fine[key]=[]
            for v in range(5):
                me=ball(6 if item in("kernel","date","walnut","apricot") else 5,fn,v*7.3+1,hs); me.materials.append(m); fine[key].append((me,ball(2,fn,v*7.3+1,hs)))
        for i in range(count):
            me,lo=random.choice(fine[key]); o=bpy.data.objects.new("drop",lo); scene.collection.objects.link(o)
            a=rnd()*6.283; r=spread*math.sqrt(rnd()); per=max(1,int((spread/hs)**2*.9)); o.location=(cx+r*math.cos(a),cy+r*math.sin(a),4.2+hs*1.5*(i//per)+rnd()*hs); o.rotation_euler=(rnd()*6.28,rnd()*6.28,rnd()*6.28)
            body(o,"ACTIVE","CONVEX_HULL"); drops.append((o,me))
    for f in range(1,frames+1): scene.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); res=[(o,me,o.evaluated_get(dg).matrix_world.copy()) for o,me in drops]
    kept=0; out_of_bowl=[]
    for o,me,mw in res:
        bpy.data.objects.remove(o); p=mw.translation
        if p.z<-1 or p.length>60: continue
        if all(math.hypot(p.x-x,p.y-y)>r*1.02 for x,y,r in bowls):
            # a few pieces beside the bowl look natural, a ring of them does not
            if len(out_of_bowl)>=loose or p.y<near or p.x<left or p.y>back or any((p-q).length<3.2 for q in out_of_bowl): continue
            out_of_bowl.append(p.copy())
        n=bpy.data.objects.new("fruit",me); scene.collection.objects.link(n); n.matrix_world=mw; kept+=1
    print("kept",kept,"of",len(res))

def plain(color, rough=.8):
    m=bpy.data.materials.new("plain"); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=rgb(color); b.inputs["Roughness"].default_value=rough; return m
def stage(color="#F3E4CA"):
    # floor that curves up into the wall, no line between them
    p=[(-60,0)]+[(22+14*math.sin(a),14-14*math.cos(a)) for a in np.linspace(0,math.pi/2,24)]+[(36,70)]
    vs=[];fs=[]
    for x in (-90,90): vs+=[(x,y,z) for y,z in p]
    n=len(p); fs=[(i,i+1,n+i+1,n+i) for i in range(n-1)]
    me=bpy.data.meshes.new("floor"); me.from_pydata(vs,[],fs); me.shade_smooth(); m=plain(color,.85); me.materials.append(m); o=bpy.data.objects.new("floor",me); scene.collection.objects.link(o); return o
def area(loc, target, size, power, color):
    d=bpy.data.lights.new("l","AREA"); d.shape="DISK"; d.size=size; d.energy=power; d.color=rgb(color)[:3]; o=bpy.data.objects.new("l",d); scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
def light(k=1):
    area((-24,8,26),(0,0,1),16,9500*k,"#FFE9CF"); area((22,-14,18),(0,0,1),24,1500*k,"#FFF3E6"); area((6,26,20),(0,0,2),10,2600*k,"#FFD9AE")
    w=bpy.data.worlds.new("w"); scene.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]; bg.inputs[0].default_value=rgb("#F6E8D6"); bg.inputs[1].default_value=.32*k
def camera(loc, target, lens=85, f=5.6, focus=None, w=None, h=None):
    c=bpy.data.cameras.new("c"); c.lens=lens; c.dof.use_dof=True; c.dof.aperture_fstop=f*.022; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    o=bpy.data.objects.new("c",c); scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); scene.camera=o
    scene.render.resolution_x=w or size; scene.render.resolution_y=h or size
def shoot():
    pr=bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type="METAL"; pr.get_devices()
    for d in pr.devices: d.use=d.type=="METAL"
    scene.render.engine="CYCLES"; c=scene.cycles; c.device="GPU"; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser="OPENIMAGEDENOISE"; c.max_bounces=10; c.transmission_bounces=12; c.sample_clamp_indirect=4
    if scene.render.film_transparent: scene.view_settings.view_transform="Standard"; scene.view_settings.exposure=-.1   # ornaments: the plain colours
    else: scene.view_settings.view_transform="AgX"; scene.view_settings.look="AgX - Medium High Contrast"; scene.view_settings.exposure=.72
    scene.render.image_settings.file_format="PNG"; scene.render.filepath=out; bpy.ops.render.render(write_still=True)

import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"scenes.py")).read())
