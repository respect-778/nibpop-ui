# Nibpop 素材制作与复验

这里保留第二阶段三批原创素材的绘制、渲染和独立复验代码。站点只从 `public/` 提供成品，素材清单和已验证提示词在 `src/library/`。制作脚本没有接入站点构建，也不会自动发布新内容。

## 本机准备

在仓库根目录用 `pnpm install --frozen-lockfile` 安装项目依赖。画面渲染使用 Chrome 和 Playwright Core，编码使用 PATH 中的 FFmpeg 与 FFprobe。音频合成和媒体检查使用 Python 3、NumPy、Pillow 和 OpenCV。早期独立复验网页另用 Python Playwright 和 Windows 版 Chrome。

在 `scripts/production/web-studio/` 执行 `node fonts.cjs` 获取 Google Fonts 中的五款字体及 OFL 文本。脚本校验字体文件与本次渲染的 SHA-256。上游版本变化时，先复核字体与许可。字体仅供本地渲染，无需放进网站。

## 按批次运行

每条命令都在表格左列所示目录下执行。可先看单帧，再只渲染所需的条目。重复运行会覆盖本地同名渲染输出。

| 相对本目录的位置 | 用途与命令 |
| --- | --- |
| `four-work/` | `node render.cjs lamp 30` 取第 30 帧。导出视频用 `node render.cjs lamp`，也支持 `ball`、`bay`、`train`。列车场景先运行 `node rail-audio.cjs`。四条成片写到 `four-pilots/`，可用 `python verify.py` 检查。 |
| `web-studio/` | 首批前端、动态图形和贴纸。用 `node run.cjs proof punch wind` 检查画面，去掉 `proof` 导出视频。贴纸可用 `node run.cjs pinwheel`。 |
| `second/`、`third/` | 每批的 `cases.json` 列出编号与帧数。在 `third/` 可执行 `node render.cjs proof habitat` 或 `node render.cjs render habitat`，第二批可用 `dial`。 |
| `third/motion/` | `node render.cjs proof` 生成动效播放器并检查循环，`node render.cjs render` 导出视频。 |
| `second/graphics/`、`third/graphics/` | `node draw-graphics.cjs` 导出透明图形。 |
| `audio-set/`、`second/audio/`、`third/audio/` | `python render_audio.py` 按批次合成 WAV。 |
| `third/` | 备齐本批配乐、音效及相关成片后用 `node review.cjs` 导出 30 秒试听片。 |
| [styles/](styles/README.md) | 绘制前端风格的横版三张关键帧和竖屏同题排版，复验换文案、下载及提示词。 |
| [backgrounds/](backgrounds/README.md) | 生成无声循环背景与预览，单独检查黑底网线的可读性和首尾接缝。 |

## 复验与入库

- `replay/`、`web-replay/`、`second/recheck/` 和 `third/*-check/` 保存换输入复验脚本。先运行对应的 build，再运行 verify 或 check。剪辑复验分别执行 `python replay.py` 和 `python reproduce.py`，会自行构造测试输入。
- 在仓库根目录运行 `pnpm exec next dev --hostname 127.0.0.1 --port 3217`。在本目录执行 `node dialogs.cjs 1440 390` 检查弹窗。在 `second/` 或 `third/` 执行 `node qa.cjs` 核对该批下载、播放和复制。测试按当前库的数量和提示词快照断言，执行时会写入测试剪贴板。可在 `third/` 执行 `python decode.py` 解码检查第二阶段全部成品。
- 重新渲染的文件可能因系统、Chrome、字体和编码器版本而变化。确认画面、声音与复验结果后再更新成品、封面、文件摘要和波形，执行 `pnpm check:library`。不要将制作中间文件、旧库归档或复验输出复制到 `public/`。
