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
    page.add_init_script("""localStorage.setItem('bp-player',JSON.stringify({name:'Loche',dog:false}))""")
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-act=begin]').tap()
    def button(action):
        return page.locator(f'[data-act="{action}"]:visible').first
    def tap(action):
        button(action).tap()
    def snap(name):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(420)
            page.screenshot(path=os.path.join(os.environ['SNAP_DIR'],name+'.jpg'),quality=94)
    page.on("console",lambda msg: errors.append(msg.text[:400]) if msg.type=="error" else None)
    def size(w,h):
        page.set_viewport_size(dict(width=w,height=h))
    tap("settings")
    snap("options")
    tap('cloth')
    tap('cloth')
    assert 'Verde' in button('cloth').inner_text()
    tap('trails')
    assert button('trails').get_attribute('aria-pressed')=='false'
    tap('trails')
    tap('close')
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap("settings")
    assert 'Verde' in button('cloth').inner_text()
    tap("close")
    tap('new')
    tap('starter1')
    snap('comet')
    tap('start')
    tap('close')
    snap('green')
    assert page.locator('.ballStrip i').count()>1
    assert page.locator('#spin').inner_text()==''
    cdp=page.context.new_cdp_session(page)
    def touch(kind,x=0,y=0):
        cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind=='touchEnd' else [dict(x=x,y=y)]))
    s=page.locator('#spin').bounding_box()
    x,y=s['x']+s['width']/2,s['y']+s['height']/2
    touch('touchStart',x,y)
    touch('touchMove',x+9,y+11)
    assert page.locator('#spin.adjusting').count()==1
    snap('contact')
    touch('touchEnd')
    assert float(page.locator('#spin i').evaluate("e=>parseFloat(e.style.left)"))>50
    tap('shoot')
    touch('touchStart',250,100)
    touch('touchMove',250,243)
    snap('charged')
    assert page.locator('#stroke').evaluate("e=>parseFloat(e.style.getPropertyValue('--power'))")>80
    touch('touchMove',250,101)
    touch('touchEnd')
    tap('bag')
    snap('inventory')
    tap('close')
    size(360,800)
    snap('portrait')
    tap('pause')
    tap('settings')
    snap('settings_p')
    tap('close')
    tap('pause')
    tap('menu')
    snap('resume')
    tap('collection')
    snap('collection')
    tap('close')
    page.evaluate("""()=>{
        const g=JSON.parse(localStorage.getItem('bp-game'))
        Object.assign(g,{phase:'shop',level:0,score:g.goal,money:25,offer:[3,5,42,51,20]})
        localStorage.setItem('bp-game',JSON.stringify(g))
    }""")
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('resume')
    snap('store_p')
    assert page.locator('.shelf').evaluate("e=>e.getBoundingClientRect().bottom<=e.nextElementSibling.getBoundingClientRect().top")
    tap('buy3')
    tap('apply0')
    assert page.evaluate("JSON.parse(localStorage.getItem('bp-game')).deck[0].m")==3
    tap("deck")
    snap("deck")
    assert page.locator('.tray .marble').count()==15
    tap('ball4')
    assert button('ball4').evaluate("e=>e.classList.contains('chosen')")
    tap('number')
    assert page.evaluate("JSON.parse(localStorage.getItem('bp-game')).deck[4].n")==6
    assert not errors,errors
    print("Style, settings, spin, charge and shop OK",flush=True)
    browser.close()
server.shutdown()
