// ===== 工具包扩展 · trains.js · 车辆线稿（铁路题材）=====
// 启用：系列配置.json 或 batch.json 的 "modules": ["trains"]。emu(…,{n:0}) 只画车头（v2.0 修）。
// 来源：第 13 集 head.html（v1.0 抽出时逐字搬运，不改写法）
function carriage(x,y,w,o,opt={}){if(o<=0)return'';let h=`<g opacity="${o}"><rect x="${x}" y="${y}" width="${w}" height="150" rx="10" fill="${C.surface}" stroke="${C.ink}" stroke-width="3.5"/>`;
 const n=Math.floor((w-80)/90);for(let i=0;i<n;i++)h+=`<rect x="${x+50+i*90}" y="${y+30}" width="60" height="50" rx="4" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`;
 h+=`<line x1="${x}" y1="${y+108}" x2="${x+w}" y2="${y+108}" stroke="${C.accent2}" stroke-width="6"/>`;
 [x+70,x+130,x+w-130,x+w-70].forEach(cx=>{h+=`<circle cx="${cx}" cy="${y+164}" r="16" fill="${C.surface}" stroke="${C.ink}" stroke-width="3"/>`;});
 return h+'</g>';}
function loco(kind,x,y,o){if(o<=0)return'';let h=`<g transform="translate(${x} ${y})" opacity="${o}" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round">`;
 if(kind==='汽')h+=`<rect x="-80" y="-50" width="120" height="44" rx="20"/><rect x="40" y="-74" width="44" height="68"/><rect x="-66" y="-82" width="16" height="32"/><path d="M-60 -86 q10 -24 40 -26 q30 -2 40 -20" fill="none" stroke="${C.sub}" stroke-dasharray="6 6"/><circle cx="-50" cy="6" r="16"/><circle cx="-6" cy="6" r="16"/><circle cx="50" cy="8" r="12"/>`;
 if(kind==='内')h+=`<path d="M-90 -6 V-56 H60 L90 -36 V-6 Z"/><rect x="-60" y="-46" width="60" height="22" fill="none"/><path d="M-90 -6 h180" /><circle cx="-56" cy="6" r="12"/><circle cx="-26" cy="6" r="12"/><circle cx="34" cy="6" r="12"/><circle cx="64" cy="6" r="12"/>`;
 if(kind==='电')h+=`<path d="M-90 -6 V-58 Q-90 -66 -80 -66 H80 Q90 -66 90 -58 V-6 Z"/><path d="M-20 -66 l-20 -30 l40 -16 M-40 -96 h60" fill="none"/><line x1="-120" y1="-114" x2="120" y2="-114" stroke="${C.sub}"/><circle cx="-56" cy="6" r="12"/><circle cx="-26" cy="6" r="12"/><circle cx="34" cy="6" r="12"/><circle cx="64" cy="6" r="12"/>`;
 return h+'</g>';}
function trainSil(x,y,s,o,n=3){if(o<=0)return'';let h=`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">`;for(let i=0;i<n;i++){const xx=-i*86;h+=i==0?`<path d="M${xx} 0 h80 v-30 q0 -14 -14 -14 h-66 Z" fill="${C.ink}"/>`:`<rect x="${xx}" y="-44" width="80" height="44" rx="3" fill="${C.surface}" stroke="${C.ink}" stroke-width="3"/>`;}return h+'</g>';}
function boxcarSide(x0,y0,w,hgt,o,opt={}){if(o<=0)return'';const col=opt.grey?mixC(C.ink,GREY,opt.grey):C.ink;let h=`<g opacity="${o}">`;
 const ext=opt.ext===undefined?1:opt.ext,cut=opt.cut||0;
 if(cut>0){h+=`<rect x="${x0}" y="${y0}" width="${w}" height="${hgt}" fill="url(#hatch)" opacity="${cut}"/><rect x="${x0+18}" y="${y0+18}" width="${w-36}" height="${hgt-36}" fill="${C.surface}" opacity="${cut}"/>`;
  for(let i=0;i<4;i++)h+=`<rect x="${x0+90+i*(w-180)/3-26}" y="${y0+40}" width="52" height="34" fill="${C.bg}" stroke="${col}" stroke-width="2.5" opacity="${cut}"/>`;
  h+=`<line x1="${x0+18}" y1="${y0+hgt-18}" x2="${x0+w-18}" y2="${y0+hgt-18}" stroke="${col}" stroke-width="4" opacity="${cut}"/>`;}
 h+=`<rect x="${x0}" y="${y0}" width="${w}" height="${hgt}" rx="6" fill="none" stroke="${col}" stroke-width="4"/>`;
 if(ext>0){h+=`<g opacity="${ext}"><rect x="${x0}" y="${y0}" width="${w}" height="${hgt}" rx="6" fill="${C.surface}" stroke="${col}" stroke-width="4"/>`;for(let i=1;i<14;i++){const xx=x0+i*w/14;h+=`<line x1="${xx}" y1="${y0+8}" x2="${xx}" y2="${y0+hgt-8}" stroke="${col}" stroke-width="1.5" opacity=".45"/>`;}
  h+=`<rect x="${x0+w/2-80}" y="${y0+24}" width="160" height="${hgt-36}" fill="${C.surface}" stroke="${col}" stroke-width="3"/><line x1="${x0+w/2}" y1="${y0+24}" x2="${x0+w/2}" y2="${y0+hgt-12}" stroke="${col}" stroke-width="2"/>`;
  [0,1,3,4].forEach(i=>{h+=`<rect x="${x0+60+i*(w-120)/4.6}" y="${y0+24}" width="44" height="26" fill="${C.bg}" stroke="${col}" stroke-width="2.5"/>`;});h+='</g>';}
 h+=`<path d="M${x0-10} ${y0} q${w/2+10} -34 ${w+20} 0" fill="none" stroke="${col}" stroke-width="4"/>`;
 [x0+70,x0+140,x0+w-140,x0+w-70].forEach(cx=>{h+=`<circle cx="${cx}" cy="${y0+hgt+22}" r="20" fill="${C.surface}" stroke="${col}" stroke-width="3.5"/>`;});
 return h+'</g>';}
function emu(x,y,s,o,opt={}){if(o<=0)return'';const col=opt.col||C.ink,fill=opt.fill||C.surface,n=opt.n??4,L=200;let h=`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" stroke="${col}" stroke-width="3.5" stroke-linejoin="round">`;
 // 车头（右端）
 const nose=(dir,x0)=>dir>0?`<path d="M${x0} -10 V-110 H${x0+150} Q${x0+250} -100 ${x0+270} -40 Q${x0+276} -10 ${x0+250} -10 Z" fill="${fill}"/><path d="M${x0+150} -104 Q${x0+215} -96 ${x0+238} -64 H${x0+165} Z" fill="none" stroke-width="2.5"/>`
  :`<path d="M${x0} -10 V-110 H${x0-150} Q${x0-250} -100 ${x0-270} -40 Q${x0-276} -10 ${x0-250} -10 Z" fill="${fill}"/><path d="M${x0-150} -104 Q${x0-215} -96 ${x0-238} -64 H${x0-165} Z" fill="none" stroke-width="2.5"/>`;
 h+=nose(1,0);
 for(let i=0;i<n;i++){const xx=-(i+1)*(L+8);h+=`<rect x="${xx}" y="-110" width="${L}" height="100" rx="6" fill="${fill}"/>`;for(let k=0;k<4;k++)h+=`<rect x="${xx+18+k*46}" y="-90" width="30" height="30" rx="3" fill="none" stroke-width="2"/>`;}
 if(opt.tail){const xx=-(n)*(L+8)-8;h+=nose(-1,xx);}
 const x1=opt.tail?-(n)*(L+8)-280:-(n)*(L+8);
 h+=`<line x1="${x1}" y1="-30" x2="${opt.tail?0:0}" y2="-30" stroke="${opt.stripe||C.accent2}" stroke-width="5"/>`;
 for(let i=-1;i<n+(opt.tail?1:0);i++){const xx=-(i+1)*(L+8);[xx+40,xx+160].forEach(cx=>{if(cx>-((n+(opt.tail?1:0))*(L+8))+0||i<n)h+=`<circle cx="${cx}" cy="0" r="13" fill="${fill}" stroke-width="3"/>`;});}
 h+=`<line x1="${x1-20}" y1="14" x2="300" y2="14" stroke="${C.sub}" stroke-width="3"/>`;
 if(opt.label)h+=`<text x="${-(L+8)*1.5}" y="-122" text-anchor="middle" ${F(40,col,'stroke="none"')}>${opt.label}</text>`;
 if(opt.body)h+=`<text x="${-(L+8)+100}" y="-36" text-anchor="middle" ${F(22,col,'stroke="none" letter-spacing="4"')}>${opt.body}</text>`;
 if(opt.plate!==undefined){h+=`<rect x="40" y="-100" width="80" height="44" fill="${C.surface}" stroke-width="2.5"/>`;if(opt.plate)h+=`<text x="80" y="-66" text-anchor="middle" ${F(32,C.accent,'stroke="none"')}>${opt.plate}</text>`;}
 return h+'</g>';}
// 列车居中放置：emu 横向范围 [-n*208, 270]
function trainC(cx,y,s,o,n=1,opt={}){const mid=(270-n*208)/2;return emu(cx-mid*s,y,s,o,Object.assign({n},opt));}
