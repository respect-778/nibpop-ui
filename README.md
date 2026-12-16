<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/cover-dark.webp">
    <img src="./docs/readme/cover-light.webp" width="100%" alt="Nibpop · 原创影音与动效素材库">
  </picture>
</p>

<p align="center">
  <strong>给剪辑师和动效设计师的原创素材库</strong><br>
  为整条视频选风格，下载成品试剪，或复制提示词复现动效。
</p>

<p align="center">
  <a href="#用自己的素材复现">复现剪法</a> ·
  <a href="#浏览素材库">浏览素材库</a> ·
  <a href="#本地运行">本地运行</a> ·
  <a href="./public/library/NOTICE.md">使用说明</a>
</p>

## 精选原片

<p align="center">
  <a href="./public/library/media/video/dial.mp4?raw=true"><img src="./docs/readme/dial.webp" width="32%" alt="电台调频，旋钮带动指针和频率读数，5 秒 MP4"></a>
  <a href="./public/library/media/video/arrival.mp4?raw=true"><img src="./docs/readme/arrival.webp" width="32%" alt="二号站台，先听见汽笛再看到列车，6 秒有声 MP4"></a>
  <a href="./public/library/media/video/orbitals.mp4?raw=true"><img src="./docs/readme/orbitals.webp" width="32%" alt="粒子回环，点阵沿圆环扭转，4 秒循环 MP4"></a>
</p>

点封面下载 MP4 原片。把[《字幕轻叩》](./public/library/media/sfx/caption-tap.wav?raw=true)对齐标题弹出的第一帧，或给海边空镜配上[《潮汐观测》](./public/library/media/music/tide-station.wav?raw=true)。

## 用自己的素材复现

[《二号站台》](./public/library/media/video/arrival.mp4?raw=true)的 **J 型剪辑**让汽笛声提前了 **0.4 秒**。第 2.6 秒，汽笛响起，镜头还对着站钟。第 3 秒，画面才切到列车。

<a href="./docs/arrival.md"><img src="./docs/readme/j-cut.svg" width="100%" alt="二号站台的剪辑时间线。声音在 2.6 秒切入，画面在 3 秒切换，相差 0.4 秒。点击查看完整提示词。"></a>

把两段带同期声的视频和[完整提示词](./docs/arrival.md)交给能剪视频的 AI Agent。比如从街景切进咖啡馆，让观众在进门前就听见磨豆机。

## 浏览素材库

Nibpop 收录了 **119 件原创成品**，包括 45 条视频与动效、15 条循环背景、28 条剪辑音效、8 首循环配乐和 23 张[透明图形](./public/library/media/graphics/)。另有 **32 种前端风格**和 **92 条手法参考**。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/gallery-dark.webp">
    <img src="./docs/readme/gallery-light.webp" width="100%" alt="Nibpop 素材库首页。三列展示灯光控制动效、手绘三明治、深海水母、音效波形和摄影机贴纸。">
  </picture>
</p>

- 在「前端风格」输入自己的标题，对比 32 种风格，下载带标题的 SVG。复制的提示词只描述视觉规则。还可以搜索「界面设计」看 10 种界面风格，或对照[《沿河漫步》的首批 28 组竖屏案例](./docs/readme/river-walk.webp)。
- 录屏讲解可以试试[平移方格](./public/library/media/video/black-drift.mp4?raw=true)和[柔性波网](./public/library/media/video/black-flex.mp4?raw=true)。把背景放在最下方的视频轨，首尾直接拼接即可循环。
- 按 <kbd>/</kbd> 搜索名称、标签或编号。在「全部格式」里选「有提示词」可找到 32 条风格提示词、38 条成品提示词和 1 条动态排版手法提示词。
- 桌面悬停预览，手机点开查看。打开详情后按 <kbd>←</kbd> <kbd>→</kbd> 切换，按 <kbd>Esc</kbd> 关闭。
- 收藏和主题偏好保存在当前浏览器。

## 本地运行

准备 Node.js 22 或 24 和 pnpm。仓库已包含预览和成品，启动时无需渲染素材或配置 API 密钥。

```sh
git clone https://github.com/respect-778/nibpop-ui.git
cd nibpop-ui
pnpm install --frozen-lockfile
pnpm dev
```

打开[本地素材库](http://localhost:3000)，也可以直接看 [32 种前端风格](http://localhost:3000/?group=前端风格)或 [20 个前端动效案例](http://localhost:3000/?group=前端动效&q=有提示词)。若端口被占用，请使用终端显示的地址。

## 使用范围

Nibpop 成品可免费下载试剪。商用、素材包再分发和源码开放许可尚未发布。部分手法的名称、编号与说明来自 [Motion Prompt](https://github.com/showheyohtaki/motion-prompt/tree/258f5f35016d1e2104aac9201f24df7a521cbe52)，沿用其 [MIT 许可](./public/library/source/motion-prompt/LICENSE)。

[素材使用说明](./public/library/NOTICE.md) · [开发与维护](./docs/maintenance.md) · [素材制作与复验](./scripts/production/README.md)
