// ---------- 介面 ----------
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL=[['#b3263e','#fff'],['#f2a9ae','#33212a'],['#f0805a','#33212a'],['#f3c63f','#33212a'],['#1f5673','#fff'],['#8fc1d4','#33212a'],['#2f6b4f','#fff'],['#a9cf9b','#33212a'],['#4fa08b','#33212a'],['#dfe6ec','#33212a']];
const st=(i)=>{const c=COL[i%10];return`--c:${c[0]};--t:${c[1]}`};
document.getElementById('wait').remove();
// 存在瀏覽器裡的東西也可能被改過，讀進來先檢查型別和長度，不對的就丟掉
let ME={kept:[],seen:[],best:{},draft:'',lv:'easy'};
{const S=(x,n)=>typeof x==='string'?x.slice(0,n):'';let m={};try{m=JSON.parse(localStorage.getItem('jinnang'))||{}}catch(e){}
 if(Array.isArray(m.kept))ME.kept=m.kept.filter(k=>k&&typeof k.text==='string').slice(0,2000).map(k=>({text:S(k.text,400),by:S(k.by,60),...(k.me?{me:1}:{})}));
 if(Array.isArray(m.seen))ME.seen=m.seen.filter(i=>Number.isInteger(i)&&i>=0&&i<SM.pz.length);
 if(m.best&&typeof m.best==='object')for(const k of Object.keys(m.best).slice(0,500))if(HZ.test(k)&&[...k].length===1&&Number.isInteger(m.best[k]))ME.best[k]=m.best[k];
 ME.draft=S(m.draft,600);if(m.lv==='hard')ME.lv='hard';ME.sc=typeof m.sc==='boolean'?m.sc:/^zh-(cn|sg|hans)/i.test(navigator.language||'')}
// 简体显示：只換畫面上的字，比對和平仄照舊用繁體算
const TS=new Map([...SM.ts[0]].map((c,i)=>[c,[...SM.ts[1]][i]])),zh=s=>ME.sc?[...s].map(c=>TS.get(c)||c).join(''):s;
const save=()=>{try{localStorage.setItem('jinnang',JSON.stringify(ME))}catch(e){}$('#bagn').textContent=ME.kept.length};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const slip=(s,i,cls='',mk)=>`<div class="slip ${cls}" style="${st(i)}">${[...s].map((c,k)=>`<span class="${mk&&mk[k]?'hit':''}">${esc(c)}</span>`).join('')}</div>`;
const keep=(o,b)=>{if(!ME.kept.some(x=>x.text===o.text)){ME.kept.unshift(o);save();const g=$('#bag');g.classList.remove('jump');void g.getBoundingClientRect();g.classList.add('jump')}if(b){b.textContent='已經在錦囊裡';b.disabled=true}};
function tab(k){$$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));$$('main>section').forEach(s=>s.hidden=s.id!==k);document.body.classList.toggle('slim',k!=='play');if(k==='bagp')drawBag();if(k==='write')level(ME.lv||'easy');if(k==='fly')flyDraw()}

// 拼句
let RD,PZ;
function round(){const un=SM.pz.map((_,i)=>i).filter(i=>!ME.seen.includes(i));let p=shuf(un);if(p.length<10){ME.seen=[];p=[...p,...shuf(SM.pz.map((_,i)=>i).filter(i=>!p.includes(i)))]}const f=p.filter(i=>SM.pz[i][0].length===5),s=p.filter(i=>SM.pz[i][0].length===7);RD={q:[...f.slice(0,5),...s.slice(0,10-Math.min(5,f.length))].slice(0,10),i:0,sc:[]};deal()}
function deal(){if(RD.i>=RD.q.length)return done();const p=SM.pz[RD.q[RD.i]],seg=p[1].split('/');PZ={up:p[0],seg,low:seg.join(''),by:p[3],ti:p[4],dy:p[5],bk:p[6],note:p[7],rh:p[8],put:[],tone:PZ&&PZ.tone,tl:shuf([...seg,...p[2].split(' ')]).map((w,i)=>({w,c:(i*3+RD.i)%10}))};drawPz()}
function drawPz(){const n=PZ.up.length,cur=PZ.put.map(i=>PZ.tl[i].w).join(''),left=n-cur.length,g=[...PZ.up];
 const cell=[...Array(n)].map((_,i)=>`<span>${cur[i]?esc(cur[i]):''}</span>`).join('');
 $('#pz').innerHTML=`<div class="top"><p><b>第 ${RD.i+1} 張</b>，共 ${RD.q.length} 張</p><p>這句押「${PZ.rh}」韻</p></div><div class="desk"><div class="pair">${slip(PZ.up,RD.i+4,'big')}<div class="slip big blank" aria-label="你拼的下句：${cur||'空的'}">${cell}</div></div>
 <div class="side"><p class="lead">右邊是古人的上句。用下面的詩箋，拼出你覺得最好的下句。</p><div class="tiles">${PZ.tl.map((t,i)=>{const on=PZ.put.includes(i);return`<button class="tile ${on?'on':''}" data-i="${i}" style="${st(t.c)}" ${!on&&t.w.length>left?'disabled':''} aria-pressed="${on}">${[...t.w].map(c=>`<span>${c}${PZ.tone?`<small>${{p:'平',z:'仄',b:'兩讀','?':''}[tone(c)]}</small>`:''}</span>`).join('')}</button>`}).join('')}</div>
 <div class="acts"><button class="go" id="open" ${left?'disabled':''}>翻開古人的</button><button id="undo" ${PZ.put.length?'':'disabled'}>退一張</button><button id="tn">${PZ.tone?'藏起平仄':'看平仄'}</button></div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,k=PZ.put.indexOf(i);k>=0?PZ.put.splice(k,1):PZ.put.push(i);drawPz()});$('#undo').onclick=()=>{PZ.put.pop();drawPz()};$('#tn').onclick=()=>{PZ.tone=!PZ.tone;drawPz()};$('#open').onclick=reveal}
function judge(up,s,rh){const n=s.length;let ok=true;for(let i=1;i<n;i+=2){const t=tone(up[i]);if(t==='p'||t==='z')if(!fit(s[i],inv(t)))ok=false}return{pz:ok&&fit(s[n-1],'p'),yun:rhy(s[n-1]).includes(GN.indexOf(rh))}}
function reveal(){const s=PZ.put.map(i=>PZ.tl[i].w).join(''),n=s.length,hit=[...s].map((c,i)=>c===PZ.low[i]),m=hit.filter(Boolean).length,j=judge(PZ.up,s,PZ.rh),sc=m===n?100:Math.round(66*m/n)+(j.pz?17:0)+(j.yun?17:0);RD.sc.push(sc);ME.seen.push(RD.q[RD.i]);save();
 const say=m===n?'跟古人想到一起了':m>=n*.6?'很接近，中間差了一念':j.pz&&j.yun?'你走了另一條路，而且走得通':j.yun?'韻押上了，平仄還要再順一下':'這次和古人離得比較遠';
 const col=(RD.i*3+7)%10;
 $('#pz').innerHTML=`<div class="top"><p><b>第 ${RD.i+1} 張</b>，共 ${RD.q.length} 張</p><p>押「${PZ.rh}」韻</p></div><div class="desk"><div class="pair three">${slip(PZ.up,RD.i+4,'big')}<figure>${slip(PZ.low,3,'big flip',hit)}<figcaption>古人</figcaption></figure><figure>${slip(s,9,'big',hit)}<figcaption>你</figcaption></figure></div>
 <div class="side"><div class="score"><strong>${sc}</strong><div><h2>${say}</h2><p>重合 ${m} 個字，共 ${n} 個。平仄${j.pz?'合':'不合'}，${j.yun?'押韻':'沒押到韻'}。</p></div></div><p class="note">${esc(PZ.note)}</p><p class="by">${PZ.dy}・${esc(PZ.by)}${PZ.ti&&!/^句/.test(PZ.ti)?`〈${esc(PZ.ti)}〉`:'，只留下零散的句子'}。${PZ.bk.length>1?`至少 ${PZ.bk.length} 本詩話抄過它：${PZ.bk.slice(0,4).map(b=>`《${b}》`).join('')}${PZ.bk.length>4?'等':''}`:''}</p>
 <div class="acts"><button class="go" id="next">${RD.i+1<RD.q.length?'下一張':'看今天的成績'}</button><button id="keep">收進錦囊</button>${m<n?'<button id="keep2">我的這句也收</button>':''}</div></div></div>`;
 $('#next').onclick=()=>{RD.i++;deal()};const by=`${PZ.dy}・${PZ.by}`;$('#keep').onclick=e=>keep({text:PZ.up+'，'+PZ.low+'。',by},e.target);if($('#keep2'))$('#keep2').onclick=e=>keep({text:PZ.up+'，'+s+'。',by:'上句 '+PZ.by+'，下句 我'},e.target)}
function done(){const a=Math.round(RD.sc.reduce((x,y)=>x+y,0)/RD.sc.length);$('#pz').innerHTML=`<div class="fin"><div class="score"><strong>${a}</strong><div><h2>${a>=80?'你和古人的默契很好':a>=55?'手感出來了':'先不管分數，讀過十聯好句子了'}</h2><p>十張平均。每張：${RD.sc.join('、')}</p></div></div><div class="acts"><button class="go" id="again">再來十張</button><button id="towrite">換我自己寫</button></div></div>`;$('#again').onclick=round;$('#towrite').onclick=()=>tab('write')}

// 寫詩
const TOP=[['下班路上的雨','雨歸暮燈濕路晚寒'],['便利商店半夜的燈','燈夜寒門影獨眠月'],['想說又沒有說出口的話','心語言思默寄愁書'],['捷運窗戶裡的自己','窗影鏡顏人暮塵客'],['冬天第一口熱湯','冬寒雪火爐暖酒炊'],['做事做到很晚，走廊沒有人','夜廊靜燈孤月更影'],['朋友傳來的一張照片','友書故寄別山舊笑'],['雪地上的腳印','雪跡寒行白孤路鴻'],['沒有趕上的那班車','車去遲路遠塵別晚'],['舊書裡夾著的紙','書舊頁字塵葉故墨'],['夏天的雷','雷雲雨夏電急山風'],['搬家那天的空房間','空堂舊門塵去寂燕'],['一個人看海','海潮浪天孤帆遠獨'],['很久沒有聯絡的人','別書年故夢雁遠憶'],['山上的星星','星山夜天河露高寒'],['颱風前的天空','風雲天暮急飛雨黑'],['清晨的菜市場','曉市菜露人雞早煙'],['貓在曬太陽','日暖睡閒庭花簾晝'],['失眠','眠夜枕更漏燈蟲月'],['快要過年','年歲臘梅新爆酒歸'],['睡在旁邊的書','書睡枕燈夢卷夜閒'],['走錯路，看到花','花迷路徑忽香春溪']];
const RG=[0,3,4,10,14,13,15,19,20,21,22,24,25,9];
let LAST='';
function check(){if(ME.lv!=='hard')return;const raw=$('#ta').value;ME.draft=raw;save();const L=raw.split(/[\n，。！？、；,.!?;]+/).map(han).filter(Boolean);const out=$('#res');if(!L.length){out.innerHTML='<p class="lead">先寫一句就好。會邊寫邊標平仄，寫滿四句就幫你查格律和押韻。</p>';return}
 const n=L[0].length,reg=(L.length===4||L.length===8)&&(n===5||n===7)&&L.every(s=>s.length===n),m=reg?metre(L):null,ry=L.length>1&&L.length%2===0?rhyme(L):null;
 const rows=L.map((s,i)=>{const er=m?new Map(m.rows[i].er):new Map();return`<div class="row">${[...s].map((c,k)=>`<button class="ch ${er.has(k)?'bad':''}" data-c="${c}"><b>${c}</b><i class="t${tone(c)==='?'?'q':tone(c)}"></i></button>`).join('')}</div>`}).join('');
 const msg=[];if(m)m.rows.forEach((r,i)=>{r.er.forEach(([k,w])=>msg.push(`第 ${i+1} 句的「${L[i][k]}」是${ZH[inv(w)]}聲，這裡要${ZH[w]}聲。`));r.wn.forEach(w=>msg.push(`第 ${i+1} 句${w[1]}。`))});
 if(ry){if(ry.g>=0){if(ry.bad.length)msg.push(`押的是「${GN[ry.g]}」韻，但「${ry.bad.join('」「')}」不在這個韻裡。`);if(ry.dup.length)msg.push(`「${ry.dup[0]}」用了兩次當韻腳。`)}else msg.push('雙數句的最後一個字都不是平聲，近體詩通常押平聲韻。')}
 if(!reg)msg.push(L.length<4?`現在 ${L.length} 句。寫滿四句，每句一樣五個字或七個字，就會查格律。`:'每句字數不一樣，當作自由的寫，不查格律。');else if(!msg.length)msg.push('平仄、黏對、押韻全部都合。');
 out.innerHTML=`<div class="paper">${rows}<p class="key"><i class="tp"></i>平　<i class="tz"></i>仄　<i class="tb"></i>兩讀　點一個字，看古人怎麼接</p></div><div id="join"></div><ul class="msg">${msg.map(x=>`<li>${x}</li>`).join('')}</ul><div id="old"></div>`;
 $$('.ch').forEach(b=>b.onclick=()=>join(b.dataset.c));LAST=L.join('|');clearTimeout(check.t);check.t=setTimeout(()=>older(L,m,ry,reg),450)}
const dot=x=>`<i class="t${tone(x)==='?'?'q':tone(x)}"></i>`;
function dict(c,ok){const a=around(c),t=tone(c),g=rhy(c),f=(w,x)=>`<button class="chip" data-w="${w}">${w}${dot(x)}</button>`,F=ok||(()=>true),A1=a.a.filter(x=>F(c+x)),B1=a.b.filter(x=>F(x+c)),ex=shuf(DB.cite.filter(([p])=>{const s=lineAt(p);return fold(s).includes(fold(c))||fold(lineAt(p+s.length+1)).includes(fold(c))})).slice(0,2);
 return`<div class="join"><p><b class="copyf">${c}</b>${{p:'平聲',z:'仄聲',b:'平仄兩讀','?':'我這裡沒有它的平仄'}[t]}${g.length?`，押「${g.map(x=>GN[x]).join('」「')}」韻`:''}　<a href="https://www.moedict.tw/${encodeURIComponent(c)}" target="_blank" rel="noopener noreferrer">看萌典的解釋</a>　<a href="https://www.zdic.net/hant/${encodeURIComponent(c)}" target="_blank" rel="noopener noreferrer">漢典</a></p>${ok&&!A1.length&&!B1.length?'<p>和它連在一起的常用詞，平仄都不合這一格。</p>':`<p>古人把「${c}」放在前面</p><div>${A1.map(x=>f(c+x,x)).join('')||'很少這樣用'}</div><p>古人把「${c}」放在後面</p><div>${B1.map(x=>f(x+c,x)).join('')||'很少這樣用'}</div>`}${ex.length?`<p>怎麼用的</p>${ex.map(([p])=>{const s=lineAt(p),z=src(p);return`<p class="ex">${hl(s,c)}，${hl(lineAt(p+s.length+1),c)}。<small>${esc(z.by)}</small></p>`}).join('')}`:''}</div>`}
function join(c){if(!DB.ready)return;$('#join').innerHTML=dict(c);$$('#join .chip').forEach(b=>b.onclick=()=>ins(b.dataset.w))}
function ins(w){w=zh(w);const t=$('#ta'),s=t.selectionStart??t.value.length;t.value=t.value.slice(0,s)+w+t.value.slice(t.selectionEnd??s);t.focus();t.selectionStart=t.selectionEnd=s+w.length;check()}
function older(L,m,ry,reg){const box=$('#old');if(!box||!L.length)return;if(!DB.ready){box.innerHTML='<p class="lead">九萬首詩還在打開，等一下就可以比對。</p>';return}
 const ws=[];L.forEach(s=>{const n=s.length;const add=(i)=>{const w=s.slice(i,i+2);if(w.length===2&&!ws.some(x=>x.w===w))ws.push({w,...count(w)})};if(n===5||n===7){for(let i=0;i<n-3;i+=2)add(i);const a=s.slice(n-3,n-1),b=s.slice(n-2),ca=count(a).n,cb=count(b).n;add(ca>=cb?n-3:n-2)}else for(let i=0;i+1<n;i+=2)add(i)});
 const used=ws.filter(x=>x.n),nw=ws.filter(x=>!x.n);let best=null;const same=[];L.forEach((s,i)=>{const e=find(s);if(e>=0&&s.length>4)same.push([s,e]);const k=nearest(s);if(k&&(!best||k.m/s.length>best.r))best={r:k.m/s.length,m:k.m,s,o:k.o}});
 const by=o=>{const x=src(o);return`${x.by}〈${x.ti}〉`};
 const g=m?Math.max(0,50-m.rows.reduce((a,r)=>a+r.er.length*7+r.wn.length*5,0)):0,y=ry&&ry.ev.length?Math.round(20*ry.ok/ry.ev.length):0,o=ws.length?Math.round(30*used.length/ws.length):0;
 box.innerHTML=`${reg?`<div class="score"><strong>${g+y+o}</strong><div><p class="bars">${[['格律',g,50],['押韻',y,20],['古意',o,30]].map(z=>`<span><em>${z[0]}</em><u><s style="width:${z[1]/z[2]*100}%"></s></u>${z[1]}／${z[2]}</span>`).join('')}</p></div></div>`:''}
 ${same.length?`<p class="note">「${esc(same[0][0])}」這句，${esc(by(same[0][1]))}已經寫過了，一字不差。</p>`:''}
 ${nw.length?`<h3>這幾個詞，九萬首裡沒有人用過</h3><p class="chips">${nw.map(x=>`<span class="chip new">${esc(x.w)}</span>`).join('')}</p><p class="lead">可能是你發明的，也可能是不通。自己念一次就知道。</p>`:ws.length?'<h3>你用的每個詞，古人都用過</h3>':''}
 ${used.length?`<h3>和古人重合的詞</h3><p class="chips">${used.sort((a,b)=>a.n-b.n).map(x=>`<span class="chip" title="${esc(by(x.first))}">${esc(x.w)}<small>${x.n>=5000?'5000 次以上':x.n+' 次'}</small></span>`).join('')}</p>`:''}
 ${best&&best.m>=3?`<h3>和你最像的一句</h3><p class="like">你寫「${mark(best.s,DB.D.substr(best.o,best.s.length))}」</p><p class="like">古人寫「${mark(DB.D.substr(best.o,best.s.length),best.s)}」<small>${esc(by(best.o))}</small></p>`:''}
 <div class="acts"><button class="go" id="kp">收進錦囊</button></div>`;
 $('#kp').onclick=e=>keep({text:L.map((s,i)=>s+(i%2?'。':'，')).join(''),by:'我',me:1},e.target)}
const mark=(a,b)=>[...a].map((c,i)=>fold(c)===fold(b[i]||'')?`<mark>${c}</mark>`:c).join('');
function idea(){const g=RG[Math.random()*RG.length|0];$('#idea').innerHTML=`<p>題目：<b>${TOP[Math.random()*TOP.length|0][0]}</b></p><p>韻腳用「${GN[g]}」韻，點一下就放進去：</p><div class="chips">${[...SM.top[g].slice(0,22)].map(c=>`<button class="chip" data-c="${c}">${c}</button>`).join('')}</div>`;$$('#idea .chip').forEach(b=>b.onclick=()=>ins(b.dataset.c))}

// 寫詩・簡單：平仄和韻先排好，選詞填進去
let EZ=null,TBL=null;
const FREE='x';
function ezNew(n,keepTopic){const [to,sd]=keepTopic&&EZ?[EZ.to,EZ.sd]:TOP[Math.random()*TOP.length|0],g=keepTopic&&EZ?EZ.g:RG[Math.random()*RG.length|0];let t=Math.random()<.5?'p':'z';const e1=n===7?'p':'z';
 const rows=[0,1,2,3].map(i=>{if(i)t=i%2?inv(t):t;const e=i%2?'p':i?'z':e1,o=n-5,need=Array(n).fill(FREE);if(o)need[1]=inv(t);need[o+1]=t;need[o+3]=inv(t);need[o+4]=e;if(t==='p'&&e==='p')need[o]='p';if(t==='z'&&e==='p')need[o+2]='z';return{need,e,cut:Math.random()<.5,s:[]}});
 EZ={n,to,sd,g,rows,act:[0,0],pg:0,q:''};rows.forEach(ezCut);ezDraw()}
function ezCut(r){const n=r.need.length,L=n===7?[2,2]:[2];let p=0;r.s=[...L,...(r.cut?[2,1]:[1,2])].map(l=>{const s={p,l,w:''};p+=l;return s})}
const ezText=()=>EZ.rows.map(r=>r.s.map(s=>s.w).join(''));
function ezFit(w,ri,s){const r=EZ.rows[ri];if([...w].length!==s.l)return'字數不合';for(let i=0;i<s.l;i++){const d=r.need[s.p+i];if(d!==FREE&&!fit(w[i],d))return`「${w[i]}」這裡要${ZH[d]}聲`}
 if(s.p+s.l===EZ.n&&r.e==='p'){const c=w[s.l-1];if(!rhy(c).includes(EZ.g))return`「${c}」不在「${GN[EZ.g]}」韻裡`;if(EZ.rows.some((q,i)=>i!==ri&&q.e==='p'&&q.s[q.s.length-1].w.slice(-1)===c))return`「${c}」已經當過韻腳了`}return''}
function ezWords(ri,si){const{n}=EZ,r=EZ.rows[ri],s=r.s[si],A=DB.A,D=DB.D,Ls=DB.L[n];
 if(!TBL){TBL=new Uint8Array(65536);for(const[c,v]of TN)TBL[c.charCodeAt(0)]=v==='p'?1:v==='z'?2:3}
 const want=[...Array(s.l)].map((_,i)=>{const d=r.need[s.p+i];return d==='p'?1:d==='z'?2:3}),end=s.p+s.l===n&&r.e==='p',rh=end?new Set([...RH].filter(([c,v])=>v.includes(EZ.g)).map(([c])=>c.charCodeAt(0))):null;
 const fl=new Uint8Array(65536);for(const c of EZ.sd)fl[c.charCodeAt(0)]=1;const pw=si?r.s[si-1].w:'',nw=r.s[si+1]?r.s[si+1].w:'',pc=pw?fold(pw.slice(-1)).charCodeAt(0):0,nc=nw?fold(nw[0]).charCodeAt(0):0,M=new Map(),l=s.l,p=s.p;
 for(let k=0;k<Ls.length;k++){const o=Ls[k]+p,a=D.charCodeAt(o);if(!(TBL[a]&want[0]))continue;let b=0;if(l===2){b=D.charCodeAt(o+1);if(!(TBL[b]&want[1]))continue}if(rh&&!rh.has(l===2?b:a))continue;let th=0;for(let i=0;i<n;i++)th|=fl[D.charCodeAt(Ls[k]+i)];const key=a*65536+b;let m=M.get(key);if(!m)M.set(key,m=[0,0,0]);m[0]++;m[1]+=th;if(pc&&A[o-1]===pc)m[2]++;if(nc&&A[o+l]===nc)m[2]++}
 const used=new Set(ezText().join(''));for(const c of s.w)used.delete(c);const R=[];for(const[k,m]of M){if(m[0]<(l===2?4:12))continue;const w=String.fromCharCode(Math.floor(k/65536))+(l===2?String.fromCharCode(k%65536):'');if(l===2&&w[0]===w[1]&&m[0]<20||[...w].some(c=>used.has(c))||ezFit(w,ri,s))continue;const own=[...w].some(c=>fl[c.charCodeAt(0)])?2.2:1;R.push([w,own*(m[1]+m[2]*6+.2)/Math.pow(m[0]+14,.55)])}
 return R.sort((a,b)=>b[1]-a[1]).slice(0,96).map(x=>x[0])}
function ezNext(){const all=[];EZ.rows.forEach((r,i)=>r.s.forEach((s,j)=>all.push([i,j,s.w])));const k=all.findIndex(a=>a[0]===EZ.act[0]&&a[1]===EZ.act[1]),z=[...all.slice(k+1),...all.slice(0,k+1)].find(a=>!a[2]);if(z)EZ.act=[z[0],z[1]];EZ.pg=0}
function ezPut(w){EZ.rows[EZ.act[0]].s[EZ.act[1]].w=w;ezNext();ezDraw()}
function ezDraw(){const box=$('#ezb');if(!DB.ready){box.innerHTML='<p class="lead">九萬首詩還在打開，馬上好。</p>';return}
 const[ri,si]=EZ.act,s=EZ.rows[ri].s[si],r=EZ.rows[ri],full=EZ.rows.every(q=>q.s.every(z=>z.w)),cand=EZ.cands&&EZ.ck===[ri,si,ezText()].join()?EZ.cands:(EZ.ck=[ri,si,ezText()].join(),EZ.cands=ezWords(ri,si)),per=18,pages=Math.max(1,Math.ceil(cand.length/per)),show=cand.slice((EZ.pg%pages)*per,(EZ.pg%pages)*per+per);
 const nd=d=>d===FREE?'<i class="tf"></i>':`<i class="t${d}"></i>`,num='一二三四'[ri];
 box.innerHTML=`<div class="ezt"><p>題目：<b>${EZ.to}</b>　押「${GN[EZ.g]}」韻</p><div class="acts"><button id="z5" aria-pressed="${EZ.n===5}">五個字</button><button id="z7" aria-pressed="${EZ.n===7}">七個字</button><button id="zt">換題目</button></div></div>
 <div class="cols"><div><div class="paper ez">${EZ.rows.map((q,i)=>`<div class="er">${q.s.map((z,j)=>`<button class="slot ${i===ri&&j===si?'cur':''} ${z.w?'has':''}" style="--l:${z.l};${z.w?st(i*3+j*2+1):''}" data-i="${i}" data-j="${j}" aria-label="第 ${i+1} 句第 ${z.p+1} 字${z.w?'，'+z.w:'，空的'}">${[...Array(z.l)].map((_,k)=>`<span><b>${z.w[k]||''}</b>${nd(q.need[z.p+k])}</span>`).join('')}</button>`).join('')}<button class="cut" data-i="${i}" aria-label="第 ${i+1} 句換斷句" title="換斷句">⇄</button></div>`).join('')}<p class="key"><i class="tp"></i>要平聲　<i class="tz"></i>要仄聲　<i class="tf"></i>都可以　⇄ 換斷句</p></div>${full?'<div id="old"></div>':''}</div>
 <div class="pick"><p>第${num}句，選${s.l===1?'一個字':'一個詞'}${s.p+s.l===EZ.n&&r.e==='p'?'，這裡是韻腳':''}</p><div class="chips">${show.map(w=>`<button class="chip w" data-w="${w}">${w}</button>`).join('')||'<span class="lead">這一格找不到適合的詞，按 ⇄ 換個斷句試試。</span>'}</div><div class="acts"><button id="zm" ${pages<2?'disabled':''}>換一批</button><button id="zc" ${s.w?'':'disabled'}>清掉這格</button></div>
 <form id="zf"><input id="zq" value="${esc(EZ.q)}" placeholder="查一個字，或自己打一個詞" aria-label="查字典" autocomplete="off" maxlength="4"><button>查</button></form><p id="zmsg" role="status"></p><div id="zd"></div></div></div>`;
 $$('.slot').forEach(b=>b.onclick=()=>{EZ.act=[+b.dataset.i,+b.dataset.j];EZ.pg=0;ezDraw()});$$('.cut').forEach(b=>b.onclick=()=>{const q=EZ.rows[+b.dataset.i],n=q.s.length,k=q.s.slice(0,n-2).map(x=>x.w);q.cut=!q.cut;ezCut(q);k.forEach((w,i)=>q.s[i].w=w);EZ.act=[+b.dataset.i,n-2];EZ.pg=0;ezDraw()});
 $$('.chip.w').forEach(b=>b.onclick=()=>ezPut(b.dataset.w));$('#zm').onclick=()=>{EZ.pg++;ezDraw()};$('#zc').onclick=()=>{s.w='';ezDraw()};$('#z5').onclick=()=>ezNew(5,1);$('#z7').onclick=()=>ezNew(7,1);$('#zt').onclick=()=>ezNew(EZ.n);
 $('#zf').onsubmit=e=>{e.preventDefault();EZ.q=han($('#zq').value);ezLook()};if(EZ.q)ezLook();
 if(full){const L=ezText();older(L,null,null,false);const a=$('#old .acts');a.insertAdjacentHTML('beforeend','<button id="zh">拿去難的那邊改</button>');$('#old').insertAdjacentHTML('afterbegin','<h3>寫好了，自己念一次</h3><p class="lead">簡單版的平仄和韻一定是對的，所以不打分數。哪個詞不像你想說的，點它就能換。</p>');$('#zh').onclick=()=>{$('#ta').value=zh(L.join('\n'));level('hard')}}}
function ezLook(){const q=EZ.q,[ri,si]=EZ.act,s=EZ.rows[ri].s[si],m=$('#zmsg'),d=$('#zd');m.innerHTML='';d.innerHTML='';if(!q)return;
 if(q.length===s.l){const no=ezFit(q,ri,s);m.innerHTML=no?`${esc(no)}，換一格或換個字。`:`可以用：<button class="ln" id="zu">把「${esc(q)}」填進去</button>`;if(!no)$('#zu').onclick=()=>{EZ.q='';ezPut(q)}}else if(q.length>1)m.textContent=`這一格要${s.l===1?'一個字':'兩個字'}。`;
 if(q.length===1){d.innerHTML=dict(q,s.l===2?w=>!ezFit(w,ri,s):null);$$('#zd .chip').forEach(b=>{if(s.l===2)b.onclick=()=>{EZ.q='';ezPut(b.dataset.w)};else{const x=document.createElement('span');x.className='chip';x.innerHTML=b.innerHTML;b.replaceWith(x)}})}}
function level(k){ME.lv=k;save();$$('#lv button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===k));$('#hardb').hidden=k!=='hard';$('#ezb').hidden=k==='hard';if(k==='hard'){$('#ezb').innerHTML='';check()}else{$('#res').innerHTML='';clearTimeout(check.t);EZ?ezDraw():DB.ready?ezNew(5):$('#ezb').innerHTML='<p class="lead">九萬首詩還在打開，馬上好。</p>'}}

// 飛花令
let FY={ch:'月',mode:'me',log:[],used:new Set(),turn:0,hint:null};
const pool=(ch,o)=>{const f=fold(ch),r=[];(o==='known'?DB.known.map(x=>[x,1]):DB.cite).forEach(([p,k])=>{const a=lineAt(p),b=lineAt(p+a.length+1);[a,b].forEach((s,i)=>{if(fold(s).includes(f)&&!FY.used.has(fold(s)))r.push({s,a,b,o:p,k})})});return r};
const hl=(s,ch)=>[...s].map(c=>fold(c)===fold(ch)?`<mark>${c}</mark>`:esc(c)).join('');
function flyReset(ch){FY={...FY,ch,log:[],used:new Set(),turn:0,hint:null};flyDraw();const i=$('#fi');i&&i.focus({preventScroll:true})}
function flyDraw(){const box=$('#fy');if(!DB.ready){box.innerHTML='<p class="lead">九萬首詩還在打開，馬上好。</p>';return}
 const me=FY.log.filter(x=>x.w==='me'&&!x.help).length;
 box.innerHTML=`<div class="chars">${[...'月花春風雪酒江山夜人雲秋'].map(c=>`<button class="tile ${fold(c)===fold(FY.ch)?'on':''}" data-c="${c}" style="${st('月花春風雪酒江山夜人雲秋'.indexOf(c))}"><span>${c}</span></button>`).join('')}<input id="fc" maxlength="1" placeholder="其他" aria-label="自己選一個字"></div>
 <div class="modes"><button data-m="me" aria-pressed="${FY.mode==='me'}">我跟你對</button><button data-m="two" aria-pressed="${FY.mode==='two'}">和朋友玩，當裁判</button><span>${FY.mode==='me'?`你接了 ${me} 句${ME.best[FY.ch]?`，「${FY.ch}」最高 ${ME.best[FY.ch]} 句`:''}`:`輪到${FY.turn?'乙':'甲'}`}</span></div>
 <div id="log">${FY.log.length?FY.log.map(x=>`<div class="say ${x.w==='me'||x.w==='甲'?'r':''}"><p>${x.h}</p><small>${x.by}</small></div>`).join(''):`<p class="lead">說一句有「${FY.ch}」的詩。唐詩、宋詞、詩經到漢魏六朝都算，宋詩只收了比較有名的。</p>`}</div>
 <p id="fmsg" role="status"></p><form id="ff"><input id="fi" autocomplete="off" enterkeyhint="send" placeholder="有「${FY.ch}」的一句" aria-label="輸入一句詩"><button class="go">送出</button></form><div class="acts"><button id="help">${FY.hint?'直接告訴我':'給一點提示'}</button><button id="re">重來</button></div>`;
 $$('.chars .tile').forEach(b=>b.onclick=()=>flyReset(b.dataset.c));$('#fc').onchange=e=>{const c=han(e.target.value)[0];c&&flyReset(c)};$$('#fly .modes button').forEach(b=>b.onclick=()=>{FY.mode=b.dataset.m;flyReset(FY.ch)});
 $('#ff').onsubmit=e=>{e.preventDefault();flySay($('#fi').value)};$('#help').onclick=flyHelp;$('#re').onclick=()=>flyReset(FY.ch);const l=$('#log');l.scrollTop=l.scrollHeight}
const fmsg=t=>{$('#fmsg').innerHTML=t};
function flySay(v){v=String(v).slice(0,60);const f=fold(FY.ch);let seg=v.split(/[^㐀-䶿一-鿿]+/).filter(Boolean);if(!seg.length)return;seg=seg.flatMap(s=>s.length===10||s.length===14?[s.slice(0,s.length/2),s.slice(s.length/2)]:[s]);const s=seg.find(x=>fold(x).includes(f));
 if(!s)return fmsg(`這句裡面沒有「${FY.ch}」。`);if(s.length<3)return fmsg('太短了，至少說完一句。');if(FY.used.has(fold(s)))return fmsg('這句說過了，換一句。');const o=find(s);
 if(o<0){const k=nearest(s);if(k&&k.m>=s.length-2)return fmsg(`沒有找到一模一樣的。你是不是要說「<button class="ln" id="fix">${esc(lineAt(k.o))}</button>」？`),$('#fix').onclick=()=>{$('#fi').value=lineAt(k.o);flySay(lineAt(k.o))};return fmsg('我這裡找不到這句。可能是元明清的詩、比較冷的宋詩，或是記錯了兩三個字。')}
 const x=src(o);FY.used.add(fold(s));FY.hint=null;FY.log.push({w:FY.mode==='me'?'me':FY.turn?'乙':'甲',h:hl(lineAt(o),FY.ch),by:(FY.mode==='two'?(FY.turn?'乙：':'甲：'):'')+esc(`${x.by}〈${x.ti}〉`)});
 if(FY.mode==='two'){FY.turn^=1;return flyDraw(),$('#fi').focus({preventScroll:true})}
 const n=FY.log.filter(z=>z.w==='me'&&!z.help).length;if(n>(ME.best[FY.ch]||0)){ME.best[FY.ch]=n;save()}reply();flyDraw();$('#fi').focus({preventScroll:true})}
function reply(){let p=pool(FY.ch);if(!p.length)p=pool(FY.ch,'known');if(!p.length)return FY.log.push({w:'you',h:'我想不出來了，這個字你贏。',by:''});const c=p[Math.random()*p.length|0],x=src(c.o);FY.used.add(fold(c.s));FY.log.push({w:'you',h:hl(c.a,FY.ch)+'，'+hl(c.b,FY.ch)+'。',by:esc(`${x.by}〈${x.ti}〉`)})}
function flyHelp(){if(!FY.hint){let p=pool(FY.ch,'known').filter(x=>x.s.length>4);if(!p.length)p=pool(FY.ch);if(!p.length)return fmsg('這個字我也沒有提示了。');FY.hint=p[Math.random()*p.length|0];const h=FY.hint,x=src(h.o),k=Math.ceil(h.s.length/2)-1;$('#help').textContent='直接告訴我';return fmsg(`「${h.s.slice(0,k)}${'＿'.repeat(h.s.length-k)}」，${esc(x.by)}寫的。`)}
 const h=FY.hint,x=src(h.o);FY.hint=null;FY.used.add(fold(h.s));FY.log.push({w:FY.mode==='me'?'me':FY.turn?'乙':'甲',help:1,h:hl(h.a,FY.ch)+'，'+hl(h.b,FY.ch)+'。',by:esc(`${x.by}〈${x.ti}〉`)+'（這句是提示，不算分）'});if(FY.mode==='me')reply();else FY.turn^=1;flyDraw()}

// 錦囊
function drawBag(){$('#bagb').innerHTML=ME.kept.length?`<div class="acts"><button id="cp">全部複製</button></div><div class="kept">${ME.kept.map((k,i)=>`<article style="${st(k.me?3:i*3+1)}"><p>${esc(k.text).replace(/。(?=.)/g,'。<br>')}</p><small>${esc(k.by)}</small><button data-i="${i}" aria-label="丟掉這張">丟掉</button></article>`).join('')}</div>`:'<p class="lead">錦囊還是空的。拼句時看到喜歡的，或是自己寫了一首，都可以丟進來。</p>';
 if($('#cp'))$('#cp').onclick=e=>navigator.clipboard.writeText(ME.kept.map(k=>k.text+'　'+k.by).join('\n')).then(()=>e.target.textContent='複製好了',()=>e.target.textContent='這裡不能複製');$$('.kept button').forEach(b=>b.onclick=()=>{ME.kept.splice(+b.dataset.i,1);save();drawBag()})}

if(ME.sc){const at=['placeholder','aria-label','title'],go=n=>{if(n.nodeType===3){const v=zh(n.data);if(v!==n.data)n.data=v}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.nodeName)){for(const a of at){const v=n.getAttribute(a);if(v&&zh(v)!==v)n.setAttribute(a,zh(v))}n.childNodes.forEach(go)}};
 document.documentElement.lang='zh-Hans';document.title=zh(document.title);go(document.body);const onto=new MutationObserver(l=>l.forEach(m=>m.type==='characterData'?go(m.target):m.addedNodes.forEach(go)));onto.observe(document.body,{childList:true,subtree:true,characterData:true})}
$('#hans').textContent=ME.sc?'改用繁體':'简体';$('#hans').onclick=()=>{ME.sc=!ME.sc;save();location.reload()};
$('#sc').innerHTML=A.scene();$('#pet').innerHTML=A.petals();$$('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.k));$('#ta').value=ME.draft||'';$('#ta').oninput=check;$('#ib').onclick=idea;$$('#lv button').forEach(b=>b.onclick=()=>level(b.dataset.l));save();round();
const say=t=>{$('#load').textContent=t};
(async()=>{let on=1;try{const B=await getBig(p=>on&&say(`正在打開九萬首詩，${p}%`));say('正在打開九萬首詩');await new Promise(r=>setTimeout(r,30));await openDB(B);say('');if(!$('#write').hidden)level(ME.lv||'easy');if(!$('#fly').hidden)flyDraw()}catch(e){on=0;say('詩庫沒有載完，所以比對古人和飛花令暫時不能用。請重新整理網頁再試一次。拼句和平仄可以照玩。')}})();
