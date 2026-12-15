# /// script
# dependencies = ["python-pptx", "pillow", "beautifulsoup4"]
# ///
"""워크북(index.html)에서 고른 단계만 PPTX로 만든다.
사용: uv run tools/export_pptx.py 템플릿.pptx 결과.pptx mac-01 mac-05 …   (단계를 적지 않으면 채워진 단계 전부. 템플릿은 ‘본문 05 토론’ 레이아웃이 있는 강의 파일)"""
import copy, re, sys
from pathlib import Path
from bs4 import BeautifulSoup
from PIL import Image
from pptx import Presentation
from pptx.util import Pt
sys.path.insert(0, str(Path.home() / '.claude/skills/deliverables/scripts'))
from make_pptx import BLUE, F, FB, NAVY, SUB, box, write
HERE, LAYOUT = Path(__file__).resolve().parent.parent, '본문 05 토론'
def text(sl, y, t, size, font=F, color=NAVY):
    b = sl.shapes.add_textbox(Pt(60), Pt(y), Pt(840), Pt(size * 1.8)); write(b.text_frame, [(t, size, font, color)], m=0); return y + size * 1.8 + 6
def main(template, out, *ids):
    assert Path(template).resolve() != Path(out).resolve(), '템플릿과 결과 파일의 이름이 같다'
    doc = BeautifulSoup((HERE / 'index.html').read_text(), 'html.parser')
    ids = ids or [s['id'] for s in doc.select('section:not([data-empty], [data-cards], [data-cover], [data-list])')]; steps = {s['id']: s for s in doc.select('section')}
    assert not (bad := [i for i in ids if i not in steps]), f'없는 단계: {bad}'
    p = Presentation(template); lst = p.slides._sldIdLst
    for s in list(lst): p.part.drop_rel(s.rId); lst.remove(s)
    lay = next(l for l in p.slide_layouts if l.name == LAYOUT)
    for i in ids:
        s = steps[i]; get = lambda q: (e := s.select_one(q)) and e.get_text(strip=True)
        line = ', '.join(re.sub(re.escape(e.q.get_text()) + '[을를]', '아래 문구를', e.get_text()) if e.q else e.get_text() for e in s.select('p'))
        sl = p.slides.add_slide(lay); img, q, k, n = s.select_one('img'), get('q'), get(':scope > kbd'), get('small')
        for h in list(sl.placeholders):
            if h.placeholder_format.idx == 103: h.text_frame.text = get('h2')
            else: h._element.getparent().remove(h._element)
        for h in lay.placeholders:
            if h.placeholder_format.type == 13: sl.shapes._spTree.append(copy.deepcopy(h._element))
        room = 46 + (60 if q else 0) + (38 if k else 0) + (34 if n else 0); y = 250
        if img:
            w, h = Image.open(HERE / img['src']).size; z = min(860 / w, (392 - room) / h); w, h = w * z, h * z
            sl.shapes.add_picture(str(HERE / img['src']), Pt(480 - w / 2), Pt(108), Pt(w), Pt(h))._element.nvPicPr.cNvPr.set('descr', img['alt']); y = 108 + h + 10
        y = text(sl, y, ', '.join(e.get_text() for e in s.select('p')), 20, FB)
        if q: box(sl, 130, y, 700, 48, [(f'“{q}”', 19, F, BLUE)]); y += 56
        if k: y = text(sl, y, '단축키  ' + k, 16, F, SUB)
        if n: text(sl, y, n, 15, F, SUB)
    p.save(out); print(len(ids), '장', out)
if __name__ == '__main__': main(*sys.argv[1:])
