# 示例：拼贴志主题 · 人物传 23 秒样片

四句旁白讲述猎鹰一号从前三次失败到第四次入轨的过程。原工程用授权照片制作，成片、照片和配音未随仓库提供。

![用拼贴志组件重绘的第四次发射示意图](../../docs/images/flight.jpg)

上图是插画示意。下方工程保留原样片的照片剪贴、翻页和发射记录卡。

| 文件 | 看什么 |
| --- | --- |
| `分镜表.md` | 四句旁白和每镜画面 |
| `工程/batch.json` | 人生时间轴：chapters 第三项写年份；整集阶段都写上 |
| `工程/main.js` | 两页（章节封面 → 翻页 → 发射）怎么用 `cl*` 组件和 `m*` 动效 |

## 重做一遍的步骤

1. `new_series.py` 开新系列，`制作工具/系列配置.json` 的 `theme` 填 `拼贴志`。将 `分镜表.md` 复制为 `第1集/第1集_分镜表.md`，将 `工程/` 的内容复制到 `制作工具/第1集_第1批/`。
2. 照片（都在维基共享资源）存进 `素材/照片/`，登记授权：
   - `File:Elon_Musk_(12271217906).jpg`，CC BY 2.0，Tesla Owners Club Belgium，2014
   - `File:Elon_Musk_(3018710552).jpg`，CC BY 2.0，JD Lasica，2008-11-07
   - `File:Falcon_1_Flight_4_launch.jpg`，CC0，SpaceX，2008-09-28
3. 在 `制作工具/` 下做素材：
```
python3 共用库/tools/collage.py paper
python3 共用库/tools/collage.py sticker ../素材/照片/<2014>.jpg musk2014 --h 980 --crop 0,0,1920,1180
python3 共用库/tools/collage.py sticker ../素材/照片/<2008>.jpg musk2008 --h 560
python3 共用库/tools/collage.py torn ../素材/照片/<发射>.jpg launch_sq --w 760 --crop 700,0,2000,2000 --rot -2.5 --seed 3
python3 共用库/tools/collage.py torn ../素材/照片/<发射>.jpg launch_wide --w 1120 --crop 0,150,3000,1850 --rot 1.8 --seed 4
python3 共用库/tools/collage.py scrap news1 --w 520 --h 640 --rot 4 --seed 3
python3 共用库/tools/collage.py scrap news2 --w 420 --h 300 --cols 3 --nohead --rot -6 --seed 8
```
4. 批次里照常跑 lines → 配音 → build_vo → build_scene → `render.js --stills` → run.py。
