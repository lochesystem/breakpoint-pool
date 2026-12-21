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
    act("new")
    act("start")
    act("close")
    act("skipBreak")
    base=game()
    def restore(**changes):
        page.evaluate("g=>localStorage.setItem('bp-game',JSON.stringify(g))",dict(base,**changes))
        page.reload()
        page.evaluate("document.querySelector('[data-act=begin]').click()")
        act('resume')
        tick(2)
    def choices():
        return page.locator('.outcome button').evaluate_all("bs=>bs.map(b=>b.dataset.act)")
    restore(shots=0,score=285,mods=[9],money=3,items=[1,0,1,1,1,1])
    assert choices()==['retry','menu'] and game() is None
    show("loss")
    act("retry")
    assert game()['seed']==base['seed'] and game()['shots']>0
    restore(shots=0,score=base['goal'])
    assert choices()==['clear']
    show('win')
    act('clear')
    assert game()['phase']=='shop'
    restore(shots=1,goal=999999,cue=6,mods=[8,9],items=[0,2,0,0,0,0])
    fire(40)
    assert choices()==['use1','special','undo','extra','lose'],choices()
    show("rescue")
    page.set_viewport_size(dict(width=740,height=360))
    show("land")
    saved=game()
    restore(**saved)
    act('undo')
    assert game()['shots']==1 and game()['used']
    restore(**saved)
    act('extra')
    assert game()['shots']==1 and game()['money']==saved['money']-4
    restore(**saved)
    act('special')
    tick(4)
    assert page.locator("#specialIntro").is_visible()
    assert game()['shots']==2 and game()['special']=='spent'
    for ball in saved['B'][1:]:ball['out']=True
    restore(**saved)
    act('use1')
    assert game()['shots']==1 and game()['items'][1]==1 and any(not b['out'] for b in game()['B'][1:])
    restore(**saved)
    act('lose')
    assert choices()==['retry','menu'] and game() is None
    act('menu')
    assert not has('resume')
    act('settings')
    act('lang')
    act('close')
    restore(shots=0,score=base['goal'])
    assert page.locator('.outcome h2').text_content()=='Victory!'
    restore(shots=0)
    assert page.locator('.outcome h2').text_content()=='Defeat'
    for score,result in [(0,'Defeat'),(600,'Victory!')]:
        restore(shots=1,score=score,goal=600,cue=0,mods=[],items=[0]*6,money=0)
        fire(40)
        assert has('watchShot'),choices()
        assert page.locator('.outcome h2').text_content()==result
        show(result[:3])
        state="JSON.stringify({...localStorage})"
        stored=page.evaluate(state)
        act('watchShot')
        tick(4)
        def control(c):
            page.evaluate("c=>document.querySelector('#review .'+c).click()",c)
        control('hold')
        tick(2)
        show("replay")
        control('rate')
        assert page.locator('#review .rate').text_content()=='½×'
        control('rate')
        control('again')
        tick(8)
        if score: control('exit')
        else:
            for _ in range(15):
                tick(22)
                if not page.locator("#review").count():break
        assert not page.locator('#review').count()
        assert page.evaluate(state)==stored
        assert has('watchShot')
    assert not errors,errors
    print("Results, retry, exits and four rescues OK")
    browser.close()
server.shutdown()
