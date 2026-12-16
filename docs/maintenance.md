# Nibpop 开发与维护

[回到素材库](../README.md) · [素材制作与复验](../scripts/production/README.md) · [素材使用说明](../public/library/NOTICE.md)

## 开发流程

站点使用 Next.js、React 和 TypeScript。默认分支是 `dev`。从最新的 `dev` 新建功能分支，验收后合回 `dev`，整理完成再合入 `main`。本地启动见[运行说明](../README.md#本地运行)。

站点直接读取成品和清单。浏览、收藏、播放、复制和下载都在浏览器中完成。当前版本没有账号、鉴权、计费或 CLI。

```sh
pnpm check:library
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

第一条命令校验公开目录、文件大小、SHA-256 和提示词归属。最后一条命令启动生产构建，需先停止占用同一端口的开发服务。

## 素材与提示词

| 位置 | 维护内容 |
| --- | --- |
| [catalog.json](../src/library/catalog.json) | 早期自制视频和获准展示的手法元数据 |
| [pilots.json](../src/library/pilots.json) · [release.json](../src/library/release.json) | 三件试作及后续作品的文件、摘要、标签和规格 |
| [prompts.json](../src/library/prompts.json) | 用其他素材或文案复验通过的提示词，按作品 ID 收录 |
| [styles.json](../src/library/styles.json) · [style-prompt.mjs](../src/library/style-prompt.mjs) | 风格定义与提示词。每种风格包含一组或多组案例，色板和关联动效跟随案例 |
| [style-sample.mjs](../src/library/style-sample.mjs) · [styles/](../public/library/styles/) · [styles-verified.json](../src/library/styles-verified.json) | 可试写的风格封面、每个案例的四张 SVG 和复验摘要。制作流程与设计参考见[风格说明](../scripts/production/styles/README.md) |
| [items.ts](../src/library/items.ts) | 推荐顺序、搜索索引，以及四个旧编号到新作品的收藏映射 |
| [media](../public/library/media/) · [previews](../public/previews/) | MP4、WAV、透明 PNG 和从成片截取的封面。六幅风景分镜使用 `scene-stills.webp` 预览 |
| [waveforms.json](../src/library/waveforms.json) | 每条 WAV 实测的 96 段波形 |

第二阶段三批分别收录 27、30、42 件，共 99 件。搜索「二期」「第三批」或「首批四条」可复查对应作品。地址栏支持组合筛选，例如 `/?group=前端动效&q=第三批`。

更新成品时，同步更新文件大小、SHA-256、封面或波形，重新验证受影响的提示词。暂停复制时，从清单移除对应键，检查生产构建及文档中已无该文本。修改 `arrival` 时，同步核对[二号站台复现指南](arrival.md)和[时间线](readme/j-cut.svg)。

## 各类提示词的用途

| 分类 | 复制后需要实现的内容 |
| --- | --- |
| 前端风格 | 只给字体、版式、色彩、材质和视觉层级。具体业务、文案和动效留给用户。 |
| 前端动效 | 还原操作与反馈，说明触发条件、联动状态、时序、重播与手动接管。用户数据优先。 |
| 动态图形 | 保留复刻所需的形状、图层和运动参数，标明可替换的文字、颜色及循环条件。 |
| 镜头与变速 | 说明取景、锚点、速度曲线、素材余量和关键时刻。按项目适配画幅与节奏。 |
| 转场与剪辑 | 指定镜头关系、切点、遮罩或声音衔接，检查切点前后。默认时间可调。 |
| 背景 | 直接下载无声循环底片。仅有独立复刻方法并复验过的作品保留提示词，例如绸缎暗涌。 |
| 视频、图形、配乐、音效 | 直接下载使用，保留规格和适用场景。音效给出同步点，不附通用生成文案。 |

手法参考只展示已复验条目的复制入口。复验记录保存在制作目录，复制成功仅证明文本传递无误。

## 验收

- 桌面三列、平板两列、手机单列。检查搜索、筛选、收藏和弹窗切换。切换收藏或打开下拉菜单时，分类和页面应保持原位。
- 桌面悬停预览静音，手机点开查看。播放《二号站台》时开启声音，核对汽笛在 2.6 秒进入、画面在 3 秒切换。
- 核对预览和下载内容。提示词在桌面详情右侧，手机按阅读顺序排列。验证复制成功和剪贴板权限被拒绝时的手动选择。
- 在「前端风格」试写同一标题，确认预览和下载一致，复制的提示词不含试写内容。切换案例后选中「竖屏」左右翻页，对照[同题排版](readme/river-walk.webp)。检查「查看动效」和「查看风格」往返、案例下载与旧收藏归类。
- 更新首页作品或分类数量后，复核 README 的统计、封面链接、浅色和深色截图。文档图片放在 [docs/readme](readme/)，避免进入站点的公开素材目录。

## 制作与发布

早期试作依赖本地归档、Chrome 和 FFmpeg。以下命令会覆盖对应成品，运行前先核对输入和输出位置。

```sh
node scripts/render-pilot.cjs coast
node scripts/render-pilot.cjs echo
node scripts/crystal.cjs
```

旧音效、旧图形、含外部采样的配乐、原始分镜和制作输入归档在本地 `studio/`，不进入 Git 和站点。历史提交可能仍包含已归档的文件。对外发布前须单独审核发布快照、提交历史和素材授权，避免直接公开旧历史。

[品牌目录](../public/brand/)中的 `nibpop-icon.png` 是两种主题共用的橙色标志。浅色背景用 `nibpop-logo-light.png`，深色背景用 `nibpop-logo-dark.png`。
