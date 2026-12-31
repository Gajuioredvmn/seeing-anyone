# python3 ev.py page js out w h [scale]
import sys; from playwright.sync_api import sync_playwright as P
pg,js,out,w,h=sys.argv[1:6]; s=float(sys.argv[6]) if len(sys.argv)>6 else 1
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport=dict(width=int(w),height=int(h)),device_scale_factor=s)
    g.on('console',lambda m:print('LOG',m.text[:400])); g.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    g.goto('http://127.0.0.1:8123/'+pg); g.wait_for_function('window.ready',timeout=15000); r=g.evaluate(open(js).read() if js.endswith('.js') else js); 
    if r is not None: print(r)
    g.screenshot(path=out); b.close()
