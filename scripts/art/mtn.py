import numpy as np,bpy,math,sys
from scipy import ndimage as nd
OUT='/tmp/art/'
RX,RY,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
N=1400; rng=np.random.default_rng(11)
u=np.linspace(-1,1,N); X,Y=np.meshgrid(u,u)
def grid(n,seed): 
    g=np.random.default_rng(seed).standard_normal((n+4,n+4)); return g
def noise(f,seed,ox=0,oy=0):
    n=int(f)+6; g=grid(n,seed); return nd.map_coordinates(g,[(Y+oy+1)*f/2+1,(X+ox+1)*f/2+1],order=3,mode='wrap')
def ridged(f0,octs,seed,wx=0,wy=0,gain=.5,sharp=2.0):
    s=0;a=1;w=1;f=f0;t=0
    for o in range(octs):
        n=int(f)+8; g=grid(n,seed+o); v=nd.map_coordinates(g,[(Y+wy+1)*f/2+2,(X+wx+1)*f/2+2],order=3,mode='wrap')
        r=np.clip(1-np.abs(v)*.9,0,1)**sharp; r=r*w; s=s+r*a; t+=a; w=np.clip(r*1.8,0,1); a*=gain; f*=2.03
    return s/t
# the peak: a crooked pyramid of faces, ridges between them
wx=.03*noise(3,1)+.02*noise(9,2); wy=.03*noise(3,3)+.02*noise(9,4)
px,py=X+wx,Y+wy-.02
faces=[(12,1.55),(78,1.9),(140,1.5),(212,1.95),(262,1.75),(322,1.7)]
d=np.max([ (px*math.cos(math.radians(a))+py*math.sin(math.radians(a)))*s for a,s in faces],axis=0)
r=np.sqrt(px**2+py**2)
peak=1.02*np.clip(1-d*.86,0,None)**1.18
base=.40*ridged(3,5,40,wx,wy)+.05
det=ridged(7,7,70,wx,wy,.52)
far=np.clip((Y-.1)*1,0,1)
h=np.maximum(peak,0)+base*(.35+.65*np.clip(r*1.6,0,1))+ (det-.35)*.30*(.35+np.clip(peak,0,1)*.75)
h+= (ridged(26,5,90,wx*2,wy*2,.55)-.3)*.085
h*=np.clip(.10+.90*np.clip((Y+.86)/.46,0,1)**1.3,0,1)
# a dark shoulder in front on the right, as a frame
h+= .62*np.exp(-(((X-.98)/.42)**2+((Y+.62)/.30)**2)*1.3)+ .30*np.exp(-(((X+1.05)/.35)**2+((Y+.55)/.35)**2)*1.2)
import numba as nb
@nb.njit(cache=True)
def erode(h,n,seed):
    np.random.seed(seed); N=h.shape[0]
    for k in range(n):
        x=np.random.random()*(N-3)+1; y=np.random.random()*(N-3)+1; dx=0.;dy=0.;v=1.;w=1.;s=0.
        for t in range(70):
            i=int(x);j=int(y);fx=x-i;fy=y-j
            a=h[j,i];b=h[j,i+1];c=h[j+1,i];d=h[j+1,i+1]
            gx=(b-a)*(1-fy)+(d-c)*fy; gy=(c-a)*(1-fx)+(d-b)*fx; h0=a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy
            dx=dx*.08-gx*.92; dy=dy*.08-gy*.92; l=(dx*dx+dy*dy)**.5
            if l<1e-9: break
            dx/=l;dy/=l; x+=dx;y+=dy
            if x<1 or y<1 or x>=N-2 or y>=N-2: break
            i2=int(x);j2=int(y);f2=x-i2;g2=y-j2
            h1=h[j2,i2]*(1-f2)*(1-g2)+h[j2,i2+1]*f2*(1-g2)+h[j2+1,i2]*(1-f2)*g2+h[j2+1,i2+1]*f2*g2
            dh=h1-h0; cap=max(-dh,.0004)*v*w*5.
            if s>cap or dh>0:
                q=min(dh,s) if dh>0 else (s-cap)*.25
                s-=q; h[j,i]+=q*(1-fx)*(1-fy);h[j,i+1]+=q*fx*(1-fy);h[j+1,i]+=q*(1-fx)*fy;h[j+1,i+1]+=q*fx*fy
            else:
                q=min((cap-s)*.32,-dh); s+=q
                h[j,i]-=q*(1-fx)*(1-fy);h[j,i+1]-=q*fx*(1-fy);h[j+1,i]-=q*(1-fx)*fy;h[j+1,i+1]-=q*fx*fy
            v=min((max(v*v-dh*60,0.05))**.5,3.); w*=.985
    return h
h=erode(h.astype(np.float64).copy(),1100000,5); h=.72*h+.28*nd.gaussian_filter(h,1.1); h+=.15*np.exp(-np.sqrt((px+.01)**2+(py)**2)/.075)
h+=(ridged(60,4,190,wx*3,wy*3,.6)-.3)*.016
# thermal erosion: knock off impossible slopes, leaves scree
cell=2/N
for _ in range(8):
    for ax,sh in((0,1),(0,-1),(1,1),(1,-1)):
        df=h-np.roll(h,sh,ax); mv=np.clip(df-cell*3.2,0,None)*.22; h=h-mv+np.roll(mv,-sh,ax)
hs=nd.gaussian_filter(h,1.0); gy,gx=np.gradient(hs*.86,cell); nzv=1/np.sqrt(1+gx**2+gy**2)
cav=np.clip((nd.gaussian_filter(h,5)-hs)*55,-.3,.34)+np.clip((nd.gaussian_filter(h,16)-hs)*9,-.15,.15)
sn=nzv+cav+.035*noise(60,301)+.16*(h-.5)
snow=np.clip((sn-.44)/.30,0,1)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
me=bpy.data.meshes.new('t'); sx=4.0
v=np.stack([X*sx,Y*sx,h*sx*.86],-1).reshape(-1,3).astype('f4')
i=np.arange(N*N).reshape(N,N); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index',q.ravel().astype('i4'))
me.polygons.add(len(q)); me.polygons.foreach_set('loop_start',np.arange(0,q.size,4,dtype='i4')); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(q),bool)); at=me.attributes.new('snow','FLOAT','POINT'); at.data.foreach_set('value',snow.ravel().astype('f4')); me.update()
ob=bpy.data.objects.new('t',me); sc.collection.objects.link(ob)
mat=bpy.data.materials.new('m'); mat.use_nodes=True; nt=mat.node_tree; B=nt.nodes['Principled BSDF']; L=nt.links.new
def nn(t,**k):
    n=nt.nodes.new(t); [setattr(n,a,b) for a,b in k.items()]; return n
geo=nn('ShaderNodeNewGeometry'); sep=nn('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'],sep.inputs[0]); sp=nn('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'],sp.inputs[0])
nz=nn('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3.2; nz.inputs['Detail'].default_value=12; nz.inputs['Roughness'].default_value=.68
ma=lambda op,a,b: (lambda n:(L(a,n.inputs[0]) if hasattr(a,'links') else setattr(n.inputs[0],'default_value',a), L(b,n.inputs[1]) if hasattr(b,'links') else setattr(n.inputs[1],'default_value',b), n.outputs[0])[-1])(nn('ShaderNodeMath',operation=op))
s=ma('ADD',sep.outputs['Z'],ma('MULTIPLY',ma('SUBTRACT',nz.outputs[0],.5),.62)); s=ma('ADD',s,ma('MULTIPLY',ma('SUBTRACT',sp.outputs['Z'],2.2),.055))
ramp=nn('ShaderNodeMapRange'); ramp.inputs['From Min'].default_value=.44; ramp.inputs['From Max'].default_value=.53; L(s,ramp.inputs[0])
rk=nn('ShaderNodeTexNoise'); rk.inputs['Scale'].default_value=9; rk.inputs['Detail'].default_value=14; rk.inputs['Roughness'].default_value=.75
cr=nn('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.010,.011,.014,1); cr.color_ramp.elements[1].color=(.11,.11,.125,1); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[1].position=.75; L(rk.outputs[0],cr.inputs[0])
mx=nn('ShaderNodeMix',data_type='RGBA'); atn=nn('ShaderNodeAttribute',attribute_name='snow'); rr=nn('ShaderNodeMapRange'); rr.inputs[1].default_value=.46; rr.inputs[2].default_value=.60; tc=nn('ShaderNodeTexCoord'); mp=nn('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.28); L(tc.outputs['Object'],mp.inputs[0]); fn=nn('ShaderNodeTexNoise'); fn.inputs['Scale'].default_value=17; fn.inputs['Detail'].default_value=10; fn.inputs['Roughness'].default_value=.72; L(mp.outputs[0],fn.inputs[0]); L(ma('ADD',atn.outputs['Fac'],ma('MULTIPLY',ma('SUBTRACT',fn.outputs[0],.5),1.5)),rr.inputs[0]); L(rr.outputs[0],mx.inputs['Factor']); L(cr.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(.78,.81,.86,1); L(mx.outputs[2],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.8
bp=nn('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.05; L(rk.outputs[0],bp.inputs['Height']); L(bp.outputs[0],B.inputs['Normal'])
me.materials.append(mat)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.28,.42,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
sun=bpy.data.lights.new('s','SUN'); sun.energy=4.6; sun.angle=.015; sun.color=(1,.95,.88); so=bpy.data.objects.new('s',sun); so.rotation_euler=(math.radians(60),0,math.radians(-58)); sc.collection.objects.link(so)
cam=bpy.data.cameras.new('c'); cam.lens=38; co=bpy.data.objects.new('c',cam); co.location=(-.1,-6.2,1.15); co.rotation_euler=(math.radians(99.5),0,math.radians(-1)); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.render.film_transparent=True
sc.render.resolution_x=RX; sc.render.resolution_y=RY; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
sc.view_layers[0].use_pass_mist=False; sc.render.filepath=OUT+(sys.argv[4] if len(sys.argv)>4 else 'mtn.png'); bpy.ops.render.render(write_still=True)
