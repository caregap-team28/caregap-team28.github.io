"""產生原創 SVG 素材（手繪賽璐珞動畫風）。執行：python3 tools/make_art.py"""
import os
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'art')
os.makedirs(OUT, exist_ok=True)

INK, CREAM, BRICK, GREEN, MUSTARD, INDIGO, SKIN, WOOD, PINK, WHITE = (
    '#3b2a22', '#fbf5e9', '#b4523b', '#2f6f62', '#e9b44c', '#2e4a6b', '#f3c9a5', '#a8714a', '#e78f8e', '#fffdf8')

def R(x, y, w, h, fill, rx=4, sw=3, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" {extra}/>'
def C(x, y, r, fill, sw=3):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="{sw}"/>'
def P(d, fill='none', sw=3, color=INK):
    return f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def T(x, y, s, size=16, fill=INK):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="700" text-anchor="middle" fill="{fill}" font-family="\'Songti TC\',\'Noto Serif TC\',serif">{s}</text>'

# ── 人物：原點在腳底中央。賽璐珞畫法：細深線、平塗、一層硬邊陰影 ──
LINE = '#24140f'
ROLES = {
    'agong':   dict(top='#efe6d2', low='#5d6470', hair='#e4e0da', style='bald', glasses=True, elder=True, name='阿公'),
    'ama':     dict(top='#7d4a78', low='#3f3a52', hair='#c9c3bd', style='bun', flower=True, elder=True, name='阿嬤'),
    'daughter':dict(top='#e39a2d', low='#34507a', hair='#2b1b1a', style='pony', name='女兒'),
    'son':     dict(top='#2f7a6c', low='#4a4660', hair='#1f1716', style='short', name='兒子'),
    'carer':   dict(top='#5f9fb8', low='#35586b', hair='#1d1413', style='bob', name='看護'),
    'nurse':   dict(top='#f7f3ea', low='#2f7a6c', hair='#3a231d', style='bun', badge=True, name='個管師'),
}
def F(d, fill, sw=2.2, op=1):  # 填色路徑
    stroke = f'stroke="{LINE}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"' if sw else ''
    return f'<path d="{d}" fill="{fill}" opacity="{op}" {stroke}/>'
def L(d, w=2.2, color=LINE):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def SH(d): return F(d, '#3a1a4a', 0, .22)  # 硬邊陰影
def limb(d, color, w):
    return L(d, w+4) + L(d, w, color)
POSES = {
    'cheer': (((-52, -112), (-46, -150), 'open'), ((52, -112), (46, -150), 'open')),
    'wave':  (((-42, -86), (-30, -62), 'fist'), ((56, -104), (44, -156), 'open')),
    'thumb': (((-40, -84), (-28, -64), 'fist'), ((52, -82), (42, -116), 'thumb')),
    'point': (((-48, -84), (-22, -66), 'fist'), ((46, -108), (44, -158), 'point')),
    'hips':  (((-54, -88), (-27, -66), 'fist'), ((54, -88), (27, -66), 'fist')),
    'panic': (((-58, -100), (-30, -146), 'open'), ((58, -100), (30, -146), 'open')),
    'fret':  (((-46, -84), (-7, -106), 'fist'), ((46, -84), (7, -104), 'fist')),
    'scratch': (((-44, -86), (-32, -64), 'fist'), ((60, -130), (27, -177), 'open')),
    'slump': (((-30, -82), (-30, -46), 'fist'), ((30, -82), (30, -46), 'fist')),
}
HAPPY = {'agong': 'thumb', 'ama': 'hips', 'daughter': 'cheer', 'son': 'wave', 'carer': 'wave', 'nurse': 'point'}
UPSET = {'agong': 'fret', 'ama': 'fret', 'daughter': 'panic', 'son': 'scratch', 'carer': 'fret', 'nurse': 'point'}
def hand(x, y, kind, skin):
    g = f'<circle cx="{x}" cy="{y}" r="7.5" fill="{skin}" stroke="{LINE}" stroke-width="2.2"/>'
    if kind == 'open':
        for dx, dy in ((-8, -8), (-2, -12), (5, -11), (10, -5)): g = limb(f'M{x} {y} l{dx} {dy}', skin, 3) + g
    elif kind == 'thumb': g = limb(f'M{x} {y} v-14', skin, 5) + g
    elif kind == 'point': g = limb(f'M{x} {y} l3 -17', skin, 4) + g
    return g
def person(role, x, y, s=1.0, mood='ok', sit=False, pose=None):
    o = ROLES[role]; skin = '#e9b071' if o.get('elder') else '#f4c18c'
    g = [f'<g transform="translate({x} {y}) scale({s})">', '<ellipse cx="2" cy="-2" rx="40" ry="6" fill="#1b0f1f" opacity=".25"/>']
    # 腿與藍白拖
    if sit:
        g += [limb('M-14 -44 L-20 -36 L-18 -10', o['low'], 13), limb('M14 -44 L22 -36 L20 -10', o['low'], 13)]; feet = (-31, 7)
    else:
        g += [limb('M-11 -56 L-15 -10', o['low'], 13), limb('M11 -56 L15 -10', o['low'], 13)]; feet = (-28, 5)
    for fx in feet:
        g.append(F(f'M{fx} -4 q0 -8 11 -8 q13 0 13 8 q0 4 -12 4 q-12 0 -12 -4z', '#f4efe4')); g.append(L(f'M{fx+5} -10 L{fx+11} -4 L{fx+18} -10', 2.6, '#2a64ab'))
    # 身體
    body = 'M-22 -118 Q-31 -112 -30 -84 L-28 -46 Q0 -38 28 -46 L30 -84 Q31 -112 22 -118 Q0 -126 -22 -118Z'
    g += [F(body, o['top']), SH('M10 -121 Q31 -112 30 -84 L28 -46 Q20 -44 12 -43 Q20 -82 10 -121Z'), L(body.replace('Z', ''), 2.2)]
    g.append(L('M-8 -121 Q0 -111 8 -121'))
    # 手臂（畫在衣服花紋之後、臉之後才蓋得到臉頰，先存起來）
    pose = pose or {'ok': HAPPY[role], 'worry': UPSET[role], 'tired': 'slump'}[mood]
    arms = ''
    for sx, (c, h_, kind) in zip((-22, 22), POSES[pose]):
        one = limb(f'M{sx} -108 Q{c[0]} {c[1]} {h_[0]} {h_[1]}', o['top'], 10) + hand(h_[0], h_[1], kind, skin)
        if mood == 'ok' and h_[1] < -100:
            one = f'<g class="wave {"l" if sx < 0 else "r"}" style="transform-origin:{sx}px -108px">{one}</g>'
        arms += one
    if o.get('flower'):
        for fx, fy in ((-14, -100), (10, -86), (-10, -66), (14, -58), (16, -106)):
            g.append(''.join(f'<circle cx="{fx+dx}" cy="{fy+dy}" r="2.8" fill="#f08a9b"/>' for dx, dy in ((0, -3.5), (3.5, 0), (0, 3.5), (-3.5, 0))) + f'<circle cx="{fx}" cy="{fy}" r="1.8" fill="#f6c544"/>')
    if o.get('badge'):
        g += [F('M6 -96 h16 v12 h-16z', '#f6c544', 1.8), L('M-9 -121 L0 -100 L9 -121', 1.8)]
    g.append(F('M-7 -128 h14 v11 q-7 5 -14 0z', skin))
    # 頭（長輩略向前傾）
    tilt = {'ok': -7 if role in ('daughter', 'carer', 'agong') else 6, 'worry': 5, 'tired': 13}[mood]
    g.append(f'<g transform="translate({3 if o.get("elder") else 0} {5 if o.get("elder") else 0}) rotate({tilt} 0 -124)">')
    h = o['hair']
    if o['style'] == 'bun': g.append(F('M-13 -178 q-3 -17 14 -16 q17 1 13 17z', h))
    if o['style'] == 'pony': g.append(F('M20 -170 q30 2 22 36 q-1 10 -11 15 q6 -22 -15 -34z', h))
    if o['style'] == 'bob': g.append(F('M-30 -126 q-10 -58 30 -58 q40 0 30 58 q-12 6 -17 -4 l-26 0 q-5 10 -17 4z', h))
    g += [F('M-24 -158 q-11 -3 -10 7 q1 10 11 7z', skin), F('M24 -158 q11 -3 10 7 q-1 10 -11 7z', skin)]
    head = 'M-25 -157 Q-27 -181 0 -181 Q27 -181 25 -157 Q25 -134 13 -126 Q0 -117 -13 -126 Q-25 -134 -25 -157Z'
    g += [F(head, skin), SH('M11 -178 Q27 -172 25 -156 Q25 -134 13 -126 Q8 -122 2 -121 Q19 -138 17 -158 Q17 -172 11 -178Z'), L(head)]
    if o['style'] == 'bald':
        g += [F('M-24 -165 q-13 0 -9 10 q-3 7 6 9 q-2 -11 3 -19z', h, 1.8), F('M24 -165 q13 0 9 10 q3 7 -6 9 q2 -11 -3 -19z', h, 1.8), L('M-5 -181 q3 -8 9 -5', 1.6), L('M-10 -172 q10 -3 20 0', 1.2, '#9a5d34')]
    elif o['style'] == 'short':
        g.append(F('M-26 -156 Q-31 -188 0 -185 Q31 -188 26 -156 L21 -167 L12 -168 L9 -175 Q-6 -164 -21 -168Z', h))
    else:
        g.append(F('M-26 -151 Q-30 -186 0 -184 Q30 -186 26 -151 Q23 -168 9 -174 Q-2 -160 -22 -163Z', h))
    # 表情：誇張版
    laugh = mood == 'ok' and role in ('agong', 'daughter', 'carer')  # 笑到瞇眼
    if not laugh: g.append(f'<g class="blink" style="transform-origin:0px -151px;animation-delay:-{abs(int(x*7 + y*3)) % 40 / 10}s">')
    for ex in (-11, 11):
        if laugh:
            g.append(L(f'M{ex-8} -149 q8 -12 16 0', 3.4)); continue
        rx, ry, pr = {'ok': (8.5, 9.5, 3.4), 'worry': (10.5, 12, 1.8), 'tired': (9, 8, 2.4)}[mood]
        g.append(f'<ellipse cx="{ex}" cy="-151" rx="{rx}" ry="{ry}" fill="#fff" stroke="{LINE}" stroke-width="2"/>')
        g.append(f'<circle cx="{ex + (1.5 if ex < 0 else -1.5)}" cy="{-147 if mood == "tired" else -151}" r="{pr}" fill="{LINE}"/>')
        if mood == 'ok': g.append(f'<circle cx="{ex + (3 if ex < 0 else 0)}" cy="-153" r="1.3" fill="#fff"/>')
        if mood == 'tired':
            g += [F(f'M{ex-9.5} -150 q0 -10 9.5 -10 q9.5 0 9.5 10z', skin, 2), L(f'M{ex-8} -139 q8 6 16 0', 2, '#6b3a6a'), L(f'M{ex-6} -135 q6 4 12 0', 1.4, '#6b3a6a')]
    if not laugh: g.append('</g>')
    if mood == 'worry': g += [L('M-23 -163 Q-12 -167 -4 -176', 3.4), L('M23 -163 Q12 -167 4 -176', 3.4)]
    elif mood == 'tired': g += [L('M-22 -163 q9 -3 17 2', 2.8), L('M22 -163 q-9 -3 -17 2', 2.8)]
    else: g += [L('M-20 -167 q8 -9 16 -2', 2.8), L('M20 -167 q-8 -9 -16 -2', 2.8)]
    g.append(L('M1 -147 q-2 7 -6 8 q3 3 7 1', 1.7))
    if mood == 'worry':
        g.append(F('M-11 -129 q4 -11 11 -9 q8 -2 11 9 q-5 7 -11 3 q-6 4 -11 -3z', '#7a1f2a', 2))
        g.append(F('M-7 -134 h14 l-2 3 h-10z', '#fff', 0))
    elif mood == 'tired':
        g.append(F('M-5 -129 q5 -9 11 0 q-2 8 -6 8 q-4 0 -5 -8z', '#7a1f2a', 2))
    else:
        g += [F('M-14 -137 q14 5 28 0 q-2 18 -14 18 q-12 0 -14 -18z', '#8e2430', 2.2), F('M-10 -135 q10 3 20 0 l-2 4 q-8 2 -16 0z', '#fff', 0), F('M-6 -122 q6 -8 12 0 q-6 5 -12 0z', '#f0707a', 0)]
        g += [f'<ellipse cx="{bx}" cy="-139" rx="6" ry="3.5" fill="#f0605a" opacity=".5"/>' for bx in (-19, 19)]
    if o.get('elder'): g += [L('M-21 -138 q4 5 3 10', 1.2, '#9a5d34'), L('M21 -138 q-4 5 -3 10', 1.2, '#9a5d34')]
    if o.get('glasses'):
        g.append(f'<g fill="none" stroke="{LINE}" stroke-width="1.6"><circle cx="-11" cy="-152" r="11"/><circle cx="11" cy="-152" r="11"/><path d="M-1 -154 q1 -3 2 0 M-22 -153 l-4 -2 M22 -153 l4 -2"/></g>')
    g.append('</g>')
    g.append(arms)
    if mood == 'worry':  # 汗滴與驚嚇線
        g += [F('M36 -176 q9 14 0 18 q-9 -4 0 -18z', '#a9dcf2', 2), F('M47 -158 q6 9 0 12 q-6 -3 0 -12z', '#a9dcf2', 1.8), L('M-40 -180 l-9 -7 M-43 -167 h-11 M-33 -190 l-5 -9', 2.6)]
    elif mood == 'tired':  # 嘆氣
        g += [F('M26 -124 q8 -10 16 -3 q12 -2 10 9 q-2 9 -13 6 q-11 4 -13 -12z', '#eee7f5', 1.8), L('M-34 -184 q8 -6 4 -12 q-4 -6 4 -10', 2.4, '#8d7bb5')]
    elif pose in ('cheer', 'thumb', 'wave'):
        g += [F('M-44 -182 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z', '#ffd54a', 1.6)]
    return ''.join(g) + '</g>'

# ── 物件 ──
def grille(x, y, w=150, h=110, night=False):  # 鐵窗花
    sky = '#243a5c' if night else '#bfe0ea'
    s = [R(x, y, w, h, sky, 3, 4)]
    if night: s.append(f'<circle cx="{x+w-30}" cy="{y+28}" r="14" fill="{MUSTARD}"/><circle cx="{x+w-23}" cy="{y+23}" r="12" fill="{sky}"/>')
    else: s.append(P(f'M{x+8} {y+h-8} v-30 h34 v-18 h30 v30 h40 v-40 h30 v58', '#d9b99b', 2))
    for i in range(1, 4): s.append(P(f'M{x+w*i/4} {y} v{h}', sw=3, color=GREEN))
    for i in range(4):
        cx = x + w*i/4 + w/8
        s.append(P(f'M{cx} {y+h/2-18} q14 18 0 36 q-14 -18 0 -36 M{cx-w/8} {y+h/2} h{w/4}', sw=2.5, color=GREEN))
    s.append(R(x-6, y+h, w+12, 10, WOOD, 3))
    return ''.join(s)
def terrazzo(y, h, base='#d9d2c3'):  # 磨石子地
    s = [R(-4, y, 608, h+4, base, 0)]
    cols = ['#8f8778', BRICK, GREEN, WHITE]
    for i in range(110):
        s.append(f'<circle cx="{(i*97+13) % 600}" cy="{y+8+(i*53) % max(h-12, 1)}" r="{1.6+(i%3)}" fill="{cols[i%4]}" opacity=".6"/>')
    return ''.join(s)
def tiles(x, y, cols, rows, s=30):  # 花磚
    out = []
    for i in range(cols):
        for j in range(rows):
            a, b = x+i*s, y+j*s
            out.append(R(a, b, s, s, WHITE if (i+j) % 2 else '#eaf1ee', 0, 1))
            out.append(P(f'M{a+s/2} {b+4} Q{a+s-4} {b+s/2} {a+s/2} {b+s-4} Q{a+4} {b+s/2} {a+s/2} {b+4}Z', GREEN if (i+j) % 2 else BRICK, 1))
    return ''.join(out)
def rice_cooker(x, y):  # 電鍋
    return R(x, y, 46, 36, '#5f9a86', 10) + P(f'M{x-3} {y+6} q26 -16 52 0', '#d7dde0') + C(x+23, y-7, 5, INK, 0) + R(x+17, y+18, 12, 9, WHITE, 2, 2)
def calendar(x, y):  # 撕曆
    return R(x, y, 50, 66, WHITE) + R(x, y, 50, 18, BRICK) + T(x+25, y+14, '一月', 12, WHITE) + T(x+25, y+52, '2', 30, BRICK)
def walker(x, y):
    return P(f'M{x} {y} L{x+8} {y-64} h34 L{x+50} {y} M{x+6} {y-36} h40 M{x+12} {y-64} v-6 h26 v6', sw=5, color='#7d8790')
def chair(x, y):  # 藤椅
    s = P(f'M{x-48} {y-46} Q{x-50} {y-150} {x} {y-150} Q{x+50} {y-150} {x+48} {y-46}', '#d9a866', 4)
    for i in range(-30, 31, 15): s += P(f'M{x+i} {y-140} v90', sw=1.5, color=WOOD)
    return s + R(x-56, y-48, 112, 16, WOOD, 7) + P(f'M{x-46} {y-32} l-6 32 M{x+46} {y-32} l6 32', sw=6, color=WOOD)
def bed(x, y):
    return R(x, y-110, 16, 110, WOOD) + R(x+12, y-56, 190, 30, WHITE, 8) + R(x+22, y-76, 54, 26, '#e7ecf4', 12) + R(x+76, y-64, 126, 32, '#f2c6bd', 8) + ''.join(C(x+96+i*30, y-48, 5, PINK, 0) for i in range(4)) + P(f'M{x+20} {y-26} v26 M{x+192} {y-26} v26', sw=7, color=WOOD)
def wall(color, wood=True):  # 手繪背景：底色、筆刷斑駁、下半部木板腰牆
    s = R(-4, -4, 608, 308, color, 0, 0)
    for i in range(46):
        s += f'<ellipse cx="{(i*137+29) % 600}" cy="{(i*71+11) % 230}" rx="{30+(i*13) % 50}" ry="{10+(i*7) % 22}" fill="{"#fff" if i % 2 else "#5a2d1a"}" opacity=".07"/>'
    if not wood: return s
    s += R(-4, 168, 608, 66, '#9a5b34', 0, 0) + R(-4, 164, 608, 9, '#6e3b22', 0, 0)
    for x in range(20, 600, 46):
        s += P(f'M{x} 174 v58', sw=2, color='#6e3b22') + P(f'M{x+14} {182+(x % 30)} q6 10 0 22', sw=1.2, color='#c07f50')
    return s

def scene(name):
    if name == 'living':
        return (wall('#d9a35e') + grille(36, 44) + calendar(222, 40) + R(420, 118, 150, 100, WOOD) + R(432, 132, 126, 34, '#8c5a38') + rice_cooker(448, 82) + R(508, 92, 40, 26, BRICK, 6) + T(528, 111, '茶', 16, WHITE)
                + terrazzo(224, 76) + chair(190, 272) + person('agong', 190, 276, .92, sit=True) + walker(240, 274) + person('ama', 340, 282, .92) + person('daughter', 430, 288, .98))
    if name == 'hosp':
        return (wall('#9fbfae') + grille(40, 34, 130, 96) + R(438, 34, 58, 58, WHITE) + R(460, 42, 14, 42, BRICK, 2, 0) + R(446, 56, 42, 14, BRICK, 2, 0) + P('M548 46 v190 M532 236 h32 M548 50 q24 0 22 30', sw=4) + R(558, 78, 24, 34, '#cfe6f2', 6)
                + terrazzo(232, 68, '#d6dcd6') + bed(110, 262) + person('agong', 188, 238, .72) + R(188, 188, 126, 50, '#f2c6bd', 8) + person('nurse', 380, 284, .96) + person('daughter', 492, 286, .96, 'worry'))
    if name == 'bath':
        return (wall('#e9f2ef', False) + tiles(0, 0, 20, 5) + R(0, 150, 600, 8, GREEN, 0, 0) + terrazzo(220, 80, '#c9d6d2') + P('M70 70 h80 M70 70 v60', sw=9, color=MUSTARD) + R(426, 158, 96, 64, WHITE, 20) + R(448, 222, 52, 40, WHITE, 10) + R(474, 108, 50, 54, WHITE, 8)
                + ''.join(f'<ellipse cx="{150+i*46}" cy="{268+(i%2)*10}" rx="{16-i*2}" ry="6" fill="#9fd0e6" stroke="{INK}" stroke-width="2"/>' for i in range(4)) + person('ama', 250, 276, .95, 'worry') + walker(292, 272) + T(140, 250, '小心地滑', 20, BRICK))
    if name == 'day':  # 老公寓門口與騎樓
        return (wall('#8fc3d6', False) + R(30, 20, 250, 220, '#c9785c') + ''.join(P(f'M30 {y} h250', sw=1.5, color='#8f4a36') for y in range(40, 236, 18)) + grille(52, 44, 90, 70) + grille(170, 44, 90, 70)
                + R(112, 144, 90, 96, GREEN) + P('M157 144 v96', sw=3) + C(148, 196, 4, MUSTARD) + C(166, 196, 4, MUSTARD) + R(90, 124, 134, 20, MUSTARD) + T(157, 139, '平安', 14, BRICK)
                + R(-4, 240, 608, 64, '#b9b2a6', 0) + R(316, 190, 44, 50, BRICK, 4) + ''.join(C(338+dx, 180+dy, 13, GREEN, 2) for dx, dy in ((0, -10), (-14, 2), (14, 2))) + C(540, 60, 30, MUSTARD, 0) + person('carer', 400, 284, .95) + person('agong', 478, 284, .95) + walker(508, 282))
    if name == 'night':
        return (wall('#2c2550') + grille(40, 36, 140, 100, True) + R(486, 130, 10, 100, WOOD) + P('M458 132 h66 l-14 -38 h-38 z', MUSTARD) + '<circle cx="491" cy="130" r="66" fill="#e9b44c" opacity=".22"/>'
                + terrazzo(230, 70, '#6d6a72') + bed(150, 264) + person('agong', 220, 240, .68, 'worry') + R(224, 198, 128, 46, '#f2c6bd', 8) + '<path d="M466 132 L300 300 L600 300 L520 132Z" fill="#ffc85a" opacity=".2"/>' + person('daughter', 422, 288, .98, 'tired') + T(318, 70, 'ZZZ…？', 24, CREAM))
    if name == 'stairs':
        s = wall('#c2a27e', False) + R(470, 20, 110, 100, '#bfe0ea') + grille(474, 24, 100, 80)
        for i in range(6): s += R(190+i*55, 250-i*36, 66, 40+i*36+20, '#c9bfae', 0)
        return s + P('M200 210 L520 4', sw=8, color=GREEN) + terrazzo(262, 38) + T(70, 60, '4F', 30, BRICK) + person('ama', 92, 286, .95, 'worry') + person('son', 168, 288, .95, 'worry')
    if name == 'bills':
        return (wall('#c98a67') + grille(40, 32, 130, 90) + calendar(470, 30) + terrazzo(232, 68) + R(118, 200, 360, 22, WOOD, 8) + P('M140 222 v60 M456 222 v60', sw=10, color=WOOD)
                + person('daughter', 300, 226, .95, 'worry') + R(118, 200, 360, 22, WOOD, 8) + ''.join(R(150+i*9, 176-i*8, 56, 24, WHITE, 2, 2) for i in range(4)) + R(372, 166, 48, 34, MUSTARD, 6) + T(396, 190, '帳', 20) + C(446, 190, 10, MUSTARD) + C(438, 198, 10, MUSTARD) + person('son', 522, 286, .95, 'worry') + person('ama', 76, 286, .9, 'worry'))
    if name == 'family':  # 圓桌家庭會議
        return (wall('#d9a35e') + R(248, 6, 104, 62, BRICK) + T(300, 34, '家和', 24, MUSTARD) + T(300, 60, '萬事興', 18, MUSTARD) + grille(40, 40, 120, 86) + calendar(470, 38)
                + terrazzo(230, 70) + person('ama', 160, 250, .88) + person('agong', 300, 232, .84) + person('son', 446, 250, .88) + f'<ellipse cx="300" cy="238" rx="190" ry="40" fill="{BRICK}" stroke="{INK}" stroke-width="4"/><ellipse cx="300" cy="230" rx="92" ry="18" fill="#d9a866" stroke="{INK}" stroke-width="2"/>'
                + rice_cooker(277, 196) + C(208, 234, 12, WHITE) + C(390, 234, 12, WHITE) + person('daughter', 70, 296, .9) + person('nurse', 530, 296, .9))
    raise ValueError(name)

# 動畫只寫進 *-anim.svg（故事頁專用）；使用者開啟「減少動態」時不播放
ANIM = ('<style>@media (prefers-reduced-motion:no-preference){'
        '.blink{animation:blink 4s infinite}.wave{animation:waveR 1.4s ease-in-out infinite}.wave.l{animation-name:waveL}'
        '@keyframes blink{0%,92%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(.08)}}'
        '@keyframes waveR{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(12deg)}}'
        '@keyframes waveL{0%,100%{transform:rotate(9deg)}50%{transform:rotate(-12deg)}}}</style>')
def save(name, w, h, body, label):
    body = body.replace(INK, '#5a3526')
    if name.startswith('scene-'):
        body += ('<defs><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .12  0 0 0 0 .1  0 0 0 .22 0"/></filter>'
                 '<radialGradient id="v" cx="50%" cy="45%" r="70%"><stop offset="55%" stop-color="#1c0b24" stop-opacity="0"/><stop offset="100%" stop-color="#1c0b24" stop-opacity=".45"/></radialGradient></defs>'
                 f'<rect width="{w}" height="{h}" filter="url(#g)"/><rect width="{w}" height="{h}" fill="url(#v)"/>')
    box = '0 -10 120 210' if name.startswith('char-') else f'0 0 {w} {h}'
    open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="{label}">{body}</svg>\n')

LABELS = {'living': '老公寓客廳裡的阿公、阿嬤和女兒', 'hosp': '病房裡的阿公、個管師和女兒', 'bath': '濕滑浴室裡扶著助行器的阿嬤', 'day': '老公寓門口的看護和阿公', 'night': '深夜照顧阿公的女兒', 'stairs': '沒有電梯的樓梯間', 'bills': '帳單堆在桌上，一家人發愁', 'family': '圓桌上的家庭會議'}
for k, label in LABELS.items():
    body = scene(k)
    save('scene-' + k, 600, 300, body, label)
    save('scene-' + k + '-anim', 600, 300, ANIM + body, label)
for role, o in ROLES.items():
    save('char-' + role, 120, 200, person(role, 60, 192), o['name'])

ICONS = {
    'decide': R(14, 8, 36, 50, WHITE) + R(24, 4, 16, 10, MUSTARD) + P('M20 24 l4 4 l7 -8 M20 40 l4 4 l7 -8 M36 25 h8 M36 41 h8', sw=3, color=GREEN),
    'home': R(6, 18, 52, 36, '#cfe6f2') + R(20, 10, 22, 10, MUSTARD) + C(32, 36, 12, WHITE) + C(32, 36, 5, GREEN),
    'blocks': R(8, 34, 22, 22, GREEN) + R(34, 34, 22, 22, MUSTARD) + R(21, 10, 22, 22, BRICK),
    'paths': P('M32 58 V36 M32 36 L12 14 M32 36 V10 M32 36 L52 14', sw=7, color=GREEN) + C(12, 12, 6, MUSTARD) + C(32, 9, 6, BRICK) + C(52, 12, 6, MUSTARD),
    'stress': R(6, 10, 52, 44, WHITE) + P('M12 22 L26 30 L36 26 L52 46', sw=5, color=BRICK) + P('M12 48 h40', sw=2),
    'share': C(20, 20, 10, SKIN) + C(44, 20, 10, SKIN) + R(8, 32, 24, 24, GREEN, 10) + R(32, 32, 24, 24, MUSTARD, 10) + C(32, 44, 9, '#f6d77a') + T(32, 49, '$', 14),
    'week': R(8, 12, 48, 44, WHITE) + R(8, 12, 48, 14, BRICK) + ''.join(R(14+i*14, 32+j*11, 9, 7, GREEN if (i+j) % 2 else MUSTARD, 1, 1.5) for i in range(3) for j in range(2)),
    'story': P('M32 16 Q20 8 8 14 v38 Q20 46 32 54 Q44 46 56 52 v-38 Q44 8 32 16 Z', WHITE) + P('M32 16 v38', sw=3) + P('M14 24 h10 M14 34 h10 M40 24 h10 M40 34 h10', sw=2.5, color=INDIGO),
    'resources': P('M26 38 L40 24 M24 30 l-8 8 a9 9 0 0 0 12 12 l8 -8 M40 34 l8 -8 a9 9 0 0 0 -12 -12 l-8 8', sw=6, color=GREEN),
    'review': C(28, 28, 18, '#cfe6f2', 4) + P('M41 41 L56 56', sw=8, color=WOOD) + P('M20 28 l6 6 l11 -12', sw=4, color=GREEN),
}
for k, body in ICONS.items():
    save('icon-' + k, 64, 64, body, '')
save('pattern-tile', 60, 60, tiles(0, 0, 2, 2), '')
print(len(os.listdir(OUT)), 'files')
