"""Pinta o rosto (olhos, sobrancelhas, nariz, boca, sombra da franja) em alta resolução, no traço de anime de ação.

O desenho é feito em metros, nas coordenadas da cabeça do site, e projetado de frente:
  coluna = (0.1 - z) / 0.2 * S     linha = (0.09 - y) / 0.2 * S
uso: python face_paint.py <saida_dir> [tamanho]
"""
import math, os, sys
from PIL import Image, ImageDraw

SS = 3  # superamostragem


def hexc(c, a=255):
    c = c.lstrip('#')
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)


def bez(p0, p1, p2, p3, n=40):
    out = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        out.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
                    u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
    return out


class Face:
    def __init__(self, S, skin='#f6d6c0'):
        self.S = S * SS
        sk = hexc(skin, 0)
        self.im = Image.new('RGBA', (self.S, self.S), sk)  # transparente com cor de pele (evita franja escura)
        self.d = ImageDraw.Draw(self.im)

    def px(self, z, y):
        return ((.1 - z) / .2 * self.S, (.09 - y) / .2 * self.S)

    def poly(self, pts, col):
        self.d.polygon([self.px(*p) for p in pts], fill=col)

    def ribbon(self, pts, w0, w1=None, prof=None, col='#17121a', side=.5):
        """traço com espessura variável; pts em (z, y). prof(t) -> fator; side = quanto da largura fica de um lado"""
        if w1 is None:
            w1 = w0
        n = len(pts)
        A, B = [], []
        for i, p in enumerate(pts):
            t = i / (n - 1)
            q, o = pts[min(n - 1, i + 1)], pts[max(0, i - 1)]
            nz, ny = -(q[1] - o[1]), q[0] - o[0]
            L = math.hypot(nz, ny) or 1
            nz, ny = nz / L, ny / L
            w = (w0 + (w1 - w0) * t) * (prof(t) if prof else 1)
            A.append((p[0] + nz * w * side, p[1] + ny * w * side))
            B.append((p[0] - nz * w * (1 - side), p[1] - ny * w * (1 - side)))
        self.poly(A + B[::-1], hexc(col) if isinstance(col, str) else col)

    def ellipse(self, c, rz, ry, col, layer=None):
        d = layer or self.d
        (x0, y0), (x1, y1) = self.px(c[0] + rz, c[1] + ry), self.px(c[0] - rz, c[1] - ry)
        d.ellipse([min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)], fill=hexc(col) if isinstance(col, str) else col)

    def save(self, path, S):
        self.im.resize((S, S), Image.LANCZOS).save(path)


def taper(a=.18, b=.3):
    def f(t):
        if t < a:
            return .25 + .75 * math.sin(t / a * math.pi / 2)
        if t > 1 - b:
            return max(.05, math.sin((1 - t) / b * math.pi / 2))
        return 1
    return f


def eye(F, s, P, ex):
    """s = +1 olho direito (z>0), -1 esquerdo. P = parâmetros do estilo, ex = expressão"""
    zc, yc = P['zc'], P['yc']
    op = ex.get('open', 1.0)
    k_ = P.get('scale', 1.0)
    W = lambda dx, dy: (s * (zc + dx * k_), yc + dy * k_)
    I = (-.021, -.0055)
    O = (.0255, .0015 - .004 * (1 - op) + P.get('tilt', 0.0))
    tall = P.get('tall', 1.0)
    top = .0158 * op * tall
    up = bez(I, (-.017, top * .85), (.008, top * 1.12), O, 50)
    lo = bez(O, (.021, -.0135 * (.75 + .25 * op) * tall), (-.006, -.0148 * (.75 + .25 * op) * tall), I, 50)
    if op < .3:  # olho fechado: só a linha da pálpebra, curvada para baixo, com a ponta de fora
        shut = bez(I, (-.01, -.0085), (.014, -.0085), (O[0], -.003), 40)
        F.ribbon([W(*p) for p in shut], .0012, .0032, prof=lambda t: .5 + .5 * math.sin(min(1, t * 1.4) * math.pi / 2), side=.6)
        F.ribbon([W(*p) for p in bez((O[0] - .002, -.003), (.028, -.0035), (.03, -.0055), (.0315, -.008), 8)], .0026, .0006)
        if P.get('lashes'):
            q = shut[-1]
            F.ribbon([W(*p) for p in bez((q[0] - .003, q[1]), (q[0] + .001, q[1] - .001), (q[0] + .004, q[1] - .0025), (q[0] + .0065, q[1] - .004), 10)], .002, .0003, prof=taper(.1, .6))
        bi, bo = ex.get('brow_in', 0), ex.get('brow_out', 0)
        by, (bw0, bw1) = P.get('brow_y', 0), P.get('brow_w', (.0066, .0019))
        br = bez((-.019, .0215 - bi + by), (-.006, .0285 - bi * .6 + by), (.016, .0305 + bo * .5 + by), (.033, .0225 + bo + by), 30)
        F.ribbon([W(*p) for p in br], bw0, bw1, prof=taper(.06, .45))
        return
    white = up + lo[1:]
    # máscara do branco do olho
    m = Image.new('L', F.im.size, 0)
    md = ImageDraw.Draw(m)
    md.polygon([F.px(*W(*p)) for p in white], fill=255)
    lay = Image.new('RGBA', F.im.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.polygon([F.px(*W(*p)) for p in white], fill=hexc('#fbf9f4'))
    # íris (corta na pálpebra), mais escura em cima
    ic = (ex.get('look', 0) + .0015, -.0006)
    irx, iry = P['iris'] / k_ * ex.get('iris', 1), P['iris'] / k_ * 1.22 * ex.get('iris', 1)
    F.ellipse(W(*ic), irx, iry, P['iris_dk'], ld)
    F.ellipse(W(ic[0], ic[1] - .0022), irx * .86, iry * .72, P['iris_c'], ld)
    F.ellipse(W(ic[0], ic[1] - .0042), irx * .62, iry * .4, P['iris_lt'], ld)
    F.ellipse(W(ic[0], ic[1] + .0002), irx * .42 * ex.get('pupil', 1), iry * .5 * ex.get('pupil', 1), '#0c0a10', ld)
    # sombra da pálpebra sobre o olho
    band = [(p[0], p[1] - .0034 * op) for p in up][::-1]
    ld.polygon([F.px(*W(*p)) for p in up + band], fill=hexc('#9aa4c4', 200))
    # brilhos
    F.ellipse(W(ic[0] - .0032, ic[1] + .0042), .0026, .0024, '#ffffff', ld)
    F.ellipse(W(ic[0] + .0046, ic[1] - .0052), .0011, .001, '#ffffff', ld)
    F.im.paste(lay, (0, 0), Image.composite(lay, Image.new('RGBA', lay.size, (0, 0, 0, 0)), m).split()[3])
    # pálpebra de cima: grossa, com a ponta de fora caindo
    tl_ = P.get('tilt', 0.0)
    tail = bez(O, (.027, -.0005 + tl_), (.029, -.002 + tl_ * 1.3), (.0305, -.0045 + tl_ * 1.8), 10)
    F.ribbon([W(*p) for p in up + tail[1:]], .0011, .0034, prof=lambda t: (.45 + .55 * math.sin(min(1, t * 1.5) * math.pi / 2)) * (1 if t < .9 else max(.15, (1 - t) / .1)), side=.85)
    if P.get('lashes'):  # cílios: duas pontas grossas no canto de fora, como asa
        q = up[-1]
        F.ribbon([W(*p) for p in bez((q[0] - .004, q[1] + .0012), (q[0] + .001, q[1] + .0022), (q[0] + .0045, q[1] + .0035), (q[0] + .0068, q[1] + .0062), 12)], .0026, .0003, prof=taper(.1, .6))
        F.ribbon([W(*p) for p in bez((q[0] - .001, q[1] - .0004), (q[0] + .003, q[1] - .0002), (q[0] + .0058, q[1] + .0002), (q[0] + .0082, q[1] + .0008), 12)], .0022, .0003, prof=taper(.1, .6))
    # canto interno
    F.ribbon([W(*p) for p in bez(I, (-.019, -.006), (-.017, -.0075), (-.0145, -.0085), 8)], .0009, .0003)
    # pálpebra de baixo: só o terço de fora
    F.ribbon([W(*p) for p in lo[:28]], .0013, .0004, prof=taper(.25, .4))
    # dobra da pálpebra (some com o olho fechado)
    if op > .3:
        F.ribbon([W(*p) for p in bez((-.012, .0175 * op + .002), (-.002, .0215 * op + .002), (.012, .021 * op + .002), (.023, .0125), 20)], .0007, .0003, prof=taper())
    # sobrancelha grossa
    bi, bo = ex.get('brow_in', 0), ex.get('brow_out', 0)
    by, (bw0, bw1) = P.get('brow_y', 0), P.get('brow_w', (.0066, .0019))
    br = bez((-.019, .0215 - bi + by), (-.006, .0285 - bi * .6 + by), (.016, .0305 + bo * .5 + by), (.033, .0225 + bo + by), 30)
    F.ribbon([W(*p) for p in br], bw0, bw1, prof=taper(.06, .45))


def clip_draw(F, outline, draw):
    m = Image.new('L', F.im.size, 0)
    ImageDraw.Draw(m).polygon([F.px(*p) for p in outline], fill=255)
    lay = Image.new('RGBA', F.im.size, (0, 0, 0, 0))
    g = Face.__new__(Face)
    g.S, g.im, g.d = F.S, lay, ImageDraw.Draw(lay)
    draw(g)
    a = Image.composite(lay, Image.new('RGBA', lay.size, (0, 0, 0, 0)), m)
    F.im.alpha_composite(a)


def mouth(F, ex, P=None):
    kind = ex.get('mouth', 'line')
    ink = '#1d1418'
    mw = (P or {}).get('mw', 1.0)
    _gb = globals()['bez']

    def bez(*a):
        return [(x * mw, y) for x, y in _gb(*a)]
    if kind == 'smirk':  # meio sorriso de quem já calculou o golpe: só o canto direito sobe
        F.ribbon(bez((-.0115, -.0738), (-.004, -.0748), (.005, -.0742), (.0125, -.0702), 24), .0011, .0007, prof=taper(.25, .2))
        F.ribbon(bez((-.004, -.0812), (-.001, -.082), (.002, -.082), (.005, -.0812), 10), .0007, .0004, col='#c08a7a', prof=taper())
        return
    if kind == 'fang':  # sorriso de canto, boca entreaberta com um caninho à mostra
        top = bez((-.0135, -.0712), (-.005, -.0742), (.006, -.0738), (.0145, -.0688), 24)
        bot = bez((.0145, -.0688), (.008, -.0792), (-.006, -.0796), (-.0135, -.0712), 24)
        shape = top + bot[1:]

        def inside(g):
            g.poly(shape, hexc('#4a1418'))
            g.ellipse((.001, -.0792), .0075, .0035, '#b9505c')
            g.poly(top + [(p[0], p[1] - .0022) for p in top][::-1], hexc('#fbf8f2'))
            g.poly([(.006 * mw, -.0738), (.0088 * mw, -.0731), (.0076 * mw, -.0772)], hexc('#fbf8f2'))
        clip_draw(F, shape, inside)
        F.ribbon(top, .0012, .0012, prof=taper(.15, .1))
        F.ribbon(bot, .0006, .0006, prof=taper(.3, .3))
        return
    if kind == 'grin':  # sorrisão de caçador: dentes à mostra, cantos bem erguidos
        top = bez((-.0165, -.069), (-.007, -.0738), (.007, -.0738), (.0165, -.069), 24)
        bot = bez((.0165, -.069), (.01, -.0835), (-.01, -.0835), (-.0165, -.069), 24)
        shape = top + bot[1:]

        def inside(g):
            g.poly(shape, hexc('#fbf8f2'))
            g.poly(bez((.012, -.0745), (.006, -.0815), (-.006, -.0815), (-.012, -.0745), 16), hexc('#7a2a2c'))
            g.ribbon(bez((-.016, -.0752), (-.006, -.0776), (.006, -.0776), (.016, -.0752), 16), .0006, .0006, col='#8a8890')
        clip_draw(F, shape, inside)
        F.ribbon(top, .0013, .0013, prof=taper(.15, .15))
        F.ribbon(bot, .0007, .0007, prof=taper(.3, .3))
        for s_ in (1, -1):
            F.ribbon([(s_ * z * mw, y) for z, y in _gb((.0158, -.0675), (.0175, -.0682), (.0186, -.0702), (.019, -.0722), 6)], .001, .0003)
        return
    if kind == 'smile':  # sorriso contido: cantos sobem um pouco
        F.ribbon(bez((-.0125, -.0715), (-.005, -.0752), (.005, -.0752), (.0125, -.0715), 24), .0011, .0007, prof=taper(.25, .25))
        F.ribbon(bez((-.004, -.0808), (-.001, -.0816), (.002, -.0816), (.005, -.0808), 10), .0007, .0004, col='#cf8f86', prof=taper())
        return
    if kind == 'ha':  # expiração curta e firme: boca pequena aberta, sem grito
        top = bez((-.011, -.0705), (-.004, -.0695), (.004, -.0695), (.011, -.0705), 20)
        bot = bez((.011, -.0705), (.008, -.0835), (-.008, -.0835), (-.011, -.0705), 24)
        shape = top + bot[1:]

        def inside(g):
            g.poly(shape, hexc('#4a1418'))
            g.ellipse((0, -.0815), .007, .004, '#b9505c')
            g.poly(top + [(p[0], p[1] - .0028) for p in top][::-1], hexc('#fbf8f2'))
        clip_draw(F, shape, inside)
        F.ribbon(shape + [top[0], top[1]], .0011, .0011, col=ink)
        return
    if kind == 'line':
        pts = bez((-.0125, -.0725), (-.004, -.0735), (.005, -.0735), (.0125, -.0745), 20)
        F.ribbon(pts, .0011, .0007, prof=taper(.2, .3))
        F.ribbon(bez((-.004, -.081), (-.001, -.0818), (.002, -.0818), (.005, -.081), 10), .0007, .0004, col='#c9927f', prof=taper())
    elif kind == 'shout':
        top = bez((-.0165, -.0685), (-.006, -.0665), (.006, -.0665), (.0165, -.0685), 24)
        bot = bez((.0165, -.0685), (.013, -.094), (-.013, -.094), (-.0165, -.0685), 30)
        shape = top + bot[1:]

        def inside(g):
            g.poly(shape, hexc('#4a1418'))
            g.ellipse((0, -.0905), .011, .0065, '#b9505c')
            g.poly(top + [(p[0], p[1] - .0042) for p in top][::-1], hexc('#fbf8f2'))
        clip_draw(F, shape, inside)
        F.ribbon(shape + [top[0], top[1]], .0013, .0013, col=ink)
    elif kind == 'grit':
        top = bez((-.015, -.07), (-.005, -.0685), (.005, -.0685), (.015, -.07), 20)
        bot = bez((.015, -.07), (.01, -.08), (-.01, -.08), (-.015, -.07), 20)
        shape = top + bot[1:]

        def inside(g):
            g.poly(shape, hexc('#fbf8f2'))
            g.ribbon([(-.016, -.0748), (0, -.0752), (.016, -.0748)], .0006, .0006, col='#6a6870')
            for z in (-.009, -.003, .003, .009):
                g.ribbon([(z, -.066), (z, -.083)], .00045, .00045, col='#8a8890')
        clip_draw(F, shape, inside)
        F.ribbon(shape + [top[0], top[1]], .0012, .0012, col=ink)


def nose(F, P):
    if P.get('nose') == 'small':  # nariz feminino de anime: só um traço curto e a sombra da ponta
        F.ribbon(bez((-.003, -.036), (-.0038, -.04), (-.003, -.0435), (-.0005, -.045), 10), .0004, .0009, col='#c08878', prof=taper(.3, .2))
        F.poly(bez((-.002, -.0452), (0, -.0468), (.003, -.0468), (.005, -.0454), 10), hexc('#e2ab9c'))
        return
    # traço do lado da sombra + sombrinha embaixo da ponta
    F.ribbon(bez((-.0035, -.026), (-.005, -.034), (-.0045, -.04), (-.001, -.0445), 14), .0005, .0011, col='#b97e6e', prof=taper(.3, .2))
    F.poly(bez((-.004, -.0445), (-.001, -.047), (.004, -.047), (.007, -.0448), 12) + [(.002, -.0442)], hexc('#d9a291'))


def stache(F, P):
    """bigode fino de pontas viradas (cor do cabelo)"""
    col = P.get('stache_col', '#2a1d17')
    for s in (1, -1):
        pts = [(s * z, y) for z, y in bez((.001, -.0582), (.009, -.0565), (.018, -.0655), (.0245, -.0618), 24)]
        F.ribbon(pts, .0056, .0011, col=col, prof=lambda t: .5 + .5 * math.sin(math.pi * min(1, t * 1.5)))
        tip = [(s * z, y) for z, y in bez((.0235, -.0625), (.0272, -.06), (.0285, -.0565), (.027, -.0535), 8)]
        F.ribbon(tip, .0018, .0004, col=col)


def scars(F, P):
    """Marcas de Caça: três riscos de garra na bochecha esquerda e um corte no nariz"""
    for (z0, y0), (z1, y1) in P.get('scars', []):
        pts = bez((z0, y0), (z0 + (z1 - z0) * .3, y0 + (y1 - y0) * .35 + .002), (z0 + (z1 - z0) * .7, y0 + (y1 - y0) * .7 + .001), (z1, y1), 20)
        F.ribbon(pts, .0024, .0024, col='#d8907f', prof=taper(.3, .3))
        F.ribbon(pts, .0007, .0007, col='#8c4c44', prof=taper(.35, .35))


def bang_shadow(F, P):
    """sombra dura da franja na testa (pontas para baixo)"""
    pts = [(.1, .09), (.1, .045)]
    tips = P['bang_tips']  # (z, y_ponta)
    if not tips:  # chapéu: sem sombra de franja
        return
    z = .1
    for zt, yt in tips:
        pts.append(((z + zt) / 2, yt + .018))
        pts.append((zt, yt))
        z = zt
    pts += [(-.1, .045), (-.1, .09)]
    F.poly(pts, hexc(P['skin_sh']))


STYLE = {
    'shiokaze': dict(zc=.043, yc=-.017, iris=.0112, scale=1.16, iris_dk='#132a4a', iris_c='#2b5f93', iris_lt='#6ea4cf',
                     skin='#f6d6c0', skin_sh='#e0ab98',
                     bang_tips=[(.074, .04), (.046, .05), (.016, .038), (-.014, .049), (-.046, .037), (-.076, .048)]),
    # Salle Elisíos: olhos maiores e mais redondos, cílios, sobrancelha fina, íris granada (a cor da escola)
    'salle': dict(zc=.042, yc=-.016, iris=.0128, scale=1.2, tall=1.16, lashes=True, nose='small', mw=.78,
                  brow_w=(.0042, .0011), brow_y=.002, iris_dk='#3a0c18', iris_c='#992a3d', iris_lt='#e48a93',
                  skin='#f8ddcc', skin_sh='#e8b6a6',
                  bang_tips=[(.082, .028), (.058, .046), (.03, .058), (.004, .062), (-.024, .052), (-.05, .04), (-.078, .022)],
                  expr={'calm': dict(open=1.0, mouth='smile'),
                        'focus': dict(open=.86, iris=.95, brow_in=.005, brow_out=-.001, mouth='line'),
                        'shout': dict(open=.95, iris=.88, pupil=.85, brow_in=.007, mouth='ha'),
                        'grit': dict(open=.78, iris=.88, brow_in=.008, mouth='grit'),
                        'blink': dict(open=.06, mouth='smile')}),
    # Círculo da Destreza: olhar calmo de pálpebra pesada, íris âmbar (o ouro da escola), bigode fino
    'destreza': dict(zc=.041, yc=-.017, iris=.0104, scale=1.08, tall=.86, mw=.9, stache=True,
                     brow_w=(.0072, .0022), iris_dk='#4a2e08', iris_c='#b0841f', iris_lt='#f0d27e',
                     skin='#f1cfb4', skin_sh='#d9a48c', bang_tips=[],
                     expr={'calm': dict(open=.86, iris=.95, mouth='smirk'),
                           'focus': dict(open=.72, iris=.92, brow_in=.006, brow_out=-.001, mouth='line'),
                           'shout': dict(open=.95, iris=.86, pupil=.85, brow_in=.006, mouth='ha'),
                           'grit': dict(open=.74, iris=.88, brow_in=.008, mouth='grit'),
                           'blink': dict(open=.06, mouth='smirk')}),
    # Ordem do Montante: caçador grandalhão, olhos estreitos e sobrancelha pesada, íris verde (a cor da ordem),
    # pele queimada de sol e Marcas de Caça (cicatrizes de garra)
    'montante': dict(zc=.043, yc=-.018, iris=.0098, scale=1.04, tall=.8, mw=1.08,
                     brow_w=(.0092, .003), brow_y=-.001, iris_dk='#1d3214', iris_c='#4f7a3a', iris_lt='#a8cf86',
                     skin='#eabf9e', skin_sh='#cb9172', bang_tips=[],
                     scars=[((-.03, -.026), (-.062, -.058)), ((-.022, -.034), (-.054, -.068)), ((-.016, -.045), (-.044, -.076)),
                            ((.004, -.03), (.016, -.024))],
                     expr={'calm': dict(open=.9, iris=.95, brow_in=.002, mouth='grin'),
                           'focus': dict(open=.72, iris=.9, brow_in=.008, brow_out=-.002, mouth='line'),
                           'shout': dict(open=.98, iris=.8, pupil=.75, brow_in=.01, brow_out=.002, mouth='shout'),
                           'grit': dict(open=.7, iris=.85, brow_in=.01, mouth='grit'),
                           'blink': dict(open=.06, mouth='grin')}),
    # Kazekiri: olhos grandes e puxados para cima, íris violeta (a cor da escola), sorriso de canto com caninho
    'kazekiri': dict(zc=.043, yc=-.017, iris=.0122, scale=1.15, tall=1.02, tilt=.0042, mw=.9,
                     brow_w=(.0058, .0014), brow_y=.001, iris_dk='#26133f', iris_c='#6a4aa8', iris_lt='#c9b0f2',
                     skin='#f7d9c5', skin_sh='#e2aa98',
                     bang_tips=[(.078, .036), (.05, .03), (.026, .046), (.002, .024), (-.024, .044), (-.05, .028), (-.078, .04)],
                     expr={'calm': dict(open=.95, iris=.96, brow_out=.002, mouth='fang'),
                           'focus': dict(open=.8, iris=.9, brow_in=.007, brow_out=.001, look=.002, mouth='line'),
                           'shout': dict(open=1.0, iris=.84, pupil=.8, brow_in=.008, brow_out=.003, mouth='shout'),
                           'grit': dict(open=.76, iris=.88, brow_in=.009, mouth='grit'),
                           'blink': dict(open=.06, mouth='fang')}),
}
EXPR = {
    'calm': dict(open=1.0, mouth='line'),
    'focus': dict(open=.82, iris=.92, brow_in=.007, brow_out=-.002, mouth='line'),
    'shout': dict(open=.92, iris=.84, pupil=.8, brow_in=.009, brow_out=.001, mouth='shout'),
    'grit': dict(open=.8, iris=.85, brow_in=.008, mouth='grit'),
    'blink': dict(open=.06, mouth='line'),
}


def paint(style, expr, path, S=2048):
    P = STYLE[style]
    ex = P.get('expr', EXPR)[expr]
    F = Face(S, P['skin'])
    bang_shadow(F, P)
    for s in (1, -1):
        eye(F, s, P, ex)
    nose(F, P)
    mouth(F, ex, P)
    if P.get('stache'):
        stache(F, P)
    scars(F, P)
    F.save(path, S)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    S = int(sys.argv[2]) if len(sys.argv) > 2 else 2048
    os.makedirs(out, exist_ok=True)
    for st in STYLE:
        for e in EXPR:
            paint(st, e, os.path.join(out, f'face_{st}_{e}.png'), S)
    print('ok')
