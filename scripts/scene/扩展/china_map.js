// ===== 工具包扩展 · china_map.js · 中国标准地图叠加（铁路系列用过的那一张）=====
// 启用："modules": ["china_map"]。只适用于审图号 GS(2023)2767号 这张底图；换底图要重新拟合投影参数 AF 并改角注。
// 底图：素材/标准地图/map740_r100.png（审图号 GS(2023)2767号），整幅放在 left 80 / top 100，1189×840，不推不拉不裁。
// 投影：等积圆锥（标准纬线 24°、46°，中央经线 104°）+ 仿射校准，第 1、4、6、9、10、12 集同一套拟合。
// 用法：batch.json 的 assets.map 填底图文件名；shots() 里设 S.map=透明度；线路点用 NATP([[经度,纬度],…]) 换成屏幕坐标。
const MAPK=1189/3151;
const P1_=24*R_,P2_=46*R_,NN=(Math.sin(P1_)+Math.sin(P2_))/2,CC_=Math.cos(P1_)**2+2*NN*Math.sin(P1_);
const AF=[3373.9321254782753,-185.9697985780631,1732.1950450330894,-3623.032193852914];
function proj(lon,lat){const rho=Math.sqrt(CC_-2*NN*Math.sin(lat*R_))/NN,th=NN*(lon-104)*R_;const x=rho*Math.sin(th),y=-rho*Math.cos(th);return[(AF[0]*x-AF[1]*y+AF[2])*MAPK,(-AF[1]*x-AF[0]*y+AF[3])*MAPK]}
const NATP=P=>P.map(q=>{const p=proj(q[0],q[1]);return[80+p[0],100+p[1]]});
// 角注：审图号 + OSM 署名（出现全国地图的镜头必须带）
function mapCredit(o,x=1300,y=900){if(o<=0)return'';return `<g opacity="${o}"><text x="${x}" y="${y}" ${F(20,C.sub)}>审图号：GS(2023)2767号</text><text x="${x}" y="${y+30}" ${F(20,C.sub)}>线路：© OpenStreetMap 贡献者</text></g>`;}
