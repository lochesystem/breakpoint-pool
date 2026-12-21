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
                                args=['--enable-unsafe-swiftshader'] + os.getenv('EXTRA_CHROME_FLAGS','').split())
    page = browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(30000)
    page.add_init_script("""window.androidBridge={};
      window.listeners={};
      window.Capacitor={
        PluginHeaders:[{name:"App",methods:[{name:"addListener",rtype:"callback"},{name:"minimizeApp",rtype:"promise"}]}],
        nativeCallback(plugin,method,opts,callback){listeners[opts.eventName]=callback;return '1'},
        nativePromise(plugin,method){if(method==='minimizeApp')window.minimized=true;return Promise.resolve()}
      }""")
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    def tap(action):
        page.locator(f'[data-act="{action}"]:visible').last.tap()
    def back():
        page.evaluate("listeners.backButton({canGoBack:false})")
    assert page.locator('html.android').count()==1
    assert not page.locator('[data-act="full"]').first.is_visible()
    page.locator("#creator .join").tap()
    if os.getenv("CHECK_FOUNDER"):
        assert page.locator("#home .founderMark").count() == 1
        tap("collection")
        tap("genesis")
        tap("origin")
        tap("insignia")
        page.reload()
        assert page.locator("#home .founderMark").count() == 0
        assert page.evaluate('JSON.parse(localStorage["bp-career"]).cue === 7 && localStorage["bp-white"] === "8"')
        tap("collection")
        tap("category4")
        assert page.locator('[data-act="white8"]').is_disabled()
        tap("close")
    tap("new")
    back()
    assert page.locator("#modal").inner_html()==""
    tap('classic')
    tap('localPool')
    back()
    tap('close')
    page.evaluate('listeners.appStateChange({isActive:false})')
    page.evaluate('listeners.appStateChange({isActive:true})')
    tap('menu')
    tap('orbit')
    page.locator('[data-o="go"]').tap()
    back()
    page.locator('[data-o="resume"]').wait_for()
    back()
    back()
    page.locator('[data-o="exit"]').tap()
    back()
    assert page.evaluate("window.minimized")
    assert not errors,errors
    print("Android bridge simulation passed")
    browser.close()
