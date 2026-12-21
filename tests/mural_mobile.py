"""Simulate Capacitor App callbacks on the packaged assets with Python Playwright. Set CHROME_BIN to use system Chromium."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=os.getenv('APK_WEB','android/app/src/main/assets/public')))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),
                                args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] + os.getenv('EXTRA_CHROME_FLAGS','').split())
    page = browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(30000)
    page.add_init_script("""window.androidBridge={};
      window.listeners={};
      window.Capacitor={
        PluginHeaders:[{name:"MenuTilt",methods:[{name:"addListener",rtype:"callback"},{name:"enabled",rtype:"promise"}]},{name:"App",methods:[{name:"addListener",rtype:"callback"},{name:"minimizeApp",rtype:"promise"}]}],
        nativeCallback(plugin,method,opts,callback){listeners[opts.eventName]=callback;return '1'},
        nativePromise(plugin,method,opts){if(plugin==='MenuTilt')window.tiltOn=opts.on;if(method==='minimizeApp')window.minimized=true;return Promise.resolve()}
      }""")

    page.add_init_script('''localStorage.setItem('bp-player',JSON.stringify({name:'Loche',dog:false}))''')
    page.goto(f'http://127.0.0.1:{server.server_port}/jogar.html')
    page.set_default_timeout(5500)
    page.wait_for_function('window.tiltOn && document.querySelectorAll(".depth canvas").length===5')
    def sample(x,y,z):
        page.evaluate("v=>listeners.tilt(v)",dict(x=x,y=y,z=z))
    def pos():
        return page.locator('[data-act=begin]').bounding_box()
    original=pos()
    sample(.2,.8,.6)
    sample(.6,.96,.28)
    page.wait_for_function("parseFloat(document.querySelector('.depth').style.getPropertyValue('--dx'))>.96")
    assert page.locator('h1').evaluate('e=>getComputedStyle(e).animationName')=='signFloat'
    assert original==pos()
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function("window.tiltOn===false")
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function("window.tiltOn===true")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("window.tiltOn===false && !document.querySelector('.depth')")
    assert page.locator('h1').evaluate('e=>getComputedStyle(e).animationName')=='none'
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_function("window.tiltOn===true")
    page.locator('[data-act=begin]').first.tap()
    page.locator('[data-act=new]').first.tap()
    page.locator('[data-act=start]').first.tap()
    assert not page.evaluate('window.tiltOn')
    assert not errors,errors
    print('Native tilt, stable controls, reduced motion and sensor shutdown OK')
