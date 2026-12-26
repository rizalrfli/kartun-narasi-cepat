import os, shutil
def buka(p, scale):
    """Buka hasil/2_ANIMASI.html di Chrome tanpa jendela. Linux tanpa GPU memakai SwiftShader; Windows dan macOS memakai Chrome/Edge yang terpasang beserta GPU-nya."""
    linux = os.name == 'posix' and os.uname().sysname == 'Linux'; b = None
    if linux:
        exe = next((e for e in ('/usr/bin/google-chrome', shutil.which('chromium') or '', shutil.which('google-chrome') or '') if e and os.path.exists(e)), None)
        b = p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    else:
        for ch in ('chrome', 'msedge', None):
            try: b = p.chromium.launch(channel=ch, args=['--ignore-gpu-blocklist', '--enable-gpu']); break
            except Exception as e: galat = e
        if not b: raise SystemExit('Chrome atau Edge tidak ditemukan. Pasang salah satunya, atau jalankan: python -m playwright install chromium')
    pg = b.new_page(); pg.set_default_timeout(0); pg.on('pageerror', lambda e: print('GALAT', str(e)[:900])); pg.add_init_script('window.__HEADLESS=1')
    from pathlib import Path
    pg.goto(Path('hasil/2_ANIMASI.html').resolve().as_uri())
    pg.evaluate("async s=>{const c=document.createElement('canvas');const vo=window.VO?await KARTUN.loadVO(KARTUN.lines):null;window.V=vo;window.A=await KARTUN.boot(c,{scale:s,vo,total:vo?vo.total:60});window.C=c}", scale)
    return pg
