"""工具包 · 取 Speko audio_synthesize 的结果 → vo/<镜号>.wav（原各批 ext.py）
在批次文件夹里跑：
  python3 ../共用库/tools/vo_fetch.py seq [--since 时间戳] O-1 O-2 …    按调用顺序，把还没认领的结果文件依次分给这些镜号（最常用）
  python3 ../共用库/tools/vo_fetch.py ID=时间戳 …       指定某个结果文件（时间戳取文件名里的数字-后缀）
  python3 ../共用库/tools/vo_fetch.py auto ID …         按句子长短和音频时长排序配对（只在顺序乱了时用）
重录版镜号加后缀 b、c（如 2-6b），batch.json 的 retake 里写明用哪版。
结果文件目录：自动找本会话最新的 tool-results 目录；也可用环境变量 VO_DIR 指定。认领记录在 vo/map.json。
"""
import json,sys,re,shutil,glob,os
def find_dir():
    if os.environ.get('VO_DIR'):return os.environ['VO_DIR'].rstrip('/')+'/'
    fs=glob.glob('/root/.claude/projects/*/*/tool-results/mcp-Speko-audio_synthesize-*.txt')
    if not fs:sys.exit('找不到 Speko 结果文件；请设 VO_DIR')
    return os.path.dirname(max(fs,key=os.path.getmtime))+'/'
R=find_dir()
os.makedirs('vo',exist_ok=True)
L={o['id']:o for o in json.load(open('lines.json',encoding='utf-8'))}
done=json.load(open('vo/map.json')) if os.path.exists('vo/map.json') else {}
base=lambda i:re.sub(r'[bc]$','',i) if i not in L else i
def save(i,f):
    d=json.load(open(f));j=json.loads(d[1]['text'])
    m=re.search(r'saved to (\S+\.wav)',d[0]['text'])
    if m:shutil.copy(m.group(1),f'vo/{i}.wav')
    else:
        import base64;open(f'vo/{i}.wav','wb').write(base64.b64decode(j['audio_base64']))
    open(f'vo/{i}.url','w').write(j.get('url',''));done[i]=os.path.basename(f)
    tx=L[base(i)]['tts'];print(i,j['duration_seconds'],'秒',len(tx),'字',round(len(tx)/j['duration_seconds'],2),'字/秒')
def unclaimed():
    used=set(done.values());return [f for f in sorted(glob.glob(R+'mcp-Speko-audio_synthesize-*.txt')) if os.path.basename(f) not in used and int(re.search(r'-(\d+)-',os.path.basename(f)).group(1))>SINCE]
a=sys.argv[1:]
SINCE=0   # v1.2：--since 时间戳 只认这之后的结果文件（同一会话做第二批时，避免认领到上一批的）
if '--since' in a:
    k=a.index('--since');SINCE=int(a[k+1]);del a[k:k+2]
if not a:sys.exit(__doc__)
if a[0]=='seq':
    ids=[i for i in a[1:] if i not in done]          # v2.0：已经认领过的镜号自动跳过，重跑同一条命令不会报错
    if len(ids)<len(a[1:]):print('已认领、跳过：',' '.join(i for i in a[1:] if i in done))
    a=['seq']+ids
    fs=unclaimed()
    if len(fs)<len(a[1:]):sys.exit(f'未认领的结果文件只有 {len(fs)} 个，镜号有 {len(a[1:])} 个。先合成完再取，或检查 --since')
    if len(fs)>len(a[1:]):print(f'注意：有 {len(fs)} 个未认领结果，只取最早的 {len(a[1:])} 个')
    for i,f in zip(a[1:],fs):save(i,f)
elif a[0]=='auto':
    fs=unclaimed();durs=[(f,json.loads(json.load(open(f))[1]['text'])['duration_seconds']) for f in fs]
    ids=a[1:];assert len(ids)==len(durs),(len(ids),len(durs))
    for i,(f,d) in zip(sorted(ids,key=lambda i:len(L[base(i)]['tts'])),sorted(durs,key=lambda x:x[1])):save(i,f)
else:
    for x in a:i,ts=x.split('=');save(i,R+f'mcp-Speko-audio_synthesize-{ts}.txt')
json.dump(done,open('vo/map.json','w'),ensure_ascii=False)
