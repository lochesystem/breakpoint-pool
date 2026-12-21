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
    # Manual frame clock to inspect the approach, lip, descent and return.
    page.add_init_script("""let queue=[], now=1000
    window.requestAnimationFrame=cb=>queue.push(cb)
    window.tick=(n=1)=>{for(let i=0;i<n;i++){
      const frame=queue;queue=[];now+=40;frame.forEach(cb=>cb(now))
    }}""")
    page.add_init_script("""localStorage.setItem('bp-player',JSON.stringify({name:'Loche',dog:false}))""")
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.evaluate("document.querySelector('[data-act=begin]').click()")
    def act(key):
        page.evaluate("key=>document.querySelector('[data-act='+key+']').click()",key)
    def tick(n=1):
        page.evaluate("n=>tick(n)",n)
    def snap(key):
        if os.getenv("SNAP_DIR"):
            page.screenshot(path=f"{os.environ['SNAP_DIR']}/shot-{key}.jpg")
    def touch(kind,x,y):
        cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind=='touchEnd' else [dict(x=x,y=y)]))
    cdp=page.context.new_cdp_session(page)
    act("new")
    act("start")
    act("close")
    tick()
    # A cue ball near the top left rail, rotated from the other side of the screen.
    page.evaluate("""let game=JSON.parse(localStorage.getItem('bp-game'))
    game.B[0].x=-1.21;game.B[0].y=-.59;localStorage.setItem('bp-game',JSON.stringify(game))""")
    page.reload()
    page.evaluate("document.querySelector('[data-act=begin]').click()")
    act('resume')
    tick()
    touch('touchStart',574,215)
    tick()
    assert page.locator('#aimDial').is_visible()
    touch('touchMove',634,215)
    tick(7)
    snap('dial')
    def shift():
        return float(page.locator('#aimDial').evaluate("el=>parseFloat(el.style.getPropertyValue('--shift'))"))
    assert 28 < shift() < 31
    touch('touchMove',578,215)
    tick()
    assert shift()==0
    touch('touchEnd',0,0)
    tick()
    assert not page.locator('#aimDial').is_visible()
    act('pause')
    act('menu')
    act('settings')
    act('floating')
    act('close')
    act('new')
    act('config1')
    page.evaluate("""let s=document.querySelector('#seed');s.value=234;s.dispatchEvent(new Event('input',{bubbles:true}))""")
    act('start')
    act('close')
    act('skipBreak')
    tick()
    page.touchscreen.tap(670.609481,308.070247)
    act('shoot')
    touch('touchStart',275,110)
    touch('touchMove',275,197)
    touch('touchEnd',0,0)
    for i in range(1,90):
        tick()
        if i in (5,12,17,22,26,29,32,36,41,48,59,63,70,78,89):
            snap(i)
    tick(3)
    if page.locator('[data-act=skip]').count():
        act('skip')
        tick(140)
    game=page.evaluate("JSON.parse(localStorage.getItem('bp-game'))")
    print('Result',game['score'],game['turn'],errors,flush=True)
    assert (game['score'],game['turn'])==(210,1)
    assert not errors,errors
    browser.close()
server.shutdown()
