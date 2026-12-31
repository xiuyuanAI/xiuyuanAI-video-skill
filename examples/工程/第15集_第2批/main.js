// ================= 第 15 集 · 第 2 批（第三段、结尾）=================
// 共用库 v1.2。分寸：不画全国地图、不画界线、不写国名；线路都是示意；两项研究两张卡一样大、同色；
// 人只用点阵；「有渠无活水」只讲班次不讲客流；渝昆宜宾—昆明段只写「计划」「以正式公告为准」。
const TKH=741;                        // tk1200.png 高（1200×741，姓名、证件号、票号条码已盖住）
const TKLAB='AI 复原示意 · 非实物';    // 与第 1 批同一处
// 结尾坐标系横轴延到 2026（本集新点 2018）
BJSH={y0:1950,y1:2026,years:[1960,1980,2000,2020],hours:[10,20,30]};
const BJ_P=[[1954,36,'1954 · 约 36 小时',28,10,'start'],[1986,16+59/60,'1986 · 16 小时 59 分',-28,10,'end'],[2004,11+58/60,'2004 · 11 小时 58 分',-26,-80,'end'],[2007,9+59/60,'2007 · 9 小时 59 分',-24,56,'end'],[2011,4.8,'2011 · 4 小时 48 分',-24,50,'end'],[2017,4+28/60,'2017 · 4 小时 28 分',-60,-200,'start']];

// ---------- 小工具 ----------
const CLIP=`<defs><clipPath id="cf"><rect x="54" y="54" width="1812" height="972"/></clipPath></defs>`;
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function blobPts(cx,cy,r,seed=3,n=14){const R=rng(seed);const P=[];for(let i=0;i<n;i++){const a=i/n*CIRC;const rr=r*(0.82+0.3*R());P.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.78]);}P.push(P[0]);return smooth(P,6);}
// 淡墨等高线（山地示意）
function hills(list,o){if(o<=0)return'';let h=`<g opacity="${o}">`;list.forEach(([cx,cy,r0,seed])=>{for(let k=0;k<4;k++){const P=blobPts(cx,cy,r0+k*38,seed+k,12);h+=`<path d="${pathD(P)}Z" fill="none" stroke="${C.sub}" stroke-width="1.8" opacity="${.5-k*.1}"/>`;}});return h+'</g>';}
function stn(x,y,o,lab='',col=C.accent,sz=34,ldy=-34){if(o<=0)return'';return `<g opacity="${o}"><rect x="${x-sz/2}" y="${y-sz/2}" width="${sz}" height="${sz}" fill="${col}" stroke="${C.ink}" stroke-width="2.5"/>${lab?`<text x="${x}" y="${y+ldy}" text-anchor="middle" ${F(30,C.ink,`stroke="${C.bg}" stroke-width="7" paint-order="stroke"`)}>${lab}</text>`:''}</g>`}
function lab(x,y,txt,o,col=C.ink,fs=30,an='start'){if(o<=0)return'';return `<text x="${x}" y="${y}" text-anchor="${an}" ${F(fs,col,`stroke="${C.bg}" stroke-width="7" paint-order="stroke" opacity="${o}"`)}>${txt}</text>`;}
function src(txt,o,x=1840,y=930){return note(txt,o,x,y);}
// 文件线稿
function docCard(x,y,w,hh,o,lines,sub='',col=C.ink){if(o<=0)return'';let h=`<g opacity="${o}">${shadowCard(x,y,w,hh,1)}`;
 lines.forEach((s,i)=>{h+=`<text x="${x+w/2}" y="${y+62+i*46}" text-anchor="middle" ${FS(34,col)}>${s}</text>`;});
 const yy=y+62+lines.length*46;if(sub)h+=`<text x="${x+w/2}" y="${yy+6}" text-anchor="middle" ${F(24,C.sub)}>${sub}</text>`;
 h+=`<line x1="${x+36}" y1="${yy+30}" x2="${x+w-36}" y2="${yy+30}" stroke="${col}" stroke-width="2"/>`;
 for(let i=0;i<9;i++){const ly=yy+70+i*34;if(ly>y+hh-24)break;if(i>=3&&i<=5)continue;h+=`<line x1="${x+40}" y1="${ly}" x2="${x+w-40-(i*37%70)}" y2="${ly}" stroke="${C.sub}" stroke-width="2" opacity=".45"/>`;}
 return h+'</g>';}
// 引语卡：左边红条，大字一行，下面小字出处
function quoteCard(x,y,w,hh,txt,sub,o,fs=52){if(o<=0)return'';return `<g opacity="${o}">${shadowCard(x,y,w,hh,1)}<rect x="${x}" y="${y}" width="10" height="${hh}" fill="${C.accent}"/><text x="${x+w/2+5}" y="${y+hh/2+(sub?fs*0.1:fs*.36)}" text-anchor="middle" ${F(fs,C.ink)}>${txt}</text>${sub?`<text x="${x+w/2+5}" y="${y+hh-34}" text-anchor="middle" ${F(24,C.sub)}>${sub}</text>`:''}</g>`;}
// 研究卡（两张一样大、同色）
function studyCard(x,y,o,head,sub,rows,qs){if(o<=0)return'';const w=760,hh=380;let h=`<g opacity="${o}">${shadowCard(x,y,w,hh,1)}<rect x="${x}" y="${y}" width="${w}" height="10" fill="${C.accent2}"/>`;
 h+=`<text x="${x+40}" y="${y+78}" ${FS(34,C.ink)}>${head}</text><text x="${x+40}" y="${y+124}" ${F(24,C.sub)}>${sub}</text><line x1="${x+40}" y1="${y+150}" x2="${x+w-40}" y2="${y+150}" stroke="${C.sub}" stroke-width="1.5"/>`;
 rows.forEach((s,i)=>{const q=qs[i];h+=`<g opacity="${q}"><rect x="${x+40}" y="${y+192+i*86}" width="8" height="44" fill="${C.ink}"/><text x="${x+66}" y="${y+226+i*86}" ${F(30,C.ink)}>${s}</text></g>`;});
 return h+'</g>';}
// 箭头（沿直线）
function arr(x1,y1,x2,y2,o,col=C.accent,w=5){if(o<=0)return'';return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" marker-end="url(#ar2)" opacity="${o}"/>`;}
// 方格阵
function pctGrid(x,y,cols,rows,cell,k,o,col=C.accent){if(o<=0)return'';let h=`<g opacity="${o}">`;const N=cols*rows;
 for(let i=0;i<N;i++){const cx=x+(i%cols)*cell,cy=y+Math.floor(i/cols)*cell;const f=clamp(k-i);
  h+=`<rect x="${cx+3}" y="${cy+3}" width="${cell-6}" height="${cell-6}" fill="${f>0?col:C.surface}" fill-opacity="${f>0?.2+.8*f:1}" stroke="${f>0?col:C.sub}" stroke-width="2"/>`;}
 return h+'</g>';}
function flowDots(P,n,o,ph,col=C.sub,r=6){if(o<=0)return'';const L=polyLen(P);let h=`<g opacity="${o}">`;for(let i=0;i<n;i++){let s=((i/n)+ph*0.08)%1;if(i%2)s=1-s;const p=polyAt(P,s*L);h+=`<circle cx="${p[0].toFixed(1)}" cy="${(p[1]+(i%3-1)*8).toFixed(1)}" r="${r}" fill="${col}"/>`;}return h+'</g>';}

// 3-3 至 3-6 线路（贵广高铁桂林一段，示意）；最后一点在画框外，3-6 拉远后才进画面（广州）
const GG=smooth([[120,260],[420,330],[700,430],[960,520],[1180,600],[1460,700],[1760,820],[2509,1253]],10);
const YS=[1180,600];       // 阳朔站
const XP=[1260,690];       // 兴坪（镇点）
// 3-8 至 3-10 贵南（示意）
const GN=smooth([[300,260],[520,380],[760,470],[1000,560],[1260,700],[1520,850]],10);
const LB=[1000,560],YC=[850,700];   // 荔波一带车站、瑶山村
// 3-12 至 3-14 渝昆（示意）
const CQ=[420,250],YB=[760,470],KM=[1280,880];
const YK1=smooth([CQ,[600,330],YB],8),YK2=smooth([YB,[930,600],[1060,700],[1180,800],KM],8);

function shots(t,S){let h=CLIP,o;let tkO=0,tkX=0,tkY=0,tkW=0;
 // ================= 第三段 · 山里的县城 =================
 // 3-1 十格：一到二成新增
 o=vis('3-1');if(o>0){const a=A('3-1');const k=tw('3-1','一到二成',.8,-.2);
  for(let i=0;i<10;i++){const q=pr(t,a-.2+i*.06,a+.3+i*.06);const x=360+i*120,y=440;
   const fill=i==0?C.accent:(i==1?'url(#hatch)':C.surface),st=i<2?(k>0?C.accent:C.sub):C.sub;
   h+=`<rect x="${x}" y="${y}" width="110" height="110" fill="${i<2?C.surface:fill}" stroke="${st}" stroke-width="2.5" opacity="${o*q}"/>`;
   if(i<2)h+=`<rect x="${x}" y="${y}" width="110" height="110" fill="${fill}" fill-opacity="${i==0?.9:1}" stroke="${C.accent}" stroke-width="2.5" opacity="${o*k}"/>`;}
  h+=`<path d="M362 420 V400 H588 V420" fill="none" stroke="${C.accent}" stroke-width="3" opacity="${o*k}"/>`+lab(475,380,'一到二成',o*k,C.accent,40,'middle');
  h+=hint(960,630,'新增出行 · 没有高铁就不会出行',o*R0('3-1'),C.ink,32,'middle')+hint(960,680,'第 2 格斜纹：表示一成到二成之间',o*k,C.sub,22,'middle')+src('据世界银行 2019',o*R0('3-1'));}
 // 3-2 报告 + 广州—桂林—贵阳
 o=vis('3-2');if(o>0){const a=A('3-2');const q=R0('3-2');
  h+=docCard(130,250,540,600,o*q,['中国的高速铁路发展'],'世界银行 · 2019');
  const u=tw('3-2','休闲和旅游',1.4,-.4);const tx='新增出行往往发生在';const tx2='休闲和旅游市场';
  h+=`<g opacity="${o*q}"><text x="400" y="560" text-anchor="middle" ${F(30,C.ink)}>${tx}</text><text x="400" y="606" text-anchor="middle" ${F(30,C.ink)}>${tx2}</text><line x1="295" y1="620" x2="${295+210*u}" y2="620" stroke="${C.accent}" stroke-width="5"/></g>`;
  const Gz=[1700,840],Gl=[1340,600],Gy=[900,330];const P=smooth([Gz,[1520,740],Gl,[1120,450],Gy],8);
  h+=`<g opacity="${o}">`+hills([[1200,520,50,31],[1000,380,40,37]],q*.8)+drawOn(P,pr(t,a+.6,a+2.6),C.accent,6)+dot(Gz[0],Gz[1],'广州',q,-26,10)+'</g>';
  const k1=tw('3-2','桂林',.5),k2=tw('3-2','贵阳',.5,-.1);
  h+=dot(Gl[0],Gl[1],'桂林',o*k1,28,10,C.accent)+dot(Gy[0],Gy[1],'贵阳',o*k2,28,-8,C.accent)+SY(o*q);}
 // 3-3 至 3-6 贵广桂林段、阳朔站、兴坪、拉远到广州
 o=grp(['3-3','3-4','3-5','3-6']);if(o>0){const a=A('3-3');const z=at('3-6')?pr(t,A('3-6')-.2,A('3-6')+1.4):0;const s=lerp(1,.55,z);const cx=600,cy=380;
  const SX=p=>cx+(p[0]-cx)*s,SYY=p=>cy+(p[1]-cy)*s;
  let m=`<g clip-path="url(#cf)"><g opacity="${o}" transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">`;
  m+=hills([[560,560,60,11],[860,300,50,17],[1420,480,56,23],[1040,800,44,29],[300,520,40,41]],R0('3-3'));
  m+=drawOn(GG,pr(t,a-.4,a+1.4),C.accent,7);
  const in4=at('3-4')?tw('3-4','阳朔站',.6,-.3):0;
  m+=`<circle cx="${YS[0]}" cy="${YS[1]}" r="15" fill="${C.surface}" stroke="${C.ink}" stroke-width="3.5" opacity="${pr(t,a+.6,a+1.2)*(1-in4)}"/>`;
  m+=stn(YS[0],YS[1],in4,'阳朔站',C.accent,38,-36);
  const xp=at('3-4')?tw('3-4','兴坪镇',.6,-.3):0;
  m+=`<circle cx="${XP[0]}" cy="${XP[1]}" r="9" fill="${C.surface}" stroke="${C.sub}" stroke-width="3" opacity="${xp}"/>`+lab(XP[0]-20,XP[1]+10,'兴坪镇',xp,C.sub,28,'end');
  if(at('3-5')){const u=pr(t,A('3-5')+.4,A('3-5')+3);const R=[[XP[0]+8,XP[1]+8],[1330,760],[1300,840],[1420,880],[1470,960],[1600,1010],[1700,1100]];
   m+=`<g opacity="${1-z}">`+drawOn(smooth(R,8),u,C.sub,4,'stroke-dasharray="10 7"')+'</g>';}
  m+=lab(520,420,'贵广高铁',R0('3-3')*(1-z),C.accent,30,'middle');
  m+=dot(2509,1253,'广州',z,28,10)+'</g></g>';h+=m;
  h+=dateCard(700,140,'2014-12-26',o*tw('3-3','2014 年 12 月',.6,-.3)*(1-z));
  h+=dateCard(1000,140,'2016-01-24',o*(at('3-4')?R0('3-4'):0)*(1-z));
  // 开场车票缩略图：从左上角滑入，停约 2 秒退出
  if(at('3-4')){const a4=A('3-4');const in_=pr(t,a4+.2,a4+.9),out=pr(t,a4+3.2,a4+3.9);if(in_>0&&out<1){tkO=o*(1-out);tkW=380;tkX=lerp(-420,110,in_)-520*out;tkY=110;
    h+=hint(tkX+tkW/2,tkY+TKH*tkW/1200+30,TKLAB,tkO,C.sub,20,'middle');}}
  if(at('3-5')){const q=tw('3-5','一条乡镇公路',.6,-.3)*(1-z);h+=`<g ${fall(q,-30)}>`+chip(1560,820,'一条乡镇公路',o*q,C.ink,30)+'</g>'+hint(1560,880,'贵广高铁开通前',o*q,C.sub,24,'middle')+src('据中新网 2024',o*R0('3-5')*(1-z));}
  if(at('3-6')){const q=tw('3-6','1 小时 49 分',.6,-.4);const m1=[lerp(SX(YS),SX([2509,1253]),.5),lerp(SYY(YS),SYY([2509,1253]),.5)];
   h+=chip(m1[0]+40,m1[1]-40,'最快 1 小时 49 分 · 2024',o*q,C.accent,34)+lab(SX(YS)-20,SYY(YS)-36,'阳朔',o*z,C.accent,32,'end');}
  h+=SY(o);}
 // 3-7 引语卡
 o=vis('3-7');if(o>0){const q=R0('3-7');const k=tw('3-7','3 倍',.6,-.3);
  h+=`<g ${fall(q,-30)}>`+quoteCard(310,360,1300,300,'旅客发送量 · 比刚开通时增长了 <tspan fill="'+C.accent+'" opacity="'+(.35+.65*k)+'">3 倍</tspan>','阳朔站副站长 · 据中新网 2024',o*q,56)+'</g>';}
 // 3-8 至 3-10 贵南、瑶山村
 o=grp(['3-8','3-9','3-10']);if(o>0){const a=A('3-8');const q=R0('3-8');
  h+=`<g opacity="${o}">`+hills([[620,620,50,51],[1180,420,56,57],[1400,640,40,61],[880,360,40,67]],q)+drawOn(GN,pr(t,a+.2,a+2.4),C.accent,7)+dot(300,260,'贵阳',q,28,-10)+dot(1520,850,'南宁',pr(t,a+2,a+2.6),-28,-14)+'</g>';
  h+=dateCard(560,140,'2023-08-31',o*tw('3-8','2023 年 8 月',.6,-.3))+chip(1360,600,'全长 482 公里',o*tw('3-8','482 公里',.6,-.3),C.ink,32)+lab(640,520,'贵南高铁',o*tw('3-8','贵南高铁',.6,-.3),C.accent,30,'middle');
  if(at('3-9')){const q9=R0('3-9');h+=stn(LB[0],LB[1],o*q9,'',C.accent,30)+`<g opacity="${o*q9}"><path d="M${YC[0]-20} ${YC[1]+12} L${YC[0]} ${YC[1]-14} L${YC[0]+20} ${YC[1]+12} Z" fill="${C.surface}" stroke="${C.ink}" stroke-width="3"/></g>`+lab(YC[0]-30,YC[1]+16,'瑶山村 · 荔波',o*q9,C.ink,30,'end');
   const qq=tw('3-9','交通靠走',.6,-.4);h+=`<g ${fall(qq,-30)}>`+quoteCard(1060,250,740,200,'「交通靠走、通讯靠吼」','瑶山村党支部书记 · 据新华社 2023',o*qq,44)+'</g>';}
  if(at('3-10')){const u=pr(t,A('3-10')+.1,A('3-10')+1.3);h+=`<g opacity="${o}">`+dash(subPath([[YC[0]+10,YC[1]-12],[LB[0]-14,LB[1]+16]],0,u),C.ink,4,1,'10 8')+'</g>'+chip(1010,700,'不到半小时车程',o*tw('3-10','不到半小时',.6,-.3),C.ink,30);}
  h+=SY(o);}
 // 3-11 128 个县
 o=vis('3-11');if(o>0){const q=R0('3-11');const k=tw('3-11','128 个县',.6,-.4);
  h+=hint(960,290,'「十四五」期间 · 迈入高铁时代',o*q,C.sub,30,'middle')+`<g ${fall(k,-40)}>`+numCard(700,330,'128 个县','新接入高铁网的县',o*k,520,C.accent)+'</g>';
  ['富平','巴东','龙州'].forEach((s,i)=>{h+=tag(480+i*340,640,280,s,o*tw('3-11',s,.5,-.2),C.ink,36);});
  h+=hint(960,790,'等',o*tw('3-11','龙州',.5),C.sub,26,'middle')+src('据人民日报海外版 2025-12-27',o*q);}
 // 3-12 至 3-14 渝昆
 o=grp(['3-12','3-13','3-14']);if(o>0){const a=A('3-12');const q=R0('3-12');
  h+=`<g opacity="${o}">`+hills([[1040,620,60,71],[1240,560,40,77],[880,780,40,83]],q);
  h+=`<path d="${pathD(YK2)}" fill="none" stroke="${C.sub}" stroke-width="4" stroke-opacity=".45"/>`;
  h+=drawOn(YK1,tw('3-12','重庆到宜宾',1.2,-.4),C.accent,7);
  if(at('3-14')&&t>A('3-14')+.62){h+=`<path d="${pathD(subPath(YK2,0,pr(t,A('3-14')+.6,A('3-14')+2.6)))}" fill="none" stroke="${C.accent}" stroke-width="7" stroke-dasharray="18 12"/>`;}
  h+=dot(CQ[0],CQ[1],'重庆',q,-28,10)+dot(YB[0],YB[1],'宜宾',tw('3-12','宜宾',.5),-28,14)+dot(KM[0],KM[1],'昆明',tw('3-12','昆明',.5),-28,14)+'</g>';
  h+=chip(790,330,'2024-09 · 已开通',o*tw('3-12','2024 年 9 月',.6,-.3),C.accent,28);
  const zt=polyAt(YK2,polyLen(YK2)*.5);
  if(at('3-13')){const q3=R0('3-13')*(at('3-14')?1-R0('3-14'):1);const u=tw('3-13','昭通隧道',2.2,-.4);
   h+=`<g opacity="${o*q3}"><circle cx="${zt[0]}" cy="${zt[1]}" r="12" fill="${C.surface}" stroke="${C.ink}" stroke-width="3"/><line x1="${zt[0]+14}" y1="${zt[1]-14}" x2="1180" y2="520" stroke="${C.sub}" stroke-width="2" stroke-dasharray="4 6"/>`;
   const X0=1180,Y0=230,Wd=640,Hd=300;h+=shadowCard(X0,Y0,Wd,Hd,1);
   const M=[[X0+30,Y0+230],[X0+120,Y0+150],[X0+220,Y0+120],[X0+330,Y0+70],[X0+430,Y0+110],[X0+530,Y0+150],[X0+610,Y0+230]];
   h+=`<path d="${pathD(smooth(M,8))}" fill="${C.sub}" fill-opacity=".12" stroke="${C.ink}" stroke-width="2.5"/>`;
   [0.75,0.55].forEach((f,i)=>{h+=`<path d="${pathD(smooth(M.map(([x,y])=>[x,lerp(Y0+230,y,f)]),8))}" fill="none" stroke="${C.sub}" stroke-width="1.6" opacity=".6"/>`;});
   const ty=Y0+210,L0=X0+60,L1=X0+580,mid=(L0+L1)/2;
   h+=`<line x1="${L0}" y1="${ty}" x2="${lerp(L0,mid,u)}" y2="${ty}" stroke="${C.accent}" stroke-width="6"/><line x1="${L1}" y1="${ty}" x2="${lerp(L1,mid,u)}" y2="${ty}" stroke="${C.accent}" stroke-width="6"/>`;
   h+=`<text x="${X0+Wd/2}" y="${Y0+Hd+50}" text-anchor="middle" ${F(30,C.ink)}>昭通隧道 · 16.26 公里 · 2026-06 贯通</text></g>`;}
  if(at('3-14')){const q4=tw('3-14','2027 年 5 月',.6,-.4);h+=`<g ${fall(q4,-30)}>`+chip(1440,520,'计划 2027 年 5 月开通 · 以正式公告为准',o*q4,C.accent,30)+'</g>'+hint(1440,590,'宜宾—昆明段 · 据 2026-10 相关公告',o*q4,C.sub,24,'middle');}
  h+=SY(o);}
 // 3-15 有渠无活水
 o=vis('3-15');if(o>0){const a=A('3-15');const q=R0('3-15');const C0=[620,560];const R=rng(5);const N=[];for(let i=0;i<12;i++){const an=i/12*CIRC+R()*.3;const rr=250+R()*80;N.push([C0[0]+Math.cos(an)*rr,C0[1]+Math.sin(an)*rr*.8]);}
  const k1=tw('3-15','直达不少城市',1.4,-.4),k2=tw('3-15','班次',.6,-.4);
  N.forEach((p,i)=>{const qi=clamp(k1*12-i);h+=`<line x1="${C0[0]}" y1="${C0[1]}" x2="${lerp(C0[0],p[0],qi)}" y2="${lerp(C0[1],p[1],qi)}" stroke="${C.accent}" stroke-width="2.5" opacity="${o*.7}"/>`+`<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" opacity="${o*q}"/>`;});
  [2,7].forEach((i,j)=>{const p=N[i];const s=((t-a)*0.12+j*.5)%1;const x=lerp(C0[0],p[0],s),y=lerp(C0[1],p[1],s);const an=Math.atan2(p[1]-C0[1],p[0]-C0[0])*180/Math.PI;
   h+=`<path d="M-10 -8 L10 0 L-10 8 Z" transform="translate(${x} ${y}) rotate(${an})" fill="${C.ink}" opacity="${o*k2}"/>`;});
  h+=`<circle cx="${C0[0]}" cy="${C0[1]}" r="16" fill="${C.accent}" stroke="${C.ink}" stroke-width="3" opacity="${o*q}"/>`;
  h+=hint(150,190,'连通度 · 能直达多少城市',o*k1,C.ink,28)+hint(150,930,'流通度 · 通行班次（稀）',o*k2,C.ink,28);
  const qq=tw('3-15','有渠无活水',.6,-.4);h+=`<g ${fall(qq,-30)}>`+quoteCard(1100,400,640,220,'「有渠无活水」','贝壳研究院 2021 · 据每日经济新闻',o*qq,56)+'</g>'+SY(o*q);}
 // 3-16 问题卡 + 三张标签
 o=vis('3-16');if(o>0){const q=R0('3-16');h+=`<g ${fall(q)}>`+qcard(460,280,1000,180,'会不会把人「吸」走？',o*q,1,56)+'</g>';
  [['人口','人口还是经济',0],['经济','人口还是经济',.5],['城市条件','城市本身的条件',0]].forEach(([s,k,d],i)=>{const qi=tw('3-16',k,.5,-.2+d);h+=`<g ${fall(qi,-30)}>`+tag(300+i*490,600,340,s,o*qi,C.ink,36)+'</g>';});}
 // 3-17 至 3-19 两项研究
 o=grp(['3-17','3-18','3-19']);if(o>0){const qa=R0('3-17');const m8=at('3-18')?pr(t,A('3-18')-.2,A('3-18')+.8):0,m9=at('3-19')?pr(t,A('3-19')-.2,A('3-19')+.8):0;
  const yA=lerp(300,250,m9),xA=lerp(580,140,m8),xB=lerp(1900,1020,m8);
  h+=studyCard(xA,yA,o*qa,'《财经研究》2021','881 个小城市 · 2010—2018',['可能引致部分小城人口外流','样本和时期内 · 未发现显著经济增长差异'],[tw('3-17','可能引致',.6,-.3),tw('3-17','没有发现',.6,-.3)]);
  if(at('3-18'))h+=studyCard(xB,yA,o*R0('3-18'),'《北京工业大学学报（社会科学版）》2023','地级非中心城市 · 2009—2018',['连通更多中心城市 · 促进增长','中西部、离中心远的更明显'],[tw('3-18','显著促进',.6,-.3),tw('3-18','中西部',.6,-.3)]);
  if(at('3-19')){const k1=tw('3-19','人口',.5,-.2),k2=tw('3-19','经济',.5,-.2),k3=tw('3-19','不能互相否定',.6,-.3);
   h+=hint(xA+380,yA+430,'县城和小城市 · 人口',o*k1,C.ink,30,'middle')+hint(xB+380,yA+430,'地级非中心城市 · 经济',o*k2,C.ink,30,'middle');
   h+=hint(960,750,'两个结果 · 不能互相否定',o*k3,C.accent,32,'middle');
   const k4=tw('3-19','人可以进来',.6,-.3);const cx=960,cy=850;
   h+=`<g opacity="${o*k4}"><line x1="560" y1="${cy}" x2="1360" y2="${cy}" stroke="${C.accent}" stroke-width="5"/></g>`+arr(640,cy-28,880,cy-28,o*k4,C.ink,4)+arr(1040,cy+28,1280,cy+28,o*tw('3-19','出去',.6,-.3),C.ink,4)+dot(cx,cy,'',o*k4,0,0,C.ink,30,16)+hint(cx,cy+76,'县城',o*k4,C.sub,24,'middle');
   h+=hint(760,cy-48,'进来',o*k4,C.sub,22,'middle')+hint(1160,cy+70,'出去',o*tw('3-19','出去',.6,-.3),C.sub,22,'middle');}}
 // ================= 结尾 =================
 o=vis('E-1');if(o>0){const a=A('E-1');
  h+=bjshChart(o,pr(t,a-.3,a+.5),BJ_P,{y:2018,hr:4.3,key:'4 小时 18 分',lines:['2018 · 4 小时 18 分','G17 / G22 · 最快运行时间'],tx:1490},'E-1');
  const q17=pr(t,a+.3+5*.5,a+.8+5*.5);h+=`<line x1="${EX(2017)-4}" y1="${HY(4+28/60)-16}" x2="1400" y2="548" stroke="${C.sub}" stroke-width="1.5" opacity="${o*q17}"/>`;
  const y5=HY(4.3);h+=`<text x="1490" y="${y5-150+60}" ${F(20,C.sub,`opacity="${o*tw('E-1','G25',.6,-.3)}"`)}>2026 年 1 月起 G25 次同为 4:18</text>`;}
 o=vis('E-2');if(o>0){const a=A('E-2');const sl=pr(t,a-.4,a+.9);const zm=tw('E-2','117 元',1.2,-.8);const mv=tw('E-2','67,569',1,-.8);
  tkO=o;tkW=lerp(lerp(900,1100,zm),660,mv);tkX=lerp(lerp(-1000,lerp(510,498,zm),sl),110,mv);tkY=lerp(lerp(260,225,zm),300,mv);
  h+=hint(tkX+tkW/2,tkY+TKH*tkW/1200+36,TKLAB,o,C.sub,22,'middle')+tkBox(tkX,tkY,tkW,[85,300,240,62],o*zm,C.accent);
  if(mv>0){const q1=tw('E-2','67,569',.6,-.1),q2=tw('E-2','365 个日历日',.6,-.3),q3=tw('E-2','0.6 天',.5,-.2);
   h+=`<g opacity="${o*mv}">${shadowCard(840,250,980,560,1)}<rect x="840" y="250" width="10" height="560" fill="${C.accent2}"/><text x="890" y="320" ${F(26,C.sub)}>一张票 · 占年平均工资</text></g>`;
   h+=`<text x="1330" y="460" text-anchor="middle" ${F(64,C.ink,`opacity="${o*q1}"`)}>117 ÷ 67,569 ≈ <tspan fill="${C.accent}">0.17%</tspan></text>`;
   h+=`<text x="1330" y="600" text-anchor="middle" ${F(52,C.ink,`opacity="${o*q2}"`)}>按 365 个日历日 ≈ <tspan fill="${C.accent}" opacity="${clamp(q3*1.5+.3)}">0.6 天</tspan></text>`;
   h+=`<line x1="900" y1="670" x2="1760" y2="670" stroke="${C.sub}" stroke-width="1.5" opacity="${o*mv}"/><text x="1330" y="718" text-anchor="middle" ${F(22,C.sub,`opacity="${o*mv}"`)}>只算这一张票 · 2016 年城镇非私营单位就业人员</text><text x="1330" y="756" text-anchor="middle" ${F(22,C.sub,`opacity="${o*mv}"`)}>非工作日工资口径</text>`;}}
 o=vis('E-3');if(o>0){NOTB=1;h+=qcard(560,440,800,160,'留下了什么',o*R0('E-3'),1,56);}
 // E-4 至 E-6 三格
 o=grp(['E-4','E-5','E-6']);if(o>0){const X=[150,710,1270],Y=250,Wc=500,Hc=520;
  ['E-4','E-5','E-6'].forEach((k,i)=>{if(!at(k))return;const q=R0(k);const x=X[i],cx=x+Wc/2,cy=Y+230;let c=`<g ${fall(q,-30)}><g opacity="${o*q}">${shadowCard(x,Y,Wc,Hc,1)}`;
   if(i==0){const G=[[-150,-130],[-50,-130],[50,-130],[-150,40],[-50,40],[50,40],[150,-130],[150,40],[-150,-45],[150,-45]];
    G.forEach(([dx,dy],j)=>{const full=j%2==0;c+=`<rect x="${cx+dx-40}" y="${cy+dy-30}" width="80" height="60" fill="${full?C.sub:'none'}" fill-opacity="${full?.25:0}" stroke="${full?C.ink:C.sub}" stroke-width="2" ${full?'':'stroke-dasharray="7 5"'}/>`;});
    c+=`<line x1="${x+30}" y1="${cy-80}" x2="${x+Wc-30}" y2="${cy-80}" stroke="${C.accent}" stroke-width="5"/>`+stn(cx,cy-80,1,'',C.accent,40);c+=`<text x="${cx}" y="${Y+Hc-40}" text-anchor="middle" ${F(30,C.ink)}>新车站 · 新城区</text>`;}
   if(i==1){const P=[[x+80,cy],[x+Wc-80,cy]];c+=`<line x1="${P[0][0]}" y1="${cy}" x2="${P[1][0]}" y2="${cy}" stroke="${C.accent}" stroke-width="4"/>`+flowDots(P,12,1,t*1.5,C.sub,6)+dot(P[0][0],cy,'',1,0,0,C.ink,30,18)+dot(P[1][0],cy,'',1,0,0,C.ink,30,18);
    c+=`<text x="${cx}" y="${cy-80}" text-anchor="middle" ${F(44,C.accent)}>约 4%</text><text x="${cx}" y="${cy+90}" text-anchor="middle" ${F(22,C.sub)}>22 个超大、特大城市 · 跨市通勤</text><text x="${cx}" y="${Y+Hc-40}" text-anchor="middle" ${F(30,C.ink)}>两城之间 · 仍是少数</text>`;}
   if(i==2){c+=mini('山',cx-110,cy-60,1,1.4)+mini('山',cx+70,cy-90,1,1.1);c+=`<line x1="${x+40}" y1="${cy+60}" x2="${x+Wc-40}" y2="${cy+60}" stroke="${C.accent}" stroke-width="5"/>`+dot(cx,cy+60,'',1,0,0,C.ink,30,14);
    c+=arr(x+70,cy+20,cx-40,cy+20,1,C.ink,4)+arr(cx+40,cy+100,x+Wc-70,cy+100,1,C.ink,4)+`<text x="${cx}" y="${Y+Hc-40}" text-anchor="middle" ${F(30,C.ink)}>山里的县城 · 进来也出去</text>`;}
   h+=c+'</g></g>';});
  h+=SY(o);}
 // E-7 三问卡：「必要」翻面写「停在哪里」
 o=vis('E-7');if(o>0){const a=A('E-7');const fl=tw('E-7','车站修在哪里',1,-.3);
  h+=qCard(300,300,'权利',['','',''],0,o*pr(t,a-.3,a+.3))+qCard(780,300,'必要',['有没有必要','停在哪里','修在哪里 · 对谁最有用'],fl,o*pr(t,a-.2,a+.4))+qCard(1260,300,'能力',['有没有能力','自己定标准','造车 · 运营'],1,o*pr(t,a-.1,a+.5));}
 // E-8 红线伸出画框
 o=vis('E-8');if(o>0){const a=A('E-8');const z=pr(t,a-.2,a+2.5);const sc=lerp(1.5,1,z);const R=rng(29);
  let m=`<g clip-path="url(#cf)"><g opacity="${o}" transform="translate(800 560) scale(${sc}) translate(-800 -560)">`;const pts=[];for(let i=0;i<22;i++)pts.push([260+R()*1100,260+R()*620]);
  pts.forEach(([x,y],i)=>{const nb=pts.map((p,k)=>[Math.hypot(p[0]-x,p[1]-y),k]).filter(d=>d[1]!=i).sort((u,v)=>u[0]-v[0]).slice(0,2);nb.forEach(([d,k])=>{if(d>380)return;m+=`<line x1="${x}" y1="${y}" x2="${pts[k][0]}" y2="${pts[k][1]}" stroke="${C.accent}" stroke-width="2.5" opacity=".45"/>`;});
   m+=`<circle cx="${x}" cy="${y}" r="9" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.5"/>`;});
  const E0=pts.reduce((b,p)=>p[0]>b[0]?p:b,pts[0]);m+=drawOn(smooth([E0,[E0[0]+260,E0[1]+40],[E0[0]+600,E0[1]-60],[2300,E0[1]-20]],8),tw('E-8','国外',2,-.6),C.accent,7);
  h+=m+'</g></g>'+SY(o);}
 o=vis('E-9');if(o>0){NOTB=1;h+=qcard(460,400,1000,200,'下一集 · 出海与下一站',o*R0('E-9'),1,52);}
 // 车票图层
 S.tk=[tkO,tkX,tkY,tkW];
 return h;}
function titleRows(t){
 if(!at('E-1')){const yr=!at('3-3')?'2019':!at('3-4')?'2014':!at('3-5')?'2016':!at('3-8')?'2024':!at('3-11')?'2023':!at('3-12')?'2021—2025':!at('3-15')?'2024—2027':!at('3-16')?'2021':!at('3-18')?'2010—2018':'2009—2018';
  return [['图号','03 · 第三段'],['段落','山里的县城'],['年份',yr]];}
 return [['图号','04 · 结尾'],['年份',!at('E-2')?'2018—2026':!at('E-3')?'2016':'2010—今'],['下集','出海与下一站']];}
// 片尾两页
const SOURCES={ruleY:600,lines:[
 '世界银行《中国的高速铁路发展》（2019）；国家发展改革委等四部门关于推进高铁站周边区域合理开发建设的指导意见（2018）',
 '中国城市规划设计研究院《2025 年中国主要城市通勤监测报告》；上海大都市圈规划研究中心等《通勤报告》（2022）；同济大学等《2025 长三角城市跨城通勤年度报告》',
 '《财经研究》2021 年第 9 期（李静等）；《北京工业大学学报（社会科学版）》2023 年第 1 期（王雨飞等）；贝壳研究院（2021，据每日经济新闻）',
 '新华社 / 新华网 / 新华每日电讯；人民日报海外版；中国日报网；中新网；经济参考报；第一财经；川观新闻；光明网（转云南网）；每日经济新闻；界面新闻；金陵晚报',
 '国家统计局 2016 年平均工资（据中新网 2017-05-28）'],
 notes:[['示意','城市平面、线路、山地等高线、隧道纵剖面、点阵等均为据公开资料绘制的示意图'],['车票','开场车票：'+TKLAB],['地图','本集不使用全国地图；线路图只画线路与站点，不画界线']]};
const CREDITS={episode:'第十五集 · 高铁改写城市（2010—今）',disclaimer:'城市平面、线路、山地、隧道纵剖面、点阵等均为示意'};
