# Nibpop

影音、动效和图形素材站。第一阶段用 Next.js、React 和 TypeScript 实现本地素材库。桌面采用三列瀑布流，平板双列，手机单列。

## 本地运行

在本目录使用 Node.js 22 或 24 和 pnpm，执行 `pnpm install`，再执行 `pnpm dev`。按终端显示的地址打开页面。生产构建使用 `pnpm build`。

独立仓库 [respect-778/nibpop-ui](https://github.com/respect-778/nibpop-ui) 默认打开 `dev`。日常开发从 `dev` 开功能分支。功能验收后合入 `dev`，统一整理后再合入 `main`。

## 浏览和取用

按 `/` 聚焦搜索，支持中英文名称、标签和编号。可组合分类、格式和来源筛选。桌面悬停预览，手机点开查看。详情内可按方向键切换，按 Esc 关闭。收藏和主题偏好保存在当前浏览器。

## 第二阶段素材库

本地库包含 105 件可下载成品和 92 条手法参考。39 件作品提供通过复验的提示词。第二阶段三批分别上架 27、30、42 件。第三批包含 8 条前端动效、5 首配乐、9 条音效、7 张透明图形、7 条动态图形，以及视频、镜头和转场各 2 条。四个旧编号会映射到对应新作，收藏自动继承。清单与下载边界按 [使用说明](public/library/NOTICE.md) 执行。

- `src/library/catalog.json` 只保留第一批自制视频及获准展示的手法元数据。`src/library/pilots.json` 收录三件原始试作，`src/library/release.json` 收录本轮作品。每件成品记录字节数和 SHA-256。
- `src/library/prompts.json` 仅保存通过换素材或换文案复验的提示词。暂停某条复制功能时移除相应键，核对打包结果中已无文本。完整提示词显示在桌面详情的右侧，手机按阅读顺序排列。
- 搜索「二期」查看三批共 99 件作品，「第三批」查看本轮 42 件，「首批四条」查看最初四件剪辑样片。选择「前端动效」或搜索 `Vibe Motion` 查看 20 条界面动效。支持用 `?group=前端动效&q=第三批` 组合筛选。
- 成品在 `public/library/media/`。视频封面取自成片。镜头与剪辑手法沿用第一版的六幅风景分镜，站内渲染使用 `public/previews/scene-stills.webp` 压缩预览，原始 PNG 留在本地。声音波形从 WAV 实测，每条 96 段。J 型剪辑在详情中带声播放，卡片悬停静音。
- 旧音效、旧图形、含外部采样的配乐和历次制作输入已移到本机 `studio/`，该目录不进 Git 和网站。已归档文件在历史提交中仍可能存在，对外开源前须另审发布快照。不要直接公开旧仓库历史。

## 校验与制作

执行 `pnpm check:library` 校验清单、成品摘要、提示词和公开文件范围，再执行 `pnpm exec tsc --noEmit` 和 `pnpm build`。检查实测播放、复制、拒绝剪贴板时的手动选择，以及下载和预览是否匹配。

第二阶段的绘制、音频合成、渲染和复验脚本在 [scripts/production](scripts/production/README.md)。这些工具只供本地制作使用。站点运行时直接读取已收录的成品，无需安装制作工具或重新渲染。

内部归档齐全的机器可用 `node scripts/render-pilot.cjs coast`、`node scripts/render-pilot.cjs echo` 或 `node scripts/crystal.cjs` 重制第一轮试作。渲染需要 Chrome 和 FFmpeg，输出会覆盖对应成品。修改后需同步更新文件摘要、预览和音频波形，受影响提示词须重验。

本阶段用于本机预览，未配置账号、鉴权、计费或 CLI。

## 品牌文件

小图标共用 `public/brand/nibpop-icon.png`。浅色和深色背景分别用 `nibpop-logo-light.png` 与 `nibpop-logo-dark.png`，橙色标志保持不变。
