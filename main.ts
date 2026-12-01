import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const T=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const E=s=>'\0'+s;
const e=v=>typeof v=='string'&&v[0]=='\0';
const V=E('#VALUE!'),A=E('#N/A'),P=E('#NUM!'),D=E('#DIV/0!'),F=E('#REF!'),H=E('#NAME?');
const G=x=>Number.isFinite(x)?x:P;
let R=[];
function parse(s){
R=[];
const ts=[];let m;T.lastIndex=0;
while(T.lastIndex<s.length&&(m=T.exec(s)))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(nx,o)=>()=>{let a=nx();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const p=t[3].replaceAll('$','').split(':').map(x=>[x.charCodeAt(0)-64,+x.slice(1)]),a=p[0],b=p[1]||a,q=['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
R.push(q);
return q;
}
if(t[4]){
const w=t[4].toUpperCase(),a=[];
if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:H];
for(i++;!op(')');op(',')&&i++)a.push(cmp());
i++;
return['f',w,a];
}
const x=cmp();i++;
return x;
};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pc=()=>{let a=un();while(op('%')){i++;a=['p',a]}return a};
const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),['=','<>','<','>','<=','>=']);
return cmp();
}
const B0=Date.UTC(1899,11,30);
const days=(y,m,d)=>(Date.UTC(y,m-1,d)-B0)/864e5;
const civil=n=>{const d=new Date(B0+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
function workbook(text){
const C=new Map();
for(const l of text.split('\n')){
if(!l)continue;
const[ref,s]=l.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};
if(s[0]==='='){x.a=parse(s.slice(1));x.f=R}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(r*32+c,x);
}
const Fm=[...C.values()].filter(x=>x.a);
for(const f of Fm){const o=[];for(const q of f.f)for(const g of Fm)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])o.push(g);f.d=o}
for(const f of Fm){const seen=new Set([f]),st=[...f.d];while(st.length){const w=st.pop();if(w===f){f.y=1;break}if(!seen.has(w)){seen.add(w);st.push(...w.d)}}}
const res=v=>v===null?0:v;
const get=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.y)return E('#CIRC!');if(x.v===undefined)x.v=res(ev(x.a));return x.v};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let m;
const N=v=>typeof v=='number'?v:v===null?0:e(v)?v:typeof v=='boolean'?(v?1:0):(m=NR.exec(v))?(m[2]?+m[1]/100:+m[1]):V;
const T15=n=>n===0?'0':String(Number(n.toPrecision(15)));
const S=v=>typeof v=='string'?v:v===null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):T15(v);
const B=v=>typeof v=='boolean'?v:e(v)?v:v===null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??V;
const R0=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const D0=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const K=(a,b)=>{
if(a===null||b===null){if(a===b)return 0;if(a===null)a=D0(b);else b=D0(a)}
const x=R0(a),y=R0(b);
if(x!==y)return x<y?-1:1;
const p=x===1?a.toLowerCase():a,q=x===1?b.toLowerCase():b;
return p<q?-1:p>q?1:0;
};
const cells=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){if(n[0]==='g'){for(const v of cells(n)){if(e(v))return v;if(typeof v=='number')o.push(v)}}else{const v=N(ev(n));if(e(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||e(x)||R0(x)!==R0(v))continue;const o=K(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const Z=n=>{const v=N(ev(n));return e(v)?v:Math.trunc(v)};
const side=(a,l)=>{if(a.length<1||a.length>2)return V;const t=S(ev(a[0]));if(e(t))return t;const n=a.length===2?Z(a[1]):1;if(e(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{if(a.length!==1)return V;let n=N(ev(a[0]));if(e(n))return n;n=Math.floor(n);if(n<61||n>2958465)return P;return civil(n)[k]};
const U={
SUM:a=>{const x=nums(a);return e(x)?x:G(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=nums(a);if(e(x))return x;return x.length?G(x.reduce((s,v)=>s+v,0)/x.length):D},
MIN:a=>{const x=nums(a);if(e(x))return x;return x.length?x.reduce((m,v)=>v<m?v:m,x[0]):0},
MAX:a=>{const x=nums(a);if(e(x))return x;return x.length?x.reduce((m,v)=>v>m?v:m,x[0]):0},
COUNT:a=>{let n=0;for(const x of a){if(x[0]==='g'){for(const v of cells(x))if(typeof v=='number')n++}else{const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!e(N(v))))n++}}return n},
IF:a=>{if(a.length<2||a.length>3)return V;const c=B(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return V;const v=ev(a[0]);if(e(v))return v;if(v===null)return A;const q=a[1];if(q[0]!=='g')return V;const col=Z(a[2]);if(e(col))return col;const ap=a.length===4?B(ev(a[3])):true;if(e(ap))return ap;if(col<1)return V;if(col>q[3]-q[1]+1)return F;const k=look(v,cells([0,q[1],q[2],q[1],q[4]]),ap?1:0);if(k<0)return A;return get(q[1]+col-1,q[2]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return V;const q=a[0];if(q[0]!=='g')return V;let r=Z(a[1]);if(e(r))return r;let c=1;if(a.length===3){c=Z(a[2]);if(e(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return F;return get(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(a.length<2||a.length>3)return V;const v=ev(a[0]);if(e(v))return v;if(v===null)return A;const q=a[1];if(q[0]!=='g')return V;let t=1;if(a.length===3){t=Z(a[2]);if(e(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return A;const k=look(v,cells(q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const n of a){for(const v of n[0]==='g'?cells(n):[ev(n)]){const t=S(v);if(e(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return V;const t=S(ev(a[0]));return e(t)?t:t.length},
DATE:a=>{if(a.length!==3)return V;const p=[];for(const n of a){const x=Z(n);if(e(x))return x;p.push(x)}const[y,m,d]=p;if(y<1900||y>9999)return P;const mo=y*12+m-1,yy=Math.floor(mo/12);const s=days(yy,mo-yy*12+1,1)+d-1;return s<61||s>2958465?P:s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[1]===n[3]&&n[2]===n[4]?get(n[1],n[2]):V;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return e(x)?x:x===0?0:-x}
if(k==='p'){const x=N(ev(n[1]));return e(x)?x:x/100}
if(k==='f'){const f=U[n[1]];return typeof f=='function'?f(n[2]):H}
const a=ev(n[2]),b=ev(n[3]),o=n[1];
if(o==='&'){const s=S(a);if(e(s))return s;const t=S(b);return e(t)?t:s+t}
if(o[0]==='='||o[0]==='<'||o[0]==='>'){if(e(a))return a;if(e(b))return b;const c=K(a,b);return[c===0,c!==0,c<0,c>0,c<=0,c>=0][['=','<>','<','>','<=','>='].indexOf(o)]}
const x=N(a);if(e(x))return x;
const y=N(b);if(e(y))return y;
if(o==='/')return y===0?D:G(x/y);
if(o==='^'){if(x===0&&y===0)return P;if(x===0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?P:G(p)}
return G(o==='+'?x+y:o==='-'?x-y:x*y);
}
const fmt=v=>e(v)?v.slice(1):typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(v||0);
return Fm.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
