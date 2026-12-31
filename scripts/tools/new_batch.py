"""工具包 · 新建批次文件夹
在 制作工具/ 下跑：python3 共用库/tools/new_batch.py 14 1 [--segments O 1 2]
生成 第14集_第1批/ 里的 batch.json、main.js、说明.md 三个模板；已存在就不覆盖。
"""
import os,sys,json,argparse
ap=argparse.ArgumentParser();ap.add_argument('ep',type=int);ap.add_argument('n',type=int);ap.add_argument('--segments',nargs='*',default=[])
a=ap.parse_args()
CN='零一二三四五六七八九十'
d=f'第{a.ep}集_第{a.n}批';os.makedirs(d,exist_ok=True)
ver=open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'VERSION')).read().strip()
def w(name,s):
    p=os.path.join(d,name)
    if os.path.exists(p):print('已存在，跳过',p);return
    open(p,'w',encoding='utf-8').write(s);print('写入',p)
w('batch.json',json.dumps({
 'episode':a.ep,'batch':f'b{a.n}','name':f'第{a.ep}集_第{a.n}批','lib':ver,
 'storyboard':f'../../第{a.ep}集/第{a.ep}集_分镜表.md',
 'order':'O-1 O-2 |P 1-1 1-2',
 'gaps':{'head':0.6,'line':0.3,'para':0.7,'tail':1.5},
 'trimTail':True,
 'chapters':[['开场','O-1'],['第一段','1-1'],['结尾','E-1']],
 'retake':{},
 'endPages':{} if a.n==1 else {'SRC':6,'END':5},
 'tts':{'extra':[],'skip':[],'trainNo':{}},
 'assets':{'ticket':None,'map':None},
 'modules':[],
 'watermark':'all' if a.n==1 else 'until-SRC'},ensure_ascii=False,indent=1))
w('main.js',f'''// ================= 第 {a.ep} 集 · 第 {a.n} 批 =================
// 工具包 v{ver}：图框、标题栏、字幕、开场实物图 / 底图图层、片尾两页由库画；这里只写各镜画面。
// 可用：vis(镜号) 显示时段透明度、grp([…])、at(镜号)、R0(镜号) 入场、tw(镜号,'关键词') 关键词时刻、A/B 起止秒
function shots(t,S){{let h='',o;
 // 车票：S.tk=[透明度,x,y,宽]；全国地图：S.map=透明度，并加 mapCredit(o)
 o=vis('O-1');if(o>0){{h+=qcard(460,400,1000,200,'第{CN[a.ep] if a.ep<=10 else a.ep}集',o*R0('O-1'),1,52);}}
 return h;}}
// 顶部章节条读 batch.json 的 chapters（写整集的章节和每节首句镜号）；本帧不要章节条时设 NOBAR=1
''' + ('' if a.n==1 else '''// 片尾两页（最后一批）
const SOURCES={lines:['…'],notes:[['示意','…'],['开场车票','…'],['地图','…']]};
const CREDITS={episode:'第…集 · …（…）',disclaimer:'…均为示意'};
'''))
w('说明.md',f'''# 第 {a.ep} 集 · 第 {a.n} 批 制作工具（工具包 v{ver}）

成片：

| 文件 | 作用 |
| --- | --- |
| batch.json | 旁白顺序、停顿、重录、读法补充、素材、水印 |
| main.js | 本批各镜画面、标题栏文字（、片尾资料来源） |
| scene.html / lines.json / txt.js / cues.json / cues.js | 由工具包 tools 生成 |

## 配音读法（本批新加，tts.extra）

## 配音核对（Speko 转写）

## 与分镜表的差异

## 工具包发现的问题 / 改动
''')
