"""Esculpe las criaturas: cada parte es un campo de distancia (SDF) que se convierte en malla.
Unidades: metros. +x derecha de quien mira, +y arriba, +z frente. Uso: python3 esculpir.py <carpeta de salida>
Los colores se pintan en el sombreador (bloques GLSL de abajo), asi los bordes quedan nitidos de cerca."""
import json, sys, numpy as np
from skimage.measure import marching_cubes
A = np.array
# ---------- piezas basicas ----------
def ell(p, c, r):
    q = (p - A(c)); r = A(r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a, b = A(a, float), A(b, float); d = b - a
    t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def su(k, *d):
    r = d[0]
    for x in d[1:]: r = smin(r, x, k)
    return r
def rot(p, c, ex, ey, ez):                                  # coordenadas en un marco propio
    q = p - A(c); return np.stack([q @ A(ex), q @ A(ey), q @ A(ez)], -1)
def frame(d, up=(0, 0, 1)):                                 # y = direccion, z = lo mas parecido a up
    y = A(d, float); y /= np.linalg.norm(y); z = A(up, float) - y * (A(up) @ y); z /= np.linalg.norm(z); return np.cross(y, z), y, z
mir = lambda p: np.concatenate([np.abs(p[..., :1]), p[..., 1:]], -1)
def curve(pts, n=24):                                       # Catmull-Rom por los puntos dados
    P = A([pts[0]] + pts + [pts[-1]], float); out = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = P[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return A(out + [P[-2]])
def tube(p, pts, k, n=10):                                  # pts: x,y,z,radio
    c = curve(pts, n); return su(k, *[ell(p, q[:3], [q[3]] * 3) for q in c])

# ---------- CRIATURA VERDE ----------
def v_body(p):
    m = mir(p)
    d = su(.07, ell(p, (0, .235, 0), (.185, .22, .165)), ell(m, (.125, .155, .035), (.115, .15, .15)), ell(p, (0, .40, 0), (.135, .10, .12)))
    return smin(d, ell(m, (.115, .035, .115), (.072, .042, .10)), .03)
def v_arm(p): return su(.035, cap(p, (.150, .385, .05), (.178, .285, .125), .055, .050), cap(p, (.178, .285, .125), (.085, .262, .225), .050, .042))
def v_head(p):
    m = mir(p)
    d = su(.09, ell(p, (0, .70, 0), (.285, .225, .235)), ell(m, (.17, .625, .05), (.14, .115, .15)), ell(p, (0, .60, .10), (.17, .10, .145)))
    d = smin(d, ell(p, (0, .628, .215), (.075, .05, .06)), .06)
    for y, l in ((.665, .055), (.61, .075), (.555, .05)):    # mechones de las mejillas
        d = smin(d, cap(m, (.27, y + .008, .03), (.305 + l * .75, y - .012, .015), .04, .006), .03)
    for x, y, l in ((-.055, .905, .05), (.01, .915, .06), (.07, .90, .045)):   # copete
        d = smin(d, cap(p, (x, y - .02, .05), (x + .022, y + l * .75, .045), .035, .007), .025)
    return d
EAR = frame((.86, .50, -.06))
def v_ear(p):
    q = rot(p, (.205, .815, -.01), *EAR); y = q[..., 1]; w = np.clip(y / .24, 0, 1)
    d = np.minimum(ell(q, (0, .115, 0), (.088, .15, .036)), 9); d = smin(d, cap(q, (0, .16, 0), (0, .262, -.004), .042, .006), .05)
    cup = ell(q, (0, .125, .052), (.062, .115, .040)); k = .012; h = np.clip(.5 - .5 * (d + cup) / k, 0, 1); return d + (-cup - d) * h + k * h * (1 - h)
AN = [((.105, .885, 0), (.165, .99, -.005), .026, .023), ((.165, .99, -.005), (.215, 1.075, 0), .023, .019), ((.215, 1.075, 0), (.205, 1.15, 0), .019, .017),
      ((.185, 1.03, 0), (.275, 1.075, .005), .019, .017), ((.14, .95, 0), (.105, 1.03, .012), .018, .011)]
LEAF = [((.205, 1.13, 0), (.185, 1.245, 0)), ((.265, 1.07, .005), (.365, 1.14, .005))]
def v_antler(p):
    d = su(.012, *[cap(p, *a) for a in AN])
    for a, b in LEAF:
        a, b = A(a), A(b); F = frame(b - a); q = rot(p, a, *F); L = np.linalg.norm(b - a)
        d = smin(d, ell(q, (0, L * .5, 0), (.034, L * .56, .021)), .01)
    return d
TAIL = [(0, .13, -.12, .055), (-.12, .105, -.20, .088), (-.275, .15, -.215, .128), (-.375, .285, -.20, .146), (-.405, .43, -.185, .118), (-.46, .535, -.175, .070), (-.555, .590, -.17, .012)]
def v_tail(p):
    d = tube(p, TAIL, .03)
    for a, b, r in (((-.345, .50, -.17), (-.318, .585, -.16), .045), ((-.49, .47, -.18), (-.558, .478, -.175), .038)): d = smin(d, cap(p, a, b, r, .005), .03)
    return d
def v_nut(p): return smin(ell(p, (0, .232, .262), (.052, .070, .052)), cap(p, (0, .19, .262), (0, .15, .262), .02, .004), .02)
def v_cap(p):
    d = ell(p, (0, .285, .262), (.066, .044, .066)); d = np.maximum(d, .268 - p[..., 1]); return smin(d, cap(p, (0, .32, .262), (.014, .355, .262), .010, .008), .012)

# ---------- CRIATURA ROSADA ----------
def r_body(p): return su(.14, ell(p, (0, .365, 0), (.395, .315, .35)), ell(p, (0, .60, 0), (.305, .255, .275)))
def r_arm(p): return su(.05, cap(p, (.29, .475, .03), (.44, .575, .05), .080, .064), ell(p, (.445, .58, .05), (.062, .058, .058)))
def r_foot(p): return smin(ell(p, (.155, .062, .085), (.088, .062, .125)), cap(p, (.155, .09, .03), (.15, .16, 0), .08, .08), .04)
def r_tail(p): return ell(p, (0, .235, -.375), (.075, .072, .075))
LF = [((0, .925, 0), (-.135, 1.005, .02)), ((0, .915, 0), (.15, .965, .02))]
def r_sprout(p):
    d = cap(p, (0, .82, 0), (.002, .925, 0), .017, .014)
    for a, b in LF:
        a, b = A(a), A(b); X, Y, Z = frame(b - a, (0, .35, 1)); q = rot(p, a, X, Y, Z); L = np.linalg.norm(b - a); y = np.clip(q[..., 1] / L, 0, 1)
        q2 = q.copy(); q2[..., 2] -= .022 * np.sin(np.pi * y); d = smin(d, ell(q2, (0, L * .54, 0), (.048, L * .54, .018)), .012)
    return d

# ---------- ojos y nariz: se apoyan en la superficie ----------
def hit(f, x, y):
    z = 1.0
    for _ in range(200):
        d = float(f(A([[x, y, z]]))[0]); z -= d * .7
        if abs(d) < 1e-6: break
    e = 1e-4; g = A([float(f(A([[x + e * (i == 0), y + e * (i == 1), z + e * (i == 2)]]))[0] - f(A([[x - e * (i == 0), y - e * (i == 1), z - e * (i == 2)]]))[0]) for i in range(3)]); return A([x, y, z]), g / np.linalg.norm(g)
def button(f, x, y, rx, ry, rz, sink=.25):
    c, n = hit(f, x, y); X = np.cross((0, 1, 0), n); X /= np.linalg.norm(X); Y = np.cross(n, X); c = c - n * rz * sink
    return (lambda p: ell(rot(p, c, X, Y, n), (0, 0, 0), (rx, ry, rz))), dict(c=c.tolist(), x=X.tolist(), y=Y.tolist(), n=n.tolist(), r=[rx, ry, rz])

V3 = lambda v: 'vec3(' + ','.join('%.5f' % x for x in v) + ')'
def eye_glsl(e, dark, low, big, face):                      # ojo con brillo arriba y luz abajo; b = (derecha, arriba) de -1 a 1. uFeliz lo cambia por un arco cerrado sobre el color de la cara
    s = f"vec3 q=p-{V3(e['c'])};vec2 b=vec2(dot(q,{V3(e['x'])})/{e['r'][0]:.4f},dot(q,{V3(e['y'])})/{e['r'][1]:.4f});vec3 c={dark};"
    return s + f"c=mix(c,{low},aa(oval(b-vec2(.02,-.52),vec2(.62,.40))));c=mix(c,C_BLANCO,aa(oval(b-vec2(.32,.40),vec2({big},{big}))));c=mix(c,C_BLANCO,aa(oval(b-vec2(-.34,-.30),vec2(.13,.12))));if(uFeliz>.5){{vec2 u=vec2(abs(b.x),b.y*{e['r'][1] / e['r'][0]:.3f}+.30);float a=u.y>0.?abs(length(u)-.66):length(u-vec2(.66,0.));c=mix({face},{dark},aa(a-.12));}}return c;"

EV = [button(v_head, s * .128, .682, .055, .072, .024) for s in (-1, 1)]; NV = button(v_head, 0, .652, .033, .023, .024, .1)
ER = [button(r_body, s * .138, .668, .044, .047, .020) for s in (-1, 1)]

mirror = lambda f: (lambda p: f(p * A([-1, 1, 1])))
def pair(name, f, pivot, paint, step, w=1):
    return [(name + '_i', mirror(f), [-pivot[0], *pivot[1:]], paint, step, w), (name + '_d', f, pivot, paint, step, w)]

HEAD_PAINT = """vec2 q=vec2(abs(p.x),p.y);float f=min(oval(q-vec2(.135,.700),vec2(.108,.108)),oval(p.xy-vec2(0.,.555),vec2(.335,.118)));
f=min(f,oval(p.xy-vec2(0.,.60),vec2(.135,.075)));float cr=aa(max(f,(.02-p.z)*6.));vec3 c=mix(C_VERDE,C_CREMA,cr);
float cop=min(min(trazo(p.xy,vec2(-.02,.905),vec2(.005,.872)),trazo(p.xy,vec2(.055,.89),vec2(.04,.862))),trazo(p.xy,vec2(.005,.872),vec2(.03,.868)));c=mix(c,C_VOSC,aa((cop-.005)*step(0.,p.z)+step(p.z,0.))*step(.05,p.z));
float m=min(min(trazo(p.xy,vec2(-.075,.835),vec2(-.055,.805)),trazo(p.xy,vec2(.0,.835),vec2(.002,.795))),min(trazo(p.xy,vec2(.075,.838),vec2(.058,.81)),trazo(p.xy,vec2(-.028,.80),vec2(-.02,.782))));if(p.z>.05)c=mix(c,C_MARCA,aa(m-.0095));if(p.z<-.05){float e=min(trazo(q,vec2(.04,.86),vec2(.038,.82)),trazo(q,vec2(.06,.78),vec2(.056,.73)));c=mix(c,C_MARCA,aa(e-.011));}
if(p.z>.05){float b=trazo(p.xy,vec2(0.,.635),vec2(0.,.606));vec2 s=vec2(abs(p.x)-.038,(p.y-.606)*1.35);float r=abs(length(s)-.038);r=s.y>0.?min(length(s-vec2(.038,0.)),length(s+vec2(.038,0.))):r;c=mix(c,C_BOCA,aa(min(b,r)-.0045));
if(uBoca>.02){float o=max(oval(p.xy-vec2(0.,.600),vec2(.038,.050*uBoca)),p.y-.600);c=mix(c,C_BOCA,aa(o-.0055));c=mix(c,mix(C_BOCAR,C_LENG,aa(oval(p.xy-vec2(0.,.600-.050*uBoca),vec2(.028,.026)))),aa(o));}}return c;"""
BODY_PAINT = """vec2 q=vec2(abs(p.x),p.y);float zz=.012*abs(fract(p.x*17.+.5)*2.-1.);float f=min(oval(p.xy-vec2(0.,.165),vec2(.118,.155)),oval(p.xy-vec2(0.,.415+zz),vec2(.10,.085)));
vec3 c=mix(C_VERDE,C_CREMA,aa(max(f,(.03-p.z)*8.)));float pie=max(p.y-.066-.010*sin(p.x*90.),(.075-p.z));c=mix(c,C_PATA,aa(pie));float d=min(abs(q.x-.095),abs(q.x-.137));if(p.z>.17&&p.y<.055)c=mix(c,C_PATAO,aa(d-.0045));if(p.z<-.05){float e=min(min(trazo(q,vec2(.035,.40),vec2(.03,.365)),trazo(q,vec2(.05,.33),vec2(.045,.29))),trazo(q,vec2(.035,.25),vec2(.03,.215)));c=mix(c,C_MARCA,aa(e-.010));}return c;"""
P = {
 'verde': dict(borde='#1d3a45', partes=[
    ('cuerpo', v_body, [0, 0, 0], BODY_PAINT, .020, 1), *pair('brazo', v_arm, [.155, .385, .05], "float l=length(p.xy*vec2(sign(p.x),1.)-vec2(.085,.262));vec3 c=mix(C_VERDE,C_PATA,aa(l+(.17-p.z)*.5-.062-.006*sin(p.y*160.)));return c;", .014),
    ('cola', v_tail, [0, .13, -.12], "float a=atan(p.z+.19,p.x+.40);float z=abs(fract(a*1.2732+.2)*2.-1.);vec3 c=mix(C_VERDE,C_CREMA,aa(.375+.095*z-p.y));return c;", .019, 1),
    ('cabeza', v_head, [0, .52, 0], HEAD_PAINT, .0165, 1),
    *pair('oreja', v_ear, [.205, .815, -.01], f"vec3 e=vec3(p.x*sign(p.x),p.yz)-vec3(.205,.815,-.01);vec2 b=vec2(dot(e,{V3(EAR[0])}),dot(e,{V3(EAR[1])}));float z=dot(e,{V3(EAR[2])});float f=oval(b-vec2(0.,.122),vec2(.060,.112));float t=.05*abs(fract(b.y*16.)*2.-1.);vec3 i=mix(C_CREMA,C_OREJA,aa(b.y*.55+b.x*.8-.045+t*.4));return mix(C_VERDE,i,aa(max(f,-z*9.)));", .0125),
    *pair('cuerno', v_antler, [.105, .885, 0], "vec2 q=vec2(abs(p.x),p.y);float l=min(oval(q-vec2(.195,1.188),vec2(.045,.066)),oval(rota(q-vec2(.316,1.105),-.61),vec2(.066,.042)));float n=min(trazo(q,vec2(.203,1.145),vec2(.188,1.215)),trazo(q,vec2(.28,1.08),vec2(.342,1.123)));vec3 c=mix(C_CUERNO,C_HOJA,aa(l));c=mix(c,C_HOJAO,aa(max(l,n-.0045)));c=mix(c,C_CUERNOO,aa(max(-l,trazo(q,vec2(.125,.915),vec2(.175,.99))-.004)));return c;", .0098),
    ('ojo_i', EV[0][0], EV[0][1]['c'], eye_glsl(EV[0][1], 'C_OJO', 'C_OJOB', '.24', 'C_CREMA'), .0095, 0), ('ojo_d', EV[1][0], EV[1][1]['c'], eye_glsl(EV[1][1], 'C_OJO', 'C_OJOB', '.24', 'C_CREMA'), .0095, 0),
    ('nariz', NV[0], NV[1]['c'], "return mix(C_OJO,C_OJOB,aa(oval(rota(p.xy-vec2(.010,.6615),.22),vec2(.0105,.0052))));", .0065, 0),
    ('bellota', v_nut, [0, .27, .262], "vec3 c=mix(C_NUEZ,C_NUEZC,aa(oval(p.xy-vec2(-.012,.225),vec2(.024,.034))));return c;", .0075, .8),
    ('capucha', v_cap, [0, .27, .262], "vec2 u=vec2(atan(p.x,p.z-.262)*.06,p.y);vec2 g=abs(fract(vec2(u.x+u.y,u.x-u.y)*42.)-.5);return mix(C_CAPU,C_CAPUO,aa((min(g.x,g.y)-.12)*.05));", .0075, .8)]),
 'rosada': dict(borde='#662a3e', partes=[
    ('cuerpo', r_body, [0, 0, 0], """vec2 q=vec2(abs(p.x),p.y);vec3 c=C_ROSA;c=mix(c,C_ROSAC,aa(max(min(oval(rota(p.xy-vec2(-.135,.785),-.55),vec2(.060,.026)),oval(p.xy-vec2(-.215,.715),vec2(.014,.018))),(.0-p.z)*9.)));
c=mix(c,C_PANZA,aa(max(oval(p.xy-vec2(0.,.290),vec2(.258,.195)),(.05-p.z)*9.)));vec3 k=c;{c=mix(c,C_MEJ,aa(oval(q-vec2(.212,.597),vec2(.045,.030))));
float o=uCierra>.93?1.:max(oval(p.xy-vec2(0.,mix(.612,.624,uCierra)),vec2(.052,mix(.068,.010,uCierra))),p.y-.632+min(q.x,.026)*.62);vec3 b=mix(C_BOCAR,C_LENG,aa(oval(p.xy-vec2(0.,mix(.560,.606,uCierra)),vec2(.035,.027))));float ar=min(trazo(q,vec2(0.,.632),vec2(.026,.616)),min(trazo(q,vec2(.026,.616),vec2(.055,.616)),trazo(q,vec2(.055,.616),vec2(.069,.632))));c=mix(c,C_BORDER,aa(min(ar-.006,o-.008)));c=mix(c,b,aa(o));}return p.z>.0?c:k;""", .026, 1),
    *pair('brazo', r_arm, [.29, .475, .03], "return C_ROSA;", .019), *pair('pata', r_foot, [.15, .14, .02], "return mix(C_ROSA,C_ROSAO,aa(oval(p.xz*vec2(sign(p.x),1.)-vec2(.155,.12),vec2(.045,.05))+max(0.,p.y-.02)*40.));", .019),
    ('colita', r_tail, [0, .235, -.33], "return C_ROSA;", .017, 1),
    ('brote', r_sprout, [0, .835, 0], "float n=min(trazo(p.xy,vec2(-.03,.945),vec2(-.105,.99)),trazo(p.xy,vec2(.035,.93),vec2(.115,.956)));vec3 c=mix(C_TALLO,C_HOJA,aa(.022-abs(p.x)));return mix(c,C_HOJAO,aa(max(n-.0045,.024-abs(p.x))));", .0075, .9, '#3c6b42'),
    ('ojo_i', ER[0][0], ER[0][1]['c'], eye_glsl(ER[0][1], 'C_OJOR', 'C_OJORB', '.27', 'C_ROSA'), .008, 0), ('ojo_d', ER[1][0], ER[1][1]['c'], eye_glsl(ER[1][1], 'C_OJOR', 'C_OJORB', '.27', 'C_ROSA'), .008, 0)])}

def mesh(f, step):
    g = np.arange(-.62, .62, .02); X = np.stack(np.meshgrid(g, np.arange(-.04, 1.32, .02), g, indexing='ij'), -1)   # caja aproximada
    d = f(X); m = X[d < .03]; lo, hi = m.min(0) - .025, m.max(0) + .025
    ax = [np.arange(lo[i], hi[i] + step, step) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = np.concatenate([f(G[i:i + 8]) for i in range(0, len(G), 8)])
    v, t, _, _ = marching_cubes(d, 0, spacing=(step,) * 3); v = v + lo; e = 4e-4
    grad = lambda v: np.stack([f(v + e * A(o)) - f(v - e * A(o)) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1) / (2 * e)
    for _ in range(3): g_ = grad(v); v = v - (f(v) / np.maximum((g_ ** 2).sum(-1), .2))[:, None] * g_
    n = grad(v); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; fn = np.cross(b - a, c - a); area = np.linalg.norm(fn, axis=-1); t = t[area > 1e-10]
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    if ((np.cross(b - a, c - a) * n[t[:, 0]]).sum(-1)).mean() < 0: t = t[:, ::-1]
    return v, n, t

if __name__ == '__main__':
    out = sys.argv[1]; blob = bytearray(); meta = {}
    for k, C in P.items():
        ps = []
        for name, f, piv, paint, step, w, *bc in C['partes']:
            v, n, t = mesh(f, step); assert len(v) < 65536
            e = dict(nombre=name, pivote=[round(float(x), 5) for x in piv], pintura=' '.join(paint.split('\n')), grosor=w, v=len(blob), nv=len(v), **(dict(borde=bc[0]) if bc else {}))
            q = np.zeros(len(v), dtype=[('p', '<i2', 3), ('_', '<i2'), ('n', 'i1', 4)]); q['p'] = np.round(v * 20000); q['n'][:, :3] = np.round(n * 127); blob += q.tobytes()
            e['i'] = len(blob); e['ni'] = t.size; blob += t.astype('<u2').tobytes(); blob += b'\0' * (-len(blob) % 4); ps.append(e)
        meta[k] = dict(borde=C['borde'], partes=ps); print(k, 'triangulos', sum(p['ni'] for p in ps) // 3, 'vertices', sum(p['nv'] for p in ps))
    open(out + '/criaturas.bin', 'wb').write(blob); json.dump(meta, open(out + '/criaturas.json', 'w'), ensure_ascii=False, indent=1); print('bytes', len(blob))
