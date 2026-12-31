"""工具包 · 拼 scene.html = base.html + 主题 + 系列配置 + 工具包 scene/*.js + 扩展模块 + 本批 main.js
在批次文件夹里跑：python3 ../共用库/tools/build_scene.py
读：
  ../系列配置.json   系列名、主题名、署名、印章、版权、默认扩展模块（整个系列一份）
  batch.json         chapters：整集章节 [[名字,首句镜号],…]（顶部章节条用）；data：本批数据脚本；assets：开场实物图 / 底图（放在上一级，和 fonts/ 同层）；modules：本批另加的扩展模块
main.js 必须定义 shots(t,S)；titleRows(t) 只在主题用右上角标题栏时需要，没写会自动补；main.js 重新定义了库里已有的顶层名字会直接报错（v2.0 起不再把默认参数误判成重名）。
库代码整份拼进 scene.html，文件头写工具包版本；以后工具包再改，已交付批次的 scene.html 不受影响。
"""
import json,re,os,sys
LIB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE=['core','kit','draw','icons']
cfg=json.load(open('batch.json',encoding='utf-8'))
sp='../系列配置.json'
if not os.path.exists(sp):sys.exit('缺少 ../系列配置.json（照 skill 的 assets/模板/系列配置.json 填一份放在 制作工具/ 下，或用 new_series.py 开工）')
series=json.load(open(sp,encoding='utf-8'))
tdir=os.path.join(LIB,'主题',series.get('theme','浅色工程图纸'))
if not os.path.isdir(tdir):sys.exit('找不到主题：'+tdir)
theme=json.load(open(os.path.join(tdir,'theme.json'),encoding='utf-8'))
mods=list(dict.fromkeys(theme.get('modules',[])+series.get('modules',[])+cfg.get('modules',[])))   # v2.3：主题可以自带扩展模块（拼贴志 → collage）
ver=open(os.path.join(LIB,'VERSION')).read().strip()
rd=lambda p:open(p,encoding='utf-8').read()
lib={n:rd(os.path.join(LIB,'scene',n+'.js')) for n in CORE+['frame']}
for m in mods:
    p=os.path.join(LIB,'scene','扩展',m+'.js')
    if not os.path.exists(p):sys.exit('找不到扩展模块：'+m)
    lib[m]=rd(p)
tjs=os.path.join(tdir,'theme.js')          # 主题可以带一段自己的画法（可选）
if os.path.exists(tjs):lib['_theme']=rd(tjs)
main=rd(cfg.get('main','main.js'))
def strip_nested(s):
    """去掉括号、方括号、花括号、引号、模板字符串里的内容，只留顶层，免得默认参数被当成变量名。"""
    out=[];st=[];i=0;pairs={'(':')','[':']','{':'}'}
    while i<len(s):
        c=s[i]
        if st and st[-1] in '"\'`':
            if c=='\\':i+=2;continue
            if c==st[-1]:st.pop()
            i+=1;continue
        if c in '"\'`':st.append(c)
        elif c in pairs:st.append(pairs[c])
        elif st and c==st[-1]:st.pop()
        elif not st:out.append(c)
        i+=1
    return ''.join(out)
def names(s):
    out=set(re.findall(r'^(?:async\s+)?function\s+(\w+)',s,re.M))
    for m in re.finditer(r'^(?:const|let|var)\s+(.+)$',s,re.M):
        top=strip_nested(m.group(1)).split(';')[0]
        out|=set(re.findall(r'(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=(?![=>])',top))
    return out
libn=set().union(*(names(v) for v in lib.values()))
clash=sorted(names(main)&libn)
if clash:sys.exit('main.js 与工具包重名：'+' '.join(clash)+'（改个名字，或确认库里那份能用就删掉本批的）')
if not re.search(r'function\s+shots\b',main):sys.exit('main.js 缺少 function shots')
if not re.search(r'function\s+titleRows\b',main):main+='\nfunction titleRows(t){return [];}   // 自动补：用顶部章节条时不需要标题栏\n'
a=cfg.get('assets',{})
imgs=''
if a.get('map'):imgs+=f'<img id="map" src="../{a["map"]}">\n'
if a.get('ticket'):imgs+=f'<img id="tk" src="../{a["ticket"]}" width="1200" height="{a.get("ticketH",800)}">\n'
banner=f"第 {cfg.get('episode','?')} 集 · {cfg['batch']} · 工具包 v{ver} · 主题 {theme['name']} 生成，请改 main.js / batch.json 后重跑 build_scene.py，不要直接改本文件"
head='const THEME='+json.dumps(theme,ensure_ascii=False)+';\nconst SERIES_CFG='+json.dumps(series,ensure_ascii=False)+';\nconst BATCH_CHAPTERS='+json.dumps(cfg.get('chapters',[]),ensure_ascii=False)+';\n'
order=CORE+(['_theme'] if '_theme' in lib else [])+mods
script=head+'\n'.join(lib[n] for n in order)+'\n'+main+'\n'+lib['frame']
html=rd(os.path.join(LIB,'scene','base.html'))
dl=list(cfg.get('data',[]))
if 'collage' in mods and os.path.exists('../拼贴素材/素材表.js'):dl.insert(0,'../拼贴素材/素材表.js')   # 拼贴素材的宽高表（collage.py 生成）
elif 'collage' in mods:print('提醒：还没有 ../拼贴素材/素材表.js，先用 collage.py 做素材')
data=''.join(f'<script src="{f}"></script>\n' for f in dl)
html=html.replace('<script src="txt.js"></script>\n','<script src="txt.js"></script>\n'+data)
css=''.join(f'<link rel="stylesheet" href="../{theme["fonts"][k]["css"]}">\n' for k in ['sans','serif'] if theme['fonts'][k].get('css'))
W_,H_=series.get('size',[1920,1080])   # v2.4：画幅读系列配置 size
html=html.replace('{{W}}',str(W_)).replace('{{H}}',str(H_))
html=html.replace('{{FONTCSS}}\n',css).replace('{{BG}}',theme['palette']['bg']).replace('{{INK}}',theme['palette']['ink'])
html=html.replace('{{BANNER}}',banner).replace('{{IMAGES}}\n',imgs).replace('{{SCRIPT}}',script)
open('scene.html','w',encoding='utf-8').write(html)
print('scene.html',len(html)//1024,'KB · 工具包 v'+ver,f'· {W_}×{H_}','· 主题',theme['name'],'· 扩展',' '.join(mods) or '无')
