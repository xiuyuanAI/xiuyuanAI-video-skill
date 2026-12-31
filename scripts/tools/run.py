"""工具包 · 一条命令出成片：依赖自检 → 4 路并行渲染（默认 file:// 直接读文件，--http 才起本地服务） → 拼帧 + 水印 + 配音响度 → 成片 → 量响度 →（可选）切段
在批次文件夹里跑：python3 ../共用库/tools/run.py [--jobs 4] [--out 第14集_第1批_v1.mp4] [--split 20]
前提：scene.html、cues.json、vo_<batch>.wav 已生成；上一级有 fonts/、wm.png 和 batch.json assets 里的图片。
水印：wm.png 左上角对齐叠加，比画面大的部分自动裁掉（v2.4：4:3 画幅可以直接用 1920×1080 的水印，只要印章在左下）；batch.json "watermark": "all"（全程，默认）| "until-SRC"（到资料来源页起点停，最后一批用）| "none"
--split N：成片超过 25 MB 时按 N 秒无损切段（-reset_timestamps 1），供传回本机后 concat 拼回。
"""
import json,os,sys,subprocess,shutil,argparse,math,time,urllib.request
ap=argparse.ArgumentParser();ap.add_argument('--jobs',type=int,default=4);ap.add_argument('--out');ap.add_argument('--split',type=int,default=0);ap.add_argument('--skip-render',action='store_true');ap.add_argument('--http',action='store_true')
A=ap.parse_args()
cfg=json.load(open('batch.json',encoding='utf-8'));B=cfg['batch']
TOOLS=os.path.dirname(os.path.abspath(__file__));FPS=30;PORT=8765
# ---- 依赖自检 ----
miss=[x for x in ['ffmpeg','ffprobe','node'] if not shutil.which(x)]
for f in ['scene.html','cues.json','cues.js',f'vo_{B}.wav']:
    if not os.path.exists(f):miss.append(f)
if cfg.get('watermark','all')!='none' and not os.path.exists('../wm.png'):miss.append('../wm.png')
for k,v in cfg.get('assets',{}).items():
    if isinstance(v,str) and v.endswith(('.png','.jpg')) and not os.path.exists('../'+v):miss.append('../'+v)
import re
for css in re.findall(r'href="\.\./([^"]+\.css)"',open('scene.html',encoding='utf-8').read()):
    if not os.path.exists('../'+css):miss.append('../'+css)
if miss:sys.exit('缺少：'+'、'.join(miss))
cues=json.load(open('cues.json'));T=cues['total'];N=math.ceil(T*FPS)
# ---- http 服务（只在 --http 时）----
env=dict(os.environ)
if A.http:
    env['HTTP']='1'
    try:urllib.request.urlopen(f'http://localhost:{PORT}/',timeout=2)
    except Exception:
        subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd='..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
# ---- 渲染 ----
if not A.skip_render:
    shutil.rmtree('frames',ignore_errors=True)
    step=math.ceil(N/A.jobs);ps=[subprocess.Popen(['node',os.path.join(TOOLS,'render.js'),str(i*step),str(min(N,(i+1)*step))],env=env) for i in range(A.jobs)]
    t0=time.time();rc=[p.wait() for p in ps]
    print(f'渲染 {N} 帧，用时 {(time.time()-t0)/60:.1f} 分钟')
    if any(rc):sys.exit('渲染有报错，见上面 ERR / CON')
# ---- 混音合成 ----
out=A.out or f"{cfg.get('name',os.path.basename(os.getcwd()))}_v1.mp4"
wm=cfg.get('watermark','all');ins=['-framerate',str(FPS),'-i','frames/%05d.jpg','-i',f'vo_{B}.wav']
if wm=='none':vf='[0:v]null[v]'
else:
    en=''
    if wm=='until-SRC':en=f":enable='lt(t,{[c for c in cues['cues'] if c['id']=='SRC'][0]['a']-0.45})'"
    ins+=['-loop','1','-framerate',str(FPS),'-i','../wm.png'];vf=f'[2:v]format=rgba[w];[0:v][w]overlay=0:0:shortest=1{en}[v]'
fc=vf+';[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]'
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',fc,'-map','[v]','-map','[a]','-t',str(T),'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
d=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out]).decode().strip()
r=subprocess.run(['ffmpeg','-i',out,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
I=[l for l in r.split('\n') if l.strip().startswith('I:')][-1].strip()
mb=os.path.getsize(out)/1e6
print(f'成片 {out}：{float(d)//60:.0f}:{float(d)%60:04.1f}，{mb:.1f} MB，响度 {I}')
if A.split and mb>25:
    os.makedirs('parts',exist_ok=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',out,'-c','copy','-f','segment','-segment_time',str(A.split),'-reset_timestamps','1',f'parts/{os.path.splitext(out)[0]}.part%02d.mp4'],check=True)
    print('已切段到 parts/，本机用 ffmpeg -f concat -c copy 拼回')
print('\n下一步：成片写回使用者电脑上的固定目录（见 references/制作流程.md「交付」），不要只留在云端。')
