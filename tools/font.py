# 從朱雀仿宋取出用得到的字。先到 https://github.com/TrionesType/zhuque/releases 下載字型，
# 再執行：python3 tools/font.py ZhuqueFangsong-Regular.ttf（需要 fonttools、brotli、opencc-python-reimplemented）
import sys,re,json,subprocess,os,opencc
from fontTools.ttLib import TTFont
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..') if not os.path.isabs(sys.argv[1]) else None
root=os.path.dirname(os.path.abspath(__file__))+'/../'; rd=lambda p:open(root+p,encoding='utf8').read()
d=json.loads(rd('data/small.json')); ui=rd('src/page.html')+rd('src/ui.js')+rd('src/core.js')
must=set(re.sub(r'[\x00-\x1f]','',ui+json.dumps(d['pz'],ensure_ascii=False)+''.join(d['top'])))|set(rd('data/common_chars.txt'))|set('紫蓮樺')
cs=opencc.OpenCC('t2s'); ch=must|{x for c in must for x in cs.convert(c)}|set('，。、；：？！「」『』《》〈〉（）…＿／・')
open('/tmp/jn_chars.txt','w',encoding='utf8').write(''.join(sorted(ch)))
subprocess.run(['pyftsubset',sys.argv[1],'--text-file=/tmp/jn_chars.txt','--flavor=woff2','--output-file='+root+'docs/font.woff2'],check=True)
cm=TTFont(sys.argv[1]).getBestCmap(); print(len(ch),'字，字型裡沒有的',sum(1 for c in ch if ord(c)>32 and ord(c) not in cm),os.path.getsize(root+'docs/font.woff2')//1024,'KB')
