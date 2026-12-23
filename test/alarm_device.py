"""Runs on a virtual Android phone: does the alarm really ring? Usage: python3 test/alarm_device.py app.apk"""
import base64, re, subprocess, sys, time
import xml.etree.ElementTree as ET
PKG = 'com.halagalimath.dailybadminton'
def adb(*a, ok=True, t=90):
    r = subprocess.run(['adb', *a], capture_output=True, text=True, timeout=t)
    if ok and r.returncode: raise SystemExit(f'adb {a} failed: {r.stdout} {r.stderr}')
    return r.stdout
sh = lambda c, **k: adb('shell', c, **k)
def screen():
    for _ in range(8):
        sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml', ok=False); x = sh('cat /sdcard/u.xml', ok=False)
        try: return ET.fromstring(x[x.index('<?xml'):])
        except Exception: time.sleep(2)
    raise SystemExit('screen could not be read')
def find(key, wait=40):
    end = time.time() + wait; tries = 0
    while time.time() < end:
        nodes = list(screen().iter('node')); w = [n for n in nodes if n.get('text') == 'Close app']
        if w and tries < 4: # the virtual phone's own home screen froze: close it
            tries += 1; b = list(map(int, re.findall(r'\d+', w[0].get('bounds')))); sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(6); sh(start); time.sleep(5); end = time.time() + wait; continue
        for n in nodes:
            if n.get('resource-id') == key or n.get('text') == key or n.get('content-desc') == key:
                b = list(map(int, re.findall(r'\d+', n.get('bounds')))); return (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
        time.sleep(1)
    print('ON SCREEN:', [n.get('text') for n in screen().iter('node') if n.get('text')][:40]); shot('missing'); raise SystemExit(f'not found: {key}')
def tap(key): x, y = find(key); sh(f'input tap {x} {y}'); time.sleep(1.5)
def shot(name):
    sh('screencap -p /sdcard/s.png'); adb('pull', '/sdcard/s.png', f'{name}.png')
def alarms():
    d = sh('dumpsys alarm'); return sorted({m for m in re.findall(r'triggerTime=([\d-]+ [\d:]+)', '\n'.join(b for b in d.split('Alarm{') if PKG in b[:400] or 'wakealarm' in b[:900]))} | {m for m in re.findall(r'origWhen=([\d-]+ [\d:]+)', '\n'.join(b for b in re.split(r'\n\s+(?=RTC_WAKEUP|ELAPSED)', d) if 'wakealarm.FIRE' in b))})
def ringing():
    a = sh('dumpsys audio')
    note = any(PKG in l and ('|7001|' in l or '|7004|' in l) for l in sh('cmd notification list', ok=False).splitlines())
    loud = any('USAGE_ALARM' in l and 'state:started' in l for l in a.splitlines())
    return note, loud
def soon(want=True, t=45):
    end = time.time() + t; r = ringing()
    while (not all(r) if want else any(r)) and time.time() < end: time.sleep(2); r = ringing()
    return r
def check(name, good, more=''):
    print(('PASS ' if good else 'FAIL ') + name, more, flush=True)
    if not good: shot('fail'); print([l.strip()[:200] for l in sh('dumpsys audio').splitlines() if 'piid' in l][-12:]); print('\n'.join(l for l in sh('logcat -d -t 3000').splitlines() if any(k in l for k in ('WakeAlarm', 'RingService', 'wakealarm', 'AndroidRuntime', 'ForegroundService')))[-5000:]); raise SystemExit(1)

adb('root', ok=False); time.sleep(3); adb('wait-for-device')
sdk = int(sh('getprop ro.build.version.sdk')); print('Android API', sdk)
sh('cmd alarm set-timezone Asia/Kolkata', ok=False); sh('setprop persist.sys.timezone Asia/Kolkata', ok=False); sh('settings put global auto_time 0')
sh('date 122318002026.00', ok=False); sh('cmd media_session volume --stream 4 --set 5', ok=False)
adb('install', '-r', sys.argv[1], t=300)
if sdk >= 33: sh(f'pm grant {PKG} android.permission.POST_NOTIFICATIONS')
sh('settings put global hide_error_dialogs 1', ok=False) # no pop-ups about the slow virtual phone itself
time.sleep(20)
start = f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'
sh(start); find('tab-me'); time.sleep(6); tap('tab-me'); tap('togroup'); tap('toplan'); tap('saveplan'); time.sleep(4)
a = alarms(); check('alarm is set for the next playing day', any(x.endswith('06:00:00') or ' 06:00:00' in x for x in a), a[:4])

sh('input keyevent 3'); q = sh('date +%m%d%Y').strip(); sh(f'date {q[:4]}2029{q[4:]}.40'); time.sleep(30)
t0 = time.time()
for _ in range(120):
    n = sh('dumpsys notification --noredact')
    if 'Are you coming tomorrow?' in n: break
    time.sleep(3)
check('evening question arrives', 'Are you coming tomorrow?' in n, f'{round(time.time() - t0)} s after the first look, ' + sh('date').strip())
sh('cmd statusbar expand-notifications'); time.sleep(2); shot('question'); tap('Yes, I\u2019m coming'); time.sleep(4); check('tapping Yes opens the app', PKG in sh('dumpsys activity activities | grep -E "mResumedActivity|topResumedActivity"'))
tap('tab-me'); tap('towake'); find('testalarm'); time.sleep(3); tap('testalarm'); shot('tapped'); print('after the tap:', [n.get('text') for n in screen().iter('node') if 'ing' in (n.get('text') or '')], alarms()[:2]); sh('input keyevent 26'); time.sleep(8); r = soon()
check('test alarm rings with the screen locked', all(r), r); time.sleep(25)
check('it keeps ringing until stopped', all(ringing()), ringing()); sh('input keyevent 224'); time.sleep(2); shot('locked')
sh('wm dismiss-keyguard'); time.sleep(3); shot('app')
sh('cmd statusbar expand-notifications'); time.sleep(2); shot('ring')
stop = next((k for k in ('Stop', 'STOP') if any(n.get('text') == k or n.get('content-desc') == k for n in screen().iter('node'))), 'Stop'); tap(stop); time.sleep(2)
r = soon(False, 10); check('Stop silences it', not any(r), r); sh('cmd statusbar collapse')

adb('reboot'); adb('wait-for-device', t=300)
for _ in range(90):
    if sh('getprop sys.boot_completed', ok=False).strip() == '1': break
    time.sleep(2)
time.sleep(35); adb('root', ok=False); time.sleep(3); adb('wait-for-device'); sh('wm dismiss-keyguard', ok=False)
sh('cmd alarm set-timezone Asia/Kolkata', ok=False); sh('setprop persist.sys.timezone Asia/Kolkata', ok=False); time.sleep(4)
a = alarms(); check('alarm is still set after a restart', any('06:00:00' in x for x in a), a[:4])

day = min(x for x in a if '06:00:00' in x).split()[0].split('-'); y, m, d = day if len(day) == 3 else ('2026', *day)
sh('settings put global auto_time 0'); sh(f'date {m}{d}0559{y}.40'); sh('input keyevent 223'); time.sleep(20); r = soon(t=60)
check('real morning alarm rings at 6:00, app closed, phone restarted', all(r), sh('date').strip())
sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(4); sh(start); time.sleep(4); shot('stop-screen'); tap('ringlater'); time.sleep(2)
r = soon(False, 10); check('5 more minutes silences it', not any(r), r); check('and rings again later', any('06:0' in x and '06:00:00' not in x for x in alarms()), alarms()[:3])
print('ALL PASSED')
