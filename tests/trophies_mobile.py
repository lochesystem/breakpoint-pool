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
    assert page.locator('.medal').count()==15
    assert page.locator('.earned').count()==0
    snap('hall')
    tap('archive')
    tap('collection')
    tap('close')
    tap('modes')
    tap('selectMode1')
    tap('classic')
    tap('localPool')
    snap('standard')
    tap('pause')
    tap('menu')
    page.evaluate("""() => {
      localStorage.setItem('bp-stats',JSON.stringify({pots:80,tables:32,won:1,best:4500,runs:9,seen:[0,1,2,3,4,5,6,7,8,9],history:[]}))
      localStorage.setItem('bp-career',JSON.stringify({classic:4,cpu:1,bank:1,double:2,series:3}))
    }""")
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('collection')
    assert page.locator('.earned').count()==13
    tap('category1')
    tap('wear12')
    snap('cues')
    tap('category2')
    tap('wear5')
    tap('category3')
    tap('wear3')
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('collection')
    assert page.locator('.worn').count()==3
    size(844,390)
    snap('land')
    tap('close')
    size(360,800)
    tap('modes')
    tap('selectMode1')
    tap('classic')
    tap('localPool')
    snap('custom')
    tap('pause')
    tap('collection')
    tap('wear5')
    tap('wear3')
    tap('wear12')
    assert page.locator('.worn').count()==0
    tap("pause")
    tap("close")
    snap('reset')
    assert not errors,errors
    browser.close()
