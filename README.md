# online-video-to-opus-video

网上视频 → 文字稿 → 片子 brief → [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) 动画短片。

这条流水线不转换原视频的画面，只把视频里的信息和观点提炼出来，再用 Lemo-Opuscar 的风格重新做一支短片。

```
search      yt-dlp 搜 YouTube
fetch       下载元数据和中文字幕；没有字幕才下载音频（可只取一段）
transcribe  有字幕直接用，没有就用 faster-whisper 转写 → transcript.md（带原视频时间戳）
brief       多个来源的文字稿 + 用户的问题 → prompt.md → claude -p → brief.md
            （来源摘要、事实核查、片子方案、交给 Lemo-Opuscar 的启动指令）
制作        人看过 brief 后，把"启动指令"交给装了 Lemo-Opuscar 的 Claude Code
```

## 安装

需要 Python 3.11+、ffmpeg、Node 20+（yt-dlp 解 YouTube 要用），以及 [uv](https://docs.astral.sh/uv/)。

```sh
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python -r requirements.txt
```

`brief` 一步要用到 Lemo-Opuscar 的风格列表：默认读 `~/lemo-opuscar`（装过 skill 就有），也可以用 `--lib` 指向一份 clone。

## 用法

```sh
P=".venv/bin/python -I pipeline/v2o.py"
$P search "崖山之后无中国" -n 8
$P fetch runs/yashan wWGUnk7zUaI --from 10:26      # 一个 run 可以放多个来源
$P fetch runs/yashan E7p1CdIyOXI
$P transcribe runs/yashan                          # WHISPER_MODEL / --model：默认 small
$P brief runs/yashan --question "…"                # 在普通终端里运行；--print-prompt 只生成 prompt.md
```

`runs/` 里放的是下载来的数据，代码只在 `pipeline/`。读这些文件的 Python 都用 `-I` 运行。

## 制作（Lemo-Opuscar）

`films/<编号>-<name>/` 是成片工程，编号就是集数（AI-0N 是 `0N`，水墨片是 `00`），英文版 `-en` 紧挨着原片；每支都依据 `runs/` 里对应的 brief。从 AI-05 起，新片都按手机屏幕做成 1080×1920 竖屏：

| 工程 | 片名 | brief | 风格 |
|---|---|---|---|
| `films/00-guqi-yashan/` | 骨气没有沉在崖山 | `runs/yashan/` | 中国水墨 |
| `films/01-lingyike-xin/` | 另一颗芯（AI-01） | `runs/not-only-gpu/` | 蓝图 / 工程制图 |
| `films/02-bukai-bingxiang/` | 不开冰箱的厨房（AI-02） | `runs/not-only-gpu-2/` | 蓝图 / 工程制图 |
| `films/03-buqie-jingyuan/` | 不切的晶圆（AI-03） | `runs/not-only-gpu-3/` | 蓝图 / 工程制图 |
| `films/04-buban-canshu/` | 不搬的参数（AI-04） | `runs/not-only-gpu-4/` | 蓝图 / 工程制图 |
| `films/05-busuan-guang/` | 不算的光（AI-05，竖屏 1080×1920） | `runs/not-only-gpu-5/` | 蓝图 / 工程制图 |
| `films/06-butisu-neicun/` | 不提速的内存（AI-06，竖屏 1080×1920） | `runs/hbm/` | 蓝图 / 工程制图 |
| `films/07-bubing-de-shui/` | 不冰的水（AI-07，竖屏 1080×1920） | `runs/cooling/` | 蓝图 / 工程制图 |
| `films/08-budou-de-dian/` | 不抖的电（AI-08，竖屏 1080×1920） | `runs/power/` | 蓝图 / 工程制图 |
| `films/09-buyong-jingtou/` | 不用镜头的相机（AI-09，竖屏 1080×1920） | `runs/euv/` | 蓝图 / 工程制图 |
| `films/10-buzhi-yike-xin/` | 不止一颗芯（AI-10，竖屏 1080×1920） | `runs/journey/` | 蓝图 / 工程制图 |
| `films/11-zai-shuo-yibian/` | 请再说一遍（AI-11，竖屏 1080×1920） | `runs/scambait/` | 三维微缩布景（电话机当演员，Three.js） |
| `films/12-yinle-yizhang-qian/` | 印了一张钱（AI-12，竖屏 1080×1920，5 分 28 秒） | `runs/pindan/` | 2.5D 像素 |
| `films/13-jiqi-li-cang-ren/` | 机器里藏着一个人（AI-13，竖屏 1080×1920，5 分钟） | `runs/turk/` | 2.5D 像素 |
| `films/14-ditu-shang-meiyou-de-zhen/` | 地图上没有的镇（AI-14，竖屏 1080×1920，2 分 59 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/15-laoshu-weiba/` | 老鼠尾巴（AI-15，竖屏 1080×1920，2 分 54 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/16-hui-suanshu-de-ma/` | 会算数的马（AI-16，竖屏 1080×1920，2 分 44 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/17-mai-shijian-de-ren/` | 卖时间的人（AI-17，竖屏 1080×1920，2 分 37 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/18-xiaoshi-de-gongzuo/` | 消失的工作（AI-18，竖屏 1080×1920，2 分 35 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/19-jiushijiu-bu-shouji/` | 九十九部手机（AI-19，竖屏 1080×1920，1 分 8 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/20-jiqiren-daying-de/` | 机器人答应的（AI-20，竖屏 1080×1920，1 分 17 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/21-kanbing-de-gezi/` | 看病的鸽子（AI-21，竖屏 1080×1920，1 分 7 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/22-kanbujian-de-huangdian/` | 看不见的黄点（AI-22，竖屏 1080×1920，1 分 7 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |
| `films/23-anle-meiyong-de-anniu/` | 按了没用的按钮（AI-23，竖屏 1080×1920，1 分 12 秒） | 直接查资料，见该集 `FACTS.md` | 2.5D 像素 |

英文竖屏版（1080×1920，给 Instagram Reels / TikTok）：每支中文片都有一个 `-en` 工程，故事、节拍、配乐和中文版一样，台词改写成英文（edge-tts `en-US-AndrewNeural`），版面重排成竖的图纸 / 竖构图，字幕放在手机安全区里：

| 工程 | 片名 | 原片 |
|---|---|---|
| `films/00-guqi-yashan-en/` | The Backbone Did Not Sink at Yashan | 骨气没有沉在崖山 |
| `films/01-lingyike-xin-en/` | The Other Chip（AI-01） | 另一颗芯 |
| `films/02-bukai-bingxiang-en/` | The Fridge Stays Shut（AI-02） | 不开冰箱的厨房 |
| `films/03-buqie-jingyuan-en/` | The Uncut Wafer（AI-03） | 不切的晶圆 |
| `films/04-buban-canshu-en/` | Weights That Stay Put（AI-04） | 不搬的参数 |
| `films/05-busuan-guang-en/` | Light That Doesn't Compute（AI-05） | 不算的光 |
| `films/06-butisu-neicun-en/` | Wider, Not Faster（AI-06） | 不提速的内存 |
| `films/07-bubing-de-shui-en/` | Hot Water, Cool Chips（AI-07） | 不冰的水 |
| `films/08-budou-de-dian-en/` | Don't Shake the Grid（AI-08） | 不抖的电 |
| `films/09-buyong-jingtou-en/` | A Camera, No Lens（AI-09） | 不用镜头的相机 |
| `films/10-buzhi-yike-xin-en/` | Not Just One Chip（AI-10） | 不止一颗芯 |
| `films/11-zai-shuo-yibian-en/` | Say That Again?（AI-11） | 请再说一遍 |

重建（以第一支为例）：

```sh
sh films/00-guqi-yashan/build.sh      # 配音 → Whisper 校验 → 配乐 → 混音 → 逐帧渲染 → 合成 → 字幕 → 海报
```

风格库在 `~/lemo-opuscar`（`LIB` 可改；前三支的 `build.sh` 默认 `/root/lemo-opuscar`，第三集起默认 `$HOME/lemo-opuscar`）。这台机器上遇到的两个问题，已在工程里处理：

- 没有 GPU 的 Linux 上，默认的 WebGL 后端会让宣纸合成器的上下文丢失；用 `LEMO_ANGLE=swiftshader` 软件渲染，每帧 2–10 秒。
- Chrome 不会重新上传"清空后什么都没画"的画布，上一帧的朱印会残留在纹理里；`comp.js` 清空图层后留一个看不见的像素。

## 已知限制

- B 站搜索会被风控拦下（HTTP 412）；YouTube 请求太密会返回 429，隔一会儿再试。
- YouTube 不给中文视频生成自动字幕，没有上传者字幕的视频都要走 Whisper。small 模型在 4 核 CPU 上是 1.8–2.4 倍速（13 分钟的音频转了 330 秒，18 分钟的转了 618 秒），错字不少（"士大夫"会转成"四代夫"），人名和书名尤其多，brief 这一步会按上下文改正并标出没把握的地方。
- `brief` 在 Claude Code 会话里不会再启动一个嵌套的 `claude`，只写出 `prompt.md`。
- 版权：只用来源里的观点和公开史实，不用原视频的画面和声音；平台条款和来源的授权需要自己把关。

## 仓库组成

这个仓库由三个项目合并而成：

| 目录 | 内容 |
|---|---|
| 根目录（`pipeline/`、`films/`） | 流水线和成片工程 |
| `lemo-opuscar/` | [上游公开仓库](https://github.com/lemomo-ai/lemo-opuscar) 的快照（f171360），许可见其中的 LICENSE |
| `v2o-setup/` | 早期的准备脚本和参考资料 |
| `tools/episode/` | 做新一集用的辅助脚本（建工程、渲染、收尾、备份），用法见其中的 README |

- 用仓库里的风格库：运行 `brief` 时加 `--lib lemo-opuscar`。
- 更新上游：`git subtree pull --prefix=lemo-opuscar https://github.com/lemomo-ai/lemo-opuscar.git main --squash`。
- 模型和音色不在 git 里，在 `lemo-opuscar/` 下运行 `sh tools/fetch.sh` 重新下载。
- 前五集和水墨片的剧照、配音和配乐在本仓库的 Release `local-media-20261221`，在仓库根目录解压 `films-media.tar` 即可还原。第六集的配音、配乐和混音在同一个 Release 的 `films-media-06.tar`，两个成片（`06-butisu-neicun.mp4`、`06-butisu-neicun-en.mp4`）也在那里，去掉文件名开头的集号，放回各自的 `films/06-…/` 目录即可。第七集起同样处理：`films-media-<集号>.tar` 加两个成片，都在这个 Release。第十一集起成片放回工程的 `out/` 目录。
