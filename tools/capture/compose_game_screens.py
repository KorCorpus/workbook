"""학습용 게임 제작 탭의 실습 화면(assets/screens/gm*.webp, ex-*.webp)을 두 앱의 실제 그림으로 합성한다.
실행: uv run --with pillow python tools/capture/compose_game_screens.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
A = Path.home() / 'Documents/앱'; W = A / '02_클로드코드 워크북'; O = W / '워크북/assets/screens'; S = W / 'tmp/game-src'
V = A / '03_AI 튜터(어학)/시안'; P = V / 'village/sprites'; M = V / 'village/market'; Y = A / '05_삼국유사'
F = lambda n, w='SemiBold': ImageFont.truetype(str(Path.home() / f'Library/Fonts/IBMPlexSansKR-{w}.otf'), n)
INK, BG, PANEL = '#23282E', '#EFF0F0', '#7F8F7E'

def page(): return Image.new('RGB', (1200, 760), BG)
def label(o, x, y, w, s, n=26): ImageDraw.Draw(o).text((x + w / 2, y), s, INK, F(n), 'mm')
def fit(m, w, h, near=True):                                        # 비율을 지켜 가운데를 자른다
    m = m.convert('RGB'); k = max(w / m.width, h / m.height); m = m.resize((round(m.width * k), round(m.height * k)), Image.NEAREST if near and k >= 1 else Image.LANCZOS)
    x, y = (m.width - w) // 2, (m.height - h) // 2; return m.crop((x, y, x + w, y + h))
def save(o, name): o.save(O / f'{name}.webp', quality=88, method=6)
def sprite(o, m, x, y, k):
    m = m.convert('RGBA'); m = m.resize((m.width * k, m.height * k), Image.NEAREST); o.paste(m, (round(x - m.width / 2), round(y - m.height / 2)), m)
def panel(o, x, y, w, h): ImageDraw.Draw(o).rounded_rectangle((x, y, x + w, y + h), 14, PANEL)
TOP, LOW = 144, 700                                                 # 위 144px은 안내 말풍선 자리, 이름은 그림 아래
def pair(name, a, b, la, lb, near=True, h=LOW - TOP):               # 좌우 비교
    o = page()
    for i, (m, s) in enumerate([(a, la), (b, lb)]): o.paste(fit(m, 560, h, near), (28 + 584 * i, TOP)); label(o, 28 + 584 * i, TOP + h + 30, 560, s)
    save(o, name)
def whole(name, m, near=False):                                     # 한 장
    o = page(); m = m.convert('RGB'); w = round(m.width * (740 - TOP) / m.height); o.paste(m.resize((w, 740 - TOP), Image.NEAREST if near else Image.LANCZOS), ((1200 - w) // 2, TOP)); save(o, name)
op = Image.open

o = page()                                                          # 시안 10종
for i in range(10):
    x, y = (24 + 292 * (i % 4), TOP + 200 * (i // 4)) if i < 8 else (316 + 292 * (i - 8), TOP + 400)
    o.paste(fit(op(V / f'd{i + 1:02}/out/final.png'), 276, 186, False), (x, y)); d = ImageDraw.Draw(o); d.rounded_rectangle((x + 8, y + 8, x + 48, y + 40), 8, INK); d.text((x + 28, y + 24), str(i + 1), 'white', F(21), 'mm')
save(o, 'gm1-drafts')
d1, now, old = op(V / 'd01/out/final.png'), op(M / 'out/1.png'), op(M / 'out/before-joseon.png')
pair('gm1-refine', d1, now, '1번 시안(480×270)', '수정한 맵(960×540)', False, 315)
pair('gm1-era', old.crop((430, 120, 960, 540)), now.crop((430, 120, 960, 540)), '수정 전', '수정 후', False, 444)

o = page(); o.paste(fit(op(M / 'shots/world.png'), 680, 556, False), (28, TOP)); label(o, 28, 730, 680, '배경: pixelcore'); panel(o, 732, TOP, 440, 556); label(o, 732, 730, 440, '인물과 동물: PixelLab')
for i, n in enumerate(['boy-1', 'girl-1', 'fox-1', 'owl-1', 'rabbit-1', 'otter-1']): sprite(o, op(P / f'drafts/{n}.png'), 842 + 220 * (i % 2), 238 + 184 * (i // 2), 3)
save(o, 'gm2-tools')
whole('gm2-market', now)
o = page()
for i in range(2): panel(o, 28 + 584 * i, TOP, 560, 556); label(o, 28 + 584 * i, 730, 560, f'{i + 1}번'); sprite(o, op(P / f'drafts/boy-{i + 1}.png'), 308 + 584 * i, 422, 8)
save(o, 'gm2-front')
o = page()
for i, (n, s) in enumerate([('south', '남'), ('south-east', '남동'), ('east', '동'), ('north-east', '북동'), ('north', '북'), ('north-west', '북서'), ('west', '서'), ('south-west', '남서')]):
    x, y = 28 + 290 * (i % 4), TOP + 302 * (i // 4); panel(o, x, y, 274, 250); sprite(o, op(P / f'hero/{n}.png'), x + 137, y + 125, 3); label(o, x, y + 272, 274, s, 24)
save(o, 'gm2-rotate')
o = page()
for r, (n, s) in enumerate([('walk-east', '걷기'), ('attack-east', '공격')]):
    m = op(P / f'hero/clips/{n}.png'); k = m.width // 88; y = TOP + 290 * r; panel(o, 28, y, 1144, 210); label(o, 28, y + 236, 1144, s)
    for i in range(8): sprite(o, m.crop(((i + k - 8) * 88, 0, (i + k - 8) * 88 + 88, 88)), 28 + 143 * i + 71, y + 105, 2)
save(o, 'gm2-motion')
whole('gm2-game', op(S / 'voca-hud.png'))

raw, was, fix = op(Y / '그림_보관/고증전/4-2.png'), op(Y / '그림_보관/고증전/4-2.webp'), op(Y / '게임/그림/마당/4-2.webp')
whole('gm3-raw', raw)
box = (300, 0, 440, 139); pair('gm3-upscale', raw.crop(box), was.crop(tuple(4 * v for v in box)), '원본(576×384)', '4배 확대(2304×1536)')
box = (980, 0, 1920, 933); pair('gm3-history', was.crop(box), fix.crop(box), '수정 전', '수정 후', False)
for n, s in [('ex-voca', 'voca-home'), ('ex-yusa', 'yusa-home')]: op(S / f'{s}.png').convert('RGB').save(O / f'{n}.webp', quality=88)
