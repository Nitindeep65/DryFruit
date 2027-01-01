# Things that stand on the festival tables. Runs inside draw.py, after scenes.py. All sizes in cm, z is up.
def mesh(name, vs, fs, mats, at=(0,0,0), rot=(0,0,0), s=1, smooth=False, index=None):
    """An object from points and faces. `index` gives the number of the material of each face."""
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs)
    if smooth: me.shade_smooth()
    for m in (mats if isinstance(mats,(list,tuple)) else [mats]): me.materials.append(m)
    if index: me.polygons.foreach_set("material_index",index)
    o=bpy.data.objects.new(name,me); scene.collection.objects.link(o); o.location=at; o.rotation_euler=rot; o.scale=(s,)*3; return o
def again(o, at, rot=(0,0,0), s=1):
    """The same object once more, without a second copy of its points."""
    n=bpy.data.objects.new(o.name,o.data); scene.collection.objects.link(n); n.location=at; n.rotation_euler=rot; n.scale=(s,)*3 if not isinstance(s,tuple) else s
    for m in o.modifiers:
        c=n.modifiers.new(m.name,m.type)
        for p in m.bl_rna.properties:
            if not p.is_readonly: setattr(c,p.identifier,getattr(m,p.identifier))
    return n
def slab(outline, thick, mat, at=(0,0,0), rot=(0,0,0), s=1, bevel=0, name="slab"):
    """Something flat, cut out of paper, dough or metal. The outline is in x and y."""
    n=len(outline); vs=[(x,y,0) for x,y in outline]+[(x,y,thick) for x,y in outline]
    o=mesh(name,vs,[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat,at,rot,s)
    if bevel: b=o.modifiers.new("b","BEVEL"); b.width=bevel; b.segments=3; b.limit_method="ANGLE"
    return o
def star(r=1, inner=.44, points=5): return [((r if i%2==0 else r*inner)*math.sin(math.pi*i/points),(r if i%2==0 else r*inner)*math.cos(math.pi*i/points)) for i in range(2*points)]
def round_(r=1, n=40): return [(r*math.cos(6.2832*i/n),r*math.sin(6.2832*i/n)) for i in range(n)]
def foil(color, rough=.16, ripple=.22, scale=1.1):
    m=metal(color,rough); n=m.node_tree.nodes; l=m.node_tree.links; no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=scale; no.inputs["Detail"].default_value=2
    bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=ripple; bp.inputs["Distance"].default_value=.5; l.new(no.outputs[0],bp.inputs["Height"]); l.new(bp.outputs[0],n["Principled BSDF"].inputs["Normal"]); return m
def shiny(color, rough=.12, coat=1.0):
    m=plain(color,rough); b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.04; return m
def seen_light(color, power, veil=1.0):
    """Shines, but lets some of what is behind it through: a light that is out of focus."""
    m=bpy.data.materials.new("seen"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); out_=n.new("ShaderNodeOutputMaterial"); e=n.new("ShaderNodeEmission"); e.inputs[0].default_value=rgb(color); e.inputs[1].default_value=power
    t=n.new("ShaderNodeBsdfTransparent"); mix=n.new("ShaderNodeMixShader"); mix.inputs[0].default_value=veil; l.new(t.outputs[0],mix.inputs[1]); l.new(e.outputs[0],mix.inputs[2]); l.new(mix.outputs[0],out_.inputs[0]); return m
def through(u, v, far=70, above=.92):
    """The point that the picture shows at u, v (0 to 1 from the left and from the top): far away, but in front of the table."""
    bpy.context.view_layer.update(); c=scene.camera; f=c.data.view_frame(scene=scene); xs=[p.x for p in f]; ys=[p.y for p in f]
    d=Vector((min(xs)+(max(xs)-min(xs))*u,max(ys)-(max(ys)-min(ys))*v,f[0].z)); d=(c.matrix_world.to_3x3()@d).normalized(); o=c.matrix_world.translation
    t=min(far,above*(o.z-.2)/-d.z) if d.z<-1e-4 else far; return o+d*t,t
def bokeh(spots, colors, power=1.5, veil=.42):
    """Lamps far behind the table, as the lens shows them: large soft discs that look at the camera. spots: place in the picture and radius as a part of its height."""
    ms=[(seen_light(c,power,veil),seen_light(c,power*1.8,veil*.8)) for c in colors]; f=scene.camera.data.view_frame(scene=scene); tall=(max(p.y for p in f)-min(p.y for p in f))/abs(f[0].z); q=scene.camera.rotation_euler
    for i,(u,v,r) in enumerate(spots):
        p,t=through(u,v); r=r*tall*t; a,b=ms[i%len(ms)]
        o=mesh("bokeh",[(r*x,r*y,0) for x,y in round_(1,44)],[tuple(range(44))],a,p,q)
        o2=mesh("bokeh",[(r*k*x,r*k*y,.01) for k in (.92,1.0) for x,y in round_(1,44)],[(j,(j+1)%44,44+(j+1)%44,44+j) for j in range(44)],b,p,q)
        for each in (o,o2): each.visible_shadow=False; each.visible_diffuse=False
def lamps_behind(n, colors, seed=11, power=1.1, veil=.34, low=.29, big=.05, left=0):
    """Party lights in the upper part of the picture, more and larger towards the top."""
    q=random.Random(seed); bokeh([(left+(1.02-left)*q.random(),low*q.random()**1.25,big*(.3+.7*q.random())) for i in range(n)],colors,power,veil)
def ribbon(points, width, mat, side=(0,0,1), name="ribbon"):
    """A band along a line. `side` is the way its width points, one for all or one for each point."""
    vs=[]; n=len(points)
    for i,p in enumerate(points): s=Vector(side[i] if isinstance(side,list) else side).normalized()*width/2; vs+=[Vector(p)-s,Vector(p)+s]
    o=mesh(name,vs,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],mat,smooth=True); t=o.modifiers.new("t","SOLIDIFY"); t.thickness=.03; return o
def curl(at, mat, r=1.0, turns=4, length=9, width=.5, rot=0, seed=0):
    """A paper streamer that has rolled itself up, lying on the table."""
    ps=[];sd=[]; N=int(turns*26)
    for i in range(N+1):
        t=i/N; a=t*turns*6.2832+seed; k=r*(1-.45*t); x=(t-.5)*length; ps.append((x+.2*k*math.sin(a),k*math.cos(a),k+.02+k*math.sin(a))); sd.append((1,.25*math.cos(a),0))
    o=ribbon(ps,width,mat,sd,"curl"); o.location=(*at,0); o.rotation_euler[2]=rot; return o
def free(x, y, taken, gap=1.0): return all(math.hypot(x-a,y-b)>r+gap for a,b,r in taken)
def scatter(n, place, taken, x=(-19,16), y=(-13,20), seed=3):
    """Calls place(i, x, y, random) at free places of the table."""
    q=random.Random(seed); i=tries=0
    while i<n and tries<n*40:
        tries+=1; a,b=q.uniform(*x),q.uniform(*y)
        if free(a,b,taken): place(i,a,b,q); i+=1
def confetti(n, colors, taken, x=(-20,17), y=(-13,24), seed=3, size=1.0, mats=None):
    ms=mats or [foil(c,.22,.1) for c in colors]
    kinds=[slab(star(.42*size),.03,ms[0],(0,0,-50)),slab(round_(.24*size,20),.02,ms[0],(0,0,-50)),slab([(-.32*size,-.09*size),(.32*size,-.09*size),(.32*size,.09*size),(-.32*size,.09*size)],.02,ms[0],(0,0,-50))]
    shapes=[]
    for k in kinds:
        for m in ms: d=k.data.copy(); d.materials.clear(); d.materials.append(m); shapes.append(d)
        bpy.data.objects.remove(k)
    def place(i,a,b,q):
        o=bpy.data.objects.new("confetti",q.choice(shapes)); scene.collection.objects.link(o); o.location=(a,b,.06+q.random()*.12); o.rotation_euler=(q.uniform(-.35,.35),q.uniform(-.35,.35),q.random()*6.28); k=q.uniform(.8,1.5); o.scale=(k,)*3
    scatter(n,place,taken,x,y,seed)
def gift(at, size=(5,5,4), paper="#22335F", band="#E2B45C", rot=.4, bow=True):
    w,d,h=size; p=foil(paper,.42,.06) if paper.startswith("#") else paper; b=shiny(band,.28,.5) if isinstance(band,str) else band
    parts=[box((w,d,h),(0,0,h/2),p,.12,"part"),box((w*1.03,d*1.03,h*.24),(0,0,h*.93),p,.12,"part")]
    for a in (box((w*1.045,d*.15,h*1.06),(0,0,h*.53),b,.02,"part"),box((w*.15,d*1.045,h*1.062),(0,0,h*.53),b,.02,"part")): parts.append(a)
    if bow:
        for k in range(6):
            a=k*1.0472+.3; ps=[]; L=w*.40*(1 if k%2 else .86)
            for i in range(25): t=i/24*6.2832; rr=L*(1-math.cos(t))/2; ps.append((rr*math.cos(a)-.34*L*math.sin(t)*math.sin(a)*.5,rr*math.sin(a)+.34*L*math.sin(t)*math.cos(a)*.5,h*1.05+L*.42*abs(math.sin(t/2))**.8*(1.0 if t<3.14 else .55)))
            parts.append(ribbon(ps,w*.13,b,(-math.sin(a)*.4,math.cos(a)*.4,1) if False else (math.sin(a),-math.cos(a),.15)))
        parts.append(put(ball(3,lambda x,y,z,s:(x,y,z*.8),1,w*.09),b,(0,0,h*1.12)))
    hold=bpy.data.objects.new("gift",None); scene.collection.objects.link(hold)
    for o in parts: o.parent=hold
    hold.location=(*at,.05); hold.rotation_euler[2]=rot; return hold

# ---------- New Year ----------
DIGITS={ # lines in a box of about .62 by 1; "o" closes the line
 "0":[("o",[(.31,.88),(.49,.76),(.51,.50),(.49,.24),(.31,.12),(.13,.24),(.11,.50),(.13,.76)])],
 "1":[("",[(.14,.70),(.25,.79),(.335,.875),(.34,.60),(.34,.34),(.34,.12)])],
 "2":[("",[(.10,.68),(.145,.81),(.30,.88),(.46,.81),(.50,.66),(.43,.50),(.27,.31),(.13,.15),(.17,.125),(.34,.125),(.53,.125)])],
 "3":[("",[(.11,.78),(.25,.88),(.43,.83),(.47,.68),(.38,.555),(.26,.525)]),("",[(.27,.525),(.43,.48),(.51,.33),(.44,.17),(.28,.115),(.10,.21)])],
 "4":[("",[(.38,.88),(.26,.66),(.10,.38),(.14,.345),(.34,.345),(.55,.345)]),("",[(.41,.60),(.41,.36),(.41,.12)])],
 "5":[("",[(.49,.875),(.32,.875),(.175,.86),(.15,.70),(.135,.55),(.29,.59),(.46,.52),(.51,.34),(.43,.17),(.27,.115),(.10,.19)])],
 "6":[("",[(.43,.87),(.27,.75),(.15,.56),(.115,.36),(.17,.18),(.31,.115),(.46,.20),(.50,.35),(.42,.49),(.28,.52),(.15,.42)])],
 "7":[("",[(.10,.87),(.30,.87),(.49,.865),(.45,.74),(.35,.50),(.26,.28),(.21,.12)])],
 "8":[("o",[(.31,.885),(.44,.80),(.43,.63),(.31,.555),(.19,.63),(.18,.80)]),("o",[(.31,.53),(.47,.44),(.49,.24),(.31,.115),(.13,.24),(.15,.44)])],
}
DIGITS["9"]=[(c,[(.62-x,1-z) for x,z in ps]) for c,ps in DIGITS["6"]]
def balloon(d, at, h=8.5, mat=None, turn=0, lean=0, r=.128):
    """A number of gold foil, filled with air: a fat tube along the lines, puckered where the two sheets meet."""
    for loop,ps in DIGITS[d]:
        if loop: pts=[p for p in curve([ps[-1]]+ps+[ps[0],ps[1]],14)][14:-14]; pts=pts[:-1]
        else: pts=curve(ps,14)
        # even steps along the line
        P=[Vector((x-.31,0,z)) for x,z in pts]; P+=[P[0]] if loop else []; L=[0]
        for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
        N=int(L[-1]/.0085); Q=[]; k=0
        for i in range(N+(0 if loop else 1)):
            s=L[-1]*i/N
            while k<len(L)-2 and L[k+1]<s: k+=1
            f=(s-L[k])/max(1e-9,L[k+1]-L[k]); Q.append((P[k].lerp(P[k+1],f),s))
        M=44; vs=[];fs=[]; n=len(Q); T=[]
        for i in range(n):
            a=Q[(i-3)%n if loop else max(0,i-3)][0]; b=Q[(i+3)%n if loop else min(n-1,i+3)][0]; T.append((b-a).normalized())
        for i,(p,s) in enumerate(Q):
            t=T[i]; nr=Vector((-t.z,0,t.x)); end=1 if loop else min(1,max(0.0,1-(1-min(s,L[-1]-s)/(r*1.05))**2) if min(s,L[-1]-s)<r*1.05 else 1)**.5
            for j in range(M):
                a=6.2832*j/M; c,sn=math.cos(a),math.sin(a); seam=abs(c)**5
                ph=s*150+3.4*noise.noise(Vector((s*7,1 if c>0 else 9,1))); w=1-seam*(.045+.040*math.sin(ph)*(.55+.45*noise.noise(Vector((s*11,c,5)))))-.018*abs(c)**2*math.sin(s*74+5*noise.noise(Vector((s*5,sn,3))))+.028*noise.noise(Vector((s*5,c*1.2,sn*1.2)))
                rr=max(.004,r*end)*w; v=p+nr*rr*c*1.06; vs.append((v.x*h,rr*sn*.86*h,v.z*h))
        for i in range(n if loop else n-1):
            for j in range(M): a=i*M+j; b=i*M+(j+1)%M; c_=((i+1)%n)*M+(j+1)%M; d_=((i+1)%n)*M+j; fs.append((a,b,c_,d_))
        if not loop: fs+=[tuple(range(M-1,-1,-1)),tuple(range((n-1)*M,n*M))]
        mesh("balloon",vs,fs,mat,at,(lean,0,turn),smooth=True)
def year_of_balloons(year, x0, y, h=8.4, gap=.66, mat=None, z=.35):
    q=random.Random(int(year)); m=mat or foil("#F0BE58",.13,.16,.55)
    for i,d in enumerate(year): balloon(d,(x0+i*h*gap,y+[.0,.7,.1,.8][i%4],z+[.1,.55,.2,.5][i%4]*.6),h,m,turn=q.uniform(-.16,.16),lean=q.uniform(-.05,.03))
def star_balloon(at, r=2.4, mat=None, turn=0, lean=0, tilt=0):
    """A star of foil, filled with air."""
    A=300; K=26; vs=[];fs=[]
    def edge(a): k=(a/6.2832*5)%1; k=abs(k-.5)*2; return r*(.50+.50*k**1.7)
    for side in (1,-1):
        b=len(vs); vs.append((0,-side*r*.40,0))
        for k in range(1,K+1):
            q=k/K
            for i in range(A): a=6.2832*i/A; w=edge(a)*(1+.007*math.sin(i*1.26*1.6)*q**7); h=r*.40*max(0,1-q**2.3)**.62*(1+.05*math.sin(i*.9)*q**3); vs.append((q*w*math.sin(a),-side*h,q*w*math.cos(a)))
        for i in range(A):
            f=(b,b+1+i,b+1+(i+1)%A); fs.append(f if side<0 else f[::-1])
            for k in range(K-1): c=b+1+k*A+i; d=b+1+k*A+(i+1)%A; f=(c,c+A,d+A,d); fs.append(f if side<0 else f[::-1])
    mesh("balloon",vs,fs,mat or foil("#F0BE58",.13,.16,.55),at,(lean,tilt,turn),smooth=True)
def sparkler(foot, tip, reach=2.6, n=130, watts=500, seed=1, burnt=.45):
    """A burning sparkler: a wire, a white-hot point and sparks that fly and split."""
    f,t=Vector(foot),Vector(tip); q=random.Random(seed); d=(t-f).normalized(); tube([tuple(f),tuple(t)],[.06,.06],metal("#8A8276",.5)); tube([tuple(t-d*(t-f).length*burnt),tuple(t)],[.10,.10],plain("#4A4038",.9))
    hot=emissive("#FFE9B8",11); warm=emissive("#FFB24D",5.5); vs=[];fs=[];ix=[]
    def line(a,b,w,k):
        u=(b-a).normalized(); s=u.cross(Vector((.3,.2,1))).normalized()*w; v=u.cross(s).normalized()*w; m=len(vs); vs.extend([a+s,a-s*.5+v,a-s*.5-v,b]); fs.extend([(m,m+1,m+3),(m+1,m+2,m+3),(m+2,m,m+3)]); ix.extend([k]*3)
    for i in range(n):
        z=q.uniform(-1,1); a=q.random()*6.2832; g=math.sqrt(1-z*z); u=Vector((g*math.cos(a),g*math.sin(a),z)); L=reach*(.22+.78*q.random()**1.5); s0=t+u*.12; mid=s0+u*L*.6+Vector((0,0,-.03*L*L)); e=s0+u*L+Vector((0,0,-.10*L*L))
        line(s0,mid,.024,0 if L<reach*.45 else 1); line(mid,e,.018,1)
        if q.random()<.45:
            for k in range(5): w=Vector((q.uniform(-1,1),q.uniform(-1,1),q.uniform(-1,1))).normalized(); line(e,e+w*q.uniform(.12,.42),.016,0 if k%2 else 1)
    mesh("sparks",vs,fs,[hot,warm],index=ix); put(ball(3,lambda x,y,z,s:(x,y,z),1,.15),emissive("#FFF3D6",30),tuple(t)); bulb(tuple(t),"#FFC884",watts,.35)
def cup(at, r=1.6, h=3.6, mat=None):
    m=mat or metal("#C79A4B",.24); return turned(curve([(0,0),(r*.86,0),(r*.92,.15),(r*.80,h*.35),(r*.88,h*.75),(r*1.02,h),(r*.94,h*1.01),(r*.80,h*.72),(r*.70,h*.3),(0,h*.2)],8),m,(*at,.05),steps=72)
def clock(at, R=3.4, turn=0, lean=-.16, face="#FBF3E1", ring="#D9A648"):
    """A round brass clock on two feet. It is twelve."""
    br=metal(ring,.2); ink=plain("#2A1C10",.5); hold=bpy.data.objects.new("clock",None); scene.collection.objects.link(hold); ps=[]
    def add(o): o.parent=hold; ps.append(o); return o
    add(turned(curve([(0,-.9),(R*.98,-.9),(R*1.07,-.6),(R*1.09,.1),(R*1.03,.42),(R*.94,.34),(R*.93,.06)],6),br,(0,0,0),steps=128)); add(slab(round_(R*.94,96),.06,plain(face,.45)))
    for i in range(60):
        big=i%5==0; a=i*.10472; l,w=(R*.13,.075*R/3) if big else (R*.05,.022*R/3); r0=R*.86-l; o=add(slab([(-w,0),(w,0),(w,l),(-w,l)],.03,ink,(r0*math.sin(a),r0*math.cos(a),.07),(0,0,-a)))
    for a,l,w in ((-.035,R*.52,.10),(.03,R*.76,.065)): add(slab([(-w,-R*.12),(w,-R*.12),(w*.9,l*.7),(0,l),(-w*.9,l*.7)],.04,ink,(0,0,.14),(0,0,a)))
    add(slab(round_(R*.055,24),.08,br,(0,0,.18)))
    hold.rotation_euler=(math.pi/2+lean,0,turn); hold.location=(at[0],at[1],R*1.09+.75)
    for sx in (-1,1): tube([(at[0]+sx*R*.52*math.cos(turn),at[1]+sx*R*.52*math.sin(turn),1.25),(at[0]+sx*R*.72*math.cos(turn),at[1]+sx*R*.72*math.sin(turn)-.1,.15)],[.26,.30],br)
    bell=turned(curve([(0,0),(R*.16,0),(R*.18,.12),(R*.12,.42),(R*.05,.62),(R*.07,.86),(0,1.0)],6),br,(at[0],at[1]+.2,R*2.18+.75),steps=40); return hold

# ---------- parts for several festivals ----------
class group:
    """What is made inside `with group(...)` becomes one thing that can be moved, turned and sized."""
    def __init__(self, at=(0,0,0), rot=(0,0,0), s=1): self.at,self.rot,self.s=at,rot,s
    def __enter__(self): self.before=set(bpy.data.objects); return self
    def __exit__(self, *_):
        hold=bpy.data.objects.new("group",None); scene.collection.objects.link(hold)
        for o in set(bpy.data.objects)-self.before-{hold}:
            if not o.parent: o.parent=hold
        hold.location=self.at if len(self.at)==3 else (*self.at,0); hold.rotation_euler=self.rot; hold.scale=(self.s,)*3; self.hold=hold
def smooth3(points, k=8):
    p=[Vector(points[0])]+[Vector(q) for q in points]+[Vector(points[-1])]; r=[]
    for i in range(1,len(p)-2):
        for j in range(k): t=j/k; r.append(.5*((2*p[i])+(p[i+1]-p[i-1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return r+[p[-1]]
def pipe(points, r, mats, paint=None, M=20, closed=False, name="pipe"):
    """A round bar along a line. r is a number or r(t), paint(t, turn) gives the number of the material; t and turn go from 0 to 1."""
    P=[Vector(p) for p in points]; n=len(P); vs=[];fs=[];ix=[]; L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
    t0=(P[1]-P[0]).normalized(); u=t0.orthogonal().normalized()
    for i,p in enumerate(P):
        t=((P[(i+1)%n] if closed or i<n-1 else P[i])-(P[i-1] if closed or i>0 else P[i])).normalized(); u=(u-t*u.dot(t)).normalized(); v=t.cross(u); q=L[i]/L[-1]; R=r(q) if callable(r) else r
        for j in range(M): a=6.2832*j/M; vs.append(p+u*R*math.cos(a)+v*R*math.sin(a))
    for i in range(n if closed else n-1):
        for j in range(M): k=(i+1)%n; fs.append((i*M+j,i*M+(j+1)%M,k*M+(j+1)%M,k*M+j)); ix.append(paint(L[i]/L[-1],j/M) if paint else 0)
    if not closed: fs+=[tuple(range(M-1,-1,-1)),tuple(range((n-1)*M,n*M))]; ix+=[ix[0],ix[-1]]
    return mesh(name,vs,fs,mats,smooth=True,index=ix)
def dough(name, dark, light, bump=.5, scale=10, rough=.75): return material(name,dark,light,rough,.12,bump=bump,bump_scale=scale,patches=1.6)
def plate(at, R=8, mat=None, rim=.09):
    """A flat metal plate with a raised edge."""
    return turned(curve([(0,.30),(R*.84,.30),(R*.90,.42),(R*.965,R*rim+.35),(R,R*rim+.42),(R*1.0,R*rim+.28),(R*.92,.12),(0,.02)],6),mat or metal("#D0A24E",.24),(*at,.04),steps=128)
def leaf(at, L=5, W=1.7, color=("#2E5A2C","#5E8E3E"), rot=0, bend=.10, lift=.1, veins=9, fold=.25, rough=.45, tilt=0):
    """A leaf with a middle rib, lying on the table."""
    N=30; K=9; vs=[];fs=[]
    for i in range(N+1):
        t=i/N; w=W*math.sin(math.pi*min(1,t*.96+.02))**.75*(1-.25*t)
        for k in range(K): u=(k/(K-1)-.5)*2; vs.append((L*t,u*w,lift+fold*abs(u)*w*.5+bend*L*math.sin(math.pi*t)*.5-.05*W*(1-abs(u))**4+.03*W*math.sin(t*veins*6.28-abs(u)*4)))
    for i in range(N):
        for k in range(K-1): a=i*K+k; fs.append((a,a+K,a+K+1,a+1))
    o=mesh("leaf",vs,fs,material("leaf",color[0],color[1],rough,.05,bump=.08,bump_scale=20,patches=.8),(*at,0) if len(at)==2 else at,(0,tilt,rot),smooth=True); return o
def flower(at, s=1, petals=5, color=("#B3142A","#E23A3F"), width=.62, cup=.42, wave=.05, centre="#F2C23A", stamen=0, tilt=(0,0,0), rings=1, seed=1):
    """Any flower with broad petals: hibiscus with a long stamen, jasmine, daisies."""
    q=random.Random(seed); vs=[];fs=[]; K=9;J=8
    for ring in range(rings):
        k0=1-.26*ring
        for i in range(petals):
            a=6.2832*(i+.5*ring)/petals+q.uniform(-.06,.06); ca,sa=math.cos(a),math.sin(a); b=len(vs)
            for j in range(J):
                v=j/(J-1); w=width*k0*math.sin(math.pi*min(1,.09+v*.78))**.75
                for k in range(K): u=(k/(K-1)-.5)*2; r=(.10+v*1.1*k0-(.12*u*u*v)); z=.08+ring*.09+cup*v**1.7+.14*u*u*v+wave*math.sin(u*6+i*2+v*3)*v; x=u*w; vs.append((ca*r-sa*x,sa*r+ca*x,z))
            for j in range(J-1):
                for k in range(K-1): f=b+j*K+k; fs.append((f,f+1,f+K+1,f+K))
    with group(at if len(at)==3 else (*at,.06),tilt,s):
        mesh("flower",vs,fs,material("petals",color[0],color[1],.55,.2,bump=.05,patches=1.1),smooth=True); g=plain(centre,.7)
        if stamen:
            tube([(0,0,.1),(.05,.02,stamen*.5),(.16,.05,stamen)],[.055,.045,.04],plain(color[1],.5))
            for i in range(26): a=q.random()*6.28; h=stamen*(.5+.5*q.random()); put(ball(1,lambda x,y,z,s:(x,y,z),1,.05),g,(.05+.10*h/stamen+.12*math.cos(a),.03+.12*math.sin(a),h))
        else:
            for i in range(16): a=q.random()*6.28; r=.16*math.sqrt(q.random()); put(ball(1,lambda x,y,z,s:(x,y,z),1,.055),g,(r*math.cos(a),r*math.sin(a),.16+.06*q.random()))
def petals(places, mats, size=.6, name="petals", seed=1):
    """Loose petals. places: x, y, number of the material. All in one mesh, so thousands are no trouble."""
    q=random.Random(seed); vs=[];fs=[];ix=[]
    for x,y,m in places:
        a=q.random()*6.2832; s=size*q.uniform(.75,1.25); tx,ty=q.uniform(-.35,.35),q.uniform(-.35,.35); z0=.05+q.random()*.22; b=len(vs); ca,sa=math.cos(a),math.sin(a)
        for u,v,h in ((0,0,0),(.45,-.32,.10),(.95,-.30,.16),(1.15,0,.10),(.95,.30,.16),(.45,.32,.10),(.6,0,.0)): px,py=(u-.6)*s,v*s; vs.append((x+ca*px-sa*py,y+sa*px+ca*py,z0+h*s*.8+tx*px+ty*py))
        fs+=[(b,b+1,b+6),(b+1,b+2,b+6),(b+2,b+3,b+6),(b+3,b+4,b+6),(b+4,b+5,b+6),(b+5,b,b+6)]; ix+=[m]*6
    return mesh(name,vs,fs,mats,smooth=True,index=ix)
def milk_bowl(at, s, glaze_, color=("#F6EBD6","#FFFBF2"), top=(), z=.12, lumps=.16, strands=0):
    """A bowl of something cooked in milk. top: item, x, y, size, turn, as they lie on it."""
    R,H=6.2*s,3.1*s; bowl(R,H,at,glaze_ if not isinstance(glaze_,str) else glaze(glaze_)).location[2]=z; A=90;K=24; vs=[(0,0,0)];fs=[]
    for k in range(1,K+1):
        for i in range(A): a=6.2832*i/A; r=R*.90*k/K; x,y=r*math.cos(a),r*math.sin(a); vs.append((x,y,lumps*fbm((x*.8,y*.8,3),1.6)+.05*fbm((x*2.4,y*2.4,1),2)))
    for i in range(A): fs.append((0,1+i,1+(i+1)%A))
    for k in range(K-1):
        for i in range(A): p=1+k*A+i; q=1+k*A+(i+1)%A; fs.append((p,p+A,q+A,q))
    lvl=z+H*.86; mesh("bowlfill",vs,fs,material("milk",color[0],color[1],.30,.35,bump=.10,bump_scale=6),(*at,lvl),smooth=True); q=random.Random(5)
    v=plain("#F1D9A2",.4)
    for i in range(strands):
        a=q.random()*6.28; r=R*.78*math.sqrt(q.random()); x,y=r*math.cos(a),r*math.sin(a); b=q.random()*6.28; ps=[(at[0]+x+j*.42*math.cos(b+.35*j*q.uniform(-1,1)),at[1]+y+j*.42*math.sin(b+.3*j),lvl+.08+.10*math.sin(j*1.3+i)) for j in range(6)]
        if all(math.hypot(px-at[0],py-at[1])<R*.86 for px,py,_ in ps): tube(ps,[.055]*6,v)
    for it,x,y,k,turn in top: fn,hs,_=ITEMS[it]; put(ball(5,fn,x*3+y,hs*k),MATS[it](),(at[0]+x,at[1]+y,lvl+hs*k*.22),(.1,.1,turn),name="fruit")
    return lvl
def slivers(at, r, n, color=("#E8CFA0","#FFF3DC"), z=3, size=.6, seed=5):
    q=random.Random(seed); m=material("sliver",color[0],color[1],.55,.2,bump=.1)
    for i in range(n): a=q.random()*6.283; d=r*math.sqrt(q.random()); put(ball(3,lambda x,y,z,k:(x,y*.30,z*.14),i,size),m,(at[0]+d*math.cos(a),at[1]+d*math.sin(a),z+.06),(q.uniform(-.2,.2),q.uniform(-.2,.2),q.random()*6.28))
def fairy(points, colors=("#FFC46B",), step=1.5, power=14, r=.17, wire="#2A3326", glow=0):
    """A wire with small lamps, lying on the table."""
    ps=smooth3(points,10); tube([tuple(p) for p in ps[::3]]+[tuple(ps[-1])],[.045]*(len(ps[::3])+1),plain(wire,.6)); ms=[emissive(c,power) for c in colors]; run=0; k=0; me=[]
    for m in ms: b=ball(2,lambda x,y,z,s:(x*.75,y*.75,z*1.25),1,r); b.materials.append(m); me.append(b)
    for a,b in zip(ps,ps[1:]):
        run+=(b-a).length
        if run>=step:
            run=0; o=bpy.data.objects.new("lamp",me[k%len(me)]); scene.collection.objects.link(o); o.location=b+Vector((.1*math.sin(k*2.1),.1*math.cos(k*1.7),.16)); o.rotation_euler=(k*1.3,k*.7,0)
            if glow and k%3==0: bulb(tuple(o.location),colors[k%len(colors)],glow,.2)
            k+=1
def basket_of(item, n, at, spread, k=1): return (item,n,at[0],at[1],spread,k)

# ---------- Christmas ----------
def bauble(at, r=1.1, color="#B3202A", matt=False, turn=(0,0,0)):
    with group(at,turn,r):
        m=foil(color,.34 if matt else .10,.02); lathe([(math.sin(a),-math.cos(a)) for a in np.linspace(0,math.pi,40)],"bauble",m,64); g=metal("#D9A648",.25); turned([(0,.94),(.17,.94),(.18,1.16),(0,1.16)],g,(0,0,0),steps=24)
        bpy.ops.mesh.primitive_torus_add(major_radius=.11,minor_radius=.022,location=(0,0,1.26),rotation=(math.pi/2,0,.3)); bpy.context.object.data.materials.append(g)
def fir_tree(at, h=9, r=3.6, seed=2, lamps=26, baubles=14, star_=True):
    """A small tree for the table, with lamps and baubles."""
    q=random.Random(seed); twig=pine((0,0),5.0,seed=3); me=twig.data; bpy.data.objects.remove(twig); x0,y0=at; tips=[]
    tube([(x0,y0,0),(x0,y0,h*.97)],[.35,.10],material("trunk","#3A2413","#6B4527",.8,0)); z=h*.10
    while z<h*.97:
        t=(z-h*.10)/(h*.87); R=r*(1-t)**.85+.35; n=int(6+9*(1-t))
        for i in range(n):
            a=6.2832*(i+q.random()*.6)/n+z; o=bpy.data.objects.new("twig",me); scene.collection.objects.link(o); o.location=(x0,y0,z+q.uniform(-.15,.15)); o.rotation_euler=(q.uniform(-.5,.5),.30-.65*t+q.uniform(-.1,.1),a); o.scale=(R/5.0*q.uniform(.92,1.12),)*3
            tips.append((x0+R*.93*math.cos(a),y0+R*.93*math.sin(a),z-R*.26*(1-1.6*t)))
        z+=h*.062
    front=[p for p in tips if p[1]<y0+.6*r]; q.shuffle(front)
    lamp=[emissive(c,16) for c in ("#FFD28A","#FFE7B8")]; b=ball(2,lambda x,y,z,s:(x,y,z*1.2),1,.15)
    for i,p in enumerate(front[:lamps]): put(b.copy(),lamp[i%2],p)
    for i,p in enumerate(front[lamps:lamps+baubles]): bauble((p[0],p[1],p[2]-.35),.42,("#B3202A","#D9A648","#E9E0CC")[i%3])
    if star_: slab(star(1.15,.46),.28,foil("#F0BE58",.2,.05),(x0,y0-.1,h+.75),(math.pi/2,0,0),bevel=.08)
def cookie(at, s=1, rot=0, lean=(0,0), points=5):
    """A star of gingerbread with a line of icing."""
    with group(at if len(at)==3 else (*at,.05),(lean[0],lean[1],rot),s):
        o=[(x,y) for x,y in star(1.5,.60,points)]; slab(o,.42,dough("cookie","#7A3F18","#BC7838",.35,14),bevel=.16); ps=smooth3([(x*.80,y*.80,.47) for x,y in o+[o[0]]],3); pipe(ps,.055,plain("#FFF9EE",.45),M=8)
        for x,y in [(0,0)]+[(x*.52,y*.52) for x,y in o[::2]]: put(ball(2,lambda x,y,z,s:(x,y,z*.6),1,.10),plain("#FFF9EE",.45),(x,y,.44))
def candy_cane(at, rot=0, s=1, r=.36):
    ps=[(0,0,0),(0,2,0),(0,4,0),(0,5.6,0)]+[(1.25-1.25*math.cos(a),5.6+1.25*math.sin(a),0) for a in np.linspace(.25,math.pi*1.02,9)]
    o=pipe(smooth3(ps,12),r,[shiny("#F7F1E6",.2,.6),shiny("#B5121F",.2,.6)],lambda t,a:1 if (t*9+a)%1<.42 else 0,M=36); o.location=(*at,r+.05); o.rotation_euler[2]=rot; o.scale=(s,)*3; return o
def fruit_cake(at, s=.62, z=.05, stand=2.2, snow=True):
    """The plum cake: one piece is taken out, so that the fruit inside shows."""
    with group((*at,z),(0,0,0),s):
        zz=stand/s
        turned(curve([(0,0),(4.6,0),(4.8,.3),(1.6,.8),(1.1,1.6),(1.2,zz-.5),(8.6,zz),(9.8,zz+.25),(10.2,zz+.75),(10.3,zz+.55),(9.8,zz-.15),(1.5,zz-.75),(0,zz-.75)],6),glaze("#EFE6D6"),(0,0,0),steps=128)
        turned([(0,zz+.02),(9.2,zz+.02),(9.2,zz+.06),(0,zz+.06)],glaze("#EFE6D6"),(0,0,0),steps=96)
        a0=-math.pi/2+.25; a1=a0+2*math.pi-1.0; R=7.0;H=4.6; prof=curve([(R*.93,0),(R*.99,.5),(R,1.6),(R*.985,H*.78),(R*.92,H*.95),(R*.70,H*1.06),(R*.35,H*1.13),(0,H*1.15)],8); n=len(prof); st=150; vs=[];fs=[]
        for i in range(st+1):
            a=a0+(a1-a0)*i/st
            for r,h in prof: d=1+.018*fbm((math.cos(a)*2,math.sin(a)*2,h*.5),1.4) if r>0 else 1; vs.append((r*d*math.cos(a),r*d*math.sin(a),h+(.10*fbm((r*math.cos(a)*.5,r*math.sin(a)*.5,9),1.3) if h>H*.8 else 0)))
        for i in range(st):
            for k in range(n-1): p=i*n+k; fs.append((p,p+n,p+n+1,p+1))
        base=zz+.1; mesh("cake",vs,fs,material("crust","#5A2A10","#B5702F",.80,.04,bump=1.0,bump_scale=9,patches=2.6),(0,0,base),smooth=True)
        crumb=material("crumb","#C98E48","#EBC285",.9,.12,bump=1.0,bump_scale=5,patches=2.4); q=random.Random(3); ch=MATS["cherry"](); wa=MATS["kernel"](); al=MATS["almond"]()
        for a in (a0,a1):
            ca,sa=math.cos(a),math.sin(a); b0=0 if a==a0 else st*n; mesh("cut",[vs[b0+k] for k in range(n)]+[(0,0,0)],[tuple(range(n+1))],crumb,(0,0,base)); got=[]
            while len(got)<9:
                r=.8+q.random()*(R-1.8); h=.7+q.random()*(H-1.4)
                if all(math.hypot(r-u,h-v)>1.25 for u,v in got): got.append((r,h)); c=len(got)%3; put(ball(5,kernel if c==0 else cherry,r*3,(.62 if c==0 else .58)),wa if c==0 else ch,(r*ca,r*sa,h+base),(q.random()*6,q.random()*6,q.random()*6),name="fruit")
        zt=lambda r: base+H*(1.15-.26*(r/R)**2.2)
        for ring,n0 in ((5.5,17),(3.6,11),(1.7,5)):
            for i in range(n0):
                a=6.283*i/n0+ring; gap=(a-a1)%(2*math.pi)
                if gap<1.0+.9/ring or gap>2*math.pi-.9/ring: continue
                k=(i+int(ring))%3; fn,hs,_=ITEMS[("kernel","cherry","almond")[k]]; hs*=(.84,.86,.80)[k]; put(ball(5,fn,i*2.3+ring,hs),(wa,ch,al)[k],(ring*math.cos(a),ring*math.sin(a),zt(ring)+hs*(.18,.30,.10)[k]),(.12*q.random(),.12*q.random(),q.random()*6.28),name="fruit")
        if snow: # icing sugar
            ps=[];
            for i in range(700):
                a=a0+.05+(a1-a0-.1)*q.random(); r=R*.97*math.sqrt(q.random()); ps.append((r*math.cos(a),r*math.sin(a),zt(r)+.03))
            b=ball(1,lambda x,y,z,s:(x,y,z*.5),1,.06); m=plain("#FFFFFF",.9); b.materials.append(m)
            for p in ps: o=bpy.data.objects.new("sugar",b); scene.collection.objects.link(o); o.location=p; k=q.uniform(.6,1.9); o.scale=(k,k,k)

# ---------- Lohri ----------
def peanut(x,y,z,s):
    a=math.atan2(z,y); w=.50*(1-.30*math.exp(-((x-.06)/.30)**2))*(1+.10*x); bend=.10*math.cos(x*1.6)
    d=1+.05*abs(math.sin(a*5+.5*math.sin(x*5+s)))-.05*abs(math.sin(x*11+.4*math.sin(a*3)+s))+.03*fbm((x+s,y,z),3); return (x*1.02,y*w*d+bend,z*w*d)
LOBES={}
def popcorn(x,y,z,s):
    k=round(s*3)
    if k not in LOBES: q=random.Random(k+4); LOBES[k]=[(Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,.8))).normalized()*q.uniform(.38,.62),q.uniform(.34,.52)) for i in range(9)]
    u=Vector((x,y,z)).normalized(); r=.42
    for c,R in LOBES[k]:
        t=u.dot(c); h=t*t-c.length_squared+R*R
        if h>0: r=max(r,t+math.sqrt(h))
    r*=1+.05*fbm((x*2+s,y*2,z*2),2); return (u.x*r,u.y*r,u.z*r*.92)
def rewri(x,y,z,s): d=1+.05*fbm((x*2+s,y*2,z),2.4); return (x*d,y*d,z*.34*d)
def sesame_ball(x,y,z,s): d=1+.045*fbm((x*2+s,y*2,z*2),2.2); return (x*d,y*d,z*d*.94)
ITEMS.update(peanut=(peanut,1.65,58),popcorn=(popcorn,1.15,64),rewri=(rewri,.80,60),laddoo=(sesame_ball,1.45,13),raisin=(cherry,.62,60))
MATS.update(peanut=lambda:material("peanut","#A9743A","#E2BC83",.8,.05,bump=.55,bump_scale=7,patches=2.0),popcorn=lambda:material("popcorn","#E9C987","#FFFAEC",.75,.3,bump=.25,bump_scale=9,patches=1.0),
    rewri=lambda:material("rewri","#D9BE8A","#FBF1DA",.42,.2,coat=.25,bump=.9,bump_scale=16,patches=2.2),laddoo=lambda:material("laddoo","#9C6428","#E6C08A",.7,.1,bump=1.0,bump_scale=13,patches=3.0),raisin=lambda:material("raisin","#4A2A12","#A8702E",.5,.1,bump=.3))
def fire(at, h=9, r=3.2, seed=4, watts=5200):
    """A bonfire: crossed logs, tongues of flame and glowing wood. Made to be seen a little out of focus."""
    q=random.Random(seed); x0,y0=at; w=material("log","#2A1409","#6B4022",.9,0,bump=1.0,bump_scale=5,stretch=(.4,3,3)); glow=emissive("#FF6A1E",6)
    for i in range(9):
        a=6.2832*i/9+q.uniform(-.2,.2); L=r*1.55; lo=Vector((x0+L*math.cos(a),y0+L*math.sin(a)*.8,.3)); hi=Vector((x0+.3*math.cos(a+2.6),y0+.3*math.sin(a+2.6),h*.40+q.random()))
        pipe([lo.lerp(hi,t) for t in np.linspace(0,1,8)],lambda t:.62-.12*t,[w,glow],lambda t,a:1 if t>.72 and (a*7+t*9)%1<.35 else 0,M=14)
    def burning(low, mid, high, power, veil):
        """Yellow at the wood, red at the tips, and thin at its edges. Never so bright that it turns white."""
        m=bpy.data.materials.new("fire"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); o=n.new("ShaderNodeOutputMaterial"); e=n.new("ShaderNodeEmission"); t=n.new("ShaderNodeBsdfTransparent"); mix=n.new("ShaderNodeMixShader")
        geo=n.new("ShaderNodeNewGeometry"); sep=n.new("ShaderNodeSeparateXYZ"); l.new(geo.outputs["Position"],sep.inputs[0]); mp=n.new("ShaderNodeMapRange"); mp.inputs[1].default_value=h*.04; mp.inputs[2].default_value=h*1.02; l.new(sep.outputs[2],mp.inputs[0]); c=n.new("ShaderNodeValToRGB"); l.new(mp.outputs[0],c.inputs[0]); c.color_ramp.elements[0].color=rgb(low); c.color_ramp.elements[1].color=rgb(high); k=c.color_ramp.elements.new(.42); k.color=rgb(mid); l.new(c.outputs[0],e.inputs[0])
        st=n.new("ShaderNodeMapRange"); st.inputs[3].default_value=power; st.inputs[4].default_value=power*.42; l.new(mp.outputs[0],st.inputs[0]); l.new(st.outputs[0],e.inputs[1])
        lw=n.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value=.5; inv=n.new("ShaderNodeMath"); inv.operation="SUBTRACT"; inv.use_clamp=True; inv.inputs[0].default_value=1; l.new(lw.outputs["Facing"],inv.inputs[1]); pw=n.new("ShaderNodeMath"); pw.operation="POWER"; pw.inputs[1].default_value=1.5; l.new(inv.outputs[0],pw.inputs[0]); mu=n.new("ShaderNodeMath"); mu.operation="MULTIPLY"; mu.inputs[1].default_value=veil; l.new(pw.outputs[0],mu.inputs[0]); l.new(mu.outputs[0],mix.inputs[0]); l.new(t.outputs[0],mix.inputs[1]); l.new(e.outputs[0],mix.inputs[2]); l.new(mix.outputs[0],o.inputs[0]); return m
    outer=burning("#FF8A1E","#F2560C","#A81A04",1.5,.62); inner=burning("#FFD98A","#FFAA32","#F0640E",3.0,.72)
    def tongue(x,y,z,H,W,mat,s):
        vs=[];fs=[]; N=40;M=18
        for j in range(N):
            f=j/(N-1); R=W*(math.sin(math.pi*min(1,f**.8*.90+.07))**.9)*(1-.62*f)+.004; sx=.34*r*f*noise.noise(Vector((s,f*2.4,0)))*3; sy=.16*r*f*noise.noise(Vector((s+4,f*2.4,0)))*3
            for g in range(M): b=6.2832*g/M; k=1+.45*noise.noise(Vector((math.cos(b)*.8+s,math.sin(b)*.8,f*3.2))); vs.append((sx+R*k*math.cos(b),sy+R*k*math.sin(b),f*H))
        for j in range(N-1):
            for g in range(M): u=j*M+g; v=j*M+(g+1)%M; fs.append((u,v,v+M,u+M))
        mesh("flame",vs,fs,mat,(x,y,z),smooth=True)
    for i in range(34):
        a=q.random()*6.28; d=r*.80*math.sqrt(q.random()); H=h*(1.10-.62*d/r)*q.uniform(.50,1.06); tongue(x0+d*math.cos(a),y0+d*math.sin(a)*.7+.6,.4+.8*q.random(),H,r*q.uniform(.15,.30),outer,q.random()*30)
    for i in range(13): a=q.random()*6.28; d=r*.42*math.sqrt(q.random()); tongue(x0+d*math.cos(a),y0+d*math.sin(a)*.6-.5,.3+.5*q.random(),h*q.uniform(.26,.56),r*q.uniform(.12,.20),inner,q.random()*30)
    bulb((x0,y0-1.5,h*.55),"#FF8A3C",watts,1.6); bulb((x0-1,y0-3.4,h*.25),"#FFB05A",watts*.35,1.0)
def sparks(n, box_, seed=6, colors=("#FFB24A","#FF7A2A"), size=.06):
    q=random.Random(seed); ms=[emissive(c,2.6) for c in colors]
    for i in range(n): p=[q.uniform(a,b) for a,b in box_]; put(ball(1,lambda x,y,z,s:(x,y,z),1,size*q.uniform(.5,1.6)),ms[i%len(ms)],p,name="spark")

# ---------- Makar Sankranti and Pongal ----------
def paper_kite(at, s=5, a="#C2452D", b="#F0B64A", rot=0, lean=(0,0), tail=True, design=0, bend=.10):
    """A patang: a square of thin paper on its corner, with a straight and a bent stick."""
    N=48; vs=[];fs=[];ix=[]; ms=[material("paper",a,a,.62,.12,bump=.10,bump_scale=3),material("paper",b,b,.62,.12,bump=.10,bump_scale=3)]
    P=lambda i,j: ((lambda p,q:((p-q)/2*.94*s,(p+q)/2*s))(i/N*2-1,j/N*2-1))
    H=lambda x,y: bend*s*(1-(x/s)**2)*1.0+.02*s*math.sin(y*1.7)
    for i in range(N+1):
        for j in range(N+1): x,y=P(i,j); vs.append((x,y,H(x,y)))
    def pick(x,y):
        d=abs(x)/.94+abs(y)
        if design==0: return 1 if (y>0)==(d>.5) else 0
        if design==1: return 1 if d<.375 or .5834<d<.7083 else 0
        if design==2: return 1 if (x>0)==(y>0) else 0
        return 1 if d>.625 else 0
    for i in range(N):
        for j in range(N):
            a_,b_,c_,d_=i*(N+1)+j,(i+1)*(N+1)+j,(i+1)*(N+1)+j+1,i*(N+1)+j+1
            for f,(u,v) in ((((a_,b_,c_),(2/3,1/3)),((a_,c_,d_),(1/3,2/3))) if i==j else (((a_,b_,d_),(1/3,1/3)),((b_,c_,d_),(2/3,2/3)))): fs.append(f); x,y=P(i+u,j+v); ix.append(pick(x/s,y/s))
    with group(at,(lean[0],lean[1],rot)):
        mesh("kite",vs,fs,ms,index=ix,smooth=True); w=plain("#B98A52",.6)
        tube([(0,-s,H(0,-s)+.06),(0,0,H(0,0)+.07),(0,s,H(0,s)+.06)],[.018*s]*3,w); tube([(-.94*s,0,H(-.94*s,0)+.06),(-.55*s,.40*s,H(-.55*s,.4*s)+.07),(0,.56*s,H(0,.56*s)+.08),(.55*s,.40*s,H(.55*s,.4*s)+.07),(.94*s,0,H(.94*s,0)+.06)],[.014*s]*5,w)
        if tail: mesh("tail",[(0,-s*.96,.1*s*bend+.1),(-.24*s,-s*1.30,.05),(.24*s,-s*1.30,.05)],[(0,1,2)],ms[1]); [mesh("strip",[(x-.05*s,-s*1.28,.06),(x+.03*s,-s*1.28,.06),(x+.05*s+.05*s*math.sin(x*3),-s*1.62,.10),(x-.03*s+.05*s*math.sin(x*3),-s*1.62,.04)],[(0,1,2,3)],ms[k%2]) for k,x in enumerate(np.linspace(-.18*s,.18*s,5))]
def spool(at, rot=0, thread="#D81E6A", s=1):
    """The wooden reel with the kite's thread."""
    with group((*at,2.0*s),(math.pi/2,0,rot),s):
        w=wood("#7A4A22","#C08A52",1.2,(2,2,.5)); turned([(0,-5.2),(.42,-5.2),(.46,-4.9),(.36,-2.4),(1.0,-2.35),(1.95,-2.3),(2.0,-2.1),(1.95,-1.9),(1.1,-1.85),(1.1,1.85),(1.95,1.9),(2.0,2.1),(1.95,2.3),(1.0,2.35),(.36,2.4),(.46,4.9),(.42,5.2),(0,5.2)],w,(0,0,0),steps=64)
        turned([(1.0,-1.86)]+[(1.62+.045*(i%2)+.10*math.sin(i*.11),-1.84+i*.046) for i in range(81)]+[(1.0,1.86)],material("thread",thread,thread,.6,.05,bump=.2,bump_scale=30),(0,0,0),steps=80)
def cane(points, r=.72, color=("#5A2338","#8C4A55"), knot=2.6):
    """Sugar cane: a stalk with rings."""
    ps=smooth3(points,16); L=sum((b-a).length for a,b in zip(ps,ps[1:])); n=max(2,int(L/knot)); return pipe(ps,lambda t:r*(1+.16*math.exp(-(((t*n)%1-.5)/.05)**2)-.05*abs(((t*n)%1)-.5)),[material("cane",color[0],color[1],.38,.03,coat=.25,bump=.1,stretch=(1,1,1),patches=.7),plain("#D9C79A",.6)],lambda t,a:1 if abs((t*n)%1-.5)<.035 else 0,M=28)

# ---------- Republic Day, Independence Day ----------
def pinwheel(at, r=3, colors=("#E8781E","#FFFDF6","#2F7A44","#FFFDF6"), stick=6, rot=0, lean=(0,0), turn=.3):
    """A paper wheel on a stick, as sold at every corner before the parades."""
    with group(at,(lean[0],lean[1],rot)):
        for b in range(4):
            vs=[];fs=[]; U=16;V=16; a0=b*math.pi/2+turn
            for i in range(U+1):
                for j in range(V+1): u,v=i/U,j/V; a=a0+v*1.52; R=r*(1-.52*v**1.3); vs.append((u*R*math.cos(a),u*R*math.sin(a),.12+.34*r*u*(1-.35*u)*math.sin(math.pi*min(1,v*1.02))**1.1))
            for i in range(U):
                for j in range(V): k=i*(V+1)+j; fs.append((k,k+V+1,k+V+2,k+1))
            o=mesh("blade",vs,fs,material("paper",colors[b],colors[b],.55,.10,bump=.03),smooth=True)
        put(ball(3,lambda x,y,z,s:(x,y,z*.6),1,.24*r/3),metal("#D9A648",.2),(0,0,.45*r/3+.2)); tube([(0,0,-.05),(0,-stick,-.05)],[.13,.13],plain("#E8D8B8",.6))

# ---------- Ramadan and Eid ----------
def crescent(at, R=3.6, open_=.42, thick=.55, mat=None, turn=0, lean=0, stand=True, star_=True):
    """A new moon of brass on a foot, with a star in it."""
    g=mat or metal("#E0B052",.18); off=R*.34; ri=R*.80; a0=open_; pts=[(R*math.cos(a),R*math.sin(a)) for a in np.linspace(a0,6.2832-a0,90)]
    x1,y1=pts[-1]; b0=math.atan2(y1,x1-off); r1=math.hypot(x1-off,y1); inner=[(off+r1*math.cos(a),r1*math.sin(a)) for a in np.linspace(b0,-6.2832-b0+0,2)]
    b1=math.atan2(pts[0][1],pts[0][0]-off); inner=[(off+r1*math.cos(a),r1*math.sin(a)) for a in np.linspace(2*math.pi+b0 if b0<0 else b0,b1,80)][1:-1]
    with group((at[0],at[1],(at[2] if len(at)>2 else 0)+R+(1.4 if stand else 0)),(math.pi/2+lean,0,turn)):
        slab(pts+inner,thick,g,(0,0,-thick/2),(0,0,.5),bevel=.13)
        if star_: slab(star(R*.26),thick*.7,g,(R*.42,R*.16,-thick*.35),(0,0,.1),bevel=.08)
        if stand: tube([(0,-R*.97,0),(0,-R-1.0,0)],[.26,.22],g)
    if stand: turned(curve([(0,0),(1.7,0),(1.75,.25),(.9,.5),(.35,.9),(.3,1.5),(0,1.5)],6),g,(at[0],at[1],.05),steps=48)

# ---------- Herath ----------
def pot(at, s=1, mat=None, fill=None, shells=0, seed=3):
    """A round pot with a narrow neck. With `fill` it holds water, and walnuts in their shells when asked."""
    m=mat or metal("#C98B45",.26); o=turned(curve([(0,.1),(1.7,.1),(2.2,.0),(2.0,.35),(3.4,1.6),(3.9,3.1),(3.3,4.6),(2.4,5.4),(2.35,5.9),(3.1,6.5),(3.2,6.6),(3.0,6.5),(2.2,5.8),(2.1,5.2),(3.0,4.4),(3.5,3.1),(3.0,1.8),(1.6,.6),(0,.5)],7),m,(*at,.05),steps=128); o.scale=(s,)*3; q=random.Random(seed)
    if fill: w=lathe([(0,5.55*s),(2.2*s,5.55*s)],"part",clear(fill,0,1.33),48); w.location=(*at,.05)
    for i in range(shells): a=6.28*i/max(1,shells-1); r=0 if i==0 else 1.25*s; put(ball(6,walnut,i*7.3,1.15*s**.5),MATS["walnut"](),(at[0]+r*math.cos(a),at[1]+r*math.sin(a),5.6*s),(q.random()*6,q.random()*6,q.random()*6),name="fruit")
    return o

# ---------- Baisakhi ----------
def wheat_mesh(seed=1, L=11):
    q=random.Random(seed); vs=[];fs=[];ix=[]
    def blob(c,d,l,w,k):
        d=Vector(d).normalized(); u=d.orthogonal().normalized(); v=d.cross(u); b=len(vs); R=[(0,.02),(.18,.75),(.45,1),(.75,.72),(1,.03)]
        for t,r in R:
            for j in range(7): a=6.2832*j/7; vs.append(Vector(c)+d*l*t+(u*math.cos(a)+v*math.sin(a))*w*r)
        for i in range(4):
            for j in range(7): fs.append((b+i*7+j,b+i*7+(j+1)%7,b+i*7+7+(j+1)%7,b+i*7+7+j)); ix.append(k)
    def line(a,b,w,k): a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized()*w; v=d.cross(u); m=len(vs); vs.extend([a+u,a-u*.5+v*.8,a-u*.5-v*.8,b]); fs.extend([(m,m+1,m+3),(m+1,m+2,m+3),(m+2,m,m+3)]); ix.extend([k]*3)
    bow=lambda t:Vector((t*L,.35*math.sin(t*2.2+seed),.06*L*math.sin(t*2.6))); S=[bow(i/12*.72) for i in range(13)]
    for a,b in zip(S,S[1:]):
        d=(b-a).normalized(); u=d.orthogonal().normalized()*.075; v=d.cross(u); m=len(vs); vs.extend([a+u,a-u*.5+v*.87,a-u*.5-v*.87,b+u,b-u*.5+v*.87,b-u*.5-v*.87]); fs.extend([(m,m+1,m+4,m+3),(m+1,m+2,m+5,m+4),(m+2,m,m+3,m+5)]); ix.extend([1]*3)
    e0=.70
    for i in range(11):
        t=e0+(1-e0)*i/10.5; c=bow(t); d=(bow(t+.02)-c).normalized()
        for k in range(4):
            a=k*math.pi/2+i*.8; side=(d.orthogonal().normalized()*math.cos(a)+d.cross(d.orthogonal().normalized())*math.sin(a)); g=d*1.0+side*.42; blob(c+side*.13,g,.92,.19,0); line(c+side*.2+g.normalized()*.8,c+side*.2+g.normalized()*q.uniform(2.4,3.6),.018,1)
    blob(bow(1.0),(bow(1.02)-bow(1.0)),.9,.17,0); me=bpy.data.meshes.new("wheat"); me.from_pydata([tuple(v) for v in vs],[],fs); me.shade_smooth()
    me.materials.append(material("grain","#B8782A","#F0C468",.55,.12,bump=.12,patches=1.2)); me.materials.append(plain("#D9AE58",.6)); me.polygons.foreach_set("material_index",ix); return me
def wheat(places, seed=1, L=11):
    """places: x, y, z, turn, upward tilt."""
    ms=[wheat_mesh(seed+i,L) for i in range(3)]; q=random.Random(seed)
    for i,(x,y,z,a,up) in enumerate(places): o=bpy.data.objects.new("wheat",ms[i%3]); scene.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(q.random()*6.28 if up<.2 else 0,-up,a)
def sheaf(at, rot=0, n=34, L=11.5, seed=1, tie="#C2252D", open_=.40, z=1.2):
    """Stalks that are tied together a third of the way up, so the ears fan out."""
    ms=[wheat_mesh(seed+i,L) for i in range(3)]; q=random.Random(seed); k=.36
    for i in range(n):
        a=6.2832*q.random(); r=math.sqrt(q.random()); oy,oz=.95*r*math.cos(a),.85*r*math.sin(a); yaw=rot+oy*open_+q.uniform(-.05,.05); up=.02+oz*open_*.45+q.uniform(-.02,.03)
        d=Vector((math.cos(up)*math.cos(yaw),math.cos(up)*math.sin(yaw),math.sin(up))); p=Vector((at[0]-oy*math.sin(rot),at[1]+oy*math.cos(rot),z+oz))-d*L*(k+q.uniform(-.13,.10))
        o=bpy.data.objects.new("wheat",ms[i%3]); scene.collection.objects.link(o); o.location=p; o.rotation_euler=(q.uniform(-.5,.5),-up,yaw)
    b=turned(curve([(1.0,-.55),(1.12,-.5),(1.08,0),(1.12,.5),(1.0,.55)],6),shiny(tie,.35,.3),(*at,z),(0,math.pi/2,rot),steps=48)
def dhol(at, rot=0, s=1, body=("#8C1F1A","#C2452D"), rope="#F6EBD2"):
    """The barrel drum of Baisakhi, lying on its side."""
    with group((at[0],at[1],3.05*s),(0,0,rot),s):
        with group((0,0,0),(0,math.pi/2,0)):
            b=turned(curve([(2.35,-4),(2.8,-2.6),(3.05,-.6),(3.05,.6),(2.8,2.6),(2.3,4)],10),material("drum",body[0],body[1],.35,0,coat=.4,bump=.1,stretch=(3,3,.4)),(0,0,0),steps=96)
            for z,r in ((-4.0,2.42),(4.0,2.38)): turned(curve([(0,z*1.03),(r*.9,z*1.03),(r*1.03,z*1.0),(r*1.05,z*.95),(r*1.0,z*.92)],6),material("skin","#D9C09A","#F7EAD0",.6,.15,bump=.1),(0,0,0),steps=72); bpy.ops.mesh.primitive_torus_add(major_radius=r*1.05,minor_radius=.13,location=(0,0,z*.93)); bpy.context.object.data.materials.append(plain("#7A4A22",.6))
            ro=plain(rope,.8); n=11
            for i in range(n):
                a,b_=6.2832*i/n,6.2832*(i+.5)/n; c=6.2832*(i+1)/n; f=lambda an,z,r:(r*math.cos(an),r*math.sin(an),z); tube([f(a,-3.7,2.55),f((a+b_)/2,0,3.16),f(b_,3.7,2.5)],[.075]*3,ro); tube([f(b_,3.7,2.5),f((b_+c)/2,0,3.16),f(c,-3.7,2.55)],[.075]*3,ro)
def tassel(at, color="#E0A21E", s=1, rot=(0,0,0)):
    with group(at,rot,s):
        m=material("yarn",color,color,.85,.05,bump=.6,bump_scale=20); put(ball(3,lambda x,y,z,k:(x,y,z),1,.42),m,(0,0,0)); q=random.Random(4)
        for i in range(34): a=q.random()*6.28; r=.34*math.sqrt(q.random()); tube([(r*math.cos(a)*.5,r*math.sin(a)*.5,-.2),(r*1.2*math.cos(a),r*1.2*math.sin(a),-1.2),(r*1.7*math.cos(a),r*1.7*math.sin(a),-2.1-.2*q.random())],[.05]*3,m)

# ---------- Raksha Bandhan ----------
def rakhi(at, s=1, a="#B5172E", b="#E7B548", gem="#1F7A5A", rot=0, thread=9, seed=1, lift=.08):
    """A rakhi: petals of silk, beads, a stone, and the thread that goes round the wrist."""
    q=random.Random(seed); g=metal("#E0AF4C",.22)
    with group((*at,lift) if len(at)==2 else at,(0,0,rot),s):
        for k in (-1,1):
            ps=[(k*(1.4+i*thread/9),.5*math.sin(i*.9+seed+k),.10+.05*math.sin(i*1.7)) for i in range(10)]
            for d,c in ((-.10,a),(.10,b)): tube([(x,y+d*math.cos(i*2.2),z+.05*math.sin(i*2.2)) for i,(x,y,z) in enumerate(ps)],[.11]*10,material("yarn",c,c,.8,.05,bump=.5,bump_scale=22))
            for i in (1,2,4): put(ball(3,lambda x,y,z,k:(x,y,z),1,.24 if i>1 else .30),g if i%2 else shiny(gem,.15),(ps[i][0]-k*.4,(ps[i][1]+ps[i-1][1])/2,.26))
        for ring,(n,R,r,c) in enumerate(((14,1.62,.44,a),(14,1.20,.36,b))):
            m=material("silk",c,c,.5,.12,bump=.3,bump_scale=12)
            for i in range(n): an=6.2832*(i+.5*ring)/n; put(ball(3,lambda x,y,z,k:(x*1.25,y*.62,z*.42),1,r),m,(R*math.cos(an),R*math.sin(an),.18+.14*ring),(0,-.25,an))
        turned(curve([(0,.62),(.8,.60),(1.02,.44),(1.05,.2)],6),shiny(a,.3,.4),(0,0,0),steps=48)
        for i in range(18): an=6.2832*i/18; put(ball(2,lambda x,y,z,k:(x,y,z),1,.115),g,(.92*math.cos(an),.92*math.sin(an),.56))
        put(ball(4,lambda x,y,z,k:(x,y,z*.55),1,.50),shiny(gem,.05),(0,0,.62));
        for i in range(8): an=6.2832*i/8; put(ball(2,lambda x,y,z,k:(x,y,z),1,.10),shiny("#F7F1E6",.1),(.64*math.cos(an),.64*math.sin(an),.66))

# ---------- Janmashtami ----------
def matki(at, s=1, clay=("#9C4A22","#D07A44"), paint=("#FFF4DE","#1F7F8C"), butter=True, seed=2):
    """A painted clay pot, full of white butter."""
    prof=curve([(0,.1),(1.6,.1),(2.1,.0),(3.6,1.3),(4.35,3.1),(3.9,4.9),(2.8,6.0),(2.5,6.5),(2.7,7.0),(3.45,7.45),(3.55,7.65),(3.3,7.6),(2.4,7.0),(2.2,6.4),(2.6,5.8),(0,5.0)],8)
    with group((*at,.05),(0,0,0),s):
        turned(prof,material("clay",clay[0],clay[1],.7,.02,bump=.25,bump_scale=7),(0,0,0),steps=128); rad=lambda z:max(r for r,h in prof if abs(h-z)<.28); ms=[plain(c,.7) for c in paint]
        dot=[ball(2,lambda x,y,z,k:(x,y,z*.4),1,1) for _ in ms]; [d.materials.append(m) for d,m in zip(dot,ms)]
        def dab(a,z,r,k): R=rad(z)+.02; o=bpy.data.objects.new("dab",dot[k]); scene.collection.objects.link(o); o.location=(R*math.cos(a),R*math.sin(a),z); o.scale=(r,)*3; o.rotation_euler=(0,math.pi/2-(3.3-z)*.22,a)
        for i in range(26): a=6.2832*i/26; dab(a,4.95,.16,0); dab(a,1.75,.16,0); dab(a+.12,3.3+.55*math.cos(i*math.pi/2),.17,i%2)
        for i in range(13):
            a=6.2832*i/13; dab(a,3.3,.36,1);
            for k in range(6): b=6.2832*k/6; dab(a+.15*math.cos(b),3.3+.62*math.sin(b),.13,0)
        for z,k in ((5.35,0),(1.45,0)): bpy.ops.mesh.primitive_torus_add(major_radius=rad(z)+.0,minor_radius=.07,major_segments=96,location=(0,0,z)); bpy.context.object.data.materials.append(ms[k])
        if butter:
            m=material("butter","#FFF6E0","#FFFEF9",.36,.4,bump=.05,bump_scale=4); q=random.Random(seed)
            def heap(x,y,z,k):
                a=math.atan2(y,x); h=max(0,z); w=1+.07*math.sin(a*5+h*5.5)*(1-h)+.10*fbm((x+k,y,z),1.2); return (x*w,y*w,(z*1.05+.05*math.sin(a*5+h*5.5)) if z>0 else z*.35)
            put(ball(6,heap,seed,2.75),m,(0,0,7.2)); put(ball(5,lambda x,y,z,k:(x*(1+.12*fbm((x+k,y,z),1.4))*(1-.35*max(0,z)),y*(1+.12*fbm((x,y+k,z),1.4))*(1-.35*max(0,z)),z*1.15),3,.95),m,(.3,.1,9.9),(.3,.2,0))
            for a,l,w in ((-2.2,1.5,.40),(-1.72,2.3,.46),(-1.15,1.2,.40),(-.62,1.8,.42)):
                ps=[(3.05*math.cos(a),3.05*math.sin(a),7.75),(3.62*math.cos(a),3.62*math.sin(a),7.55),(3.50*math.cos(a),3.50*math.sin(a),7.0),(3.02*math.cos(a),3.02*math.sin(a),6.4)]
                if l>1.4: ps+=[(3.15*math.cos(a),3.15*math.sin(a),5.8)]
                if l>2: ps+=[(3.62*math.cos(a),3.62*math.sin(a),5.2)]
                pipe(smooth3(ps,8),lambda t,w=w:w*(1.05-.35*math.sin(t*3.1)+.35*t**4),m,M=16); put(ball(3,lambda x,y,z,k:(x,y,z*1.15),1,w*1.12),m,ps[-1])
def peacock_feather(at, L=15, rot=0, tilt=(0,0), seed=1, bend=1.2):
    """A tail feather: a stem, fine green barbs and the eye."""
    q=random.Random(seed); cols=["#1F6B4A","#2F8C5E","#8A7A2E","#1E7F86","#4FA36B"]; ms=[]
    for c in cols: m=metal(c,.38); m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value=.55; ms.append(m)
    c=lambda t:Vector((L*t,bend*math.sin(t*2.4),.12+.35*math.sin(t*math.pi))); vs=[];fs=[];ix=[]
    def barb(p,d,l,w,k,droop):
        d=Vector(d).normalized(); s=Vector((-d.y,d.x,0)).normalized()*w; b=len(vs); q1=p+d*l*.55+Vector((l*.10,0,.05)); q2=p+d*l+Vector((l*.28,0,-droop)); vs.extend([p+s,p-s,q1+s*1.2,q1-s*1.2,q2]); fs.extend([(b,b+1,b+3,b+2),(b+2,b+3,b+4)]); ix.extend([k,k])
    n=150
    for i in range(n):
        t=.10+.86*i/n; p=c(t); l=(.7+2.1*min(1,t*1.7))*(1 if t<.80 else 1.15-(t-.80)*2.4)
        for side in (-1,1): a=(1.15-.75*t)*side+q.uniform(-.09,.09); barb(p,(math.cos(a),math.sin(a),.05*q.uniform(-1,1)),l*q.uniform(.85,1.12),.045,q.choice([0,0,1,1,2,4]),.05)
    with group(at if len(at)==3 else (*at,.05),(tilt[0],tilt[1],rot)):
        mesh("feather",vs,fs,ms,index=ix); tube([tuple(c(t)) for t in np.linspace(0,.96,9)],[.12-.09*t for t in np.linspace(0,1,9)],plain("#E9DDBE",.5)); e=c(.90)
        def eye(rx,ry,z,col,dx=0,notch=0,rough=.3):
            m=metal(col,rough); m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value=.6; pts=[]
            for i in range(48): a=6.2832*i/48; k=1-notch*math.exp(-((abs(a-math.pi))/.45)**2); pts.append((dx+rx*k*math.cos(a)*(1.12 if math.cos(a)<0 else 1),ry*k*math.sin(a)))
            slab(pts,.03,m,(e.x,e.y,e.z+z),(0,0,0))
        eye(2.05,1.55,.10,"#7C8A2E"); eye(1.75,1.28,.14,"#B8862E"); eye(1.38,1.02,.18,"#1F8C8A",.05); eye(.92,.74,.22,"#14265E",.16,.30)
def flute(at, L=17, rot=0, r=.62, wood_=("#A9713A","#E0B273"), band="#B5172E"):
    """A bamboo flute with silk bands."""
    ps=[(L*t,0,0) for t in np.linspace(0,1,120)]; o=pipe(ps,r,[material("bamboo",wood_[0],wood_[1],.42,.03,coat=.3,bump=.08,stretch=(.2,2,2)),shiny(band,.3,.3),metal("#E0AF4C",.2)],lambda t,a:1 if any(abs(t-c)<.016 for c in (.05,.20,.30,.93)) else 2 if any(abs(t-c)<.024 for c in (.05,.20,.30,.93)) else 0,M=32); o.location=(*at,r+.04); o.rotation_euler[2]=rot; d=plain("#1C0E06",.9)
    for t in (.12,.42,.50,.58,.66,.74,.82): h=slab(round_(.20 if t>.2 else .27,20),.02,d,(at[0]+L*t*math.cos(rot),at[1]+L*t*math.sin(rot),2*r+.045))

# ---------- Ganesh Chaturthi ----------
def modak(at, s=1, seed=1, color=("#DCC9A2","#F6EAD0")):
    """A steamed dumpling with folds that run up to a point."""
    A=132;K=30; vs=[];fs=[]; prof=curve([(1.15,0),(1.42,.32),(1.46,.72),(1.20,1.22),(.74,1.66),(.34,2.02),(.13,2.40),(.03,2.66)],5); n=len(prof); F=13
    for k,(r,z) in enumerate(prof):
        t=z/2.66
        for i in range(A): a=6.2832*i/A; c=(a*F/6.2832+.35*t+seed*.3)%1; ridge=(1-abs(2*c-1))**.7; w=1-(.17*min(1,t*2.2+.15))*(1-ridge)+.02*noise.noise(Vector((math.cos(a)*2+seed,math.sin(a)*2,z))); vs.append((r*w*math.cos(a),r*w*math.sin(a),z))
    for k in range(n-1):
        for i in range(A): fs.append((k*A+i,k*A+(i+1)%A,(k+1)*A+(i+1)%A,(k+1)*A+i))
    return mesh("modak",vs,fs,material("rice",color[0],color[1],.42,.35,coat=.12,bump=.05,bump_scale=5),at,(0,0,seed*1.7),s,smooth=True)
def modaks(at, s=1.0, z=.4, rows=((9,3.9),(5,2.1)), top=1):
    q=random.Random(3); k=0; first=modak((0,0,-60),1,1); second=modak((0,0,-60),1,4)
    for n,r in rows:
        for i in range(n): a=6.2832*i/n+r; o=bpy.data.objects.new("modak",(first if k%2 else second).data); scene.collection.objects.link(o); o.location=(at[0]+s*r*math.cos(a),at[1]+s*r*math.sin(a),z); o.rotation_euler=(q.uniform(-.08,.08),q.uniform(-.08,.08),q.random()*6); o.scale=(s,)*3; k+=1
    for i in range(4 if top else 0): a=6.2832*i/4+.5; r=1.35 if i<3 else 0; o=bpy.data.objects.new("modak",first.data); scene.collection.objects.link(o); o.location=(at[0]+s*r*math.cos(a*1.33),at[1]+s*r*math.sin(a*1.33),z+s*(1.62 if i<3 else 0)); o.scale=(s,)*3; o.rotation_euler[2]=a
def grass(at, n=26, L=4.5, rot=0, color=("#3F7A2E","#86B552"), tie="#C2252D", seed=1):
    q=random.Random(seed); m=material("grass",color[0],color[1],.5,.1)
    with group((*at,.05),(0,0,rot)):
        for i in range(n): a=q.uniform(-.30,.30); l=L*q.uniform(.7,1.1); h=q.uniform(.05,.5); ribbon([(-1.2-.5*q.random(),-a*2.2,h*.3+.05),(0,a*.4,h+.1),(l*.55,l*.5*a,h+.35),(l,l*1.15*a,h*.6)],.16,m,(math.sin(a)*.3,1,.2))
        tube([(.1,-.55,.2),(.1,0,.85),(.1,.55,.2)],[.10]*3,plain(tie,.7))

# ---------- Onam ----------
def pookalam(at, r0, rings, seed=1, size=.62, dense=7.5):
    """A carpet of petals. rings: outer radius, main colour, second colour, how many points the second makes (0: none)."""
    q=random.Random(seed); mats=[];names={}; places=[]; r=r0
    def m(c):
        if c not in names: names[c]=len(mats); mats.append(material("petal",c,c,.65,.15,bump=.2,bump_scale=9))
        return names[c]
    for R,a,b,points in rings:
        for i in range(int(math.pi*(R*R-r*r)*dense)):
            d=math.sqrt(q.uniform(r*r,R*R)); an=q.random()*6.2832; f=(d-r)/(R-r); inside=points and f<1-abs(((an*points/6.2832)%1)*2-1)
            places.append((at[0]+d*math.cos(an),at[1]+d*math.sin(an),m(b) if inside else m(a)))
        r=R
    return petals(places,mats,size,"pookalam",seed)
def tall_lamp(at, h=9, s=1, flames=5, watts=260):
    """The standing brass lamp of Kerala."""
    m=metal("#D9A443",.2); k=h/9; turned(curve([(0,0),(2.5,0),(2.6,.2),(1.7,.55),(.75,.9),(.42,1.4),(.60,1.8),(.40,2.3),(.36,3.4),(.62,3.8),(.38,4.3),(.36,5.5),(.62,5.9),(.40,6.3),(.55,6.7),(2.05,7.1),(2.25,7.45),(2.1,7.4),(1.0,7.15),(.35,7.2),(.26,8.0),(.5,8.3),(.22,8.7),(0,9.0)],6),m,(*at,.05),steps=96).scale=(s,s,k)
    for i in range(flames): a=6.2832*i/flames-math.pi/2; flame((at[0]+s*1.95*math.cos(a),at[1]+s*1.95*math.sin(a),7.4*k+.05),.62*s,watts/flames*2)

# ---------- Navratri ----------
def dandiya(at, L=17, rot=0, colors=("#D81E6A","#F2B01E","#1E8E8A"), r=.52, z=0, tilt=0, seed=1):
    """A garba stick, wrapped in bright bands."""
    ms=[shiny(c,.35,.4) for c in colors]+[metal("#E7BE62",.2)]; n=len(colors)
    def paint(t,a): k=t*21; return n if k%1<.13 else (int(k)%n if t<.30 or t>.70 else int((t*15+a))%n)
    ps=[(L*t,0,0) for t in np.linspace(0,1,190)]; o=pipe(ps,lambda t:r*(1.0+.35*math.exp(-((t-.012)/.014)**2)+.35*math.exp(-((t-.988)/.014)**2)),ms,paint,M=36); o.location=(*at,r+.05+z); o.rotation_euler=(0,-tilt,rot); e=Vector((at[0]+L*math.cos(rot),at[1]+L*math.sin(rot),.45+z))
    return e
def mirror_work(at, s=1, a="#F2B01E", b="#D81E6A", petals_=8):
    """A round mirror sewn on cloth with bright yarn."""
    x,y=at; turned([(0,.10),(.62,.10),(.66,.04)],metal("#E6ECF2",.03),(x,y,.02),steps=40).scale=(s,)*3
    bpy.ops.mesh.primitive_torus_add(major_radius=.74*s,minor_radius=.11*s,location=(x,y,.08)); bpy.context.object.data.materials.append(plain(a,.8)); m=plain(b,.8); w=plain("#FFF6E2",.8)
    for i in range(petals_): an=6.2832*i/petals_; put(ball(3,lambda p,q,r,k:(p,q*.42,r*.22),1,.46*s),m,(x+1.30*s*math.cos(an),y+1.30*s*math.sin(an),.07),(0,0,an)); put(ball(2,lambda p,q,r,k:(p,q,r*.4),1,.12*s),w,(x+1.62*s*math.cos(an+.39),y+1.62*s*math.sin(an+.39),.07))

# ---------- Karwa Chauth ----------
def full_moon(u, v, r=.17, power=1.35):
    """The moon in the picture at u, v, behind everything."""
    p,t=through(u,v,far=74,above=.97); f=scene.camera.data.view_frame(scene=scene); R=r*(max(q.y for q in f)-min(q.y for q in f))/abs(f[0].z)*t
    m=bpy.data.materials.new("moon"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); o=n.new("ShaderNodeOutputMaterial"); e=n.new("ShaderNodeEmission"); tc=n.new("ShaderNodeTexCoord"); no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=2.3; no.inputs["Detail"].default_value=7; no.inputs["Roughness"].default_value=.55; l.new(tc.outputs["Object"],no.inputs["Vector"]); ramp=n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position=.36; ramp.color_ramp.elements[1].position=.62; ramp.color_ramp.elements[0].color=rgb("#C9A66B"); ramp.color_ramp.elements[1].color=rgb("#FFF1CF"); l.new(no.outputs[0],ramp.inputs[0]); l.new(ramp.outputs[0],e.inputs[0]); e.inputs[1].default_value=power; l.new(e.outputs[0],o.inputs[0])
    q=scene.camera.rotation_euler; mesh("moon",[(x,y,0) for x,y in round_(1,96)],[tuple(range(96))],m,p,q,R).visible_shadow=False
    g=bpy.data.materials.new("halo"); g.use_nodes=True; n=g.node_tree.nodes; l=g.node_tree.links; n.clear(); o=n.new("ShaderNodeOutputMaterial"); e=n.new("ShaderNodeEmission"); e.inputs[0].default_value=rgb("#F2CF8E"); e.inputs[1].default_value=.9; tr=n.new("ShaderNodeBsdfTransparent"); mix=n.new("ShaderNodeMixShader"); tc=n.new("ShaderNodeTexCoord"); ln=n.new("ShaderNodeVectorMath"); ln.operation="LENGTH"; l.new(tc.outputs["Object"],ln.inputs[0]); mr=n.new("ShaderNodeMapRange"); mr.interpolation_type="SMOOTHERSTEP"; mr.inputs[1].default_value=.50; mr.inputs[2].default_value=1; mr.inputs[3].default_value=.38; mr.inputs[4].default_value=0; l.new(ln.outputs["Value"],mr.inputs[0]); l.new(mr.outputs[0],mix.inputs[0]); l.new(tr.outputs[0],mix.inputs[1]); l.new(e.outputs[0],mix.inputs[2]); l.new(mix.outputs[0],o.inputs[0])
    h=mesh("halo",[(x,y,-.002) for x,y in round_(1,96)],[tuple(range(96))],g,p,q,R*1.8); h.visible_shadow=False; h.visible_diffuse=False
    return p
def sieve(at, R=5, lean=.22, turn=0, a="#B5172E", b="#E7B548"):
    """The decorated sieve through which the moon is seen."""
    with group((at[0],at[1],R+.35+(at[2] if len(at)>2 else 0)),(math.pi/2-lean,0,turn)):
        ms=[shiny(a,.35,.4),metal("#E0AF4C",.2)]; turned(curve([(R*.93,-.9),(R*1.0,-.95),(R*1.02,.0),(R*1.0,.95),(R*.93,.9),(R*.92,0),(R*.93,-.9)],5),ms[0],(0,0,0),steps=128)
        for z in (-.8,.8): bpy.ops.mesh.primitive_torus_add(major_radius=R*1.0,minor_radius=.13,major_segments=128,location=(0,0,z)); bpy.context.object.data.materials.append(ms[1])
        for i in range(44): an=6.2832*i/44; put(ball(2,lambda x,y,z,k:(x,y,z),1,.17),ms[1] if i%2 else shiny("#FFF6E2",.1),(R*1.03*math.cos(an),R*1.03*math.sin(an),0));
        g=metal("#D9B26A",.3); vs=[];fs=[]; n=44; w=.028
        for d in (0,1):
            for i in range(1,n): c=(i/n*2-1)*R*.93; L=math.sqrt(max(0,(R*.93)**2-c*c)); b_=len(vs); q=[(c-w,-L,0),(c+w,-L,0),(c+w,L,0),(c-w,L,0)]; vs+=[(x,y,z+.01*d) if d==0 else (y,x,z+.03) for x,y,z in q]; fs.append((b_,b_+1,b_+2,b_+3))
        mesh("net",vs,fs,g)
def spouted_pot(at, s=1, mat=None, rot=0, thread="#C2252D"):
    """The karwa: a small pot with a spout."""
    m=mat or metal("#D9A443",.2)
    with group((*at,.05),(0,0,rot),s):
        turned(curve([(0,.1),(1.5,.1),(1.8,0),(1.5,.4),(2.7,1.5),(3.1,2.8),(2.6,4.0),(1.7,4.6),(1.55,5.0),(1.9,5.5),(2.0,5.6),(1.2,5.75),(.5,6.1),(.2,6.5),(.35,6.8),(0,7.05)],7),m,(0,0,0),steps=96); tube([(2.6,0,2.6),(3.7,0,3.2),(4.3,0,4.3),(4.9,0,5.1)],[.62,.50,.40,.42],m)
        for z in (4.72,4.85,4.98): bpy.ops.mesh.primitive_torus_add(major_radius=1.66,minor_radius=.085,location=(0,0,z)); bpy.context.object.data.materials.append(plain(thread,.8))
