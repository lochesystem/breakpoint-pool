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
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.locator('[data-act=begin]').tap()
    page.wait_for_function("document.querySelector('.portrait')?.getContext('2d').getImageData(256,256,1,1).data[3]>0")
    assert page.inner_text("#creationTitle").lower() == 'criação'
    for w,h in [(320,520),(640,280),(844,390),(393,873)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate("document.fonts.ready")
        for key in ['.join','.collector','.species','.tweaks']:
            b=page.locator('#creator '+key).bounding_box()
            assert 0<=b['x']<=w-b['width'] and 0<=b['y']<=h-b['height'],(key,b,w,h)
    def tap(selector):
        b=page.locator(selector).bounding_box()
        page.touchscreen.tap(b["x"]+b["width"]/2,b["y"]+b["height"]/2)
    def breed(name):
        tap('[data-key=breed][data-step="1"]')
        assert page.inner_text('#breedValue').lower()==name.lower()
        page.wait_for_function("""()=>performance.getEntriesByType('resource').some(x=>x.name.includes('players-'))""")
        page.wait_for_timeout(220)
        if os.getenv("SNAP_DIR"):
            page.screenshot(path=os.environ["SNAP_DIR"]+"/"+name+".jpg")
    breed("Maine Coon")
    breed("Sphynx")
    assert page.inner_text('#coatLabel').lower()=='pele'
    breed("Ragdoll")
    tap('[data-animal=dog]')
    breed("Buldogue francês")
    breed("Golden Retriever")
    breed("Chihuahua")
    tap('[data-animal=cat]')
    assert page.inner_text('#breedValue').lower()=='ragdoll'
    tap('[data-animal=dog]')
    assert page.inner_text('#breedValue').lower()=='chihuahua'
    tap('[data-paint="2"]')
    tap('[data-key=face][data-step="1"]')
    tap('[data-key=accessory][data-step="1"]')
    tap('.nickname')
    page.fill('#playerName','Loche')
    tap('#creator form button[type=submit]')
    tap('.pins')
    tap('.pinDone')
    tap('.join')
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('bp-player'))")
    assert saved()==dict(dog=True,breed=3,name='Loche',face=1,coat=2,accessory=2,pins=[]),saved()
    page.reload()
    page.locator('[data-act=begin]').tap()
    assert not page.locator('#creator').count()
    page.emulate_media(reduced_motion='reduce')
    page.locator('.profileSeal').tap()
    assert page.locator('.collector').evaluate("el=>getComputedStyle(el).animationName")=='none'
    assert page.inner_text('.nickname').lower()=='loche'
    tap(".myCard")
    page.locator(".saveFile").wait_for()
    if os.getenv("SNAP_DIR"): page.screenshot(path=os.environ["SNAP_DIR"]+"/card.jpg")
    with page.expect_download() as result: tap(".saveFile")
    assert result.value.suggested_filename.endswith(".png")
    tap(".dismiss")
    tap('[data-animal=cat]')
    tap('.leave')
    assert saved()['dog']
    page.locator('.profileSeal').tap()
    tap('[data-animal=cat]')
    tap('.join')
    assert not saved()['dog']
    assert not errors,errors
    print('Creation, layout, persistence and editing OK')
