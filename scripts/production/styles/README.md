# 前端风格的制作与复验

32 种风格收录了 38 组应用案例，其中 20 组关联前端动效。风格决定字形、层次、配色关系和材质。题材、布局和控件属于案例。例如收音机和机械翻牌都使用拟物设计，换一个物件也能沿用同一套光照和材质规则。

新增前先换成相同的标题比较。若只是题材、业务、色号或版式不同，优先补入已有风格的 `examples`。保留案例原有编号，旧收藏和搜索会自动指向所属风格。第一组案例的色板供风格封面使用。

[对照《沿河漫步》的首批 28 种竖屏排版](../../../docs/readme/river-walk.webp) · [查看风格数据](../../../src/library/styles.json)

## 画面与参考

[风格封面](../../../src/library/style-sample.mjs)用独立构图展示视觉规则。默认封面保存为 `sample.svg`。输入标题后，浏览器在本地生成可下载的 SVG。试写不改动案例、搜索条件或复制内容。

搜索「界面设计」可对照 10 种界面风格。[封面及图形](../../../src/library/interface-art.mjs)和[应用案例](./interfaces.cjs)由 Nibpop 自行绘制。设计时只提取参考画面里的光影、排版、形状和色彩关系，使用自拟文案与构图，避免带入第三方标志、界面截图、代码或提示词。

横屏为 1920 × 1080。片头建立识别度，正文展示信息层级，片尾收束主旨。竖屏为 1080 × 1920，统一用「沿河漫步」这个题目重新构图，便于比较风格。四张画面均由本目录的代码绘制，保留可编辑文字，不嵌入字体文件或外部图片。

| 设计参考 | 观察和应用 |
| --- | --- |
| [StyleKit 风格库](https://www.stylekit.top/zh/styles) · [数据定义](https://github.com/AnxForever/stylekit/blob/main/lib/styles/types.ts) | 借鉴区分视觉风格与布局的方法，将具体题材和布局收为案例。 |
| [Neobrutalism Components](https://www.neobrutalism.dev/) | 看描边和硬阴影如何区分主次。新野兽派用音箱、锯齿贴纸和错位色块组织画面。 |
| [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) | 区分强调主题的运动与指示操作的运动，给弹入、跟随和停顿分配时长。 |
| [D3 Contour](https://d3js.org/d3-contour) · [Observable Plot](https://observablehq.com/plot/marks/dot) | 参考等值线和数据标记的表达方式。地貌由参数曲线构成，统计图使用标明的演示数据。 |
| [Rough.js](https://roughjs.com/) · [Paper.js](https://paperjs.org/examples/) · [p5.js](https://p5js.org/examples/) | 研究笔触偏移、路径组合和重复形状。在手绘、纸雕、欧普艺术等画面中自行设计路径和图层。 |

本批参考限于通用设计方法。未引入以上项目的源码、组件、截图、图标、示例文案或素材文件。若后续需要直接使用第三方文件，应逐项核对来源和许可。

## 复验步骤

从项目根目录执行。先安装依赖和 Chrome。第一条命令会重绘 `public/library/styles/` 中的文件。

```sh
node scripts/production/styles/render.cjs
node scripts/production/styles/verify.cjs
```

逐张检查标题可读性、颜色、图层遮挡和横竖版裁切。脚本会替换文案，检查解码、分辨率、文字边界及提示词是否包含各项设计规则。通过后执行下面两条命令。复验摘要覆盖提示词、风格封面和名下所有案例，改动后需重新核对。

```sh
node scripts/production/styles/verify.cjs --record
pnpm check:library
```

启动 `pnpm exec next dev --hostname 127.0.0.1 --port 3217` 后，在另一终端运行 `node scripts/production/styles/qa.cjs`。它会逐个比对下载内容，检查提示词复制、手动选择、筛选、收藏、关联动效和窄屏布局。页面使用测试剪贴板。

这些检查覆盖静态排版、提示词内容及站点交互。不同视频生成工具对时序、字体和材质的理解可能不同，实际制作时请先检查三个关键帧。

## 风格提示词验收

换一份业务内容，仍能从字形、层次、材质和配色辨认这套风格。SVG 上的文案和摆放只作预览。风格提示词不指定主角、情节、分镜、动作、时间线、交互逻辑或交付格式。要复现一次具体操作时，切到对应的前端动效。
