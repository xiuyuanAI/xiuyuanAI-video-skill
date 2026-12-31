// ===== 工具包扩展 · bjsh_chart.js · 「两地要走多久」坐标系（铁路系列结尾用过）=====
// 启用："modules": ["bjsh_chart"]。标题文字可改 BJSH.title。
// 第 9、11、12、13 集结尾同一套画法。横轴年份（默认 1940–2012 映射到 x 260–1600），纵轴小时（每小时 13.5 px，原点 y 800）。
// 用法：bjshChart(o, ax, P, hl, cue)
//   o  透明度；ax 坐标轴展开进度 0–1
//   P  已讲过的历史点 [[年份,小时,'标签',dx,dy,'start'|'end'], …]，按 cue 起点每 0.5 秒依次出现，灰色虚线相连
//   hl 本集新点 {y:年份, hr:小时, key:'旁白里的关键词', lines:['2011 · 4 小时 48 分','北京南—上海虹桥','京沪高铁最快'], tx:1556}
//   cue 结尾这镜的镜号（默认 'E-1'）
// 数字一律用核对清单里的，同一口径（起止站、列车等级）在标签第二行写清。
let BJSH={title:'北京—上海 · 要走多久',y0:1940,y1:2012,years:[1950,1960,1970,1980,1990,2000,2010],hours:[10,20,30]};
const EX=y=>lerp(260,1600,(y-BJSH.y0)/(BJSH.y1-BJSH.y0)),HY=hr=>800-hr*13.5;
function bjshChart(o,ax,P,hl,cue='E-1'){if(o<=0)return'';const a=A(cue);let h=`<g opacity="${o}">`;
 h+=`<line x1="260" y1="800" x2="${lerp(260,1700,ax)}" y2="800" stroke="${C.ink}" stroke-width="3" marker-end="url(#ak)"/><line x1="260" y1="800" x2="260" y2="${lerp(800,240,ax)}" stroke="${C.ink}" stroke-width="3" marker-end="url(#ak)"/>`;
 h+=`<text x="280" y="236" ${F(30,C.ink,`opacity="${ax}"`)}>${BJSH.title||'北京—上海 · 要走多久'}</text><text x="1720" y="810" ${F(26,C.sub,`opacity="${ax}"`)}>年份</text>`;
 BJSH.years.forEach(y=>{const x=EX(y);h+=`<g opacity="${ax}"><line x1="${x}" y1="792" x2="${x}" y2="808" stroke="${C.ink}" stroke-width="2"/><text x="${x}" y="846" text-anchor="middle" ${F(24,C.sub)}>${y}</text></g>`;});
 BJSH.hours.forEach(hr=>{h+=`<g opacity="${ax}"><line x1="252" y1="${HY(hr)}" x2="268" y2="${HY(hr)}" stroke="${C.ink}" stroke-width="2"/><text x="240" y="${HY(hr)+8}" text-anchor="end" ${F(22,C.sub)}>${hr} 小时</text></g>`;});
 P.forEach(([y,hr,lab,dx,dy,an],i)=>{const q=pr(T,a+.3+i*.5,a+.8+i*.5);const x=EX(y),yy=HY(hr);h+=`<g opacity="${q}">${i?`<line x1="${EX(P[i-1][0])}" y1="${HY(P[i-1][1])}" x2="${x}" y2="${yy}" stroke="${C.sub}" stroke-width="2" stroke-dasharray="4 6"/>`:''}<circle cx="${x}" cy="${yy}" r="14" fill="${C.bg}" stroke="${C.sub}" stroke-width="3.5"/><text x="${x+dx}" y="${yy+dy}" text-anchor="${an}" ${F(28,C.sub)}>${lab}</text></g>`;});
 if(hl){const q5=tw(cue,hl.key,.6,-.3),x5=EX(hl.y),y5=HY(hl.hr),lp=P[P.length-1],tx=hl.tx||1556;
  h+=`<g opacity="${q5}">${lp?`<line x1="${EX(lp[0])}" y1="${HY(lp[1])}" x2="${x5}" y2="${y5}" stroke="${C.sub}" stroke-width="2" stroke-dasharray="4 6"/>`:''}<circle cx="${x5}" cy="${y5}" r="${14+6*(1-q5)}" fill="${C.accent}"/>`;
  hl.lines.forEach((s,i)=>{h+=i==0?`<text x="${tx}" y="${y5-150}" ${F(28,C.accent)}>${s}</text>`:`<text x="${tx}" y="${y5-150+(i==1?34:60)+(i>2?(i-2)*26:0)}" ${F(20,C.sub)}>${s}</text>`;});
  h+='</g>';}
 return h+'</g>';}
