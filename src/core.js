// ---------- 平仄與韻 ----------
const TN=new Map(),RH=new Map();
{for(const c of SM.tone.z)TN.set(c,'z');SM.tone.p.forEach((s,g)=>{for(const c of s){TN.set(c,'p');RH.set(c,[...(RH.get(c)||[]),g])}});SM.tone.b.forEach((s,g)=>{for(const c of s){TN.set(c,'b');RH.set(c,[...(RH.get(c)||[]),g])}})}
const GN=[...SM.tone.n],tone=c=>TN.get(c)||'?',rhy=c=>RH.get(c)||[];
const fit=(c,w)=>{const t=tone(c);return t===w||t==='b'||t==='?'};
const HZ=/[㐀-䶿一-鿿]/,han=s=>[...s].filter(c=>HZ.test(c)).join('');
const inv=w=>w==='p'?'z':'p',ZH={p:'平',z:'仄'};
// 五言四種律句，t 是第二字，e 是末字；七言在前面加兩個字，平仄相反
function lineErr(s,t,e){const n=s.length,o=n-5,er=[],wn=[];const need=(i,w)=>{if(!fit(s[i],w))er.push([i,w])};
 if(o)need(1,inv(t));need(o+1,t);const four=e==='p'?(t==='p'?'z':'p'):(t==='p'?'z':'p');
 const alt=t==='p'&&e==='z'&&!fit(s[o+3],'z')&&fit(s[o+3],'p')&&fit(s[o+2],'z');if(!alt)need(o+3,four);need(o+4,e);
 if(t==='p'&&e==='p'&&tone(s[o])==='z'&&tone(s[o+2])==='z')wn.push([o+1,'孤平：這句除了韻腳只剩一個平聲']);
 if(t==='z'&&e==='p'&&tone(s[o+2])==='p'&&tone(s[o+3])==='p'&&tone(s[o+4])==='p')wn.push([o+2,'三平尾：最後三個字都是平聲']);
 return{er,wn}}
function metre(L){let best=null;const f=L[0].slice(-1),ends=fit(f,'p')&&fit(f,'z')?['z','p']:[tone(f)==='p'?'p':'z'];
 for(const e1 of ends)for(const t1 of['p','z']){let t=t1,sum=0;const rows=L.map((s,i)=>{if(i)t=i%2?inv(t):t;const e=i%2?'p':i?'z':e1,r=lineErr(s,t,e);sum+=r.er.length*2+r.wn.length;return r});if(!best||sum<best.sum)best={sum,rows}}
 return best}
function rhyme(L){const ev=L.filter((_,i)=>i%2).map(s=>s.slice(-1)),cnt={};ev.forEach(c=>rhy(c).forEach(g=>cnt[g]=(cnt[g]||0)+1));const g=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];return{ev,g:g===undefined?-1:+g,ok:g===undefined?0:cnt[g],bad:ev.filter(c=>!rhy(c).includes(+g)),dup:ev.filter((c,i)=>ev.indexOf(c)!==i)}}
// ---------- 九萬首詩 ----------
const DB={ready:0};
// 舊一點的瀏覽器（iPhone 16.4 以前）沒有 DecompressionStream，就用這段自己解壓縮
function inflate(I,cap){let O=new Uint8Array(cap),o=0,p=2,h=0,n=0;
 const need=k=>{while(n<k){h|=I[p++]<<n;n+=8}},bits=k=>{if(!k)return 0;need(k);const v=h&((1<<k)-1);h>>>=k;n-=k;return v},grow=k=>{if(o+k>O.length){const N=new Uint8Array(Math.max(O.length*2,o+k));N.set(O);O=N}};
 const table=L=>{const M=Math.max(...L),T=new Uint16Array(1<<M),c=new Uint16Array(17),x=new Uint16Array(17);L.forEach(l=>c[l]++);c[0]=0;for(let i=1;i<17;i++)x[i]=(x[i-1]+c[i-1])<<1;
  L.forEach((l,s)=>{if(!l)return;let v=x[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|v&1;v>>=1}for(let i=r;i<1<<M;i+=1<<l)T[i]=s<<4|l});return{T,m:(1<<M)-1}};
 const sym=t=>{while(n<=15&&p<I.length+3){h|=(I[p++]||0)<<n;n+=8}const e=t.T[h&t.m],l=e&15;h>>>=l;n-=l;return e>>4};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 for(let end=0;!end;){end=bits(1);const k=bits(2);
  if(k===0){const d=n&7;h>>>=d;n-=d;const l=bits(16);bits(16);grow(l);for(let i=0;i<l;i++)O[o++]=bits(8);continue}
  let a,b;if(k===1){const L=[];for(let i=0;i<288;i++)L.push(i<144?8:i<256?9:i<280?7:8);a=table(L);b=table(Array(30).fill(5))}
  else{const l=bits(5)+257,d=bits(5)+1,m=bits(4)+4,C=Array(19).fill(0);for(let i=0;i<m;i++)C[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const t=table(C),L=[];while(L.length<l+d){const s=sym(t);if(s<16)L.push(s);else{const v=s===16?L[L.length-1]:0;let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(r--)L.push(v)}}a=table(L.slice(0,l));b=table(L.slice(l))}
  for(;;){const s=sym(a);if(s<256){if(o===O.length)grow(1);O[o++]=s;continue}if(s===256)break;const l=LB[s-257]+bits(LX[s-257]),q=sym(b),d=DB[q]+bits(DX[q]);grow(l);for(let i=0;i<l;i++,o++)O[o]=O[o-d]}}
 return O.subarray(0,o)}
const un=async b=>{const r=Uint8Array.from(atob(b),c=>c.charCodeAt(0));if(typeof DecompressionStream==='undefined')return inflate(r,r.length*2);return new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
async function openDB(B){const [a,b]=[await un(B.a),await un(B.b)],n=B.n,D=new Uint16Array(n),F=new Uint16Array(n),oc=Uint16Array.from(B.o,c=>c.charCodeAt(0)),fc=Uint16Array.from(B.f,c=>c.charCodeAt(0));
 let j=0,tab=0,st=0;const l5=[],l7=[],co='，'.charCodeAt(0),pe='。'.charCodeAt(0);
 for(let i=0;i<n;i++){const k=a[i]<176?a[i]:176+(a[i]-176)*256+b[j++],c=oc[k];D[i]=c;
  if(c===10){tab=0;F[i]=10;if(i-st===5)l5.push(st);else if(i-st===7)l7.push(st);continue}
  if(tab<2){F[i]=1;if(c===9){tab++;st=i+1}continue}
  if(c===co||c===pe){F[i]=2;if(i-st===5)l5.push(st);else if(i-st===7)l7.push(st);st=i+1}else F[i]=fc[k]}
 const dec=new TextDecoder('utf-16le');DB.D=dec.decode(D);DB.F=dec.decode(F);DB.A=F;DB.L={5:Int32Array.from(l5),7:Int32Array.from(l7)};DB.fm=new Map([...B.o].map((c,i)=>[c,B.f[i]]));
 let p=0;DB.cite=B.c.map((d,i)=>[p+=d,+B.k[i]]);p=0;DB.known=B.m.map(d=>p+=d);DB.ready=1}
const fold=s=>[...s].map(c=>DB.fm.get(c)||c).join('');
const SEP=c=>c<=2||c===10||c!==c;
const src=o=>{const s=DB.D.lastIndexOf('\n',o)+1,[a,t]=DB.D.slice(s,s+60).split('\t');return{d:a[0],by:a.slice(1),ti:(t||'').replace(/\s*[”“"]\s*/g,' ').trim()}};
const lineAt=o=>{let e=o;while(!SEP(DB.A[e]))e++;return DB.D.slice(o,e)};
const count=(w,cap=5000)=>{const f=fold(w);let i=-1,n=0,first=-1;while((i=DB.F.indexOf(f,i+1))>=0){if(first<0)first=i;if(++n>=cap)break}return{n,first}};
const find=s=>{const f=fold(s);let i=-1;while((i=DB.F.indexOf(f,i+1))>=0)if(SEP(DB.A[i-1])&&SEP(DB.A[i+f.length]))return i;return-1};
function nearest(s){const n=s.length,L=DB.L[n];if(!L)return null;const f=Uint16Array.from(fold(s),c=>c.charCodeAt(0)),A=DB.A;let bs=0,bo=-1;for(let k=0;k<L.length;k++){const o=L[k];let m=0;for(let i=0;i<n;i++)if(A[o+i]===f[i])m++;if(m>bs&&m<n){bs=m;bo=o}}return bo<0?null:{m:bs,o:bo}}
const start=o=>{while(!SEP(DB.A[o-1]))o--;return o};
function around(c){const f=fold(c).charCodeAt(0),A=DB.A,D=DB.D,b={},a={};for(let i=0;i<A.length;i++)if(A[i]===f){if(A[i-1]>10){const w=D[i-1];b[w]=(b[w]||0)+1}if(A[i+1]>10){const w=D[i+1];a[w]=(a[w]||0)+1}}const top=o=>Object.entries(o).filter(x=>HZ.test(x[0])).sort((x,y)=>y[1]-x[1]).slice(0,14).map(x=>x[0]);return{b:top(b),a:top(a)}}
