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
    page.on('pageerror', lambda error: print(error,flush=True) or errors.append(str(error)))
    page.set_default_timeout(30000)
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.locator('[data-act=begin]').tap()
    page.set_default_timeout(30000)
    def tap(selector):
        page.locator(selector).first.tap()
    def snap(name):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(360)
            page.screenshot(path=os.environ['SNAP_DIR']+'/'+name+'.jpg',quality=95)
    tap('.join')
    tap('[data-act=startLesson]')
    dialog=page.locator('#lessonTour')
    assert dialog.is_visible()
    def advance():
        tap('#lessonTour .next')
    def step(name):
        page.wait_for_selector('[data-lesson="'+name+'"]',state='attached',timeout=45000)
        snap(name)
    def drag(x,y,dx,dy):
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+dx,y+dy)
        page.wait_for_timeout(1150)
        page.mouse.up()
    assert page.locator('canvas.bed').is_visible()
    step('goal')
    advance()
    step('tap')
    ring=page.locator('.tapRing').bounding_box()
    page.touchscreen.tap(ring['x']+ring['width']/2,ring['y']+ring['height']/2)
    step('aim')
    for i in range(8):
        if dialog.get_attribute('data-step')=='ready':break
        tap('[data-act=left]')
        page.wait_for_timeout(90)
    step('ready')
    tap('[data-act=shoot]')
    snap('pull')
    drag(120,220,0,30)
    step('miss')
    advance()
    tap('[data-act=shoot]')
    drag(120,220,0,120)
    step('score')
    advance()
    step('gear')
    tap('[data-act=bag]')
    snap('ability')
    tap('[data-act=special]')
    step('aim')
    drag(110,325,90,0)
    step('ready')
    tap('[data-act=shoot]')
    drag(120,220,0,120)
    step('won')
    tap('#lessonTour .again')
    tap('#review .exit')
    advance()
    assert not dialog.count()
    assert not page.evaluate('localStorage["bp-game"]')
    page.reload()
    page.locator('[data-act=begin]').tap()
    assert not dialog.count()
    tap('[data-act=settings]')
    tap('[data-act=tutorial]')
    page.set_viewport_size(dict(width=740,height=360))
    snap('land')
    tap('#lessonTour .skip')
    assert page.locator('.preferences').is_visible()
    assert not errors,errors
    print('Real table practice, miss, retry, pot, settings and skip OK')
