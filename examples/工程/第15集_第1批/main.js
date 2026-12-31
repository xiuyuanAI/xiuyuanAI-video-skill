// ================= 第 15 集 · 第 1 批（开场、第一段、第二段）=================
// 共用库 v1.2。分寸：城市平面全是示意，不写城市名、不画空楼；人只用灰色点阵；不画全国地图、不画界线；
// 通勤数字只用一个口径并写数据时间；227 / 44 写「班 / 日 · 单向」；两难两张卡一样大。
const TKH=741;                        // tk1200.png 高（1200×741，姓名、证件号、票号条码已用墨色块盖住）
const TKLAB='AI 复原示意 · 非实物';    // H8 2026-11-21 说明
// ---------- 小工具 ----------
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function pl(x,y,txt,o,col=C.ink,fs=28){return chip(x,y,txt,o,col,fs);}
// 不规则老城轮廓（示意）：中心、半径、种子；返回点列
function blobPts(cx,cy,r,seed=3,n=14){const R=rng(seed);const P=[];for(let i=0;i<n;i++){const a=i/n*CIRC;const rr=r*(0.82+0.3*R());P.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.78]);}P.push(P[0]);return smooth(P,6);}
// 老城：淡墨填色 + 街格（裁在轮廓内）
let CLIPN=0;
function oldTown(cx,cy,r,o,seed=3,grid=1){if(o<=0)return'';const P=blobPts(cx,cy,r,seed);const id='ct'+(CLIPN++);
 let h=`<g opacity="${o}"><clipPath id="${id}"><path d="${pathD(P)}Z"/></clipPath><path d="${pathD(P)}Z" fill="${C.sub}" fill-opacity=".16" stroke="${C.sub}" stroke-width="3"/>`;
 if(grid){h+=`<g clip-path="url(#${id})" stroke="${C.sub}" stroke-opacity=".45" stroke-width="2">`;for(let k=-6;k<=6;k++){h+=`<line x1="${cx+k*r/5}" y1="${cy-r}" x2="${cx+k*r/5+20}" y2="${cy+r}"/><line x1="${cx-r*1.3}" y1="${cy+k*r/5}" x2="${cx+r*1.3}" y2="${cy+k*r/5-14}"/>`;}h+='</g>';}
 return h+'</g>';}
// 车站方块
function stn(x,y,o,lab='',col=C.accent,sz=34,ldy=-34){if(o<=0)return'';return `<g opacity="${o}"><rect x="${x-sz/2}" y="${y-sz/2}" width="${sz}" height="${sz}" fill="${col}" stroke="${C.ink}" stroke-width="2.5"/>${lab?`<text x="${x}" y="${y+ldy}" text-anchor="middle" ${F(28,C.ink,`stroke="${C.bg}" stroke-width="7" paint-order="stroke"`)}>${lab}</text>`:''}</g>`}
// 规划格子（只写功能，不画楼）
function planCells(cx,cy,o,u,cells){if(o<=0)return'';let h=`<g opacity="${o}">`;cells.forEach(([dx,dy,w,hh,lab],i)=>{const q=clamp(u*cells.length-i);if(q<=0)return;
 h+=`<rect x="${cx+dx}" y="${cy+dy}" width="${w}" height="${hh}" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="8 6" opacity="${q}"/>`;if(lab)h+=`<text x="${cx+dx+w/2}" y="${cy+dy+hh/2+9}" text-anchor="middle" ${F(24,C.sub,`opacity="${q}"`)}>${lab}</text>`;});return h+'</g>';}
const CELLS=[[-150,-150,120,90,'商务'],[-20,-150,120,90,'住宅'],[110,-150,110,90,''],[-150,60,120,90,'会展'],[-20,60,120,90,''],[110,60,110,90,'住宅'],[60,-40,120,80,''],[-180,-40,90,80,'']];
// 文件线稿
function docCard(x,y,w,hh,o,lines,sub='',col=C.ink){if(o<=0)return'';let h=`<g opacity="${o}">${shadowCard(x,y,w,hh,1)}`;
 lines.forEach((s,i)=>{h+=`<text x="${x+w/2}" y="${y+62+i*46}" text-anchor="middle" ${FS(34,col)}>${s}</text>`;});
 const yy=y+62+lines.length*46;if(sub)h+=`<text x="${x+w/2}" y="${yy+6}" text-anchor="middle" ${F(24,C.sub)}>${sub}</text>`;
 h+=`<line x1="${x+36}" y1="${yy+30}" x2="${x+w-36}" y2="${yy+30}" stroke="${col}" stroke-width="2"/>`;
 for(let i=0;i<8;i++){const ly=yy+70+i*34;if(ly>y+hh-24)break;h+=`<line x1="${x+40}" y1="${ly}" x2="${x+w-40-(i*37%70)}" y2="${ly}" stroke="${C.sub}" stroke-width="2" opacity=".45"/>`;}
 return h+'</g>';}
// 原文引语：红线划出
function quoteLine(x,y,txt,o,u,fs=40,anchor='start'){if(o<=0)return'';const w=[...txt].length*fs;const x0=anchor==='middle'?x-w/2:x;
 return `<g opacity="${o}"><text x="${x}" y="${y}" text-anchor="${anchor}" ${F(fs,C.ink)}>${txt}</text><line x1="${x0}" y1="${y+14}" x2="${x0+w*clamp(u)}" y2="${y+14}" stroke="${C.accent}" stroke-width="5"/></g>`;}
// 方格阵：n×n，填 k 格
function pctGrid(x,y,cols,rows,cell,k,o,col=C.accent,hollowRest=0){if(o<=0)return'';let h=`<g opacity="${o}">`;const N=cols*rows;
 for(let i=0;i<N;i++){const cx=x+(i%cols)*cell,cy=y+Math.floor(i/cols)*cell;const f=clamp(k-i);
  h+=`<rect x="${cx+3}" y="${cy+3}" width="${cell-6}" height="${cell-6}" fill="${f>0?col:(hollowRest?'none':C.surface)}" fill-opacity="${f>0?.2+.8*f:1}" stroke="${f>0?col:C.sub}" stroke-width="2"/>`;}
 return h+'</g>';}
// 客车（城际客运班车）线稿
function bus(x,y,s,o,col=C.sub){if(o<=0)return'';return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="${C.surface}" stroke="${col}" stroke-width="3"><rect x="-40" y="-26" width="80" height="40" rx="6"/>${[-28,-12,4,20].map(xx=>`<rect x="${xx}" y="-18" width="12" height="12" fill="none" stroke-width="2"/>`).join('')}<circle cx="-22" cy="16" r="7"/><circle cx="22" cy="16" r="7"/></g>`}
function car(x,y,s,o,col=C.sub){if(o<=0)return'';return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="${C.surface}" stroke="${col}" stroke-width="3"><path d="M-36 8 V-6 L-22 -8 L-12 -22 H14 L24 -8 L36 -6 V8 Z"/><circle cx="-20" cy="10" r="7"/><circle cx="20" cy="10" r="7"/></g>`}
// 小房子（拆迁示意）
function house(x,y,o,dashed=0){if(o<=0)return'';return `<path d="M${x-16} ${y+14} V${y-4} L${x} ${y-18} L${x+16} ${y-4} V${y+14} Z" fill="${dashed?'none':C.surface}" stroke="${dashed?C.sub:C.ink}" stroke-width="2.5" ${dashed?'stroke-dasharray="5 4"':''} opacity="${o}"/>`}
// 手机线稿（屏上只写 12306）
function phone(x,y,o){if(o<=0)return'';return `<g opacity="${o}">${shadowCard(x,y,220,400,1)}<rect x="${x+18}" y="${y+50}" width="184" height="290" fill="${C.bg}" stroke="${C.sub}" stroke-width="2"/><text x="${x+110}" y="${y+110}" text-anchor="middle" ${F(34,C.ink)}>12306</text>${[0,1,2,3].map(i=>`<rect x="${x+36}" y="${y+150+i*42}" width="${148-(i%2)*40}" height="20" fill="${C.sub}" fill-opacity=".25"/>`).join('')}<circle cx="${x+110}" cy="${y+368}" r="14" fill="none" stroke="${C.ink}" stroke-width="2"/></g>`}
// 点阵在两点间来回（通勤人流示意）
function flowDots(P,n,o,ph,col=C.sub,r=6,back=1){if(o<=0)return'';const L=polyLen(P);let h=`<g opacity="${o}">`;for(let i=0;i<n;i++){let s=((i/n)+ph*0.08)%1;if(back&&i%2)s=1-s;const p=polyAt(P,s*L);h+=`<circle cx="${p[0].toFixed(1)}" cy="${(p[1]+(i%3-1)*10).toFixed(1)}" r="${r}" fill="${col}"/>`;}return h+'</g>';}
function src(txt,o,x=1840,y=930){return note(txt,o,x,y);}

function shots(t,S){let h='',o;
 // ================= 开场 =================
 o=grp(['O-1','O-2']);if(o>0){const a=A('O-1');const sl=pr(t,a-.6,a+1.2);const mv=at('O-2')?pr(t,A('O-2')-.3,A('O-2')+.9):0;
  const W_=lerp(1000,560,mv),X_=lerp(460,110,mv),Y_=lerp(lerp(1150,160,sl),110,mv);const s=W_/1200;S.tk=[o,X_,Y_,W_];
  const g1=tw('O-1','D2970',.5)*(1-tw('O-1','2016 年',.5)),dt=tw('O-1','2016 年',.5)*(1-mv);
  h+=tkBox(X_,Y_,W_,[110,105,980,120],o*g1,C.accent)+tkBox(X_,Y_,W_,[75,245,620,62],o*dt,C.accent);
  h+=hint(X_+W_/2,Y_+TKH*s+38,TKLAB,o,C.sub,24,'middle');
  if(at('O-2')){const q=R0('O-2');const G=[1600,800],Y=[940,520];const P=smooth([G,[1400,760],[1220,640],[1080,600],Y],8);
   let m=`<g opacity="${o*q}">`;
   for(let k=0;k<4;k++){const P2=blobPts(930,500,60+k*42,7+k,12);m+=`<path d="${pathD(P2)}Z" fill="none" stroke="${C.sub}" stroke-width="1.8" opacity="${.55-k*.1}"/>`;}
   for(let k=0;k<3;k++){const P2=blobPts(1180,470+k*0,40+k*36,21+k,10);m+=`<path d="${pathD(P2)}Z" fill="none" stroke="${C.sub}" stroke-width="1.6" opacity="${.45-k*.1}"/>`;}
   m+=drawOn(P,pr(t,A('O-2')+.2,A('O-2')+2),C.accent,6)+dot(G[0],G[1],'广州南',1,24,10)+dot(Y[0],Y[1],'',pr(t,A('O-2')+1.6,A('O-2')+2.2),-26,10,C.accent);
   m+=`<text x="${Y[0]-30}" y="${Y[1]+12}" text-anchor="end" ${F(40,C.accent,`stroke="${C.bg}" stroke-width="8" paint-order="stroke" opacity="${pr(t,A('O-2')+1.6,A('O-2')+2.2)}"`)}>阳朔</text>`;
   m+=hint(Y[0]-30,Y[1]+52,'广西桂林',tw('O-2','广西桂林',.5),C.sub,26,'end')+SY(1)+'</g>';h+=m;}}
 o=vis('O-3');if(o>0){const a=A('O-3');const z=pr(t,a+1,a+5);const sc=lerp(1.9,1,z);const R=rng(15);
  let m=`<g opacity="${o}" transform="translate(960 580) scale(${sc}) translate(-960 -580)">`;
  const pts=[];for(let i=0;i<30;i++){pts.push([260+R()*1400,300+R()*560,R()]);}
  pts.push([960,580,.5]);
  pts.forEach(([x,y,r],i)=>{const q=pr(t,a+1.2+i*.08,a+1.7+i*.08);if(i==pts.length-1)return;
   const nb=pts.map((p,k)=>[Math.hypot(p[0]-x,p[1]-y),k]).filter(d=>d[1]!=i).sort((u,v)=>u[0]-v[0]).slice(0,2);
   nb.forEach(([d,k])=>{if(d>420)return;const j=pts[k];m+=`<line x1="${x}" y1="${y}" x2="${lerp(x,j[0],q)}" y2="${lerp(y,j[1],q)}" stroke="${C.accent}" stroke-width="2.5" opacity="${.6*q}"/>`;});
   m+=`<circle cx="${x}" cy="${y}" r="${5+r*9}" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.5" opacity="${q}"/>`;});
  m+=drawOn([[500,700],[760,640],[960,580]],pr(t,a-.3,a+.8),C.accent,7)+`<circle cx="960" cy="580" r="13" fill="${C.surface}" stroke="${C.ink}" stroke-width="4"/>`;
  h+=m+'</g>'+SY(o);}
 o=grp(['O-4','O-5']);if(o>0){const q4=R0('O-4');const v=5*pr(t,A('O-4')+.2,A('O-4')+2.4);
  h+=`<g ${fall(q4)}>`+numCard(200,380,`${v.toFixed(v<5?1:0)} 万公里`,'2025 年底 · 高铁营业里程',o*q4,620)+'</g>'+hint(510,640,'据新华社 2025-12-26',o*q4,C.sub,22,'middle');
  if(at('O-5')){const q=R0('O-5');const k=97*pr(t,W('O-5','97%')-1.2,W('O-5','97%')+.6);
   h+=hint(1300,300,'城区人口 50 万以上城市',o*q,C.ink,30,'middle')+pctGrid(1070,330,10,10,46,k,o*q,C.accent,1);
   h+=`<text x="1300" y="860" text-anchor="middle" ${F(44,C.accent,`opacity="${o*tw('O-5','97%',.5)}"`)}>97% · 通高铁</text>`+hint(1300,900,'据人民日报海外版 2025-12-27',o*q,C.sub,22,'middle');}}
 o=vis('O-6');if(o>0){NOTB=1;const L=['车站修在哪里','两座城之间','山里的县城'],K=['车站修在哪里','两座城市之间','山里的县城'];
  L.forEach((s,i)=>{const q=tw('O-6',K[i],.6,-.3);const x=200+i*540;h+=`<g ${fall(q)}>`+qcard(x,560,440,140,s,o*q,i==0,44)+'</g>';
   const cx=x+225,cy=430;if(i==0)h+=stn(cx,cy,o*q,'',C.accent,44)+`<rect x="${cx-90}" y="${cy-60}" width="180" height="120" fill="none" stroke="${C.sub}" stroke-width="2" stroke-dasharray="8 6" opacity="${o*q}"/>`;
   if(i==1)h+=`<g opacity="${o*q}"><line x1="${cx-110}" y1="${cy}" x2="${cx+110}" y2="${cy}" stroke="${C.accent}" stroke-width="5"/>${dot(cx-110,cy,'',1)}${dot(cx+110,cy,'',1)}</g>`;
   if(i==2)h+=mini('山',cx-30,cy,o*q,1.3)+`<g opacity="${o*q}"><line x1="${cx+20}" y1="${cy+40}" x2="${cx+120}" y2="${cy+40}" stroke="${C.accent}" stroke-width="5"/>${dot(cx+20,cy+40,'',1,0,0,C.ink,30,10)}</g>`;});}
 o=vis('O-7');if(o>0){NOTB=1;const q=R0('O-7');h+=bigWord(960,560,'高铁改写城市',o*q,C.ink,104)+`<line x1="${960-300*q}" y1="610" x2="${960+300*q}" y2="610" stroke="${C.accent}" stroke-width="4" opacity="${o}"/>`+hint(960,670,'第十五集 · 2010—今',o*q,C.sub,32,'middle');}

 // ================= 第一段 · 车站修在哪里 =================
 // 1-1 城市平面：老城、城外车站、接驳虚线
 o=vis('1-1');if(o>0){const a=A('1-1');const q=R0('1-1');
  h+=oldTown(640,600,280,o*q,3)+drawOn([[160,300],[1100,250],[1800,330]],pr(t,a,a+1.6),C.accent,7);
  const st=[1320,286];h+=stn(st[0],st[1],o*pr(t,a+1.2,a+1.8),'高铁站',C.accent,40,-40);
  const P=[[st[0],st[1]+24],[1240,420],[1020,520],[860,580]];const u=pr(t,W('1-1','下了车')-.2,W('1-1','下了车')+2.2);
  h+=`<g opacity="${o}">`+dash(subPath(P,0,u),C.ink,4,1,'14 10')+'</g>';
  ['地铁','公交','出租车'].forEach((s,i)=>{h+=pl(1360,440+i*90,s,o*tw('1-1',s,.5),C.ink,30);});
  h+=hint(640,940-40,'老城',o*q,C.sub,26,'middle')+SY(o);}
 // 1-2 / 1-3 报告 + 接驳横条 + 南京刻度尺
 o=grp(['1-2','1-3']);if(o>0){const q=R0('1-2');
  h+=docCard(120,270,420,560,o*q,['中国的高速铁路发展'],'世界银行 · 2019');
  const in3=at('1-3')?R0('1-3'):0;
  const bo=(1-in3);if(bo>0){const x0=640,x1=1760,y=560,j=140;const u=pr(t,A('1-2')+1,A('1-2')+3);
   h+=`<g opacity="${o*bo}"><rect x="${x0+j}" y="${y-40}" width="${(x1-x0-2*j)*u}" height="80" fill="${C.accent}" fill-opacity=".85"/>`;
   const ju=tw('1-2','接驳',.6);h+=`<rect x="${x0}" y="${y-40}" width="${j}" height="80" fill="url(#hatch)" stroke="${C.sub}" stroke-width="2" opacity="${ju}"/><rect x="${x1-j}" y="${y-40}" width="${j}" height="80" fill="url(#hatch)" stroke="${C.sub}" stroke-width="2" opacity="${ju}"/>`;
   h+=`<text x="${(x0+x1)/2}" y="${y-64}" text-anchor="middle" ${F(32,C.accent,`opacity="${u}"`)}>站到站 · 平均速度快</text><text x="${x0+j/2}" y="${y+86}" text-anchor="middle" ${F(28,C.sub,`opacity="${ju}"`)}>接驳</text><text x="${x1-j/2}" y="${y+86}" text-anchor="middle" ${F(28,C.sub,`opacity="${ju}"`)}>接驳</text>`;
   h+=hint(x0,y+160,'市中心',ju,C.ink,26)+hint(x1,y+160,'市中心',ju,C.ink,26,'end')+SY(o*bo)+'</g>';}
  if(in3>0){const x0=660,ppk=23,y=600;const u=pr(t,A('1-3')+.2,A('1-3')+2.6);const L=47*ppk*u;
   h+=`<g opacity="${o*in3}"><line x1="${x0}" y1="${y}" x2="${x0+L}" y2="${y}" stroke="${C.ink}" stroke-width="3"/>`;
   for(let k=0;k<=47;k++){if(k*ppk>L)break;h+=`<line x1="${x0+k*ppk}" y1="${y}" x2="${x0+k*ppk}" y2="${y-(k%10==0?26:k%5==0?18:10)}" stroke="${C.ink}" stroke-width="${k%10==0?2.5:1.5}"/>`;if(k%10==0)h+=`<text x="${x0+k*ppk}" y="${y+36}" text-anchor="middle" ${F(22,C.sub)}>${k}</text>`;}
   h+=dot(x0,y,'',1)+`<text x="${x0}" y="${y-60}" text-anchor="middle" ${F(30,C.ink)}>市中心</text>`;
   const qs=tw('1-3','16 公里',.5),qa=tw('1-3','47 公里',.5);
   h+=stn(x0+16*ppk,y-70,qs,'',C.accent,30)+`<line x1="${x0+16*ppk}" y1="${y-50}" x2="${x0+16*ppk}" y2="${y}" stroke="${C.accent}" stroke-width="3" opacity="${qs}"/>`+pl(x0+16*ppk,y-130,'高铁车站 · 16 公里',qs,C.accent,28);
   h+=`<circle cx="${x0+47*ppk}" cy="${y-70}" r="16" fill="${C.surface}" stroke="${C.sub}" stroke-width="3" opacity="${qa}"/><line x1="${x0+47*ppk}" y1="${y-50}" x2="${x0+47*ppk}" y2="${y}" stroke="${C.sub}" stroke-width="3" opacity="${qa}"/>`+pl(x0+47*ppk-110,y-130,'机场 · 47 公里',qa,C.ink,28);
   h+=hint(x0,y+110,'南京 · 世界银行 2019 · 公里',in3,C.sub,24)+'</g>';}}
 // 1-4 长春—吉林
 o=vis('1-4');if(o>0){const a=A('1-4');const q=R0('1-4');const C1=[480,430],C2=[1440,430];
  h+=oldTown(C1[0],C1[1],150,o*q,5,0)+oldTown(C2[0],C2[1],150,o*q,9,0);
  const qr=tw('1-4','城际铁路',.6);h+=`<g opacity="${o}">`+drawOn([C1,C2],qr,C.accent,7)+'</g>'+hint(960,400,'城际铁路',o*qr,C.accent,28,'middle');
  const qs=tw('1-4','两头的车站',.5);h+=stn(C1[0],C1[1],o*qs,'',C.accent,36)+stn(C2[0],C2[1],o*qs,'',C.accent,36);
  h+=`<text x="${C1[0]}" y="${C1[1]-150}" text-anchor="middle" ${F(40,C.ink,`opacity="${o*q}"`)}>长春</text><text x="${C2[0]}" y="${C2[1]-150}" text-anchor="middle" ${F(40,C.ink,`opacity="${o*q}"`)}>吉林</text>`;
  h+=hint(C1[0],C1[1]+60,'市中心',o*qs,C.sub,22,'middle')+hint(C2[0],C2[1]+60,'市中心',o*qs,C.sub,22,'middle');
  const qb=tw('1-4','城际客运班车',.6),kill=tw('1-4','几乎被淘汰',2.2,0);
  for(let i=0;i<12;i++){const keep=i==3||i==8;const f=keep?1:clamp(1-(kill*12-((i*5)%12))/2);h+=bus(560+i*72,700,.8,o*qb*f);}
  h+=hint(960,770,'城际客运班车',o*qb,C.sub,24,'middle');
  const q1=tw('1-4','每 5 到 10 分钟',.5),q2=tw('1-4','减少到',.5);
  h+=pl(620,860,'每 5—10 分钟一班',o*q1,C.ink,28)+`<line x1="${800}" y1="852" x2="${1080}" y2="852" stroke="${C.sub}" stroke-width="3" marker-end="url(#ak)" opacity="${o*q2}"/>`+pl(1280,860,'每天一两班',o*q2,C.accent,28);
  h+=src('世界银行 2019',o);}
 // 1-5 车站远离城区：小汽车、公共汽车仍有竞争力
 o=vis('1-5');if(o>0){const a=A('1-5');const q=R0('1-5');h+=oldTown(480,560,200,o*q,11);const st=[1520,560];
  h+=`<g opacity="${o}">`+dash(subPath([[680,560],[st[0]-24,560]],0,pr(t,a,a+1.4)),C.ink,4,1,'14 10')+'</g>'+stn(st[0],st[1],o*pr(t,a+.8,a+1.4),'高铁站',C.accent,40,-44);
  const qc=tw('1-5','小汽车',.5);h+=car(980,500,1.3,o*qc,C.ink)+bus(1180,500,1.2,o*tw('1-5','公共汽车',.5),C.ink);
  h+=dimH(700,st[0]-30,660,'很远',o*pr(t,a+1,a+1.8),C.sub,28)+src('世界银行 2019',o)+SY(o,1840,962-0);}
 // 1-6 / 1-7 两难：两张一样大的卡
 o=grp(['1-6','1-7']);if(o>0){const cw=700,ch=560,y0=260;
  const qa=R0('1-6');const xa=160;h+=`<g opacity="${o*qa}">`+shadowCard(xa,y0,cw,ch,1)+oldTown(xa+cw/2,y0+ch/2-20,210,1,13,1);
  const cut=tw('1-6','切开',.8);h+=drawOn([[xa+30,y0+ch/2+120],[xa+cw-30,y0+ch/2-160]],pr(t,A('1-6')+.4,A('1-6')+1.8),C.accent,8);
  [[xa+300,y0+300],[xa+350,y0+262],[xa+400,y0+228]].forEach(([x,y])=>{h+=house(x,y,1-tw('1-6','拆迁',.6))+house(x,y,tw('1-6','拆迁',.6),1);});
  h+=`<text x="${xa+cw/2}" y="${y0+ch-28}" text-anchor="middle" ${F(34,C.ink)}>穿过老城</text>`+'</g>';
  if(at('1-7')){const qb=R0('1-7');const xb=1060;h+=`<g opacity="${o*qb}">`+shadowCard(xb,y0,cw,ch,1)+oldTown(xb+230,y0+ch/2-20,150,1,17,1);
   h+=dash([[xb+380,y0+ch/2-20],[xb+600,y0+ch/2-20]],C.ink,4,1,'12 9')+stn(xb+620,y0+ch/2-20,1,'',C.accent,36)+`<text x="${xb+cw/2}" y="${y0+ch-28}" text-anchor="middle" ${F(34,C.ink)}>离城太远</text></g>`;}
  h+=SY(o);}
 // 1-8 / 1-9 指导意见
 o=grp(['1-8','1-9']);if(o>0){const q=R0('1-8');const op=at('1-9')?R0('1-9'):0;const dx=lerp(160,120,op);
  h+=docCard(dx,250,lerp(760,620,op),640,o*q,['关于推进高铁站周边区域','合理开发建设的指导意见'],'发改基础〔2018〕514 号');
  h+=dateCard(dx,170,'2018-04',o*q*(1-op));
  const N=['国家发展改革委','自然资源部','住房城乡建设部','中国铁路总公司'];
  if(op<1)N.forEach((s,i)=>{const qq=tw('1-8',s,.5,-.3);h+=`<g ${fall(qq,-40)}>`+plain(1060,300+i*130,560,90,s,o*qq*(1-op),34)+'</g>';});
  if(op>0){const u1=tw('1-9','尽量减少',1.2),u2=tw('1-9','尽可能在中心城区',1.2);
   h+=hint(820,380,'新建铁路选线',o*op,C.sub,26)+quoteLine(820,450,'「尽量减少对城市的分割」',o*op,u1,40);
   h+=`<g opacity="${o*u1}"><rect x="1660" y="380" width="120" height="90" fill="${C.surface}" stroke="${C.ink}" stroke-width="2"/><path d="M1670 450 L1770 395" stroke="${C.accent}" stroke-width="4"/><circle cx="1720" cy="425" r="26" fill="${C.sub}" fill-opacity=".2" stroke="${C.sub}" stroke-width="2"/></g>`;
   h+=hint(820,600,'新建车站选址',o*op*u2,C.sub,26)+quoteLine(820,670,'「尽可能靠近城市建成区」',o*op*u2,u2,40);
   h+=`<g opacity="${o*u2}"><rect x="1660" y="600" width="120" height="90" fill="${C.surface}" stroke="${C.ink}" stroke-width="2"/><circle cx="1710" cy="645" r="26" fill="${C.sub}" fill-opacity=".2" stroke="${C.sub}" stroke-width="2"/><rect x="1736" y="636" width="16" height="16" fill="${C.accent}"/></g>`;
   h+=hint(820,780,'指导意见原文（节选）',o*op,C.sub,22);}}
 // 1-10 / 1-11 城外车站周围的规划格子；京沪沿线
 o=vis('1-10');if(o>0){const a=A('1-10');const q=R0('1-10');h+=oldTown(520,600,220,o*q,3);const st=[1260,560];
  h+=stn(st[0],st[1],o,'',C.accent,40)+planCells(st[0],st[1],o,pr(t,a+.4,a+3.6),CELLS)+dash([[740,600],[st[0]-30,565]],C.ink,3,o*.8,'12 9')+SY(o);}
 o=vis('1-11');if(o>0){const a=A('1-11');const q=R0('1-11');const X=1500,Y0=270,Y1=880;
  h+=`<g opacity="${o}">`+drawOn([[X,Y0],[X,Y1]],pr(t,a,a+1.4),C.accent,7)+'</g>'+dot(X,Y0,'北京南',o*q,26,10)+dot(X,Y1,'上海虹桥',o*q,26,10);
  for(let i=1;i<=9;i++){const y=Y0+i*(Y1-Y0)/10;const qq=pr(t,a+.6+i*.12,a+1+i*.12);h+=`<circle cx="${X}" cy="${y}" r="9" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" opacity="${o*qq}"/>`;
   if([1,3,4,6,8].includes(i)){const g=tw('1-11','高铁为依托',.6,-.1+i*.08);h+=`<g opacity="${o*g}"><rect x="${X+24}" y="${y-14}" width="28" height="28" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><rect x="${X+56}" y="${y-14}" width="28" height="28" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/></g>`;}}
  const q1=tw('1-11','「高铁新城」',.5),q2=tw('1-11','「高铁新区」',.5);
  h+=`<g ${fall(q1)}>`+qcard(220,380,520,140,'高铁新城',o*q1,1,48)+'</g>'+`<g ${fall(q2)}>`+qcard(220,580,520,140,'高铁新区',o*q2,1,48)+'</g>';
  h+=hint(220,790,'据每日经济新闻 2021 · 沿线城市不写名',o*q,C.sub,22)+SY(o);}
 // 1-12 四个短语
 o=vis('1-12');if(o>0){const q=R0('1-12');h+=docCard(140,260,520,620,o*q,['指导意见'],'发改基础〔2018〕514 号');
  const P=['初期规模过大','功能定位偏高','发展模式较单一','综合配套不完善'];h+=hint(760,300,'原文：个别地方……不同程度地存在',o*tw('1-12','个别地方',.5),C.sub,26);
  P.forEach((s,i)=>{const u=tw('1-12',s.slice(0,4),.9,-.2);const x=760+(i%2)*520,y=440+Math.floor(i/2)*200;h+=`<g opacity="${o*clamp(u*2)}">`+shadowCard(x,y-80,470,130,1)+'</g>'+quoteLine(x+235,y,s,o*clamp(u*2),u,40,'middle');});}
 // 1-13 / 1-14 / 1-15 2 公里圆与 50 公顷方块（同一比例尺：1 公里 = 130 px）
 o=grp(['1-13','1-14','1-15']);if(o>0){const in15=at('1-15')?R0('1-15'):0;const cx=lerp(760,560,in15),cy=590,K=130;const a=A('1-13');
  const cu=pr(t,W('1-13','2 公里')-.6,W('1-13','2 公里')+1.2);
  let m=`<g opacity="${o}">`;const R=rng(4);for(let i=0;i<26;i++){const ang=R()*CIRC,rr=180+R()*300;const x=cx+Math.cos(ang)*rr,y=cy+Math.sin(ang)*rr*.75;const fade=rr>2*K?1-.85*cu:1;m+=`<rect x="${x-22}" y="${y-16}" width="44" height="32" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-dasharray="6 5" opacity="${R0('1-13')*fade*.8}"/>`;}
  m+=circleDraw(cx,cy,2*K,cu,1,C.accent,3.5)+stn(cx,cy,1,'',C.accent,30);
  m+=`<line x1="${cx}" y1="${cy}" x2="${cx+2*K*cu}" y2="${cy}" stroke="${C.accent}" stroke-width="2.5" stroke-dasharray="8 6"/>`+`<text x="${cx+K+30}" y="${cy+44}" text-anchor="middle" ${F(32,C.accent,`opacity="${cu}" stroke="${C.bg}" stroke-width="8" paint-order="stroke"`)}>2 公里</text>`;
  const sq=.7071*K;const q14=at('1-14')?tw('1-14','50 公顷',.6,-.6):0;
  m+=`<rect x="${cx+18}" y="${cy-sq-18}" width="${sq}" height="${sq}" fill="${C.accent}" fill-opacity="${.35*q14}" stroke="${C.accent}" stroke-width="3" opacity="${q14}"/>`;
  m+=`<text x="${cx+18+sq/2}" y="${cy-sq-34}" text-anchor="middle" ${F(28,C.accent,`opacity="${q14}" stroke="${C.bg}" stroke-width="7" paint-order="stroke"`)}>50 公顷</text>`;
  m+='</g>';h+=m;
  const lx=cx+2*K+60;h+=hint(lx,cy-60,'大城市 · 初期重点开发',o*cu*(1-in15),C.ink,28)+hint(lx,cy-20,'车站周边 2 公里以内',o*cu*(1-in15),C.sub,26);
  h+=hint(lx,cy+60,'铁路站场土地综合开发',o*q14*(1-in15),C.ink,28)+hint(lx,cy+100,'同一项目 · 每个站场平均 ≤ 50 公顷',o*q14*(1-in15),C.sub,26);
  h+=hint(cx,cy+2*K*.0+330,'同一比例尺 · 示意',o*cu,C.sub,22,'middle');
  if(in15>0){const L=['不宜过高预估','避免盲目造城','防控单纯房地产化'],K2=['不宜过高','盲目造城','坚决防控'];h+=hint(1100,300,'中小城市',o*in15,C.ink,32);
   L.forEach((s,i)=>{const q=tw('1-15',K2[i],.5,-.3);h+=`<g ${fall(q)}>`+qcard(1100,340+i*170,640,130,s,o*q,1,40)+'</g>';});h+=hint(1100,880,'指导意见原文',o*in15,C.sub,22);}}
 // 1-16 / 1-17 站城一体
 o=grp(['1-16','1-17']);if(o>0){const a=A('1-16');const q=R0('1-16');h+=oldTown(520,600,220,o*q,3);const st=[1260,560];
  h+=stn(st[0],st[1],o,'',C.accent,40)+planCells(st[0],st[1],o*.9,1,CELLS.slice(0,3).map(c=>[c[0]*.7,c[1]*.6,c[2]*.7,c[3]*.7,'']));
  const g=tw('1-16','快速连接',1);const P=[[740,600],[st[0]-30,565]];h+=dash(P,C.ink,3,o*(1-g),'12 9')+`<g opacity="${o}">`+drawOn(P,g,C.accent2,8)+'</g>';
  h+=pl(1000,520,'公交 · 地铁',o*tw('1-16','公共交通',.5),C.accent2,28)+pl(1260,700,'站城一体',o*g,C.ink,30);
  if(at('1-17')){const L=['停多少车','离城多远','怎么接进城'];L.forEach((s,i)=>{const q2=tw('1-17',s.slice(0,3),.5,-.3);h+=tag(1440,300+i*120,330,s,o*q2,C.ink,32,i==0);});}
  h+=SY(o);}

 // ================= 第二段 · 两座城市之间 =================
 const HN=[[1720,560],[1420,560],[1150,560],[900,560],[640,560],[400,560],[220,560]];  // 上海、昆山南、苏州、无锡、常州、镇江、南京（示意等距）
 o=grp(['2-1','2-2','2-3','2-4']);if(o>0){const a=A('2-1');const in4=at('2-4')?R0('2-4'):0;const dy=-200*in4;
  let m=`<g opacity="${o}" transform="translate(0 ${dy})">`+drawOn([HN[0],HN[6]],pr(t,a+.4,a+2.4),C.accent,8);
  m+=dot(HN[0][0],HN[0][1],'',R0('2-1'))+`<text x="${HN[0][0]}" y="${HN[0][1]+60}" text-anchor="middle" ${F(30,C.ink,`opacity="${R0('2-1')}"`)}>上海 / 上海虹桥</text>`;
  m+=dot(HN[6][0],HN[6][1],'',pr(t,a+2,a+2.5))+`<text x="${HN[6][0]}" y="${HN[6][1]+60}" text-anchor="middle" ${F(30,C.ink,`opacity="${pr(t,a+2,a+2.5)}"`)}>南京</text>`;
  m+=dateCard(220,300,'2010-07-01',R0('2-1')*(1-in4));
  if(at('2-2')){const b=A('2-2');for(let i=1;i<20;i++){const x=lerp(HN[0][0],HN[6][0],i/20);const qq=pr(t,b+1+i*.1,b+1.3+i*.1);m+=`<circle cx="${x}" cy="560" r="6" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.5" opacity="${qq}"/>`;}
   const f3=at('2-3')?1-R0('2-3'):1;m+=dimH(HN[6][0],HN[0][0],470,'301 公里 · 21 座车站',tw('2-2','301',.5)*(1-in4)*f3,C.accent,30)+dot(HN[1][0],HN[1][1],'',tw('2-2','21 座',.5))+`<text x="${HN[1][0]}" y="${HN[1][1]-30}" text-anchor="middle" ${F(26,C.ink,`opacity="${tw('2-2','21 座',.5)}"`)}>昆山南</text>`;
   m+=pl(1380,820,'上海虹桥—南京 · 最快 73 分钟',tw('2-2','73',.5)*(1-in4)*f3,C.accent,30);}
  if(at('2-3')){const nm=[['苏州',2],['无锡',3],['常州',4],['镇江',5]];nm.forEach(([s,i])=>{const qq=tw('2-3',s,.4);m+=dot(HN[i][0],HN[i][1],'',qq)+`<text x="${HN[i][0]}" y="${HN[i][1]-30}" text-anchor="middle" ${F(28,C.ink,`opacity="${qq}"`)}>${s}</text>`;});
   const qa=tw('2-3','同城效应',.8,-.6);[[0,2],[2,3],[3,4],[4,5],[5,6],[0,3],[2,4],[0,6]].forEach(([i,j],k)=>{const x1=HN[i][0],x2=HN[j][0];const mx=(x1+x2)/2,hh=30+Math.abs(x1-x2)*.07;m+=`<path d="M${x1} 548 Q${mx} ${548-hh*2} ${x2} 548" fill="none" stroke="${C.sub}" stroke-width="2" opacity="${qa*(1-in4)}"/>`;});
   m+=`<g opacity="${1-in4}">`+qcard(760,700,400,120,'同城效应',qa,1,44)+hint(960,860,'据新华社 2010-07-01',qa,C.sub,22,'middle')+'</g>';}
  h+=m+'</g>'+SY(o*(1-in4));
  if(in4>0){const b=A('2-4');const X0=560,ppb=4.2,y1=560,y2=720;const u=pr(t,W('2-4','227')-.8,W('2-4','227')+1);const u2=pr(t,W('2-4','44 班')-.8,W('2-4','44 班')+.6);
   h+=`<g opacity="${o*in4}"><line x1="${X0}" y1="470" x2="${X0}" y2="800" stroke="${C.ink}" stroke-width="3"/>`;
   h+=`<rect x="${X0}" y="${y1-40}" width="${227*ppb*u}" height="80" fill="${C.accent}"/><text x="${X0-20}" y="${y1-4}" text-anchor="end" ${F(30,C.ink)}>上海—南京</text><text x="${X0-20}" y="${y1+30}" text-anchor="end" ${F(22,C.sub)}>两条线合计</text>`;
   h+=`<text x="${X0+227*ppb*u+20}" y="${y1+16}" ${F(48,C.accent,`opacity="${u}"`)}>${Math.round(227*u)}</text>`;
   h+=`<rect x="${X0}" y="${y2-40}" width="${44*ppb*u2}" height="80" fill="${C.sub}" fill-opacity=".7"/><text x="${X0-20}" y="${y2-4}" text-anchor="end" ${F(30,C.ink,`opacity="${u2}"`)}>北京—上海</text><text x="${X0-20}" y="${y2+30}" text-anchor="end" ${F(22,C.sub,`opacity="${u2}"`)}>全程</text>`;
   h+=`<text x="${X0+44*ppb*u2+20}" y="${y2+16}" ${F(48,C.ink,`opacity="${u2}"`)}>${Math.round(44*u2)}</text>`;
   h+=hint(X0,850,'单位：班 / 日 · 单向',1,C.ink,26)+hint(1840,880,'世界银行 2019 · 表 2.1 · 2018 年 8 月',1,C.sub,22,'end')+'</g>';
   h+=stamp(1560,760,'当年数据',o*tw('2-4','当年的数据',.5),-6,C.sub,30);}}
 // 2-5 / 2-6 / 2-7 往返上班的人
 o=grp(['2-5','2-6','2-7']);if(o>0){const in6=at('2-6')?R0('2-6'):0;const P=[[lerp(560,300,in6),lerp(560,330,in6)],[lerp(1360,700,in6),lerp(560,330,in6)]];const sc=lerp(1,.6,in6);
  h+=`<g opacity="${o}">`+dot(P[0][0],P[0][1],'',1,0,0,C.ink,30,lerp(30,18,in6))+dot(P[1][0],P[1][1],'',1,0,0,C.ink,30,lerp(30,18,in6));
  h+=`<text x="${P[0][0]}" y="${P[0][1]+lerp(80,60,in6)}" text-anchor="middle" ${F(lerp(38,28,in6),C.ink)}>上海</text><text x="${P[1][0]}" y="${P[1][1]+lerp(80,60,in6)}" text-anchor="middle" ${F(lerp(38,28,in6),C.ink)}>周边城市</text>`;
  h+=flowDots([[P[0][0]+40*sc,P[0][1]],[P[1][0]-40*sc,P[1][1]]],18,1,t,C.sub,lerp(8,5,in6))+'</g>'+SY(o*(1-in6));
  if(in6>0){h+=`<g ${fall(in6)}>`+numCard(960,260,'约 12 万人','上海—苏州 · 上海和周边城市之间最多',o*tw('2-6','12 万',.6,-.4),760,C.accent)+'</g>';
   h+=hint(1340,500,'双向通勤联系 · 不限交通方式',o*tw('2-6','12 万',.6),C.ink,24,'middle')+hint(1340,540,'上海大都市圈通勤报告 2022 · 位置大数据 · 2021 年 9—11 月',o*in6,C.sub,20,'middle');}
  if(at('2-7')){const q=R0('2-7');const k=6*tw('2-7','近六成',1,-.6);h+=hint(960,660,'虹桥商务区 · 跨市流入通勤',o*q,C.ink,28,'middle')+pctGrid(610,690,10,1,70,k,o*q,C.accent,0);
   h+=`<text x="${610+3*70}" y="${820}" text-anchor="middle" ${F(36,C.accent,`opacity="${o*tw('2-7','近六成',.5)}"`)}>近六成 · 住在昆山</text>`;}}
 // 2-8 / 2-9 高铁和地铁两股
 o=grp(['2-8','2-9']);if(o>0){const a=A('2-8');const q=R0('2-8');const L=[[300,440],[1500,440]],M=[[300,700],[1500,700]];
  h+=`<g opacity="${o}">`+drawOn(L,q,C.accent,8)+drawOn(M,tw('2-8','「双 11 号线」',1),C.accent2,8);
  h+=`<text x="260" y="452" text-anchor="end" ${F(30,C.accent)}>高铁</text>`+flowDots(L,14,q,t,C.sub,6,0);
  const qm=tw('2-8','「双 11 号线」',.6);h+=`<g opacity="${qm}"><text x="260" y="712" text-anchor="end" ${F(30,C.accent2)}>地铁</text>${flowDots(M,14,1,t+3,C.sub,6,0)}</g>`;
  h+=pl(900,790,'双 11 号线 · 昆山花桥—上海',qm,C.accent2,28)+dot(1500,700,'嘉定新城',tw('2-8','嘉定新城',.5),26,10)+dot(300,700,'',qm)+dot(300,440,'',q)+'</g>';
  h+=hint(1840,900,'同济大学等 · 2025 长三角城市跨城通勤年度报告',o*qm,C.sub,20,'end');
  if(at('2-9')){const q9=R0('2-9');h+=plain(660,540,600,100,'同城化 · 不只靠高铁',o*q9,40);}}
 // 2-10 / 2-11 / 2-12 京津
 o=grp(['2-10','2-11','2-12']);if(o>0){const a=A('2-10');const in11=at('2-11')?R0('2-11'):0;const in12=at('2-12')?R0('2-12'):0;const top=in11*(1-in12);
  const Y=lerp(560,300,top),X0=360,X1=1560;
  h+=`<g opacity="${o}">`+drawOn([[X0,Y],[X1,Y]],pr(t,a+.4,a+1.8),C.accent,8)+dot(X0,Y,'',1)+dot(X1,Y,'',pr(t,a+1.5,a+2));
  h+=`<text x="${X0}" y="${Y+56}" text-anchor="middle" ${F(30,C.ink)}>北京南</text><text x="${X1}" y="${Y+56}" text-anchor="middle" ${F(30,C.ink,`opacity="${pr(t,a+1.5,a+2)}"`)}>天津</text>`;
  if(in12>0)[.3,.55,.78].forEach((f,i)=>{h+=`<circle cx="${lerp(X0,X1,f)}" cy="${Y}" r="8" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" opacity="${pr(t,A('2-12')+.3+i*.3,A('2-12')+.7+i*.3)}"/>`;});
  h+='</g>'+dateCard(220,300,'2008-08',o*R0('2-10')*(1-in11))+pl(960,Y-60,'30 分钟',o*tw('2-10','30 分钟',.5)*(1-in11),C.accent,32);
  if(in11>0&&in12<1){const b=A('2-11');const base=860,pp=4.4;const u1=tw('2-11','47 对',.6,-.4),u2=tw('2-11','100 对',.8,-.5);
   let m=`<g opacity="${o*in11*(1-in12)}"><line x1="300" y1="${base}" x2="1000" y2="${base}" stroke="${C.ink}" stroke-width="3"/>`;
   m+=`<rect x="380" y="${base-47*pp*u1}" width="160" height="${47*pp*u1}" fill="${C.sub}" fill-opacity=".7"/><text x="460" y="${base-47*pp*u1-16}" text-anchor="middle" ${F(44,C.ink,`opacity="${u1}"`)}>47</text><text x="460" y="${base+40}" text-anchor="middle" ${F(26,C.sub)}>开通时</text>`;
   m+=`<rect x="700" y="${base-100*pp*u2}" width="160" height="${100*pp*u2}" fill="${C.accent}"/><text x="780" y="${base-100*pp*u2-16}" text-anchor="middle" ${F(44,C.accent,`opacity="${u2}"`)}>100</text><text x="780" y="${base+40}" text-anchor="middle" ${F(26,C.sub,`opacity="${u2}"`)}>2018 年前后</text>`;
   m+=hint(300,base+80,'单位：每天开行 · 对 · 世界银行 2019',1,C.sub,22);
   const u3=tw('2-11','高峰时段',1.2);
   let tk='';for(let i=0;i<16;i++){const x=1120+i*40;tk+=`<line x1="${x}" y1="${base-60}" x2="${x}" y2="${base-20}" stroke="${C.accent}" stroke-width="4" opacity="${clamp(u3*16-i)}"/>`;}
   m+=`<line x1="1100" y1="${base-20}" x2="1760" y2="${base-20}" stroke="${C.ink}" stroke-width="2" opacity="${u3}"/>`+tk+hint(1430,base+30,'高峰 · 间隔不到 10 分钟',u3,C.ink,26,'middle')+'</g>';h+=m;}
  if(in12>0){const q=tw('2-12','「双城生活」',.6,-.4);h+=qcard(760,680,400,120,'双城生活',o*q,1,44)+hint(960,840,'据新华每日电讯 2023',o*q,C.sub,22,'middle');}}
 // 2-13 / 2-14 / 2-15 计次票、定期票
 o=grp(['2-13','2-14','2-15']);if(o>0){const a=A('2-13');const in14=at('2-14')?R0('2-14'):0,in15=at('2-15')?R0('2-15'):0;
  const pY=lerp(lerp(300,300,in14),900,in15);const pO=1-in15;
  h+=phone(180,lerp(300,300,in14),o*R0('2-13')*pO)+dateCard(180,215,'2020-12',o*R0('2-13')*(1-in14));
  const cy=lerp(lerp(330,250,in14),250,in15),cs=1;const q1=tw('2-13','计次票',.5),q2=tw('2-13','定期票',.5);
  h+=`<g opacity="${o}">`+boardCard(560,cy,560,[['计次票','20 次 / 90 天']],q1,'票种')+boardCard(1180,cy,560,[['定期票','60 次 / 30 天']],q2,'票种')+'</g>';
  h+=hint(560,cy+200,'首批：京沪高铁、成渝高铁 · 12306',o*tw('2-13','京沪高铁',.5)*(1-in14),C.sub,24);
  h+=hint(560,cy+240,'国铁集团：面向商务差旅、通勤',o*tw('2-13','商务差旅',.5)*(1-in14),C.sub,24);
  if(in14>0&&in15<1){const b=A('2-14');const u=pr(t,b+.4,b+4.4);const x0=560,cw=40,y=560;let m=`<g opacity="${o*in14*(1-in15)}">`+hint(x0,y-40,'成渝高铁 · 定期票 · 30 天',1,C.ink,28);
   for(let i=0;i<30;i++){const f=clamp(u*30-i);m+=`<rect x="${x0+i*cw}" y="${y}" width="${cw-4}" height="60" fill="${C.surface}" stroke="${C.ink}" stroke-width="2"/>`;if(f>0)m+=`<path d="M${x0+i*cw+6} ${y+18} l5 6 l8 -12 M${x0+i*cw+6} ${y+44} l5 6 l8 -12" fill="none" stroke="${C.accent}" stroke-width="2.5" opacity="${f}"/>`;}
   m+=`<text x="${x0}" y="${y+130}" ${F(44,C.accent)}>${Math.round(60*u)} 次</text>`+pl(x0+1000,y+120,'≈ 月票',tw('2-14','相当于',.5),C.ink,32)+'</g>';h+=m;}
  if(in15>0){const q=tw('2-15','京津城际',.5);h+=dateCard(560,470,'2021-11 · 京津城际',o*q);
   const q2=tw('2-15','74 条线路',.6,-.5);h+=numCard(560,590,'74 条线路','2026 年 6 月 · 计次票 / 定期票',o*q2,800,C.accent)+hint(960,840,'据国铁集团 · 新华网 2026-06-11',o*q2,C.sub,22,'middle');}}
 // 2-16 / 2-17 跨市通勤约 4%
 o=grp(['2-16','2-17']);if(o>0){const q=R0('2-16');const k=4*tw('2-16','跨市通勤',.8,-.2);
  h+=hint(560,290,'22 个超大、特大城市 · 通勤人口',o*q,C.ink,28,'middle')+pctGrid(330,320,10,10,46,k,o*q,C.accent,0);
  h+=`<text x="560" y="850" text-anchor="middle" ${F(40,C.accent,`opacity="${o*tw('2-16','跨市通勤',.5)}"`)}>跨市通勤 · 约 4%</text>`+hint(560,890,'中国城市规划设计研究院 · 2025 年中国主要城市通勤监测报告',o*q,C.sub,20,'middle');
  if(at('2-17')){h+=tag(1060,420,560,'轨道覆盖 · 比重低',o*tw('2-17','比重低',.5),C.ink,36,1)+tag(1060,560,560,'通勤成本 · 高',o*tw('2-17','成本也高',.5),C.ink,36,1)+hint(1060,690,'据同一报告 · 城际通勤',o*R0('2-17'),C.sub,22);}}
 return h;}
function titleRows(t){
 if(!at('1-1'))return [['图号','00 · 开场'],['段落','高铁改写城市'],['年份',at('O-3')?'2025':'2016']];
 if(!at('2-1')){const yr=at('1-8')?(at('1-11')&&!at('1-12')?'2021':'2018'):at('1-2')?'2019':'2010—今';return [['图号','01 · 第一段'],['段落','车站修在哪里'],['年份',yr]];}
 const yr=at('2-16')?'2025':at('2-13')?'2020—2026':at('2-10')?'2008—2023':at('2-5')?'2021':at('2-4')?'2018':'2010';
 return [['图号','02 · 第二段'],['段落','两座城市之间'],['年份',yr]];}
