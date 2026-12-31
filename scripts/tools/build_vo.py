"""工具包 · 拼音轨 → cues.json、cues.js + vo_<batch>.wav（cues.js 供 file:// 直接打开 scene.html 时使用）
在批次文件夹里跑：python3 ../共用库/tools/build_vo.py [--dry]
读 batch.json：
  order   旁白顺序，空格分隔。镜号 = 一句配音（vo/镜号.wav）；|P = 段落停顿；
          |H镜号:秒 = 不配音的留白镜头（有 cue、无声音，如第 13 集 1-6 留 3 秒）；|G:秒 = 纯空白（不建 cue）
  gaps    head 首句前、line 句间、para 段落、tail 最后一句结束后（有片尾页时是到资料来源页的间隔），单位秒
          默认 0.6 / 0.45 / 0.9 / 1.5
  retake  {"2-6":"2-6b"} 用重录版
  endPages {"SRC":6,"END":5} 资料来源页、署名页各停几秒；没有就省略
  trimTail 默认 true：每句切掉句尾的吸气和拖尾（v2.1，H8 2026-11-22 定）。找最后一个比整句峰值低不到 32 dB 的 20 毫秒片段，
          往后留 0.08 秒再淡出 0.05 秒，结果存 vo_trim/。要保留原样就写 false；个别句子切多了写 "trimKeep": {"2-6": 0.3} 多留 0.3 秒
--dry：不读 wav、不出音轨，用现有 cues.json 的时长只重算时刻（检查改了停顿后的效果）
"""
import json,subprocess,sys
cfg=json.load(open('batch.json',encoding='utf-8'))
G={'head':0.6,'line':0.3,'para':0.7,'tail':1.5};   # v2.1：切掉句尾后，句间 0.3、换段 0.7（特辑定）
G.update(cfg.get('gaps',{}))   # v2.4 修：原来这句写在注释后面，batch.json 的 gaps 不生效
RT=cfg.get('retake',{});EP=cfg.get('endPages',{})
dry='--dry' in sys.argv
TRIM=cfg.get('trimTail',True);KEEP=cfg.get('trimKeep',{})
import os,wave,array,math
def trimmed(i,src):
    """切句尾吸气和拖尾，返回切好的文件路径"""
    if not TRIM:return src
    os.makedirs('vo_trim',exist_ok=True);dst=f'vo_trim/{os.path.basename(src)}'
    if os.path.exists(dst) and os.path.getmtime(dst)>=os.path.getmtime(src) and not KEEP.get(i):return dst
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'])
    a=array.array('h');a.frombytes(raw);n=320
    r=[math.sqrt(sum(x*x for x in a[k:k+n])/n)+1e-9 for k in range(0,len(a)-n+1,n)]
    if not r:return src
    pk=max(r);thr=pk*10**(-32/20);last=max(k for k,x in enumerate(r) if x>=thr)
    full=len(a)/16000;end=min(full,(last+1)*0.02+0.08+KEEP.get(i,0))
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-t',f'{end:.3f}','-af',f'afade=t=out:st={max(0,end-0.05):.3f}:d=0.05',dst],check=True)
    if full-end>0.15:print(f'{i} 句尾切掉 {full-end:.2f} 秒')
    return dst
if dry:old={c['id']:c['b']-c['a'] for c in json.load(open('cues.json'))['cues']}
def dur(i):
    if dry:return old[i]
    f=trimmed(i,f'vo/{RT.get(i,i)}.wav')
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
t=G['head'];cues=[];ins=[];flt=[]
for tok in cfg['order'].split():
    if tok=='|P':t+=G['para']-G['line'];continue
    if tok.startswith('|H'):
        i,s=tok[2:].split(':');s=float(s);cues.append({'id':i,'a':round(t,3),'b':round(t+s,3)});t+=s+G['line'];continue
    if tok.startswith('|G:'):t+=float(tok[3:]);continue
    d=dur(tok);cues.append({'id':tok,'a':round(t,3),'b':round(t+d,3)})
    if not dry:k=len(ins)//2;ins+=['-i',trimmed(tok,f'vo/{RT.get(tok,tok)}.wav')];flt.append(f'[{k}]adelay={int(round(t*1000))}:all=1[a{k}]')
    t+=d+G['line']
t+=G['tail']-G['line']
if EP.get('SRC'):cues.append({'id':'SRC','a':round(t,3),'b':round(t+EP['SRC'],3)});t+=EP['SRC']+0.45
if EP.get('END'):cues.append({'id':'END','a':round(t,3),'b':round(t+EP['END'],3)});t+=EP['END']+0.5
total=round(t,2)
json.dump({'total':total,'cues':cues},open('cues.json','w'),ensure_ascii=False,indent=0)
open('cues.js','w').write('window.CUESDATA='+json.dumps({'total':total,'cues':cues},ensure_ascii=False)+';')
print('total',total,'cues',len(cues))
if dry:sys.exit()
n=len(ins)//2;out=f"vo_{cfg['batch']}.wav"
fc=';'.join(flt)+';'+''.join(f'[a{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0,apad,atrim=0:{total}[o]'
subprocess.run(['ffmpeg','-y','-v','error',*ins,'-filter_complex',fc,'-map','[o]','-ar','48000','-ac','2',out],check=True)
print(out,n,'句')
