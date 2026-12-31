![XiuyuanAI Video Skill · 知识视频制作，从解说稿到代码动画](docs/images/cover.png)

# XiuyuanAI Video Skill

[![工具许可：MIT](https://img.shields.io/badge/License-MIT-287D63.svg)](LICENSE)

**修远（XiuyuanAI）**　·　首个公开版 `v1.0.0`　｜　[GitHub](https://github.com/xiuyuanAI)　·　[B 站](https://space.bilibili.com/3546929269049546)　·　[抖音](https://www.douyin.com/user/MS4wLjABAAAAy7CtoqfR2hhHkkaEqb83NDAOZ13IyXN67owR4cTtARQ)　·　[X](https://x.com/xiuyuanAI)

把一篇中文解说稿做成带旁白、字幕和动画的横屏视频。你可以带着一个选题开始，也可以拿着已有脚本，直接和 AI 讨论怎么把其中一句话画出来。

## 一句话，怎么变成一个镜头？

### 高铁改写城市 · 浅色工程图纸

> 上海到南京 301 公里，设了 21 座车站，从上海虹桥到南京，最快 73 分钟。

这句旁白里有三个数字。我让线路先从上海延伸到南京，沿线车站逐个亮起，最后才标出最快用时。下一句讲到「同城效应」，同一张图上再画出城市之间的联系。

![沪宁城际铁路动画。线路、站点和城市间的弧线随旁白依次出现](docs/images/railway.gif)

*《中国铁路 150 年》第 15 集 · 原片 11 分 43 秒。上图用原工程的三个镜头重新渲染，为无声预览，节奏经过调整。*

[读解说稿和核对清单](examples/第15集_脚本.md) · [看逐镜分镜表](examples/第15集_分镜表.md) · [查看动画代码](examples/工程/第15集_第1批/main.js)

### 猎鹰一号的第四次发射 · 拼贴志

> 这一次，火箭进入了轨道。

「这一次」为什么重要？把前四次发射按时间排在一张纸上，前三行都是「失败」。旁白说到「进入轨道」时，再圈出第四行。观众一眼就能看出转折。

![拼贴志示意图。左边是火箭剪影，右边的发射记录用红圈标出第四次进入轨道](docs/images/flight.jpg)

*原样片长 23 秒，使用授权照片。上图用仓库里的火箭、记录卡和邮戳组件重新绘制，展示同一段旁白的插画版本。*

[看四句旁白与分镜](examples/拼贴志样片/分镜表.md) · [查看照片版工程](examples/拼贴志样片/工程/main.js) · [了解素材与制作步骤](examples/拼贴志样片/README.md)

## 关于作者

Hi，我是修远（@xiuyuanAI）👋

我一直很好奇：一个人借助 AI，到底能做多少事？

所以我开始用 AI 写代码、做产品、做视频，也喜欢把过程中顺手做的工具分享出来。

**看作品**　[哔哩哔哩](https://space.bilibili.com/3546929269049546) · [抖音](https://www.douyin.com/user/MS4wLjABAAAAy7CtoqfR2hhHkkaEqb83NDAOZ13IyXN67owR4cTtARQ)　　**交流与项目**　[GitHub](https://github.com/xiuyuanAI) · [X](https://x.com/xiuyuanAI)

## 从选题到成片

| 制作阶段 | 你能拿到什么 |
| --- | --- |
| 确定讲法 | 同一个选题的几种叙事角度、开场和主线，供你选定方向 |
| 写稿与查证 | 解说稿、逐条标注网址的核对清单、全系列共用的数字口径表 |
| 分镜与配音 | 每句旁白对应的镜头、单句音频和读音表，方便按镜号重录 |
| 动画与交付 | 可修改的画面代码、抽帧预览、带字幕的 MP4 和各平台发布文案 |

两套主题都支持 **16:9 和 4:3 横屏**。制作时可以先审脚本，再用 20–30 秒样片确认风格和节奏。

## 第一次使用

下载仓库并解压，把文件夹命名为 `xiuyuanAI-video-skill`。在它的上一级目录打开能读写本地文件的 AI 编程助手，例如 Codex 或 Claude Code，复制下面这段话。**只试选题和脚本，暂时不用装渲染工具。**

> 请先读 xiuyuanAI-video-skill/SKILL.md。我想做一条 3 分钟的横屏视频《为什么高铁的车头越来越长？》，给没学过空气动力学的人看。请给我三个不同的开场，每个都写出第一句旁白、第一幅画面和需要核实的资料。推荐一个，等我选定后再继续。先不配音、不渲染。

已有解说稿时，也可以从其中一段开始。

> 读完 xiuyuanAI-video-skill/SKILL.md 后，从我的稿子里选一段最适合做动画的内容，设计 20 秒分镜。逐句列出旁白、画面上新增的元素和出现时机，标出需要补来源的数字。先给我看分镜表。

### 创建系列工程

如果你想自己初始化工程，在 `xiuyuanAI-video-skill` 所在的上一级目录运行以下命令。

```bash
python3 xiuyuanAI-video-skill/scripts/tools/new_series.py 高铁科普
```

脚本会创建 `高铁科普/`，把工具、字体和模板复制进去。先填写 `项目说明.md`，再到 `制作工具/系列配置.json` 设置主题、署名和配音参数。

**发布前请检查署名和水印。** 初始化脚本会复制「修远」示例水印。请用自己的透明 PNG 替换 `制作工具/wm.png`，或在每批 `batch.json` 中设置 `"watermark": "none"`。

### 配音和渲染

- **渲染**需要 Python 3、Node.js 18+、FFmpeg、ffprobe、Playwright 和 Chromium。中文字体已随项目提供。
- **配音**默认使用 Speko。也可以使用其他服务，将每句旁白按镜号保存到批次目录的 `vo/` 下，例如 `vo/O-1.wav`。
- **拼贴素材**需要 NumPy 和 Pillow，自动抠图还需要 rembg。

具体命令和配置见[渲染工具包说明](scripts/README.md)。

## 制作手册

[项目启动问卷](references/开工问卷.md) · [制作流程](references/制作流程.md) · [画风与镜头](references/画风与镜头.md) · [踩坑清单](references/踩坑清单.md) · [AI 执行指引](SKILL.md)

## 开源许可与素材版权

**工具与文档**采用 [MIT 许可证](LICENSE)，包括 Skill 指令、制作手册、渲染工具、通用模板和示例工程代码。你可以使用、修改、分发和商用。复制或分发这些内容的全部或实质性部分时，请保留版权声明和 MIT 许可声明。

**原创内容与品牌素材**由修远（XiuyuanAI）保留版权。原创视频、示例解说稿、分镜表、发布文案、`docs/images/` 下的展示图片与动图，以及「修远」水印等品牌素材均不在 MIT 授权范围内。如需转载或改编，请先联系作者取得授权。

**随附字体**沿用 SIL Open Font License 1.1，详见[黑体许可](assets/fonts/sans/package/LICENSE)和[宋体许可](assets/fonts/serif/package/LICENSE)。

用这套工具制作自己的视频，无需在成片中署名 XiuyuanAI。使用第三方照片、音频等素材时，请遵守各自的授权条款。
