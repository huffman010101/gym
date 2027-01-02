import bpy,math,sys,numpy as np
from mathutils import Vector
OUT='/tmp/art/'; W,H,SPP=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); name=sys.argv[1]
rng=np.random.default_rng(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.context
def mat(c,r=.5,m=0,bump=None,e=0,coat=0):
    M=bpy.data.materials.new('m'); M.use_nodes=True; n=M.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(c,c,c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat
    if e: b.inputs['Emission Color'].default_value=(1,1,1,1); b.inputs['Emission Strength'].default_value=e
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump[0]; t.inputs['Detail'].default_value=8; u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump[1]; u.inputs['Distance'].default_value=bump[2] if len(bump)>2 else .02
        tc=n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'],t.inputs[0]); n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal'])
    return M
def fin(o,M,bev=0,smooth=True,seg=3):
    o.data.materials.append(M)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if smooth and hasattr(o.data,'polygons'):
        for p in o.data.polygons: p.use_smooth=True
        if bev: w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def cyl(r,d,loc,rot=(0,0,0),M=None,v=96,bev=0): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=v); return fin(C.object,M,bev)
def box(s,loc,rot=(0,0,0),M=None,bev=.02): bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=C.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,M,bev,True)
def sph(r,loc,M): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=96,ring_count=48); return fin(C.object,M)
def tor(R,r,loc,rot,M): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=loc,rotation=rot,major_segments=96,minor_segments=16); return fin(C.object,M)
def mesh(v,f,M,smooth=True):
    me=bpy.data.meshes.new('x'); me.from_pydata([tuple(map(float,a)) for a in v],[],[tuple(map(int,a)) for a in f]); o=bpy.data.objects.new('x',me); sc.collection.objects.link(o); return fin(o,M,0,smooth)
def gridm(Z,X,Y,M):
    n,m=Z.shape; v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(n*m).reshape(n,m); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return mesh(v,q,M)
def area(loc,tgt,size,e,sy=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def camera(loc,tgt,lens=50,f=None,fd=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=fd or (Vector(tgt)-Vector(loc)).length
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.012
P=math.pi
def gym():
    fl=mat(.03,.55,0,(60,.5,.01)); box((30,30,.1),(0,0,-.05),M=fl,bev=0)
    rub=mat(.022,.5,0,(90,.25,.004)); met=mat(.75,.22,1); 
    def db(x,y,z,rz,s=1):
        R=(P/2,0,rz); d=Vector((math.sin(rz),-math.cos(rz),0))
        cyl(.045*s,.5*s,(x,y,z),R,met,64)
        for sg in(1,-1):
            for k,(rr,t) in enumerate(((.30,.15),(.30,.13),(.24,.07))):
                off=(.20+[0,.155,.27][k])*s*sg+ .03*sg; cyl(rr*s,t*s,(x+d.x*off,y+d.y*off,z),R,rub,96,.022*s)
            off=.53*s*sg; cyl(.12*s,.03*s,(x+d.x*off,y+d.y*off,z),R,met,64,.008)
    for i in range(6): db(-1.9+i*.86,.7+i*.42,.30,-.5)
    db(1.0,-1.15,.30,.75,1.05)
    area((3,3,3.2),(0,0,.2),2.5,420); area((-4,-1,2),(0,.5,.3),1,190,3); area((2.5,-4,2.5),(.9,-1,.3),1,70); area((0,5,1.4),(0,0,.4),5,70,.5)
    camera((.1,-4.6,1.25),(.25,.3,.38),46,2.0,3.9)
def combat():
    lea=mat(.05,.38,0,(28,.35,.01),coat=.3); met=mat(.7,.25,1); seam=mat(.02,.6)
    x=1.0; cyl(.44,3.2,(x,0,-.45),(0,0,0),lea,128,.05)
    for z in(-.9,-.3,.35,.85): tor(.442,.014,(x,0,z),(0,0,0),seam)
    for z in(1.0,): tor(.443,.028,(x,0,z),(0,0,0),seam)
    for a in range(4):
        for k in range(13):
            t=k/12; an=a*P/2+.5; r=.38*(1-t); tor(.05,.013,(x+math.cos(an)*r,math.sin(an)*r,1.17+t*1.1),(P/2 if k%2 else 0,.4,an),met)
    box((40,.2,20),(0,5,0),M=mat(.16,.9,0,(1.1,.9,.25)),bev=0)
    area((3.2,1.4,1.8),(x,0,.2),.7,520,3); area((-1.6,1.9,1.0),(x,0,.2),.5,260,3); area((-1.6,1.5,4.6),(-1.0,5,.6),.5,700); area((-2.5,-4,3),(x,0,.3),1.2,90)
    camera((-.1,-4.9,.25),(.12,0,.45),42,2.2,4.75)
def mind():
    # a maze seen low across its walls
    n=17; g=np.ones((2*n+1,2*n+1),int); st=[(0,0)]; g[1,1]=0; seen={(0,0)}
    while st:
        a,b=st[-1]; nb=[(a+i,b+j,i,j) for i,j in((1,0),(-1,0),(0,1),(0,-1)) if 0<=a+i<n and 0<=b+j<n and (a+i,b+j) not in seen]
        if not nb: st.pop(); continue
        c,d,i,j=nb[rng.integers(len(nb))]; g[2*a+1+i,2*b+1+j]=0; g[2*c+1,2*d+1]=0; seen.add((c,d)); st.append((c,d))
    M=mat(.32,.55,0,(25,.15,.01)); V=[];F=[]; h=.62
    for a in range(2*n+1):
        for b in range(2*n+1):
            if g[a,b]:
                x0,y0=(a-n)*.5,(b-n)*.5; k=len(V); V+=[(x0,y0,0),(x0+.5,y0,0),(x0+.5,y0+.5,0),(x0,y0+.5,0),(x0,y0,h),(x0+.5,y0,h),(x0+.5,y0+.5,h),(x0,y0+.5,h)]
                F+=[(k+4,k+5,k+6,k+7),(k,k+1,k+5,k+4),(k+1,k+2,k+6,k+5),(k+2,k+3,k+7,k+6),(k+3,k,k+4,k+7)]
    # light the true route through the middle
    from collections import deque
    S0,T0=(13,5),(25,25); prev={S0:None}; Q=deque([S0])
    while Q:
        u=Q.popleft()
        for i,j in((1,0),(-1,0),(0,1),(0,-1)):
            k=(u[0]+i,u[1]+j)
            if g[k]==0 and k not in prev: prev[k]=u; Q.append(k)
    LIT=[];u=T0
    while u: LIT.append(((u[0]-n)*.5+.25,(u[1]-n)*.5+.25)); u=prev[u]
    mesh(V,F,M,False); box((40,40,.1),(0,0,-.05),M=mat(.25,.4),bev=0)
    [sph(.13,(px,py,.35),mat(1,.3,0,None,15)) for px,py in LIT]
    area((9,6,3.0),(0,0,0),1.5,900); area((-8,8,5),(0,0,0),3,160)
    camera((-.3,-8.2,5.0),(.35,-.5,.1),44,5,7.5)
def aura():
    n=900; u=np.linspace(-5,5,n); X,Y=np.meshgrid(u,np.linspace(-3,5,n)); q=X*.55+.5*np.sin(Y*.7)+.25*np.sin(X*.9+Y*.4)
    Z=.55*np.sin(q*2.3+Y*.55)+.22*np.sin(q*5.1-Y*.8+1)+.09*np.sin(q*11+Y*1.7)+.16*np.sin(Y*1.3+X*.3)
    gridm(Z,X,Y,mat(.18,.24,.55)); area((4,4,3),(0,0,0),1.2,420,5); area((-5,2,2.2),(0,1,0),.6,220,5); area((0,-2,6),(0,1,0),3,60)
    camera((0,-4.6,2.5),(.1,.6,0),44,4,5)
def money():
    G=mat(.72,.24,1,(60,.12,.004)); box((40,40,.1),(0,0,-.05),M=mat(.02,.22),bev=0)
    def coin(x,y,z,rx=0,ry=0):
        r=.36; a=rng.uniform(0,6); o=cyl(r,.062,(x,y,z),(rx,ry,a),G,120,.010)
        t=tor(r-.045,.010,(x,y,z+.031),(rx,ry,0),G)
    st=[(-2.1,1.7,5),(-1.3,1.0,8),(-.4,1.2,12),(.45,.5,17),(1.3,.9,23),(2.2,.55,30)]
    for x,y,k in st:
        for i in range(k): coin(x+rng.normal(0,.012),y+rng.normal(0,.012),.033+i*.066)
    for x,y in((-.5,-.55),(.25,-.95),(1.35,-.6),(-1.5,-.3)): coin(x,y,.033)
    o=cyl(.36,.062,(.72,-.52,.355),(P/2,.0,.5),G,120,.010)
    area((4,3,4),(0,.5,.6),1.5,330); area((-4,0,2.5),(0,.5,.5),.7,120,3); area((0,5,2),(0,0,1),6,90,.6)
    camera((-.3,-5.0,1.35),(.45,.5,.72),44,2.4,5.4)
def football():
    ph=(1+5**.5)/2; V=[]
    for a,b,c in((0,1,3*ph),(1,2+ph,2*ph),(ph,2,2*ph+1)):
        for i in(1,-1):
            for j in(1,-1):
                for k in(1,-1):
                    p=(a*i,b*j,c*k)
                    for s in range(3): V.append(tuple(np.round((p[s],p[(s+1)%3],p[(s+2)%3]),6)))
    V=np.array(sorted(set(V))); V/=np.linalg.norm(V[0])
    from scipy.spatial import ConvexHull
    hull=ConvexHull(V); pl={}
    for eq,sx in zip(hull.equations,hull.simplices): pl.setdefault(tuple(np.round(eq,3)),set()).update(sx)
    wh=mat(.72,.35,0,(120,.1,.002),coat=.2); bl=mat(.02,.35,0,(120,.1,.002),coat=.2); R=.62; c0=np.array([1.15,0,R*.98])
    rot=np.array(bpy.app.driver_namespace and [[1,0,0],[0,1,0],[0,0,1]]); import mathutils; rm=np.array(mathutils.Euler((.5,.35,.3)).to_matrix())
    for eq,ids in pl.items():
        ids=list(ids); n=np.array(eq[:3]); pc=V[ids].mean(0); t=V[ids[0]]-pc; t/=np.linalg.norm(t); b=np.cross(n,t); ids.sort(key=lambda i:math.atan2((V[i]-pc)@b,(V[i]-pc)@t)); poly=V[ids]; m=14; k=len(ids); vs=[pc]; 
        for r in range(1,m+1):
            for e in range(k):
                for s in range(m): vs.append(pc+( poly[e]*(1-s/m)+poly[(e+1)%k]*s/m-pc)*(r/m))
        vs=np.array(vs); d=np.linalg.norm(vs,axis=1,keepdims=True); rr=np.ones(len(vs)); rr[-k*m:]=.955; rr[-2*k*m:-k*m]=.992; vs=(vs/d*rr[:,None]*R)@rm.T+c0
        L=k*m; f=[(0,1+i,1+(i+1)%L) for i in range(L)]+[(1+(r-1)*L+i,1+r*L+i,1+r*L+(i+1)%L,1+(r-1)*L+(i+1)%L) for r in range(1,m) for i in range(L)]
        mesh(vs,f,bl if k==5 else wh)
    N=90000; x=rng.uniform(-6,6,N); y=-3.6+rng.power(1.4,N)*12; h=rng.uniform(.07,.17,N); a=rng.uniform(0,2*P,N); lx,ly=rng.normal(0,.05,N),rng.normal(0,.05,N); ww=.008
    v=np.stack([np.stack([x-ww*np.cos(a),y-ww*np.sin(a),0*x],-1),np.stack([x+ww*np.cos(a),y+ww*np.sin(a),0*x],-1),np.stack([x+lx,y+ly,h],-1)],1).reshape(-1,3)
    me=bpy.data.meshes.new('g'); me.vertices.add(3*N); me.vertices.foreach_set('co',v.ravel().astype('f4')); me.loops.add(3*N); me.loops.foreach_set('vertex_index',np.arange(3*N,dtype='i4')); me.polygons.add(N); me.polygons.foreach_set('loop_start',np.arange(0,3*N,3,dtype='i4')); me.update(); o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); me.materials.append(mat(.16,.6))
    box((40,40,.02),(0,0,-.01),M=mat(.02,.9),bev=0)
    for i in range(7): 
        for j in range(3): sph(.10,(-5.2+i*.42,16,4.0+j*.42),mat(1,.5,0,None,40))
    area((-4,8,5),(1,0,.4),2,900); area((4,3,3),(1.1,0,.6),1,260); area((0,-4,3),(1,0,.4),2,45)
    camera((-.1,-4.3,.62),(.15,0,.78),40,1.8,4.35)
def padel():
    ct=mat(.10,.85,0,(140,.6,.01)); box((40,40,.1),(0,0,-.05),M=ct,bev=0); box((.14,30,.012),(-.75,0,.004),(0,0,-.35),mat(.8,.8),0)
    fz=mat(.55,.95,0,(70,.9,.03)); R=.5
    def ball(x,y,rz,r=R):
        t=np.linspace(0,2*P,260); A=.44; 
        sph(r,(x,y,r),fz); a,b=.75*r,.25*r; cx=a*np.cos(t)+b*np.cos(3*t); cy=a*np.sin(t)-b*np.sin(3*t); cz=2*(a*b)**.5*np.sin(2*t); p=np.stack([cx,cy,cz],-1); p=p/np.linalg.norm(p,axis=1,keepdims=True)*r*1.0
        import mathutils; p=p@np.array(mathutils.Euler((.6,.5,rz)).to_matrix()).T+np.array([x,y,r])
        cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.022*r/R; s=cu.splines.new('POLY'); s.points.add(len(p)-1); s.points.foreach_set('co',np.c_[p,np.ones(len(p))].ravel()); s.use_cyclic_u=True; o=bpy.data.objects.new('c',cu); sc.collection.objects.link(o); cu.materials.append(mat(.9,.7))
    ball(1.15,-.1,.4); ball(2.35,1.7,1.9)
    net=mat(.35,.6); 
    for i in range(70): box((.012,.012,1.5),(-6+i*.18,4.5,.75),M=net,bev=0)
    for j in range(9): box((13,.012,.012),(0,4.5,.08+j*.17),M=net,bev=0)
    box((13,.03,.14),(0,4.48,1.55),M=mat(.85,.7),bev=.01)
    area((4,4,4),(1,0,.4),1.5,520); area((-4,1,2),(1,0,.5),.8,150,3); area((-3,9,4),(-1,4.5,1),3,300)
    camera((-.1,-4.2,.9),(.25,0,.66),42,2.0,4.25)
def uni():
    box((40,40,.1),(0,0,-.05),M=mat(.05,.35,0,(6,.15,.02)),bev=0); pg=mat(.62,.9,0,None)
    z=0; cs=[.05,.22,.09,.3,.04,.16,.25]
    for i in range(7):
        t=rng.uniform(.15,.28); l,d=rng.uniform(1.75,2.1),rng.uniform(1.2,1.4); rz=rng.uniform(-.16,.16); cx=.9+rng.uniform(-.06,.06); M=mat(cs[i],.5,0,(150,.3,.004))
        for s in(0,1): box((l,d,.022),(cx,0,z+.011+s*(t-.022)),(0,0,rz),M,.006)
        box((l,.03,t),(cx+math.sin(rz)*d/2,-math.cos(rz)*d/2,z+t/2),(0,0,rz),M,.012) if i%2 else None
        box((l-.06,d-.06,t-.04),(cx,0,z+t/2),(0,0,rz),pg,.002)
        for k in range(int(t/.016)): box((l-.055,d-.055,.0025),(cx,0,z+.025+k*.016),(0,0,rz),mat(.35,.9),0)
        z+=t
    # an open book lying in front
    n=60; u=np.linspace(-1,1,2*n); yy=np.linspace(-.62,.62,12); X,Y=np.meshgrid(u,yy); Z=.05+.16*np.exp(-np.abs(X)*2.2)*(1-np.exp(-np.abs(X)*16))+.02*np.abs(X); 
    o=gridm(Z,X*.95-1.45,Y-.2,pg); o.rotation_euler=(0,0,0)
    for sd in(-1,1):
        for k in range(15): box((.66,.012,.002),(-1.45+sd*.5,.32-k*.065,.115+0*k),(0,sd*.10,0),mat(.08,.9),0)
    area((3.5,2.5,4),(.5,0,.6),1.2,330); area((-4,1,2.4),(0,0,.5),.8,140,2.5); area((-1,-5,3),(.6,0,.5),2,110)
    camera((-.15,-5.0,1.7),(.15,0,.72),46,3,5.1)
globals()[name]()
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True)
