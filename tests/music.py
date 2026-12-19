"""Render the house band in Chromium with the real Web Audio graph."""
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as p:
    script = Path(tmp) / "band.js"
    subprocess.run(["node_modules/.bin/esbuild","src/band.ts","--bundle",
                    "--global-name=music",f"--outfile={script}"],check=True)
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),
        args=os.getenv('EXTRA_CHROME_FLAGS','').split())
    page = browser.new_page()
    page.add_script_tag(path=script)
    page.evaluate("""window.render = async ([room,heat,level,boss,seconds])=>{
        const ctx=new OfflineAudioContext(2,24000*seconds,24000)
        const band=new music.Band(ctx)
        band.volume(level)
        band.schedule(seconds,room,boss,heat)
        const result=await ctx.startRendering()
        const left=result.getChannelData(0), right=result.getChannelData(1)
        let peak=0,energy=0,stereo=0
        for(let i=0;i<left.length;i++){
            peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
            energy+=left[i]**2+right[i]**2
            stereo+=Math.abs(left[i]-right[i])
        }
        return [peak,energy,stereo]
    };void 0""")
    def render(room, heat=0, level=1, boss=-1, seconds=8):
        return page.evaluate('args=>render(args)',[room,heat,level,boss,seconds])
    assert render("table",level=0)==[0,0,0]
    for room, duration in [("lobby",84),("table",81),("break",45),("boss",70)]:
        result=render(room,2,1,0,duration)
        print(room,result,flush=True)
        peak,energy,stereo=result
        assert 0.1<peak<1 and energy>0 and stereo>0
    assert render("table",0)!=render("table",2)
    assert len({round(render("boss",boss=i)[1],2) for i in range(8)})==8
    assert page.evaluate("""()=>{
        const band=new music.Band(new OfflineAudioContext(2,24000,24000))
        band.volume(1)
        band.schedule(.1,"table",-1,0)
        const table=band.reward(1).join()
        band.schedule(2.49,"break",-1,0)
        if(table!==band.reward(1).join())return false
        band.schedule(2.6,"break",-1,0)
        return table!==band.reward(1).join()
    }""")
    browser.close()
