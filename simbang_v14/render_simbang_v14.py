import argparse, asyncio, base64, json, os, subprocess, sys, time, urllib.request
from pathlib import Path
import websockets

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--html', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--start-frame', type=int, required=True)
    ap.add_argument('--end-frame', type=int, required=True)
    ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--width', type=int, default=540)
    ap.add_argument('--height', type=int, default=960)
    args = ap.parse_args()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    html_abs = Path(args.html).resolve()
    frames_dir = out_path.parent / f'_frames_{args.start_frame}_{args.end_frame}'
    frames_dir.mkdir(parents=True, exist_ok=True)

    chrome = None
    for c in ['chromium', 'chromium-browser', 'google-chrome']:
        if subprocess.call(['which', c], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) == 0:
            chrome = c; break
    if not chrome:
        raise RuntimeError('No Chromium binary found')

    port = 9222 + (args.start_frame % 40)
    proc = subprocess.Popen([
        chrome, '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
        '--allow-file-access-from-files',
        '--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-webgl',
        '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
        f'--window-size={args.width},{args.height}',
        f'--user-data-dir=/tmp/chr_{args.start_frame}',
        f'--remote-debugging-port={port}', 'about:blank'
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    for _ in range(60):
        try:
            tabs = json.loads(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list').read())
            if tabs: break
        except Exception: time.sleep(0.25)

    async def run():
        async with websockets.connect(tabs[0]['webSocketDebuggerUrl'], max_size=50*1024*1024) as ws:
            mid = 0
            async def send(m, p=None):
                nonlocal mid
                mid += 1
                await ws.send(json.dumps({'id': mid, 'method': m, 'params': p or {}}))
                while True:
                    r = json.loads(await ws.recv())
                    if r.get('id') == mid: return r.get('result', {})

            await send('Page.enable')
            await send('Runtime.enable')
            await send('Emulation.setDeviceMetricsOverride', {
                'width': args.width, 'height': args.height, 'deviceScaleFactor': 1, 'mobile': False
            })
            await send('Page.addScriptToEvaluateOnNewDocument', {'source': 'window.__CAPTURE_MODE__ = true;'})
            await send('Page.navigate', {'url': f'file://{html_abs}'})

            for _ in range(90):
                r = await send('Runtime.evaluate', {'expression': 'typeof window.__renderFrameAt === "function"', 'returnByValue': True})
                if r.get('result', {}).get('value') is True: break
                await asyncio.sleep(0.2)

            await send('Runtime.evaluate', {'expression': 'const h = document.getElementById("hud"); if (h) h.style.display = "none";'})

            total = args.end_frame - args.start_frame
            for idx, f in enumerate(range(args.start_frame, args.end_frame)):
                t = f / float(args.fps)
                await send('Runtime.evaluate', {'expression': f'window.__renderFrameAt({t:.5f}); true;', 'awaitPromise': False})
                shot = await send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 90})
                (frames_dir / f'{idx:06d}.jpg').write_bytes(base64.b64decode(shot['data']))
                if idx % 30 == 0:
                    print(f'[{args.start_frame}-{args.end_frame}] {idx}/{total} (t={t:.2f}s)', flush=True)

    try:
        asyncio.run(run())
    finally:
        proc.terminate()

    subprocess.check_call([
        'ffmpeg', '-y', '-framerate', str(args.fps),
        '-i', str(frames_dir / '%06d.jpg'),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
        str(out_path)
    ])
    print('Wrote chunk:', out_path, out_path.stat().st_size, 'bytes')

if __name__ == '__main__':
    main()
