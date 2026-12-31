// ===== 工具包 · core.js · 色板、缓动、字体、时刻、字幕、显示时段 =====
// 色板和字体来自主题（THEME，由 build_scene.py 从 主题/<名字>/theme.json 注入）；画面代码只引用 C.bg / C.ink 这些角色键。
const C=Object.assign({},THEME.palette);
// v2.4：画幅可配置。系列配置.json 写 "size":[1440,1080]（4:3）；不写就是 1920×1080。画面代码用 VW、VH、VCX、VCY，不要再写死 1920、960
const VW=((typeof SERIES_CFG!=='undefined'&&SERIES_CFG.size)||[1920,1080])[0],VH=((typeof SERIES_CFG!=='undefined'&&SERIES_CFG.size)||[1920,1080])[1],VCX=VW/2,VCY=VH/2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const pr=(t,a,b)=>ease((t-a)/(b-a));
const lerp=(a,b,u)=>a+(b-a)*u;
const FONT_SANS=THEME.fonts.sans,FONT_SERIF=THEME.fonts.serif;
const F=(sz,col,ex='')=>`font-family="${FONT_SANS.family}" font-weight="${FONT_SANS.weight}" font-size="${sz}" fill="${col}" ${ex}`;
const FS=(sz,col,ex='')=>`font-family="${FONT_SERIF.family}" font-weight="${FONT_SERIF.weight}" font-size="${sz}" fill="${col}" ${ex}`;
let CUES=[],TOTAL=0,T=0;const Q={};
function A(id){return Q[id].a} function B(id){return Q[id].b}
function W(id,s){const tx=TXT[id];const i=tx.indexOf(s);const c=Q[id];if(i<0){console.error('W miss',id,s);return c.a;}return c.a+(c.b-c.a)*i/tx.length;}
let SUBS=[];
function buildSubs(){
 CUES.forEach(c=>{const tx=TXT[c.id];if(!tx)return;
  const sents=tx.match(/[^。？；]+[。？；]?[」』”]*/g)||[];/* v2.4：句末右引号跟上一句 */let chunks=[];
  const SM=THEME.subtitleMax||27;sents.forEach(s=>{if(s.length<=SM){chunks.push(s);return;}
   const parts=s.match(/[^，：、]+[，：、]?/g);let cur='';parts.forEach(p=>{if((cur+p).length>SM&&cur){chunks.push(cur);cur=p;}else cur+=p;});if(cur)chunks.push(cur);});
  const tot=chunks.reduce((s,x)=>s+x.length,0);let t=c.a;
  chunks.forEach(ch=>{const d=(c.b-c.a)*ch.length/tot;SUBS.push([t,t+d,ch.replace(/[，。；：、]([」』”]*)$/,'$1')]);t+=d;});});
}
function sub(t){const s=SUBS.find(s=>t>=s[0]&&t<s[1]);if(!s)return '';
 if(THEME.subtitleBand){const w=[...s[2]].reduce((a,c)=>a+(/[\x00-\xff]/.test(c)?22:40),0)+52;return `<rect x="${VCX-w/2}" y="955" width="${w}" height="66" fill="${C.surface}" fill-opacity=".88"/><text x="${VCX}" y="1002" text-anchor="middle" ${F(40,C.ink)}>${s[2]}</text>`;}   // v2.3：主题 subtitleBand 时字幕垫纸条
 return `<text x="${VCX}" y="1004" text-anchor="middle" ${F(40,C.ink,`stroke="${C.bg}" stroke-width="10" paint-order="stroke"`)}>${s[2]}</text>`;}
// ---- 显示时段与关键词时刻 ----
function vis(k){const i=CUES.findIndex(c=>c.id===k);if(i<0)return 0;const a=CUES[i].a-0.45,b=i+1<CUES.length?CUES[i+1].a-0.45:TOTAL;return clamp((T-a)/0.45)*clamp((b+0.45-T)/0.45)*(T<b+0.45?1:0);}
const grp=ids=>Math.min(1,ids.reduce((s,k)=>s+vis(k),0));
const tw=(id,s,d=.5,o=-.2)=>pr(T,W(id,s)+o,W(id,s)+o+d);
const R_=Math.PI/180;
const at=k=>T>=A(k)-0.3;
const R0=k=>pr(T,A(k)-.3,A(k)+.4);
const GREY=C.mute||'#9A9EA0';
const stepU=(x,n)=>{x=clamp(x);if(x>=1)return 1;const k=Math.floor(x*n),f=x*n-k;return (k+ease(clamp(f*1.7)))/n;};
const mixC=(c1,c2,u)=>{const a=parseInt(c1.slice(1),16),b=parseInt(c2.slice(1),16);const ch=s=>Math.round(lerp((a>>s)&255,(b>>s)&255,clamp(u)));return `rgb(${ch(16)},${ch(8)},${ch(0)})`;};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const CIRC=2*Math.PI;
