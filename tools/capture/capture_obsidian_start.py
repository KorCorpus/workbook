from playwright.sync_api import sync_playwright as s
import sys
with s() as p:
    b=p.chromium.connect_over_cdp('http://127.0.0.1:9333'); g=b.contexts[0].pages[0]; c=g.context.new_cdp_session(g)
    c.send('Emulation.setDeviceMetricsOverride',{'width':1200,'height':760,'deviceScaleFactor':2,'mobile':False}); g.wait_for_timeout(500)
    print(g.evaluate("[...document.querySelectorAll('button')].map(b=>[b.innerText,JSON.stringify(b.getBoundingClientRect())])"))
    import base64; open('O_start.png','wb').write(base64.b64decode(c.send('Page.captureScreenshot')['data']))
