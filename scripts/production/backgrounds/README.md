# 循环背景

画面中心留给剪辑师。把反差最大的光、纹理和线条安排到边缘，让中央在一整圈运动中都能托住前景。先看只有底图的画面，再分别叠上浅字和深字检查。成品不烧录任何文字。

时间沿圆周走一圈。位置、亮度、折射都取自同一个周期的整数倍谐波，允许每层有独立相位。第一帧只出现一次。细颗粒贴在画面上，物件的随机位置由固定种子决定，避免每帧重抽噪声带来的闪烁。

从 [Paper Shaders](https://shaders.paper.design/) 的材质分类研究光的扩散、压纹与色彩过渡，从 [Vanta.js](https://www.vantajs.com/) 观察网格透视和背景运动幅度。参考 [p5.js 的种子机制](https://p5js.org/reference/p5/randomSeed/) 安排可重现的细节。画面在本目录独立计算，未导入这些项目的实现、预设、截图或素材。

从项目根目录用 Python 3、NumPy、OpenCV 和系统 FFmpeg 运行 `python scripts/production/backgrounds/render.py`。不带参数生成全部新背景，传素材 ID 可单独重绘。用 `--proof DIR` 在指定目录预览一帧。原片是无声 H.264 MP4，8 秒、30 fps，前后相接时使用硬切。

黑底系列用 `LINE_GAIN` 单独调节线条亮度，保留黑场。运行 `python scripts/production/backgrounds/verify.py` 解码全部背景，核对音轨、时长、循环接缝和黑底中央区域的亮度。早期的《绸缎暗涌》仍在 `third/motion/` 制作，时长 5 秒。
