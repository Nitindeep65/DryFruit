# Runs inside draw.py. One block per scene, chosen by its name.
def clear(color="#FFFFFF", rough=0, ior=1.45, tint=None):
    m=bpy.data.materials.new("clear"); m.use_nodes=True; n=m.node_tree.nodes; b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=rgb(color); b.inputs["Transmission Weight"].default_value=1; b.inputs["Roughness"].default_value=rough; b.inputs["IOR"].default_value=ior
    if tint:
        v=n.new("ShaderNodeVolumeAbsorption"); v.inputs["Color"].default_value=tint[0]; v.inputs["Density"].default_value=tint[1]; m.node_tree.links.new(v.outputs[0],n["Material Output"].inputs["Volume"])
    return m
def wood(dark="#5A3519", light="#9A6638", scale=1.0, stretch=(.35,3,3)):
    return material("wood",dark,light,.5,0,bump=.12,bump_scale=9,stretch=tuple(x*scale for x in stretch),patches=2.2)
def turned(profile, mat, at, tilt=(0,0,0), steps=96):
    o=lathe(curve(profile,8),"part",mat,steps); o.location=at; o.rotation_euler=tilt; return o
def jar(at, honey_level=.80, R=3.0, H=6.2, fill=((1,.80,.0,1),.85), glass="#FFFFFF"):
    g=clear(glass); t=.16
    outer=[(0,.0),(R*.86,.0),(R*.98,.25),(R,.9),(R,H*.78),(R*.96,H*.86),(R*.82,H*.93),(R*.82,H),(R*.76,H)]
    inner=[(R*.76,H*.94),(R*.88,H*.85),(R-t,H*.77),(R-t,1.0),(R*.86,.42),(0,.38)]
    o=lathe(outer[:1]+curve(outer[1:],6)+curve(inner,6),"jar",g,128); o.location=(*at,0)
    L=H*honey_level; r=R-t-.012
    h=[(0,.395),(R*.85,.435),(r,1.0),(r,L*.9),(r,L),(r-.12,L-.05),(0,L-.06)]
    k=lathe(h,"honey",clear("#FFE39A",0,1.49,fill),128); k.location=(*at,0); return o
def dipper(at, rot):
    p=[(0,0),(.34,.05)]
    z=.1
    for i in range(6): p+=[(.80-.05*abs(i-2.5),z+.10),(.80-.05*abs(i-2.5),z+.26),(.42,z+.33),(.42,z+.40)]; z+=.40
    p+=[(.30,z+.2),(.17,z+.7),(.15,z+4.8),(.21,z+5.6),(.12,z+6.0),(0,z+6.05)]
    o=lathe(p,"dipper",wood("#8A5A30","#C99A62",1.4,(3,3,.4)),64); o.location=at; o.rotation_euler=rot; return o
def box(size, at, mat, bevel=.06, name="tray"):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at); o=bpy.context.object; o.name=name; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new("b","BEVEL"); m.width=bevel; m.segments=3; o.data.materials.append(mat); o.data.shade_smooth(); o.modifiers.new("w","WEIGHTED_NORMAL"); return o
def cloth(at, w, d, color, seed=1):
    # linen under the bowl, with soft folds
    n=140; vs=[];fs=[]
    for i in range(n):
        for j in range(n):
            x=(i/(n-1)-.5)*w; y=(j/(n-1)-.5)*d; f=fbm((x*.09+seed,y*.05,0),1.6)*.55+.10*fbm((x,y,seed),.6); e=1-.0*x
            vs.append((x+.5*fbm((y*.2,seed,0),.7),y+.5*fbm((x*.2,seed,2),.7),max(.04,.32+f)))
    for i in range(n-1):
        for j in range(n-1): a=i*n+j; fs.append((a,a+n,a+n+1,a+1))
    me=bpy.data.meshes.new("cloth"); me.from_pydata(vs,[],fs); me.shade_smooth(); m=material("linen",color,color,.95,0,bump=.5,bump_scale=60); me.materials.append(m)
    o=bpy.data.objects.new("cloth",me); scene.collection.objects.link(o); o.location=(*at,0); o.rotation_euler[2]=.18; return o

# Festival scenes. Used by fest.py, which shares all shapes and materials with shop.py.
def emissive(color, power):
    m=bpy.data.materials.new("glow"); m.use_nodes=True; n=m.node_tree.nodes; b=n["Principled BSDF"]; b.inputs["Emission Color"].default_value=rgb(color); b.inputs["Emission Strength"].default_value=power; b.inputs["Base Color"].default_value=rgb(color); return m
def bulb(loc, color, watts, r=.25):
    d=bpy.data.lights.new("p","POINT"); d.energy=watts; d.color=rgb(color)[:3]; d.shadow_soft_size=r; o=bpy.data.objects.new("p",d); scene.collection.objects.link(o); o.location=loc; return o
def ground(color, w, d, amp, freq, rough=.9, sss=0, name="ground", bump=.3, hollow=(), n=260, z0=0, back=0):
    vs=[];fs=[]
    for i in range(n):
        for j in range(n):
            x=(i/(n-1)-.5)*w; y=(j/(n-1)-.5)*d
            z=z0+amp*(fbm((x*.05+3,y*.06,1),1.4)*.8+.22*fbm((x*.2,y*.2,5),freq))
            if back and y>back: z+=((y-back)*.16)**1.7
            for hx,hy,r in hollow:
                q=math.hypot(x-hx,y-hy)
                if q<r*1.5: k=max(0,min(1,(r*1.5-q)/(r*.5))); z=z*(1-k)+(z0+.0)*k
            vs.append((x,y,z))
    for i in range(n-1):
        for j in range(n-1): a=i*n+j; fs.append((a,a+n,a+n+1,a+1))
    # the nuts fall on this flat sheet; the bumpy one is only for the eye
    fl=bpy.data.meshes.new("floor"); fl.from_pydata([(-80,-80,z0),(80,-80,z0),(80,80,z0),(-80,80,z0)],[],[(0,1,2,3)]); fo=bpy.data.objects.new("floor",fl); scene.collection.objects.link(fo); fo.hide_render=True
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.shade_smooth()
    m=material(name,color,color,rough,sss,bump=bump,bump_scale=26); me.materials.append(m); o=bpy.data.objects.new(name,me); scene.collection.objects.link(o); return o
def lights(key, fill, back, world, k=(9000,1400,2600), wk=.3):
    area((-24,8,26),(0,0,1),14,k[0],key); area((22,-14,18),(0,0,1),24,k[1],fill); area((6,26,20),(0,0,2),10,k[2],back)
    w=bpy.data.worlds.new("w"); scene.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]; bg.inputs[0].default_value=rgb(world); bg.inputs[1].default_value=wk
def put(me, mat, at, rot=(0,0,0), s=1, name="thing"):
    if not me.materials: me.materials.append(mat)
    o=bpy.data.objects.new(name,me); scene.collection.objects.link(o); o.location=at; o.rotation_euler=rot; o.scale=(s,)*3; return o
def candle_lantern(at, h=9.5, r=2.9, frame="#2A1C10", glow="#FFB45A", watts=900, tilt=0):
    # turned base and roof, four posts, warm candle inside
    w=wood(frame,"#5A3A1E",.6,(2,2,.5)); x,y=at
    lathe(curve([(0,0),(r*1.25,0),(r*1.32,.25),(r*1.15,.7),(r*1.05,.95),(0,.96)],6),"tray",w,8).location=(x,y,.3)
    roof=lathe(curve([(r*1.3,h*.72),(r*1.34,h*.76),(r*.95,h*.86),(r*.42,h*.95),(r*.22,h*1.0),(r*.16,h*1.05),(0,h*1.06)],6),"part",w,8); roof.location=(x,y,.3)
    for i in range(8):
        a=math.pi*2*(i+.5)/8*1.0
        p=turned([(0,0),(.15,0),(.15,h*.62),(0,h*.62)],w,(x+r*1.02*math.cos(a),y+r*1.02*math.sin(a),1.2),steps=12)
    bpy.ops.mesh.primitive_torus_add(major_radius=.75,minor_radius=.09,location=(x,y,h*1.06+.3+.7),rotation=(math.pi/2,0,.4)); bpy.context.object.data.materials.append(w)
    c=turned(curve([(0,0),(.95,0),(1.0,.1),(1.0,h*.26),(.9,h*.275),(.2,h*.265),(0,h*.265)],4),plain("#F6E7CB",.5),(x,y,1.25))
    flame((x,y,1.25+h*.265+.15),1.0,watts,glow)
def flame(at,s=1,watts=400,glow="#FFB45A"):
    f=lathe(curve([(0,0),(.20,.12),(.27,.42),(.17,.95),(.05,1.45),(0,1.6)],6),"part",emissive("#FFC36B",22),24); f.location=at; f.scale=(s,s,s)
    bulb((at[0],at[1],at[2]+.7*s),glow,watts,.3)
def pine(at, length=9, rot=0, lift=.5, seed=1, snow=0):
    # one sprig: a stem with many needles, as one mesh
    R=random.Random(seed); vs=[];fs=[]
    def needle(p,d,l,w):
        d=Vector(d).normalized(); s=d.cross(Vector((0,0,1))); s=s.normalized() if s.length>.01 else Vector((1,0,0)); u=s.cross(d)
        b=len(vs); q=Vector(p); vs.extend([q+s*w,q+u*w,q-s*w,q-u*w,q+d*l]); fs.extend([(b,b+1,b+4),(b+1,b+2,b+4),(b+2,b+3,b+4),(b+3,b,b+4)])
    def twig(o,d,l,dens):
        d=Vector(d).normalized(); steps=int(l*dens)
        for i in range(steps):
            t=i/steps; p=Vector(o)+d*(l*t)+Vector((0,0,-.10*l*t*t))
            for k in range(3):
                a=R.random()*6.283; side=Vector((math.cos(a),math.sin(a),.35*math.sin(a*2)+.15)); needle(p,side*.85+d*.95,.95*(1-.35*t)*(.85+.3*R.random()),.035)
        e=Vector(o)+d*l+Vector((0,0,-.10*l)); needle(o,e-Vector(o),(e-Vector(o)).length,.10)
    twig((0,0,0),(1,0,.05),length,13)
    for i in range(1,7):
        t=i/7.5; s=1 if i%2 else -1; twig((length*t,0,-.10*length*t*t),(math.cos(.75),s*math.sin(.75),.08),length*.42*(1-t*.55),13)
    me=bpy.data.meshes.new("pine"); me.from_pydata([tuple(v) for v in vs],[],fs); m=material("pine","#16301E","#3E6B45",.55,0,bump=.0,patches=.6); me.materials.append(m)
    o=bpy.data.objects.new("pine",me); scene.collection.objects.link(o); o.location=(*at,lift); o.rotation_euler=(0,-.04,rot); return o
def cone(at, s=1, rot=(1.35,0,.5)):
    # pine cone: scales set on a spiral
    m=material("cone","#3A2112","#8A5A34",.7,0,bump=.3,bump_scale=8); vs=[];fs=[]
    N=110
    for i in range(N):
        t=i/N; a=i*2.39996; z=t*4.2; r=1.45*math.sin(math.pi*min(1,.18+t*.80))**.8*(1-.25*t); L=.95*(1-.45*t); tilt=.95-.75*t
        dx,dy=math.cos(a),math.sin(a); sx,sy=-dy,dx; b=len(vs)
        for (u,v,h) in ((-.30,0,0),(.30,0,0),(.46,.75,.03),(0,1.06,.16),(-.46,.75,.03)):
            rr=r*.35+v*L*math.sin(tilt+.35)*1.0; zz=z+v*L*math.cos(tilt+.35)*.75+h; vs.append((dx*rr+sx*u*L,dy*rr+sy*u*L,zz))
        fs.append((b,b+1,b+2,b+3,b+4))
    me=bpy.data.meshes.new("cone"); me.from_pydata(vs,[],fs); me.materials.append(m); o=bpy.data.objects.new("cone",me); scene.collection.objects.link(o); o.location=(*at,1.15*s+.2); o.rotation_euler=rot; o.scale=(s,)*3
    sd=o.modifiers.new("t","SOLIDIFY"); sd.thickness=.10; return o
def diya(at, s=1, watts=260, rot=0):
    clay=material("clay","#8A3F1E","#C4683A",.8,0,bump=.3,bump_scale=9)
    p=curve([(0,.12),(1.2,.12),(1.45,.0),(1.6,.2),(2.3,1.0),(2.55,1.45),(2.42,1.5),(2.1,1.05),(1.3,.55),(0,.5)],6)
    o=lathe(p,"bowl",clay,64)
    for v in o.data.vertices:
        a=math.atan2(v.co.y,v.co.x); k=math.exp(-(a/.42)**2); r=math.hypot(v.co.x,v.co.y)
        if r>1.4: v.co.x+=k*.95*(r-1.4); v.co.z+=k*.10
    o.location=(*at,.05); o.scale=(s,)*3; o.rotation_euler[2]=rot
    oil=lathe([(0,.95*s),(2.0*s,.95*s)],"part",clear("#FFD98A",0,1.47,((1,.7,.1,1),.6)),48); oil.location=(*at,.05)
    fx=at[0]+2.45*s*math.cos(rot); fy=at[1]+2.45*s*math.sin(rot); flame((fx,fy,1.35*s),.95*s,watts)
def marigold(at, s=1, color=("#D9680A","#FFB01E"), seed=1, tilt=(0,0,0)):
    R=random.Random(seed); vs=[];fs=[]
    for ring in range(11):
        t=ring/10; n=int(26-17*t);
        for i in range(n):
            a=6.283*i/n+ring*.4+R.random()*.18; el=.12+1.38*t; L=1.45-.62*t+R.random()*.14; w=.36-.10*t
            c=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el))); sd=Vector((-math.sin(a),math.cos(a),0)); up=c.cross(sd)*-1; o0=Vector((0,0,.28+.25*t)); b=len(vs); q=R.random()*.10
            for (u,v,h) in ((-.3,.15,0),(.3,.15,0),(.55,.7,.05),(.5,.98,.10+q),(.18,1.04,-.02),(-.18,1.0,.10),(-.5,.98,.04+q),(-.55,.7,.05)): vs.append(tuple(o0+c*(L*v)+sd*(u*w*1.6)+up*h))
            fs.append(tuple(range(b,b+8)))
    me=bpy.data.meshes.new("marigold"); me.from_pydata(vs,[],fs); m=material("petal",color[0],color[1],.6,.12,bump=.1,patches=1.0); me.materials.append(m); o=bpy.data.objects.new("marigold",me); scene.collection.objects.link(o); o.location=at; o.scale=(s,)*3; o.rotation_euler=tilt; return o
def blossom(at, s=1, seed=1, tilt=(0,0,0)):
    R=random.Random(seed); vs=[];fs=[]
    for i in range(5):
        a=6.283*i/5+R.random()*.1; ca,sa=math.cos(a),math.sin(a); b=len(vs); K=9; J=7
        for j in range(J):
            v=j/(J-1); w=.62*math.sin(math.pi*min(1,.10+v*.80))**.7
            if j==J-1: w*=.55
            for k in range(K):
                u=(k/(K-1)-.5)*2; r=.12+v*1.15-(.10*(1-abs(u))**2 if j==J-1 else 0); z=.10+.42*v*v+.16*u*u*v+.03*math.sin(u*5+i); x=u*w; vs.append((ca*r-sa*x,sa*r+ca*x,z))
        for j in range(J-1):
            for k in range(K-1): q=b+j*K+k; fs.append((q,q+1,q+K+1,q+K))
    me=bpy.data.meshes.new("blossom"); me.from_pydata(vs,[],fs); me.shade_smooth(); m=material("blossom","#F4B9C4","#FFF6F4",.6,.25,bump=.05,patches=.9); me.materials.append(m); o=bpy.data.objects.new("blossom",me); scene.collection.objects.link(o); o.location=at; o.scale=(s,)*3; o.rotation_euler=tilt
    g=plain("#E7B23C",.7)
    for i in range(14):
        a=R.random()*6.283; r=.10+.20*R.random(); p=(at[0]+s*r*math.cos(a),at[1]+s*r*math.sin(a),at[2]+s*(.42+.12*R.random())); bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=.055*s,location=p); bpy.context.object.data.materials.append(g)
    return o
def powder(at, R=3.4, color="#D81E6A", seed=1, flat=1.0, rag=.03):
    A=110; K=34; vs=[(0,0,0)]; fs=[]; H=R*.60*flat
    def hz(x,y,q): return max(0,H*(1-q)**.85*(1+.12*fbm((x*1.1+seed,y*1.1,0),1.1))+.05*fbm((x*2.4,y*2.4,seed),3)*min(1,(1-q)*6))
    vs=[(0,0,hz(0,0,0))]
    for k in range(1,K+1):
        q=k/K
        for i in range(A):
            a=6.2832*i/A; r=R*q*(1+rag*4*fbm((math.cos(a)*1.4+seed,math.sin(a)*1.4,2),1.5)*q); x,y=r*math.cos(a),r*math.sin(a); vs.append((x,y,hz(x,y,q)))
    for i in range(A): fs.append((0,1+i,1+(i+1)%A))
    for k in range(K-1):
        for i in range(A): a=1+k*A+i; b=1+k*A+(i+1)%A; fs.append((a,a+A,b+A,b))
    me=bpy.data.meshes.new("powder"); me.from_pydata(vs,[],fs); me.shade_smooth(); m=material("powder",color,color,1,0,bump=.9,bump_scale=40); me.materials.append(m); o=bpy.data.objects.new("powder",me); scene.collection.objects.link(o); o.location=at; return o
def dust(at, R, color, n=260, seed=1):
    # single grains around a spill
    q=random.Random(seed); vs=[];fs=[]
    for i in range(n):
        a=q.random()*6.283; r=R*(.2+1.5*q.random()**1.7); s=.03+.09*q.random()**2; x,y=r*math.cos(a)*1.35,r*math.sin(a); b=len(vs)
        vs+=[(x+s,y,s*.4),(x-s,y,s*.4),(x,y+s,s*.4),(x,y-s,s*.4),(x,y,s*1.3),(x,y,0)]; fs+=[(b,b+2,b+4),(b+2,b+1,b+4),(b+1,b+3,b+4),(b+3,b,b+4)]
    me=bpy.data.meshes.new("dust"); me.from_pydata(vs,[],fs); me.materials.append(plain(color,1)); o=bpy.data.objects.new("dust",me); scene.collection.objects.link(o); o.location=at
def spots_out(named):
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); r=[]
    for it,x,y,s in named:
        p=wv(scene,scene.camera,Vector((x,y,2.6*s))); r.append((it,round(p.x*100,1),round((1-p.y)*100,1)))
    print("SPOTS",what,r)
def metal(color, rough=.25):
    m=bpy.data.materials.new("metal"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=rgb(color); b.inputs["Metallic"].default_value=1; b.inputs["Roughness"].default_value=rough
    no=n.new("ShaderNodeTexVoronoi"); no.inputs["Scale"].default_value=1.6; bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=.10; l.new(no.outputs[0],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"]); return m
def tube(points, radii, mat):
    c=bpy.data.curves.new("tube","CURVE"); c.dimensions="3D"; c.bevel_depth=1; c.bevel_resolution=8; c.resolution_u=10; s=c.splines.new("NURBS"); s.points.add(len(points)-1)
    for p,co,r in zip(s.points,points,radii): p.co=(*co,1); p.radius=r
    s.use_endpoint_u=True; s.order_u=4 if len(points)>3 else 3; c.use_fill_caps=True; c.materials.append(mat); o=bpy.data.objects.new("tube",c); scene.collection.objects.link(o); return o
def glass_cup(at, R=3.4, H=5.2, level=.75, tea=((1,.62,.10,1),.6)):
    g=clear("#FFFFFF"); t=.13; z0=.62
    lathe(curve([(0,.12),(3.0,.12),(3.4,.05),(4.4,.35),(5.5,.75),(5.6,.62),(4.6,.12),(3.2,0),(0,0)],6),"tray",glaze("#E8DDC8"),96).location=(*at,0)
    pr=lambda r,z:(r,z)
    outer=[(0,0),(R*.62,0),(R*.72,.18),(R*.80,H*.28),(R*.90,H*.62),(R,H)]; inner=[(R-t,H),(R*.90-t,H*.62),(R*.80-t,H*.28),(R*.66,.42),(0,.36)]
    lathe(outer[:1]+curve(outer[1:],8)+curve(inner,8),"jar",g,128).location=(*at,z0)
    L=H*level; r=lambda z:(R*(.80+.10*(z/H-.28)/.34) if z<H*.62 else R*(.90+.10*(z/H-.62)/.38))-t-.012
    prof=[(0,.375),(R*.655,.435),(r(H*.28),H*.28),(r(H*.5),H*.5),(r(L),L),(r(L)-.1,L-.04),(0,L-.05)]
    lathe(prof,"honey",clear("#FFD98A",0,1.34,tea),128).location=(*at,z0)
def boards(dark, light, w=7.6):
    fl=bpy.data.meshes.new("floor"); fl.from_pydata([(-80,-80,0),(80,-80,0),(80,80,0),(-80,80,0)],[],[(0,1,2,3)]); fo=bpy.data.objects.new("floor",fl); scene.collection.objects.link(fo); fo.hide_render=True
    m=material("board",dark,light,.46,0,bump=.22,bump_scale=5,stretch=(.07,1.9,1.9),patches=1.1); q=random.Random(2)
    for i in range(-6,7): box((150,w-.07,1.2),(q.random()*50-25,i*w+1.6,-.6),m,.07,"plank")
WIDE=what.split("-")[0]; TALL=what.endswith("-tall")
def view(loc=(1,-46,40), target=(1.2,1.0,1), lens=50, shift=-.205, tall=((0,-40,46),(.6,.6,1),66)):
    if TALL: camera(*tall[:2],lens=tall[2],f=4,w=size,h=size)
    else:
        camera(loc,target,lens=lens,f=4,w=size,h=int(size*.5)); scene.camera.data.shift_x=shift
SPOTS=[("kernel",0,0,1.0),("almond",12.6,3.6,.86),("cherry",-11.6,5.2,.74),("cashew",7.2,-8.0,.62),("date",-7.4,-7.4,.66),("apricot",2.2,12.2,.80)]
def table(spots, colors, z=.55, loose=8, near=-14, k=1.0):
    for (it,x,y,s) in spots: bowl(6.2*s,3.1*s,(x,y),glaze(colors.get(it,"#2C4024"))).location[2]=z
    pour([(it,int(ITEMS[it][2]*k*s**2.2),x,y,3.2*s,1) for it,x,y,s in spots],loose=loose,near=near,bowls=tuple((x,y,6.2*s) for it,x,y,s in spots),frames=120)

for part in ("props.py","festive.py","ornaments.py"): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),part)).read())
if WIDE in FESTIVE: FESTIVE[WIDE]()
elif WIDE=="winter":
    # fresh snow at dusk, warm lantern light
    lights("#D3E0F5","#B4C8EA","#FFC98A","#9DB2D8",k=(8600,1700,2600),wk=.52)
    ground("#F4F7FC",150,110,2.0,1.5,.6,.25,bump=1.0,hollow=[(x,y,6.2*s) for _,x,y,s in SPOTS]+[(-14.4,-1.9,3.4)] ,back=26,n=420)
    q=random.Random(4)
    for i in range(70):
        x,y=q.random()*56-28,q.random()*40-16
        if all(math.hypot(x-sx,y-sy)>7.4*s for _,sx,sy,s in SPOTS) and math.hypot(x+14.4,y+1.9)>4: s=.15+.5*q.random()**3; put(ball(3,lambda x,y,z,k:(x*(1+.2*fbm((x+k,y,z),1.6)),y*(1+.2*fbm((x,y+k,z),1.6)),z*.7),i,s),bpy.data.materials["ground"],(x,y,.25+s*.2))
    candle_lantern((-14.4,-1.9),h=6.6,r=2.0,watts=1500)
    table(SPOTS,dict(almond="#7E3B20",cherry="#E8DDC8",date="#E8DDC8"),z=.15,loose=6)
    for (x,y,L,r,sd) in ((11.0,13.6,11,.5,3),(12.6,12.6,9,.15,4),(17.5,-3.5,10,-.35,5),(-15.6,10.4,9,2.6,8),(-15.0,11.0,8,2.0,9),(-17.6,-11.2,7,.4,10),(16,-9.8,8,-.2,12)): pine((x,y),L,rot=r,lift=1.0,seed=sd)
    cone((14.8,-8.2),.95); cone((-1.4,-11.4),.8,(1.4,.2,2.2)); cone((-17.4,2.8),.9,(1.3,.1,1.1)); cone((-15.4,11.4),.8,(1.35,.3,-.6))
    view(); spots_out(SPOTS)
elif WIDE=="moon":
    # Ramadan and Eid: lantern light on a green cloth
    lights("#FFE3BC","#8FB09C","#FFC27A","#33503F",k=(9500,1300,4200),wk=.55)
    ground("#3C6650",150,110,.6,.7,.95,0,bump=.8,back=26,n=360)
    sp=[("date",0,0,1.0),("almond",12.4,4.4,.80),("apricot",-10.6,6.0,.76),("cashew",8.0,-8.0,.62),("cherry",-6.6,-7.8,.60)]
    candle_lantern((3.6,11.6),h=8.2,r=2.4,frame="#8A6026",watts=1900,glow="#FFAE4E"); candle_lantern((-15.0,-2.6),h=7.0,r=2.1,frame="#8A6026",watts=1500,glow="#FFAE4E")
    table(sp,dict(date="#E8DDC8",almond="#A8702E",apricot="#E8DDC8",cashew="#7E3B20",cherry="#D8B36A"),z=.12,loose=6,k=1.05)
    view(); spots_out(sp)
elif WIDE=="handful":
    # six heaps of about 30 g on walnut boards, from above, with morning light from the left
    area((-30,16,26),(0,0,0),9,15000,"#FFEBD2"); area((24,-10,40),(0,0,0),30,3600,"#F4F1EC")
    w0=bpy.data.worlds.new("w"); scene.world=w0; w0.use_nodes=True; bg=w0.node_tree.nodes["Background"]; bg.inputs[0].default_value=rgb("#EFE6DA"); bg.inputs[1].default_value=.30
    boards("#2C180C","#6B4226")
    xs,ys=((-8.6,8.6),(16.8,1.0,-14.8)) if TALL else ((-19,0,19),(9.4,-7.6))
    order=["almond","kernel","cashew","apricot","date","cherry"]; count=dict(almond=26,kernel=13,cashew=16,apricot=4,date=3,cherry=22)
    sp=[(it,xs[i%len(xs)],ys[i//len(xs)],1.0) for i,it in enumerate(order)]
    rings=[]
    for it,x,y,s in sp: r=lathe([(4.7,0),(4.7,14),(4.9,14),(4.9,0)],"bowl",plain("#FFFFFF"),48); r.location=(x,y,0); rings.append(r)
    pour([(it,count[it],x,y,1.5,1) for it,x,y,s in sp],loose=0,bowls=tuple((x,y,5.4) for it,x,y,s in sp),frames=130)
    for r in rings: bpy.data.objects.remove(r)
    if TALL: camera((0,-7,64),(0,0,0),lens=48.5,f=6,w=int(size*.75),h=size)
    else: camera((0,-7,64),(0,0,0),lens=42,f=6,w=size,h=int(size*.5625))
    spots_out(sp)
elif WIDE=="guests":
    # a round walnut tray with five bowls
    lights("#FFE9CF","#FFF3E6","#FFD9AE","#F6E8D6",k=(9500,1700,2600),wk=.34); stage("#6E4A35")
    t=lathe(curve([(0,.55),(12.6,.55),(13.2,.75),(13.7,1.5),(14.1,1.6),(14.2,1.2),(13.5,.1),(0,.05)],6),"tray",wood("#33190B","#74441F",.5,(.25,2.4,2.4)),160)
    sp=[("kernel",0,-1.6,.76),("almond",-7.7,4.1,.62),("cherry",7.7,4.1,.60),("date",7.3,-7.6,.62),("cashew",-7.3,-7.6,.62)]
    for it,x,y,s in sp: bowl(6.2*s,3.1*s,(x,y),glaze(dict(cashew="#2C4024",almond="#2C4024",cherry="#E8DDC8",date="#E8DDC8",kernel="#E8DDC8")[it])).location[2]=.55
    pour([(it,int(ITEMS[it][2]*s**2.2),x,y,3.2*s,1) for it,x,y,s in sp],loose=3,near=-9,bowls=tuple((x,y,6.2*s) for it,x,y,s in sp),frames=120)
    camera((0,-41,43),(0,-.9,.6),lens=66,f=6)
elif WIDE=="kahwa":
    # a glass of kahwa with slivered almonds, a copper samovar behind it
    lights("#FFE3BC","#FFF1E0","#FFC98C","#EFD9BE",k=(9000,1500,3600),wk=.32); stage("#C99B6B")
    cu=metal("#B5623A",.24)
    s0=turned([(0,0),(3.3,0),(3.5,.45),(2.5,1.2),(1.9,2.3),(2.7,3.4),(4.4,5.2),(5.1,7.4),(4.8,9.6),(3.5,11.6),(2.3,12.9),(2.0,14.2),(2.5,14.7),(2.4,15.2),(1.3,15.8),(.9,16.4),(.4,17.0),(.55,17.6),(0,18.1)],cu,(-7.2,11.0,0),steps=128)
    for z,r in ((5.3,4.55),(9.5,4.95),(12.9,2.42)): bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.14,location=(-7.2,11,z),major_segments=128); bpy.context.object.data.materials.append(cu); bpy.context.object.data.shade_smooth()
    tube([(-3.0,9.6,6.4),(-.6,8.9,6.9),(.9,8.4,8.8),(1.6,8.2,11.2),(2.7,7.9,12.2)],[.95,.72,.52,.42,.36],cu)
    tube([(-9.2,11.6,12.8),(-12.2,12.4,13.4),(-14.0,12.9,10.6),(-13.4,12.7,7.4),(-11.8,12.3,6.2)],[.34,.40,.42,.40,.34],cu)
    glass_cup((1.6,-2.2),R=3.5,H=5.4,level=.76,tea=((1,.91,.20,1),.62)); q=random.Random(5)
    sl=material("sliver","#E8CFA0","#FFF3DC",.55,.2,bump=.1)
    for i in range(16):
        a=q.random()*6.283; r=2.5*math.sqrt(q.random()); put(ball(3,lambda x,y,z,k:(x*1.0,y*.30,z*.12),i,.72),sl,(1.6+r*math.cos(a),-2.2+r*math.sin(a),.62+5.4*.76+.05),(q.random()*.3-.15,q.random()*.3-.15,q.random()*6.28))
    red=plain("#8E1A0C",.6)
    for i in range(12):
        a=q.random()*6.283; r=2.3*math.sqrt(q.random()); x,y=1.6+r*math.cos(a),-2.2+r*math.sin(a); b=q.random()*6.283; z=.62+5.4*.76+.10; tube([(x,y,z),(x+.35*math.cos(b),y+.35*math.sin(b),z+.03),(x+.75*math.cos(b+.5),y+.75*math.sin(b+.5),z)],[.035,.03,.05],red)
    bowl(4.0,2.1,(10.4,4.4),glaze("#2C4024")); pour([("almond",52,10.4,4.4,1.9,1)],loose=4,near=-9,bowls=((10.4,4.4,4.0),),frames=110)
    cin=material("cinnamon","#5A2A12","#A8602E",.8,0,bump=.6,bump_scale=12,stretch=(.3,3,3))
    for x,y,r,l in ((-6.6,-5.4,.42,7.4),(-6.0,-6.7,.30,6.6)): o=turned([(.0,0),(.62,0),(.66,.2),(.64,l),(.40,l),(.40,.1)],cin,(x-2.6,y-1.2,.66),(0,math.pi/2,r),steps=32)
    pod=material("pod","#6F7F35","#B4BE74",.7,.05,bump=.5,bump_scale=10,stretch=(.3,3,3))
    for x,y,r in ((-2.7,-8.6,.3),(-4.9,-9.4,1.6),(-1.0,-7.6,2.4),(-.8,-9.8,.9)): put(ball(4,lambda x,y,z,k:(x*1.0*(1),y*.46*(1-.25*x*x),z*.44*(1-.25*x*x)),1,.95),pod,(x,y,.4),(0,0,r))
    camera((0,-38,24),(.4,1.2,4.6),lens=66,f=3.4,focus=(1.6,-2.2,4.4))
elif WIDE=="breakfast":
    # curd with walnuts, apricots, cherries and honey, on linen
    lights("#FFF3E2","#F2F4F6","#FFE6C6","#F3EDE4",k=(9800,1900,2600),wk=.44); stage("#C9B79C"); cloth((1,-1),30,26,"#EFE7D9",3)
    bowl(7.2,3.8,(0,-1),glaze("#7C95A0")).location[2]=.55
    vs=[(0,-1,0)];fs=[];A=96;K=26
    for k in range(1,K+1):
        for i in range(A):
            a=6.2832*i/A; r=6.35*k/K; x,y=r*math.cos(a),r*math.sin(a); vs.append((x,y-1,.22*fbm((x*.35,y*.35,3),1.2)+.10*math.sin(r*2.1+a*1.0)*(1-k/K)))
    vs=[(x,y,z+3.55) for x,y,z in vs]
    for i in range(A): fs.append((0,1+i,1+(i+1)%A))
    for k in range(K-1):
        for i in range(A): p=1+k*A+i; q=1+k*A+(i+1)%A; fs.append((p,p+A,q+A,q))
    me=bpy.data.meshes.new("bowlfill"); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(material("curd","#F6EFE2","#FFFDF8",.38,.35,bump=.06,bump_scale=3)); o=bpy.data.objects.new("bowlfill",me); scene.collection.objects.link(o)
    bowl(3.6,1.9,(11.0,7.4),glaze("#E8DDC8")).location[2]=.5
    pour([("kernel",9,-2.6,.2,1.9,.86),("apricot",3,2.6,1.4,1.3,.78),("cherry",9,1.7,-3.4,1.6,.86),("almond",6,-1.2,-3.8,1.4,.8),("cherry",34,11.0,7.4,1.6,.95)],loose=4,near=-10,bowls=((0,-1,7.2),(11.0,7.4,3.6)),frames=110)
    hon=clear("#E08A12",.03,1.49); hon.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value=.35
    pts=[];
    for i in range(27): t=i/26; pts.append((-4.6+9.2*t,-1.2+1.9*math.sin(i*1.35)*(1-abs(t-.5)*.7),4.12+.16*math.sin(i*.9)))
    jar((-9.6,9.0),.74,R=3.1,H=6.6,fill=((1,.92,.05,1),.80)); dipper((-5.2,-11.4,1.35),(math.pi/2,0,-1.25))
    camera((2,-38,36),(.7,.2,2),lens=74,f=4.5,focus=(0,-3,4))
elif WIDE=="cakes":
    # a fruit cake with one piece taken out
    lights("#FFE9CF","#FFF3E6","#FFD9AE","#F6E8D6",k=(9500,1500,2800),wk=.32); stage("#6F7F5C")
    lathe(curve([(0,.35),(8.6,.35),(9.6,.6),(10.4,1.1),(10.5,.95),(9.4,.3),(7,.05),(0,.05)],6),"tray",glaze("#E8DDC8"),128)
    a0=-math.pi/2+.62; a1=a0+2*math.pi-.98; R=7.0; H=4.6; prof=curve([(R*.93,0),(R*.99,.5),(R,1.6),(R*.985,H*.78),(R*.92,H*.95),(R*.70,H*1.06),(R*.35,H*1.13),(0,H*1.15)],8); n=len(prof); st=150; vs=[];fs=[]
    for i in range(st+1):
        a=a0+(a1-a0)*i/st
        for r,z in prof:
            d=1+.018*fbm((math.cos(a)*2,math.sin(a)*2,z*.5),1.4) if r>0 else 1; vs.append((r*d*math.cos(a),r*d*math.sin(a),z+(.10*fbm((r*math.cos(a)*.5,r*math.sin(a)*.5,9),1.3) if z>H*.8 else 0)))
    for i in range(st):
        for k in range(n-1): p=i*n+k; fs.append((p,p+n,p+n+1,p+1))
    me=bpy.data.meshes.new("bowlcake"); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(material("crust","#5A2A10","#B5702F",.80,.04,bump=1.0,bump_scale=9,patches=2.6)); o=bpy.data.objects.new("bowlcake",me); scene.collection.objects.link(o); o.location=(0,0,.4)
    crumb=material("crumb","#C98E48","#EBC285",.9,.12,bump=1.0,bump_scale=5,patches=2.4); q=random.Random(3); ch=MATS["cherry"](); wa=MATS["kernel"]()
    for a in (a0,a1):
        ca,sa=math.cos(a),math.sin(a); base=0 if a==a0 else st*n; ring=[vs[base+k] for k in range(n)]+[(0,0,0)]
        me=bpy.data.meshes.new("cut"); me.from_pydata(ring,[],[tuple(range(n+1))]); me.materials.append(crumb); o=bpy.data.objects.new("cut",me); scene.collection.objects.link(o); o.location=(0,0,.4)
        got=[]
        while len(got)<9:
            r=.8+q.random()*(R-1.8); z=.7+q.random()*(H-1.4)
            if all(math.hypot(r-u,z-v)>1.25 for u,v in got):
                got.append((r,z)); c=len(got)%3; put(ball(5,kernel if c==0 else cherry,r*3,(.62 if c==0 else .58)),wa if c==0 else ch,(r*ca,r*sa,z+.4),(q.random()*6,q.random()*6,q.random()*6),name="fruit")
    al=MATS["almond"](); zt=lambda r: .4+H*(1.15-.26*(r/R)**2.2)
    for ring,n0 in ((5.5,17),(3.6,11),(1.7,5)):
        for i in range(n0):
            a=6.283*i/n0+ring; gap=(a+math.pi/2)%(2*math.pi)
            if gap<.62+.95/ring or gap>2*math.pi-.36-.95/ring: continue
            k=(i+int(ring))%3; fn,hs,_=ITEMS[("kernel","cherry","almond")[k]]; hs*=(.84,.86,.80)[k]
            put(ball(5,fn,i*2.3+ring,hs),(wa,ch,al)[k],(ring*math.cos(a),ring*math.sin(a),zt(ring)+hs*(.18,.30,.10)[k]),(.12*q.random(),.12*q.random(),q.random()*6.28),name="fruit")
    for x,y,k in ((-8.4,-3.6,1),(8.3,-3.4,0),(7.2,-5.2,1),(-7.0,-5.4,2)): fn,hs,_=ITEMS[("kernel","cherry","almond")[k]]; put(ball(5,fn,x,hs*.86),(wa,ch,al)[k],(x,y,.95+hs*.3),(0,0,x),name="fruit")
    camera((3,-39,29),(0,-.3,2.5),lens=74,f=5,focus=(0,-4,3.4))
elif WIDE=="mithai":
    # cashew barfi on a brass plate, on green
    lights("#FFE6C2","#E9F0E6","#FFCF96","#CFD9C6",k=(9800,1500,3200),wk=.34); stage("#3B5B3A")
    br=metal("#C79A4B",.26); lathe(curve([(0,.35),(9.6,.35),(10.2,.5),(10.9,1.15),(11.2,1.2),(11.2,1.0),(10.4,.1),(0,.05)],6),"tray",br,160)
    katli=material("katli","#E3C48E","#FBEBC8",.62,.22,bump=.12,bump_scale=6,patches=1.1); pis=material("rose","#C98A52","#EBC79A",.62,.2,bump=.16,bump_scale=6,patches=1.4); q=random.Random(8)
    def piece(x,y,z,i,mat):
        b=box((2.9,2.9,1.15),(x,y,z+.575),mat,.16,"piece"); b.rotation_euler[2]=.785+(q.random()-.5)*.16
        it=("almond","cashew","cherry")[i%3]; put(ball(5,ITEMS[it][0],i*3.1,ITEMS[it][1]*(.62 if it!="cherry" else .7)),MATS[it](),(x,y,z+1.15+(.22 if it!="cherry" else .38)),(0,0,q.random()*6.28),name="fruit")
    k=0
    for i in range(-2,3):
        for j in range(-2,3):
            x,y=(i-j)*2.12,(i+j)*2.12
            if math.hypot(x,y)<7.6: piece(x,y,.36,k,katli if (i+j)%2==0 else pis); k+=1
    for x,y in ((0,1.1),(2.2,3.2),(-2.2,3.2),(0,5.2)): piece(x,y,.36+1.15+.52,k,katli); k+=1
    bowl(4.3,2.3,(11.4,11.0),glaze("#E8DDC8")); pour([("cashew",46,11.4,11.0,2.0,1)],loose=0,bowls=((11.4,11.0,4.3),),frames=100)
    for x,y,s,c,sd in ((-11.4,8.2,1.5,("#D9680A","#FFB01E"),1),(-13.4,4.0,1.2,("#E08A08","#FFD04A"),2),(12.0,-7.6,1.25,("#D9680A","#FFB01E"),3)): marigold((x,y,.1),s,c,sd)
    camera((3,-40,33),(.2,.7,1.2),lens=70,f=4.5,focus=(0,-3,2))
elif WIDE=="nuts":
    # walnuts, almonds and cashews together
    lights("#FFEAD2","#FFF3E6","#FFD9AE","#F6E8D6",k=(9500,1700,2600),wk=.34); stage("#EBD9BC")
    sp=[("kernel",1.6,-3.6,.92),("almond",-6.4,6.4,.86),("cashew",9.0,7.2,.84)]
    for it,x,y,s in sp: bowl(6.2*s,3.1*s,(x,y),glaze(dict(kernel="#2C4024",almond="#E8DDC8",cashew="#7E3B20")[it]))
    pour([(it,int(ITEMS[it][2]*s**2.2),x,y,3.2*s,1) for it,x,y,s in sp],loose=7,near=-12,bowls=tuple((x,y,6.2*s) for it,x,y,s in sp),frames=120)
    camera((-2,-38,31),(1.0,1.6,1.4),lens=80,f=4.5,focus=(1.6,-5,3))
elif WIDE=="fruits":
    # apricots, dates and cherries in a row
    lights("#FFEAD2","#FFF3E6","#FFD9AE","#EEF0E4",k=(9500,1700,2600),wk=.34); stage("#9CA98A")
    sp=[("apricot",10.6,-.6,.90),("date",-1.0,4.6,.86),("cherry",-11.6,-.8,.80)]
    for it,x,y,s in sp: bowl(6.2*s,3.1*s,(x,y),glaze(dict(apricot="#E8DDC8",date="#E8DDC8",cherry="#2C4024")[it]))
    pour([(it,int(ITEMS[it][2]*s**2.2),x,y,3.2*s,1) for it,x,y,s in sp],loose=7,near=-11,bowls=tuple((x,y,6.2*s) for it,x,y,s in sp),frames=120)
    camera((0,-40,29),(0,.6,1.2),lens=52,f=4.5,focus=(0,-3,3),w=size,h=int(size*.5))
elif WIDE=="close":
    # one handful, about 30 g, seen from close by
    it=what.split("-")[1]
    # Cashews W320 weigh 1.42 g each, W240 1.89 g. The length goes with the third root of the weight.
    small=what.endswith("-320"); n0=21 if small else dict(almond=26,kernel=13,cashew=16,apricot=4,date=3,cherry=22)[it]
    area((-24,12,20),(0,0,0),9,9500,"#FFEBD2"); area((18,-14,26),(0,0,0),22,1900,"#F4F1EC"); area((10,18,16),(0,0,1),9,1500,"#FFD9AE")
    w0=bpy.data.worlds.new("w"); scene.world=w0; w0.use_nodes=True; bg=w0.node_tree.nodes["Background"]; bg.inputs[0].default_value=rgb("#EFE6DA"); bg.inputs[1].default_value=.30
    boards("#2C180C","#6B4226",9.4)
    big=it in ("apricot","date"); R0=3.6 if big else 4.1
    r=lathe([(R0,0),(R0,14),(R0+.2,14),(R0+.2,0)],"bowl",plain("#FFFFFF"),48)
    pour([(it,n0,0,0,1.1,.91 if small else 1)],loose=0,bowls=((0,0,R0+.8),),frames=130); bpy.data.objects.remove(r)
    b0=bpy.data.materials["board"].node_tree.nodes["Principled BSDF"]; b0.inputs["Roughness"].default_value=.72; b0.inputs["Specular IOR Level"].default_value=.2
    camera((-3,-27,23),(0,-.2,.5),lens=138 if big else 122,f=6,focus=(0,-1.2,1))
elif WIDE=="holi":
    lights("#FFF1DC","#FFFFFF","#FFE1C2","#FFF4EA",k=(9000,2000,2600),wk=.42)
    ground("#FBF1E6",150,110,.25,.4,.9,0,bump=.3,back=26)
    P=[(-11.8,5.0,"#D9195F"),(0.4,12.4,"#F2A900"),(-7.0,-7.6,"#1E8E5A"),(12.8,4.0,"#7A2E9E"),(8.4,-8.6,"#E8590C")]
    sp=[("cashew",0,0,1.0)]
    table(sp,dict(cashew="#2C4024"),z=.05,loose=6,k=1.05)
    for i,(x,y,c) in enumerate(P):
        s=.70; bowl(6.2*s,3.1*s,(x,y),glaze("#B87333")); powder((x,y,1.75),R=6.2*s*.90,color=c,seed=i*7+1)
        a=[2.5,2.9,3.9,-.9,-1.9][i]; px,py=x+6.4*math.cos(a),y+6.0*math.sin(a)
        powder((px,py,.02),R=1.9,color=c,seed=i*3+2,flat=.45,rag=.16).scale=(1.4,1,1); dust((px,py,.02),2.2,c,420,i)
        a+=1.5; powder((x+6.0*math.cos(a),y+5.6*math.sin(a),.02),R=.9,color=c,seed=i*5+2,flat=.4,rag=.2); dust((x+6.0*math.cos(a),y+5.6*math.sin(a),.02),1.2,c,160,i+9)
    view(); spots_out(sp)
elif WIDE=="lamps":
    # Diwali: oil lamps and marigolds
    lights("#FFE2BC","#C08A62","#FFC27A","#6A3424",k=(8200,1300,4200),wk=.55)
    ground("#7A2A22",150,110,.35,.5,.95,0,bump=.6,back=26)
    sp=[("almond",0,0,1.0),("cashew",12.2,3.8,.80),("kernel",-11.4,5.2,.76),("cherry",2.0,12.4,.72)]
    table(sp,dict(almond="#B87333",cashew="#2C4024",kernel="#E8DDC8",cherry="#B87333"),z=.10,loose=5)
    for i,(x,y,s,r) in enumerate([(-7.4,-7.6,1.0,-2.0),(7.6,-8.4,1.05,-1.2),(-17.0,-1.6,.95,2.8),(17.6,-4.4,.9,-.4),(-8.6,13.6,.9,2.0),(12.4,13.2,.95,.9),(.4,-12.6,.85,-1.7)]): diya((x,y),s,620,r)
    F=[(-13.4,-6.6),(-3.2,-9.6),(12.8,-6.4),(4.2,-11.2),(-4.6,10.4),(18.6,8.6),(-18.4,9.4),(-14.8,-10.6),(19.6,-9.2),(8.2,9.6)]
    for i,(x,y) in enumerate(F): marigold((x,y,.35),1.0+.25*rnd(),("#D9680A","#FFB01E") if i%3 else ("#E0A400","#FFD84A"),i,(rnd()*.5-.25,rnd()*.5-.25,rnd()*6))
    view(); spots_out(sp)
elif WIDE=="spring":
    # almond blossom, as in the gardens of Srinagar in March and April
    lights("#FFF2E2","#EAF3FF","#FFE6D6","#F6F1EC",k=(8800,1700,2600),wk=.40)
    ground("#DDE6D3",150,110,.3,.4,.95,0,bump=.4,back=26)
    table(SPOTS[:1]+[("almond",12.4,4.0,.86)]+[("apricot",-11.4,5.2,.76),("cashew",7.4,-8.0,.62),("cherry",-7.2,-7.6,.62)],dict(kernel="#2C4024",almond="#E8DDC8",apricot="#E8DDC8",cashew="#7E3B20",cherry="#2C4024"),z=.05,loose=7)
    w=material("twig","#3A241A","#6E4A36",.8,0,bump=.6,bump_scale=8,stretch=(.3,2,2))
    def twig(a,b,r):
        a,b=Vector(a),Vector(b); L=(b-a).length; o=turned([(0,0),(r,0),(r*.55,L),(0,L)],w,a,steps=14); o.rotation_euler=(b-a).to_track_quat("Z","Y").to_euler()
        return a,b
    for base,tip,seed in (((21,16,1.6),(1,12.6,2.0),3),((23,-5,1.2),(12.4,-10.6,.9),7)):
        a,b=twig(base,tip,.42); R=random.Random(seed); n=15 if seed==3 else 8
        for i in range(n):
            p=a.lerp(b,.12+.86*i/n)+Vector((R.random()*2.4-1.2,R.random()*2.4-1.2,.5+R.random()*.7)); blossom(p,1.0+.35*R.random(),i+seed*10,(R.random()*.9-.45,R.random()*.9-.45,R.random()*6))
    for i in range(16): blossom((rnd()*44-22,rnd()*30-14,.08),.75,i+90,(rnd()*.3,rnd()*.3,rnd()*6)) if i%2 else None
    view(); spots_out(SPOTS[:1]+[("almond",12.4,4.0,.86),("apricot",-11.4,5.2,.76),("cashew",7.4,-8.0,.62),("cherry",-7.2,-7.6,.62)])
shoot()
if WIDE=="lohri": shoot_fire()
