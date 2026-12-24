import sys,base64,os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
jobs=dict(a.split('=',1) for a in sys.argv[1:])
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,channel='chromium',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('console',lambda m:print('log',m.text[:300]));pg.on('pageerror',lambda e:print('ERR',e))
    def h(r):
        f=r.request.url.split('/')[-1].split('?')[0]
        fp=os.path.join(D,f)
        if not os.path.exists(fp): return r.fulfill(status=404,body='')
        r.fulfill(body=open(fp,'rb').read(),content_type='text/html' if f.endswith('html') else 'text/javascript')
    pg.route('http://bake.test/**',h);pg.goto('http://bake.test/bake.html');pg.wait_for_function('window.ready',timeout=30000)
    for n,js in jobs.items():
        d=pg.evaluate(js);open(os.path.join(D,n+'.png'),'wb').write(base64.b64decode(d.split(',')[1]));print(n,'ok')
    b.close()
