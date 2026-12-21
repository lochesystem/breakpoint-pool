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
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.set_default_timeout(6500)
    def tap(selector):
        page.locator(selector).first.tap()
    def snap(name):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(360)
            page.screenshot(path=os.environ['SNAP_DIR']+'/'+name+'.jpg',quality=95)
    tap('.join')
    dialog=page.locator('#lessonTour')
    assert dialog.is_visible()
    def advance():
        tap('#lessonTour .next')
    snap('step0')
    advance()
    snap('step1')
    board=page.locator('.lessonStage')
    def drag(dx,dy):
        rect=board.bounding_box()
        x=rect['x']+rect['width']*.45
        y=rect['y']+rect['height']*.37
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+dx,y+dy)
        page.wait_for_timeout(500)
        page.mouse.up()
    drag(94,0)
    assert page.locator('.aligned').count()
    snap('aligned')
    advance()
    snap('step2')
    drag(0,95)
    page.wait_for_timeout(850)
    assert dialog.get_attribute('data-step')=='3'
    snap('step3')
    advance()
    snap('step4')
    for w,h in [(320,520),(740,360),(640,280)]:
        page.set_viewport_size(dict(width=w,height=h))
        snap('tour'+str(w))
        b=page.locator('#lessonTour .next').bounding_box()
        assert b['y']+b['height']<=h,(b,w,h)
    advance()
    assert not dialog.count()
    page.set_viewport_size(dict(width=360,height=800))
    assert not page.evaluate('localStorage["bp-game"]')
    page.reload()
    assert not dialog.count()
    tap('[data-act=settings]')
    snap('prefs')
    tap('[data-act=tutorial]')
    assert dialog.is_visible()
    tap('#lessonTour .skip')
    assert page.locator('.preferences').is_visible()
    assert not errors,errors
    print('Tutorial touch, completion, settings and skip OK')
