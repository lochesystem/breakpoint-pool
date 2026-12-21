#!/usr/bin/env bash
# Run on a fresh disposable Android emulator only.
set -euo pipefail
pkg=com.lochesystem.breakpointpool.debug
mkdir -p smoke
adb install output/Breakpoint-Pool-debug.apk
adb shell svc wifi disable
adb shell svc data disable
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell dumpsys display | grep -i 'cutout' >smoke/cutout.txt || true
adb logcat -c
trap 'adb logcat -d -b crash >smoke/crash.txt; adb exec-out screencap -p >smoke/final.png' EXIT
adb shell am start -W -n "$pkg/com.lochesystem.breakpointpool.MainActivity"
tap_label() {
  python3 - "$1" <<'PYTHON'
import xml.etree.ElementTree as ET
import subprocess, re, sys
for el in ET.parse('smoke/ui.xml').iter('node'):
    if sys.argv[1].lower() in (el.get('text','')+' '+el.get('content-desc','')).lower():
        x,y,u,v=map(int,re.findall(r'\d+',el.get('bounds')))
        subprocess.run(['adb','shell','input','tap',str((x+u)//2),str((y+v)//2)],check=True)
        break
else:
    raise SystemExit('Button not found: '+sys.argv[1])
PYTHON
}
for i in {1..8}; do
  sleep 3
  adb shell uiautomator dump /sdcard/ui.xml || continue
  adb exec-out cat /sdcard/ui.xml > smoke/ui.xml
  if grep -iq 'Viewing full screen' smoke/ui.xml; then
    tap_label 'Got it'
    continue
  fi
  if grep -iqE 'Aperte para começar|Press to start' smoke/ui.xml; then
    tap_label 'Aperte para começar' || tap_label 'Press to start'
    continue
  fi
  if grep -iqE '(text|content-desc)="(Entrar|Enter)"' smoke/ui.xml; then
    tap_label Entrar || tap_label Enter
    continue
  fi
  if grep -iqE 'Agora não|Not now' smoke/ui.xml; then
    tap_label 'Agora não' || tap_label 'Not now'
    continue
  fi
  if grep -iqE '(text|content-desc)="(Pular|Skip) ×"' smoke/ui.xml; then
    tap_label Pular || tap_label Skip
    continue
  fi
  grep -iq 'Roguelike' smoke/ui.xml && break
done
grep -iq 'Roguelike' smoke/ui.xml
adb exec-out screencap -p >smoke/menu.png
tap_label Jogar || tap_label Play
for i in {1..4}; do
  sleep 3
  adb shell uiautomator dump /sdcard/ui.xml
  adb exec-out cat /sdcard/ui.xml >smoke/loadout.xml
  grep -iq 'Classic' smoke/loadout.xml && break
done
grep -iq 'Classic' smoke/loadout.xml
adb exec-out screencap -p >smoke/loadout.png
adb shell input keyevent KEYCODE_BACK
sleep 2
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml | grep -i 'Roguelike' >smoke/return.xml
adb shell pidof "$pkg"

# Check that the camera inset isn't applied as padding around the whole game.
python3 - <<'PYTHON'
import xml.etree.ElementTree as ET
for el in ET.parse("smoke/ui.xml").iter("node"):
    if el.get("class") == "android.webkit.WebView":
        bounds = el.get("bounds", "")
        print("Portrait WebView", bounds)
        if not bounds.startswith("[0,0]"):
            raise SystemExit("WebView inset at screen edge")
        break
else:
    raise SystemExit("Missing game WebView")
PYTHON
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
sleep 4
adb exec-out screencap -p >smoke/landscape.png
adb shell settings put system user_rotation 0
sleep 3
