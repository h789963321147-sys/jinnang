#!/usr/bin/env python3
"""用真的瀏覽器檢查一遍。需要 playwright 和 Chrome：python3 tests/test.py [Chrome 的路徑]"""
import functools, http.server, itertools, json, os, shutil, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT); sys.dont_write_bytecode = True
import build
SHOTS = os.environ.get('SHOTS')
EXPORT = ("window.T_={metre,rhyme,tone,rhy,find,DB,SM,get PZ(){return PZ},get FY(){return FY},ME,tab,ezNew,ezWords,ezText,ezPut,get EZ(){return EZ}};\n")
tmp = tempfile.mkdtemp(); fails = []
def ok(name, good, note=''):
    print('通過' if good else '失敗', name, note if not good or note else ''); good or fails.append(name)
def serve(folder):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=folder)); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/'

open(tmp + '/test.html', 'w', encoding='utf8').write(build.page(False, extra=EXPORT))
def ready(pg):  # 頁面的安全規則不准 eval，所以自己等
    for _ in range(450):
        if pg.query_selector('#load').text_content() == '': return
        pg.wait_for_timeout(200)
    raise SystemExit('詩庫載入太久')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=(sys.argv[1:] or [shutil.which('google-chrome') or shutil.which('chromium')])[0], args=['--no-sandbox'])
    errs, net = [], []
    def open_(url, locale='zh-TW', w=1366, h=850, store=None):
        c = b.new_context(locale=locale, viewport={'width': w, 'height': h}); pg = c.new_page()
        if store is not None: c.add_init_script('if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("jinnang",' + json.dumps(json.dumps(store)) + ')}')
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('request', lambda r: net.append(r.url)); pg.goto(url); ready(pg); return pg
    shot = lambda pg, n, **k: SHOTS and (pg.wait_for_timeout(700), pg.screenshot(path=f'{SHOTS}/{n}.png', **k))

    # 1 平仄、押韻、題目
    pg = pg0 = open_('file://' + tmp + '/test.html')
    HASH = '()=>{let h=0;for(const s of [T_.DB.D,T_.DB.F])for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h}'
    ok('題目都合律', pg.evaluate("()=>T_.SM.pz.filter(p=>T_.metre([p[0],p[1].replace(/\\//g,'')]).sum>0).length") == 0)
    r = pg.evaluate("""()=>{let bad=[],n=0;for(let k=0;k<120;k++){T_.ezNew(k%2?7:5);let g=0;while(T_.EZ.rows.some(r=>r.s.some(s=>!s.w))&&g++<30){const [a,b]=T_.EZ.act,c=T_.ezWords(a,b);if(!c.length)break;T_.ezPut(c[Math.random()*Math.min(14,c.length)|0])}const L=T_.ezText();if(L.some(s=>s.length!==T_.EZ.n))continue;n++;const m=T_.metre(L),r=T_.rhyme(L);if(m.sum||r.bad.length||r.dup.length)bad.push(L.join('，'))}return [n,bad]}""")
    ok('簡單模式隨機填 120 首都合律押韻', r[0] > 110 and not r[1], str(r))
    same = pg.evaluate("""()=>{const t=['城闕輔三秦','風煙望五津','舉頭望明月','低頭思故鄉','兩個黃鸝鳴翠柳','一行白鷺上青天'],s=['城阙辅三秦','风烟望五津','举头望明月','低头思故乡','两个黄鹂鸣翠柳','一行白鹭上青天'];return t.map((x,i)=>{const a=T_.metre([x]).sum,c=T_.metre([s[i]]).sum,f=[T_.find(x),T_.find(s[i])].map(y=>JSON.stringify(y));return a===c&&f[0]===f[1]})}""")
    ok('簡體和繁體查出來一樣', all(same), str(same))
    unknown = pg.evaluate("()=>{const [a,b]=T_.SM.ts.map(x=>[...x]);return b.filter((c,i)=>T_.tone(a[i])&&T_.tone(a[i])!=='?'&&(!T_.tone(c)||T_.tone(c)==='?'))}")
    ok('簡體字都查得到平仄', not unknown, str(len(unknown)) + ''.join(unknown[:30]))

    # 2 用簡體中文的瀏覽器，真的用點的玩一輪
    pg = open_('file://' + ROOT + '/dist/jinnang.html', 'zh-CN'); shot(pg, 's0')
    ok('自動換成簡體', '拼句' in pg.inner_text('nav') and '写诗' in pg.inner_text('nav'), pg.inner_text('nav').replace('\n', ' '))
    for r in range(3):
        size = [len(x.query_selector_all('span')) for x in pg.query_selector_all('.tile')]; want = len(pg.query_selector_all('.slip.blank span'))
        for a in next(c for k in range(1, 8) for c in itertools.combinations(range(len(size)), k) if sum(size[a] for a in c) == want):
            pg.click(f'.tile[data-i="{a}"]')  # 挑字數剛好湊滿的詩箋
        pg.click('#open'); pg.wait_for_timeout(100)
        if r == 0: pg.click('#keep'); shot(pg, 's1')
        pg.click('#next')
    pg.click('nav [data-k=write]'); pg.wait_for_selector('.slot')
    for _ in range(30):
        if pg.query_selector('#zh'): break
        pg.query_selector_all('.chip.w')[0].click()
    ok('簡單模式填得完', pg.query_selector('#zh') is not None); shot(pg, 's2')
    pg.click('#zh'); pg.wait_for_timeout(900); ez = pg.input_value('#ta'); shot(pg, 's3', full_page=True)
    ok('帶進自己寫的那格', len(ez) > 20, ez.replace('\n', '／'))
    pg.fill('#ta', '千山鸟飞绝\n万径人踪灭'); pg.wait_for_timeout(900); t = pg.inner_text('main'); ok('簡體寫的句子認得出古人', '柳宗元' in t, t[:300])
    pg.click('nav [data-k=fly]'); pg.wait_for_timeout(200)
    pg.query_selector_all('#fly button[data-c], .tile[data-c]'); [x for x in pg.query_selector_all('[data-c]') if x.is_visible() and x.inner_text() == '云'][:1] and [x for x in pg.query_selector_all('[data-c]') if x.is_visible() and x.inner_text() == '云'][0].click()
    pg.fill('#fi', '黄河远上白云间'); pg.press('#fi', 'Enter'); pg.wait_for_timeout(400); m = pg.inner_text('#fly') if pg.query_selector('#fly') else pg.inner_text('main'); shot(pg, 's4')
    ok('飛花令認得簡體', '王之涣' in m, m[:400])
    pg.click('nav [data-k=bagp]'); shot(pg, 's5'); pg.click('#hans'); ready(pg); ok('可以改回繁體', '寫詩' in pg.inner_text('nav')); 
    pg.reload(); ready(pg); ok('重開記得選擇', '寫詩' in pg.inner_text('nav')); shot(pg, 's6', full_page=True)
    for k in ('fly', 'bagp', 'write'): pg.click(f'nav [data-k={k}]')
    for l, box in (('easy', '#ezb'), ('hard', '#ta'), ('easy', '.slot'), ('hard', '#ta')): pg.click(f'#lv [data-l={l}]'); ok('玩過飛花令再切換 ' + l, pg.query_selector(box).is_visible())
    ok('離線版沒有連到任何地方', all(u.startswith(('file:', 'data:')) for u in net), str([u for u in net if not u.startswith(('file:', 'data:'))][:3]))

    c = b.new_context(); c.add_init_script('delete window.DecompressionStream'); o = c.new_page(); o.on('pageerror', lambda e: errs.append('舊瀏覽器 ' + str(e))); o.goto('file://' + tmp + '/test.html'); ready(o)
    ok('舊瀏覽器自己解壓縮，內容一樣', o.evaluate("()=>T_.DB.ready&&T_.DB.D.length") == pg0.evaluate("()=>T_.DB.D.length") and o.evaluate(HASH) == pg0.evaluate(HASH)); c.close()
    c = b.new_context(java_script_enabled=False); o = c.new_page(); o.goto('file://' + ROOT + '/dist/jinnang.html'); ok('程式沒執行時有說明', o.is_visible('#wait')); SHOTS and o.screenshot(path=f'{SHOTS}/s8.png'); c.close()

    # 3 防護
    X = '<img src=x onerror="window.HACK=1"><script>window.HACK=1</script>'
    bad = dict(kept=[dict(text=X, by=X, me=1), 5, None, dict(text=9)], seen=['a', -1, 1e9, X], best={X: 9, '月': X}, draft=X, lv=X, sc=X, __proto__=dict(a=1))
    pg = open_('file://' + ROOT + '/dist/jinnang.html', store=bad)
    for k in ('bagp', 'fly', 'write', 'puzzle'):
        e = pg.query_selector(f'nav [data-k={k}]'); e and e.click(); pg.wait_for_timeout(200)
    pg.click('nav [data-k=write]'); pg.click('#lv [data-l=hard]'); pg.fill('#ta', X); pg.wait_for_timeout(900)
    pg.click('nav [data-k=fly]'); pg.fill('#fi', X); pg.press('#fi', 'Enter'); pg.wait_for_timeout(300)
    ok('塞進存檔和輸入框的程式不會執行', pg.evaluate('window.HACK') is None and pg.query_selector('main img[src=x], main script') is None)
    n = len(errs); pg.evaluate("()=>{const s=document.createElement('script');s.textContent='window.HACK=2';document.body.append(s);const d=document.createElement('div');d.innerHTML='<img src=data:, onerror=\"window.HACK=3\">';document.body.append(d)}"); pg.wait_for_timeout(300)
    ok('硬插進頁面的程式被擋下', pg.evaluate('window.HACK') is None)
    ok('不准往外連線', pg.evaluate("()=>fetch('https://example.com/').then(()=>1,()=>0)") == 0); del errs[n:]
    for v in ('null', '[]', '"x"', '{', '{"kept":{},"seen":5,"best":[],"draft":{}}'):
        c = b.new_context(); c.add_init_script('localStorage.setItem("jinnang",' + json.dumps(v) + ')'); q = c.new_page(); q.on('pageerror', lambda e: errs.append('壞存檔 ' + str(e))); q.goto('file://' + ROOT + '/dist/jinnang.html'); ready(q); c.close()
    ok('壞掉的存檔不影響打開', not errs, str(errs[:3]))

    # 4 網站版
    url = serve(ROOT + '/docs'); net.clear(); pg = open_(url); pg.click('nav [data-k=fly]'); ok('網站版能載入詩庫', True); ok('網站版只連自己', all(u.startswith((url, 'data:', 'blob:')) for u in net), str(net[:4]))
    shutil.copytree(ROOT + '/docs', tmp + '/bad'); f = open(tmp + '/bad/poems2.txt', 'r+b'); f.seek(-400, 2); f.write(b'AAAA'); f.close()
    q = b.new_page(); q.goto(serve(tmp + '/bad')); q.wait_for_timeout(12000); s = q.inner_text('#load'); ok('詩庫被換掉就不載入', '沒有載完' in s, s)

    # 5 手機寬度
    m = open_('file://' + ROOT + '/dist/jinnang.html', 'zh-CN', 390, 844)
    for k in ('write', 'fly', 'bagp'): m.click(f'nav [data-k={k}]'); m.wait_for_timeout(200); ok('手機不會左右捲 ' + k, m.evaluate('document.documentElement.scrollWidth') <= 390)
    m.evaluate('scrollTo(0,1e6)'); shot(m, 's7'); ok('沒有任何錯誤訊息', not errs, str(errs[:5])); b.close()
shutil.rmtree(tmp); print('全部通過' if not fails else '有問題：' + '、'.join(fails)); sys.exit(bool(fails))
