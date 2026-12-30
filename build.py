#!/usr/bin/env python3
"""把 src/ 和 data/ 組成可以玩的網頁。只需要 Python 3，不用裝別的東西。

  python3 build.py            產生 dist/jinnang.html（單一檔案，離線可玩）和 docs/（放網站用）
"""
import base64, hashlib, json, os, re

AUTHOR = '紫蓮樺'      # 作者名字，改這裡就好（LICENSE 和 README 也有）

rd = lambda p: open(p, encoding='utf8').read()
def wr(p, s):
    if os.path.dirname(p): os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf8', newline='\n') as f: f.write(s)
sha = lambda s: 'sha256-' + base64.b64encode(hashlib.sha256(s.encode('utf8')).digest()).decode()

os.chdir(os.path.dirname(os.path.abspath(__file__)))
html, small = rd('src/page.html'), rd('data/small.json')
PARTS = [f'poems{i}.txt' for i in (1, 2, 3, 4)]
parts = [rd('docs/' + p) for p in PARTS]; big = ''.join(parts)
js = ''.join(rd(f'src/{f}.js') + '\n' for f in ('art', 'core', 'ui'))
font = base64.b64encode(open('docs/font.woff2', 'rb').read()).decode()
notice = '<!--\n錦囊，作者 ' + AUTHOR + '\n\n' + re.sub('-{2,}', '—', rd('LICENSE') + '\n' + rd('THIRD_PARTY.md')) + '\n-->'

html = (html.replace('/*AUTHOR*/', AUTHOR).replace('<!--LICENSE-->', notice).replace('/*SMALL*/', small).replace('/*JS*/', js))

LOCAL = "const getBig=async()=>{const e=document.getElementById('big'),t=JSON.parse(e.textContent);e.remove();return t};"
# 連線不穩時，斷掉的那一份會自己重抓，最多四次
WEB = ("const getBig=async f=>{let n=0;const one=async([u,h],k)=>{let m=0;try{const r=await fetch(u,h?{integrity:h}:{});if(!r.ok)throw 1;"
       "const R=r.body.getReader(),c=[];for(;;){const{done,value}=await R.read();if(done)break;c.push(value);m+=value.length;n+=value.length;f(Math.min(99,Math.round(n/%d*100)))}"
       "return new Blob(c).text()}catch(e){n-=m;if(k>2)throw e;await new Promise(r=>setTimeout(r,800*(k+1)));return one([u,h],k+1)}};"
       "return JSON.parse((await Promise.all(%s.map(x=>one(x,0)))).join(''))};")

def page(web, csp=True, extra=''):
    # 每一份詩庫都附上指紋，內容不對瀏覽器就不收
    get = WEB % (len(big.encode()), json.dumps([[p, sha(t) if csp else ''] for p, t in zip(PARTS, parts)])) if web else LOCAL
    # 網站版把字型分開放，網頁本身就很小，國外連線慢也能先打開
    url = 'font.woff2' if web and csp else 'data:font/woff2;base64,' + font
    s = html.replace('/*FONTS*/', "@font-face{font-family:Zq;src:url(%s) format('woff2');font-display:swap}" % url).replace('/*GET*/', get)
    if extra: i = s.rindex('}\n</script>'); s = s[:i] + extra + s[i:]
    code = s[s.rindex('<script>') + 8:s.rindex('</script>')]
    # 只准執行這一段程式，其他插進來的一律不跑；除了同一個網站的字型和詩庫，不准連到任何地方
    rule = ("default-src 'none'; script-src '%s'; style-src 'unsafe-inline'; font-src %s; img-src data:; connect-src %s; base-uri 'none'; form-action 'none'"
            % (sha(code), "'self'" if web else 'data:', "'self'" if web else "'none'"))
    s = s.replace('<!--CSP-->', '<meta http-equiv="Content-Security-Policy" content="%s">' % rule if csp else '')
    if csp: s = re.sub(r'<meta name="claude:[^>]*>\n', '', s)
    return s.replace('<!--BIG-->', '' if web else '<script type="application/json" id="big">' + big + '</script>')

if __name__ == '__main__':
    wr('dist/jinnang.html', page(False)); wr('docs/index.html', page(True)); wr('docs/.nojekyll', '')
    names = ['dist/jinnang.html', 'docs/index.html', 'docs/font.woff2'] + ['docs/' + p for p in PARTS]
    wr('SHA256SUMS.txt', ''.join(hashlib.sha256(open(n, 'rb').read()).hexdigest() + '  ' + n + '\n' for n in names))
    for n in names: print(n, round(os.path.getsize(n) / 1e6, 2), 'MB')
