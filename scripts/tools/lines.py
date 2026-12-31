"""工具包 · 从分镜表读旁白 → lines.json（id / sub 字幕 / tts 配音文本）+ txt.js，并列出须转写校验的句子。
在批次文件夹里跑：python3 ../共用库/tools/lines.py
读 batch.json：storyboard（分镜表路径，相对批次文件夹）、batch（b1/b2）、tts.extra / tts.skip / tts.trainNo。
分镜表格式：表格行以「| B1·镜号 | 旁白 |」开头；旁白以「（无」「资料来源页」「署名页」开头的行跳过（留白镜头在 batch.json 的 order 里用 |H 写）。
"""
import json,re,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tts_text import tts
cfg=json.load(open('batch.json',encoding='utf-8'))
B=cfg['batch'].upper()
sb=open(cfg['storyboard'],encoding='utf-8').read()
T=cfg.get('tts',{})
extra=[tuple(x) for x in T.get('extra',[])];skip=set(T.get('skip',[]));trainNo=T.get('trainNo')
out=[]
for i,txt in re.findall(r'^\| '+B+r'·(\S+) \| ([^|]*) \|',sb,flags=re.M):
    txt=txt.strip()
    if not txt or txt.startswith(('（无','资料来源页','署名页')):continue
    out.append({'id':i,'sub':txt,'tts':tts(txt,extra,skip,trainNo)})
for k,v in cfg.get('ttsOverride',{}).items():      # 个别句子整句手改配音文本
    for o in out:
        if o['id']==k:o['tts']=v
json.dump(out,open('lines.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
open('txt.js','w',encoding='utf-8').write('const TXT='+json.dumps({o['id']:o['sub'] for o in out},ensure_ascii=False)+';')
chk=[o['id'] for o in out if re.search(r'\d',o['sub'])]
for o in out:print(o['id'],o['tts'])
print(f'\n共 {len(out)} 句；含年份或数字、配音后必须转写校验的 {len(chk)} 句：'+' '.join(chk))
