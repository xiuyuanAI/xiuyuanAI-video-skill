// ===== 扩展 · collage.js · 拼贴志的图层组件和动效（主题「拼贴志」自动启用）=====
// 图片来自 制作工具/拼贴素材/（collage.py 生成），按名字取：clImg('musk2014',…)。宽高读 素材表.js 里的 CLIMG。
//
// 动效：每个组件最后一个参数 m 是「动作状态」{x,y,r,s,o}，由下面的 m* 函数按时刻算出，可以用 mx() 叠加：
//   mDrop(t0,{dx,dy,r0,r,s0,d})  从上方带回弹落下（纸片、照片）       mSlide(t0,{dx,dy,r0,r,d}) 从一侧滑入
//   mRise(t0,{dy,d})              从底边升起（人物贴纸）                mSlam(t0,{d})            放大后「盖」下（邮戳）
//   mFade(t0,d)                   淡入                                  mPush(t0,t1,{s0,s1})     慢推（整段持续放大）
//   mDrift(k,{amp,period})        一直轻微漂移，k 是层号（不同层不同相位，做出前后视差）
//   mOut(t0,{dx,dy,d})            退场        mx(m1,m2,…) 叠加：位移和角度相加，缩放和透明度相乘
// 翻页：pageX(tIn) 新页从右推入的位移；pageOutX(tOut) 旧页左移的位移。用 clGroup(内容,{x:…}) 包住整页。
// 时刻 t0 一般写 A('镜号')+秒，或 W('镜号','关键词') 对上旁白。
const CLD=typeof CLIMG!=='undefined'?CLIMG:{};
(function(){const pre=document.getElementById('pre');if(!pre)return;Object.values(CLD).forEach(v=>{const im=document.createElement('img');im.src='../拼贴素材/'+v.f;pre.appendChild(im);});})();
const CL_BLUE=C.blue||'#548CAA';
const CLDEFS=`<defs><filter id="clsh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="9" stdDeviation="10" flood-color="#281e14" flood-opacity=".30"/><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#281e14" flood-opacity=".22"/></filter>
<pattern id="cldots" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${CL_BLUE}"/><circle cx="3" cy="3" r="2.1" fill="#fff" fill-opacity=".18"/><circle cx="9" cy="9" r="2.1" fill="#fff" fill-opacity=".18"/></pattern></defs>`;
// ---- 缓动与动作 ----
const clC=x=>Math.max(0,Math.min(1,x));
const clEo=x=>1-Math.pow(1-clC(x),3);
const clBack=x=>{x=clC(x);const c=1.6,y=x-1;return 1+(c+1)*y*y*y+c*y*y;};
const clP=(t0,d)=>clC((T-t0)/d);
const M0={x:0,y:0,r:0,s:1,o:1};
function mx(...ms){return ms.reduce((a,m)=>({x:a.x+(m.x||0),y:a.y+(m.y||0),r:a.r+(m.r||0),s:a.s*(m.s==null?1:m.s),o:a.o*(m.o==null?1:m.o)}),Object.assign({},M0));}
function mDrop(t0,{dx=0,dy=-70,r0=-8,r=0,s0=1.08,d=.7}={}){const p=clP(t0,d),q=clBack(p);return {x:dx*(1-q),y:dy*(1-q),r:r0+(r-r0)*q,s:s0+(1-s0)*q,o:clC(p*3)};}
function mSlide(t0,{dx=480,dy=0,r0=6,r=0,d=.7}={}){const q=clBack(clP(t0,d));return {x:dx*(1-q),y:dy*(1-q),r:r0+(r-r0)*q,s:1,o:clC(clP(t0,d)*3)};}
function mRise(t0,{dy=420,d=.8}={}){const q=clBack(clP(t0,d));return {x:0,y:dy*(1-q),r:0,s:1,o:clC(clP(t0,.15))};}
function mSlam(t0,{d=.28}={}){const p=clP(t0,d);return {x:0,y:0,r:0,s:1.6-.6*clEo(p),o:p>0?clC(p*2)*.92:0};}
function mFade(t0,d=.5){return {o:clEo(clP(t0,d))};}
function mPush(t0,t1,{s0=1,s1=1.05}={}){return {s:s0+(s1-s0)*clC((T-t0)/Math.max(.1,t1-t0))};}
function mDrift(k=1,{amp=5,period=9}={}){const w=2*Math.PI/period,ph=k*1.7;return {x:amp*Math.sin(T*w+ph),y:amp*.6*Math.cos(T*w*.8+ph),r:amp*.06*Math.sin(T*w*.6+ph*2)};}
function mOut(t0,{dx=-200,dy=0,d=.5}={}){const p=clEo(clP(t0,d));return {x:dx*p,y:dy*p,o:1-p};}
const pageX=(tIn,d=.75)=>VW*(1-clEo(clP(tIn,d)));
const pageOutX=(tOut,d=.75)=>-VW/4*clEo(clP(tOut,d));
// ---- 组件 ----
function clG(inner,m,cx,cy){m=Object.assign({},M0,m||{});if(m.o<=0)return '';
 return `<g opacity="${m.o.toFixed(3)}" transform="translate(${(m.x+cx).toFixed(1)} ${(m.y+cy).toFixed(1)}) rotate(${m.r.toFixed(2)}) scale(${m.s.toFixed(4)}) translate(${-cx} ${-cy})">${inner}</g>`;}
function clGroup(inner,m={}){return clG(inner,m,VCX,VCY);}
function clImg(name,x,y,w,m={},{shadow=true,h=null,origin=null}={}){const v=CLD[name];if(!v){console.error('拼贴素材里没有',name);return '';}
 const H=h||w*v.h/v.w;const [ox,oy]=origin||[x+w/2,y+H/2];
 return clG(`<image href="../拼贴素材/${v.f}" x="${x}" y="${y}" width="${w}" height="${H}" ${shadow?'filter="url(#clsh)"':''}/>`,m,ox,oy);}
// 人物贴纸：按高度放，默认以底边中点为原点（升起、推近都从底边算）
function clSticker(name,x,y,h,m={}){const v=CLD[name];if(!v)return clImg(name,x,y,h,m);const w=h*v.w/v.h;return clImg(name,x,y,w,m,{origin:[x+w/2,y+h]});}
// 色条：u 是展开进度（0–1），dir 'down' 从上往下、'right' 从左往右
function clBar(x,y,w,h,u=1,{dir='down',col=C.accent}={}){u=clC(u);if(u<=0)return '';return dir==='right'?`<rect x="${x}" y="${y}" width="${w*u}" height="${h}" fill="${col}"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h*u}" fill="${col}"/>`;}
function clDots(x,y,w,h,m={}){return clG(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cldots)"/>`,m,x+w/2,y+h/2);}
// 细线：L=[[x1,y1,x2,y2,粗细,透明度],…]，u 描出进度
function clLines(L,u=1){u=clC(u);return L.map(([a,b,c,d,w=1.2,op=.5])=>`<line x1="${a}" y1="${b}" x2="${a+(c-a)*u}" y2="${b+(d-b)*u}" stroke="${C.ink}" stroke-width="${w}" opacity="${op}"/>`).join('');}
let CL_SN=0;
function clStamp(x,y,r,top,mid,bot,m={},{rot=-14,col=C.accent2}={}){const id='clsp'+(CL_SN++);
 const inner=`<g transform="rotate(${rot} ${x} ${y})" opacity=".85"><circle cx="${x}" cy="${y}" r="${r-4}" fill="none" stroke="${col}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r-14}" fill="none" stroke="${col}" stroke-width="1.5"/>
 <path id="${id}" d="M${x-r+30},${y} A${r-30},${r-30} 0 0 1 ${x+r-30},${y}" fill="none"/><text ${F(17,col,'letter-spacing="3"')}><textPath href="#${id}" startOffset="50%" text-anchor="middle">${top}</textPath></text>
 <text x="${x}" y="${y+10}" text-anchor="middle" ${FS(28,col)}>${mid}</text><text x="${x}" y="${y+44}" text-anchor="middle" ${F(15,col,'letter-spacing="2"')}>${bot}</text></g>`;
 return clG(inner,m,x,y);}
// 打字纸记录卡：rows=[[左,中,右],…]，hi 高亮第几行（accent2），reveal 给时刻则逐行出现
function clCard(x,y,w,title,rows,m={},{hi=-1,src='',reveal=null,rh=62,rot=1.6}={}){const H=110+rh*rows.length+(src?56:24);
 let s=`<g transform="rotate(${rot} ${x+w/2} ${y+H/2})" filter="url(#clsh)"><rect x="${x}" y="${y}" width="${w}" height="${H}" fill="${C.surface}"/>
 <text x="${x+40}" y="${y+66}" ${FS(34,C.ink)}>${title}</text><line x1="${x+40}" y1="${y+90}" x2="${x+w-40}" y2="${y+90}" stroke="${C.ink}" stroke-width="2"/>`;
 rows.forEach(([a,b,c],i)=>{const yy=y+110+rh*i+30;const col=i===hi?C.accent2:C.ink;const o=reveal==null?1:clEo(clP(reveal+i*.18,.3));
  s+=`<g opacity="${o}"><text x="${x+40}" y="${yy}" ${FS(27,col)}>${a}</text><text x="${x+170}" y="${yy}" ${FS(27,col)}>${b}</text><text x="${x+w-40}" y="${yy}" text-anchor="end" ${FS(27,col)}>${c}</text>${i<rows.length-1?`<line x1="${x+40}" y1="${yy+20}" x2="${x+w-40}" y2="${yy+20}" stroke="${C.mute}" stroke-dasharray="4 4"/>`:''}</g>`;});
 if(src)s+=`<text x="${x+40}" y="${y+H-26}" ${F(16,C.sub)}>${src}</text>`;
 return clG(s+'</g>',m,x+w/2,y+H/2);}
// 卡片第 i 行的中心（给 clRing 圈用）
const clCardRow=(x,y,w,i,rh=62)=>[x+w/2-40,y+110+rh*i+20];
// 手画红圈：u 画出进度
function clRing(cx,cy,rx,ry,u,{rot=-2,col=C.accent2,w=4}={}){u=clC(u);if(u<=0)return '';const L=Math.PI*(3*(rx+ry)-Math.sqrt((3*rx+ry)*(rx+3*ry)))*1.08;
 return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${col}" stroke-width="${w}" opacity=".88" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-clEo(u))}"/>`;}
// 贴纸标签（白纸条）
function clTag(x,y,txt,m={},{size=20,rot=-2.5}={}){const w=[...txt].reduce((a,c)=>a+(/[\x00-\xff]/.test(c)?.56:1),0)*size+32;
 return clG(`<g transform="rotate(${rot} ${x} ${y})" filter="url(#clsh)"><rect x="${x}" y="${y}" width="${w}" height="${size+22}" fill="${C.surface}"/><text x="${x+16}" y="${y+size+5}" ${F(size,C.ink,'letter-spacing="2"')}>${txt}</text></g>`,m,x+w/2,y+20);}
// 章节标题：小字（第几章）+ 大字（标题，宋体）+ 年份，t0 起依次出现
function clTitle(x,y,{kicker='',title='',years=''},t0,{size=116}={}){const f=(k,d=.5)=>clEo(clP(t0+k,d));
 return `<g opacity="${f(0)}" transform="translate(0 ${20*(1-f(0))})"><text x="${x+12}" y="${y}" ${F(30,C.ink,'letter-spacing="6"')}>${kicker}</text></g>`+
 `<g opacity="${f(.15,.6)}" transform="translate(0 ${30*(1-f(.15,.6))})"><text x="${x}" y="${y+size+10}" ${FS(size,C.ink,'letter-spacing="10"')}>${title}</text></g>`+
 (years?`<g opacity="${f(.4)}"><text x="${x+[...title].length*(size+10)+20}" y="${y+size-6}" ${F(26,C.accent,'letter-spacing="4"')}>${years}</text></g>`:'');}
// 竖排英文小字（海报装饰）
function clVText(x,y,txt,o=1){return `<text x="${x}" y="${y}" ${F(15,C.ink,`letter-spacing="6" opacity="${o}" writing-mode="vertical-rl"`)}>${txt}</text>`;}
// 照片署名（授权要求），放画面左下
function clCredit(txt,o=1){return `<text x="96" y="1052" ${F(15,C.sub,`opacity="${o}"`)}>${txt}</text>`;}

// ---- v2.4：拼贴志署名页（cue 'END'）。frame.js 发现有 creditsPageTheme 就用它代替通用署名页 ----
// 读 SERIES_CFG：series、credits、seal（邮戳中间字）、stampTop（邮戳上沿小字）、posterEN（竖排英文装饰）、copyright；
// 读 CREDITS：episode（集名一行）、disclaimer（示意 / AI 声明）、rows（可覆盖 credits）、year（邮戳下沿，默认今年）
function creditsPageTheme(t,o){const a=A('END');const T0=T;T=t;const k=x=>a+x;const e=(x,d=.6)=>clEo(clP(a+x,d));
 const CR_=typeof CREDITS!=='undefined'?CREDITS:{episode:'',disclaimer:''};
 const rows=(CR_.rows||SERIES_CFG.credits||[['制作',SERIES_CFG.author||''],['配音','AI 语音合成'],['资料来源','见视频简介']]).map(([x,y])=>[x,'',y]);
 const pap=THEME.paper||'拼贴素材/paper.jpg';
 let h=`<g opacity="${o}"><rect x="0" y="0" width="${VW}" height="${VH}" fill="${C.bg}"/><image href="../${pap}" x="0" y="0" width="${VW}" height="${VH}" preserveAspectRatio="xMidYMid slice"/>`;
 h+=clBar(96,0,54,VH-150,e(0,.7));                                     // 左侧橙色竖条，从上往下展开；停在水印上方（水印在左下 976 起）
 h+=clLines([[VW*.45,VH,VW-110,VH*.47,1.3,.45],[VW*.66,VH,VW,VH*.62,1,.35]],e(.2,1.2));   // 细斜线
 h+=clDots(VW-520,600,400,250,mx(mFade(k(.3)),mDrift(1,{amp:4})));   // 蓝网点衬底
 h+=clTitle(210,120,{kicker:CR_.episode||'',title:SERIES_CFG.series||SERIES},k(.1),{size:Math.min(96,Math.floor((VW-420)/Math.max(4,[...(SERIES_CFG.series||SERIES)].length))-10)});
 const cw=Math.min(780,VW-560),cx=210,cy=340;
 h+=clCard(cx,cy,cw,'制作名单',rows,mx(mDrop(k(.7)),mDrift(2,{amp:3})),{reveal:k(1.0),rot:-1.2});
 const seal=SERIES_CFG.seal||'';
 if(seal)h+=clStamp(VW-250,330,118,SERIES_CFG.stampTop||'',seal,CR_.year||String(new Date().getFullYear()),mSlam(k(2.0)),{rot:-12});
 if(SERIES_CFG.posterEN)h+=clVText(VW-70,160,SERIES_CFG.posterEN,e(1.5));
 const yb=Math.max(cy+110+62*rows.length+80,VH-150);
 h+=`<text x="${cx}" y="${yb}" ${F(20,C.sub,`opacity="${e(2.4)}"`)}>${CR_.disclaimer||''}</text>`;
 h+=`<text x="${cx}" y="${yb+40}" ${F(20,C.sub,`opacity="${e(2.6)}" letter-spacing="2"`)}>${SERIES_CFG.copyright||''}</text></g>`;
 const f=pr(t,TOTAL-1,TOTAL);if(f>0)h+=`<rect width="${VW}" height="${VH}" fill="${C.ink}" opacity="${f}"/>`;
 T=T0;return h;}
