# 前端风格的制作与复验

每套风格只定义视觉特征和参考配色。用户可以把提示词附在自己的网页、视频或界面需求后面。20 套风格可以回看对应的前端动效，另 8 套独立风格包括等高线地景、包豪斯几何、工程蓝图、孟菲斯、合成器浪潮、层叠纸雕、欧普艺术和水墨留白。

[对照《沿河漫步》的 28 种竖屏排版](../../../docs/readme/river-walk.webp) · [查看风格数据](../../../src/library/styles.json)

## 画面与参考

横屏为 1920 × 1080。片头建立识别度，正文展示信息层级，片尾收束主旨。竖屏为 1080 × 1920，统一用「沿河漫步」这个题目重新构图，便于比较风格。四张画面均由本目录的代码绘制，保留可编辑文字，不嵌入字体文件或外部图片。

| 设计参考 | 观察和应用 |
| --- | --- |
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

逐张检查标题可读性、颜色、图层遮挡和横竖版裁切。脚本会替换文案，检查解码、分辨率、文字边界及提示词是否包含各项设计规则。通过后执行下面两条命令。复验摘要覆盖提示词和四张图，改动后需重新核对。

```sh
node scripts/production/styles/verify.cjs --record
pnpm check:library
```

启动 `pnpm exec next dev --hostname 127.0.0.1 --port 3217` 后，在另一终端运行 `node scripts/production/styles/qa.cjs`。它会逐个比对下载内容，检查提示词复制、手动选择、筛选、收藏、关联动效和窄屏布局。页面使用测试剪贴板。

这些检查覆盖静态排版、提示词内容及站点交互。不同视频生成工具对时序、字体和材质的理解可能不同，实际制作时请先检查三个关键帧。

## 风格提示词验收

换一份业务内容，仍能从字形、层次、材质和配色辨认这套风格。SVG 上的文案和摆放只作预览。风格提示词不指定主角、情节、分镜、动作、时间线、交互逻辑或交付格式。要复现一次具体操作时，切到对应的前端动效。
