# What travels through the whole site: for each festival a garland that hangs under the header ("trim-<id>")
# and a small sign ("mark-<id>"). Both have no background. Runs inside draw.py, after festive.py.
W,H=40.0,5.0   # one tile of a garland. Its right edge meets its left edge.
def sun(way, power, color, soft=.35):
    d=bpy.data.lights.new("sun","SUN"); d.energy=power; d.color=rgb(color)[:3]; d.angle=soft; o=bpy.data.objects.new("sun",d); scene.collection.objects.link(o); o.rotation_euler=(-Vector(way)).to_track_quat("-Z","Y").to_euler()
def studio(w, h, pitch=0, at=(0,0,0), k=1.0, world="#EFE4D4"):
    """Parallel lines, no background. pitch 0 looks from the front, 90 from above."""
    p=math.radians(pitch); c=bpy.data.cameras.new("c"); c.type="ORTHO"; c.ortho_scale=max(w,h); o=bpy.data.objects.new("c",c); scene.collection.objects.link(o); o.location=Vector(at)+Vector((0,-80*math.cos(p),80*math.sin(p))); o.rotation_euler=(math.pi/2-p,0,0); scene.camera=o
    scene.render.resolution_x=size; scene.render.resolution_y=round(size*h/w); scene.render.film_transparent=True; scene.render.image_settings.color_mode="RGBA"
    sun((-.55,-.75,.75),2.5*k,"#FFF3E2"); sun((.8,-.6,.25),.7*k,"#E2EAFF"); sun((.1,.9,.8),1.0*k,"#FFE8C8")
    # Light and dark patches all round, so that gold has something to mirror.
    w0=bpy.data.worlds.new("w"); scene.world=w0; w0.use_nodes=True; t=w0.node_tree; bg=t.nodes["Background"]; tc=t.nodes.new("ShaderNodeTexCoord"); no=t.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=1.15; no.inputs["Detail"].default_value=0; r=t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.62; r.color_ramp.elements[0].color=rgb("#6A5440"); r.color_ramp.elements[1].color=rgb("#FFF8EC")
    t.links.new(tc.outputs["Generated"],no.inputs["Vector"]); t.links.new(no.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.85*k
class tile:
    """What is made inside stands three times beside itself, so that nothing is cut at the edges."""
    def __enter__(self): self.before=set(bpy.data.objects)
    def __exit__(self,*_):
        t=bpy.data.collections.new("tile")
        for o in set(bpy.data.objects)-self.before:
            for c in list(o.users_collection): c.objects.unlink(o)
            t.objects.link(o)
        scene.collection.children.link(t)
        for d in (-W,W): e=bpy.data.objects.new("again",None); e.instance_type="COLLECTION"; e.instance_collection=t; e.location=(d,0,0); scene.collection.objects.link(e)
def hang(n, depth, top=.2):
    """The line of a cord that is held at n places."""
    return lambda x: -top-depth*4*((x/W*n)%1)*(1-(x/W*n)%1)
def cord(f, r, mat, steps=320): tube([(W*i/steps,0,f(W*i/steps)) for i in range(steps+1)],[r]*(steps+1),mat)
def thread(x, a, b, mat, r=.035): tube([(x,0,a),(x,0,b)],[r,r],mat)
def beads(f, step, r, mats, y=-.05):
    n=round(W/step); ms=[]
    for m in mats: b=ball(3,lambda x,y,z,s:(x,y,z),1,r); b.materials.append(m); ms.append(b)
    for i in range(n): x=W*(i+.5)/n; o=bpy.data.objects.new("bead",ms[i%len(ms)]); scene.collection.objects.link(o); o.location=(x,y,f(x))
def bristles(f, n, length, width, mats, seed=1, spread=1.0, along=.55, thick=.0):
    """Tinsel or fir: thousands of thin blades round a cord."""
    q=random.Random(seed); vs=[];fs=[];ix=[]
    for i in range(n):
        x=W*q.random(); z=f(x); a=q.random()*6.2832; l=length*q.uniform(.7,1.1); s=1 if q.random()<.5 else -1; d=Vector((s*along*q.uniform(.4,1.3),math.cos(a)*.8*spread,math.sin(a)*spread)).normalized(); p=Vector((x,thick*math.cos(a),z+thick*math.sin(a))); w=d.cross(Vector((q.uniform(-1,1),q.uniform(-1,1),q.uniform(-1,1)))).normalized()*width; b=len(vs)
        vs+=[p-w,p+w,p+d*l*.6+w*.8,p+d*l*.6-w*.8,p+d*l]; fs+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]; k=q.randrange(len(mats)); ix+=[k,k]
    mesh("bristles",vs,fs,mats,index=ix)
KEEP={}
def gilded(ripple=0, color="#F4BE4C"):
    """Gold leaf: brighter than bare metal, which turns brown where it mirrors something dark."""
    m=foil(color,.28,ripple,.8); b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Metallic"].default_value=.62; b.inputs["Coat Weight"].default_value=.5; b.inputs["Coat Roughness"].default_value=.08; return m
def candle_flame(at, s=1):
    """A flame that keeps its colour in daylight: orange outside, yellow inside."""
    p=curve([(0,0),(.34,.16),(.44,.55),(.30,1.15),(.10,1.80),(0,2.05)],8)
    for k,c,w,dy in ((1.0,"#FF7A0E",1.25,0),(.66,"#FFC234",1.5,-.42),(.36,"#FFF3C4",1.4,-.60)): f=lathe(p,"part",emissive(c,w),28); f.location=(at[0],at[1]+dy*s,at[2]+.05*s); f.scale=(s*k,s*k,s*k)
def pink_blossom(x, y, z, s=1, seed=1, lean=(0,0)):
    """Almond blossom that looks at us."""
    key=("blossom",seed%3)
    if key not in KEEP:
        before=set(bpy.data.objects); flower((0,0,-90),1,5,("#F08BA4","#FFF0F1"),.60,.34,.05,"#E0A02C",seed=seed%3+2); made=set(bpy.data.objects)-before; KEEP[key]=[(o.data,o.location.copy()) for o in made if o.data]
    g0=group((x,y,z),(math.pi/2+lean[0],lean[1],0),s); g0.__enter__()
    for d,l in KEEP[key]: o=bpy.data.objects.new("bit",d); scene.collection.objects.link(o); o.location=l
    put(ball(2,lambda x,y,z,s:(x,y,z*.5),1,.16),plain("#C8506E",.7),(0,0,.12)); g0.__exit__()
def bloom(kind, x, z, s=.5, y=0, seed=0, tilt=None):
    """A flower that looks at us."""
    key=(kind,seed%3)
    if key not in KEEP:
        o={"m":lambda:marigold((0,0,-90),1,("#D9680A","#FFB01E"),seed%3),"y":lambda:marigold((0,0,-90),1,("#E08A08","#FFD64A"),seed%3),"w":lambda:marigold((0,0,-90),1,("#E9DFC4","#FFFDF4"),seed%3),"r":lambda:marigold((0,0,-90),1,("#8E1420","#D8303A"),seed%3),"p":lambda:marigold((0,0,-90),1,("#B8175A","#F0569A"),seed%3)}[kind](); KEEP[key]=o.data
    o=bpy.data.objects.new("bloom",KEEP[key]); scene.collection.objects.link(o); q=random.Random(seed*7+int(x*10)); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=tilt or (math.pi/2+q.uniform(-.45,.35),q.uniform(-.4,.4),0); return o
def jasmine(x, z, s=.42, y=-.1, seed=1):
    if "j" not in KEEP:
        before=set(bpy.data.objects); flower((0,0,-90),1,5,("#EFE6CF","#FFFEFA"),.36,.34,0,"#EED98A",seed=2); KEEP["j"]=[o.data for o in set(bpy.data.objects)-before if o.data and o.name.startswith("flower")][0]
    q=random.Random(seed*13+int(x*31)); o=bpy.data.objects.new("jasmine",KEEP["j"]); scene.collection.objects.link(o); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(math.pi/2+q.uniform(-.7,.7),q.uniform(-.8,.8),q.random()*6)
def mango(x, z, L=2.4, w=.42, turn=0, color=("#1E4A22","#4E8A34"), y=.1):
    """A leaf that hangs down."""
    if ("leaf",color) not in KEEP: o=leaf((0,0,-90),1,.18,color,bend=.06,lift=0,veins=9,fold=.35,rough=.38); KEEP[("leaf",color)]=o.data
    o=bpy.data.objects.new("leaf",KEEP[("leaf",color)]); scene.collection.objects.link(o); o.location=(x,y,z); o.scale=(L,w/.18,w/.18); o.rotation_mode="ZYX"; o.rotation_euler=(math.pi/2*.94,0,-math.pi/2+turn)
def without_flame(before):
    """Takes out the flame that is made for dark rooms."""
    for o in [o for o in set(bpy.data.objects)-before if o.type=="LIGHT" or (o.type=="MESH" and o.data.materials and o.data.materials[0].name.startswith("glow"))]: bpy.data.objects.remove(o)
def lantern(h=6.4, r=2.1, frame="#B4853A"):
    before=set(bpy.data.objects); candle_lantern((0,0),h=h,r=r,frame=frame,watts=20); without_flame(before); candle_flame((0,0,1.25+h*.265+.1),.80)
def clay_lamp(at, s=1, rot=0, big=1.25):
    before=set(bpy.data.objects); diya(at,s,20,rot); without_flame(before)
    candle_flame((at[0]+2.45*s*math.cos(rot),at[1]+2.45*s*math.sin(rot),1.30*s),s*big)
def lamp_on(x, z, s=.42, power=30):
    """A small oil lamp on two cords."""
    g=metal("#D9A648",.3)
    for d in (-1,1): tube([(x,0,z+2.0*s+.5),(x+d*2.2*s,0,z+1.4*s)],[.03,.03],g)
    thread(x,0,z+2.0*s+.5,g)
    with group((x,0,z),(0,0,0)): clay_lamp((0,0),s,-math.pi/2+.9)
def snowflake(at, r=1.0, mat=None, turn=0):
    m=mat or shiny("#EAF3FC",.12,1.0); x,y,z=at
    for i in range(6):
        a=turn+i*math.pi/3; d=Vector((math.cos(a),0,math.sin(a))); tube([(x,y,z),tuple(Vector(at)+d*r)],[r*.075,r*.05],m); put(ball(2,lambda x,y,z,s:(x,y,z),1,r*.085),m,tuple(Vector(at)+d*r))
        for t,l in ((.38,.26),(.64,.30)):
            for s in (-1,1): b=a+s*math.pi/3; p=Vector(at)+d*r*t; tube([tuple(p),tuple(p+Vector((math.cos(b),0,math.sin(b)))*r*l)],[r*.055,r*.04],m)
    put(ball(3,lambda x,y,z,s:(x,y*.7,z),1,r*.16),m,at)
def pompom(x, z, r, color, seed=1):
    m=material("wool",color,color,.95,.05,bump=.6,bump_scale=16); q=random.Random(seed); vs=[];fs=[]; put(ball(4,lambda x,y,z,s:(x,y,z),1,r*.72),m,(x,0,z))
    for i in range(1500):
        u=q.uniform(-1,1); a=q.random()*6.2832; g=math.sqrt(1-u*u); d=Vector((g*math.cos(a),g*math.sin(a),u)); s=d.orthogonal().normalized(); s.rotate(Quaternion(d,q.random()*6.28)); b=len(vs); p=Vector((x,0,z)); vs+=[p+d*r*.6-s*r*.045,p+d*r*.6+s*r*.045,p+d*r*q.uniform(.92,1.06)+s*r*.05,p+d*r*q.uniform(.92,1.06)-s*r*.05]; fs.append((b,b+1,b+2,b+3))
    mesh("wool",vs,fs,m)
def pennant(x, w, h, mats, top=-.1, design=0, tip=True, y=0):
    """A stitched flag of cloth that hangs from the cord. mats: cloth, first yarn, second yarn, mirror."""
    o=[(-w/2,0),(w/2,0),(w/2,-h*.58),(0,-h),(-w/2,-h*.58)] if tip else [(-w/2,0),(w/2,0),(0,-h)]
    with group((x,y,top),(math.pi/2,0,0)):
        slab(o,.08,mats[0],(0,0,0)); inner=[(px*.84,py*.86-h*.045) for px,py in o]
        for a,b in zip(inner,inner[1:]+inner[:1]): tube([(a[0],a[1],.12),(b[0],b[1],.12)],[.045,.045],mats[1])
        if design==0: # mirror work
            for px,py,s in ((0,-h*.36,.36),(-w*.24,-h*.18,.2),(w*.24,-h*.18,.2),(0,-h*.72,.2)):
                turned([(0,.10),(s,.10),(s*1.05,.04)],mats[3],(px,py,.06),steps=28); bpy.ops.mesh.primitive_torus_add(major_radius=s*1.12,minor_radius=s*.17,location=(px,py,.14)); bpy.context.object.data.materials.append(mats[2])
                if s>.3:
                    for i in range(8): a=6.2832*i/8; put(ball(2,lambda p,q,r,k:(p,q*.42,r*.3),1,s*.52),mats[1],(px+s*1.75*math.cos(a),py+s*1.75*math.sin(a),.12),(0,0,a))
        else: # phulkari: rows of small diamonds
            for r in range(5):
                n=5-r
                for i in range(n): px=(i-(n-1)/2)*w*.17; py=-h*(.16+.155*r); d=w*.072; slab([(px-d,py),(px,py-d*1.25),(px+d,py),(px,py+d*1.25)],.06,mats[1+(i+r)%2],(0,0,.07))

def trim(name):
    studio(W,H,0,(W/2,0,-H/2)); q=random.Random(4); gold=gilded(); moon_gold=gilded(.35); O,Wh,G="#E8781E","#FFFDF6","#2F7A44"
    with tile():
        if name=="new-year":
            f=hang(4,.35,.15); fo=[foil(c,.16,.12,.8) for c in ("#F0BE58","#E6EAF4","#F0BE58","#E0955A")]; bristles(f,5200,.62,.022,[foil("#F0BE58",.2,0),foil("#FFE3A0",.2,0),foil("#D99A3A",.2,0)],thick=.05)
            for i in range(18): x=(i+.5)*W/18; d=[1.7,3.5,2.3,3.9,1.9,2.9][i%6]; r=[.60,.84,.50,.72][i%4]; thread(x,f(x),-d+r*.8,gold,.028); star_balloon((x,-.2,-d),r,fo[i%4],turn=q.uniform(-.5,.5),tilt=q.uniform(-.25,.25)); put(ball(3,lambda x,y,z,s:(x,y,z),1,.13),fo[(i+1)%4],(x,0,(-d+r+f(x))/2))
        elif name=="christmas":
            f=hang(4,1.25,.45); bristles(f,15000,.80,.026,[material("fir",a,b,.5,0,bump=0) for a,b in (("#16351F","#2F6A3C"),("#1E4427","#3F7F4A"),("#12291A","#28573A"))],thick=.10); lamp=[emissive(c,1.15) for c in ("#FFC45A","#FFE08E")]
            for i in range(40): x=(i+.5)*W/40; put(ball(2,lambda x,y,z,s:(x,y,z*1.3),1,.12),lamp[i%2],(x,-.62,f(x)+.38*math.sin(i*2.3)))
            for i in range(16):
                x=(i+.5)*W/16; d=[1.05,2.15,.95,1.6][i%4]; r=[.50,.62,.42,.54][i%4]; z=f(x)-d; thread(x,f(x),z+r,plain("#D9A648",.4),.025); bauble((x,-.55 if d<1.2 else -.2,z),r,("#B3202A","#D9A648","#E9E0CC","#B3202A","#1E5A46","#B3202A","#D9A648","#B3202A")[i%8],matt=i%3==0)
            for i in range(4): x=i*W/4; put(ball(3,lambda x,y,z,s:(x,y,z),1,.2),shiny("#B3202A",.3,.4),(x,-.8,-.55)); [ribbon(smooth3([(x,-.8,-.55),(x+s*.6,-1.25,-.40),(x+s*1.15,-.85,-.30),(x+s*.6,-.55,-.42),(x,-.8,-.55)],8),.50,shiny("#B3202A",.3,.4),(0,.25,1)) for s in (-1,1)]; [ribbon(smooth3([(x,-.8,-.6),(x+s*.35,-.85,-1.3),(x+s*.55,-.8,-2.2)],8),.32,shiny("#B3202A",.3,.4),(1,.2,0)) for s in (-1,1)]
        elif name=="snow-festival":
            f=hang(4,.9,.35); bristles(f,11000,.72,.024,[material("fir",a,b,.5,0,bump=0) for a,b in (("#1C3A2C","#3B6B53"),("#264A3A","#527F69"))],thick=.10); bristles(lambda x:f(x)+.12,5200,.52,.034,[plain("#F6FAFF",.7)],seed=2,thick=.12)
            for i in range(14): x=(i+.5)*W/14; d=[1.3,2.5,1.7,2.1][i%4]; r=[.62,.86,.5][i%3]; thread(x,f(x),f(x)-d+r,plain("#DCE6F2",.4),.022); snowflake((x,-.1,f(x)-d),r,turn=.2*i)
        elif name=="lohri":
            f=hang(4,.35,.1); cord(f,.07,plain("#7A3E12",.8)); C=(("#C2331F","#FFC94A","#FFF1D0"),("#E07A12","#FFF1D0","#C2185B"),("#C2185B","#FFC94A","#FFF1D0"),("#E2A414","#C2331F","#7A1F4E"))
            for i in range(14): x=(i+.5)*W/14; c=C[i%4]; pennant(x,2.5,2.9,[material("cloth",c[0],c[0],.85,.02,bump=.4,bump_scale=30),plain(c[1],.7),plain(c[2],.7)],f(x),1,False); tassel((x,-.05,f(x)-3.0),c[1],.42)
        elif name in ("makar-sankranti","independence-day"):
            f=hang(4,.6,.1); cord(f,.032,plain("#D81E6A" if name[0]=="m" else "#8A8F7C",.7)); C=(("#D8362B","#F6C445",0),("#1E8E8A","#FFF3D6",1),("#F2A21E","#8E1F5A",3),("#3E6FB0","#FFF3D6",2),("#D81E6A","#FFE3A0",3),("#4B8A3A","#F6E27A",0)) if name[0]=="m" else ((O,Wh,3),(G,Wh,1),(Wh,O,0),(G,Wh,2))
            for i in range(12): x=(i+.5)*W/12; c=C[i%len(C)]; s=[1.42,1.12,1.28][i%3]; paper_kite((x,-.1*(i%2),f(x)-s*1.02),s,c[0],c[1],0,(math.pi/2,[-.16,.12,-.06,.20][i%4]),design=c[2],bend=.05)
        elif name=="republic-day":
            f=hang(5,.9,.35); n=62
            for i in range(n): x=W*(i+.5)/n; k=i%7; (bloom("m" if k in (0,1) else "y",x,f(x),.40,seed=i) if k in (0,1,2) else mango(x,f(x)+.25,1.15,.30,q.uniform(-.5,.5)) if k==5 else [jasmine(x+d,f(x)+q.uniform(-.2,.2),.40,seed=i) for d in (-.2,.15)])
            for i in range(5):
                x=(i+.5)*W/5; z=f(x)
                for k in range(4): (bloom("m" if k%2 else "y",x,z-.55-k*.56,.36,-.3,seed=i+k) if k%2 else [jasmine(x+d,z-.5-k*.56,.40,-.35,seed=i*9+k) for d in (-.17,.17)])
                [mango(x+d*.2,z-2.35,1.05,.30,d*.4) for d in (-1,0,1)]
            for i in range(5): x=i*W/5; pinwheel((x,-.7,-1.25),1.20,(O,Wh,G,Wh) if i%2 else (G,Wh,O,Wh),0.01,0,(math.pi/2,.2*i),turn=.3+i)
        elif name=="ramadan":
            f=hang(5,.4,.1); cord(f,.05,gold)
            for i in range(15):
                x=(i+.5)*W/15; k=i%3
                if k==1: d=[2.9,2.3][i//3%2]; thread(x,f(x),-d+1.55,gold); G0=group((x,0,-d-1.45),(0,0,0),.40); G0.__enter__(); lantern(6.6); G0.__exit__()
                elif k==0: d=2.0+.5*(i%2); thread(x,f(x),-d+.62,gold,.028); crescent((x,-.1,-d-.66),.66,thick=.30,stand=False,mat=moon_gold,turn=q.uniform(-.3,.3))
                else: d=1.5+.7*(i%2); thread(x,f(x),-d+.4,gold,.028); slab(star(.52),.16,gold,(x,-.1,-d),(math.pi/2,0,q.uniform(-.4,.4)),bevel=.04)
        elif name=="herath":
            f=hang(5,1.3,.35); n=44; wm=MATS["walnut"](); me=[ball(5,walnut,k*5.1,.62) for k in range(3)]; [m_.materials.append(wm) for m_ in me]
            for i in range(n):
                x=W*(i+.5)/n; k=i%4
                if k==0: o=bpy.data.objects.new("walnut",me[i%3]); scene.collection.objects.link(o); o.location=(x,-.2,f(x)); o.rotation_euler=(q.random()*6,q.random()*6,q.random()*6)
                elif k==2: bloom("m" if i%8<4 else "y",x,f(x),.40,seed=i)
                else: [mango(x+d*.12,f(x)+.15,1.15,.30,d*.55) for d in (-1,1)]; jasmine(x,f(x)-.05,.38,-.35,seed=i)
            for i in range(5): lamp_on(i*W/5,-3.7,.46,26)
        elif name=="eid":
            f=hang(4,.55,.1); cord(f,.045,gold); beads(lambda x:f(x)-.0,.62,.11,[gold,shiny("#F7F1E6",.15)])
            for i in range(16): x=(i+.5)*W/16; d=[1.9,2.9,1.5,2.4][i%4]; thread(x,f(x),f(x)-d+.5,gold,.028); (crescent((x,-.1,f(x)-d-.72),.86,thick=.34,stand=False,mat=moon_gold,turn=q.uniform(-.35,.35)) if i%2 else slab(star(.60 if i%4 else .74),.18,gold,(x,-.1,f(x)-d),(math.pi/2,0,q.uniform(-.4,.4)),bevel=.05))
        elif name=="holi":
            f=hang(4,1.3,.75); cord(f,.05,plain("#FFF6E6",.8)); C=("#F23A80","#FFC31A","#35B878","#A055CC","#FF7426","#35AEDB")
            for i in range(28): x=W*(i+.5)/28; pompom(x,f(x),[.78,.60,.70][i%3],C[i%6],i)
            for i in range(28):
                x=W*i/28
                if i%4==2: thread(x,f(x),f(x)-1.7,plain("#FFF6E6",.8),.025); pompom(x,f(x)-1.9,.46,C[(i//4+3)%6],i+40)
        elif name=="navreh":
            bark=material("bark","#3A241A","#7A5A48",.8,0,bump=.6,bump_scale=8,stretch=(.6,2,2)); f=lambda x:-.55-.42*math.sin(x/W*6.2832*2+.6)-.22*math.sin(x/W*6.2832*5); tube([(W*i/160,0,f(W*i/160)) for i in range(161)],[.13+.03*math.sin(i*.9) for i in range(160)]+[.13],bark)
            for i in range(15):
                x=(i+.5)*W/15; d=q.choice((-1,1)); L=q.uniform(1.1,2.6); e=(x+d*L*.55,-.2,f(x)-L); tube([(x,0,f(x)),(x+d*L*.18,-.1,f(x)-L*.55),e],[.07,.05,.03],bark)
                for k in range(5): t=.35+.65*k/4; pink_blossom(x+d*L*.55*t+q.uniform(-.3,.3),-.4-.1*k,f(x)-L*t+q.uniform(-.25,.25),q.uniform(.38,.52),i*5+k,(q.uniform(-.5,.4),q.uniform(-.5,.5)))
                pink_blossom(x-.6*d,-.4,f(x)+q.uniform(-.2,.15),.48,i+77,(0,q.uniform(-.3,.3)))
        elif name=="baisakhi":
            f=hang(5,.8,.35); n=60
            for i in range(n): x=W*(i+.5)/n; bloom("m" if i%2 else "y",x,f(x),.38,seed=i)
            ms=[wheat_mesh(3+i,11) for i in range(3)]
            for j in range(10):
                x=j*W/10; z=f(x)-.1
                for i in range(7): o=bpy.data.objects.new("wheat",ms[i%3]); scene.collection.objects.link(o); o.scale=(.27,)*3; o.location=(x+(i-3)*.05,-.25,z+.35); o.rotation_mode="ZYX"; o.rotation_euler=(0,math.pi/2+(i-3)*.10+q.uniform(-.03,.03),0)
                put(ball(3,lambda x,y,z,s:(x*1.3,y,z*.8),1,.34),shiny(("#C2252D","#1E7F5A")[j%2],.35,.3),(x,-.4,z-.75))
        elif name=="raksha-bandhan":
            f=hang(5,1.1,.45)
            for k,c in enumerate(("#B5172E","#E7B548")): tube([(W*i/400,.07*math.cos(i*.9+k*math.pi),f(W*i/400)+.09*math.sin(i*.9+k*math.pi)) for i in range(401)],[.075]*401,material("yarn",c,c,.8,.05,bump=.5,bump_scale=22))
            C=(("#B5172E","#E7B548","#1F7A5A"),("#1F5FA8","#F2C14E","#C2183E"),("#E2582A","#F6D27A","#6A2C8E"),("#1E8E8A","#F6E3B0","#B5172E"))
            for i in range(10):
                x=(i+.5)*W/10; c=C[i%4]; g0=group((x,-.2,f(x)),(math.pi/2,0,0),.66); g0.__enter__(); rakhi((0,0,0),1,*c,thread=1.4,seed=i); g0.__exit__(); tassel((x,-.1,f(x)-1.45),c[1],.52)
        elif name=="janmashtami":
            f=hang(4,.5,.1); cord(f,.07,plain("#B98A52",.8))
            for i in range(8):
                x=(i+.5)*W/8
                if i%2: z=-4.2; [tube([(x,0,f(x)),(x+d,0,z+2.55)],[.03,.03],plain("#B98A52",.8)) for d in (-.95,0,.95)]; g0=group((x,0,z),(0,0,0),.36); g0.__enter__(); matki((0,0),1,seed=i); g0.__exit__()
                else:
                    # Full size and then made small: barbs and eye keep their proportions. The middle one hangs in front.
                    for d in (-1,1,0):
                        with group((x+d*.35,-.2-.45*(d==0),f(x)+.15),(math.pi/2,math.pi/2+d*.46,0),.355 if d else .40): peacock_feather((0,0,0),8.6 if d else 9.2,seed=i+d+3,bend=0)
            for i in range(16): x=i*W/16; bloom("m" if i%2 else "y",x,f(x),.42,seed=i)
        elif name=="ganesh-chaturthi":
            f=hang(5,.55,.55); n=56
            for i in range(30): x=W*(i+.5)/30; mango(x,f(x)-.1,2.35+.45*(i%2),.44,q.uniform(-.10,.10))
            for i in range(n): x=W*(i+.5)/n; bloom("m" if i%4<2 else "y",x,f(x),.44,-.3,seed=i)
            for i in range(5): x=i*W/5; g0=group((x,-1.0,-1.15),(math.pi/2-.15,0,0),1.05); g0.__enter__(); flower((0,0,0),1,5,("#8E0A18","#D8202E"),.66,.45,.07,"#F2C23A",1.0,seed=i); g0.__exit__()
            for i in range(5):
                x=(i+.5)*W/5; b=metal("#E0AE4A",.22); thread(x,f(x),-3.2,b,.03); o=lathe(curve([(0,1.05),(.22,1.03),(.42,.86),(.52,.45),(.62,.10),(.80,0),(.74,-.02),(.50,.10)],6),"part",b,40); o.location=(x,-.5,-4.2); put(ball(3,lambda x,y,z,s:(x,y,z),1,.17),b,(x,-.5,-4.28)); bpy.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.04,location=(x,-.5,-3.05),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(b)
        elif name=="onam":
            f=hang(5,1.35,.35); n=84
            for i in range(n): x=W*(i+.5)/n; [jasmine(x+d,f(x)+q.uniform(-.24,.24),.42,seed=i+j) for j,d in enumerate((-.12,.14))]
            for i in range(10):
                x=i*W/10; z=f(x)
                for k in range(3): mango(x+(k-1)*.35,z+.1,1.5,.36,(k-1)*.45)
                for k in range(6 if i%2 else 8): (bloom("m" if k%3==2 else "y",x,z-.45-k*.44,.32,-.35,seed=i+k) if k%3==2 or i%2==0 and k==7 else [jasmine(x+d,z-.45-k*.44,.40,-.4,seed=i*9+k) for d in (-.16,.16)])
                bloom("m",x,z,.56,-.5,seed=i)
        elif name=="navratri":
            f=hang(4,.3,.1); cord(f,.08,plain("#F2B01E",.8)); C=(("#C2185B","#F2B01E","#FFF3D6"),("#1C4FA0","#F2B01E","#F04E98"),("#E89A12","#C2185B","#1E8E8A"),("#137C76","#FFF3D6","#F2B01E"),("#6A2C8E","#F2B01E","#FFF3D6")); mi=metal("#E6ECF2",.03)
            for i in range(15): x=(i+.5)*W/15; c=C[i%5]; pennant(x,2.45,3.1,[material("cloth",c[0],c[0],.85,.02,bump=.4,bump_scale=30),plain(c[1],.75),plain(c[2],.75),mi],f(x),0); tassel((x,-.05,f(x)-3.25),c[1],.40)
        elif name=="karwa-chauth":
            f=hang(5,1.15,.3); beads(f,.42,.17,[shiny("#B5172E",.18),shiny("#B5172E",.18),gold]); face=material("moonlight","#D9B878","#FFF6E0",.7,.2,bump=.35,bump_scale=2.2,patches=1.1); face.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=rgb("#FFE9BC"); face.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=.45
            for i in range(15):
                x=(i+.5)*W/15; k=i%3; d=[1.2,2.2,1.6][k] if i%2 else [1.5,1.8,1.3][k]; z=f(x)-d; thread(x,f(x),z+.4,gold,.028)
                if k==1: put(ball(5,lambda x,y,z,s:(x,y,z),1,.82),face,(x,-.1,z-.1))
                elif k==0: slab(star(.42),.14,gold,(x,-.1,z),(math.pi/2,0,q.uniform(-.4,.4)),bevel=.04)
                else: tassel((x,-.1,z+.2),"#B5172E",.5)
            for i in range(5): bloom("r",i*W/5,-.55,.52,-.3,seed=i)
        elif name=="diwali":
            f=hang(5,1.15,.45); n=62
            for i in range(n): x=W*(i+.5)/n; bloom("m" if i%4<2 else "y",x,f(x),.43,-.2,seed=i)
            for i in range(5):
                x=i*W/5
                for k in range(3): mango(x+(k-1)*.45,-.45,2.1,.42,(k-1)*.35)
                for k in range(5): bloom("y" if k%2 else "m",x,-.9-k*.55,.36,-.35,seed=i+k)
                lamp_on(x+W/10,-4.1,.52,34)
        else: raise SystemExit("no trim "+name)

def mark(name):
    """The sign of a festival: one thing, seen large."""
    O,Wh,G="#E8781E","#FFFDF6","#2F7A44"; br=metal("#D9A443",.2)
    if name=="new-year": studio(4.4,4.4); star_balloon((0,0,-.12),2.05,foil("#F0BE58",.14,.14,.6),turn=.22,tilt=-.10)
    elif name=="christmas":
        studio(4.6,4.6,6,(0,0,.15)); bauble((0,0,-.25),1.62,"#B3202A");
        for a,x in ((2.5,-.2),(.62,.2)): o=pine((0,0),2.3,0,0,4); o.location=(x,1.9,1.72); o.rotation_euler=(0,-.30 if a<1 else -math.pi+.30,0)
    elif name=="snow-festival": studio(4.6,4.6); snowflake((0,0,0),2.05,shiny("#DCEBFA",.10,1.0),turn=math.pi/6)
    elif name=="lohri": studio(8.6,8.6,8,(0,0,3.5)); fire((0,0),h=7.0,r=2.5,watts=300)
    elif name=="makar-sankranti": studio(4.6,4.6); paper_kite((.10,0,.42),1.75,"#D8362B","#F6C445",0,(math.pi/2,.24),design=0,bend=.05)
    elif name=="independence-day": studio(4.6,4.6); paper_kite((.10,0,.42),1.75,G,O,0,(math.pi/2,.24),design=3,bend=.05)
    elif name=="republic-day": studio(4.6,4.6); pinwheel((0,0,0),2.15,(O,Wh,G,Wh),.01,0,(math.pi/2,0),turn=.2)
    elif name=="ramadan": studio(8.2,8.2,8,(0,0,4.0)); lantern()
    elif name=="herath": studio(4.8,4.8,20); put(ball(6,walnut,5.1,2.05),MATS["walnut"](),(0,0,0),(1.25,.35,.2),name="fruit")
    elif name=="eid": studio(4.6,4.6); crescent((-.10,0,-1.95),1.95,thick=.9,stand=False,mat=gilded(.35),turn=.16)
    elif name=="holi": studio(8.4,8.4,38,(0,0,1.5)); bowl(3.9,2.0,(0,0),glaze("#B87333")); powder((0,0,1.35),R=3.2,color="#D9195F",seed=3,flat=1.25)
    elif name=="navreh": studio(3.5,3.5,0,(0,0,0)); pink_blossom(0,0,0,1.22,1,(-.15,.1))
    elif name=="baisakhi":
        studio(6.4,6.4,0,(0,0,.35)); ms=[wheat_mesh(3+i,11) for i in range(3)]
        for i in range(7): o=bpy.data.objects.new("wheat",ms[i%3]); scene.collection.objects.link(o); o.scale=(.46,)*3; o.location=(0,.1*(i%2),-2.6); o.rotation_mode="ZYX"; o.rotation_euler=(0,-math.pi/2+(i-3)*.16,0)
        put(ball(3,lambda x,y,z,s:(x*1.35,y,z*.8),1,.42),shiny("#C2252D",.35,.3),(0,-.3,-1.1))
    elif name=="raksha-bandhan": studio(5.0,5.0); g0=group((0,0,0),(math.pi/2,0,0),1.12); g0.__enter__(); rakhi((0,0,0),1,"#C2182B","#F0BE50","#1F7A5A",thread=.9,seed=1); g0.__exit__()
    elif name=="janmashtami": studio(6.4,6.4,0,(.0,0,0)); peacock_feather((-.5,0,-9.3),10.6,0,(math.pi/2,-math.pi/2+.10),seed=2,bend=.5)
    elif name=="ganesh-chaturthi": studio(3.9,3.9,16,(0,0,1.25)); modak((0,0,0),1.12,2)
    elif name=="onam": studio(8.8,8.8,90); pookalam((0,0),0,[(1.1,"#C2182B","#C2182B",0),(2.2,"#FFF6E0","#F2B01E",8),(3.2,"#F0801E","#2F7A34",8),(4.2,"#D81E6A","#FFF6E0",16)],size=.52,dense=15)
    elif name=="navratri": studio(17,17); [(lambda g0:(g0.__enter__(),dandiya((-9,0),18,0,c,r=.95),g0.__exit__()))(group((0,-1.2*i,0),(math.pi/2,s*.80,0))) for i,(s,c) in enumerate(((1,("#D81E6A","#F2B01E","#1E8E8A")),(-1,("#1E8E8A","#F2B01E","#D81E6A"))))]
    elif name=="karwa-chauth":
        studio(9.4,9.4); sieve((0,0,-4.55),4.2,0,0); face=material("moonlight","#D9B878","#FFF6E0",.7,.2,bump=.25,bump_scale=2.2,patches=1.1); face.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=rgb("#FFE9BC"); face.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=1.0; put(ball(5,lambda x,y,z,s:(x,y*.2,z),1,2.5),face,(.35,1.3,.25)); slab(round_(4.0,72),.05,plain("#2A2350",.9),(0,2.2,0),(math.pi/2,0,0))
    elif name=="diwali": studio(8.0,8.0,20,(.62,0,2.0)); clay_lamp((0,0),1.28,-.45,1.45)
    else: raise SystemExit("no mark "+name)
FESTIVE["trim"]=lambda: trim(what[5:]); FESTIVE["mark"]=lambda: mark(what[5:])
