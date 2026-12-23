"""학습용 게임 제작 탭의 입력 화면(js/terminal.js의 gm0, gm1_*…)을 index.html의 프롬프트에서 만든다. 답변은 만들지 않는다.
실행: python3 tools/capture/build_game_typed.py (프롬프트를 고친 뒤 다시 실행하면 data-at, data-text, data-n도 맞춘다)"""
import json, re, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parents[2]; J, H = R / 'js/terminal.js', R / 'index.html'
js, html = J.read_text(encoding='utf-8'), H.read_text(encoding='utf-8')
wide = lambda c: unicodedata.east_asian_width(c) in 'WF'; cols = lambda s: sum(2 if wide(c) else 1 for c in s)
def cells(s, color):
    out = ''
    for run in re.findall(r'[^\x00-\x7f]+|[\x00-\x7f]+', s):
        out += f'<span style="color:{color}">' + (''.join(f'<i style="width:{2 if wide(c) else 1}ch">{c}</i>' for c in run) if ord(run[0]) > 127 else run) + '</span>'
    return out
raw = re.search(r'^"dep0": (".*?(?<!\\)"),?$', js, re.M); base = json.loads(raw[1])
folder = cells('연구', '#a9b0b6') + '<span style="color:#a9b0b6"> </span>' + cells('결과', '#a9b0b6') + '<span style="color:#a9b0b6"> </span>' + cells('배포', '#a9b0b6')
assert folder in base; base = base.replace(folder, cells('학습용 게임', '#a9b0b6'))
prompt = '❯</span><span style="color:#E6E8EA"> </span>'; assert base.count(prompt) == 1
made = {'gm0': base}
def one(m):
    q, k = re.search(r'<q>(.*?)</q>', m[0])[1], re.search(r'data-typed="t:(gm\w+)"', m[0])[1]; w = round(cols(q) * 12.04); assert cols(q) <= 92, (cols(q), q)
    made[k] = base.replace(prompt, prompt + cells(q, '#E6E8EA')); s = re.sub(r'data-at="[^"]*"', f'data-at="14 156 {w + 60} 28"', m[0], 1)
    return re.sub(r'data-n="\d+"', f'data-n="{len(q)}"', re.sub(r'data-text="[^"]*"', f'data-text="44 156 {w} 28"', s, 1), 1)
html = re.sub(r'<p data-do="type" data-shot="t:gm0".*?</p>', one, html)
js = re.sub(r'^"gm\w+": ".*?(?<!\\)",?\n', '', js, flags=re.M)
i = js.index('\n', js.index('const TERM = {')) + 1
js = js[:i] + ''.join(f'"{k}": {json.dumps(v, ensure_ascii=False)},\n' for k, v in made.items()) + js[i:]
J.write_text(js, encoding='utf-8'); H.write_text(html, encoding='utf-8'); print(len(made), '개')
