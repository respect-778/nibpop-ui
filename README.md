# Nibpop

影音、动效和图形素材站。第一阶段用 Next.js、React 和 TypeScript 实现本地素材库。桌面采用三列瀑布流，平板双列，手机单列。

## 本地运行

在本目录使用 Node.js 22 或 24 和 pnpm，执行 `pnpm install`，再执行 `pnpm dev`。按终端显示的地址打开页面。生产构建使用 `pnpm build`。

日常开发从 `dev` 开功能分支。功能验收后合入 `dev`，统一整理后再合入 `main`。

## 浏览和取用

按 `/` 聚焦搜索，支持中英文名称、标签和编号。可组合分类、格式和来源筛选。桌面悬停预览，手机点开查看。详情内可按方向键切换，按 Esc 关闭。收藏和主题偏好保存在当前浏览器。

首批内容来自剪辑员样包，共 137 项。查看[本地目录](src/library/catalog.json)和[来源与许可说明](public/library/NOTICE.md)。

- 可下载的 41 项包含 3 段视频、2 首配乐、24 条音效和 12 个图形。视频另附场景 JSON，图形另附 SVG。音频波形从源文件提取。
- 其余 96 项是动效、镜头和转场手法参考。每项有可播放的示意和可复制的提示词。演示使用本站的 Canvas 绘制代码与生成的场景图，表现手法的关键特征。示意与唱片封面仅供预览。

本阶段用于本机预览。文件由 `public/library/` 直接提供，未配置账号、鉴权、计费或 CLI。

## 品牌文件

文件名中的 `light` 和 `dark` 表示使用场景的背景主题。所有 PNG 均为透明底。

| 用途 | 文件 | 尺寸 |
| --- | --- | --- |
| 浅色主题，橙色图标配黑字 | [nibpop-logo-light.png](public/brand/nibpop-logo-light.png) | 2172 × 724 |
| 深色主题，橙色图标配白字 | [nibpop-logo-dark.png](public/brand/nibpop-logo-dark.png) | 2172 × 724 |
| 两种主题共用的橙色小图标 | [nibpop-icon.png](public/brand/nibpop-icon.png) | 512 × 512 |

[首页](src/app/page.tsx) 默认跟随系统主题切换完整 Logo，手动切换后记住选择。浏览器标签页始终使用橙色小图标。

两版完整 Logo 共用[原始透明稿](design/brand/nibpop-original.png)的轮廓。更新时只替换右侧字标的颜色，保留左侧橙色小 n 和圆点的颜色、位置及间距。
