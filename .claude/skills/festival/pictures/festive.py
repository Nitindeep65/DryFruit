# One function for each festival's table. Runs inside draw.py. What stands on them is in props.py.
import os
FAST=bool(os.environ.get("FAST"))      # empty bowls: to try a composition in half a minute
YEAR=os.environ.get("YEAR","2027")
def set_table(spots, colors, z=.12, loose=6, k=1.0, near=-14):
    if FAST:
        for it,x,y,s in spots: bowl(6.2*s,3.1*s,(x,y),glaze(colors.get(it,"#2C4024")) if isinstance(colors.get(it,""),str) else colors[it]).location[2]=z
        return
    for it,x,y,s in spots: c=colors.get(it,"#2C4024"); bowl(6.2*s,3.1*s,(x,y),glaze(c) if isinstance(c,str) else c).location[2]=z
    # Round things roll away, so a fence stands round their bowl while they fall.
    fences=[]
    for it,x,y,s in spots:
        if it in ("laddoo","walnut"): r=6.2*s*.90; f=lathe([(r,0),(r,16),(r+.2,16),(r+.2,0)],"bowl",plain("#FFFFFF"),48); f.location=(x,y,0); fences.append(f)
    # What lies beside the bowls stays away from the words and from what stands at the back.
    pour([(it,int(ITEMS[it][2]*k*s**2.2),x,y,3.2*s*(.7 if it in ("laddoo","walnut") else 1),1) for it,x,y,s in spots],loose=loose,near=near,bowls=tuple((x,y,6.2*s) for it,x,y,s in spots),frames=130,left=-13.4,back=6.5)
    for f in fences: bpy.data.objects.remove(f)
def taken_by(spots, more=()): return [(x,y,6.2*s) for _,x,y,s in spots]+list(more)
def low_view(loc=(1,-50,27), target=(1.2,2,2.6), lens=50, shift=-.205, tall=((1.6,-50,32),(2.4,1.5,5.0),60), f=4):
    """Lower than view(), so that something can stand behind the bowls."""
    if TALL: camera(tall[0],tall[1],lens=tall[2],f=f,w=size,h=size,focus=(1,-1,2))
    else: camera(loc,target,lens=lens,f=f,w=size,h=int(size*.5),focus=(1,-1,2)); scene.camera.data.shift_x=shift

def new_year():
    lights("#FFE0B4","#8FA8E8","#FFC98A","#2A3C74",k=(6400,2400,5200),wk=.7); area((2,-34,30),(2,6,4),16,5200,"#FFE9CC")
    ground("#15224A",150,190,.25,.4,.30,0,bump=.12,back=30)
    sp=[("date",0,-.6,1.0),("almond",12.4,3.4,.84),("kernel",-8.9,5.6,.70),("cashew",7.6,-8.4,.62),("cherry",-6.2,-8.0,.62)]
    gold=metal("#D9A648",.22); dx=2.2 if TALL else 0
    low_view((1,-51,29.5),(1.2,2,2.7),tall=((.4,-50,32),(.8,1.5,4.6),59))
    lamps_behind(64,["#FFC66E","#FFD99A","#FFB25E","#B9C6F5"],power=.95,veil=.24,big=.043,left=0 if TALL else .30)
    if YEAR.isdigit(): year_of_balloons(YEAR,-5.0 if not TALL else -7.4,12.8,h=8.0,gap=.685)
    else: # any year
        for x,y,z,r,t,c in ((-6.4,12.8,4.6,3.3,.2,"#F0BE58"),(-.4,14.2,6.3,2.9,-.15,"#E9E3D6"),(5.6,12.4,4.7,3.7,.1,"#F0BE58"),(12.0,13.4,5.4,2.9,-.25,"#D98C4A")): star_balloon((x,y,z),r,foil(c,.13,.14,.6),turn=t,lean=-.08,tilt=t*.8)
    clock((-12.8,12.4),R=2.9,turn=.26)
    cx,cy=(-13.7,-1.2) if TALL else (-14.0,1.4); cup((cx,cy),1.4,3.2,gold)
    for i,(tx,ty,tz) in enumerate([(-1.5,1.0,8.9),(.4,.4,10.6),(2.5,.7,8.3)]): sparkler((cx+.25*(i-1),cy,.8),(cx+tx,cy+ty,tz),reach=[2.2,2.8,2.0][i],watts=[420,620,380][i],seed=i+3)
    gift((-13.0,-8.8 if not TALL else -11.4),(3.6,3.6,2.7),"#2B4590","#E8BC62",.5)
    set_table(sp,dict(date="#E8DDC8",almond=gold,kernel="#22386E",cashew="#22386E",cherry=gold),loose=5)
    t=taken_by(sp,[(cx,cy,1.6),(-12.8,12.4,2.6),(-13,-9,3.2)])
    confetti(340,["#F2C15A","#F8E3B0","#D98C4A","#C9D3F2"],t,seed=5)
    for i,(x,y,r,c) in enumerate([(1.2,-12.2,2.9,"#C9D3F2"),(-3.4,8.0,.2,"#F2C15A"),(13.8,-3.2,2.3,"#D98C4A")]): curl((x,y),foil(c,.3,.05),r=.7,turns=4.5,length=6.2,width=.42,rot=r,seed=i)
    spots_out(sp)

def usual_view(): low_view((1,-51,29.5),(1.2,2,2.7),tall=((.4,-50,32),(.8,1.5,4.6),59))
def night(key="#FFE2B8", fill="#A9C2E8", back="#FFC98A", world="#24384A", k=(6600,2200,5200), wk=.6, front=4600):
    lights(key,fill,back,world,k=k,wk=wk); area((2,-34,30),(2,6,4),16,front,"#FFE9CC")
def day(world="#F1EEE6", k=(8800,1900,2600), wk=.44, left=4200): lights("#FFF3E0","#E8F0FA","#FFE6C6",world,k=k,wk=wk); area((-30,-22,30),(-22,6,0),24,left,"#FFF8EC")

def christmas():
    night(world="#2C4A3A"); ground("#1B4230",150,190,.3,.5,.85,0,bump=.5,back=30); usual_view(); gold=metal("#D9A648",.22)
    sp=[("cherry",-9.8,-2.0,.70),("almond",12.4,-1.8,.80),("kernel",-3.2,-9.2,.62),("apricot",6.4,-9.8,.58)]
    lamps_behind(60,["#FFC66E","#FFD99A","#FF9A6E","#F6E7C4"],power=.9,veil=.24,big=.042,left=0 if TALL else .30,seed=5)
    fir_tree((-12.6,11.2),h=8.6,r=3.6); fruit_cake((1.4,5.0),s=.66,stand=2.4)
    gift((12.0,12.4),(5.0,5.0,4.2),"#A3212B","#E8BC62",.3); gift((16.6,8.4),(3.6,3.6,2.6),"#EFE3CC","#B3202A",-.3); gift((-15.6,4.6),(3.2,3.2,2.4),"#A3212B","#E8BC62",.6)
    set_table(sp,dict(cherry="#EFE6D6",almond=gold,kernel="#8E1F26",apricot="#EFE6D6"),loose=4)
    for i,(x,y,r,c) in enumerate([(-14.4,-4.4,1.2,"#B3202A"),(-12.4,-6.6,.95,"#D9A648"),(16.6,-8.0,1.2,"#B3202A"),(9.6,5.6,1.0,"#D9A648"),(-6.4,4.6,1.0,"#B3202A"),(2.0,-12.6,.9,"#D9A648")]): bauble((x,y,r),r,c,turn=(.5,.3*i,i))
    candy_cane((-13.4,-12.4),rot=.35,s=.62); candy_cane((-8.6,-13.2),rot=1.35,s=.58)
    for x,y,k,r in ((-10.0,-9.6,.72,.3),(12.8,-9.4,.78,.9),(1.6,-5.4,.66,.1)): cookie((x,y),k,r)
    for x,y,L,r,sd in ((7.0,14.4,10,.2,3),(-7.0,14.2,9,2.7,8),(17.6,1.6,8,.4,5)): pine((x,y),L,rot=r,lift=.8,seed=sd)
    fairy([(-15.0,.6,.1),(-12,4.4,.1),(-6,1.6,.1),(-2.4,-4.0,.1),(3.4,-5.6,.1),(8.0,-4.6,.1),(17,4,.1)],("#FFC46B","#FFE0A8"),glow=26); spots_out(sp)

def shoot_fire():
    """The flames alone, in their own colours and out of focus, as <out>-fire.png. export.py lays them over the picture."""
    for o in scene.objects:
        if o.name.startswith(("flame","spark")): o.hide_render=False
        elif o.type=="MESH": o.is_holdout=True
    scene.world.node_tree.nodes["Background"].inputs[1].default_value=0; scene.render.film_transparent=True; scene.render.image_settings.color_mode="RGBA"
    scene.camera.data.dof.aperture_fstop*=.34; scene.view_settings.view_transform="Standard"; scene.view_settings.look="None"; scene.view_settings.exposure=.15; scene.cycles.samples=max(64,samples); scene.render.filepath=out.replace(".png","-fire.png"); bpy.ops.render.render(write_still=True)
def lohri():
    night("#FFC98A","#6F86BE","#FF9A4A","#1B1F38",k=(3400,1300,2400),wk=.5,front=3800); ground("#3B2114",150,190,.5,.7,.95,0,bump=1.0,back=34); usual_view(); br=metal("#C79A4B",.24)
    fire((4.4,18.6),h=9.8,r=4.3,watts=6400); sparks(110,((-8,17),(13,22),(3,13)))
    sp=[("peanut",0,-1.0,1.0),("popcorn",-10.6,3.6,.76),("almond",12.4,2.6,.80),("rewri",-6.8,-8.6,.62),("cashew",7.8,-8.8,.62)]
    set_table(sp,dict(peanut=br,popcorn="#7E3B20",almond="#E8DDC8",rewri="#E8DDC8",cashew="#7E3B20"),loose=7)
    cane([(-18.6,9.4,.8),(-13,11.4,.8),(-7.4,13.0,.8),(-2.4,13.4,.8)],.60); cane([(-19.6,11.6,.8),(-13.4,13.6,.9),(-7.6,15.2,.9),(-3.0,15.8,.8)],.56); None and cane([(17.4,-9.6,.8),(16.6,-3,.8),(17.8,4.6,.8),(17.2,11,.8)],.60)
    for o in scene.objects:
        if o.name.startswith(("flame","spark")): o.hide_render=True
    q=random.Random(5); t=taken_by(sp); pn=ball(5,peanut,3,1.45); pc=ball(4,popcorn,7,.9); rw=ball(4,rewri,2,.74)
    for me,n,sd in ((pn,7,3),(pc,12,4),(rw,8,8)): scatter(n,lambda i,x,y,q,me=me: again(put(me,MATS["peanut" if me is pn else "popcorn" if me is pc else "rewri"](),(0,0,-90)),(x,y,.5),(q.random()*.5,q.random()*.5,q.random()*6)),t,(-13.4,16),(-12.6,9),sd)
    spots_out(sp)

def kites():
    day("#EAF3FA"); ground("#B7D7E6",150,190,.25,.4,.95,0,bump=.5,back=30); usual_view(); br=metal("#D2A550",.22)
    paper_kite((-12.6,12.2,4.0),5.4,"#D8362B","#F6C445",.18,(1.02,0),design=0); paper_kite((3.4,14.6,4.4),6.0,"#1E8E8A","#FFF3D6",-.12,(1.0,0),design=1); paper_kite((14.4,12.4,3.8),5.0,"#E2582A","#FBE3A6",.22,(1.04,0),design=3)
    paper_kite((-15.6,-8.6,.35),3.2,"#D81E6A","#FFF3D6",.7,(.06,.04),design=2)
    sp=[("laddoo",0,-1.0,1.0),("almond",12.4,1.6,.78),("peanut",-10.4,2.4,.70),("cashew",8.0,-9.0,.60)]
    set_table(sp,dict(laddoo=br,almond="#E8DDC8",peanut="#B0532C",cashew="#2C4024"),loose=4)
    spool((-5.6,-8.6),rot=.5,s=.78); tube([(-5.8,-8.0,2.6),(-9,-5.4,.2),(-12.2,-4.2,.12),(-15.6,.6,.12),(-15.8,6.4,.3),(-13.0,9.6,2.2)],[.05]*6,plain("#D81E6A",.7))
    for i,(x,y,s_) in enumerate(((2.8,-9.8,1.0),(16.6,-6.6,1.1),(-15.2,-1.8,1.0))): marigold((x,y,.2),s_,("#E07A0A","#FFC22E"),i+2)
    spots_out(sp)

def republic():
    day("#FFF6E8",k=(10800,2300,3000),wk=.5); ground("#F8EFDF",150,190,.25,.4,.95,0,bump=.5,back=30); usual_view(); br=metal("#D2A550",.22); O,W,G="#E8781E","#FFFDF6","#2F7A44"
    cup((-12.4,6.6),1.7,4.2,br)
    for i,(x,z,r,c) in enumerate(((-2.7,7.4,2.35,(O,W,O,W)),(.1,9.7,2.75,(G,W,G,W)),(3.0,7.2,2.25,(O,W,G,W)))): L=math.hypot(x*.85,z-1.6); pinwheel((-12.4+x,6.4-.5*i+(1.2 if i==1 else 0),z),r,c,L,0,(1.36,math.atan2(-x*.85,z-1.6)*-1),turn=.3+i*.5)
    pinwheel((13.4,-10.0,.7),2.3,(G,W,O,W),5.5,1.1,(.12,0),turn=.2)
    sp=[("cashew",0,-1.0,1.0),("apricot",12.4,3.2,.82),("kernel",-9.6,-4.0,.66),("almond",6.6,-9.4,.60),("date",3.6,12.0,.74)]
    set_table(sp,dict(cashew=G and "#2F6B40",apricot="#FBF6EC",kernel="#D9701E",almond="#FBF6EC",date="#FBF6EC"),loose=6)
    t=taken_by(sp,[(-12.4,6.6,3),(13.4,-10,2.6)])
    flowers_string([(-16.4,-9.4),(-11.6,-10.2),(-7.0,-11.8),(-2.6,-9.8),(1.0,-11.6)],("m","m","j","j","l")); flowers_string([(18.0,-4.6),(18.6,3.0),(17.4,9.8),(11.6,13.6),(8.4,16.0),(1.0,17.0),(-6,16.0)],("m","m","j","j","l"),seed=4); flowers_string([(-16.0,1.4),(-15.4,-3.4),(-13.6,-6.8)],("j","l","m","l"),seed=6)
    spots_out(sp)

def independence():
    day("#F6FAF4",k=(10800,2300,3000),wk=.5); ground("#EEF1E4",150,190,.25,.4,.95,0,bump=.5,back=30); usual_view(); br=metal("#D2A550",.22); O,W,G="#E8781E","#FFFDF6","#2F7A44"
    paper_kite((-12.8,12.4,4.0),5.3,O,W,.16,(1.02,0),design=3); paper_kite((2.8,14.6,4.4),5.9,G,W,-.10,(1.0,0),design=1); paper_kite((14.2,12.6,3.8),5.0,O,W,.2,(1.04,0),design=2)
    sp=[("apricot",0,-1.0,1.0),("cashew",12.4,1.8,.80),("kernel",-10.4,2.6,.72),("almond",7.8,-9.0,.60)]
    set_table(sp,dict(apricot="#FBF6EC",cashew="#2F6B40",kernel="#FBF6EC",almond="#D9701E"),loose=5)
    spool((-6.4,-8.4),rot=.5,thread=G,s=.76); tube([(-6.6,-7.8,2.6),(-10,-5.6,.2),(-13.6,-3.4,.12),(-15.4,1.0,.12),(-16.0,6.4,.3),(-13.6,9.8,2.2)],[.05]*6,plain(G,.7))
    pinwheel((-13.6,-8.0,.7),2.3,(O,W,G,W),5.2,.7,(.10,0),turn=.4); pinwheel((14.6,-10.4,.7),2.0,(G,W,G,W),5,.9,(.12,0),turn=.1)
    flowers_string([(-1.4,-11.6),(3.4,-12.2),(6,-13.6)],("m","j","l"),seed=2); flowers_string([(17.8,-5.0),(18.6,2.4),(17.4,8.2)],("m","m","j","j","l"),seed=4)
    spots_out(sp)
def flowers_string(points, kinds, seed=1, s=.72):
    """A string of marigolds (m), jasmine (j) and leaves (l) that lies on the table."""
    ps=smooth3([(x,y,.45) for x,y in points],14); run=9; k=0; q=random.Random(seed); step=dict(m=1.55*s,j=.95*s,l=1.0*s); got={}
    for a,b in zip(ps,ps[1:]):
        run+=(b-a).length; kind=kinds[k%len(kinds)]
        if run<step[kind]: continue
        run=0; k+=1; rot=(q.uniform(-.4,.4),q.uniform(-.4,.4),q.random()*6)
        if kind=="m": marigold(tuple(b),s*.80,("#D9680A","#FFB01E") if k%2 else ("#E08A08","#FFD04A"),k%4,rot)
        elif kind=="j": [flower((b.x+q.uniform(-.4,.4),b.y+q.uniform(-.4,.4),b.z+.2*j),.50*s/.72,5,("#F3EBD6","#FFFEFA"),.34,.30,0,"#EED98A",tilt=(q.uniform(-.6,.6),q.uniform(-.6,.6),q.random()*6),seed=k+j) for j in range(2)]
        else: leaf((b.x,b.y,.3),1.9*s,.62*s,rot=q.random()*6)

def eid():
    night("#FFE3BC","#8CBCC0","#FFC27A","#1F4F50",k=(7600,2000,5200)); ground("#0F4F4C",150,190,.4,.6,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A648",.2)
    lamps_behind(56,["#FFC66E","#FFE0A8","#FFB25E","#A9DAD2"],power=.85,veil=.22,big=.040,left=0 if TALL else .30,seed=9)
    crescent((-12.4,11.4),R=3.7,turn=.18); candle_lantern((4.6,13.2),h=7.8,r=2.3,frame="#B4853A",watts=1700,glow="#FFAE4E"); candle_lantern((12.8,13.4),h=6.2,r=1.9,frame="#B4853A",watts=1200,glow="#FFAE4E"); candle_lantern((-13.6,-3.6),h=6.4,r=1.9,frame="#B4853A",watts=1300,glow="#FFAE4E")
    sp=[("date",-9.4,4.0,.72),("almond",12.4,2.8,.80),("cashew",7.6,-8.8,.60),("apricot",-6.2,-9.0,.60)]
    l=milk_bowl((0,-1.0),1.0,"#F3ECDD",("#F1DDB6","#FFF6E2"),strands=90,top=[("almond",-1.8,1.4,.8,.4),("almond",1.9,.6,.8,2.0),("cashew",.2,-2.0,.72,1.0),("date",-.4,.5,.62,.5),("cashew",2.4,-1.6,.7,2.6),("almond",-2.6,-1.2,.78,1.4),("date",1.2,2.6,.6,1.8)]); slivers((0,-1.0),4.4,34,z=l)
    set_table(sp,dict(date="#EFE6D6",almond=br,cashew="#EFE6D6",apricot=br),loose=4); spots_out([("milk",0,-1.0,1.0)]+sp)
    t=taken_by(sp,[(0,-1,6.2),(-13.6,-3.6,2),(-12.4,11.4,2)]); confetti(46,["#F2C15A","#F8E3B0"],t,seed=8,size=.8)

def herath():
    night("#FFDDB0","#93A9D6","#FFC98A","#2A3A56",k=(6200,2200,4200)); ground("#263B4E",150,190,.4,.6,.9,0,bump=.7,back=30); usual_view(); br=metal("#C8924A",.24)
    sp=[("walnut",0,-1.0,1.06),("kernel",12.4,2.8,.80),("almond",-10.8,3.4,.70),("cashew",7.8,-9.0,.58)]
    set_table(sp,dict(walnut=br,kernel="#EFE6D6",almond="#9C4A22",cashew="#EFE6D6"),loose=4)
    pot((4.2,12.6),1.0,br); pot((-12.8,12.4),.82,material("clay","#8A3F1C","#C46C3A",.75,.02,bump=.3,bump_scale=7))
    for i,(x,y,k,r) in enumerate([(-6.0,-8.4,1.0,-2.0),(-14.4,-2.2,.92,2.8),(17.4,-9.4,.9,-.4),(-4.2,10.2,.85,1.7),(12.6,11.6,.9,.9),(3.6,-12.6,.8,-1.6)]): diya((x,y),k,560,r)
    m=MATS["walnut"]()
    for i,(x,y) in enumerate([(-12.4,-7.2),(-10.2,-10.0),(1.6,-9.4),(14.6,-6.6),(-16.4,8.0),(6.0,7.6)]): put(ball(6,walnut,i*5.1,1.75),m,(x,y,1.35),(i,i*2.1,i*.7),name="fruit")
    F=[(-13.8,-11.4),(-1.8,-11.8),(17.6,3.4),(8.4,14.6),(-8.0,14.0)]
    for i,(x,y) in enumerate(F): marigold((x,y,.35),1.0,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)
    spots_out(sp)

def baisakhi():
    day("#FBF0D8"); ground("#EBCB86",150,190,.3,.4,.95,0,bump=.6,back=30); usual_view(); br=metal("#CF9F45",.22); q=random.Random(3)
    sheaf((-12.4,10.6),.10,44,12.5,1); sheaf((-1.4,15.0),-.06,34,11.5,4,"#1E7F5A"); sheaf((-13.0,-8.8),.40,26,8.8,7,"#C2252D",z=.9)
    dhol((11.6,13.0),rot=.22,s=1.02); tassel((4.9,11.2,2.6),"#1E7F5A",.8); tassel((18.0,13.6,2.6),"#D8362B",.8)
    sp=[("almond",12.4,1.6,.78),("kernel",-10.2,1.6,.72),("cashew",8.2,-9.0,.60),("raisin",-2.6,-10.6,.54)]
    l=milk_bowl((0,-1.0),1.0,br,("#F3E3C2","#FFF8E8"),top=[("almond",-1.7,1.2,.8,.4),("cashew",1.8,.8,.76,2.0),("almond",.2,-1.9,.8,1.0),("raisin",-2.4,-1.2,.9,.5),("raisin",2.6,-1.0,.9,.5),("raisin",.6,2.6,.9,.5),("cashew",-.4,.2,.7,.2)],lumps=.22); slivers((0,-1.0),4.4,26,z=l)
    set_table(sp,dict(almond="#8C2F1C",kernel="#FBF3E2",cashew="#1F6B4A",raisin="#FBF3E2"),loose=5); spots_out([("milk",0,-1.0,1.0)]+sp)
    for i,(x,y,k) in enumerate(((-13.6,-4.0,1.2),(-15.4,-1.4,1.0),(16.8,-5.6,1.2),(3.0,-12.4,.9),(17.2,7.4,1.0))): marigold((x,y,.35),k,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)

def rakhi_thali():
    night("#FFE6C8","#D7A6BE","#FFCF9A","#5A2440",k=(7600,2200,4600)); ground("#7B2348",150,190,.35,.5,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A648",.2)
    plate((0,-1.4),8.4,br).name="tray"
    rakhi((-2.6,-3.4),1.15,"#B5172E","#E7B548","#1F7A5A",.15,thread=4.2,seed=1,lift=.62); rakhi((3.4,.6),1.0,"#1F5FA8","#F2C14E","#C2183E",-.25,thread=3.6,seed=2,lift=.62)
    for x,y,c in ((-4.8,2.6,"#C2182B"),(-1.4,4.0,"#F7F1E2")): bowl(1.7,1.0,(x,y),br).location[2]=.5; powder((x,y,1.0),R=1.45,color=c,seed=3)
    diya((3.6,-5.0),.72,420,-1.2); katli=material("katli","#E3C48E","#FBEBC8",.62,.22,bump=.12,bump_scale=6,patches=1.1); sil=metal("#E9ECEF",.25)
    for i,(x,y,z) in enumerate(((5.2,-2.2,.55),(6.2,-.6,.55),(4.6,3.9,.55),(2.8,4.9,.55),(3.8,4.4,1.25))): b_=box((1.7,1.7,.6),(x,y,z+.3),katli,.08,"piece"); b_.rotation_euler[2]=.785; c_=box((1.0,1.0,.04),(x,y,z+.62),sil,.01,"piece"); c_.rotation_euler[2]=.785
    gift((-13.4,9.0),(6.2,5.0,3.4),"#1E6E6A","#E8BC62",.25); gift((-12.2,9.6),(.01,.01,.01),bow=False) if False else None; gift((4.0,13.2),(6.0,5.0,4.0),"#E9C9A8","#B5172E",-.15)
    sp=[("cashew",12.8,3.8,.80),("almond",-11.6,-1.0,.66),("kernel",9.4,-9.2,.58)]
    set_table(sp,dict(cashew="#EFE6D6",almond="#EFE6D6",kernel=br),loose=4); rakhi((-9.4,-9.4),1.25,"#E2582A","#F6D27A","#6A2C8E",.35,thread=6,seed=5)
    for i,(x,y,k) in enumerate(((-14.6,-5.6,1.2),(-13.6,-12.4,1.0),(16.6,-4.2,1.2),(3.0,-12.6,1.0),(-6.0,7.4,1.0),(15.4,11.6,1.1))): marigold((x,y,.35),k,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)
    t=taken_by(sp,[(0,-1.4,8.6),(-13.4,9,4),(4,13,4),(-9.4,-9.4,3)]); q=random.Random(2); petals([(x,y,q.randrange(2)) for x,y in ((q.uniform(-19,18),q.uniform(-13,18)) for _ in range(240)) if free(x,y,t,.3)],[material("petal","#C2183E","#E8476A",.6,.2),material("petal","#E89A1E","#FFC94A",.6,.2)],.62); spots_out(sp)

def janmashtami():
    night("#FFE3BC","#86B6C6","#FFD09A","#1C4A55",k=(7400,2300,5000)); ground("#10474F",150,190,.4,.6,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A648",.2)
    matki((3.0,10.8),.90)
    for i,(x,y,L,r,t) in enumerate(((-2.8,13.0,14,2.76,(0,-.16)),(-1.8,15.2,14.5,2.40,(0,-.30)),(7.6,15.0,13,.42,(0,-.30)),(8.2,13.4,12.5,.10,(0,-.16)))): peacock_feather((x,y,.5),L,r,t,seed=i+1)
    peacock_feather((-1.6,-11.8,.1),12.5,3.06,seed=9,bend=-1.0); flute((-13.6,-5.6),14.5,-.22,.50); matki((-10.4,3.4),.60,seed=5)
    sp=[("almond",0,-.2,.96),("cashew",12.6,2.8,.80),("date",8.4,-9.0,.60)]
    set_table(sp,dict(almond=br,cashew="#EFE6D6",date="#EFE6D6"),loose=5)
    for i,(x,y,k) in enumerate(((-15.4,.6,1.15),(16.8,-5.2,1.2),(-6.6,7.6,1.0),(14.8,11.4,1.1),(2.6,-12.0,1.0),(-13.4,-10.6,1.1))): marigold((x,y,.35),k,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)
    spots_out(sp)

def ganesh():
    night("#FFE2B8","#E0A890","#FFC98A","#5E2A1A",k=(7800,2000,4800)); ground("#93300F",150,190,.35,.5,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A443",.2)
    plate((0,-1.0),8.2,br).name="tray"; leaf((-7.4,-1.2,.5),14.8,5.0,("#2F6A2C","#6FA545"),rot=.03,bend=.0,fold=.03,lift=.12,veins=22); modaks((0,-1.0),1.18,.72,((9,4.7),(5,2.5)))
    H=("#8E0A18","#CF1E2C")
    for i,(x,y,k,r) in enumerate(((-14.4,-3.6,1.9,.2),(-12.4,-8.6,1.55,1.2),(13.8,-6.8,1.8,2.2),(-6.0,10.8,1.7,.8),(17.0,8.8,1.5,3.0))): flower((x,y,.3),k,5,H,.66,.45,.07,"#F2C23A",1.5,(.25*math.sin(i*2),.25*math.cos(i*3),r),seed=i); leaf((x+1.2,y-.4),3.4,1.2,rot=r+i)
    sp=[("cashew",12.8,3.4,.80),("almond",-11.8,3.8,.72),("raisin",7.2,-9.8,.54)]
    set_table(sp,dict(cashew="#EFE6D6",almond=br,raisin="#EFE6D6"),loose=5); grass((-5.4,-11.0),30,4.4,.15); grass((-16.8,9.6),26,4.2,.6,seed=4)
    for i,(x,y,k,r) in enumerate([(4.4,12.6,1.1,1.2),(16.8,-1.8,.95,-.4),(1.6,-12.6,.8,-1.6)]): diya((x,y),k,620,r)
    flowers_string([(-1.2,13.6),(-8,15.0),(-16,14.0)],("m",),seed=3,s=.95); flowers_string([(9,13.8),(14,14.8),(19,13.2)],("m",),seed=5,s=.95); spots_out(sp)

def onam():
    day("#FFF1D6",k=(9800,2300,3000),wk=.5); ground("#F3E4C6",150,190,.18,.4,.95,0,bump=.5,back=30); usual_view(); br=metal("#D9A443",.18); g=metal("#DDB054",.35)
    for y0,w in ((-11.9,.9),(-10.6,.35),(17.2,1.0),(18.8,.4)): box((90,w,.06),(0,y0,.30),g,.01,"border")
    pookalam((2.6,1.8),0,[(1.5,"#B5172E","#B5172E",0),(3.3,"#FFF6E0","#F2B01E",8),(5.1,"#F6C22E","#C2182B",8),(6.9,"#E8781E","#2F7A34",16),(8.2,"#FFF9EC","#D81E6A",16),(9.6,"#C2182B","#F2B01E",24)],size=.46,dense=17)
    tall_lamp((-11.4,11.6),8.4); tall_lamp((14.8,12.4),7.4,.9)
    leaf((-15.4,-9.4,.45),12.5,3.5,("#163F1B","#3A7230"),rot=.12,bend=.0,fold=.04,lift=.12,veins=22)
    sp=[("cashew",-8.6,-4.6,.70),("almond",14.8,-4.6,.66),("raisin",-12.6,2.4,.52)]
    l=milk_bowl((6.6,-10.0),.66,br,("#EFD7A4","#FFF1D2"),top=[("cashew",-1.0,.6,.7,.4),("cashew",.9,-.6,.7,2.0),("raisin",.3,1.4,.8,.5),("raisin",-.8,-1.2,.8,.5)])
    set_table(sp,dict(cashew=br,almond="#FBF6EC",raisin="#FBF6EC"),z=.45,loose=3); spots_out(sp)

def navratri():
    night("#FFE3BC","#C99ADB","#FFC98A","#43205A",k=(7600,2300,4800)); ground("#5C1A5E",150,190,.25,.5,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A443",.2)
    sp=[("almond",0,-1.0,1.0),("cashew",12.6,3.2,.80),("kernel",-11.0,3.4,.72),("cherry",8.2,-9.0,.58)]
    t=taken_by(sp); pal=(("#F2B01E","#D81E6A"),("#1EA39A","#F2B01E"),("#FFF3D6","#E2582A"),("#D81E6A","#FFF3D6")); k=0
    for j in range(-3,6):
        for i in range(-6,6):
            x,y=i*4.0+(2.0 if j%2 else 0),j*4.0-1.5
            if free(x,y,t,1.2) and not (x<-14 and y>-7): mirror_work((x,y),.78,*pal[(i+j)%4])
    set_table(sp,dict(almond=br,cashew="#1C7F7A",kernel="#EFE6D6",cherry=br),loose=4)
    dandiya((-17.0,-9.6),16.5,.16); dandiya((-16.2,-4.6),15.5,-.34,("#1E8E8A","#F2B01E","#D81E6A"),z=.0); dandiya((-5.6,12.8),17,.10,("#E2582A","#FFF3D6","#6A2C8E")); dandiya((-3.6,16.4),16,-.24,("#D81E6A","#1E8E8A","#F2B01E"),z=.9)
    for i,(x,y,k,r) in enumerate([(-12.2,12.4,1.05,2.0),(17.2,-4.2,.95,-.4),(2.4,-10.6,.95,-1.6),(-14.6,-1.4,.9,2.6),(15.4,11.6,1.0,.9)]): diya((x,y),k,620,r)
    for i,(x,y,k) in enumerate(((-6.6,8.8,1.1),(5.6,7.6,1.0),(15.2,-9.4,1.2),(-2.6,-12.6,1.0))): marigold((x,y,.35),k,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)
    spots_out(sp)

def karwa():
    night("#FFE0B4","#A6A2D6","#FFC98A","#2B1A3C",k=(6800,2200,4200)); ground("#54162F",150,190,.35,.5,.9,0,bump=.6,back=30); usual_view(); br=metal("#D9A443",.2)
    full_moon(.635,.155,.105) if not TALL else full_moon(.55,.20,.085)
    sieve((-10.6,10.2),4.4,.22,.16); spouted_pot((7.6,11.6),1.05,br,-.3)
    sp=[("almond",0,-1.0,1.0),("cashew",12.6,3.0,.78),("kernel",-9.0,-3.6,.64),("date",7.8,-9.0,.60)]
    set_table(sp,dict(almond=br,cashew="#EFE6D6",kernel="#EFE6D6",date="#8E2440"),loose=5)
    for i,(x,y,k,r) in enumerate([(-13.8,-7.0,1.0,2.6),(16.8,-4.6,.95,-.4),(1.0,-12.0,.85,-1.6),(-1.6,9.8,1.0,1.4),(13.4,11.4,1.0,.8)]): diya((x,y),k,620,r)
    for i,(x,y,k) in enumerate(((-11.6,-11.0,1.1),(-15.4,5.4,1.0),(15.0,-9.8,1.2),(-3.8,-10.8,1.0),(9.2,8.8,1.0))): marigold((x,y,.35),k,("#D9680A","#FFB01E") if i%2 else ("#E0A400","#FFD84A"),i)
    ban=[shiny(c,.2,.6) for c in ("#B5172E","#D9A648","#B5172E","#1F7A5A")]
    for i in range(6): bpy.ops.mesh.primitive_torus_add(major_radius=1.9,minor_radius=.17,major_segments=72,location=(-13.4+.12*(i%3),1.4+.1*(i%2),.25+.36*i)); bpy.context.object.data.materials.append(ban[i%4])
    t=taken_by(sp,[(-10.6,10.2,4),(7.6,11.6,4)]); q=random.Random(2); petals([(x,y,q.randrange(2)) for x,y in ((q.uniform(-19,18),q.uniform(-13,18)) for _ in range(200)) if free(x,y,t,.3)],[material("petal","#B5172E","#E2385A",.6,.2),material("petal","#E89A1E","#FFC94A",.6,.2)],.62); spots_out(sp)

FESTIVE=dict(newyear=new_year,christmas=christmas,lohri=lohri,kites=kites,republic=republic,independence=independence,eid=eid,herath=herath,baisakhi=baisakhi,rakhi=rakhi_thali,janmashtami=janmashtami,ganesh=ganesh,onam=onam,navratri=navratri,karwa=karwa)
