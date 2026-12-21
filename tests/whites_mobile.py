"""Run against a fresh dist with Python Playwright. Set CHROME_BIN to use system Chromium."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='dist'))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),
                                args=['--enable-unsafe-swiftshader'] + os.getenv('EXTRA_CHROME_FLAGS','').split())
    page = browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(30000)
    page.add_init_script("""localStorage.setItem('bp-player',JSON.stringify({name:'Loche',dog:false}))""")
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-act=begin]').tap()
    def button(action):
        return page.locator(f'[data-act="{action}"]:visible').last
    def tap(action):
        button(action).tap()
    def snap(name):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(420)
            page.screenshot(path=os.path.join(os.environ['SNAP_DIR'],name+'.jpg'),quality=94)
    page.on("console",lambda msg: errors.append(msg.text[:400]) if msg.type=="error" else None)
    def size(w,h):
        page.set_viewport_size(dict(width=w,height=h))
    tap('collection')
    tap('category4')
    assert page.locator('.whiteChoice').count()==8
    assert button('white3').is_disabled()
    snap('whiteRack')
    for w,h in [(320,560),(640,280),(844,390),(390,844)]:
        size(w,h)
        assert page.locator('.hall nav').evaluate('n=>n.scrollWidth<=n.clientWidth+1'),w
        assert page.locator(".whiteChoice").evaluate_all("cards=>cards.every(b=>b.scrollHeight<=b.clientHeight+1)"),w
    tap('white2')
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('modes')
    tap('selectMode1')
    tap('classic')
    tap('localPool')
    assert page.locator('#spin').evaluate("b=>getComputedStyle(b).backgroundImage.includes('data:image')")
    snap('mistral')
    tap('pause')
    tap('collection')
    tap('category4')
    assert button('white2').get_attribute('aria-pressed')=='true'
    tap('white0')
    tap('pause')
    tap('close')
    assert not page.locator('#spin').evaluate("b=>getComputedStyle(b).backgroundImage.includes('data:image')")
    page.evaluate("""localStorage.setItem('bp-stats',JSON.stringify({pots:80,tables:32,won:1,best:4500,runs:9,seen:[0,1,2,3,4,5,6,7,8,9],history:[]}))
    """)
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('collection')
    tap('category4')
    tap('white5')
    tap('close')
    tap('new')
    tap('start')
    tap('close')
    tap('skipBreak')
    assert page.locator('#spin').evaluate("b=>getComputedStyle(b).backgroundImage.includes('data:image')")
    snap('circuit')
    assert not errors,errors
    print("Cue ball unlocks, persistence, classic, reset and campaign OK")
    browser.close()
server.shutdown()
