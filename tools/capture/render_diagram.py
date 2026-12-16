# /// script
# dependencies=["playwright","pillow"]
# ///
from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
f=next(Path('n2').rglob('*.html'))
with sync_playwright() as p:
    try: b=p.chromium.launch()
    except Exception: b=p.chromium.launch(channel='chrome')
    g=b.new_page(viewport={'width':1200,'height':760},device_scale_factor=2); g.goto(f.resolve().as_uri()); g.wait_for_timeout(800); print(g.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]')); g.screenshot(path='dia.png'); b.close()
Image.open('dia.png').convert('RGB').save(Path.home()/'Documents/강의/20261223_연세대학교 특강/워크북/assets/screens/diagram.webp',quality=88)
