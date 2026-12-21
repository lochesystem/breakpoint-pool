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
    def hit(action):
        page.locator(f'[data-o="{action}"]:visible').tap()
    page.on('pageerror',lambda e:print(str(e),flush=True))
    snap('ohome')
    tap('modes')
    tap('selectMode2')
    tap('orbit')
    snap('omap')
    assert page.locator('.nodes button:disabled').count()==9
    titles = set()
    for sector in range(6):
        if sector:
            hit('next')
            assert page.locator('.nodes button:disabled').count()==10
        titles.add(page.locator('.trackName').inner_text())
        page.wait_for_timeout(120)
    assert len(titles)==6
    for _ in range(5):
        hit('prev')
    hit('go')
    snap('oplay')
    hit('shoot')
    page.mouse.move(170,273)
    page.mouse.down()
    page.mouse.move(170,350,steps=5)
    page.mouse.up()
    page.locator('.spaceCard h3').wait_for()
    snap('oclear')
    assert page.evaluate("JSON.parse(localStorage.getItem('bp-orbit-run')).level")==2
    hit('go')
    size(844,390)
    snap('oland')
    hit('pause')
    hit('crt')
    hit('map')
    snap('omapland')
    hit('exit')
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('modes')
    tap('selectMode2')
    tap('orbit')
    hit('go')
    assert page.locator('#orbit.crt header').inner_text().find('02 / 60')>=0
    hit('pause')
    hit('exit')
    # Restore a last-ball fixture to exercise the milestone shots without grinding.
    size(390,844)
    for level in [10,30,60]:
        page.evaluate("""n=>{
          const f=JSON.parse(localStorage.getItem('bp-orbit-run'))
          f.level=n
          f.balls=f.balls.slice(0,2)
          f.balls.forEach((b,i)=>Object.assign(b,{x:0,y:i?-.64:-.56,out:false}))
          localStorage.setItem('bp-orbit-run',JSON.stringify(f))
          localStorage.setItem('bp-career',JSON.stringify({orbit:n-1}))
        }""",level)
        page.reload()
        page.locator('[data-act=begin]').tap()
        tap('modes')
        tap('selectMode2')
        tap('orbit')
        hit('go')
        snap('orbit'+str(level))
        hit('shoot')
        page.mouse.move(170,270)
        page.mouse.down()
        page.mouse.move(170,315,steps=4)
        page.mouse.up()
        page.locator('.spaceCard .orbitPrize').wait_for()
        hit("watchShot")
        page.locator("#review .hold").tap()
        page.locator("#review .exit").tap()
        assert page.locator(".spaceCard .orbitPrize").is_visible()
        hit('exit')
        assert page.evaluate("JSON.parse(localStorage.getItem('bp-career')).orbit")==level
    tap('collection')
    tap('category1')
    tap('wear14')
    tap('category3')
    tap('wear13')
    tap('category4')
    tap('white7')
    tap('close')
    tap('modes')
    tap('selectMode1')
    tap('classic')
    tap('localPool')
    snap('orbitRewards')
    assert page.locator('#controls.customWhite').count()==1
    assert not errors,errors
    print('Orbit mobile OK')
    browser.close()
