"""Bakes src/assets/fighter.bin, the 3D fighter in Combat, from the MakeHuman base mesh (CC0, as packaged by `anny`).
Run: python bake.py <anny/data/mpfb2> <out.bin>. Body, shorts, gloves, 22 bones, and a muscle id + strength per vertex."""
import sys, json, gzip, struct, numpy as np
D, OUT = sys.argv[1], sys.argv[2]
V, F, group = [], [], None
for l in open(f'{D}/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): group = l.split()[1]
    elif l.startswith('f ') and group in ('body', 'helper-l-eye', 'helper-r-eye'): F.append([int(t.split('/')[0]) - 1 for t in l.split()[1:]])
V = np.array(V)
def target(p, w):
    for l in gzip.open(f'{D}/targets/{p}.target.gz', 'rt'):
        t = l.split()
        if len(t) == 4 and t[0][0] != '#': V[int(t[0])] += w * np.array([float(x) for x in t[1:]])
M = 'macrodetails/'
target(M + 'caucasian-male-young', 1)
target(M + 'universal-male-young-maxmuscle-averageweight', .95); target(M + 'universal-male-young-averagemuscle-averageweight', .05)
target(M + 'height/male-young-maxmuscle-averageweight-maxheight', .35)
target(M + 'proportions/male-young-maxmuscle-averageweight-idealproportions', .8)

rig = json.load(open(f'{D}/rigs/standard/rig.game_engine.json')); rig = rig.get('bones', rig)
mesh_groups = json.load(open(f'{D}/mesh_metadata/basemesh_vertex_groups.json'))
def cube(n): return np.mean([V[a:b + 1].mean(0) if b > a else V[a] for a, b in mesh_groups[n]], axis=0)
def joint(e):
    if e['strategy'] == 'CUBE': return cube(e['cube_name'])
    if e['strategy'] == 'MEAN': return V[e['vertex_indices']].mean(0)
    if e['strategy'] == 'VERTEX': return V[e['vertex_index']]
    raise SystemExit(e)
BONES = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'] + [f'{b}_{s}' for s in 'lr' for b in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball')]
H = np.array([joint(rig[b]['head']) for b in BONES]); T = np.array([joint(rig[b]['tail']) for b in BONES])
body = sorted({i for f in F for i in f})
lo = V[body][:, 1].min(); S = 1.9 / (V[body][:, 1].max() - lo)
fix = lambda p: (p - [0, lo, 0]) * S
V, H, T = fix(V), fix(H), fix(T)

W = np.zeros((len(V), len(BONES)))
w = json.load(open(f'{D}/rigs/standard/weights.game_engine.json'))['weights']
for b, l in w.items():
    s = b[-1]
    t = b if b in BONES else f'hand_{s}' if b.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb') else None
    if t:
        for i, x in l: W[i, BONES.index(t)] += x
bi = BONES.index
for g in ('helper-l-eye', 'helper-r-eye'):
    for a, b in mesh_groups[g]: W[a:b + 1] = 0; W[a:b + 1, bi('head')] = 1
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

tri = np.array([t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3])) if len(set(t)) == 3] if all(len(f) == 4 for f in F) else [(f[0], f[k], f[k + 1]) for f in F for k in range(1, len(f) - 1)])
def normals(V, tri):
    n = np.zeros_like(V); c = np.cross(V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]])
    for k in range(3): np.add.at(n, tri[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
N = normals(V, tri)
# Split the skin of the trunk and limbs once (head, hands, feet are fine already) so muscle edges come out clean.
hv = lambda *b: sum(W[:, bi(x)] for x in BONES if x.split('_')[0] in b)
fine = (hv('head') < .5) & (hv('hand', 'ball') < .2) & (W[:, [bi('foot_l'), bi('foot_r')]].sum(1) < .6); fine[13380:] = False
for rounds in range(1):
    mid, nv, nw, out, base_n = {}, [], [], [], len(V)
    def m(a, b):
        k = (min(a, b), max(a, b))
        if not (fine[a] and fine[b]): return None
        if k not in mid:
            d = V[b] - V[a]; mid[k] = base_n + len(nv)
            nv.append((V[a] + V[b]) / 2 + ((-d @ N[a]) * N[a] + (d @ N[b]) * N[b]) / 8); nw.append((W[a] + W[b]) / 2)
        return mid[k]
    for a, b, c in tri:
        p, q, r = m(a, b), m(b, c), m(c, a); n = sum(t is not None for t in (p, q, r))
        if n == 3: out += [(a, p, r), (p, b, q), (r, q, c), (p, q, r)]
        elif n == 0: out.append((a, b, c))
        else:
            for _ in range(3):
                if n == 1 and p is not None: out += [(a, p, c), (p, b, c)]; break
                if n == 2 and r is None: out += [(a, p, c), (p, q, c), (p, b, q)]; break
                a, b, c, p, q, r = b, c, a, q, r, p
    extra = np.zeros(len(V), bool); V = np.r_[V, nv]; W = np.r_[W, nw]; tri = np.array(out); N = normals(V, tri); fine = np.r_[fine, np.ones(len(nv), bool)]
isbody = np.ones(len(V), bool); isbody[13380:19158] = False
body = np.unique(tri); bodymask = isbody
nb = [set() for _ in V]
for a, b, c in tri: nb[a] |= {b, c}; nb[b] |= {a, c}; nb[c] |= {a, b}

# ---- muscles: first match wins, on the left half (x > 0), mirrored
MUS = ['none', 'chest', 'front_delts', 'side_delts', 'rear_delts', 'lats', 'mid_back', 'traps', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves', 'shins', 'hip_flexors', 'neck']
P = V.copy(); side = P[:, 0] < 0; P[side, 0] *= -1; NN = N.copy(); NN[side, 0] *= -1
def along(b0, b1, e='head'):  # 0..1 down a limb, and the direction round it: angle 0 = front, 90 = outside
    a, c = H[bi(b0)], H[bi(b1)]; d = c - a; L = np.linalg.norm(d); d = d / L
    t = (P - a) @ d / L; r = P - a - np.outer((P - a) @ d, d)
    f = np.array([0, 0, 1.]); f -= d * (f @ d); f /= np.linalg.norm(f); o = np.cross(d, f); o = o if o[0] > 0 else -o
    return t, np.degrees(np.arctan2(r @ o, r @ f)), np.linalg.norm(r, axis=1)
ta, aa, _ = along('upperarm_l', 'lowerarm_l'); tf, _, _ = along('lowerarm_l', 'hand_l'); tt, at, _ = along('thigh_l', 'calf_l'); tc, ac, _ = along('calf_l', 'foot_l')
wl = lambda *b: sum(W[:, bi(x + '_l')] + W[:, bi(x + '_r')] for x in b)
arm, fore, hand, thigh, calf, foot, clav = wl('upperarm'), wl('lowerarm'), wl('hand'), wl('thigh'), wl('calf'), wl('foot', 'ball'), wl('clavicle')
x, y, z = P.T; nx, ny, nz = NN.T
ySh, yHip, yN = H[bi('upperarm_l')][1], H[bi('thigh_l')][1], H[bi('neck_01')][1]; xSh = H[bi('upperarm_l')][0]
yCh = H[bi('spine_03')][1]
json.dump({'sh': ySh, 'hip': yHip, 'neck': yN, 'xsh': xSh, 'ch': yCh, **{b: [round(float(c), 3) for c in H[i]] for i, b in enumerate(BONES)}}, sys.stderr)
mus = np.zeros(len(V), int); free = isbody.copy()
def put(name, m):
    global free
    m = m & free; mus[m] = MUS.index(name); free &= ~m
headish = W[:, bi('head')] > .5
free &= ~headish & (foot < .5) & (hand < .5)
armish = (arm + fore > .5)
put('forearms', fore > .5)
put('front_delts', (arm > .28) & (ta < .47) & (ta > -.4) & (aa > -50) & (aa < 52 - 40 * np.clip(ta, 0, 1)) & (nz > .05))
put('side_delts', (arm > .28) & (ta < .47) & (aa >= 8) & (aa < 128) & (nx + ny > .1))
put('rear_delts', (arm > .25) & (ta < .40) & (nz < 0))
put('biceps', (arm > .5) & (np.abs(aa) < 82))
put('triceps', arm > .5)
back, front = nz < -.02, nz >= -.02
put('neck', (W[:, bi('neck_01')] > .5) & (front | (x > .05)))
put('traps', (y > yCh + .12) & back & (x < .02 + (y - yCh + .06) * .55) | (y > ySh + .015) & (back | (ny > .55)))
put('calves', (calf > .5) & (np.abs(ac) > 62)); put('shins', calf > .5)
put('glutes', back & (y < yHip + .115) & (y > yHip - .085) & (x > .008))
put('hamstrings', (thigh > .4) & (np.abs(at) > 112) & (tt < 1.0))
put('adductors', (thigh > .35) & (at < -38) & (tt < .62))
put('hip_flexors', front & (y < yHip + .075) & (y > yHip - .03) & (x > .055) & (nz > .2))
put('quads', (thigh > .4) & (tt < .93))
put('chest', front & (y > yCh + .1) & (y < ySh + .03) & (nz > .1) & (x > .006) & (x < xSh + .03))
put('mid_back', back & (y > yCh - .08) & (x < .03 + np.clip(y - yCh + .08, 0, 1) * .42))
put('lats', (nz < .25) & (y > yHip + .2) & (y < ySh) & ((x > .05) | (y > yHip + .24)))
put('abs', front & (y > yHip + .02) & (y < yCh + .105) & (x < .082))
put('obliques', (y > yHip + .07) & (y < yCh + .08) & (x >= .07))
# tidy: majority vote, then softness = distance to the nearest border
for _ in range(5):
    new = mus.copy()
    for i in body:
        if nb[i]:
            c = np.bincount([mus[j] for j in nb[i]] + [mus[i]], minlength=len(MUS)); k = c.argmax()
            if c[k] > (len(nb[i]) + 1) * .5: new[i] = k
    mus = new
edge = np.array([1. if any(mus[j] != mus[i] for j in nb[i]) else 0. for i in range(len(V))])
def blur(a, n):
    for _ in range(n): a = np.array([(a[i] + sum(a[j] for j in nb[i])) / (1 + len(nb[i])) if nb[i] else a[i] for i in range(len(a))])
    return a
hump = lambda d, w: np.exp(-(d / w) ** 2)
isabs = mus == MUS.index('abs'); ya = (y - (yHip + .06)) / (yCh + .1 - yHip - .06)
lines = np.maximum(hump(x, .007), np.max([hump(ya - c, .035) for c in (.38, .63, .88)], axis=0) * (x < .075)) * (isabs & (ya > .1))
lines = np.maximum(lines, hump(x, .008) * ((mus == MUS.index('chest')) | (mus == MUS.index('none')) & front & (y > yCh + .1) & (y < ySh)))
lines = np.maximum(lines, hump(x, .012) * (back & (y > yHip + .15) & (y < yN)) * .9)
lines = np.maximum(lines, hump(at - 20, 7) * ((mus == MUS.index('quads')) & (tt > .45) & (tt < .85)) * .6)
lines = np.maximum(lines, hump(np.abs(ac) - 180, 12) * ((mus == MUS.index('calves')) & (tc < .5)) * .8)
quiet = (headish | (hand > .3) | (foot > .5) | ~bodymask)
groove = np.clip(blur(np.maximum(edge, lines), 1), 0, 1); groove[mus == 0] *= .35; groove[quiet] = 0
inner = blur(blur((groove < .25).astype(float), 3) ** 2, 2)
BUL = dict(chest=7, front_delts=6, side_delts=7, rear_delts=5, biceps=7, triceps=6, lats=6, traps=4, mid_back=3, abs=5, obliques=2, forearms=3, quads=6, hamstrings=5, calves=6, glutes=3)
bul = np.array([BUL.get(k, 0) for k in MUS]) / 1000
lit = np.clip(1.15 - 1.3 * blur(edge, 1), 0, 1); lit[mus == 0] = 0
V += N * ((inner * bul[mus] - groove * .0042) * ~quiet)[:, None]

# ---- shorts: the skin from waist to mid-thigh pushed out and smoothed; skin well under them is dropped
waist = yHip + .095; hem = .46
leg = thigh + wl('calf') > .3
inS = bodymask & (y < waist) & (((W[:, bi('pelvis')] + W[:, bi('spine_01')] + thigh) > .6)) & (tt < hem) & (foot + calf < .3) & (hand + fore + arm < .1)
Sset = inS.copy()
for i in body:
    if not inS[i] and any(inS[j] for j in nb[i]) and bodymask[i]: Sset[i] = True
ids = np.where(Sset)[0]; remap = -np.ones(len(V), int); remap[ids] = np.arange(len(ids))
stri = tri[Sset[tri].all(1)]
SV = V[ids].copy(); snb = [[remap[j] for j in nb[i] if Sset[j]] for i in ids]
border = np.array([len(snb[k]) < len(nb[i]) for k, i in enumerate(ids)])
for _ in range(14):
    av = np.array([SV[q].mean(0) for q in snb]); SV = np.where(border[:, None], SV, SV * .45 + av * .55)
Sn = normals(SV, remap[stri]); k = np.clip(tt[ids] / hem, 0, 1); legb = border & (k > .5); wb = border & (k <= .5)
ax = (H[bi('calf_l')] - H[bi('thigh_l')]); La = np.linalg.norm(ax); ax = ax / La; axs = np.where((V[ids][:, 0] < 0)[:, None], ax * [-1, 1, 1], ax)
SV += axs * ((hem + .02 - tt[ids]) * La * legb)[:, None]; SV[wb, 1] = waist
SV += Sn * (.009 + .020 * k)[:, None]
fold = np.sin(np.radians(at[ids]) * 5 + tt[ids] * 9) * .0035 * np.clip(k * 1.5 - .3, 0, 1); SV += Sn * fold[:, None]
# waistband and a split-side stripe via the "tone" channel
band = (SV[:, 1] > waist - .03) & (k < .2)
hide = inS.copy()
for _ in range(3): hide = np.array([hide[i] and all(hide[j] for j in nb[i]) for i in range(len(V))])
drop = hide | ((hand > .45) & bodymask)
btri = tri[~drop[tri].any(1)]

# ---- gloves, on the hand bone
def ell(c, ax, r, nu=20, nv=14, p=2.4):
    vs, fs = [], []
    for j in range(nv + 1):
        for i in range(nu):
            th, ph = np.pi * j / nv, 2 * np.pi * i / nu
            q = np.array([np.cos(th), np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph)]); q = q / (np.abs(q) ** p).sum() ** (1 / p)
            vs.append(c + (q * r) @ ax)
    for j in range(nv):
        for i in range(nu):
            a, b, c2, d = j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + i, (j + 1) * nu + (i + 1) % nu
            fs += [(a, c2, b), (b, c2, d)]
    return np.array(vs), np.array(fs)
parts = []
for s in 'lr':
    h = H[bi(f'hand_{s}')]; e = H[bi(f'lowerarm_{s}')]; d = (h - e) / np.linalg.norm(h - e)
    hv = V[(W[:, bi(f'hand_{s}')] > .6)]; th = json.loads(json.dumps(rig[f'thumb_03_{s}']['tail'])); tp = fix(joint(th)) if False else None
    sg = 1 if s == 'l' else -1
    thumb = np.array([0, 0, 1.]); thumb -= d * (thumb @ d); thumb /= np.linalg.norm(thumb); palm = np.cross(d, thumb)
    if palm[0] * sg > 0: palm = -palm
    ax = np.array([d, thumb, palm])
    for c, r, a, p in [((.088, 0, .004), (.082, .062, .056), ax, 2.5), ((.066, .052, .022), (.052, .025, .027), ax, 2.1), ((-.018, 0, 0), (.062, .047, .043), ax, 4.5)]:
        vs, fs = ell(h + np.array(c) @ ax, a, np.array(r), p=p)
        n = normals(vs, fs)
        if ((vs - vs.mean(0)) * n).sum() < 0: fs = fs[:, ::-1]; n = -n
        parts.append((vs, fs, n, bi(f'hand_{s}'), 3 if c[0] > 0 else 4))

# ---- pack. part: 0 skin, 1 shorts, 2 band, 3 glove, 4 cuff, 5 eye, 6 scalp
used = np.unique(btri); rm = -np.ones(len(V), int); rm[used] = np.arange(len(used))
Nb = normals(V, btri)
part = np.where(isbody, 0, 5)
hy = H[bi('head')]; hair = headish & bodymask & (y > hy[1] + .03) & (z < hy[2] + .005 + np.clip((y - hy[1] - .03) * 1.0, 0, 9)) & (z < hy[2] + .075)
tone = blur(hair.astype(float), 1)
pos = [V[used]]; nor = [Nb[used]]; wei = [W[used]]; mu = [mus[used]]; li = [lit[used]]; gr = [groove[used]]; pa = [part[used]]; to = [tone[used]]; ix = [rm[btri]]; o = len(used)
pos.append(SV); nor.append(normals(SV, remap[stri])); wei.append(W[ids]); mu.append(mus[ids]); li.append(lit[ids] * .8); gr.append(np.zeros(len(ids))); pa.append(np.ones(len(ids))); to.append(band.astype(float)); ix.append(remap[stri] + o); o += len(ids)
for vs, fs, n, b, pt in parts:
    wv = np.zeros((len(vs), len(BONES))); wv[:, b] = 1
    pos.append(vs); nor.append(n); wei.append(wv); mu.append(np.zeros(len(vs))); li.append(np.zeros(len(vs))); gr.append(np.zeros(len(vs))); pa.append(np.full(len(vs), pt)); to.append(np.zeros(len(vs))); ix.append(fs + o); o += len(vs)
pos, nor, wei, mu, li, gr, pa, to, ix = map(np.concatenate, (pos, nor, wei, mu, li, gr, pa, to, ix))
top = np.argsort(-wei, axis=1)[:, :4]; tw = np.take_along_axis(wei, top, 1); tw = np.round(tw / tw.sum(1, keepdims=True) * 255).astype(int); tw[:, 0] += 255 - tw.sum(1)
assert len(pos) < 65536
mn, mx = pos.min(0), pos.max(0); sc = (mx - mn)
q = np.round((pos - mn) / sc * 65535).astype('<u2')
meta = {'n': len(pos), 'i': int(ix.size), 'min': mn.tolist(), 'size': sc.tolist(), 'bones': BONES, 'head': np.round(H, 5).tolist(), 'tail': np.round(T, 5).tolist(), 'muscles': MUS}
j = json.dumps(meta, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
buf = struct.pack('<I', len(j)) + j
for a in (np.c_[q, np.round(to * 65535)].astype('<u2'), np.c_[np.round(nor * 127), np.zeros(len(q))].astype('i1'), top.astype('u1'), tw.astype('u1'), np.c_[mu, np.round(li * 255), np.round(np.clip(gr, 0, 1) * 255), pa].astype('u1'), ix.astype('<u2')): buf += a.tobytes()
open(OUT, 'wb').write(buf)
print('\n', len(pos), 'verts', ix.size // 3, 'tris', len(buf) // 1024, 'KB', len(gzip.compress(buf)) // 1024, 'KB gz', {MUS[k]: int((mus == k).sum()) for k in range(len(MUS))})
