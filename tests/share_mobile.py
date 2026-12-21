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
    if not has("classic"): act("nextMode")
    act('classic')
    act('cpuPool')
    data=classic()
    for ball in data['g']['B']:
        if ball['n']==0:ball.update(x=1.02,y=.582)
        if ball['n']==8:ball.update(x=1.18,y=.605)
    page.evaluate("d=>localStorage.setItem('bp-classic',JSON.stringify(d))",data)
    page.reload()
    page.evaluate("document.querySelector('[data-act=begin]').click()")
    if not has("classic"): act("nextMode")
    act('classic')
    act('continuePool')
    tick(2)
    fire(70)
    assert has('watchShot'),classic()['m']
    act('watchShot')
    page.evaluate("document.querySelector('#review .share').click()")
    for _ in range(180):
        tick()
        page.wait_for_timeout(42)
        if page.locator('.saveFile').count(): break
    show("share")
    assert page.locator('.saveFile').count(),(page.inner_text('#review'),errors)
    with page.expect_download() as result:
        page.evaluate("document.querySelector('#review .saveFile').click()")
    clip=result.value
    if os.getenv('SNAP_DIR'):clip.save_as(os.path.join(os.environ['SNAP_DIR'],clip.suggested_filename))
    assert os.path.getsize(clip.path())>4000
    page.evaluate("document.querySelector('#review .exit').click()")
    assert has('watchShot') and classic()==None and not errors,errors
    print('Classic replay export OK')
