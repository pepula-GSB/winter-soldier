"""Stylised WWII-style soldier (no insignia) -> soldier.glb (glTF 2.0, Y-up, meters, faces +Z)."""
import json, struct, math, sys
import numpy as np

# ---------- materials ----------
MATS = {
    "coat":    ((0x5f, 0x6b, 0x52), 0.0, 0.85),
    "collar":  ((0x2f, 0x3d, 0x2c), 0.0, 0.85),
    "trouser": ((0x55, 0x5c, 0x4e), 0.0, 0.85),
    "helmet":  ((0x4b, 0x52, 0x45), 0.2, 0.6),
    "boots":   ((0x1b, 0x1b, 0x1b), 0.0, 0.45),
    "sole":    ((0x0e, 0x0e, 0x0e), 0.0, 0.7),
    "leather": ((0x26, 0x1d, 0x16), 0.0, 0.55),
    "skin":    ((0xe0, 0xb8, 0x96), 0.0, 0.8),
    "wood":    ((0x7a, 0x4a, 0x24), 0.0, 0.6),
    "metal":   ((0x3c, 0x3e, 0x42), 0.55, 0.45),
    "button":  ((0x9a, 0x9a, 0x88), 0.7, 0.4),
    "canister":((0x5a, 0x60, 0x4f), 0.4, 0.55),
    "canvas":  ((0x8a, 0x80, 0x60), 0.0, 0.9),
    "goggle":  ((0x3b, 0x2b, 0x1e), 0.0, 0.6),
    "glass":   ((0x6f, 0xa0, 0xb0), 0.3, 0.1),
    "lip":     ((0x96, 0x5d, 0x50), 0.0, 0.88),
    "shadow":  ((0xb9, 0x80, 0x64), 0.0, 0.90),
    "ivory":   ((0xe7, 0xe4, 0xda), 0.0, 0.75),
    "eye":     ((0x11, 0x11, 0x11), 0.0, 0.5),
    "hair":    ((0x3a, 0x2a, 0x1e), 0.0, 0.9),
    "cap":     ((0x5e, 0x67, 0x58), 0.0, 0.9),
    "capdark": ((0x2f, 0x3d, 0x2c), 0.0, 0.9),
    "visor":   ((0x14, 0x14, 0x14), 0.3, 0.3),
    "cord":    ((0xb8, 0xb8, 0xb0), 0.8, 0.35),
    "fur":     ((0x6e, 0x63, 0x55), 0.0, 1.0),
    "furtop":  ((0x5a, 0x50, 0x44), 0.0, 0.9),
    "bluse":   ((0x6a, 0x72, 0x60), 0.0, 0.85),
    "bluse_c": ((0x2f, 0x3d, 0x2c), 0.0, 0.85),
    "bluse_t": ((0x5e, 0x63, 0x58), 0.0, 0.85),
    "winter":  ((0xe6, 0xe3, 0xda), 0.0, 0.9),
    "winter_c":((0xc4, 0xc0, 0xb5), 0.0, 0.9),
    "winter_t":((0xd9, 0xd6, 0xcc), 0.0, 0.9),
    "tropen":  ((0xa3, 0x92, 0x5f), 0.0, 0.9),
    "tropen_c":((0x93, 0x83, 0x52), 0.0, 0.9),
    "tropen_t":((0x9a, 0x8b, 0x5e), 0.0, 0.9),
    "panzer":  ((0x22, 0x23, 0x24), 0.0, 0.85),
    "panzer_c":((0x16, 0x16, 0x17), 0.0, 0.85),
    "tarn":    ((0x7d, 0x7c, 0x55), 0.0, 0.9),
    "tarn1":   ((0x4a, 0x53, 0x33), 0.0, 0.9),
    "tarn2":   ((0x9e, 0x86, 0x58), 0.0, 0.9),
    "parka":   ((0x7a, 0x7e, 0x77), 0.0, 0.95),
    "parka_c": ((0x5c, 0x60, 0x5a), 0.0, 0.95),
    "furtrim": ((0xd6, 0xcf, 0xc0), 0.0, 1.0),
    "sw_r":    ((0xb3, 0x20, 0x2c), 0.0, 0.95),
    "sw_w":    ((0xf0, 0xec, 0xe4), 0.0, 0.95),
    "sw_g":    ((0x2e, 0x6b, 0x3a), 0.0, 0.95),
    "whelm":   ((0xe4, 0xe4, 0xde), 0.2, 0.7),
    "santa":   ((0xc0, 0x1e, 0x2a), 0.0, 0.9),
    "wool":    ((0x6a, 0x6e, 0x72), 0.0, 1.0),
    "capblack":((0x1e, 0x1f, 0x21), 0.0, 0.9),
    "bakelite":((0x3a, 0x2a, 0x22), 0.1, 0.5),
    "pea":     ((0xff, 0xff, 0xff), 0.0, 0.95),
    "pea_c":   ((0x4a, 0x34, 0x2a), 0.0, 0.95),
    "sumpf":   ((0xff, 0xff, 0xff), 0.0, 0.95),
    "sumpf_c": ((0x5a, 0x5e, 0x34), 0.0, 0.95),
    "metal2":  ((0x25, 0x27, 0x2a), 0.6, 0.4),
    "phos":    ((0x4e, 0x52, 0x57), 0.45, 0.55),
    "woodL":   ((0x8c, 0x5a, 0x2c), 0.0, 0.55),
    "grain":   ((0x6b, 0x40, 0x1e), 0.0, 0.6),
    "wood2":   ((0x5c, 0x36, 0x1a), 0.0, 0.6),
}
import os
# textured materials: name -> (image path, metres covered by one tile horizontally)
_TD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "tex")
# name -> (image, metres per tile horizontally, height/width of the image, glTF wrap mode)
TEX = {"pea": (os.path.join(_TD, "erbsentarn.jpg"), 0.6, 704 / 512, 33648),        # mirrored repeat
       "sumpf": (os.path.join(_TD, "sumpftarn.jpg"), 0.5, 462 / 512, 10497)}       # seamless tile, plain repeat
tris = {}  # group -> material -> list of (3,3) arrays
CUR = "base"
def group(name):
    global CUR
    CUR = name

# ---------- transforms ----------
def T(x, y, z):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m
def S(x, y, z):
    return np.diag([x, y, z, 1.0])
def Rx(a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4); m[1:3, 1:3] = [[c, -s], [s, c]]; return m
def Ry(a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4); m[0, 0], m[0, 2], m[2, 0], m[2, 2] = c, s, -s, c; return m
def Rz(a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4); m[:2, :2] = [[c, -s], [s, c]]; return m

def frame_to(p0, p1, up=(0, 0, 1)):
    """Matrix mapping local Y axis (0..1) onto segment p0->p1 (length baked in)."""
    p0, p1 = np.array(p0, float), np.array(p1, float)
    d = p1 - p0; L = np.linalg.norm(d); y = d / L
    u = np.array(up, float)
    if abs(np.dot(u, y)) > 0.95: u = np.array([1.0, 0, 0])
    x = np.cross(y, u); x /= np.linalg.norm(x)
    z = np.cross(x, y)
    m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y * L, z, p0
    return m

def emit(mat, faces, M):
    """faces: list of polygons (lists of xyz, CCW from outside). Fan-triangulate, transform."""
    for poly in faces:
        P = np.c_[np.array(poly, float), np.ones(len(poly))] @ M.T
        P = P[:, :3]
        for i in range(1, len(P) - 1):
            tris.setdefault(CUR, {}).setdefault(mat, []).append(np.array([P[0], P[i], P[i + 1]]))

# ---------- primitives (local space) ----------
# Ring loft preserves the original body dimensions and accessory alignment.
def loft(mat, M, rings, n=16, power=1.0, folds=0.0, caps=True):
    # rings: y, x radius, z radius, optional vertical-axis offsets
    verts = []
    for k, row in enumerate(rings):
        y, rx, rz = row[:3]
        cx, cz = row[3:] if len(row) == 5 else (0, 0)
        ring = []
        for i in range(n):
            a = 2 * math.pi * i / n
            c, ss = math.cos(a), math.sin(a)
            f = 1 + folds * (0.65 * math.sin(5*a + k*.8) + .35 * math.cos(7*a-k*.7))
            ring.append((cx + rx*f*math.copysign(abs(c)**power,c), y, cz + rz*f*math.copysign(abs(ss)**power,ss)))
        verts.append(ring)
    faces = []
    for lo, hi in zip(verts, verts[1:]):
        faces.extend([lo[i], hi[i], hi[(i+1)%n], lo[(i+1)%n]] for i in range(n))
    if caps:
        faces.extend([verts[0], verts[-1][::-1]])
    emit(mat, faces, M)

SOFT = {"skin","coat","collar","trouser","boots","leather","canvas","hair","cap","capdark",
        "fur","furtop","bluse","bluse_c","bluse_t","winter","winter_c","winter_t","tropen",
        "tropen_c","tropen_t","panzer","panzer_c","tarn","parka","parka_c","furtrim","wool",
        "capblack","pea","pea_c","sumpf","sumpf_c","shadow","lip","ivory","eye"}

def box(mat, M, sx=1, sy=1, sz=1):
    x, y, z = sx / 2, sy / 2, sz / 2
    if mat in SOFT and not CUR.startswith("gun_") and min(sx,sy,sz) >= .02:
        b = min(x,y,z) * .28
        loft(mat,M,[(-y,x-b,z-b),(-y+b,x,z),(y-b,x,z),(y,x-b,z-b)],12,.42)
        return
    v = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    f = [(4,5,6,7),(1,0,3,2),(0,4,7,3),(5,1,2,6),(7,6,2,3),(0,1,5,4)]
    emit(mat, [[v[i] for i in q] for q in f], M)

def frustum(mat, M, rb, rt, h=1.0, n=8, caps=True, y0=0.0):
    a = [2 * math.pi * i / n + math.pi / n for i in range(n)]
    B = [(rb * math.cos(t), y0, rb * math.sin(t)) for t in a]
    U = [(rt * math.cos(t), y0 + h, rt * math.sin(t)) for t in a]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        if rt > 1e-6:
            faces.append([B[i], U[i], U[j], B[j]])
        else:
            faces.append([B[i], (0, y0 + h, 0), B[j]])
    if caps:
        faces.append(B[:])                      # bottom (CCW seen from below)
        if rt > 1e-6: faces.append(U[::-1])     # top
    emit(mat, faces, M)

def sphere(mat, M, r=1.0, n=8, rings=6, hemi=False):
    top = math.pi / 2
    bot = 0.0 if hemi else -math.pi / 2
    lat = [bot + (top - bot) * k / rings for k in range(rings + 1)]
    lon = [2 * math.pi * i / n for i in range(n)]
    P = lambda la, lo: (r * math.cos(la) * math.cos(lo), r * math.sin(la), r * math.cos(la) * math.sin(lo))
    faces = []
    for k in range(rings):
        for i in range(n):
            j = (i + 1) % n
            a, b = P(lat[k], lon[i]), P(lat[k], lon[j])
            c, d = P(lat[k + 1], lon[j]), P(lat[k + 1], lon[i])
            if k == rings - 1:
                faces.append([a, d, b])
            elif k == 0 and not hemi:
                faces.append([a, d, c])
            else:
                faces.append([a, d, c, b])
    if hemi:
        faces.append([P(0, lo) for lo in lon])
    emit(mat, faces, M)

def limb(mat, p0, p1, r0, r1=None, n=8, up=(0, 0, 1)):
    frustum(mat, frame_to(p0, p1, up) @ S(1, 1, 1), r0, r1 if r1 is not None else r0, 1.0, n)

def beam(mat, p0, p1, w, d, up=(0, 0, 1)):
    """Box along segment p0->p1 with cross-section w (local x) by d (local z)."""
    F = frame_to(p0, p1, up)
    # unit-length along Y in F; build box occupying y in [0,1]
    L = 1.0
    M = F @ T(0, 0.5, 0)
    # scale x/z in world units: F's x,z columns are unit, y column has length
    box(mat, M, w, L, d)

def lerp(a, b, t): return tuple(np.array(a) + (np.array(b) - np.array(a)) * t)

# ---------- articulated legs ----------
# Leg geometry goes into sub-groups "<group>/legL" (thigh, pivot at the hip) and
# "<group>/legL/shin" (pivot at the knee); L = +x side. write_glb turns them into child nodes.
HIP_X, HIP_Y, KNEE_Y = 0.095, 0.84, 0.46
class leg:
    def __init__(self, sx, part="thigh"): self.tag = "/leg" + ("L" if sx > 0 else "R") + ("/shin" if part == "shin" else "")
    def __enter__(self):
        global CUR
        self.prev = CUR; CUR = CUR + self.tag
    def __exit__(self, *a):
        global CUR
        CUR = self.prev
def leg_tube(mat, sx, y0, y1, r0, r1, n=8):
    """Vertical trouser tube on one leg, split at the knee into shin and thigh parts."""
    rr = lambda y: r0 + (r1 - r0) * (y - y0) / (y1 - y0)
    if y0 < KNEE_Y:
        b = min(y1, KNEE_Y)
        with leg(sx, "shin"): loft(mat,T(HIP_X*sx,0,0),[(y0,rr(y0),rr(y0)),((y0+b)/2,rr((y0+b)/2)*1.04,rr((y0+b)/2)), (b,rr(b),rr(b))],12,folds=.025)
    if y1 > KNEE_Y:
        a = max(y0, KNEE_Y)
        with leg(sx): loft(mat,T(HIP_X*sx,0,0),[(a,rr(a),rr(a)),((a+y1)/2,rr((a+y1)/2)*1.08,rr((a+y1)/2)*1.05),(y1,rr(y1),rr(y1))],12,folds=.025)
        with leg(sx): sphere(mat, T(HIP_X * sx, KNEE_Y, 0.0), rr(KNEE_Y) * 0.98, n, 4)   # knee cap fills the gap when bent


# ======================================================================
# Character faces +Z, ~1.8 m, origin at feet. Parts are grouped into nodes:
#   base, uni_<name> (uniform incl. sleeves/trousers), hat_<name>
ZS = 0.78
HEAD = T(0, 1.635, 0.015)

def boot_loft(mat, x, secs, round_=0.85, n=14):
    """Loft of rounded-rectangle rings along +Z. secs: (z, y_bottom, y_top, width)."""
    rings = []
    for z, yb, yt, w in secs:
        cy, hy, hx = (yb + yt) / 2, (yt - yb) / 2, w / 2
        ring = []
        for k in range(n):
            a = 2 * math.pi * k / n
            c, s_ = math.cos(a), math.sin(a)
            # superellipse: round_=0 -> box, larger -> rounder
            e = 2 / (2 + 6 * (1 - round_)) if round_ > 0 else 0.15
            px = hx * math.copysign(abs(c) ** e, c); py = hy * math.copysign(abs(s_) ** e, s_)
            ring.append(np.array([x + px, cy + py, z]))
        rings.append(ring)
    for r0, r1 in zip(rings, rings[1:]):
        emit(mat, [[r0[k], r0[(k + 1) % n], r1[(k + 1) % n], r1[k]] for k in range(n)], np.eye(4))
    emit(mat, [rings[0][::-1]], np.eye(4)); emit(mat, [rings[-1]], np.eye(4))

# ---------------- BASE ----------------
group("base")
for sx in (+1, -1):
    x = 0.095 * sx
    with leg(sx, "shin"):
        # Marschstiefel: shaft flaring out to the top, rounded toe, separate heel block and sole
        frustum("boots", T(x, 0.09, -0.005) @ S(1, 1, 1.12), 0.066, 0.072, 0.315, 12)
        boot_loft("boots", x, [(-0.074, .032, .13, .082), (-0.05, .032, .17, .106), (0.0, .028, .15, .112), (0.05, .022, .115, .114),
                              (0.10, .020, .088, .110), (0.145, .020, .068, .100), (0.178, .022, .054, .084), (0.198, .028, .044, .056)])
        boot_loft("sole", x, [(-0.078, 0.0, .034, .086), (-0.022, 0.0, .034, .092)], 0.0)                         # heel block
        boot_loft("sole", x, [(-0.024, .016, .032, .094), (0.035, .008, .026, .112)], 0.0)                        # waist/arch
        boot_loft("sole", x, [(0.03, 0.0, .024, .114), (0.10, 0.0, .024, .12), (0.15, 0.0, .024, .108),
                              (0.185, 0.002, .026, .088), (0.205, 0.006, .03, .054)], 0.0)                     # forefoot sole
# Lean, angular adult face: continuous surface, defined jaw and cheekbones.
# No separate cheek or chin spheres, which formerly made the face look swollen.
loft("skin", T(0,1.46,0), [(0,.049,.048),(.05,.049,.049),(.10,.047,.048)],12)
FACE_RINGS = [
 (-.116,.025,.032,.030),(-.109,.044,.047,.023),(-.097,.058,.060,.012),
 (-.082,.074,.071,.003),(-.066,.077,.079,-.002),(-.052,.075,.082,-.003),
 (-.038,.077,.084,-.002),(-.023,.085,.089,-.001),(-.009,.090,.090,0),
 (.004,.089,.092,0),(.016,.087,.093,0),(.027,.088,.094,0),(.039,.091,.095,-.001),
 (.054,.093,.092,-.002),(.073,.086,.084,-.003),(.091,.071,.072,-.002),
 (.108,.044,.049,-.001),(.117,.012,.014,0)
]
def interp(y, rows):
    if y <= rows[0][0]: return rows[0][1:]
    if y >= rows[-1][0]: return rows[-1][1:]
    for lo,hi in zip(rows,rows[1:]):
        if lo[0]<=y<=hi[0]:
            t=(y-lo[0])/(hi[0]-lo[0]);return tuple(u+(v-u)*t for u,v in zip(lo[1:],hi[1:]))
def gaussian(x,w): return math.exp(-(x/w)**2)
def sculpt(x,y):
    # Narrow nose bridge and defined tip, shallow eye sockets, restrained cheekbone plane.
    h,w=interp(y,[(-.052,0,.013),(-.040,.006,.020),(-.027,.028,.018),(-.015,.035,.014),
                  (.004,.023,.013),(.025,.013,.012),(.040,.004,.014),(.052,0,.015)])
    r=h*gaussian(x,w)
    r-=.0085*gaussian(abs(x)-.038,.023)*gaussian(y-.020,.013)
    r+=.0045*gaussian(abs(x)-.056,.023)*gaussian(y+.006,.018)
    r-=.004*gaussian(abs(x)-.048,.019)*gaussian(y+.043,.021)
    return r
def face_depth(x,y):
    rx,rz,cz=interp(y,FACE_RINGS)
    f=math.sqrt(max(0,1-(x/rx)**2))
    power=.80 if y<-.053 else .94
    return cz+rz*f**power+sculpt(x,y)
def FP(x,y,offset=0):
    return (x,y,face_depth(x,y)+offset)
NFACE=48
rings=[]
for y,rx,rz,cz in FACE_RINGS:
    ring=[]
    for i in range(NFACE):
        a=2*math.pi*i/NFACE;x=rx*math.cos(a);f=math.sin(a)
        z=cz+rz*math.copysign(abs(f)**(.80 if y<-.053 else .94),f)
        if f>0: z+=sculpt(x,y)*min(1.0, f*3)
        ring.append((x,y,z))
    rings.append(ring)
faces=[]
for lo,hi in zip(rings,rings[1:]):
    faces.extend([lo[i],hi[i],hi[(i+1)%NFACE],lo[(i+1)%NFACE]] for i in range(NFACE))
faces.extend([rings[0],rings[-1][::-1]])
emit("skin",faces,HEAD)

def face_strip(mat,x0,x1,center,halfwidth,offset=.003,n=12):
    rows=[]
    for i in range(n+1):
        t=i/n;x=x0+(x1-x0)*t;y=center(t);w=max(.0004,halfwidth(t))
        rows.append((FP(x,y-w,offset),FP(x,y+w,offset)))
    emit(mat,[[a[0],b[0],b[1],a[1]] for a,b in zip(rows,rows[1:])],HEAD)

# Narrow almond-shaped eyes sit in the sockets, not on protruding eyeballs.
for sx in (+1,-1):
    cx=.037*sx
    face_strip("shadow",cx-.020,cx+.020,lambda t:.018,lambda t:.008*math.sin(math.pi*t),.0025)
    face_strip("ivory",cx-.017,cx+.017,lambda t:.017+.002*sx*(t-.5),lambda t:.0049*math.sin(math.pi*t),.0035)
    face_strip("eye",cx-.006,cx+.006,lambda t:.017,lambda t:.0044*math.sin(math.pi*t),.0045)
    face_strip("hair",cx-.019,cx+.019,lambda t:.037+.006*sx*(t-.5),lambda t:.0036*math.sin(math.pi*t),.0035)
    # Ears stay tight to the head rather than ballooning outward.
    sphere("skin",HEAD @ T(.088*sx,-.008,-.007) @ S(.44,1.25,.72),.024,12,6)
    sphere("shadow",HEAD @ T(.097*sx,-.010,-.001) @ S(.27,.65,.59),.016,10,5)
# Closed neutral mouth and subtle nostrils, directly on the continuous face.
face_strip("lip",-.024,.024,lambda t:-.066+.003*(2*t-1)**2,lambda t:.0019*math.sin(math.pi*t),.0028)
for sx in (+1,-1):
    face_strip("shadow",sx*.013-.006,sx*.013+.006,lambda t:-.035,lambda t:.002*math.sin(math.pi*t),.0032)
# rifle (Kar98k)
group("gun_kar")
BUTT = np.array([-0.20, 1.06, -0.04]); MUZZ = np.array([-0.07, 1.20, 1.03]); D = MUZZ - BUTT
UPV = (0, 1, 0); U = np.array(UPV, float)
AXN = D / np.linalg.norm(D); SIDE = np.cross(U, AXN); SIDE /= np.linalg.norm(SIDE); UP2 = np.cross(AXN, SIDE)
pt = lambda t, up=0.0, side=0.0: tuple(BUTT + D * t + UP2 * up + SIDE * side)

def silhouette(mat, samples, bevel=0.3):
    """Extruded side profile along the gun axis with chamfered edges. samples: (t, top, bottom, width)."""
    def ring(t, a, b, w):
        c = min(bevel * (a - b), w * 0.32)
        uv = [(-w / 2, a - c), (-w * 0.5 + c, a), (w * 0.5 - c, a), (w / 2, a - c),
              (w / 2, b + c), (w * 0.5 - c, b), (-w * 0.5 + c, b), (-w / 2, b + c)]
        return [np.array(pt(t, u, sd)) for sd, u in uv]
    rings = [ring(*sm) for sm in samples]
    for r0, r1 in zip(rings, rings[1:]):
        n = len(r0)
        emit(mat, [[r0[k], r0[(k + 1) % n], r1[(k + 1) % n], r1[k]] for k in range(n)], np.eye(4))
    emit(mat, [rings[0][::-1]], np.eye(4)); emit(mat, [rings[-1]], np.eye(4))

def tube(mat, t0, t1, up, r0, r1=None, n=8, side=0.0):
    limb(mat, pt(t0, up, side), pt(t1, up, side), r0, r1 if r1 is not None else r0, n, up=UPV)

def block(mat, t0, t1, up0, up1, w, side=0.0):
    silhouette(mat, [(t0, up1, up0, w), (t1, up1, up0, w)]) if side == 0 else beam(mat, pt(t0, (up0 + up1) / 2, side), pt(t1, (up0 + up1) / 2, side), w, up1 - up0, tuple(UP2))

# stock: butt with comb and toe, slim wrist, semi pistol grip, forestock to the nose cap
silhouette("wood", [(0.00, 0.036, -0.1, 0.044), (0.03, 0.038, -0.096, 0.046), (0.09, 0.033, -0.084, 0.046), (0.15, 0.024, -0.068, 0.044),
                    (0.21, 0.016, -0.046, 0.038), (0.25, 0.013, -0.036, 0.034), (0.262, 0.014, -0.06, 0.034),
                    (0.285, 0.016, -0.078, 0.034), (0.302, 0.018, -0.045, 0.038), (0.335, 0.024, -0.036, 0.044),
                    (0.45, 0.024, -0.032, 0.042), (0.62, 0.022, -0.026, 0.038), (0.85, 0.02, -0.02, 0.034), (0.885, 0.02, -0.018, 0.032)])
silhouette("wood", [(0.50, 0.044, 0.024, 0.03), (0.60, 0.046, 0.022, 0.03), (0.80, 0.042, 0.02, 0.028)], 0.45)   # upper handguard
silhouette("metal2", [(-0.006, 0.037, -0.101, 0.046), (0.006, 0.037, -0.101, 0.046)], 0.2)                     # butt plate
for sd in (-1, 1):                                                                                                # stock disc
    frustum("metal", frame_to(pt(0.07, -0.03, sd * 0.022), pt(0.07, -0.03, sd * 0.026), tuple(AXN)), 0.016, 0.016, 1.0, 10)
silhouette("metal2", [(0.20, -0.045, -0.07, 0.012), (0.23, -0.04, -0.062, 0.012)], 0.2)                          # rear sling slot plate
# action
tube("metal", 0.30, 0.335, 0.04, 0.021, n=12)        # rear receiver ring
tube("metal", 0.335, 0.40, 0.043, 0.016, n=12)       # bolt body
tube("metal", 0.40, 0.45, 0.04, 0.021, n=12)         # front receiver ring
tube("metal2", 0.285, 0.30, 0.04, 0.014, n=10)       # bolt shroud
beam("metal2", pt(0.29, 0.054), pt(0.27, 0.06), 0.006, 0.014, tuple(UP2))   # safety lever
beam("metal", pt(0.325, 0.045, 0.012), pt(0.325, 0.04, 0.05), 0.011, 0.011, tuple(UP2))     # bolt handle out...
beam("metal", pt(0.325, 0.04, 0.05), pt(0.315, 0.0, 0.062), 0.011, 0.011, tuple(UP2))       # ...turned down
sphere("metal", T(*pt(0.313, -0.008, 0.064)) @ S(1, 1.3, 1), 0.014, 10, 6)                  # pear knob
silhouette("metal2", [(0.34, -0.03, -0.042, 0.036), (0.40, -0.03, -0.042, 0.036)], 0.2)      # floorplate
beam("metal2", pt(0.30, -0.03), pt(0.30, -0.055), 0.008, 0.008, tuple(AXN))                  # trigger guard
beam("metal2", pt(0.30, -0.055), pt(0.335, -0.058), 0.008, 0.008, tuple(AXN))
beam("metal2", pt(0.335, -0.058), pt(0.345, -0.035), 0.008, 0.008, tuple(AXN))
beam("metal2", pt(0.318, -0.03), pt(0.312, -0.05), 0.006, 0.004, tuple(AXN))                 # trigger
# barrel, bands, sights
tube("metal2", 0.45, 0.62, 0.036, 0.0135, 0.0125, n=10)
tube("metal2", 0.62, 1.0, 0.035, 0.0118, 0.0108, n=10)
silhouette("metal", [(0.47, 0.062, 0.03, 0.024), (0.51, 0.058, 0.03, 0.022)], 0.4)          # rear sight base
beam("metal", pt(0.47, 0.065), pt(0.53, 0.062), 0.02, 0.006, tuple(UP2))                    # rear sight leaf
for t, w in ((0.66, 0.05), (0.80, 0.048)):                                                   # barrel bands
    silhouette("metal", [(t, 0.05, -0.026, w), (t + 0.022, 0.048, -0.024, w - 0.002)], 0.35)
sphere("metal", T(*pt(0.67, -0.032)), 0.008, 6, 4)                                           # sling swivel
silhouette("metal", [(0.885, 0.05, -0.022, 0.036), (0.92, 0.046, -0.02, 0.034)], 0.4)       # nose cap
block("metal2", 0.89, 0.93, -0.024, -0.012, 0.012)                                           # bayonet lug
tube("metal", 0.80, 0.975, -0.004, 0.004, n=6)                                               # cleaning rod
silhouette("metal", [(0.965, 0.058, 0.03, 0.03), (0.995, 0.058, 0.03, 0.03)], 0.5)          # front sight base
for sd in (-1, 1):                                                                            # front sight hood
    beam("metal", pt(0.965, 0.058, sd * 0.016), pt(0.998, 0.058, sd * 0.016), 0.004, 0.03, tuple(UP2))
beam("metal", pt(0.965, 0.078), pt(0.998, 0.078), 0.034, 0.004, tuple(UP2))
block("metal2", 0.975, 0.99, 0.055, 0.07, 0.004)
tube("metal", 0.995, 1.01, 0.035, 0.0135, n=10)                                              # muzzle crown
beam("leather", pt(0.15, -0.088), pt(0.665, -0.04), 0.006, 0.022, tuple(UP2))                # sling
R_HAND = np.array(pt(0.27, -0.01, -0.01)); L_HAND = np.array(pt(0.60, -0.01, 0.0))

# MP40: folding steel stock, receiver tube, bakelite grip and housing, long straight magazine, barrel rest
group("gun_mp40")
for sd in (-0.017, 0.017):
    beam("metal", pt(0.05, 0.0, sd), pt(0.215, 0.028, sd), 0.011, 0.011, tuple(UP2))
    beam("metal", pt(0.05, -0.078, sd), pt(0.215, -0.004, sd), 0.011, 0.011, tuple(UP2))
silhouette("metal2", [(0.03, 0.014, -0.094, 0.052), (0.05, 0.014, -0.094, 0.052)], 0.25)          # butt plate
frustum("metal2", frame_to(pt(0.215, 0.012, -0.03), pt(0.215, 0.012, 0.03), tuple(AXN)), 0.014, 0.014, 1.0, 10)  # stock hinge
tube("metal", 0.20, 0.585, 0.03, 0.026, n=14)
tube("metal2", 0.195, 0.21, 0.03, 0.024, n=14)                                                     # end cap
for t in (0.25, 0.30, 0.35):
    tube("metal2", t, t + 0.035, 0.03, 0.0272, n=14)                                               # receiver grooves
silhouette("bakelite", [(0.22, 0.012, -0.022, 0.042), (0.46, 0.012, -0.022, 0.042)], 0.3)          # lower frame
silhouette("bakelite", [(0.245, -0.022, -0.022, 0.036), (0.25, -0.03, -0.128, 0.036), (0.30, -0.025, -0.122, 0.036), (0.305, -0.022, -0.022, 0.036)], 0.35)
for k in range(4):
    block("wood2", 0.255 + k * 0.012, 0.26 + k * 0.012, -0.11, -0.04, 0.038)                       # grip grooves
beam("metal2", pt(0.305, -0.022), pt(0.31, -0.045), 0.008, 0.008, tuple(AXN))                      # trigger guard
beam("metal2", pt(0.31, -0.045), pt(0.37, -0.045), 0.008, 0.008, tuple(AXN))
beam("metal2", pt(0.37, -0.045), pt(0.375, -0.022), 0.008, 0.008, tuple(AXN))
beam("metal2", pt(0.33, -0.022), pt(0.325, -0.04), 0.006, 0.004, tuple(AXN))
silhouette("metal", [(0.385, -0.018, -0.085, 0.05), (0.455, -0.018, -0.085, 0.05)], 0.2)           # magazine housing
for k in range(5):
    block("metal2", 0.39 + k * 0.013, 0.396 + k * 0.013, -0.082, -0.022, 0.052)
silhouette("metal2", [(0.398, -0.085, -0.31, 0.03), (0.442, -0.085, -0.31, 0.03)], 0.15)           # magazine
for k in range(4):
    block("metal", 0.40, 0.44, -0.12 - k * 0.045, -0.114 - k * 0.045, 0.032)
silhouette("metal", [(0.392, -0.30, -0.322, 0.034), (0.448, -0.30, -0.322, 0.034)], 0.3)
beam("metal", pt(0.43, 0.045, 0.02), pt(0.43, 0.045, 0.05), 0.012, 0.012, tuple(UP2))              # cocking knob
sphere("metal", T(*pt(0.43, 0.045, 0.053)), 0.011, 8, 5)
tube("metal2", 0.585, 0.78, 0.03, 0.012, n=10)
tube("metal", 0.585, 0.62, 0.03, 0.017, n=10)                                                      # barrel nut
silhouette("bakelite", [(0.61, 0.026, 0.0, 0.026), (0.67, 0.026, 0.002, 0.026)], 0.3)             # barrel rest
tube("metal", 0.755, 0.785, 0.03, 0.018, n=12)                                                     # front sight hood
block("metal2", 0.765, 0.78, 0.04, 0.064, 0.008)
silhouette("metal", [(0.50, 0.054, 0.04, 0.02), (0.535, 0.054, 0.04, 0.02)], 0.4)                  # rear sight
beam("metal", pt(0.505, 0.054), pt(0.53, 0.07), 0.018, 0.004, tuple(UP2))

# StG 44, traced from a side photo: d = metres from the butt plate, u = metres above the bore line
group("gun_stg")
OFF = 0.03                                     # raise the rifle so the right hand sits on the pistol grip
def SD(mat, samples, bevel=0.3):
    silhouette(mat, [(d / 1.08, a + OFF, b + OFF, w) for d, a, b, w in samples], bevel)
def TB(mat, d0, d1, u, r0, r1=None, n=10):
    tube(mat, d0 / 1.08, d1 / 1.08, u + OFF, r0, r1, n)
def PD(d, u, sd=0.0):
    return np.array(pt(d / 1.08, u + OFF, sd))
# stock: dips slightly along the top, deep heel, metal heel plate
SD("woodL", [(0.008, 0.02, -0.118, 0.046), (0.03, 0.021, -0.122, 0.05), (0.07, 0.02, -0.105, 0.05), (0.11, 0.019, -0.085, 0.049),
             (0.15, 0.018, -0.066, 0.047), (0.19, 0.022, -0.048, 0.045), (0.207, 0.026, -0.042, 0.044)], 0.4)
SD("metal2", [(0.0, 0.021, -0.124, 0.05), (0.008, 0.021, -0.124, 0.05)], 0.25)
SD("metal2", [(0.008, -0.1, -0.124, 0.05), (0.045, -0.104, -0.12, 0.05)], 0.2)                 # heel plate tang
for sd in (-1, 1):
    c = PD(0.1, -0.045, sd * 0.0255)
    F = frame_to(c, c + SIDE * sd * 0.003, tuple(AXN)); F[:3, 1] /= np.linalg.norm(F[:3, 1]) / 0.003
    box("metal2", F @ T(0, 0.5, 0), 0.05, 1.0, 0.026)                                         # sling slot plate
    box("metal", F @ T(0, 1.2, 0), 0.024, 0.6, 0.006)
# receiver: rear ferrule, upper housing, lower trigger housing
SD("metal2", [(0.205, 0.032, -0.04, 0.05), (0.228, 0.032, -0.04, 0.05)], 0.3)
SD("phos", [(0.226, 0.031, -0.037, 0.046), (0.45, 0.031, -0.034, 0.046), (0.57, 0.031, -0.026, 0.044)], 0.35)
SD("phos", [(0.30, -0.03, -0.06, 0.04), (0.36, -0.03, -0.075, 0.04), (0.45, -0.03, -0.08, 0.042), (0.47, -0.03, -0.075, 0.044)], 0.25)
for d0, d1, u0, u1 in ((0.25, 0.34, 0.002, 0.008), (0.36, 0.45, 0.005, 0.011), (0.37, 0.45, -0.045, -0.04), (0.47, 0.55, 0.0, 0.006)):
    for sd in (-1, 1):                                                                         # stamped ribs
        beam("metal2", PD(d0, u0, sd * 0.0235), PD(d1, u0, sd * 0.0235), 0.002, u1 - u0, tuple(UP2))
SD("metal2", [(0.38, 0.0, -0.025, 0.048), (0.43, 0.0, -0.025, 0.048)], 0.2)                    # ejection port cover
beam("metal", PD(0.55, 0.012, 0.022), PD(0.55, 0.014, 0.045), 0.01, 0.01, tuple(UP2))         # charging handle
sphere("metal", T(*PD(0.55, 0.014, 0.047)), 0.008, 6, 4)
# pistol grip (raked back) and trigger guard
SD("bakelite", [(0.282, -0.14, -0.172, 0.036), (0.292, -0.11, -0.18, 0.04), (0.315, -0.085, -0.182, 0.04), (0.33, -0.07, -0.16, 0.04), (0.345, -0.065, -0.122, 0.038), (0.36, -0.062, -0.08, 0.036)], 0.4)
for k in range(4):
    for sd in (-1, 1):
        beam("metal2", PD(0.298 + k * 0.009, -0.1, sd * 0.0205), PD(0.304 + k * 0.009, -0.165, sd * 0.0205), 0.002, 0.003, tuple(UP2))
for a, b in (((0.362, -0.075), (0.366, -0.091)), ((0.366, -0.091), (0.41, -0.091)), ((0.41, -0.091), (0.42, -0.078))):
    beam("metal2", PD(*a), PD(*b), 0.007, 0.007, tuple(AXN))
beam("metal2", PD(0.388, -0.078), PD(0.382, -0.088), 0.005, 0.004, tuple(AXN))                # trigger
# magazine housing and straight-ish 30-round magazine with a slight forward curve
SD("phos", [(0.45, -0.026, -0.078, 0.05), (0.555, -0.026, -0.078, 0.05)], 0.2)
MAGC = [(0.503 + 0.048 * (k / 8) ** 1.4, -0.078 - 0.17 * (k / 8)) for k in range(9)]
def loft_box(P, depth, width, mat):
    """Loft a rectangular section along world points P (depth measured along the gun axis plane)."""
    rings = []
    for k, c in enumerate(P):
        a_ = P[max(k - 1, 0)]; b_ = P[min(k + 1, len(P) - 1)]
        tg = (b_ - a_) / np.linalg.norm(b_ - a_)
        nr = np.cross(tg, SIDE); nr /= np.linalg.norm(nr)
        if np.dot(nr, AXN) < 0: nr = -nr
        rings.append([c + nr * depth / 2 + SIDE * width / 2, c + nr * depth / 2 - SIDE * width / 2,
                      c - nr * depth / 2 - SIDE * width / 2, c - nr * depth / 2 + SIDE * width / 2])
    for r0, r1 in zip(rings, rings[1:]):
        emit(mat, [[r0[q], r0[(q + 1) % 4], r1[(q + 1) % 4], r1[q]] for q in range(4)], np.eye(4))
    emit(mat, [rings[0][::-1]], np.eye(4)); emit(mat, [rings[-1]], np.eye(4))
loft_box([PD(d, u) for d, u in MAGC], 0.07, 0.03, "metal")
for k in (1, 3, 5, 7):
    a = PD(*MAGC[k]); b = PD(*MAGC[k + 1])
    for sd in (-1, 1):
        beam("metal2", a + SIDE * sd * 0.0155, b + SIDE * sd * 0.0155, 0.002, 0.05, tuple(AXN))
F = frame_to(PD(*MAGC[-2]), PD(*MAGC[-1]), tuple(AXN))
box("metal2", F @ T(0, 1.0, 0), 0.034, 0.03, 0.074)                                              # floorplate
# rear sight on top of the receiver
SD("metal", [(0.48, 0.05, 0.031, 0.024), (0.54, 0.05, 0.031, 0.024)], 0.3)
beam("metal2", PD(0.49, 0.052), PD(0.535, 0.056), 0.02, 0.004, tuple(UP2))
# gas tube over a vented barrel jacket, gas plug, barrel, cleaning rod tip
TB("phos", 0.57, 0.79, 0.016, 0.0155, n=14)
SD("metal2", [(0.57, 0.004, -0.018, 0.034), (0.79, 0.004, -0.012, 0.03)], 0.35)
for d in (0.62, 0.66, 0.70, 0.74):
    for sd in (-1, 1):
        sphere("metal", T(*PD(d, -0.006, sd * 0.0155)), 0.0035, 6, 3)                          # vent holes
TB("metal", 0.785, 0.80, 0.016, 0.0165, n=14)                                                   # gas plug nut
TB("metal2", 0.79, 0.94, -0.001, 0.0085, 0.008, n=10)                                           # barrel
TB("metal", 0.80, 0.845, 0.022, 0.003, n=6)                                                     # cleaning rod
sphere("metal", T(*PD(0.845, 0.022)), 0.005, 6, 4)
# front sight: base on the barrel, tall post with a round hood
SD("phos", [(0.885, 0.012, -0.012, 0.024), (0.915, 0.012, -0.012, 0.024)], 0.3)
SD("phos", [(0.9, 0.04, 0.008, 0.016), (0.925, 0.045, 0.008, 0.014)], 0.3)
TB("phos", 0.905, 0.925, 0.058, 0.014, n=14)
TB("metal2", 0.904, 0.926, 0.058, 0.0105, n=14)
block("metal2", 0.912 / 1.08, 0.918 / 1.08, 0.045 + OFF, 0.065 + OFF, 0.003)
TB("metal", 0.925, 0.942, -0.001, 0.0115, n=12)                                                 # muzzle nut

group("base")
ARMS = [((-0.235, 1.40, 0.0), (-0.31, 1.17, 0.02), R_HAND), ((0.235, 1.40, 0.0), (0.20, 1.17, 0.30), L_HAND)]
for sh, el, hd in ARMS:
    sphere("skin", T(*hd) @ S(1.0, 1.0, 0.8), 0.047, 8, 5)

# ---------------- UNIFORMS ----------------
# Torso radius (x half-width; z is scaled by ZS) as a function of height, per cut of uniform.
def upper_r(y):
    if y <= 1.36: return 0.205 + 0.01 * max(0.0, y - 1.0) / 0.36
    return max(0.11, 0.215 - 0.105 * (y - 1.36) / 0.11)
def lower_fn(r_bot, y_bot):
    return lambda y: upper_r(y) if y >= 1.0 else r_bot + (0.205 - r_bot) * (max(y, y_bot) - y_bot) / (1.0 - y_bot)
R_TUNIC = lower_fn(0.235, 0.80)
R_MANTEL = lower_fn(0.265, 0.43)
R_PARKA = lower_fn(0.25, 0.62)

def on_body(Rf, phi, y, off):
    """Point on the elliptical torso at angle phi (0 = +x side, pi/2 = front), pushed out along the normal."""
    r = Rf(y)
    p = np.array([r * math.cos(phi), y, ZS * r * math.sin(phi)])
    n = np.array([ZS * math.cos(phi), 0.0, math.sin(phi)]); n /= np.linalg.norm(n)
    return p + n * off, n
def front_z(Rf, x, y, sign=1, off=0.0):
    r = Rf(y); c = max(-1.0, min(1.0, x / r))
    p, n = on_body(Rf, sign * math.acos(c), y, off)
    return p, n

def strap(points_normals, w=0.03, d=0.012):
    for (p0, n0), (p1, n1) in zip(points_normals, points_normals[1:]):
        nn = n0 + n1; nn /= np.linalg.norm(nn)
        beam("leather", p0, p1, w, d, tuple(nn))

def pocket_bump(x, y):
    """Extra stand-off so straps ride over the chest pockets instead of through them."""
    ax = abs(x)
    if not (0.04 < ax < 0.15): return 0.0
    ramp = lambda v, a, b: max(0.0, min(1.0, (v - a) / (b - a)))
    return 0.03 * ramp(y, 1.16, 1.19) * (1 - ramp(y, 1.30, 1.33))

def gear(Rf, pockets=False):
    """Belt, ammo pouches, Y-straps and kit, laid on the surface of this uniform."""
    yb0, yb1 = 0.945, 1.0
    frustum("leather", T(0, yb0, 0) @ S(1, 1, ZS), Rf(yb0) + 0.009, Rf(yb1) + 0.009, yb1 - yb0, 10, caps=False)
    p, n = on_body(Rf, math.pi / 2, 0.975, 0.016)
    box("metal", T(*p), 0.06, 0.045, 0.01)
    for sx in (+1, -1):
        for k in range(3):
            p, n = front_z(Rf, sx * (0.075 + k * 0.042), 0.985, 1, 0.03)
            box("leather", T(*p) @ Ry(math.atan2(n[0], n[2])), 0.038, 0.07, 0.04)
        # shoulder strap: front up the chest, over the shoulder, down the back to the Y ring
        pts = []
        for k in range(19):
            t = k / 18; x = sx * (0.10 + 0.02 * t); y = 1.0 + 0.43 * t
            pts.append(front_z(Rf, x, y, 1, 0.008 + (pocket_bump(x, y) if pockets else 0.0)))
        x = sx * 0.12; yt = 1.36 + (0.215 - abs(x) - 0.012) / 0.105 * 0.11
        pf, nf = front_z(Rf, x, 1.43, 1, 0.008)
        for k in range(1, 6):
            a = math.pi / 2 * k / 6
            pts.append((np.array([x, 1.43 + (yt + 0.014 - 1.43) * math.sin(a) * 1.0, pf[2] * math.cos(a)]), np.array([0, math.sin(a), math.cos(a)])))
        pts.append((np.array([x, yt + 0.014, 0.0]), np.array([0.0, 1.0, 0.0])))
        for k in range(1, 6):
            a = math.pi / 2 * k / 6
            pts.append((np.array([x, 1.43 + (yt + 0.014 - 1.43) * math.cos(a), -pf[2] * math.sin(a)]), np.array([0, math.cos(a), -math.sin(a)])))
        for k in range(7):
            t = k / 6; xx = sx * (0.12 - 0.08 * t); y = 1.43 - 0.28 * t
            pts.append(front_z(Rf, xx, y, -1, 0.008))
        strap(pts)
    strap([front_z(Rf, 0.0, 1.15 - 0.15 * k / 4, -1, 0.008) for k in range(5)])
    sphere("metal", T(*front_z(Rf, 0.0, 1.15, -1, 0.012)[0]), 0.014, 8, 4)
    # bread bag (left hip), canteen + cup, gas-mask canister (back), entrenching tool (right hip)
    p, n = on_body(Rf, math.radians(200), 0.88, 0.035)
    box("canvas", T(*p) @ Ry(math.atan2(n[0], n[2])), 0.22, 0.17, 0.06)
    p, n = on_body(Rf, math.radians(232), 0.86, 0.05)
    sphere("canister", T(*(p - np.array([0, 0.03, 0]))) @ Ry(math.atan2(n[0], n[2])) @ S(1.0, 1.2, 0.75), 0.06, 8, 5)
    frustum("leather", T(*(p + np.array([0, 0.02, 0]))), 0.025, 0.025, 0.03, 6)
    p, n = on_body(Rf, math.radians(288), 0.86, 0.06)
    CM = T(p[0], 0.70, p[2]) @ Rz(0.12)
    frustum("canister", CM, 0.052, 0.052, 0.30, 10)
    for k in range(4):
        frustum("canister", CM @ T(0, 0.05 + k * 0.065, 0), 0.058, 0.058, 0.018, 10)
    frustum("canister", CM @ T(0, 0.30, 0), 0.056, 0.03, 0.025, 10)
    beam("leather", tuple(front_z(Rf, p[0] * 0.6, 0.95, -1, 0.006)[0]), tuple(CM[:3, 3] + np.array([0, 0.28, 0])), 0.02, 0.006)
    p, n = on_body(Rf, math.radians(328), 0.85, 0.02)
    rot = Ry(math.atan2(n[0], n[2]))
    box("leather", T(*p) @ rot, 0.14, 0.2, 0.03)
    beam("wood", tuple(p + np.array([0, 0.09, 0]) + n * 0.005), tuple(p + np.array([0, 0.25, 0]) + n * 0.005), 0.025, 0.025)

def sleeves(cloth, cuff):
    for sh, el, hd in ARMS:
        wr = np.array(hd) + (np.array(el) - np.array(hd)) * .18
        # Round shoulder caps, tapered forearms, elbow creases and overlapping cuffs.
        sphere(cloth, T(*sh) @ S(1.06,1.17,1.05), .075,12,6)
        loft(cloth,frame_to(sh,el),[(0,.073,.077),(.2,.074,.072),(.56,.064,.071),(.80,.066,.059),(1,.061,.061)],12,folds=.034)
        sphere(cloth,T(*el) @ S(1.03,1.04,1.06),.062,12,5)
        loft(cloth,frame_to(el,wr),[(0,.062,.065),(.26,.066,.064),(.53,.06,.062),(.83,.057,.055),(1,.055,.056)],12,folds=.038)
        limb(cuff, wr, np.array(hd) + (np.array(el)-np.array(hd))*.11,.063,.059,12)

def skirt(cloth, y0, r0, r1=.205, folds=.025):
    loft(cloth,T(0,0,0),[(y0,r0,r0*ZS),(y0+.035,r0*.99,r0*ZS*.99),
       ((y0+1)/2,(r0+r1)/2,(r0+r1)/2*ZS),(1.0,r1,r1*ZS)],18,folds=folds)

def upper(cloth, collar):
    loft(cloth,T(0,0,0),[(1.00,.205,.205*ZS),(1.09,.205,.202*ZS),
       (1.22,.212,.211*ZS),(1.36,.215,.215*ZS),(1.40,.183,.183*ZS),
       (1.44,.137,.137*ZS),(1.47,.11,.11*ZS)],18,folds=.012,caps=False)
    for sx in (+1,-1):
        box(cloth,T(.15*sx,1.455,0) @ Rz(-.35*sx),.12,.025,.06)
        # Angled collar lapels follow the shoulder slope.
        emit(collar, [[(.014*sx,1.432,.087),(.089*sx,1.485,.073),(.115*sx,1.405,.118),(.026*sx,1.365,.162)] if sx>0 else
           [(.026*sx,1.365,.162),(.115*sx,1.405,.118),(.089*sx,1.485,.073),(.014*sx,1.432,.087)]],np.eye(4))
    loft(collar,T(0,0,0),[(1.44,.11,.094),(1.485,.102,.088),(1.52,.085,.075)],16)

# 1) greatcoat (Mantel)
group("uni_mantel")
skirt("coat",.43,.265,folds=.036)
upper("coat", "collar")
box("collar", T(0, 0.70, 0.205), 0.012, 0.55, 0.012)
for i in range(6):
    for sx in (+1, -1):
        sphere("button", T(0.055 * sx, 1.02 + i * 0.065, 0.172), 0.011, 6, 3)
for sx in (+1, -1):
    leg_tube("trouser", sx, 0.395, 0.50, 0.068, 0.085)
sleeves("coat", "collar")
gear(R_MANTEL)

# 2-4) field tunic style (Feldbluse / winter suit / tropical)
def tunic(cloth, collar, trous, hood=False, pockets=True):
    skirt(cloth,.80,.235)
    upper(cloth, collar)
    for i in range(5):
        sphere("button", T(0, 0.86 + i * 0.11, 0.175), 0.011, 6, 3)
    if pockets:
        for sx in (+1, -1):
            box(cloth, T(0.095 * sx, 1.24, 0.163) @ Rx(-0.08), 0.085, 0.09, 0.02)
            box(collar, T(0.095 * sx, 1.285, 0.172) @ Rx(-0.08), 0.09, 0.025, 0.02)
            box(cloth, T(0.12 * sx, 0.88, 0.185) @ Ry(0.25 * sx), 0.10, 0.11, 0.02)
    for sx in (+1, -1):
        leg_tube(trous, sx, 0.395, 0.84, 0.068, 0.1)
    box(trous, T(0, 0.80, 0), 0.25, 0.1, 0.16)
    if hood:
        sphere(cloth, T(0, 1.47, -0.12) @ S(1.1, 0.7, 0.8), 0.11, 8, 4)
    sleeves(cloth, collar)
    gear(R_TUNIC, pockets)

group("uni_feldbluse"); tunic("bluse", "bluse_c", "bluse_t")
group("uni_winter");    tunic("winter", "winter_c", "winter_t", hood=True)
group("uni_tropen");    tunic("tropen", "tropen_c", "tropen_t")

# 5) Panzer wrap jacket (black, short, double-breasted)
group("uni_panzer")
tunic("panzer", "panzer_c", "panzer", pockets=False)
beam("panzer_c", (-0.10, 1.40, 0.17), (0.08, 0.86, 0.19), 0.05, 0.012)
for i in range(3):
    sphere("button", T(0.10, 0.92 + i * 0.12, 0.18), 0.011, 6, 3)

# 6) camouflage smock (splinter-style patches)
group("uni_tarn")
tunic("pea", "pea_c", "trouser")

# 8) Sumpftarnmuster smock
group("uni_sumpf")
tunic("sumpf", "sumpf_c", "trouser")

# 7) parka with fur-trimmed hood
group("uni_parka")
skirt("parka",.62,.25,folds=.026)
upper("parka", "parka_c")
for sx in (+1, -1):
    leg_tube("trouser", sx, 0.395, 0.62, 0.068, 0.085)
box("parka_c", T(0, 0.98, 0.205), 0.02, 0.62, 0.012)
for sx in (+1, -1):
    box("parka", T(0.12 * sx, 0.84, 0.205) @ Ry(0.25 * sx), 0.11, 0.12, 0.02)
sphere("parka", T(0, 1.47, -0.12) @ S(1.15, 0.72, 0.85), 0.115, 8, 4)
frustum("furtrim", T(0, 1.42, -0.03) @ Rx(-1.2) @ S(1.25, 1, 0.9), 0.12, 0.12, 0.04, 10, caps=False)
sleeves("parka", "furtrim")
gear(R_PARKA)

# ---------------- HEADGEAR ----------------
def hair():
    sphere("hair", HEAD @ T(0, 0.02, -0.008) @ S(1.0, 0.85, 1.02), 0.11, 10, 4, hemi=True)

# M35/M40-inspired shell. An asymmetric rim is essential: high, projecting
# visor over the eyes, pronounced ear cut transition and low flared rear skirt.
# The continuous surface includes a rolled lip and a short inner return.
def stahlhelm(mat):
    n=48
    def rim_point(a):
        f=math.sin(a)
        t=max(0.0,min(1.0,(f+.06)/.78));t=t*t*(3-2*t)
        bottom=1.599+.079*t
        z=(.177 if f<0 else .186)*f+.004
        return np.array([.148*math.cos(a),bottom,z])
    def ellipse(a,y,rx,rz,cz=0.0):
        return np.array([rx*math.cos(a),y,rz*math.sin(a)+cz])
    rings=[[] for _ in range(13)]
    for i in range(n):
        a=i*2*math.pi/n;f=math.sin(a)
        edge=rim_point(a);brow=ellipse(a,1.697,.127,.141,.001)
        # Crown-to-skirt curve flares progressively: the front is a narrow peak,
        # the rear and sides a deeper skirt. No circular "bucket hat" brim.
        inward=edge.copy();inward[0]*=.974;inward[2]*=.974
        inside=inward.copy();inside[1]+=.019;inside[0]*=.97;inside[2]*=.97
        lip=edge.copy();lip[1]-=.0025
        rounded=edge.copy();rounded[0]*=1.003;rounded[2]*=1.003;rounded[1]+=.0034
        low=.79*edge+.21*brow;low[1]+=.002
        middle=.38*edge+.62*brow;middle[0]*=.981;middle[2]*=.981
        points=[inside,inward,lip,rounded,low,middle,brow,
            ellipse(a,1.733,.130,.145,-.005),
            ellipse(a,1.763,.123,.142,-.008),
            ellipse(a,1.790,.107,.123,-.008),
            ellipse(a,1.811,.079,.095,-.007),
            ellipse(a,1.824,.044,.058,-.005),
            ellipse(a,1.829,.010,.015,-.003)]
        for row,point in zip(rings,points):row.append(point)
    faces=[]
    for lo,hi in zip(rings,rings[1:]):
        faces.extend([lo[i],hi[i],hi[(i+1)%n],lo[(i+1)%n]] for i in range(n))
    faces.append(rings[-1][::-1]);emit(mat,faces,np.eye(4))
    # Small side ventilation embossing and three small liner attachment rivets.
    for sx in (+1,-1):
        vent=T(.127*sx,1.733,-.021) @ Rz(-sx*math.pi/2)
        frustum(mat,vent,.008,.006,.0035,16)
        frustum("eye",vent @ T(0,.0036,0),.0037,.0037,.0006,12)
        sphere(mat,T(.115*sx,1.699,.062) @ S(.37,.95,.95),.0075,10,5)
    sphere(mat,T(0,1.692,-.142) @ S(.95,.95,.37),.0075,10,5)
    # The chinstrap's angular route follows the lean jaw and leaves the face open.
    for sx in (+1,-1):
        beam("leather",(.112*sx,1.608,-.006),(.077*sx,1.554,.050),.013,.005)
        beam("leather",(.077*sx,1.554,.050),(.040*sx,1.526,.072),.012,.005)
    beam("leather",(-.040,1.526,.072),(.040,1.526,.072),.013,.005)

group("hat_stahlhelm")
stahlhelm("helmet")

# 2) Feldmütze (side cap)
group("hat_feldmuetze")
hair()
loft("cap",T(.01,1.70,0) @ Rz(-.16),[(0,.088,.149),(.035,.081,.14),(.075,.053,.11),(.092,.018,.085)],14,.65)
loft("capdark",T(.01,1.695,0) @ Rz(-.16),[(0,.09,.151),(.035,.086,.146)],14,.65,caps=False)
sphere("button", T(0.0, 1.725, 0.125), 0.01, 6, 3)

# 3) Einheitsfeldmütze M43 (field cap with short visor)
group("hat_m43")
hair()
frustum("cap", T(0, 1.68, 0.0) @ S(1, 1, 1.1), 0.118, 0.13, 0.10, 12)
frustum("capdark", T(0, 1.675, 0.0) @ S(1, 1, 1.1), 0.121, 0.121, 0.04, 12, caps=False)
loft("cap",T(0,1.686,.126) @ Rx(.18),[(0,.096,.095),(.012,.091,.092)],16,.78)
for sx in (+1, -1):
    sphere("button", T(0.025 * sx, 1.705, 0.13), 0.009, 6, 3)

# 4) Schirmmütze (peaked cap)
group("hat_schirm")
hair()
frustum("capdark", T(0, 1.68, 0.0) @ S(1, 1, 1.08), 0.116, 0.118, 0.05, 12)
frustum("cap", T(0, 1.725, 0.0) @ Rx(-0.14) @ S(1, 1, 1.1), 0.118, 0.158, 0.05, 12)
frustum("cap", T(0, 1.773, 0.005) @ Rx(-0.14) @ S(1, 1, 1.1), 0.158, 0.15, 0.012, 12)
frustum("visor", T(0, 1.672, 0.10) @ Rx(0.38) @ S(1, 1, 0.62), 0.115, 0.115, 0.01, 12)
box("cord", T(0, 1.712, 0.128), 0.17, 0.008, 0.008)
for sx in (+1, -1):
    sphere("cord", T(0.085 * sx, 1.712, 0.11), 0.008, 6, 3)

# 5) Pelzmütze (winter fur cap with ear flaps)
group("hat_pelz")
frustum("fur", T(0, 1.665, 0.0) @ S(1, 1, 1.05), 0.135, 0.13, 0.11, 10)
sphere("furtop", T(0, 1.77, 0.0) @ S(1, 0.45, 1.05), 0.128, 10, 3, hemi=True)
box("fur", T(0, 1.70, 0.13) @ Rx(-0.25), 0.2, 0.08, 0.04)
for sx in (+1, -1):
    box("fur", T(0.128 * sx, 1.60, 0.0) @ Rz(0.12 * sx), 0.035, 0.12, 0.13)
box("fur", T(0, 1.63, -0.12), 0.2, 0.09, 0.035)

# 6) winter-whitewashed Stahlhelm, same historically recognisable shell.
group("hat_winterhelm")
stahlhelm("whelm")

# 8) wool watch cap
group("hat_wool")
frustum("wool", T(0, 1.64, 0.0) @ S(1, 1, 1.06), 0.122, 0.124, 0.09, 12)
sphere("wool", T(0, 1.73, 0.0) @ S(1, 0.55, 1.06), 0.124, 10, 4, hemi=True)
frustum("wool", T(0, 1.635, 0.0) @ S(1, 1, 1.06), 0.128, 0.128, 0.035, 12, caps=False)

# 9) black side cap (panzer Schiffchen)
group("hat_schiff")
hair()
loft("capblack",T(.01,1.70,0) @ Rz(-.16),[(0,.088,.149),(.035,.081,.14),(.075,.053,.11),(.092,.018,.085)],14,.65)
loft("panzer_c",T(.01,1.695,0) @ Rz(-.16),[(0,.09,.151),(.035,.086,.146)],14,.65,caps=False)
def triplanar_uv(A, N, tile, aspect):
    """Per-face planar projection along the dominant normal axis (flat-shaded, so no visible blending)."""
    out = np.zeros((len(A) * 3, 2), np.float32)
    for f in range(len(A)):
        n = np.abs(N[f])
        for k in range(3):
            p = A[f, k]
            if n[1] >= n[0] and n[1] >= n[2]: u, v = p[0], p[2]
            elif n[0] >= n[2]: u, v = p[2], p[1]
            else: u, v = p[0], p[1]
            out[f * 3 + k] = (u / tile, -v / (tile * aspect))
    return out

def write_glb(path):
    gltf = {"asset": {"version": "2.0", "generator": "winter-soldier-models-v2"},
            "scene": 0, "scenes": [{"nodes": [0]}],
            "nodes": [{"name": "Soldier", "children": []}],
            "meshes": [], "materials": [], "accessors": [], "bufferViews": [], "buffers": []}
    blob = bytearray(); total = 0; matidx = {}
    used = {m for mats in tris.values() for m in mats}
    for name, (rgb, metal, rough) in MATS.items():
        srgb = [c / 255 for c in rgb]
        lin = [((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb]
        matidx[name] = len(gltf["materials"])
        pbr = {"baseColorFactor": lin + [1.0], "metallicFactor": metal, "roughnessFactor": rough}
        if name in TEX and name in used:
            data = open(TEX[name][0], "rb").read()
            off = len(blob); blob += data
            while len(blob) % 4: blob += b"\0"
            gltf["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(data)})
            gltf.setdefault("images", []).append({"bufferView": len(gltf["bufferViews"]) - 1, "mimeType": "image/jpeg"})
            gltf.setdefault("samplers", []).append({"magFilter": 9729, "minFilter": 9987, "wrapS": TEX[name][3], "wrapT": TEX[name][3]})
            gltf.setdefault("textures", []).append({"sampler": len(gltf["samplers"]) - 1, "source": len(gltf["images"]) - 1})
            pbr["baseColorTexture"] = {"index": len(gltf["textures"]) - 1}
        gltf["materials"].append({"name": name, "pbrMetallicRoughness": pbr})
    node_of = {}
    def pivot(g):
        parts = g.split("/")
        if len(parts) == 1: return np.zeros(3)
        sx = 1 if parts[1] == "legL" else -1
        return np.array([HIP_X * sx, KNEE_Y if len(parts) == 3 else HIP_Y, 0.0])
    def ensure_node(g):
        if g in node_of: return node_of[g]
        parts = g.split("/")
        nd = {"name": parts[-1] if len(parts) > 1 else g}
        if len(parts) > 1:
            par = "/".join(parts[:-1]); pi = ensure_node(par)
            nd["translation"] = (pivot(g) - pivot(par)).tolist()
        else: pi = 0
        gltf["nodes"].append(nd); idx = len(gltf["nodes"]) - 1
        gltf["nodes"][pi].setdefault("children", []).append(idx); node_of[g] = idx
        return idx
    for g in sorted(tris, key=lambda k: k.count("/")):
        mats = tris[g]
        mesh = {"name": "m_" + g.replace("/", "_"), "primitives": []}
        for name, lst in mats.items():
            A = np.array(lst, dtype=np.float32)
            raw = np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0])
            keep = np.linalg.norm(raw, axis=1) > 1e-10
            A, raw = A[keep], raw[keep]
            if not len(A): continue
            N = raw / np.linalg.norm(raw, axis=1, keepdims=True)
            pos = (A - pivot(g).astype(np.float32)).reshape(-1, 3)
            nrm = np.repeat(N, 3, axis=0).astype(np.float32)
            if name in SOFT or name in {"helmet","whelm","glass","goggle"}:
                _, inv = np.unique(np.round(pos,6),axis=0,return_inverse=True)
                inv = inv.reshape(-1)
                smooth = np.zeros((int(inv.max())+1,3),float)
                np.add.at(smooth, inv, np.repeat(raw,3,axis=0))
                normals = smooth[inv]
                lengths = np.linalg.norm(normals,axis=1,keepdims=True)
                nrm = np.where(lengths > 1e-12,normals/np.maximum(lengths,1e-12),nrm).astype(np.float32)
            total += len(A)
            prim = {"attributes": {}, "material": matidx[name], "mode":4}
            columns = [pos,nrm]
            if name in TEX: columns.append(triplanar_uv(A,N,TEX[name][1],TEX[name][2]))
            data = np.concatenate(columns,axis=1)
            _, select, ix = np.unique(np.round(data,6),axis=0,return_index=True,return_inverse=True)
            data = data[select].astype("<f4")
            ix = ix.astype("<u2" if len(data)<65536 else "<u4")
            attrs = [("POSITION",np.ascontiguousarray(data[:,:3])),("NORMAL",np.ascontiguousarray(data[:,3:6]))]
            if name in TEX: attrs.append(("TEXCOORD_0",np.ascontiguousarray(data[:,6:8])))
            off = len(blob); blob += ix.tobytes()
            while len(blob)%4: blob += b"\0"
            gltf["bufferViews"].append({"buffer":0,"byteOffset":off,"byteLength":ix.nbytes,"target":34963})
            gltf["accessors"].append({"bufferView":len(gltf["bufferViews"])-1,"componentType":5123 if ix.itemsize==2 else 5125,
                 "count":int(ix.size),"type":"SCALAR","min":[int(ix.min())],"max":[int(ix.max())]})
            prim["indices"]=len(gltf["accessors"])-1
            for attr, arr in attrs:
                off = len(blob); blob += arr.tobytes()
                while len(blob) % 4: blob += b"\0"
                gltf["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": arr.nbytes, "target": 34962})
                acc = {"bufferView": len(gltf["bufferViews"]) - 1, "componentType": 5126, "count": len(arr), "type": "VEC2" if arr.shape[1] == 2 else "VEC3"}
                if attr == "POSITION":
                    acc["min"] = arr.min(0).tolist(); acc["max"] = arr.max(0).tolist()
                gltf["accessors"].append(acc)
                prim["attributes"][attr] = len(gltf["accessors"]) - 1
            mesh["primitives"].append(prim)
        gltf["meshes"].append(mesh)
        gltf["nodes"][ensure_node(g)]["mesh"] = len(gltf["meshes"]) - 1
    gltf["buffers"].append({"byteLength": len(blob)})
    js = json.dumps(gltf, separators=(",", ":")).encode()
    while len(js) % 4: js += b" "
    out = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob))
    out += struct.pack("<II", len(js), 0x4E4F534A) + js
    out += struct.pack("<II", len(blob), 0x004E4942) + bytes(blob)
    open(path, "wb").write(out)
    return total

if __name__ == "__main__":
    n = write_glb(sys.argv[1] if len(sys.argv) > 1 else "soldier.glb")
    print("triangles:", n, "groups:", {g: sum(len(v) for v in m.values()) for g, m in tris.items()})

