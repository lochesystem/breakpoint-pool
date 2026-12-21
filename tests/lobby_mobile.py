"""Run against a fresh dist with Python Playwright. Set CHROME_BIN to use system Chromium."""
import os
from tempfile import TemporaryDirectory
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

# Pages hosts this game below /breakpoint-pool/, unlike the APK.
site = TemporaryDirectory()
Path(site.name,'breakpoint-pool').symlink_to(Path('dist').resolve(),target_is_directory=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=site.name))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),
                                args=['--enable-unsafe-swiftshader'] + os.getenv('EXTRA_CHROME_FLAGS','').split())
    page = browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(30000)
    def snap(name):
        if os.getenv("SNAP_DIR"):
            page.wait_for_timeout(460)
            page.screenshot(path=os.environ["SNAP_DIR"]+"/"+name+".jpg",quality=93)
    def tap(key):
        page.locator('[data-act="'+key+'"]:visible').last.tap()
    base=f'http://127.0.0.1:{server.server_port}/breakpoint-pool/'
    page.route("**/modes.webp*",lambda route: route.abort())
    def check_modes(selector,count=1):
        tiles=page.locator(selector+" img").evaluate_all("""async images=>Promise.all(images.map(async img=>{
            await img.decode();
            const frame=img.parentElement.getBoundingClientRect(), box=img.getBoundingClientRect();
            if(!img.src.startsWith('data:image/webp;base64,') || !frame.width || !frame.height ||
               img.naturalWidth!==1536 || img.naturalHeight!==1024) return -1;
            return Math.round((frame.left-box.left)/frame.width)+3*Math.round((frame.top-box.top)/frame.height);
        }))""")
        assert tiles==list(range(count)),tiles
    def check_art(selector, filename, count=1, pseudo=None):
        urls=page.locator(selector).evaluate_all("""async (elements,pseudo)=>Promise.all(elements.map(async el=>{
            const url=getComputedStyle(el,pseudo).backgroundImage.split('url("')[1].split('"')[0];
            const img=new Image();
            img.src=url;
            await img.decode();
            return url;
        }))""",pseudo)
        assert urls==[base+filename]*count,urls
    page.goto(base+'jogar.html')
    check_art('.mural','rivals.webp')
    snap("title")
    assert not page.locator("#creator").count()
    page.touchscreen.tap(140,120)
    check_art("#creator","atelier.webp")
    page.locator(".join").tap()
    assert page.locator(".lessonInvite[open]").is_visible()
    snap("invite")
    tap("close")
    assert page.locator('[data-act=learn]').is_visible()
    check_modes("#modeStage .modeArt")
    snap("modes")
    tap("nextMode")
    assert not page.locator('[data-act=learn]').count()
    snap("classic")
    tap("classic")
    check_art(".duelPoster","club.webp",pseudo="::before")
    tap("menu")
    page.mouse.move(230,210)
    page.mouse.down()
    page.mouse.move(87,210,steps=5)
    page.mouse.up()
    assert page.locator("[data-act=orbit]").is_visible()
    tap("modes")
    check_modes(".modeList .modeArt",6)
    snap("all")
    tap("selectMode5")
    snap("lab")
    page.set_viewport_size(dict(width=320,height=568))
    snap("mini")
    page.set_viewport_size(dict(width=1100,height=720))
    snap("pc")
    page.keyboard.press("ArrowRight")
    assert page.locator("[data-act=new]").is_visible()
    page.goto(base)
    page.locator("#studioIntro").wait_for(state="detached")
    snap("wide")
    page.keyboard.press("Enter")
    assert page.locator(".profileSeal").is_visible()
    assert not page.locator("#creator").count()
    page.set_viewport_size(dict(width=360,height=800))
    assert not page.locator(".lessonInvite").count()
    assert page.locator('[data-act=learn]').is_visible()
    snap("returning")
    tap("new")
    tap("close")
    tap("settings")
    assert page.locator("[data-act=help]").is_visible()
    tap("close")
    page.evaluate("localStorage['bp-game']=JSON.stringify({level:11})")
    page.locator(".profileSeal").tap()
    page.locator(".join").tap()
    assert not page.locator(".lessonInvite").count()
    page.set_viewport_size(dict(width=320,height=568))
    check_modes("#modeStage .modeArt")
    snap("saved")
    for k in ("new","resume","learn"):
        assert page.locator('[data-act="'+k+'"]').is_visible()
    tap("learn")
    page.locator("#lessonTour .skip").tap()
    assert page.evaluate("JSON.parse(localStorage['bp-game']).level")==11
    assert page.locator('[data-act=learn]').is_visible()
    assert not errors,errors
    print("Lobby OK")
