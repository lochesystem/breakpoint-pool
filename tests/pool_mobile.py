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
    def show(name):
        if os.getenv("SNAP_DIR"):
            page.wait_for_timeout(420)
            snap(name)
    def game():
        return page.evaluate("JSON.parse(localStorage.getItem('bp-game'))")
    def classic():
        return page.evaluate("JSON.parse(localStorage.getItem('bp-classic'))")
    def has(k):
        return page.locator(f'[data-act="{k}"]:visible').count()
    def fire(distance=180):
        act('shoot')
        touch('touchStart',190,160)
        touch('touchMove',190,160+distance)
        touch('touchEnd',0,0)
        tick(5)
        act('skip')
        for _ in range(52):
            tick()
            if not has('skip'):break
    show("home")
    act("new")
    act("start")
    act("close")
    assert has('skipBreak') and not has('shoot')
    original=game()
    tick(13)
    show("break")
    tick(13)
    show("moving")
    tick(90)
    assert has("shoot") and original==game()
    assert not any(b['out'] for b in original['B'])
    print('Rogue OK',flush=True)
    act("pause")
    act("menu")
    if not has("classic"): act("nextMode")
    act("classic")
    show("modes")
    act("localPool")
    tick()
    show("duel")
    assert len(classic()['g']['B'])==16
    fire(34)
    print("After foul",classic()['m'],flush=True)
    assert classic()['m']['hand'] and classic()['m']['player']==1
    show("hand")
    page.touchscreen.tap(175,280)
    tick(2)
    assert has("shoot")
    assert original==game()
    act("pause")
    act("menu")
    if not has("classic"): act("nextMode")
    act("classic")
    act("continuePool")
    tick()
    assert classic()['m']['player']==1
    act("pause")
    act("menu")
    if not has("classic"): act("nextMode")
    act("classic")
    act("cpuPool")
    tick()
    fire(35)
    assert classic()['m']['player']==1
    tick(43)
    assert has('skip')
    act('skip')
    tick(85)
    assert classic()['m']['turn']>=2
    assert original==game()
    assert not errors,errors
    print('CPU, local, foul, resume and separate saves OK')
    browser.close()
server.shutdown()
