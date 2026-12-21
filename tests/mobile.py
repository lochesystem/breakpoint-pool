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
        return page.locator(f'[data-act="{action}"]').first
    def tap(action):
        button(action).tap()
    cdp=page.context.new_cdp_session(page)
    def drag(event,y):
        points=[] if event in ('touchEnd','touchCancel') else [dict(x=275,y=y)]
        cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
    def shoot():
        tap('shoot')
        drag('touchStart',110)
        drag('touchMove',230)
        drag('touchMove',197)
        snap('pull')
        drag('touchEnd',197)
        button('skip').wait_for()
        tap('skip')
        button('shoot').wait_for()
    def snap(key):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(350)
            page.screenshot(path=f"{os.environ['SNAP_DIR']}/{key}.jpg")
    # Test a WebView without Web Audio, an old saved run, and a short landscape window.
    page.add_init_script("if(location.pathname.endsWith('jogar.html'))Object.defineProperty(window,'AudioContext',{value:undefined})")
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.locator('[data-act=begin]').tap()
    page.evaluate("localStorage.setItem('bp-game',JSON.stringify({seed:234}))")
    page.reload()
    page.locator('[data-act=begin]').tap()
    for w,h in [(360,720),(640,280),(320,520),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        snap('menu'+str(w))
        for action in ['new','settings','help','collection','daily']:
            if action in ("new","daily"):
                tap("modes")
                tap("selectMode0" if action=="new" else "selectMode3")
            if action=="help": tap("settings")
            tap(action)
            page.locator('#modal .panel').wait_for()
            tap('close')
        print(w,h,'OK',flush=True)
    page.evaluate("localStorage.removeItem('bp-game')")
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-act=begin]').tap()
    snap('opening')
    tap('settings')
    tap('floating')
    tap('close')
    tap('new')
    tap('starter7')
    assert button('start').is_disabled()
    tap('starter0')
    tap('config1')
    page.fill('#seed','234')
    tap('config0')
    snap('configure')
    tap('start')
    tap('close')
    tap('skipBreak')
    page.locator('#toast:empty').wait_for(state='attached')
    snap('table')
    assert not page.locator('#power').count()
    initial=page.locator('#hud').inner_text()
    tap('shoot')
    tap('cancelStroke')
    tap('shoot')
    drag('touchStart',120)
    drag('touchMove',225)
    drag('touchMove',124)
    drag('touchEnd',124)
    tap('shoot')
    drag('touchStart',100)
    drag('touchMove',180)
    drag('touchCancel',180)
    button('shoot').wait_for()
    assert initial==page.locator('#hud').inner_text()
    print('Cancel and touch interruption OK',flush=True)
    page.touchscreen.tap(670.609481,308.070247)
    shoot()
    print(page.locator('#hud').inner_text(),flush=True)
    assert button('clear').count()==0
    page.locator('#toast:empty').wait_for(state='attached')
    assert 'FALTAM 390 PTS' in page.locator('#hud').inner_text()
    assert '78/TACADA' in page.locator('#hud').inner_text()
    snap('partial')
    # Move the two rear-aim touches in from the right thumb dock, along
    # the same ray in table space. The camera is pitched with an off-axis HUD.
    def rear_point(x,z):
        from math import sin,cos,tan,radians
        ball=page.evaluate("JSON.parse(localStorage.getItem('bp-game')).B[0]")
        pitch=1.405
        focal=195/tan(radians(12))
        d=.05*sin(pitch)+.756*cos(pitch)+max((.756*sin(pitch)-.05*cos(pitch))/149.5,1.39/306)*focal
        px=(ball['x']+x)*.5
        pz=(ball['y']+z)*.5
        scale=focal/(d-.028575*sin(pitch)-pz*cos(pitch))
        page.touchscreen.tap(422+px*scale,225.5+(pz*sin(pitch)-.028575*cos(pitch))*scale)
    rear_point(-0.5422514705180164,0.7617538142694943)
    shoot()
    print(page.locator('#hud').inner_text(),flush=True)
    assert 'SÉRIE 2' in button('shoot').inner_text()
    rear_point(-1.7531214536748347,-0.2886088521945477)
    shoot()
    snap('complete')
    assert '815' in page.locator('#hud').inner_text()
    tap('clear')
    assert page.evaluate("JSON.parse(localStorage.getItem('bp-stats')).tables") == 1
    assert page.evaluate("JSON.parse(localStorage.getItem('bp-career')).series") >= 3
    snap('market')
    tap('buy0')
    tap('route')
    snap('route')
    assert '900 pts' in page.locator('#modal').inner_text() and '1.125 pts' in page.locator('#modal').inner_text()
    tap('normal')
    page.set_viewport_size({'width':390,'height':844})
    tap('skipBreak')
    snap('vertical')
    page.locator('#toast:empty').wait_for(state='attached')
    before = page.locator('#hud').inner_text()
    assert '2/24' in before and '$8' in before, before
    page.reload()
    page.locator('[data-act=begin]').tap()
    tap('resume')
    assert before == page.locator('#hud').inner_text()
    print('Campaign purchase and save OK', flush=True)
    tap('pause')
    page.locator('.scoring summary').first.tap()
    assert page.locator('.scoring tbody tr').count()==8
    snap('ladder')
    tap('menu')
    tap('modes')
    tap('selectMode4')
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
    page.locator('[data-act=begin]').tap()
    tap('resume')
    assert before == page.locator('#hud').inner_text()
    assert not errors, errors
    print('Offline reload OK', flush=True)
    browser.close()
server.shutdown()
