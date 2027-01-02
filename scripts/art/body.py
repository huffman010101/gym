import json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
A='/tmp/art/'
P=json.load(open(A+'pts.json'))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def warp(p,cx):
    x=p[:,0]-cx; y=p[:,1].copy(); s=np.sign(x); ax=np.abs(x)
    # arm: distance from an axis running shoulder -> hand; thicken it
    axis=np.interp(y,[300,400,480,560,690,830],[140,150,164,186,232,268])
    half=np.interp(y,[300,400,480,560,690,830],[40,40,38,38,24,60])
    arm=ss(0,1,(ax-(axis-half*1.25))/(half*.35))*(y<840)*ss(290,345,y)
    d=ax-axis
    k=np.interp(y,[300,350,430,520,580,690,760],[1.12,1.22,1.36,1.32,1.34,1.12,.95])
    armx=axis+np.interp(y,[300,350,430,520,690,830],[14,20,20,15,2,-6])+d*k
    # torso / legs
    t=np.interp(y,[240,300,350,420,500,580,640,720,800,900,1000,1080,1200,1350],[1.16,1.14,1.14,1.13,1.03,.95,.95,1.0,1.06,1.05,1.0,1.06,1.0,.98])
    tx=ax*t
    nx=tx*(1-arm)+armx*arm
    # head smaller, neck thicker
    hd=1-ss(225,265,y); nx=nx*(1-hd)+ax*.86*hd; y=np.where(y<262,262-(262-y)*.87,y)
    y=y+0*y
    return np.stack([s*nx+362,y-40],1)   # 724 wide, recentred
S=2; W,H=724,1330
def poly(pts,ss_=2):
    im=Image.new('L',(W*S*ss_//2*1,H*S*ss_//2),0); 
    im=Image.new('L',(W*S,H*S),0); ImageDraw.Draw(im).polygon([tuple(q*S) for q in pts],fill=255); return np.asarray(im)>0
def inflate(m,it=None):
    """Smooth dome over a mask: multigrid-ish Poisson solve, then sqrt."""
    ys,xs=np.where(m); y0,y1,x0,x1=ys.min()-2,ys.max()+3,xs.min()-2,xs.max()+3
    y0=max(y0,0);x0=max(x0,0); c=m[y0:y1,x0:x1]; h=None
    levels=[]; cur=c.astype(float)
    while min(cur.shape)>12 and len(levels)<6: levels.append(cur); cur=nd.zoom(cur,.5,order=1)
    levels.append(cur)
    for lv in reversed(levels):
        mk=lv>.5; f=1.0
        if h is None: h=np.zeros(lv.shape)
        else: h=nd.zoom(h,(lv.shape[0]/h.shape[0],lv.shape[1]/h.shape[1]),order=1)*4
        for _ in range(220):
            a=np.pad(h,1); h=np.where(mk,(a[:-2,1:-1]+a[2:,1:-1]+a[1:-1,:-2]+a[1:-1,2:]+f)/4,0)
    o=np.zeros(m.shape); o[y0:y1,x0:x1]=np.sqrt(np.maximum(h,0)); return o
rng=np.random.default_rng(3)
def paths(side):
    cx=362 if side=='front' else 1084
    return [(q['slug'],warp(np.array(q['pts']),cx)) for q in P if q['side']==side]
if __name__=='__main__':
    svg={}
    for side in ('front','back'):
        L=paths(side); sil=poly(next(p for s,p in L if s=='outline'))
        for s,p in L:
            if s in('hair','head'): sil|=poly(p)
        sil=nd.binary_closing(sil,iterations=3)
        base=inflate(sil); h=base*1.15
        h=nd.gaussian_filter(h,6)*sil
        detail=np.zeros_like(h); allm=np.zeros(sil.shape,bool)
        svg[side]=[]
        for s,p in L:
            if s in('outline',): continue
            m=poly(p)
            if s in('head','hair','hands','feet','ankles'):
                if s in('hands','feet'): detail+=inflate(m)*.35
                if s!='hair' and s!='head': continue
                continue
            a={'abs':.62,'obliques':.5,'chest':.60,'knees':.35,'neck':.45,'forearm':.62,'tibialis':.4,'lower-back':.45,'gluteal':.62,'upper-back':.50,'trapezius':.5}.get(s,.66)
            g=inflate(m); d=a*g
            # fibres, running along the long axis of the muscle
            q=p-p.mean(0); u=np.linalg.svd(q,full_matrices=False)[2][0]
            if s in('chest','upper-back','trapezius','gluteal'): 
                c=np.sign(p.mean(0)[0]-362); u=np.array({'chest':(1,-.28*1),'upper-back':(.55,-.85),'trapezius':(.8,-.55),'gluteal':(.75,.6)}[s],float); u[0]*=c; u/=np.linalg.norm(u)
            yy,xx=np.mgrid[0:H*S,0:W*S]; v=(-u[1]*xx+u[0]*yy); w_=(u[0]*xx+u[1]*yy)
            n1=rng.standard_normal(6000); n1=nd.gaussian_filter1d(n1,2.2); n1/=n1.std(); 
            fib=np.interp(v+2.2*np.sin(w_/60),np.arange(6000)-3000,n1)
            e=np.clip(g/(g.max()+1e-6),0,1)
            if s not in('abs','knees','neck'): d=d+fib*.42*ss(0.1,.8,e)*m
            detail+=d*m; allm|=m; svg[side].append((s,p))
        h=h+nd.gaussian_filter(detail,1.5)*1.0
        np.savez_compressed(A+f'h_{side}.npz',h=h.astype('f4'),sil=sil,allm=allm)
        # quick shading
        gy,gx=np.gradient(nd.gaussian_filter(h,1.2)); nz=np.full_like(h,.62); n=np.stack([-gx,-gy,nz],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
        def lit(l,pw=1): l=np.array(l,float); l/=np.linalg.norm(l); return np.maximum((n*l).sum(-1),0)**pw
        ao=np.clip(1-(nd.gaussian_filter(h,16)-h)*.05,.35,1.12)*np.clip(1-(nd.gaussian_filter(h,5)-h)*.09,.45,1.1)
        c=.07+.70*lit((-.45,-.75,.62))+.16*lit((.9,-.1,.25))+.14*lit((-1,.1,.15))+.55*lit((-.35,-.62,.95),26)+.12*lit((.4,-.5,.9),14)
        c=c*ao; c*=np.interp(np.arange(H*S)/S,[0,700,1330],[1.02,1,.82])[:,None]
        c=np.clip(c,0,1)**.92
        al=nd.gaussian_filter(sil.astype(float),1.0)
        g=(c*255).astype('u1'); im=Image.fromarray(np.stack([g,g,g,(al*255).astype('u1')],-1),'RGBA'); im.save(A+f'body_{side}.png')
    json.dump({k:[(s,np.round(p,1).tolist()) for s,p in v] for k,v in svg.items()},open(A+'warped.json','w'))
    a=Image.open(A+'body_front.png');b=Image.open(A+'body_back.png'); c=Image.new('RGBA',(a.width*2,a.height),(18,18,20,255)); c.alpha_composite(a,(0,0)); c.alpha_composite(b,(a.width,0)); c.resize((1086,997)).convert('RGB').save(A+'body_prev.png')
