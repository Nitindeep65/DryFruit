"""Draws what moves over the banners: fireworks as a camera with an open shutter sees them, and dry colour in the air.
    python lights.py <folder>        writes firework-gold, -rose, -blue and powder-pink, -yellow, -green, -violet as .webp with a clear ground
Needs numpy and pillow only."""
import sys, numpy as np
from PIL import Image, ImageFilter

def soft(a, r):
    """Blurs one layer of light."""
    n=max(1,int(r*3)); g=np.exp(-.5*(np.arange(-n,n+1)/r)**2); g/=g.sum()
    for axis in (0,1): a=np.apply_along_axis(lambda row: np.convolve(row,g,"same"),axis,a)
    return a

def save(rgb, alpha, path):
    """Small files, because phones load them too. Thin lines need little colour, but a soft glow needs its steps: with an alpha_quality under 72 it breaks into rings."""
    a=np.clip(alpha,0,1); out=np.concatenate([np.clip(rgb,0,1),a[...,None]],-1); Image.fromarray((out*255).round().astype("uint8"),"RGBA").save(path,quality=35,method=6,alpha_quality=72); return path

def firework(path, seed, stars, inner, outer, tip, size=480, speed=1.0, droop=.16, start=.14, dots=1.0, uneven=.10, short=.0):
    """Each star flies out, is slowed by the air and pulled down. `start` is where its light begins, `tip` the colour it dies in."""
    q=np.random.default_rng(seed); big=size*2; light=np.zeros((big,big,3))
    # Even over the ball, seen from the side: the middle is dense, the rim is sharp.
    k=np.arange(stars)+.5; phi=np.arccos(1-2*k/stars)+q.normal(0,.05,stars); theta=np.pi*(1+5**.5)*k+q.normal(0,.08,stars); v=(1+q.normal(0,uneven,stars))*speed
    dx,dy=np.sin(phi)*np.cos(theta)*v, np.cos(phi)*v; ends=1-short*q.random(stars)
    steps=900; t=np.linspace(0,1,steps)[:,None]*ends; way=(1-np.exp(-2.6*t))/(1-np.exp(-2.6)); x=dx*way; y=dy*way-droop*t**2.2
    c=np.array(inner)[None,None]*(1-t[...,None])+np.array(outer)[None,None]*t[...,None]; late=np.clip((t/ends-.86)/.14,0,1)[...,None]; c=c*(1-late)+np.array(tip)[None,None]*late
    # Embers flicker on their way, and the light gathers where they slow down.
    glint=.72+.28*np.sin(t*np.array(q.uniform(60,140,stars))+q.uniform(0,6.3,stars)); on=np.clip((t-start)/.10,0,1)*np.clip((ends-t)/.05,0,1); power=on*(.30+.70*t/ends)*glint
    put=lambda x,y,w,layer: np.add.at(layer,((big/2-y*big*.40).astype(int).clip(0,big-1),(big/2+x*big*.40).astype(int).clip(0,big-1)),w)
    put(x.ravel(),y.ravel(),(c*power[...,None]).reshape(-1,3)*.105,light)
    head=np.zeros_like(light); put(x[-40],y[-40],np.array(tip)[None]*q.uniform(.7,1.3,stars)[:,None]*26*dots,head)
    thin=np.stack([soft(light[...,i],1.15) for i in range(3)],-1); heads=np.stack([soft(head[...,i],2.1) for i in range(3)],-1); both=thin+heads
    glow=np.stack([soft(both[...,i],9)*.9+soft(both[...,i],34)*.75 for i in range(3)],-1); e=1-np.exp(-(both*4.5+glow*1.6))
    e=e.reshape(size,2,size,2,3).mean((1,3)); a=e.max(-1); r=np.hypot(*np.mgrid[-1:1:size*1j,-1:1:size*1j]); a=a*np.clip((1-r)/.10,0,1)
    return save(e/np.maximum(e.max(-1,keepdims=True),1e-4), a, path)

def noise(size, cells, q):
    g=q.random((cells+1,cells+1)).astype("float32"); return np.asarray(Image.fromarray(g).resize((size,size),Image.BICUBIC))
def clouds(size, q, first=3, layers=6, keep=.55):
    n=sum(noise(size,first*2**i,q)*keep**i for i in range(layers)); return (n-n.min())/(n.max()-n.min())
def powder(path, seed, colour, dark, size=480, lean=.0):
    """A handful of dry colour, a moment after it was thrown: thick in the middle, torn at the edge, with grains flying ahead."""
    q=np.random.default_rng(seed); yy,xx=np.mgrid[-1:1:size*1j,-1:1:size*1j]; wx,wy=(clouds(size,q)-.5)*.75,(clouds(size,q)-.5)*.75
    u,v=xx+wx,yy+wy+lean*xx; r=np.hypot(u*1.02,v*1.12); ang=np.arctan2(v,u); arms=.16*np.sin(ang*5+q.uniform(0,6))+.10*np.sin(ang*9+q.uniform(0,6))
    body=np.clip(1-r/(.66+arms),0,1)**.62; fine=clouds(size,q,8,6,.62); d=body*(.34+.98*fine); d=np.clip(d*1.18-.10,0,1)
    grains=np.zeros((size,size)); n=2600; far=q.gamma(5.2,.085,n); a=q.uniform(0,2*np.pi,n); gx,gy=((far*np.cos(a)+1)/2*size).astype(int),((far*np.sin(a)*.92+1)/2*size).astype(int); ok=(gx>2)&(gy>2)&(gx<size-3)&(gy<size-3); np.add.at(grains,(gy[ok],gx[ok]),q.uniform(.25,1.5,n)[ok])
    big=np.zeros((size,size)); m=q.choice(np.flatnonzero(ok),150); np.add.at(big,(gy[m],gx[m]),q.uniform(3,9,150)); g=soft(grains,.55)*1.9+soft(big,1.5)*1.15
    shade=np.clip(.62+.62*(clouds(size,q,4,5)-.42)+(-yy-xx)*.10,0,1)[...,None]; c=np.array(dark)*(1-shade)+np.array(colour)*shade
    rim=np.clip((1-np.hypot(xx,yy))/.12,0,1); return save(np.repeat(c,1,0), np.clip(d+g*.62,0,.97)*rim, path)

if __name__=="__main__":
    to=sys.argv[1].rstrip("/")+"/"
    print(firework(to+"firework-gold.webp",3,230,(1,.80,.42),(1,.62,.20),(1,.86,.55),speed=1.02,droop=.26,start=.05,dots=.35,uneven=.12,short=.25))
    print(firework(to+"firework-rose.webp",8,150,(1,.74,.40),(1,.34,.38),(1,.80,.72),speed=.98,droop=.10,start=.30,dots=1.25,uneven=.05))
    print(firework(to+"firework-blue.webp",5,170,(1,.90,.70),(.46,.66,1),(.88,.94,1),speed=1.0,droop=.12,start=.22,dots=1.1,uneven=.06))
    print(powder(to+"powder-pink.webp",4,(.93,.13,.44),(.72,.04,.32))); print(powder(to+"powder-yellow.webp",9,(1,.76,.10),(.93,.55,.02))); print(powder(to+"powder-green.webp",15,(.20,.70,.40),(.05,.48,.27))); print(powder(to+"powder-violet.webp",22,(.56,.24,.76),(.36,.10,.56)))
