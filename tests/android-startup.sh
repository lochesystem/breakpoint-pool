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
adb logcat -c
trap 'adb logcat -d -b crash >smoke/crash.txt; adb exec-out screencap -p >smoke/final.png' EXIT
adb shell am start -W -n "$pkg/com.lochesystem.breakpointpool.MainActivity"
for i in {1..8}; do
  sleep 3
  adb shell uiautomator dump /sdcard/ui.xml || continue
  adb exec-out cat /sdcard/ui.xml > smoke/ui.xml
  grep -iq 'Roguelike' smoke/ui.xml && break
done
grep -iq 'Roguelike' smoke/ui.xml
adb exec-out screencap -p >smoke/menu.png
python3 - <<'PY'
import xml.etree.ElementTree as ET
import subprocess, re
nodes=ET.parse('smoke/ui.xml').iter('node')
for el in nodes:
    if 'roguelike' in (el.get('text','')+el.get('content-desc','')).lower():
        x,y,u,v=map(int,re.findall(r'\d+',el.get('bounds')))
        subprocess.run(['adb','shell','input','tap',str((x+u)//2),str((y+v)//2)],check=True)
        break
PY
sleep 3
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml >smoke/loadout.xml
grep -iq 'Classic' smoke/loadout.xml
adb exec-out screencap -p >smoke/loadout.png
adb shell input keyevent KEYCODE_BACK
sleep 2
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml | grep -i 'Roguelike' >smoke/return.xml
adb shell pidof "$pkg"
