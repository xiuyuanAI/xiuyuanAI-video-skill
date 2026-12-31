// ===== 工具包 · draw.js · 折线、描线、尺寸标注之外的线条工具 =====
// 来源：第 13 集 head.html（v1.0 抽出时逐字搬运，不改写法）
function pathD(P){return 'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')}
function polyLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L}
function polyAt(P,s){s=Math.max(0,s);for(let i=1;i<P.length;i++){const dx=P[i][0]-P[i-1][0],dy=P[i][1]-P[i-1][1],d=Math.hypot(dx,dy);if(s<=d||i==P.length-1){const u=s/d;return [P[i-1][0]+dx*u,P[i-1][1]+dy*u,Math.atan2(dy,dx)*180/Math.PI];}s-=d;}}
function drawOn(P,u,col,w,ex=''){if(u<=0)return'';const L=polyLen(P);return `<path d="${pathD(P)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-clamp(u))}" ${ex}/>`}
function smooth(pts,n=12){ // catmull-rom → polyline
 const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([0,1].map(j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)));}}
 out.push(pts[pts.length-1]);return out;}
function subPath(P,u0,u1){const L=polyLen(P);const a=L*clamp(u0),b=L*clamp(u1);if(b<=a)return[];const out=[polyAt(P,a).slice(0,2)];let s=0;for(let i=1;i<P.length;i++){s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s>a&&s<b)out.push(P[i]);}out.push(polyAt(P,b).slice(0,2));return out;}
const lineP=(P,col,w,ex='')=>P.length<2?'':`<path d="${pathD(P)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const dash=(P,col,w,o=1,da='12 10')=>P.length<2?'':`<path d="${pathD(P)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${da}" opacity="${o}"/>`;
function counter(x,y,big,lab,o,col=C.accent,fs=96,anchor='start'){if(o<=0)return'';return `<g opacity="${o}"><text x="${x}" y="${y}" text-anchor="${anchor}" ${F(fs,col)}>${big}</text><text x="${x+(anchor==='middle'?0:6)}" y="${y+50}" text-anchor="${anchor}" ${F(32,C.ink)}>${lab}</text></g>`}
function wavy(x0,x1,y,amp,per,ph=0){let d=`M${x0} ${y}`;for(let x=x0;x<=x1;x+=8)d+=` L${x} ${(y+amp*Math.sin((x/per)*Math.PI*2+ph)).toFixed(1)}`;return d;}
function circleDraw(cx,cy,r,u,o,col=C.ink,w=3.5){if(o<=0||u<=0)return'';const L=CIRC*r;return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.surface}" fill-opacity="${.35*clamp(u*2-1)}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-clamp(u))}" transform="rotate(-90 ${cx} ${cy})" opacity="${o}"/>`;}
