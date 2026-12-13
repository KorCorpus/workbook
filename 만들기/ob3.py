from playwright.sync_api import sync_playwright as s
import base64
with s() as p:
    b=p.chromium.connect_over_cdp('http://127.0.0.1:9333'); P=b.contexts[0].pages; print([x.url for x in P]); g=P[0]; c=g.context.new_cdp_session(g)
    c.send('Emulation.setDeviceMetricsOverride',{'width':1200,'height':760,'deviceScaleFactor':2,'mobile':False}); g.wait_for_timeout(1500)
    def shot(n): open(f'O_{n}.png','wb').write(base64.b64decode(c.send('Page.captureScreenshot')['data']))
    print(g.inner_text('body')[:400]); g.evaluate("localStorage.setItem('language','ko')")
    for q in('.modal-close-button',):
        if g.locator(q).count(): g.locator(q).first.click()
    g.wait_for_timeout(500)
    g.evaluate("""async()=>{const f=app.vault.getFiles().find(f=>f.path.normalize('NFC')=='개념/신어.md');await app.workspace.getLeaf().openFile(f,{state:{mode:'preview'}});app.workspace.leftSplit.expand();app.workspace.rightSplit.collapse();}"""); g.wait_for_timeout(1500); shot('doc')
    g.evaluate("app.commands.executeCommandById('graph:open')"); g.wait_for_timeout(9000); shot('graph')
    print(g.evaluate("[...document.querySelectorAll('.side-dock-ribbon-action,.sidebar-toggle-button')].map(e=>[e.getAttribute('aria-label'),JSON.stringify(e.getBoundingClientRect())])"))
