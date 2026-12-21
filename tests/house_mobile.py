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
    # Fixture simulates a cleared table, then exercises the real UI.
    tap('new')
    tap('start')
    tap('close')
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('bp-game'))")
    def resume(level=None):
        if level is not None:
            page.evaluate("""level=>{
                const g=JSON.parse(localStorage.getItem('bp-game'));
                g.level=level;g.score=g.goal;g.phase='play';g.seed=234;
                if(level===2)delete g.house;
                localStorage.setItem('bp-game',JSON.stringify(g))
            }""",level)
        page.reload()
        page.locator('[data-act=begin]').tap()
        tap('resume')
    def snap(name):
        if os.getenv('SNAP_DIR'):
            page.wait_for_timeout(300)
            page.screenshot(path=os.environ['SNAP_DIR']+'/'+name+'.jpg')
    for number,level in enumerate([2,5,8,11,14,17,20,23]):
        resume(level)
        tap('clear')
        if level==23:
            assert saved()['phase']=='won'
            tap('endless')
        assert saved()['phase']=='house'
        assert button('acceptRule').is_disabled()
        names=page.locator('.ruleCard h3').all_inner_texts()
        assert len(set(names))==3
        if number==0:
            snap('draft')
            before=saved()
            resume()
            assert names==page.locator('.ruleCard h3').all_inner_texts()
            assert before==saved()
        if number==1:
            page.set_viewport_size(dict(width=360,height=720))
        tap('rule'+str(number%3))
        assert page.locator('.ruleCard.chosen').count()==1
        if number in (1,7):
            snap('rules'+str(number))
        tap('acceptRule')
        assert saved()['phase']=='shop'
        assert len(set(saved()['house']))==number+1
        tap('route')
        tap('normal')
        assert saved()['level']==level+1
        assert len(saved()['house'])==number+1
        if number in (1,7):
            tap('bag')
            page.locator('.ledger summary').tap()
            assert page.locator('.ledger p').count()==number+1
            snap('ruleBag'+str(number))
            tap('close')
        print('Boss',number+1,saved()['house'],flush=True)
    assert not errors,errors
    browser.close()
server.shutdown()
