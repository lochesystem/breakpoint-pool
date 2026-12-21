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
    root=f'http://127.0.0.1:{server.server_port}/'
    page.goto(root)
    def snap(name):
        if os.getenv("SNAP_DIR"):
            page.screenshot(path=os.environ["SNAP_DIR"]+"/"+name+".png")
    def finished():
        page.locator("#studioIntro").wait_for(state="detached",timeout=9000)
    page.wait_for_function("document.querySelector('video')?.currentTime > 1.6", timeout=6500)
    snap("portrait")
    print(page.locator("video").evaluate("v=>[v.currentSrc,v.muted,v.duration]"),flush=True)
    page.set_viewport_size(dict(width=844,height=390))
    snap("landscape")
    finished()
    page.locator('[data-act=begin]').tap()
    page.locator("#creator .join").tap()
    page.locator('[data-act=startLesson]').tap()
    page.locator("#lessonTour .skip").tap()
    page.locator('[data-act=new]').tap()
    page.locator('[data-act=close]').last.tap()
    assert not page.locator('video').count()
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.context.set_offline(True)
    page.reload()
    page.wait_for_function("document.querySelector('video')?.currentTime > 0.2", timeout=6000)
    page.context.set_offline(False)
    page.locator('.skipIntro').tap()
    finished()
    page.locator('[data-act=begin]').tap()
    page.locator('[data-act=nextMode]').tap()
    page.locator('[data-act=classic]').tap()
    assert page.locator('[data-act=localPool]').count()
    page.goto(root+"?preview=founder")
    assert page.locator('.founderPack').count() and not page.locator('video').count()
    page.goto(root+"jogar.html")
    assert not page.locator('video').count()
    # Delay playback on the APK path. The native poster must never be visible,
    # even if the decoder delivers its first frame before playback starts.
    apk = browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    apk.on('pageerror', lambda error: errors.append(str(error)))
    apk.add_init_script("""window.androidBridge={};
      window.Capacitor={PluginHeaders:[{name:"App",methods:[{name:"addListener",rtype:"callback"}]}],nativeCallback(){},nativePromise(){return Promise.resolve()}};
    """)
    apk.goto(root)
    apk.wait_for_function("document.querySelector('video.frameReady')?.currentTime>0.2",timeout=6000)
    apk.locator(".skipIntro").tap()
    apk.locator("#studioIntro").wait_for(state="detached")
    apk.add_init_script("""
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        return new Promise(resolve=>{window.startVideo=()=>resolve(play.call(this))})
      };
      HTMLVideoElement.prototype.requestVideoFrameCallback=function(cb){window.frame=cb;return 1};
    """)
    apk.goto(root)
    video=apk.locator('#studioIntro video')
    assert video.evaluate("v=>v.poster.startsWith('data:image/') && getComputedStyle(v).opacity==='0'")
    apk.evaluate("document.querySelector('video').dispatchEvent(new Event('playing'))")
    assert video.evaluate("v=>getComputedStyle(v).opacity==='0'")
    apk.evaluate("window.frame()")
    assert video.evaluate("v=>getComputedStyle(v).opacity==='1'")
    # Skip after a frame, then exercise the timeupdate fallback on reload.
    apk.evaluate("window.startVideo()")
    apk.locator(".skipIntro").tap()
    apk.locator("#studioIntro").wait_for(state="detached")
    apk.reload()
    apk.evaluate("window.startVideo()")
    apk.wait_for_function("getComputedStyle(document.querySelector('video')).opacity==='1'")
    apk.locator('.skipIntro').tap()
    apk.locator('#studioIntro').wait_for(state='detached')
    page.add_init_script("HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('decoder'))")
    page.goto(root)
    finished()
    page.locator('[data-act=begin]').tap()
    page.locator('[data-act=new]').tap()
    page.emulate_media(reduced_motion='reduce')
    page.goto(root)
    assert not page.locator('video').count()
    assert not errors,errors
    print("Studio playback, skip, menu and bypasses OK")
    browser.close()
server.shutdown()
