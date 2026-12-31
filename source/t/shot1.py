import sys; from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport=dict(width=int(sys.argv[3]),height=int(sys.argv[4]))); g.goto('http://127.0.0.1:8123/'+sys.argv[1]); g.wait_for_timeout(700); g.screenshot(path=sys.argv[2]); b.close()
