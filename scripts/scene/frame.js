// ===== 工具包 · frame.js · 每帧的外壳：图框、标题栏、车票图层、地图图层、字幕、片尾两页 =====
// 每批 main.js 只需提供：
//   shots(t,S)   返回本帧画面 SVG 字符串；需要车票（或任何开场实物图）时设 S.tk=[透明度,x,y,宽]，需要底图时设 S.map=透明度
//   titleRows(t) 只在主题 nav='titleBlock' 时用：返回标题栏三行 [[键,值],…]；用顶部章节条时可以不写
//   （最后一批）SOURCES={lines:[…], notes:[[键,值],…]}；CREDITS={episode:'第十三集 · …', disclaimer:'…'}
// 全局 NOTB=1 时本帧不画右上角标题栏；NOBAR=1 时本帧不画顶部章节条（例如整屏黑场、插原片）。
// 顶部导航由主题 THEME.nav 决定：'chapters' 顶部章节进度条（默认）、'titleBlock' 右上角标题栏（旧样式）、'none'。
// 系列名、署名、印章、版权行来自 SERIES_CFG（制作工具/系列配置.json）；图框样式来自 THEME.frame。
let NOTB=0,NOBAR=0;
const NAV=THEME.nav||(THEME.titleBlock===false?'none':'titleBlock');
const SERIES=SERIES_CFG.series||'';
const FRAME=THEME.frame==='none'?'':THEME.frame==='single'?`<rect x="40" y="40" width="${VW-80}" height="${VH-80}" fill="none" stroke="${C.ink}" stroke-width="2"/>`:`<rect x="40" y="40" width="${VW-80}" height="${VH-80}" fill="none" stroke="${C.ink}" stroke-width="2.5"/><rect x="52" y="52" width="${VW-104}" height="${VH-104}" fill="none" stroke="${C.ink}" stroke-width="1"/>`;
// 按显示宽度折行：汉字算 1，英文数字算 0.55；优先在「；」「，」「、」「 / 」后断，不在左括号、书名号后断（v2.0：资料来源页长行自动换行）
function wrapW(s,max){const cw=ch=>/[\x00-\xff]/.test(ch)?0.55:1;const W_=x=>[...x].reduce((a,c)=>a+cw(c),0);
 const toks=s.match(/[^；，、]+[；，、]?/g)||[s];const out=[];let cur='';
 const hard=t=>{let c='',w=0;const r=[];for(const ch of [...t]){if(w+cw(ch)>max&&c){let k=c.length;while(k>1&&'《（(「“'.includes(c[k-1]))k--;r.push(c.slice(0,k));c=c.slice(k);w=W_(c);}c+=ch;w+=cw(ch);}return [r,c];};
 for(const t of toks){if(W_(cur+t)<=max){cur+=t;continue;}if(cur)out.push(cur.trim());if(W_(t)<=max){cur=t;continue;}const [r,c]=hard(t);out.push(...r);cur=c;}
 if(cur.trim())out.push(cur.trim());return out;}
function titleBlock(rows){if(NAV!=='titleBlock'||!rows||!rows.length)return'';const bx_=VW-540,by=70,bw=460,bh=150;let fr=`<g><rect x="${bx_}" y="${by}" width="${bw}" height="${bh}" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.5"/>`;
 rows.forEach(([k,v],i)=>{const yy=by+i*50;if(i)fr+=`<line x1="${bx_}" y1="${yy}" x2="${bx_+bw}" y2="${yy}" stroke="${C.ink}" stroke-width="1"/>`;fr+=`<text x="${bx_+16}" y="${yy+34}" ${F(20,C.sub)}>${k}</text><text x="${bx_+bw-18}" y="${yy+36}" text-anchor="end" ${F(28,C.ink)}>${v}</text>`;});
 return fr+`<line x1="${bx_+130}" y1="${by}" x2="${bx_+130}" y2="${by+bh}" stroke="${C.ink}" stroke-width="1"/></g>`;}
// ---- 顶部章节进度条（v2.1，H8 2026-11-22 在特辑里定：不用右上角标题栏，顶部分段，当前一节红线走进度）----
// 章节来自 batch.json 的 chapters：[["开场","O-1"],["车站修在哪里","1-1"],…]，写整集的全部章节，每节给出它第一句的镜号。
// 主题 navLabel='year'（拼贴志）时可写第三项年份：[["造火箭","1-1","2002"],…]，章节名前显示年份而不是 00、01。
// 不在本批的章节：排在本批章节之前的显示为已讲完，之后的显示为未开始；本批开头如果接着上一批的章节，那一节从本批开头算起。
// 没写 chapters 时按镜号前缀自动分：O 开场、1 第一段 …、E 结尾。
function autoChapters(){const seen=[];CUES.forEach(c=>{if(c.id==='SRC'||c.id==='END')return;const k=c.id.split('-')[0];if(!seen.find(x=>x[2]===k))seen.push([k==='O'?'开场':k==='E'?'结尾':'第'+'零一二三四五六七八九十'[+k]+'段',c.id,k]);});return seen.map(x=>[x[0],x[1]]);}
function navBar(t){const CH=(typeof BATCH_CHAPTERS!=='undefined'&&BATCH_CHAPTERS.length)?BATCH_CHAPTERS:autoChapters();if(!CH.length)return'';
 const end=Q.SRC?A('SRC')-0.6:TOTAL;const o=clamp((end-t)/0.5)*clamp(t/0.6)*(t<end?1:0);if(o<=0)return'';
 const has=CH.map(c=>!!Q[c[1]]);const fi=has.indexOf(true),li=has.lastIndexOf(true);
 const first=CUES.length?CUES[0].a:0;
 const X0=96,X1=VW-96,g=14,n=CH.length,w=(X1-X0-g*(n-1))/n,Y=THEME.navY||96;let s=`<g opacity="${o}">`;
 CH.forEach(([nm,id],i)=>{let a,b;
  if(has[i]){a=A(id)-0.45;let j=i+1;while(j<n&&!has[j])j++;b=j<n?A(CH[j][1])-0.45:end;}
  else if(fi>=0&&i===fi-1&&first<A(CH[fi][1])-0.5){a=0;b=A(CH[fi][1])-0.45;}
  else if(fi<0||i<fi){a=-2;b=-1;}else{a=1e9;b=1e9+1;}
  const x=X0+i*(w+g);const u=clamp((t-a)/(b-a));const cur=t>=a&&t<b;
  s+=`<line x1="${x}" y1="${Y}" x2="${x+w}" y2="${Y}" stroke="${C.mute}" stroke-opacity=".45" stroke-width="3"/>`;
  if(u>0)s+=`<line x1="${x}" y1="${Y}" x2="${x+w*u}" y2="${Y}" stroke="${cur?C.accent:C.sub}" stroke-width="${cur?5:3}"/>`;
  const lab=(THEME.navLabel==='year'&&CH[i][2])?CH[i][2]:String(i).padStart(2,'0');   // v2.3：拼贴志主题用年份当编号（chapters 第三项）
  s+=`<text x="${x}" y="${Y-14}" ${F(cur?26:24,cur?C.ink:(u>=1?C.sub:C.mute))}>${lab}　${nm}</text>`;});
 return s+'</g>';}
// 资料来源页（cue id 'SRC'）。长行自动换行：lines 每行约 60 字宽、notes 的值约 44 字宽；放不下时缩小行距
function sourcesPage(t,o){const a=A('SRC');const e=k=>pr(t,a+k,a+k+.5);const SC=typeof SOURCES!=='undefined'?SOURCES:{lines:[],notes:[]};
 let h=`<rect x="0" y="0" width="${VW}" height="${VH}" fill="${C.bg}" opacity="${o}"/><g opacity="${o}">`;
 h+=`<text x="${VCX}" y="150" text-anchor="middle" ${FS(52,C.ink,`opacity="${e(0)}" letter-spacing="6"`)}>资料来源</text><line x1="${VCX-240*e(.2)}" y1="185" x2="${VCX+240*e(.2)}" y2="185" stroke="${C.accent}" stroke-width="3"/>`;
 const L=[];SC.lines.forEach((s,i)=>wrapW(s,SC.lineMax||60).forEach((x,k)=>L.push([i,x,k>0])));
 const NT=SC.notes.map(([k,v])=>[k,wrapW(v,SC.noteMax||44)]);const nNote=NT.reduce((s,n)=>s+n[1].length,0);
 let lh=58,nh=62;const room=820-260;const need=L.length*lh+80+nNote*nh+(NT.length?40:0);if(need>room){const f=room/need;lh=Math.max(34,lh*f);nh=Math.max(38,nh*f);}
 let y=260;L.forEach(([i,x,cont])=>{h+=`<text x="${VCX}" y="${y}" text-anchor="middle" ${F(24,C.ink,`opacity="${e(.4+i*.12)}"`)}>${x}</text>`;y+=cont?lh*0.8:lh;});
 const ly=SC.ruleY||Math.max(y-lh+40,y-20);h+=`<line x1="200" y1="${ly}" x2="${VW-200}" y2="${ly}" stroke="${C.sub}" stroke-width="1" opacity="${e(1.1)}"/>`;
 let ny=ly+Math.min(80,nh+18);NT.forEach(([k,vs],i)=>{const q=e(1.3+i*.2);h+=`<text x="${VCX-540}" y="${ny}" text-anchor="end" ${F(26,C.sub,`opacity="${q}"`)}>${k}</text>`;vs.forEach((v,j)=>{h+=`<text x="${VCX-510}" y="${ny+j*nh*0.72}" ${F(j?24:28,C.ink,`opacity="${q}"`)}>${v}</text>`;});ny+=nh+(vs.length-1)*nh*0.72;});
 h+=`<text x="${VCX}" y="${Math.max(900,Math.min(1010,ny+10))}" text-anchor="middle" ${F(22,C.sub,`opacity="${e(2.0)}"`)}>${SC.foot||'完整核对清单与网址见视频简介'}</text></g>`;return h;}
// 署名页（cue id 'END'）：系列名、集名、制作信息、印章、示意声明、版权；最后 1 秒淡到墨色。署名、印章、版权行读 SERIES_CFG
function creditsPage(t,o){const a=A('END');const e=k=>pr(t,a+k,a+k+.6);const CR_=typeof CREDITS!=='undefined'?CREDITS:{episode:'',disclaimer:''};
 let h=`<rect x="0" y="0" width="${VW}" height="${VH}" fill="${C.bg}" opacity="${o}"/><g opacity="${o}">`;
 h+=`<text x="${VCX}" y="210" text-anchor="middle" ${FS(60,C.ink,`opacity="${e(.1)}" letter-spacing="6"`)}>${SERIES}</text>`;
 h+=`<text x="${VCX}" y="275" text-anchor="middle" ${F(30,C.sub,`opacity="${e(.4)}" letter-spacing="3"`)}>${CR_.episode}</text>`;
 h+=`<line x1="${VCX-300*e(.6)}" y1="310" x2="${VCX+300*e(.6)}" y2="310" stroke="${C.accent}" stroke-width="3"/>`;
 const rows=CR_.rows||SERIES_CFG.credits||[['制作',SERIES_CFG.author||''],['配音','AI 语音合成'],['资料来源','见视频简介']];
 rows.forEach(([k,v],i)=>{const q=e(.9+i*.3),y=410+i*64;h+=`<text x="${VCX-200}" y="${y}" text-anchor="end" ${F(28,C.sub,`opacity="${q}"`)}>${k}</text><text x="${VCX-160}" y="${y}" ${F(30,C.ink,`opacity="${q}"`)}>${v}</text>`;});
 const seal=[...(SERIES_CFG.seal||'')].slice(0,2);const sq=e(2.2);if(seal.length)h+=`<g transform="translate(${VW-280} 470) rotate(-3)" opacity="${sq}"><rect x="-55" y="-55" width="110" height="110" rx="8" fill="${C.accent}"/><rect x="-45" y="-45" width="90" height="90" rx="4" fill="none" stroke="${C.surface}" stroke-width="4"/>${seal.length==2?`<text x="0" y="-6" text-anchor="middle" ${FS(40,C.surface)}>${seal[0]}</text><text x="0" y="38" text-anchor="middle" ${FS(40,C.surface)}>${seal[1]}</text>`:`<text x="0" y="22" text-anchor="middle" ${FS(64,C.surface)}>${seal[0]}</text>`}</g>`;
 h+=`<text x="${VCX}" y="850" text-anchor="middle" ${F(22,C.sub,`opacity="${e(2.6)}"`)}>${CR_.disclaimer}</text><text x="${VCX}" y="900" text-anchor="middle" ${F(24,C.sub,`opacity="${e(2.8)}" letter-spacing="2"`)}>${SERIES_CFG.copyright||''}</text>`;
 h+=`</g>`;const f=pr(t,TOTAL-1,TOTAL);if(f>0)h+=`<rect width="${VW}" height="${VH}" fill="${C.ink}" opacity="${f}"/>`;return h;}
function tkPlace(x,y,w,o){const im=document.getElementById('tk');if(!im)return;im.style.opacity=o;im.style.transform=`translate(${x}px,${y}px) scale(${w/1200})`;}
function render(t){T=t;NOTB=0;NOBAR=0;const S={tk:null,map:0};let h=DEFS+(typeof CLDEFS!=='undefined'?CLDEFS:'')+shots(t,S);let o,full=false;
 o=vis('SRC');if(o>0&&t>=A('SRC')-0.45){h+=sourcesPage(t,o);if(o>=1)full=true;}
 o=vis('END');if(!full&&o>0&&t>=A('END')-0.45){h+=(typeof creditsPageTheme==='function'?creditsPageTheme:creditsPage)(t,o);if(o>=1)full=true;}
 const endO=Math.max(vis('SRC')*(Q.SRC&&t>=A('SRC')-0.45?1:0),vis('END')*(Q.END&&t>=A('END')-0.45?1:0));
 const [tkO,tkX,tkY,tkW]=S.tk||[0,0,0,0];
 if(tkO>0)tkPlace(tkX,tkY,tkW,tkO*(1-endO));else{const im=document.getElementById('tk');if(im)im.style.opacity=0;}
 const mp=document.getElementById('map');if(mp)mp.style.opacity=S.map*(1-endO);
 if(full){document.getElementById('bg').innerHTML='';document.getElementById('fg').innerHTML=h;return;}
 let fr=FRAME;
 if(NAV==='titleBlock'&&!NOTB&&!(tkO>0&&tkX+tkW>VW-560&&tkY<240))fr+=titleBlock(titleRows(t));
 if(NAV==='chapters'&&!NOBAR)fr+=navBar(t);
 h+=sub(t);
 document.getElementById('bg').innerHTML=`<g opacity="${1-endO}">${fr}</g>`;document.getElementById('fg').innerHTML=h;}
async function init(){const c=window.CUESDATA||await (await fetch('cues.json')).json();   // v2.0：优先读 cues.js（file:// 打开时 fetch 不可用）
 CUES=c.cues;TOTAL=c.total;CUES.forEach(x=>Q[x.id]=x);buildSubs();
 const chars=[...new Set((document.scripts[document.scripts.length-1].textContent+Object.values(TXT).join('')+'0123456789').split(''))].join('');
 try{await document.fonts.load(`${FONT_SANS.weight} 40px "${FONT_SANS.family}"`,chars);await document.fonts.load(`${FONT_SERIF.weight} 40px "${FONT_SERIF.family}"`,chars);}catch(e){console.error(e)}
 const pre=document.getElementById('pre');pre.innerHTML=`<span style="font-family:'${FONT_SANS.family}';font-weight:${FONT_SANS.weight}">${chars.replace(/[<>&]/g,'')}</span><span style="font-family:'${FONT_SERIF.family}'">${chars.replace(/[<>&]/g,'')}</span>`;
 for(const im of document.querySelectorAll('img')){if(!im.complete)await new Promise(r=>{im.onload=r;im.onerror=r;});}
 await document.fonts.ready;render(0);window.READY=1;}
window.render=render;init();
