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
    def snap(name):
        if os.getenv("SNAP_DIR"):
            page.wait_for_timeout(460)
            page.screenshot(path=os.environ["SNAP_DIR"]+"/"+name+".jpg",quality=93)
    def tap(key):
        page.locator('[data-act="'+key+'"]:visible').last.tap()
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    snap("title")
    assert not page.locator("#creator").count()
    page.touchscreen.tap(140,120)
    page.locator(".join").tap()
    snap("modes")
    tap("nextMode")
    snap("classic")
    page.mouse.move(230,210)
    page.mouse.down()
    page.mouse.move(87,210,steps=5)
    page.mouse.up()
    assert page.locator("[data-act=orbit]").is_visible()
    tap("modes")
    snap("all")
    tap("selectMode5")
    snap("lab")
    page.set_viewport_size(dict(width=320,height=568))
    snap("mini")
    page.set_viewport_size(dict(width=1100,height=720))
    snap("pc")
    page.keyboard.press("ArrowRight")
    assert page.locator("[data-act=new]").is_visible()
    page.reload()
    snap("wide")
    page.keyboard.press("Enter")
    assert page.locator(".profileSeal").is_visible()
    assert not page.locator("#creator").count()
    page.set_viewport_size(dict(width=360,height=800))
    snap("returning")
    tap("new")
    tap("close")
    tap("settings")
    assert page.locator("[data-act=help]").is_visible()
    tap("close")
    assert not errors,errors
    print("Lobby OK")
