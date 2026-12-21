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
    page.add_init_script("""localStorage.setItem('bp-player',JSON.stringify({name:'Loche',dog:true,breed:1,coat:4}))""")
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
    def restore(data):
        page.evaluate("g=>localStorage.setItem('bp-game',JSON.stringify(g))",data)
        page.reload()
        page.evaluate("document.querySelector('[data-act=begin]').click()")
        act('resume')
        tick(2)
    act('new')
    act('starter2')
    show('studio19')
    act('starter0')
    act('start')
    act('close')
    act('skipBreak')
    tick(2)
    assert game()['special']=='ready'
    act('bag')
    act('special')
    act('shoot')
    act('cancelStroke')
    assert not page.locator('#specialIntro').count()
    assert game()['special']=='armed'
    act('bag')
    act('special')
    assert game()['special']=='ready'
    saved=game()
    del saved['special'],saved['refilled']
    saved.update(cue=2,mods=[8])
    saved['B'][1].update(x=0,y=0,prevX=0,prevY=0)
    restore(saved)
    act('bag')
    show('bag19')
    act('special')
    tick(3)
    show('select19')
    act('targets')
    act('target1')
    show('confirm19')
    act('close')
    act('cancelTarget')
    assert game()['special']=='ready'
    act('bag')
    act('special')
    tick(3)
    page.touchscreen.tap(180,411)
    assert has('lockOn1')
    act('lockOn1')
    tick(10)
    banner=page.locator('#specialIntro')
    assert banner.is_visible()
    assert banner.locator('canvas').get_attribute('data-breed')=='1'
    assert banner.locator('em').text_content()=='Loche'
    assert banner.locator('strong').text_content()=='fantasma'
    show('mira')
    tick(27)
    assert not banner.count()
    assert game()['special']=='spent'
    act('skip')
    tick(180)
    assert game()['shots']==saved['shots']-1
    act('bag')
    act('undo')
    assert game()['special']=='spent'
    shop=game()
    shop.update(phase='shop',score=shop['goal'],money=35,offer=[2,4,5,46,51])
    restore(shop)
    show('shop19')
    act('refill')
    assert game()['money']==23 and game()['refilled'] and not has('refill')
    act('buy3')
    assert game()['cue']==6 and game()['special']=='ready'
    act('route')
    act('normal')
    act('skipBreak')
    n=game()['shots']
    act('bag')
    act('special')
    tick(10)
    assert banner.is_visible() and banner.locator('strong').text_content()=='fôlego'
    show('folego')
    tick(25)
    assert not banner.count()
    assert game()['shots']==n+2 and game()['special']=='spent'
    shop=game()
    shop.update(phase='shop',score=shop['goal'],money=50,offer=[2,4,5,45,50])
    restore(shop)
    assert not has('refill')
    act('route')
    act('normal')
    assert game()['special']=='spent'
    assert not errors,errors
    print("Specials OK")
    browser.close()
server.shutdown()
