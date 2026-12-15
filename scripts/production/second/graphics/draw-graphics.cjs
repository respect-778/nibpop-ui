// Original artwork. Run with Node from any working directory in this checkout.
const { chromium } = require('playwright-core')
const fs = require('node:fs/promises')
const path = require('node:path')

const output = __dirname
const ink = '#282230'
const cream = '#fff4da'
const artwork = []
const add = (id, name, usage, tags, drawing) => artwork.push({ id, name, usage, tags, drawing })
const P = (d, fill = 'none', stroke = 'none', width = 0, attrs = '') =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width +
  '" stroke-linecap="round" stroke-linejoin="round" ' + attrs + '/>'
const E = (cx, cy, rx, ry, fill, attrs = '') =>
  '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + attrs + '/>'
const gradient = (id, x2, y2, stops) =>
  '<linearGradient id="' + id + '" x1="0%" y1="0%" x2="' + x2 + '%" y2="' + y2 + '%">' +
  stops.map(([at, color, opacity = 1]) => '<stop offset="' + at + '%" stop-color="' + color + '" stop-opacity="' + opacity + '"/>').join('') + '</linearGradient>'
const g = id => 'url(#' + id + ')'
const sparkle = (x, y, r, fill) =>
  P('M' + x + ' ' + (y-r) + 'q1 ' + (r-1) + ' ' + r + ' ' + r +
    'q' + (1-r) + ' 1 ' + (-r) + ' ' + r + 'q-1 ' + (1-r) + ' ' + (-r) + ' ' + (-r) +
    'q' + (r-1) + ' -1 ' + r + ' ' + (-r) + 'Z', fill)
const sticker = (shape, paint) => [
  P(shape, 'none', '#17101e', 20, 'opacity=".19" transform="translate(2 6)"'),
  P(shape, cream, '#fff8e7', 18),
  P(shape, paint, ink, 6),
].join('')

let d = 'M166 52C146 41 120 41 100 46C72 52 47 69 37 95C29 116 32 144 49 165C65 185 89 194 117 195C145 196 174 187 193 167C207 151 214 128 207 106C201 83 185 65 163 57'
add('vermillion-loop', '朱红手绘圈', '覆盖在画面上，圈出教程里的按钮、账单金额或一组字幕。', ['教程','手绘','圈选'], [
  P(d, 'none', '#fff1d6', 15, 'opacity=".89"'),
  P(d, 'none', '#d9312e', 9),
  P('M45 89C57 67 85 53 110 51M53 165C72 184 91 189 116 190M179 74C191 84 198 96 201 112', 'none', '#f87056', 2.6, 'opacity=".82"'),
  P('M56 178C74 196 104 202 133 199C156 197 175 190 189 179', 'none', '#fff2da', 5, 'opacity=".78"'),
  P('M56 178C74 196 104 202 133 199C156 197 175 190 189 179', 'none', '#d9312e', 2.1, 'opacity=".92"'),
  P('M82 47Q91 43 99 42M192 177l6 -6m3 -4 2 -3', 'none', '#fa5946', 2),
].join(''))

add('marker-swipe', '半透明黄荧光笔', '叠在黑色字、纸面段落或表格单元格上，突出一行关键信息。', ['教程','荧光笔','半透明','重点'], [
  '<g opacity=".56">',
  P('M16 102 30 99 29 95 52 96 68 93 84 94 104 91 123 92 143 90 164 91 185 87 207 88 218 84 217 90 224 91 221 102 225 106 221 117 223 122 211 126 213 130 199 130 195 133 179 133 163 136 146 135 128 140 112 138 94 142 77 141 58 144 44 142 31 145 21 143 17 137 20 132 15 128 18 121 15 115Z', '#ffe948'),
  P('M19 112C67 105 113 105 165 99C184 97 200 94 218 95M24 132C78 132 132 124 182 121C198 120 211 116 220 116', 'none', '#fffb88', 2.4, 'opacity=".7"'),
  P('M21 139C51 140 89 133 118 133M143 133 204 125M22 104C59 99 91 100 111 97M171 95l36 -4m-169 46 22 -3', 'none', '#efbb13', 1.45, 'opacity=".65"'),
  P('M28 117C52 115 81 116 107 112M119 113q35 -3 59 -5M183 109l26 -3', 'none', '#fff470', 3.3),
  '</g>',
].join(''))

d = 'M209 125Q201 158 158 172L158 195Q136 190 124 177C78 180 43 163 31 139C19 113 29 76 52 59C75 42 111 36 144 41C176 45 200 60 211 80C219 95 216 114 209 125Z'
add('comic-caption', '空白漫画气泡', '在气泡内排入一两行对白、旁白或解释文字，配合人物反应镜头使用。', ['教程','气泡','对白','留白'], [
  sticker(d, '#fff5df'),
  P('M36 108C41 76 76 51 111 50M148 49q25 4 44 23', 'none', '#fff', 3.6),
  P('M34 135C54 160 90 168 124 168Q139 182 151 185L150 166Q178 159 195 142', 'none', '#edc4a3', 3.6),
  P('M42 145l5 -3m0 8 5 -4m0 9 5 -4m1 8 6 -4m2 8 6 -4', 'none', '#9e594c', 1.45, 'opacity=".65"'),
].join(''))

d = 'M84 80 191 143Q197 148 190 152L153 156 177 189Q181 196 175 201L160 211Q154 215 150 209L127 175 108 206Q104 212 100 206L76 87Q74 77 84 80Z'
add('cursor-click', '点击指针', '把箭头尖端放在点击位置，配合缩放或点击音效强调操作。', ['教程','指针','点击'], [
  sticker(d, '#80f0c6'),
  P('M87 92 108 194 129 164 157 203 168 195 144 152 181 147Z', '#22a987'),
  P('M90 93l14 67m4 17 2 8m-19 -92 63 36', 'none', '#e6fff1', 3.6),
  P('M61 74 41 64M72 59 66 36M89 60 100 39M57 89l-18 7', 'none', '#fff3d5', 14),
  P('M61 74 41 64M72 59 66 36M89 60 100 39M57 89l-18 7', 'none', ink, 6),
  P('M58 72 44 65M72 56 67 39M91 56 98 43M54 90l-13 5', 'none', '#ef704a', 2.2),
].join(''))

d = 'M32 101 64 97 149 49C155 45 161 49 165 56L204 151C207 161 202 168 194 167L113 157 100 167 111 190Q110 200 98 201L82 202Q77 202 73 195L58 162 52 161Q41 162 36 153L22 117Q17 106 32 101Z'
add('signal-horn', '复古扩音喇叭', '放在口播中的通知、活动上线或重点提醒旁，可与弹出动效搭配。', ['贴纸','复古','通知','口播'], [
  sticker(d, '#fbad54'),
  P('M53 102 64 97 149 49C155 45 161 49 165 56L204 151C207 161 202 168 194 167L81 153Z', '#f47765', ink, 4),
  P('M149 51Q147 69 163 111Q180 153 197 163Q207 165 204 153L165 56Q159 44 149 51Z', '#ffe8a4', ink, 4),
  P('M158 61Q158 79 173 114Q185 140 196 150L161 61Z', '#323042'),
  P('M45 103 61 99 80 152 58 160 51 160Q41 160 37 151L25 118Q23 108 34 105Z', '#f3cb6b', ink, 4),
  P('M57 161l21 -8 22 42-15 3q-6 1 -8 -5Z', '#3e9396', ink, 4),
  P('M76 103l63 -36m-56 42 21 -11m18 -11 15 -8', 'none', '#ffd4a4', 3.1),
  P('M31 118l8 22m7 4 3 7m83 -18 11 5m-25 -10 7 3', 'none', '#7d453f', 2.2),
  P('M185 64l13 -14m-6 29 21 -5m-16 21 22 4', 'none', '#fff4da', 11),
  P('M185 64l13 -14m-6 29 21 -5m-16 21 22 4', 'none', ink, 4.4),
].join(''))

d = 'M66 65 56 52 67 42 76 57Q93 46 112 46L112 37H104V24H136V37H128V46Q149 48 164 58L175 42 186 50 177 68Q200 90 200 128Q198 173 167 190L179 208Q178 214 169 213L153 199Q138 207 120 207Q100 207 84 201L69 214Q60 215 58 209L72 191Q40 170 40 128Q39 90 66 65Z'
add('timebell', '复古闹钟', '配在倒计时、截止提醒、限时挑战或前后用时对比的镜头。', ['贴纸','复古','倒计时','时间'], [
  sticker(d, '#ef7e69'),
  E(120,129,66,65,'#85c5b7','stroke="'+ink+'" stroke-width="4.2"'),
  E(120,127,55,54,'#fff3cb','stroke="'+ink+'" stroke-width="3.4"'),
  P('M112 37h16m-18 -9h20M73 192l10 7m70 0 13 -9', 'none', ink, 3),
  P('M78 90q13 -14 30 -17M159 165q-9 9 -20 13M61 116q1 -15 9 -29', 'none', '#fff2d3', 3.5),
  P('M120 82v9m0 71v10m-44 -45h9m70 0h9m-75 -31 5 5m51 52 6 6m-61 0 5 -6m52 -51 5 -6', 'none', ink, 3.2),
  P('M119 101v27l22 12', 'none', ink, 5),
  E(120,128,5.3,5.3,'#e45b50','stroke="'+ink+'" stroke-width="1.8"'),
  P('M112 128h-10M63 45Q46 45 36 59Q31 66 36 74L72 51Q69 45 63 45Z', '#f5c756', ink, 3.4),
  P('M179 44Q196 43 207 59Q212 67 205 73L169 52Q172 44 179 44Z', '#f5c756', ink, 3.4),
  P('M40 62 51 54m151 9 -13 -10', 'none', '#fff4d8', 2.5),
].join(''))

d = 'M74 123Q40 126 30 157L59 153 73 164Q48 172 41 203Q69 197 83 181Q88 186 95 182L107 173 107 205Q135 190 140 155Q188 131 206 44Q136 41 98 84Q83 99 74 123Z'
add('launch-rocket', '复古小火箭', '标记发布、目标达成或进度跃升，适合沿画面对角线做短位移。', ['贴纸','复古','发布','火箭'], [
  sticker(d, '#f3955c'),
  P('M74 123Q40 126 30 157L60 153 77 166 102 168 107 205Q135 190 140 155L127 139Z', '#537eac', ink, 4.3),
  P('M81 163Q56 171 42 202Q67 199 83 181Q92 183 100 171Z', '#f47b56', ink, 4),
  P('M80 169Q67 175 58 189Q73 183 80 176L84 180 89 171Z', '#ffcf6e'),
  P('M74 123Q83 99 98 84Q136 41 206 44Q188 131 140 155Q118 170 99 177L63 151Z', '#fff0c2', ink, 4.4),
  P('M160 52Q179 44 206 44Q201 73 190 92Q171 86 160 52Z', '#ed7365', ink, 4.1),
  E(143,104,20,20,ink),
  E(143,104,15,15,'#83c9c4'),
  P('M134 104l10 -9m-6 16 12 -11', 'none', '#d8f5ed', 2.4),
  P('M75 134l30 26m-24 -38C91 101 106 88 119 81M151 62l-16 9m44 -15 12 -2', 'none', '#ac7359', 2.6),
  P('M104 139l13 -10m-7 17 12 -9m-6 16 12 -9', 'none', '#ee8a62', 2.4),
  P('M48 109l-9 -8m18 1 0 -13m-17 29 -14 0', 'none', '#fff3d6', 9),
  P('M48 109l-9 -8m18 1 0 -13m-17 29 -14 0', 'none', ink, 3.4),
].join(''))

d = 'M38 80 187 44Q196 42 199 49L204 68Q206 76 198 77L92 103H199Q207 103 207 110V189Q207 198 198 198H41Q32 198 32 189V91Q32 83 38 80Z'
add('take-board', '复古场记板', '叠在幕后花絮、镜头拆解或章节片头，可搭配打板音效。', ['贴纸','复古','花絮','场记'], [
  sticker(d, '#4c8191'),
  P('M38 80 187 44Q196 42 199 49L204 68Q206 76 198 77L51 112 36 91Q31 84 38 80Z', '#e57e65', ink, 4),
  P('M53 77l15 -4 19 27 -15 4ZM88 68l15 -4 19 27 -15 4ZM123 60l15 -4 19 27 -15 4ZM158 51l15 -4 19 27 -15 4Z', '#ffebac'),
  P('M33 108Q33 104 39 104H201Q207 104 207 110V132H33Z', ink, ink, 2),
  P('M54 108h16l-19 20H36Zm35 0h16l-19 20H70Zm35 0h16l-19 20h-16Zm35 0h16l-19 20h-16Zm35 0h11v6l-14 14h-16Z', '#f9d57d'),
  P('M36 93l19 -6 14 29-30 8Z', '#363340', ink, 4),
  E(47, 99, 2.3,2.3,'#f4ce80'),
  E(51,115,2.3,2.3,'#f4ce80'),
  P('M48 141h143v43H48Z', '#31565f', ink, 2.6),
  P('M57 154h30m-30 14h62m20 0h40m-39 11v-11', 'none', '#f5e2ac', 2.2, 'opacity=".83"'),
  P('M48 188h109m8 0h20m-144 -38v29', 'none', '#8cc1bf', 2.5),
].join(''))

const defs = [
  gradient('heart', 70, 97, [[0,'#ffe0bd'],[24,'#ff997f'],[57,'#f45f62'],[100,'#b43359']]),
  gradient('heart-rim', 95, 100, [[0,'#fbb49b'],[55,'#a8274b'],[100,'#7f2a57']]),
  gradient('bubble', 76, 92, [[0,'#f5e7ff'],[24,'#cbc1ff'],[58,'#9389e5'],[100,'#655bb0']]),
  gradient('bubble-rim', 90, 100, [[0,'#d8b8ef'],[56,'#6558a9'],[100,'#3e367f']]),
  gradient('coin', 76, 100, [[0,'#fff3ad'],[29,'#ffc560'],[57,'#f9aa3f'],[100,'#e56b34']]),
  gradient('coin-rim', 89, 100, [[0,'#d39345'],[50,'#b05d31'],[100,'#8a4233']]),
  gradient('coin-face', 82, 100, [[0,'#ffe58b'],[55,'#f8b545'],[100,'#ffd47d']]),
  gradient('bolt', 75, 100, [[0,'#edfff9'],[24,'#a2f5d5'],[62,'#55d7b6'],[100,'#158581']]),
  gradient('bolt-rim', 90, 100, [[0,'#79dad2'],[57,'#2e9a93'],[100,'#19536d']]),
  gradient('sheen', 50, 100, [[0,'#fff',.86],[70,'#fff',.22],[100,'#fff',0]]),
  '<filter id="glow" x="-.15" y="-.2" width="1.3" height="1.4" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.4"/></filter>',
].join('')
const badge = (shape, face, rim, depth = 8) => [
  P(shape, '#493448', 'none', 0, 'transform="translate(1 ' + (depth+5) + ')" opacity=".20" filter="url(#glow)"'),
  P(shape, g(rim), g(rim), 2.5, 'transform="translate(0 '+depth+')"'),
  P(shape, g(face), g(rim), 1.65),
].join('')

d = 'M119 192C90 180 41 141 30 111C18 78 36 50 61 43C84 36 107 46 120 65C136 46 156 39 178 45C205 52 221 80 210 111C198 145 159 180 124 192Q121 193 119 192Z'
add('coral-love', '珊瑚立体爱心', '点缀感谢、收藏和观众留言，可作为短促的弹出或放大贴图。', ['立体','爱心','感谢','社交'], [
  badge(d, 'heart','heart-rim', 8),
  P('M41 93C38 76 48 60 64 55C79 50 99 54 107 69C95 64 85 62 73 66C56 70 47 80 41 93Z', g('sheen')),
  P('M137 62Q154 48 171 52Q188 54 194 67Q172 57 151 62Z', g('sheen')),
  P('M53 137C69 157 98 178 119 185C145 175 173 155 191 135', 'none', '#ffac9f', 1.65, 'opacity=".46"'),
  P('M44 104C42 99 43 92 45 87M52 77q6 -8 16 -12', 'none', '#fff1d6', 3.2, 'opacity=".77"'),
  P('M178 55q9 2 15 8', 'none', '#ffe5ca', 2.2, 'opacity=".73"'),
].join(''))

d = 'M75 55H165Q204 55 211 91L213 118Q211 150 183 163Q177 165 167 166L75 166Q63 166 55 171L35 182Q27 186 29 178L35 148Q27 139 27 123V96Q27 65 56 57Q64 55 75 55Z'
add('lavender-message', '立体三点消息', '用于评论区提示、消息通知和聊天转场，可标记对方正在输入。', ['立体','消息','聊天','评论'], [
  badge(d, 'bubble','bubble-rim', 9),
  P('M34 96Q34 70 64 64H162Q186 64 197 80Q182 72 166 72H75Q44 72 34 96Z', g('sheen')),
  P('M42 148l-6 24 22 -12q7 -4 17 -4h91q26 -1 39 -25', 'none', '#d5ccff', 2, 'opacity=".65"'),
  ...[80,120,160].map(x =>
    E(x,113,12.8,12.8,'#7563b0') +
    E(x,111,11.6,11.6,'#f5efff') +
    P('M'+(x-6)+' 109q1 -4 6 -5', 'none', '#fff', 2)),
  P('M53 72q11 -5 22 -5m8 0h21', 'none', '#fff', 2.8, 'opacity=".81"'),
].join(''))

d = 'M118 34C169 28 206 63 212 113C218 163 180 202 132 205C80 209 42 174 37 124C32 72 66 38 118 34Z'
add('gold-token', '立体金币', '配合价格、积分或收益数字出现，也可用于游戏奖励和结算快剪。', ['立体','金币','积分','奖励'], [
  P(d, '#733c29', 'none', 0, 'transform="translate(2 7)" opacity=".20" filter="url(#glow)"'),
  P(d, g('coin-rim'), '#bc6b38', 2, 'transform="translate(9 3)"'),
  P('M199 90l11 5m-8 5 12 5m-10 5 13 5m-12 7 12 4m-13 7 13 3m-16 8 13 3m-17 8 12 3m-18 8 11 3m-17 6 10 3m-18 6 9 3', 'none', '#e99e51', 2.1, 'opacity=".8"'),
  P(d, g('coin'), '#eb9c55', 1.9),
  P('M117 49C161 45 192 73 196 115C200 156 169 190 127 192C84 194 54 165 51 124C47 81 75 51 117 49Z', g('coin-face'), '#ce7436', 2.5),
  P('M55 127C60 163 90 189 128 188C154 187 177 174 189 151M47 86Q64 53 98 44', 'none', '#fff0b7', 2.7, 'opacity=".85"'),
  P('M57 107C60 84 79 66 107 61Q129 57 144 66Q88 69 57 107Z', g('sheen')),
  P('M120 84Q125 83 127 92L134 108 153 111Q163 112 157 120L142 134 144 153Q145 162 137 157L120 148 103 158Q95 162 96 153L99 133 84 120Q78 113 87 111L107 108 114 91Q116 84 120 84Z', '#f4a347', '#c47231', 2.5, 'transform="translate(0 3)"'),
  P('M120 84Q125 83 127 92L134 108 153 111Q163 112 157 120L142 134 144 153Q145 162 137 157L120 148 103 158Q95 162 96 153L99 133 84 120Q78 113 87 111L107 108 114 91Q116 84 120 84Z', '#ffd677', '#efad57', 1.5),
  P('M88 114l22 -3 10 -22m-18 64 18 -9 18 10', 'none', '#fff4bb', 2.1),
  sparkle(161,87,8,'#fff1b6'),
  sparkle(79,146,5,'#fff1b6'),
].join(''))

d = 'M117 37Q120 32 127 33L175 41Q185 43 180 53L146 105 180 109Q192 111 185 120L96 204Q86 211 88 198L104 142 65 139Q55 138 61 126Z'
add('mint-bolt', '薄荷立体闪电', '给快速切换、性能提升或突然发生的动作加上短促强调。', ['立体','闪电','速度','强调'], [
  badge(d, 'bolt','bolt-rim',8),
  P('M69 128L121 43Q124 40 130 42L169 48 150 52 126 50Z', g('sheen')),
  P('M106 137l11 2-17 52 79 -75', 'none', '#d8fff0', 2.4, 'opacity=".54"'),
  P('M130 101L162 51 175 47 141 104Z', '#2eb5a0', 'none', 0, 'opacity=".68"'),
  P('M76 119l19 -30m5 -8 4 -7', 'none', '#eafff7', 3.1, 'opacity=".86"'),
  P('M56 171l-9 7m-4 -18 -10 3m158 -79 13 -11m-7 26 11 -2', 'none', '#8aedd3', 5.2),
  sparkle(47, 62, 10, '#c5fcdf'),
].join(''))

function svg(drawing) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" viewBox="0 0 240 240"><defs>' + defs + '</defs>' + drawing + '</svg>'
}

async function main() {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    const page = await browser.newPage({viewport: {width:1600,height:1600}})
    for (const { id, drawing } of artwork) {
      await page.setContent('<!doctype html><style>html,body{padding:0;margin:0;background:transparent}svg{display:block}</style>' + svg(drawing))
      await page.screenshot({path: path.join(output, id + '.png'), omitBackground: true})
    }
    const metadata = artwork.map(({drawing, ...entry}) => entry)
    await fs.writeFile(path.join(output,'index.json'), JSON.stringify(metadata,null,2) + '\n')
    const tileImages = await Promise.all(artwork.map(async ({id,name}) => {
      const png = await fs.readFile(path.join(output,id + '.png'))
      return '<figure><img alt="" src="data:image/png;base64,' + png.toString('base64') + '"><figcaption>' + name + '</figcaption></figure>'
    }))
    await page.setViewportSize({width:1280,height:940})
    const names = ['教程标注','复古贴纸','立体图标']
    const columns = ['light','dark'].map((theme,i) =>
      '<section class="' + theme + '"><h1>' + ['浅色画面','深色画面'][i] + '</h1>' +
      names.map((name,j) => '<h2>' + name + '</h2><div class="row">' + tileImages.slice(j*4,j*4+4).join('') + '</div>').join('') + '</section>')
    await page.setContent('<!doctype html><meta charset="utf-8"><style>' +
      '*{box-sizing:border-box}body{margin:0;display:grid;grid-template-columns:1fr 1fr;font:17px "Microsoft YaHei",sans-serif;background:#171421}' +
      'section{padding:26px}.light{background:#f7f3e8;color:#292235}.dark{background:#211c2a;color:#f7eddd}' +
      'h1{margin:4px 0 30px;font-size:28px}h2{margin:19px 0 11px;font-size:15px;letter-spacing:.12em} .row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}' +
      'figure{margin:0;min-width:0;border-radius:10px;padding:26px 3px 29px;text-align:center;border:1px solid #877e8534}' +
      '.light figure{background:#fdfaf2}.dark figure{background:#302838} img{width:100%;display:block;margin:0 auto 22px} figcaption{font-size:14px}' +
      '</style>' + columns.join(''))
    await page.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())))
    await page.screenshot({path: path.join(output,'overview.png'),fullPage:true})
  } finally {
    await browser.close()
  }
}
main().catch(err => { console.error(err); process.exitCode = 1 })
