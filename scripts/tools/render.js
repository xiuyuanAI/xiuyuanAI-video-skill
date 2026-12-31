// 工具包 · 渲染 / 抽帧
// 在批次文件夹里跑。默认用 file:// 直接打开 scene.html（v2.0：云端常常不让起本地网页服务）；
// 要用 http 时设环境变量 HTTP=1（页面由上一级目录的 http 服务提供：cd .. && python3 -m http.server 8765）
//   node ../共用库/tools/render.js 起始帧 结束帧          → frames/00000.jpg …（30 fps，画幅照系列配置 size，默认 1920×1080，JPEG 92）
//   node ../共用库/tools/render.js --stills [秒 …]        → st/秒.jpg；不给秒数就截每句结束前 0.6 秒
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {pathToFileURL}=require('url');
const FPS=30,PORT=process.env.PORT||8765;
// v2.4：视口读 ../系列配置.json 的 size（不写就是 1920×1080）
let VW=1920,VH=1080;try{const sc=JSON.parse(fs.readFileSync('../系列配置.json','utf8'));if(sc.size)[VW,VH]=sc.size;}catch(e){}
const url=process.env.HTTP?`http://localhost:${PORT}/${encodeURIComponent(path.basename(process.cwd()))}/scene.html`:pathToFileURL(path.resolve('scene.html')).href;
const args=process.argv.slice(2);const stills=args[0]==='--stills';
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:VW,height:VH}});
 let errs=0;p.on('pageerror',x=>{errs++;console.log('ERR',x.message)});p.on('console',m=>{if(m.type()=='error'){errs++;console.log('CON',m.text())}});
 await p.goto(url);await p.waitForFunction(()=>window.READY===1,null,{timeout:120000});
 if(stills){const c=JSON.parse(fs.readFileSync('cues.json')).cues;fs.mkdirSync('st',{recursive:true});
  const ts=args.length>1?args.slice(1).map(Number):c.map(x=>Math.max(0,x.b-0.6));
  for(const t of ts){try{await p.evaluate(t=>render(t),t);}catch(e){errs++;console.log('RERR',t,e.message)}await p.screenshot({path:`st/${t.toFixed(1)}.jpg`,type:'jpeg',quality:70});}
 }else{const [s,e]=args.map(Number);fs.mkdirSync('frames',{recursive:true});
  for(let f=s;f<e;f++){await p.evaluate(t=>render(t),f/FPS);await p.screenshot({path:`frames/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}}
 await b.close();if(errs)process.exitCode=1;})();
