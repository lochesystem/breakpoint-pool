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
    page = browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(30000)
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    def button(action):
        return page.locator(f'[data-act="{action}"]').first
    def tap(action):
        button(action).tap()
    def shoot():
        tap('shoot')
        button('skip').wait_for()
        tap('skip')
        button('shoot').wait_for()
    def snap(key):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(350)
            page.screenshot(path=f"{os.environ['SNAP_DIR']}/{key}.jpg")
    snap('opening')
    tap('new')
    page.fill('#seed','234')
    snap('configure')
    tap('start')
    tap('close')
    snap('table')
    page.touchscreen.tap(224,301)
    shoot()
    print(page.locator('#hud').inner_text(),flush=True)
    assert button('clear').count()==0
    assert 'FALTAM 10 PTS' in page.locator('#hud').inner_text()
    snap('partial')
    page.touchscreen.tap(751,234)
    shoot()
    print(page.locator('#hud').inner_text(),flush=True)
    snap('complete')
    tap('clear')
    snap('market')
    tap('buy0')
    tap('route')
    snap('route')
    assert '410 pts' in page.locator('#modal').inner_text() and '510 pts' in page.locator('#modal').inner_text()
    tap('normal')
    page.set_viewport_size({'width':390,'height':844})
    snap('vertical')
    before = page.locator('#hud').inner_text()
    assert '2 / 24' in before and '$9' in before, before
    page.reload()
    tap('resume')
    assert before == page.locator('#hud').inner_text()
    print('Campaign purchase and save OK', flush=True)
    tap('pause')
    tap('menu')
    tap('practice')
    page.set_viewport_size({'width':1160,'height':720})
    tap('camera')
    snap('perspective')
    tap('camera')
    snap('low')
    tap('camera')
    tap('camera')
    tap('edit')
    tap('mod0')
    tap('vectors')
    tap('savelab')
    tap('unmod')
    tap('loadlab')
    shot_data = lambda: page.evaluate("JSON.parse(localStorage.getItem('bp-lab')).g.B")
    assert len(shot_data()) == 16
    shoot()
    tap('edit')
    tap('savelab')
    first = shot_data()
    tap('replay')
    button('skip').wait_for()
    tap('skip')
    button('shoot').wait_for()
    tap('edit')
    tap('savelab')
    assert shot_data() == first, 'Replay positions differ'
    tap('close')
    tap('undo')
    assert 'LAB' in page.locator('#hud').inner_text()
    print('Practice, cameras and lab undo OK', flush=True)
    page.evaluate('navigator.serviceWorker.ready.then(reg=>reg.active.state)')
    page.context.set_offline(True)
    page.reload()
    tap('resume')
    assert before == page.locator('#hud').inner_text()
    assert not errors, errors
    print('Offline reload OK', flush=True)
    browser.close()
server.shutdown()
