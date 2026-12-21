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
    tap('new')
    tap('start')
    tap('close')
    for level,score,goal,shots in [(1,0,1125,4),(23,123456,240000,10)]:
        page.evaluate("""args=>{
          const g=JSON.parse(localStorage.getItem('bp-game'))
          Object.assign(g,args,{money:110,cue:2,streak:2,mods:[15],scope:1})
          localStorage.setItem('bp-game',JSON.stringify(g))
        }""",dict(level=level,score=score,goal=goal,shots=shots))
        page.reload()
        page.locator('[data-act=begin]').tap()
        tap('resume')
        for w,h in [(360,800),(393,873),(320,568),(375,667),(600,320),(720,360),(800,360),(844,390),(960,432),(1280,720)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(550)
            if os.getenv('SNAP_DIR'):
                page.screenshot(path=f"{os.environ['SNAP_DIR']}/hud-{level}-{w}.jpg")
            bad=page.evaluate("""()=>{
                const out=[]
                const boxes=[]
                const hud=document.querySelector('#hud').getBoundingClientRect()
                const [pause,gear,camera]=Array.from(document.querySelectorAll('#hud button'),b=>b.getBoundingClientRect())
                if(Math.min(pause.left-hud.left,hud.right-camera.right,camera.left-gear.right,pause.top-hud.top)<5.9)out.push('HUD spacing')
                const score=document.querySelector('#hud .points > div')
                if(score.scrollWidth>score.clientWidth+1)out.push('score overflow')
                for (const item of document.querySelectorAll('#hud > *, #controls button')) {
                    const r=item.getBoundingClientRect()
                    if(!r.width)continue
                    if(r.left<0 || r.right>innerWidth+.5 || r.bottom>innerHeight+.5 || item.scrollWidth>item.clientWidth+1)out.push(item.outerHTML.slice(0,80))
                    if(item.tagName==='BUTTON' && (r.width<47.9 || r.height<47.9))out.push([item.dataset.act,r.width,r.height])
                    if(boxes.some(b=>b.left<r.right-.5 && b.right>r.left+.5 && b.top<r.bottom-.5 && b.bottom>r.top+.5)) out.push(item.className)
                    boxes.push(r)
                }
                return out
            }""")
            if w>=720 and w/h>=1.85:
                assert page.locator('#spin').bounding_box()['x']<w*.19
                assert button('shoot').bounding_box()['x']>w*.78
            print(w,level,bad,flush=True)
            errors.extend(bad)
        tap('camera')
        assert page.locator('#hud #toast').inner_text()
        tap('bag')
        assert 'Oracle' in page.locator('#modal .equipped h3').text_content()
        tap('close')
    assert not errors,errors
    browser.close()
server.shutdown()
