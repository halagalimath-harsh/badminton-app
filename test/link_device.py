"""Runs on a virtual Android phone: does a tapped message link open the app, through the real page in Chrome? Usage: python3 test/link_device.py app.apk"""
import functools, http.server, subprocess, sys, threading, time
import xml.etree.ElementTree as ET
PKG, URL = 'com.halagalimath.dailybadminton', 'http://localhost:8099/#RGK5TVXV'
def adb(*a): return subprocess.run(['adb', *a], capture_output=True, text=True, timeout=300).stdout
sh = lambda c: adb('shell', c)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8099), functools.partial(Q, directory='docs')).serve_forever, daemon=True).start()
top = lambda: sh('dumpsys activity activities | grep -E "mResumedActivity|topResumedActivity"')
def texts():
    sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml'); x = sh('cat /sdcard/u.xml')
    try: r = [(n.get('text') or n.get('content-desc') or '', n.get('bounds')) for n in ET.fromstring(x[x.index('<?xml'):]).iter('node')]
    except Exception: return []
    no = next((b for t, b in r if t == 'No thanks'), None) # Chrome's own first-time pop-up
    if no: x1, y1, x2, y2 = map(int, no.replace('][', ',').strip('[]').split(',')); sh(f'input tap {(x1 + x2) // 2} {(y1 + y2) // 2}'); time.sleep(2); return []
    return r
def until(f, t=60):
    end = time.time() + t
    while time.time() < end:
        r = f()
        if r: return r
        time.sleep(2)
def check(name, good):
    print(('PASS ' if good else 'FAIL ') + name, flush=True)
    if not good: print(top(), [t for t, _ in texts() if t][:40]); sh('screencap -p /sdcard/s.png'); adb('pull', '/sdcard/s.png', 'link-fail.png'); raise SystemExit(1)
def follow(): sh('input keyevent 3'); time.sleep(2); sh(f"am start -a android.intent.action.VIEW -d '{URL}' com.android.chrome")
adb('wait-for-device'); adb('root'); time.sleep(3); adb('wait-for-device'); adb('reverse', 'tcp:8099', 'tcp:8099')
sh("echo '_ --disable-fre --no-first-run --no-default-browser-check' > /data/local/tmp/chrome-command-line; am set-debug-app --persistent com.android.chrome; settings put global hide_error_dialogs 1")
adb('uninstall', PKG); time.sleep(5); follow()
check('without the app, the page says how to get it', until(lambda: any('Not on your phone yet' in t for t, _ in texts())) and PKG not in top())
adb('install', '-r', sys.argv[1]); sh(f'pm grant {PKG} android.permission.POST_NOTIFICATIONS'); follow()
if until(lambda: PKG in top(), 20): print('the app opened by itself')
else:
    b = until(lambda: next((b for t, b in texts() if t == 'Open the app'), None)); check('the page shows the button', b)
    x1, y1, x2, y2 = map(int, b.replace('][', ',').strip('[]').split(',')); sh(f'input tap {(x1 + x2) // 2} {(y1 + y2) // 2}'); print('the button was tapped')
check('the message link opens the app', until(lambda: PKG in top(), 30)); sh('screencap -p /sdcard/s.png'); adb('pull', '/sdcard/s.png', 'link-app.png')
sh(f'am force-stop {PKG}; input keyevent 3'); sh("am start -a android.intent.action.VIEW -d 'dailybadminton://open/RGK5TVXV/history'"); check('the app accepts its own links', until(lambda: PKG in top(), 30))
adb('uninstall', PKG); print('LINKS PASSED')
