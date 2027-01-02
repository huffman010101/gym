import numpy as np, json, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
O='src/assets/summit/'
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
rng=np.random.default_rng(8)
def fbm(h,w,base,octs=6,sx=1,seed=0):
    r=np.random.default_rng(seed); o=np.zeros((h,w)); a=1;t=0
    for i in range(octs):
        n=base*2**i; g=r.random((n+3,max(3,int(n*w/h/sx))+3)); z=nd.zoom(g,(h/(g.shape[0]-2),w/(g.shape[1]-2)),order=3)[:h,:w]; o+=z*a; t+=a; a*=.52
    return o/t
# sky
W,H=1200,960; y=np.linspace(0,1,H)[:,None]; top=np.array([14,32,70.]);mid=np.array([46,98,176.]);low=np.array([150,186,226.])
sky=np.where((y<.5)[...,None],top+(mid-top)*(y/.5)[...,None],mid+(low-mid)*((y-.5)/.5)[...,None])*np.ones((H,W,1))
c=fbm(H,W,3,7,2.4,5); c=(c-c.min())/(c.max()-c.min()); d=ss(.50,.80,c+.16*(y-.35)); sh=nd.shift(c,(-14,10),mode='nearest'); lit=np.clip(.72+(c-sh)*3.2,.45,1.06)
col=np.array([226,234,246.])*lit[...,None]; sky=sky*(1-d[...,None]*.85)+col*d[...,None]*.85
Image.fromarray(np.clip(sky,0,255).astype('u1')).save(O+'sky.webp',quality=70,method=6)
# peak
m=np.asarray(Image.open('mtn_big.png').convert('RGBA')).astype(float); rgb,a=m[...,:3]/255,m[...,3]/255; L=rgb.mean(-1,keepdims=True)
rgb=L+(rgb-L)*.85; rgb=rgb*np.array([.90,.96,1.08]); rgb=np.clip(rgb,0,1)**1.12*.96
h=m.shape[0]; yy=np.linspace(0,1,h)[:,None]
haze=.16*ss(.45,.75,yy)*(1-ss(.8,1,yy)); rgb=rgb*(1-haze[...,None])+np.array([.38,.5,.68])*haze[...,None]
a=nd.gaussian_filter(a,.5); im=Image.fromarray((np.dstack([rgb,a]).clip(0,1)*255).astype('u1'),'RGBA').crop((0,110,1500,1200)).resize((1200,872),Image.LANCZOS); im.save(O+'peak.webp',quality=74,alpha_quality=85,method=6)
b=Image.open(O+'sky.webp').convert('RGBA').resize((1200,960)).crop((0,88,1200,960)); b.alpha_composite(im); b.convert('RGB').resize((1000,727)).save('hero_prev.png'); 
sk=b.convert('RGB').crop((150,130,1170,705)).resize((800,451),Image.LANCZOS); sk.save(O+'ski.webp',quality=66,method=6)
# body shading: black/white with alpha, so the colour underneath shows through
for s in('front','back'):
    q=np.asarray(Image.open(f'body_{s}.png').resize((724,1330),Image.LANCZOS)).astype(float)/255; g,al=q[...,0],q[...,3]; mid=.56
    dark=np.clip(1-g/mid,0,1)**.9; lite=np.clip((g-mid)/(1-mid),0,1)**1.15*.75; A=np.where(g<mid,dark,lite)*al; V=np.where(g<mid,0,255)
    Image.fromarray(np.dstack([V,V,V,A*255]).astype('u1'),'RGBA').save(O+f'body-{s}.webp',quality=60,alpha_quality=55,method=6)
# banners: black -> deep -> bright -> near white
T=dict(gym=((8,30,84),(64,142,255)),mind=((4,48,52),(52,196,186)),aura=((42,16,84),(170,118,255)),money=((66,42,4),(240,184,70)),combat=((84,10,16),(246,84,84)),football=((6,56,30),(74,208,128)),uni=((22,26,92),(122,138,255)),padel=((8,48,80),(92,196,240)))
for k,(d1,b1) in T.items():
    if not os.path.exists(k+'.png'): print('missing',k); continue
    g=np.asarray(Image.open(k+'.png').convert('L').resize((880,496),Image.LANCZOS)).astype(float)/255; lo,hi=np.percentile(g,2),np.percentile(g,99.6); g=np.clip((g-lo)/(hi-lo),0,1)**(1.55 if k=='combat' else .82)
    if k=='football': g[:190,:330]=np.minimum(g[:190,:330],np.median(g[:190,:330]))  # no floodlights behind the Home link
    xs=[0,.38,.78,1]; cols=np.array([(7,8,12),d1,b1,(246,248,255)],float); o=np.stack([np.interp(g,xs,cols[:,i]) for i in range(3)],-1)
    Image.fromarray(o.astype('u1')).save(O+k+'.webp',quality=66,method=6)
# muscle shapes for the app
P=json.load(open('warped.json')); ref=json.load(open('pts.json'))
import sys; sys.path.insert(0,'.'); import body
def simp(p,e=.35):
    p=np.array(p); keep=np.zeros(len(p),bool); keep[[0,-1]]=1; st=[(0,len(p)-1)]
    while st:
        i,j=st.pop()
        if j-i<2: continue
        d=p[j]-p[i]; n=np.hypot(*d); q=p[i+1:j]-p[i]; D=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/n if n>1e-6 else np.hypot(q[:,0],q[:,1]); k=D.argmax()
        if D[k]>e: keep[i+1+k]=1; st+=[(i,i+1+k),(i+1+k,j)]
    return p[keep]
path=lambda p,e=.35:'M'+'L'.join(f'{round(x,1):g} {round(y,1):g}' for x,y in simp(p,e))+'Z'
out={}
for s in('front','back'):
    L=body.paths(s); mus={}; base=[path(p,.5) for k,p in L if k in('outline','head','hair')]
    from scipy.spatial import ConvexHull
    hr=np.vstack([p for k,p in L if k=='hair']); hd=np.vstack([p for k,p in L if k=='head']); q=np.vstack([hr,hd[hd[:,1]<hr[:,1].max()+14]]); base.append(path(q[ConvexHull(q).vertices],.5))
    for k,p in L:
        if k in('outline','head','hair','hands','feet','ankles','knees','tibialis','neck'): continue
        mus[k]=mus.get(k,'')+path(p)
    out[s]={'base':''.join(base),'m':mus}
js=json.dumps(out,separators=(',',':')); print(len(js))
open('src/data/bodyMap.ts','w').write("""/*
 * Muscle outlines for components/Body.tsx: one SVG path per muscle group, front and back, in a 724 x 1330 box that
 * lines up with assets/summit/body-front.webp and body-back.webp. Generated, not hand-edited.
 * The shapes are adapted (reproportioned) from react-muscle-highlighter, used under this licence:
 *
 * MIT License. Copyright (c) 2024 My Muscle Contributors
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 * rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
 * persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and
 * this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 * WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 * OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
export type Side = 'front' | 'back';
export const BODY: Record<Side, { base: string; m: Record<string, string> }> = """+js+';\n')
