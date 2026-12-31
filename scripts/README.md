# XiuyuanAI Video Skill · 渲染工具包

**作者　修远（XiuyuanAI）**　｜　[GitHub](https://github.com/xiuyuanAI) · [B 站](https://space.bilibili.com/3546929269049546) · [抖音](https://www.douyin.com/user/MS4wLjABAAAAy7CtoqfR2hhHkkaEqb83NDAOZ13IyXN67owR4cTtARQ) · [X](https://x.com/xiuyuanAI)

这套脚本把分镜表、逐句配音和画面代码合成为 MP4。画风由主题决定，系列名、署名和画幅在 `系列配置.json` 中设置。铁路等题材专用组件按需启用。

## 开工前装什么

| 依赖 | 说明 |
| --- | --- |
| Python 3、Node 18+、ffmpeg / ffprobe | 云端容器一般都有 |
| Playwright + Chromium | `require('playwright')` 能用即可；Claude Code 云端已预装，不要再装一份 |
| 中文字体 | skill 自带（`assets/fonts/`，思源黑体 500 + 思源宋体 400，SIL OFL 开源授权），`new_series.py` 会拷进 `制作工具/fonts/`。换主题要别的字重时再 `npm pack @fontsource/noto-sans-sc@5.1.1` 之类自己补，按 theme.json 的 `fonts.css` 放 |
| 配音、转写 | 默认 Speko（`audio_synthesize`、`audio_transcribe`）。换别家服务也行：只要每句存成 `vo/镜号.wav`，后面的步骤都一样 |

`run.py` 开跑前会自检，缺什么会直接列出来。

## 文件夹

在工作文件夹（例如 `知识视频/`）下跑 `python3 <skill 文件夹>/scripts/tools/new_series.py <系列名>`，会建好：

```
<系列名>/
├── 项目说明.md            开工问卷的空表，填完就是项目说明
├── 数字口径表.md
├── 第1集/                  脚本、分镜表、成片/
├── 成片/  发布文案/  素材/  样片/
└── 制作工具/
    ├── 共用库/             scripts/ 的一份拷贝（本系列的快照，以后 skill 升级不影响做到一半的系列）
    ├── 系列配置.json       系列名、主题、扩展模块、署名、印章、版权、配音参数
    ├── 系列读音表.json     本系列专有读法
    ├── fonts/              字体（从 skill 拷来）
    ├── wm.png              水印（先拷一张「修远」示例，换成自己的 1920×1080 透明 PNG；不要水印就在每批 batch.json 写 "watermark":"none"）
    └── 第1集_第1批/        每批一个文件夹，命令都在这里跑
```

## 工具包里有什么

| 路径 | 作用 |
| --- | --- |
| `主题/<名字>/theme.json` | 色板、字体、图框、顶部导航样式、字幕宽度（见 `references/画风与镜头.md`） |
| `读音表.json` | 通用读法替换 + 数字读法规则说明 |
| `scene/base.html` | 页面骨架 |
| `scene/core.js` | 色板 `C`、缓动 `pr/ease/lerp`、字体 `F/FS`、时刻 `A/B/W`、字幕、`vis/grp/at/R0/tw` |
| `scene/kit.js` | 卡片和标注（下表） |
| `scene/draw.js` | 线条和路径 |
| `scene/icons.js` | 物件和人物剪影 |
| `scene/frame.js` | 每帧外壳：图框、顶部章节进度条（或旧的右上角标题栏）、实物图层、底图图层、字幕、资料来源页、署名页 |
| `scene/扩展/trains.js` | 车辆线稿（铁路题材） |
| `scene/扩展/china_map.js` | 中国标准地图叠加（只适用于审图号 GS(2023)2767号 那张底图） |
| `scene/扩展/bjsh_chart.js` | 「两地要走多久」年份 × 小时坐标系 |
| `scene/扩展/collage.js` | 拼贴志的图层组件和动效（`cl*`、`m*`），主题「拼贴志」自动启用 |
| `scene/扩展/collage_parts.js` | 拼贴志通用小部件：纸片 `sheet`、引语 `quote`/`qstrip`、镜头推拉 `camT`/`camG`、日历页 `calPage`、数字标签 `stat`、归属卡 `attrCard`，以及火箭、汽车、飞机、钞票、时钟、地球等道具。不自动启用，在 modules 里加 `"collage_parts"`；启用后 main.js 不要再写同名函数 |
| `主题/拼贴志/` | 真人照片剪贴风主题，用法见 `references/画风与镜头.md`「拼贴志」 |
| `tools/collage.py` | 拼贴素材加工：纸底、人物白边贴纸（自动抠图）、撕边照片、报纸碎片，更新 `拼贴素材/素材表.js` |
| `tools/new_series.py` | 新系列开工 |
| `tools/new_batch.py` | 新建批次文件夹和三个模板 |
| `tools/lines.py` | 分镜表旁白 → lines.json + txt.js，列出要转写校验的句子 |
| `tools/tts_text.py` | 字幕原文 → 配音文本（年份、数字、型号、百分数、读音表） |
| `tools/vo_fetch.py` | 取 Speko 合成结果 → `vo/镜号.wav` |
| `tools/build_vo.py` | 每句切掉句尾吸气和拖尾 → 拼音轨 → cues.json、cues.js、vo_bN.wav |
| `tools/build_scene.py` | 拼 scene.html（主题 + 系列配置 + 组件 + 扩展 + main.js），查重名 |
| `tools/render.js` | 渲染帧 / `--stills` 抽帧 |
| `tools/run.py` | 自检 → 4 路并行渲染 → 水印 + −16 LUFS → 成片 →（`--split`）切段 |
| `osm/` | OpenStreetMap 线路最短路与简化 |

## 一批的流程

```
cd <系列>/制作工具
python3 共用库/tools/new_batch.py 3 1                # 建 第3集_第1批/
cd 第3集_第1批
# 编辑 batch.json 的 order、assets；写 main.js
python3 ../共用库/tools/lines.py                     # → lines.json、txt.js，列出要转写的句子
# Speko audio_synthesize 逐句合成（参数照 系列配置.json 的 voice）
python3 ../共用库/tools/vo_fetch.py seq O-1 O-2 …    # 按调用顺序认领；重跑同一条命令会跳过已认领的镜号
# 年份数字句 audio_transcribe 校验（带关键词）；读错就在 tts.extra 加读法，重合成存为 镜号b，retake 里登记
python3 ../共用库/tools/build_vo.py                  # → cues.json、cues.js、vo_b1.wav
python3 ../共用库/tools/build_scene.py               # → scene.html
node ../共用库/tools/render.js --stills              # → st/ 抽帧自查
python3 ../共用库/tools/run.py --split 20            # → 成片 + 响度；超过 25 MB 切段
```

渲染默认用 file:// 直接打开 scene.html，不起本地网页服务。需要 http 时加 `--http`。

同一个会话里做第二批：Speko 结果文件会混在一起，用 `vo_fetch.py seq --since <第二批开始合成时的毫秒时间戳> …` 只认领之后的结果。

## batch.json

```json
{
 "episode": 3, "batch": "b1", "name": "第3集_第1批", 
 "storyboard": "../../第3集/第3集_分镜表.md",
 "order": "O-1 O-2 |P 1-1 1-2 |H1-6:3.0 |G:1",
 "gaps": {"head": 0.6, "line": 0.3, "para": 0.7, "tail": 1.5},
 "trimTail": true,
 "trimKeep": {"2-6": 0.3},
 "chapters": [["开场", "O-1"], ["车站修在哪里", "1-1"], ["两座城市之间", "2-1"], ["结尾", "E-1"]],
 "retake": {"2-6": "2-6b"},
 "endPages": {"SRC": 8, "END": 5},
 "tts": {"extra": [["原文", "读法"]], "skip": ["要关掉的读音表原文"], "trainNo": {"D": "digits"}},
 "ttsOverride": {"2-9": "整句手写的配音文本"},
 "assets": {"ticket": "tk1200.png", "ticketH": 740, "map": null},
 "modules": [],
 "data": ["本批数据.js"],
 "watermark": "all"
}
```

- `chapters`：顶部章节条，写整集的全部章节和每节首句镜号；分两批时两批写同一份。
- `trimTail`：默认切掉每句句尾的吸气和拖尾；`trimKeep` 给切多了的句子多留几秒。
- `order`：`|P` 段落停顿；`|H镜号:秒` 不配音的留白镜头；`|G:秒` 纯空白。
- `endPages` 只在最后一批写；`watermark` 最后一批用 `until-SRC`，`none` 不加。
- `assets.ticket`：开场实物图（车票、文件、照片都行），缩到 1200 宽放在 `制作工具/`；`map`：全国底图。
- `modules`：本批另加的扩展模块；整季都用的写在 `系列配置.json`。

## main.js 接口

```js
function shots(t,S){let h='',o;
 o=vis('O-1');if(o>0){h+=qcard(460,400,1000,200,'问题',o*R0('O-1'));}
 // 实物图：S.tk=[透明度,x,y,宽]；底图：S.map=透明度；整屏黑场、插原片时设 NOBAR=1 隐去顶部章节条
 return h;}
// titleRows(t) 只在主题 nav='titleBlock'（旧的右上角标题栏）时需要，平时不用写
// 最后一批：
const SOURCES={lines:['来源一；来源二','…'],notes:[['示意','…'],['开场','…']]};   // 长行会自动换行
const CREDITS={episode:'第三集 · …',disclaimer:'…均为示意'};
```

时刻工具：`vis(镜号)` 这一镜的显示透明度；`grp([…])` 几镜合并；`at(镜号)` 是否已到；`R0(镜号)` 入场进度；`tw(镜号,'关键词')` 说到某个词时的进度；`A/B(镜号)` 起止秒；`W(镜号,'词')` 某个词的估算时刻。

## 组件速查

kit.js：`card(x,y,w,h,o)` `stamp(x,y,txt,s)` 印章 `chip(x,y,txt,o)` `nameCard(x,y,name,role,o)` `qcard(x,y,w,h,txt,o,hi)` 问题卡 `dimH/dimV` 尺寸标注 `note(txt,o)` 右下角小注 `dot(x,y,name,o)` 城市点 `dateCard(x,y,txt,s)` `numCard(x,y,big,small,o)` `qCard(x,y,front,back,flip,o)` 翻面卡 `SY(o)`「示意」角注 `boardCard(x,y,w,rows,o,title)` `hint(x,y,txt,o)` `bigWord(x,y,txt,o)` `tag(x,y,w,txt,o)` `shadowCard` `plain(x,y,w,h,txt,o)` `fall(q)` `tkBox/tkEll` 实物图上的框和圈

draw.js：`pathD(P)` `polyLen` `polyAt` `drawOn(P,u,col,w)` 按进度画线 `smooth(pts)` `subPath` `lineP` `dash` `counter(x,y,big,lab,o)` 数字滚动 `wavy` `circleDraw`

icons.js：`person` `mini(kind,…)` `lying` `queueDots` 点阵人群 `ticketIcon` `calStrip` `dial` 表盘 `factory` `paper` 文件

扩展 trains.js：`carriage` `loco` `trainSil` `boxcarSide` `emu(x,y,s,o,{n})`（`n:0` 只画车头）`trainC`

## 改工具包的规矩

1. 一个画法在两批以上用到才搬进来；只有某个题材用得上的放 `scene/扩展/`。
2. 更新共用库时同步维护 `VERSION`。已生成的 `scene.html` 内含生成时的代码，不受影响。
3. 函数参数只加不改（新参数放最后、带默认值）。
4. 系列里的 `共用库/` 是快照：在系列里改了好用的东西，做完一季再搬回工具包。
