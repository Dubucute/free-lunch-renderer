import asyncio, base64, json, os, subprocess, sys, time, urllib.request
from pathlib import Path
import websockets

ROOT = Path('.').resolve()
HTML_PATH = ROOT / 'taho_render_offline.html'
OUT_DIR = Path(sys.argv[1])
OUT_DIR.mkdir(parents=True, exist_ok=True)
FPS = float(sys.argv[2])
START_IDX = int(sys.argv[3])
END_IDX = int(sys.argv[4])
PORT = int(os.environ.get('CDP_PORT', '9333'))
W, H = 540, 960

CHROME_BIN = os.environ.get('CHROME_BIN', '/usr/bin/chromium')
if not Path(CHROME_BIN).exists():
    for cand in ('/usr/bin/google-chrome', '/usr/bin/chromium-browser'):
        if Path(cand).exists():
            CHROME_BIN = cand
            break

class CDPClient:
    def __init__(self, ws):
        self.ws = ws
        self.mid = 0
    async def send(self, method, params=None):
        self.mid += 1
        cid = self.mid
        await self.ws.send(json.dumps({'id': cid, 'method': method, 'params': params or {}}))
        while True:
            msg = json.loads(await self.ws.recv())
            if msg.get('id') == cid:
                if 'error' in msg:
                    raise RuntimeError(msg['error'])
                return msg.get('result', {})

def start_chrome(port):
    proc = subprocess.Popen([
        CHROME_BIN,
        '--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
        '--disable-dev-shm-usage', '--allow-file-access-from-files',
        '--use-gl=angle', '--use-angle=swiftshader-webgl',
        '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
        f'--remote-debugging-port={port}', f'--window-size={W},{H}', 'about:blank',
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=1) as r:
                for tab in json.loads(r.read().decode()):
                    if tab.get('type') == 'page' and 'webSocketDebuggerUrl' in tab:
                        return proc, tab['webSocketDebuggerUrl']
        except Exception:
            time.sleep(0.25)
    proc.terminate()
    raise RuntimeError('Chromium CDP failed to start')

async def main():
    proc, ws_url = start_chrome(PORT)
    try:
        async with websockets.connect(ws_url, max_size=20*1024*1024) as ws:
            cdp = CDPClient(ws)
            await cdp.send('Runtime.enable')
            await cdp.send('Page.enable')
            await cdp.send('Emulation.setDeviceMetricsOverride', {
                'width': W, 'height': H, 'deviceScaleFactor': 1, 'mobile': False
            })
            await cdp.send('Page.navigate', {'url': f'file://{HTML_PATH}'})
            for _ in range(90):
                res = await cdp.send('Runtime.evaluate', {'expression': 'typeof window.__renderFrameAt === "function"', 'returnByValue': True})
                if res.get('result', {}).get('value') is True:
                    break
                await asyncio.sleep(0.25)
            else:
                raise RuntimeError('window.__renderFrameAt never became available')
            await cdp.send('Runtime.evaluate', {'expression': 'document.getElementById("hud").style.display="none";'})
            t0 = time.time()
            for i in range(START_IDX, END_IDX):
                t = i / FPS
                await cdp.send('Runtime.evaluate', {'expression': f'window.__renderFrameAt({t:.4f});'})
                shot = await cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 90})
                (OUT_DIR / f'f{i:05d}.jpg').write_bytes(base64.b64decode(shot['data']))
                if (i - START_IDX + 1) % 30 == 0:
                    print(f'[{START_IDX}..{END_IDX}] {i - START_IDX + 1}/{END_IDX - START_IDX} frames ({time.time()-t0:.1f}s)', flush=True)
            print(f'DONE {START_IDX}..{END_IDX} in {time.time()-t0:.1f}s', flush=True)
    finally:
        proc.terminate()
        proc.wait(timeout=5)

asyncio.run(main())
