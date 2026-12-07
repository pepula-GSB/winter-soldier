"""Low-poly WWII-style soldier (no insignia) -> soldier.glb (glTF 2.0, Y-up, meters, faces +Z)."""
import json, struct, math, sys
import numpy as np

# ---------- materials ----------
MATS = {
    "coat":    ((0x5f, 0x6b, 0x52), 0.0, 0.85),
    "collar":  ((0x2f, 0x3d, 0x2c), 0.0, 0.85),
    "trouser": ((0x55, 0x5c, 0x4e), 0.0, 0.85),
    "helmet":  ((0x4b, 0x52, 0x45), 0.2, 0.6),
    "boots":   ((0x1b, 0x1b, 0x1b), 0.0, 0.45),
    "leather": ((0x26, 0x1d, 0x16), 0.0, 0.55),
    "skin":    ((0xe0, 0xb8, 0x96), 0.0, 0.8),
    "wood":    ((0x7a, 0x4a, 0x24), 0.0, 0.6),
    "metal":   ((0x2c, 0x2c, 0x2e), 0.8, 0.4),
    "button":  ((0x9a, 0x9a, 0x88), 0.7, 0.4),
    "canister":((0x5a, 0x60, 0x4f), 0.4, 0.55),
    "canvas":  ((0x8a, 0x80, 0x60), 0.0, 0.9),
    "goggle":  ((0x3b, 0x2b, 0x1e), 0.0, 0.6),
    "glass":   ((0x6f, 0xa0, 0xb0), 0.3, 0.1),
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
    "whelm2":  ((0xb8, 0xbb, 0xae), 0.2, 0.75),
    "sole":    ((0x10, 0x10, 0x10), 0.0, 0.7),
    "eyew":    ((0xe8, 0xe4, 0xdc), 0.0, 0.4),
    "lip":     ((0xb0, 0x7c, 0x6c), 0.0, 0.7),
    "brow":    ((0x4a, 0x36, 0x26), 0.0, 0.9),
}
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
def box(mat, M, sx=1, sy=1, sz=1):
    x, y, z = sx / 2, sy / 2, sz / 2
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


# ======================================================================
# Character faces +Z, ~1.8 m, origin at feet. Parts are grouped into nodes:
#   base, uni_<name> (uniform incl. sleeves/trousers), hat_<name>
ZS = 0.78
HEAD = T(0, 1.635, 0.015)

# ---------------- BASE ----------------
group("base")
for sx in (+1, -1):
    x = 0.095 * sx
    frustum("boots", T(x, 0.05, 0.0) @ S(1, 1, 1.08), 0.066, 0.074, 0.36, 12)
    frustum("boots", T(x, 0.40, 0.0) @ S(1, 1, 1.08), 0.077, 0.077, 0.022, 12)
    sphere("boots", T(x, 0.058, 0.07) @ S(0.88, 0.62, 1.75), 0.062, 12, 6)
    sphere("boots", T(x, 0.07, 0.0) @ S(1.0, 0.8, 1.05), 0.068, 12, 5)
    box("sole", T(x, 0.012, 0.06), 0.112, 0.026, 0.265)
    box("sole", T(x, 0.03, -0.045), 0.1, 0.05, 0.085)
# belt, pouches, Y-straps
frustum("leather", T(0, 0.97, 0) @ S(1, 1, ZS), 0.212, 0.212, 0.055, 10, caps=False)
box("metal", T(0, 0.997, 0.168), 0.06, 0.045, 0.01)
for sx in (+1, -1):
    for k in range(3):
        box("leather", T(sx * (0.075 + k * 0.042), 0.985, 0.165 - k * 0.012) @ Ry(-0.25 * sx * k), 0.038, 0.07, 0.04)
    beam("leather", (0.10 * sx, 1.00, 0.165), (0.12 * sx, 1.43, 0.11), 0.03, 0.012)
    beam("leather", (0.12 * sx, 1.43, 0.11), (0.12 * sx, 1.47, -0.05), 0.03, 0.012, up=(0, 1, 0))
    beam("leather", (0.12 * sx, 1.47, -0.05), (0.04 * sx, 1.15, -0.165), 0.03, 0.012)
# kit
box("canvas", T(-0.20, 0.86, -0.06) @ Ry(0.3), 0.06, 0.17, 0.22)
sphere("canister", T(-0.21, 0.83, -0.16) @ S(0.75, 1.2, 1.0), 0.06, 8, 5)
frustum("leather", T(-0.21, 0.88, -0.16), 0.025, 0.025, 0.03, 6)
CM = T(0.10, 0.70, -0.21) @ Rz(0.18)
frustum("canister", CM, 0.052, 0.052, 0.30, 10)
for k in range(4):
    frustum("canister", CM @ T(0, 0.05 + k * 0.065, 0), 0.058, 0.058, 0.018, 10)
frustum("canister", CM @ T(0, 0.30, 0), 0.056, 0.03, 0.025, 10)
box("leather", T(0.19, 0.83, -0.10) @ Ry(-0.4), 0.03, 0.20, 0.14)
beam("wood", (0.19, 0.93, -0.10), (0.19, 1.08, -0.11), 0.025, 0.025)
# neck + head
frustum("skin", T(0, 1.46, 0.0), 0.052, 0.05, 0.10, 8)
sphere("skin", HEAD @ S(0.93, 1.06, 1.0), 0.105, 16, 10)
sphere("skin", HEAD @ T(0, -0.055, 0.022) @ S(0.82, 0.62, 0.86), 0.1, 14, 8)
sphere("skin", HEAD @ T(0, -0.098, 0.068) @ S(1.25, 0.8, 0.9), 0.026, 10, 6)
for sx in (+1, -1):
    sphere("skin", HEAD @ T(0.05 * sx, -0.052, 0.07) @ S(0.9, 0.6, 0.55), 0.024, 8, 5)
# brow ridge, nose, mouth
box("skin", HEAD @ T(0, -0.02, 0.094) @ Rx(-0.15), 0.088, 0.016, 0.022)
box("skin", HEAD @ T(0, -0.046, 0.103) @ Rx(-0.32), 0.024, 0.05, 0.03)
sphere("skin", HEAD @ T(0, -0.066, 0.113) @ S(1.1, 0.85, 1.0), 0.015, 8, 5)
box("lip", HEAD @ T(0, -0.086, 0.096) @ Rx(-0.1), 0.028, 0.005, 0.008)
for sx in (+1, -1):
    box("eyew", HEAD @ T(0.036 * sx, -0.035, 0.094), 0.024, 0.013, 0.008)
    box("eye", HEAD @ T(0.034 * sx, -0.035, 0.0985), 0.011, 0.011, 0.004)
    box("brow", HEAD @ T(0.037 * sx, -0.022, 0.104) @ Rz(0.12 * sx), 0.03, 0.007, 0.008)
    sphere("skin", HEAD @ T(0.097 * sx, -0.032, -0.008) @ S(0.3, 0.85, 0.55), 0.032, 8, 5)
    sphere("lip", HEAD @ T(0.1 * sx, -0.032, -0.006) @ S(0.2, 0.6, 0.38), 0.028, 6, 4)
# rifle (Kar98k)
group("gun_kar")
BUTT = np.array([-0.20, 1.06, -0.04]); MUZZ = np.array([-0.07, 1.20, 1.03]); D = MUZZ - BUTT
UPV = (0, 1, 0); U = np.array(UPV, float)
pt = lambda t, up=0.0, side=0.0: tuple(BUTT + D * t + U * up + np.array([side, 0, 0]))
beam("wood", pt(0.00), pt(0.22), 0.045, 0.12, UPV)
beam("wood", pt(0.22), pt(0.32, 0.01), 0.040, 0.06, UPV)
beam("wood", pt(0.32, 0.01), pt(0.80, 0.015), 0.042, 0.055, UPV)
box("metal", frame_to(pt(0.00), pt(0.012), UPV) @ T(0, 0.5, 0), 0.047, 1, 0.122)
limb("metal", pt(0.30, 0.045), pt(1.0, 0.03), 0.013, 0.011, 6, up=UPV)
limb("metal", pt(0.30, 0.045), pt(0.42, 0.045), 0.02, 0.02, 6, up=UPV)
beam("metal", pt(0.37, 0.05), pt(0.37, 0.04, 0.06), 0.012, 0.012, UPV)
sphere("metal", T(*pt(0.37, 0.04, 0.065)), 0.013, 6, 4)
beam("metal", pt(0.30, -0.035), pt(0.36, -0.035), 0.01, 0.025, UPV)
for t in (0.55, 0.79):
    limb("metal", pt(t, 0.01), pt(t + 0.02, 0.01), 0.032, 0.032, 8, up=UPV)
beam("leather", pt(0.12, -0.07), pt(0.62, -0.04), 0.006, 0.02, UPV)
sphere("metal", T(*pt(1.0, 0.055)), 0.008, 4, 3)
R_HAND = np.array(pt(0.27, -0.01, -0.01)); L_HAND = np.array(pt(0.60, -0.01, 0.0))

# MP40: folding metal stock, receiver tube, straight magazine, short barrel
group("gun_mp40")
beam("metal", pt(0.02, 0.0), pt(0.20, 0.03), 0.012, 0.012, UPV)
beam("metal", pt(0.02, -0.06), pt(0.20, 0.0), 0.012, 0.012, UPV)
box("metal", frame_to(pt(0.01, -0.07), pt(0.01, 0.01), UPV) @ T(0, 0.5, 0), 0.04, 1, 0.02)
limb("metal", pt(0.20, 0.03), pt(0.58, 0.03), 0.026, 0.026, 8, up=UPV)
beam("leather", pt(0.24, 0.0), pt(0.27, -0.12), 0.03, 0.05, UPV)
beam("metal", pt(0.36, 0.0), pt(0.36, -0.06), 0.032, 0.05, UPV)
beam("metal", pt(0.37, -0.06), pt(0.39, -0.27), 0.024, 0.032, UPV)
limb("metal", pt(0.58, 0.03), pt(0.76, 0.03), 0.012, 0.012, 6, up=UPV)
beam("metal", pt(0.60, 0.0), pt(0.64, 0.0), 0.02, 0.02, UPV)
sphere("metal", T(*pt(0.55, 0.065)), 0.012, 6, 4)

# StG 44: wooden butt, boxy receiver, curved magazine, ribbed handguard
group("gun_stg")
beam("wood", pt(0.00), pt(0.22, 0.02), 0.04, 0.10, UPV)
box("metal", frame_to(pt(0.00), pt(0.012), UPV) @ T(0, 0.5, 0), 0.042, 1, 0.102)
beam("metal", pt(0.22, 0.03), pt(0.56, 0.035), 0.05, 0.075, UPV)
beam("wood", pt(0.25, -0.01), pt(0.28, -0.13), 0.03, 0.05, UPV)
beam("metal", pt(0.40, -0.01), pt(0.43, -0.13), 0.034, 0.06, UPV)
beam("metal", pt(0.43, -0.13), pt(0.48, -0.26), 0.032, 0.058, UPV)
beam("metal", pt(0.56, 0.03), pt(0.74, 0.03), 0.04, 0.05, UPV)
for t in (0.59, 0.64, 0.69):
    limb("metal", pt(t, 0.03), pt(t + 0.012, 0.03), 0.03, 0.03, 8, up=UPV)
limb("metal", pt(0.74, 0.035), pt(0.92, 0.035), 0.011, 0.011, 6, up=UPV)
beam("metal", pt(0.86, 0.04), pt(0.86, 0.09), 0.012, 0.01, UPV)
beam("metal", pt(0.30, 0.07), pt(0.34, 0.09), 0.012, 0.03, UPV)
group("base")
ARMS = [((-0.235, 1.40, 0.0), (-0.31, 1.17, 0.02), R_HAND), ((0.235, 1.40, 0.0), (0.20, 1.17, 0.30), L_HAND)]
AX = D / np.linalg.norm(D)
def fist(hd, side):
    hd = np.array(hd)
    sphere("skin", T(*(hd + np.array([side * 0.022, 0.004, 0]))) @ S(0.75, 1.0, 1.15), 0.042, 10, 6)
    for i in range(4):
        c = hd + AX * ((i - 1.5) * 0.019) + np.array([-side * 0.012, -0.03, 0])
        F = frame_to(c - np.array([side * 0.035, 0, 0]), c + np.array([side * 0.035, 0, 0]), UPV)
        frustum("skin", F, 0.0115, 0.0105, 1.0, 6)
    limb("skin", hd + np.array([side * 0.01, 0.03, -0.01]), hd + np.array([-side * 0.02, 0.04, 0.035]), 0.012, 0.01, 6, up=UPV)
fist(R_HAND, -1)
fist(L_HAND, +1)

# ---------------- UNIFORMS ----------------
def sleeves(cloth, cuff):
    for sh, el, hd in ARMS:
        sphere(cloth, T(*sh), 0.075, 12, 6)
        limb(cloth, sh, el, 0.068, 0.06, 12)
        sphere(cloth, T(*el), 0.06, 12, 6)
        wr = np.array(hd) + (np.array(el) - np.array(hd)) * 0.2
        limb(cloth, el, wr, 0.06, 0.05, 12)
        limb(cuff, wr, np.array(hd) + (np.array(el) - np.array(hd)) * 0.12, 0.056, 0.056, 12)

def upper(cloth, collar):
    frustum(cloth, T(0, 1.00, 0) @ S(1, 1, ZS), 0.205, 0.215, 0.20, 16, caps=False)
    frustum(cloth, T(0, 1.20, 0) @ S(1, 1, ZS), 0.215, 0.222, 0.16, 16, caps=False)
    frustum(cloth, T(0, 1.36, 0) @ S(1, 1, ZS), 0.222, 0.11, 0.11, 16)
    for sx in (+1, -1):
        box(cloth, T(0.15 * sx, 1.455, 0) @ Rz(-0.35 * sx), 0.12, 0.018, 0.06)
        box(collar, T(0.165 * sx, 1.458, 0) @ Rz(-0.35 * sx), 0.10, 0.012, 0.048)
        sphere("button", T(0.12 * sx, 1.478, 0) , 0.008, 6, 3)
    frustum(collar, T(0, 1.44, 0) @ S(1, 1, 0.85), 0.11, 0.085, 0.08, 14)

# 1) greatcoat (Mantel)
group("uni_mantel")
frustum("coat", T(0, 0.43, 0) @ S(1, 1, ZS), 0.27, 0.205, 0.57, 16)
upper("coat", "collar")
box("collar", T(0, 0.70, 0.205), 0.012, 0.55, 0.012)
for i in range(6):
    for sx in (+1, -1):
        sphere("button", T(0.055 * sx, 1.02 + i * 0.065, 0.172), 0.011, 6, 3)
for sx in (+1, -1):
    frustum("trouser", T(0.095 * sx, 0.40, 0.0), 0.075, 0.085, 0.10, 8)
sleeves("coat", "collar")

# 2-4) field tunic style (Feldbluse / winter suit / tropical)
def tunic(cloth, collar, trous, hood=False, pockets=True):
    frustum(cloth, T(0, 0.80, 0) @ S(1, 1, ZS), 0.24, 0.205, 0.20, 16)
    upper(cloth, collar)
    for i in range(5):
        sphere("button", T(0, 0.86 + i * 0.11, 0.175), 0.011, 6, 3)
    if pockets:
        for sx in (+1, -1):
            box(cloth, T(0.095 * sx, 1.24, 0.163) @ Rx(-0.08), 0.085, 0.09, 0.02)
            box(collar, T(0.095 * sx, 1.285, 0.172) @ Rx(-0.08), 0.09, 0.025, 0.02)
            box(cloth, T(0.12 * sx, 0.88, 0.185) @ Ry(0.25 * sx), 0.10, 0.11, 0.02)
    for sx in (+1, -1):
        frustum(trous, T(0.095 * sx, 0.38, 0.0), 0.08, 0.1, 0.46, 12)
        frustum(trous, T(0.095 * sx, 0.395, 0.0) @ S(1, 1, 1.08), 0.08, 0.088, 0.05, 12)
    box(trous, T(0, 0.80, 0), 0.25, 0.1, 0.16)
    if hood:
        sphere(cloth, T(0, 1.47, -0.12) @ S(1.1, 0.7, 0.8), 0.11, 8, 4)
    sleeves(cloth, collar)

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
tunic("tarn", "tarn1", "trouser")
import random as _r
_r.seed(44)
for i in range(46):
    th = _r.uniform(0, 2 * math.pi); y = _r.uniform(0.84, 1.36)
    rr = (0.236 if y < 1.0 else 0.217) + 0.006
    col = "tarn1" if i % 2 else "tarn2"
    box(col, T(rr * math.sin(th), y, rr * math.cos(th) * ZS) @ Ry(th) @ Rz(_r.uniform(-0.8, 0.8)), _r.uniform(0.05, 0.11), _r.uniform(0.03, 0.07), 0.01)
for sh, el, hd in ARMS:
    for k in range(4):
        p = np.array(sh) + (np.array(el) - np.array(sh)) * (0.2 + 0.2 * k)
        box("tarn1" if k % 2 else "tarn2", T(*(p + np.array([0, 0, 0.065]))), 0.06, 0.04, 0.01)

# 7) parka with fur-trimmed hood
group("uni_parka")
frustum("parka", T(0, 0.62, 0) @ S(1, 1, ZS), 0.25, 0.212, 0.38, 10)
upper("parka", "parka_c")
for sx in (+1, -1):
    frustum("trouser", T(0.095 * sx, 0.40, 0.0), 0.075, 0.085, 0.22, 8)
box("parka_c", T(0, 0.98, 0.205), 0.02, 0.62, 0.012)
for sx in (+1, -1):
    box("parka", T(0.12 * sx, 0.84, 0.205) @ Ry(0.25 * sx), 0.11, 0.12, 0.02)
sphere("parka", T(0, 1.47, -0.12) @ S(1.15, 0.72, 0.85), 0.115, 8, 4)
frustum("furtrim", T(0, 1.42, -0.03) @ Rx(-1.2) @ S(1.25, 1, 0.9), 0.12, 0.12, 0.04, 10, caps=False)
sleeves("parka", "furtrim")

# ---------------- HEADGEAR ----------------
def lathe(mat, M, prof, n=28, a0=0.0, a1=2 * math.pi, flip=False):
    """Surface of revolution. prof(a) -> list of (r, y) from top to bottom; a=pi/2 faces +Z (front)."""
    closed = abs(a1 - a0 - 2 * math.pi) < 1e-6
    m = n if closed else n + 1
    A = [a0 + (a1 - a0) * i / n for i in range(m)]
    rings = [[(r * math.cos(a), y, r * math.sin(a)) for r, y in prof(a)] for a in A]
    faces = []
    for i in range(n):
        j = (i + 1) % m if closed else i + 1
        for k in range(len(rings[i]) - 1):
            q = [rings[i][k + 1], rings[i][k], rings[j][k], rings[j][k + 1]]
            faces.append(q[::-1] if flip else q)
    emit(mat, faces, M)

def on_lathe(prof, a, k, M):
    """World position and outward normal of profile point k at azimuth a (for decals)."""
    P = prof(a); r, y = P[k]; r2, y2 = P[min(k + 1, len(P) - 1)]
    p = np.array([r * math.cos(a), y, r * math.sin(a), 1.0])
    t = np.array([(r2 - r) * math.cos(a), y2 - y, (r2 - r) * math.sin(a)])
    tang = np.array([-math.sin(a), 0, math.cos(a)])
    nrm = np.cross(t, tang); nrm /= max(np.linalg.norm(nrm), 1e-9)
    if np.dot(nrm, [math.cos(a), 0, math.sin(a)]) < 0: nrm = -nrm
    return (M @ p)[:3], M[:3, :3] @ nrm

def decal(mat, pos, nrm, w, h, spin=0.0, lift=0.002, t=0.004):
    F = frame_to(pos, pos + nrm, (0, 1, 0))
    F[:3, 1] /= max(np.linalg.norm(F[:3, 1]), 1e-9)
    box(mat, F @ T(0, lift, 0) @ Ry(spin), w, t, h)

def hair():
    sphere("hair", HEAD @ T(0, 0.02, -0.008) @ S(1.0, 0.85, 1.02), 0.11, 16, 6, hemi=True)
    sphere("hair", HEAD @ T(0, -0.01, -0.03) @ S(0.98, 0.7, 0.92), 0.108, 16, 6)

def chinstrap():
    for sx in (+1, -1):
        beam("leather", HEAD[:3, 3] + np.array([0.098 * sx, 0.0, 0.0]), HEAD[:3, 3] + np.array([0.06 * sx, -0.11, 0.05]), 0.012, 0.005)
    beam("leather", HEAD[:3, 3] + np.array([0.062, -0.112, 0.05]), HEAD[:3, 3] + np.array([-0.062, -0.112, 0.05]), 0.012, 0.005)

# Stahlhelm M40 profile: dome, then a skirt that is short over the brow and flares out over ears/neck
def helmet_prof(a):
    f = max(0.0, math.sin(a)) ** 1.5            # 1 at the front, 0 at sides and back
    side = abs(math.cos(a)) ** 2                 # 1 over the ears
    crown = [(0.0, 0.135), (0.05, 0.131), (0.09, 0.118), (0.122, 0.095), (0.142, 0.064), (0.152, 0.03), (0.155, 0.0)]
    bot = -0.085 + 0.058 * f
    flare = 0.185 + 0.008 * side - 0.02 * f
    skirt = [(0.157, bot * 0.45), (0.168 - 0.006 * f, bot * 0.8), (flare, bot)]
    return crown + skirt
def helmet_inner(a):
    P = helmet_prof(a)[-4:]
    return [(r - 0.006, y) for r, y in P]

def stahlhelm(mat, goggles):
    HM = T(0, 1.655, -0.004) @ Rx(-0.1) @ S(1.0, 1.0, 1.1)
    lathe(mat, HM, helmet_prof, 32)
    lathe(mat, HM, helmet_inner, 32, flip=True)
    lathe(mat, HM, lambda a: [(helmet_prof(a)[-1][0], helmet_prof(a)[-1][1]), (helmet_prof(a)[-1][0] - 0.006, helmet_prof(a)[-1][1])], 32)
    for sx in (+1, -1):                          # ventilation lugs
        p, nv = on_lathe(helmet_prof, math.pi / 2 - sx * 1.25, 4, HM)
        sphere(mat, T(*(p + nv * 0.003)), 0.009, 8, 4)
    chinstrap()
    if goggles:
        frustum("goggle", HM @ T(0, 0.052, 0), 0.146, 0.147, 0.02, 28, caps=False)
        for sx in (+1, -1):
            p, nv = on_lathe(helmet_prof, math.pi / 2 - sx * 0.33, 3, HM)
            F = frame_to(p, p + nv, (0, 1, 0)); F[:3, 1] /= np.linalg.norm(F[:3, 1])
            frustum("goggle", F @ T(0, -0.004, 0), 0.031, 0.029, 0.024, 14)
            frustum("glass", F @ T(0, 0.02, 0), 0.025, 0.025, 0.004, 14)
        p, nv = on_lathe(helmet_prof, math.pi / 2, 3, HM)
        box("goggle", frame_to(p, p + nv, (0, 1, 0)) @ S(1, 0.02 / np.linalg.norm(nv), 1) @ T(0, 0.5, 0), 0.03, 1, 0.012)
    return HM

# 1) Stahlhelm with goggles
group("hat_stahlhelm")
stahlhelm("helmet", True)

# 6) winter-whitewashed Stahlhelm: worn paint shows the field-grey underneath
group("hat_winterhelm")
HM2 = stahlhelm("whelm", False)
import random as _rh
_rh.seed(7)
for i in range(22):
    a = _rh.uniform(0, 2 * math.pi); k = _rh.choice([3, 4, 5, 6, 7, 8])
    p, nv = on_lathe(helmet_prof, a, k, HM2)
    for j in range(3):
        decal("whelm2", p, nv, _rh.uniform(0.012, 0.028), _rh.uniform(0.006, 0.016), _rh.uniform(0, 3), 0.0008 + 0.0003 * j, 0.002)

# side caps (Feldmütze / Panzer Schiffchen): narrow boat-shaped crown on top of the head, turned-up curtain
def sidecap(crown, band, button):
    M = T(0.008, 1.695, 0.002) @ Rz(-0.14) @ S(0.8, 1, 1.12)
    def body(a):
        c = abs(math.cos(a))
        return [(0.01 + 0.012 * c, 0.082), (0.06, 0.068), (0.105, 0.035), (0.122, 0.0)]
    lathe(crown, M, body, 32)
    def curtain(a):
        dip = 0.018 * max(0.0, math.sin(a)) ** 8
        return [(0.112 + 0.004 * dip / 0.018, 0.046 - dip), (0.127, 0.004), (0.12, -0.004)]
    lathe(band, M, curtain, 32)
    lathe(band, M, lambda a: [(0.108, 0.044 - 0.018 * max(0.0, math.sin(a)) ** 8), (0.118, -0.002)], 32, flip=True)
    if button:
        p, nv = on_lathe(curtain, math.pi / 2 - 0.3, 1, M)
        sphere("button", T(*(p + nv * 0.003 + np.array([0, 0.014, 0]))), 0.008, 8, 4)

# 2) Feldmütze
group("hat_feldmuetze")
hair()
sidecap("cap", "capdark", True)

# 9) black Panzer side cap
group("hat_schiff")
hair()
sidecap("capblack", "panzer_c", True)

# 3) Einheitsfeldmütze M43: tall crown, fold-down flap with two buttons, long soft visor
group("hat_m43")
hair()
M43 = T(0, 1.667, 0.0) @ Rx(-0.05) @ S(1, 1, 1.1)
lathe("cap", M43, lambda a: [(0.0, 0.118), (0.08, 0.117), (0.118, 0.108), (0.13, 0.085), (0.126, 0.04), (0.121, 0.0)], 32)
lathe("capdark", M43, lambda a: [(0.128, 0.05 - 0.004 * max(0, math.sin(a))), (0.127, 0.0), (0.121, -0.004)], 32)
VIS = lambda a: max(0.0, (math.sin(a) - 0.8) / 0.2)
lathe("cap", M43, lambda a: [(0.124, 0.006), (0.124 + 0.058 * VIS(a) ** 0.6, -0.008 - 0.016 * VIS(a))], 24, math.pi * 0.3, math.pi * 0.7)
lathe("cap", M43, lambda a: [(0.124 + 0.058 * VIS(a) ** 0.6, -0.014 - 0.016 * VIS(a)), (0.124, 0.0)], 24, math.pi * 0.3, math.pi * 0.7)
for sx in (+1, -1):
    p, nv = on_lathe(lambda a: [(0.128, 0.03), (0.127, 0.0)], math.pi / 2 - 0.2 * sx, 0, M43)
    sphere("button", T(*(p + nv * 0.004)), 0.0085, 8, 4)

# 4) Schirmmütze: band, saddle-shaped top raised at the front, curved black visor, chin cord
group("hat_schirm")
hair()
SC = T(0, 1.668, 0.0) @ S(1, 1, 1.08)
lathe("capdark", SC, lambda a: [(0.121, 0.048), (0.12, 0.0)], 32)
def schirm_top(a):
    lift = 0.045 * max(0.0, math.sin(a)) ** 2 - 0.006 * abs(math.cos(a))
    return [(0.0, 0.098 + lift * 0.5), (0.1, 0.098 + lift * 0.8), (0.152 + 0.01 * max(0, math.sin(a)), 0.09 + lift), (0.15, 0.078 + lift * 0.8), (0.121, 0.048)]
lathe("cap", SC, schirm_top, 36)
lathe("visor", SC, lambda a: [(0.12, 0.004), (0.12 + 0.07 * max(0, math.sin(a)) ** 0.7, -0.03 * max(0, math.sin(a)))], 26, math.pi * 0.17, math.pi * 0.83)
lathe("visor", SC, lambda a: [(0.12 + 0.07 * max(0, math.sin(a)) ** 0.7, -0.036 * max(0, math.sin(a))), (0.12, -0.002)], 26, math.pi * 0.17, math.pi * 0.83)
lathe("cord", SC, lambda a: [(0.1245, 0.012), (0.1245, 0.004)], 24, math.pi * 0.2, math.pi * 0.8)
for sx in (+1, -1):
    sphere("button", T(*((SC @ np.array([0.124 * math.cos(math.pi / 2 - sx * 0.95), 0.009, 0.124 * math.sin(math.pi / 2 - sx * 0.95), 1]))[:3])), 0.007, 6, 4)

# 5) Pelzmütze: furry crown, folded-up front flap, ear flaps tied up
group("hat_pelz")
PM = T(0, 1.655, 0.0) @ S(1, 1, 1.06)
import random as _rp
_rp.seed(3)
NOISE = [_rp.uniform(-1, 1) for _ in range(64)]
def furry(base):
    def f(a):
        k = int((a % (2 * math.pi)) / (2 * math.pi) * 64) % 64
        return [(r * (1 + 0.04 * NOISE[(k + j * 7) % 64]), y) for j, (r, y) in enumerate(base)]
    return f
lathe("fur", PM, furry([(0.0, 0.13), (0.08, 0.128), (0.122, 0.112), (0.14, 0.08), (0.143, 0.03), (0.14, 0.0)]), 32)
lathe("furtop", PM, lambda a: [(0.0, 0.133), (0.07, 0.132), (0.105, 0.124)], 24)
lathe("fur", PM, furry([(0.158, 0.075), (0.16, 0.02), (0.145, -0.005)]), 18, math.pi * 0.25, math.pi * 0.75)
for sx in (+1, -1):
    sphere("fur", PM @ T(0.143 * sx, 0.075, -0.01) @ Rz(0.25 * sx) @ S(0.28, 0.62, 0.85), 0.075, 12, 6)
    beam("leather", tuple((PM @ np.array([0.125 * sx, 0.118, 0.0, 1]))[:3]), tuple((PM @ np.array([0.04 * sx, 0.136, 0.0, 1]))[:3]), 0.008, 0.004)
lathe("fur", PM, furry([(0.15, 0.06), (0.148, 0.0), (0.12, -0.03)]), 24, math.pi * 1.2, math.pi * 1.8)

# 8) wool watch cap: ribbed, folded cuff
group("hat_wool")
WM = T(0, 1.635, 0.0) @ S(1, 1, 1.06)
rib = lambda a, r: r * (1 + 0.025 * (1 if int(a / (2 * math.pi) * 48) % 2 else -1))
lathe("wool", WM, lambda a: [(0.0, 0.135), (0.07, 0.13), (0.11, 0.11), (rib(a, 0.128), 0.075), (rib(a, 0.126), 0.045)], 48)
lathe("wool", WM, lambda a: [(rib(a, 0.134), 0.05), (rib(a, 0.135), 0.0), (rib(a, 0.124), -0.008)], 48)
CREASE = math.cos(math.radians(42))
def smooth_normals(pos, N, Fn):
    """Average face normals over shared positions, but only across edges flatter than CREASE."""
    keys = [tuple(k) for k in np.round(pos * 2000).astype(np.int64)]
    buckets = {}
    for i, k in enumerate(keys):
        buckets.setdefault(k, []).append(i)
    out = np.zeros_like(pos)
    for idx in buckets.values():
        fs = [i // 3 for i in idx]
        for i in idx:
            f = i // 3; acc = np.zeros(3)
            for g in fs:
                if np.dot(N[f], N[g]) >= CREASE:
                    acc += Fn[g]
            n = np.linalg.norm(acc)
            out[i] = acc / n if n > 1e-12 else N[f]
    return out.astype(np.float32)

NO_AO = {"skin", "eye", "eyew", "glass", "lip", "brow", "metal", "button"}
def vertex_ao(pos, mat):
    """Soft height-based occlusion: darker toward the feet and under the jaw, baked into COLOR_0."""
    y = pos[:, 1]
    if mat in NO_AO:
        f = np.ones_like(y)
    else:
        f = 0.7 + 0.3 * np.clip((y - 0.05) / 1.25, 0, 1)
        f -= 0.08 * np.exp(-((y - 1.47) / 0.04) ** 2)
    return np.repeat(np.clip(f, 0, 1)[:, None], 3, axis=1).astype(np.float32)

def write_glb(path):
    gltf = {"asset": {"version": "2.0", "generator": "doomsday-soldier-script"},
            "scene": 0, "scenes": [{"nodes": [0]}],
            "nodes": [{"name": "Soldier", "children": []}],
            "meshes": [], "materials": [], "accessors": [], "bufferViews": [], "buffers": []}
    blob = bytearray(); total = 0; matidx = {}
    for name, (rgb, metal, rough) in MATS.items():
        srgb = [c / 255 for c in rgb]
        lin = [((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb]
        matidx[name] = len(gltf["materials"])
        gltf["materials"].append({"name": name, "pbrMetallicRoughness": {
            "baseColorFactor": lin + [1.0], "metallicFactor": metal, "roughnessFactor": rough}})
    for g, mats in tris.items():
        mesh = {"name": "m_" + g, "primitives": []}
        for name, lst in mats.items():
            A = np.array(lst, dtype=np.float32)
            Fn = np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0])
            N = Fn / np.maximum(np.linalg.norm(Fn, axis=1, keepdims=True), 1e-12)
            pos = A.reshape(-1, 3)
            nrm = smooth_normals(pos, N, Fn)
            col = vertex_ao(pos, name)
            total += len(A)
            prim = {"attributes": {}, "material": matidx[name], "mode": 4}
            for attr, arr in (("POSITION", pos), ("NORMAL", nrm), ("COLOR_0", col)):
                off = len(blob); blob += arr.tobytes()
                while len(blob) % 4: blob += b"\0"
                gltf["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": arr.nbytes, "target": 34962})
                acc = {"bufferView": len(gltf["bufferViews"]) - 1, "componentType": 5126, "count": len(arr), "type": "VEC3"}
                if attr == "POSITION":
                    acc["min"] = arr.min(0).tolist(); acc["max"] = arr.max(0).tolist()
                gltf["accessors"].append(acc)
                prim["attributes"][attr] = len(gltf["accessors"]) - 1
            mesh["primitives"].append(prim)
        gltf["meshes"].append(mesh)
        gltf["nodes"].append({"name": g, "mesh": len(gltf["meshes"]) - 1})
        gltf["nodes"][0]["children"].append(len(gltf["nodes"]) - 1)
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
