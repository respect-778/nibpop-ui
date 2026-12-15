// Run with Node. All paths, texture, lettering and gradients are locally authored.
const { chromium } = require('playwright-core')
const fs = require('node:fs/promises')
const path = require('node:path')
const out = name => path.join(__dirname, name)
const items = []
const add = (id, name, usage, tags, drawing) => items.push({ id, name, usage, tags, drawing })
const P = (d, fill = 'none', stroke = 'none', width = 0, attrs = '') =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width +
  '" stroke-linecap="round" stroke-linejoin="round" ' + attrs + '/>'
const E = (x,y,rx,ry,fill,attrs='') =>
  '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+attrs+'/>'
const R = (x,y,w,h,r,fill,attrs='') =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+attrs+'/>'
const grad = (id,stops,x=72,y=96) =>
  '<linearGradient id="'+id+'" x2="'+x+'%" y2="'+y+'%">'+stops.map(([offset,color,opacity=1]) =>
  '<stop offset="'+offset+'%" stop-color="'+color+'" stop-opacity="'+opacity+'"/>').join('')+'</linearGradient>'
const G = id => 'url(#'+id+')'
const ink = '#302437'

const paper = 'M17 83L26 78 32 80 42 76 53 79 63 74 75 77 87 74 98 78 108 76 116 79 130 74 139 76 148 72 163 75 174 72 182 75 194 71 204 73 217 69 222 74 219 83 224 89 221 95 225 104 222 111 226 118 223 124 227 135 223 141 228 148 218 154 208 151 197 157 189 153 178 158 166 155 154 159 145 157 131 163 121 158 110 162 98 160 86 164 77 160 64 166 54 162 43 167 36 164 25 168 20 163 21 155 16 145 20 138 16 128 19 119 14 112 18 105 14 96 19 92Z'
let seed = 7153
const random = () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 2 ** 32
}
const fibers = Array.from({length:590}, (_,i) => {
  const x = 14 + random() * 214
  const y = 69 + random() * 98
  const edge = x < 26 || x > 215 || y < 87 || y > 149
  const dx = (1.5 + random()*6) * (edge ? 1 : .55)
  const dy = (random()-.5)*4
  return P('M'+x.toFixed(2)+' '+y.toFixed(2)+'q'+(dx*.5).toFixed(2)+' '+(dy-1).toFixed(2)+' '+dx.toFixed(2)+' '+dy.toFixed(2), 'none',
    i%3 ? '#916f45' : '#fffdf4', edge ? .44 : .32, 'opacity="'+(edge ? .21 : .095)+'"')
}).join('')
add('torn-note','手撕纸条','作为小标题、日期卡或人名条的底板，在纸张中央叠加一行文字。',['手撕纸','文字底板','留白','标题'],[
  '<defs><clipPath id="paper-clip">'+P(paper,'white')+'</clipPath></defs>',
  '<g transform="translate(5 0) scale(.96 1)">',
  P(paper,'#231726','none',0,'opacity=".27" transform="translate(1 4)" filter="url(#blur)"'),
  P(paper,G('paper'), '#8e6c45',.9),
  '<g clip-path="url(#paper-clip)">',
  P(paper,'none','#fff9de',5.3,'opacity=".75"'),
  P('M17 143Q45 144 63 149T103 151Q148 153 174 144T224 140L229 173H11Z',G('fiber-shade')),
  fibers,
  P('M15 112L22 114 31 113M213 95l9 1m-6 27 10 2M53 160l10 -2m92 -3 10 -2', 'none', '#a98752',.8,'opacity=".6"'),
  '</g></g>',
].join(''))

const film = 'M26 45H214Q221 45 221 53V189Q221 197 213 197H27Q19 197 19 189V53Q19 45 26 45Z'
const sprockets = [31,52,73,94,115,136,157,178,199].map(x =>
  R(x,56,10,9,1.8,'black') + R(x,175,10,9,1.8,'black')).join('')
add('film-window','单格胶片相框','盖在照片或横向视频上，从中央透明窗口透出画面，用作回忆或照片插片。',['胶片','相框','开窗','回忆'],[
  '<defs><mask id="film-holes" maskUnits="userSpaceOnUse" x="8" y="34" width="224" height="175">'+R(8,34,224,175,0,'white')+R(36,74,168,92,3.5,'black')+sprockets+'</mask></defs>',
  '<g mask="url(#film-holes)">',
  P(film,'#16111d','none',0,'opacity=".28" transform="translate(0 3)" filter="url(#blur)"'),
  P(film,G('film'),'#e8c8a0',2),
  R(32,70,176,100,5.8,'none','stroke="#a96e55" stroke-width="1.2"'),
  R(36,74,168,92,3.5,'none','stroke="#e6bd8d" stroke-width="2"'),
  P('M26 51h185M26 190h186M26 68v99m188 -99v99','none','#f1c399',.65,'opacity=".55"'),
  P('M41 68h19m117 0h21m-162 119h19m122 0h19','none','#f0a168',1.05,'opacity=".89"'),
  P('M29 68l2 -3 2 3h-4ZM207 187l2 -3 2 3h-4Z','#ffc692'),
  ...[74,83,90,96,103,139,147,154].map((x,i) => P('M'+x+' 187v'+(i%2 ? '3':'2'), 'none','#d9a184',1.4)),
  '</g>',
].join(''))

const pin = 'M120 23C82 23 60 49 60 83C60 123 90 153 114 194Q120 204 126 194C151 152 180 123 180 83C180 49 155 23 120 23Z'
add('coral-locator','珊瑚红定位针','把尖端对准地图位置或画面中的目的地，可搭配地点名弹出。',['地图','定位','立体','旅行'],[
  E(121,205,38,7,'#4d2535','opacity=".24" filter="url(#blur)"'),
  P(pin,G('pin-side'),'#963947',1.1,'transform="translate(3 5)"'),
  P(pin,G('pin-face'),'#aa4650',1),
  P('M70 82Q71 47 102 38Q119 33 133 37Q85 42 70 82Z',G('sheen')),
  P('M74 65q8 -17 29 -24m8 -2 7 -1','none','#ffe3c9',2.6,'opacity=".9"'),
  P('M71 110Q79 137 104 170Q115 185 120 194','none','#ffb18e',1.8,'opacity=".57"'),
  E(120,86,32,32,G('pin-side'),'stroke="#ffb09b" stroke-width="1.2"'),
  E(120,87,24,24,'#742840'),
  E(120,85,20,20,G('pin-dot'),'stroke="#fca99a" stroke-width="1.15"'),
  P('M109 82Q113 74 122 76','none','#fff3da',1.85,'opacity=".86"'),
  E(120,204,24,3,'#ffe4be','opacity=".39"'),
].join(''))

const lensHandle = 'M145 147L157 137 183 164 190 165 216 191Q223 198 217 206L205 216Q197 221 191 215L163 187 164 180Z'
add('aqua-magnifier','立体放大镜','把半透明镜面覆盖在数据、按钮或细节处。需要放大时，可在下层复制画面并做蒙版缩放。',['放大镜','半透明','细节','教程'],[
  P(lensHandle,'#222b3c','none',0,'opacity=".25" transform="translate(1 4)" filter="url(#blur)"'),
  P(lensHandle,G('handle'),'#2f3b4c',2),
  P('M178 164l12 1 26 26q7 7 1 15l-12 10q-8 5 -14 -1l-28 -28 1 -7Z',G('grip'),'#3e2b40',1.8),
  P('M171 183l18 -15m-13 21 17 -15m-12 20 17 -15m-12 20 17 -15','none','#af7b87',1.65,'opacity=".65"'),
  P('M192 200l13 13','none','#f0b6ad',1.9,'opacity=".6"'),
  E(97,94,69,69,G('glass')),
  P('M97 22a72 72 0 1 1 0 144a72 72 0 1 1 0 -144ZM97 35a59 59 0 1 0 0 118a59 59 0 1 0 0 -118Z',G('lens-bevel'),'#2d6272',1,'fill-rule="evenodd" transform="translate(2 4)"'),
  P('M97 22a72 72 0 1 1 0 144a72 72 0 1 1 0 -144ZM97 35a59 59 0 1 0 0 118a59 59 0 1 0 0 -118Z',G('lens-metal'),'#347282',1,'fill-rule="evenodd"'),
  P('M31 92Q31 44 78 28m8 -2 11 -1m46 120q-12 11 -29 15','none','#cffff3',2,'opacity=".83"'),
  P('M44 93Q44 59 76 45Q57 61 63 74Z','#fff','none',0,'opacity=".42"'),
  P('M138 111Q127 133 109 142Q130 138 140 124Z','#fff','none',0,'opacity=".29"'),
  P('M42 109Q52 140 81 148','none','#d0fff7',1.5,'opacity=".55"'),
].join(''))

const bulb = 'M93 149Q94 140 79 125Q66 111 66 87C66 56 89 34 120 34C151 34 175 57 175 87Q175 109 159 128Q147 140 148 149Z'
add('idea-lamp','发光立体灯泡','放在灵感出现、经验总结或解题转折处，配合短闪或渐入。',['灯泡','灵感','立体','提示'],[
  E(120,90,105,84,G('halo')),
  P('M57 49l-12 -10m11 37 -15 -4m142 5 16 -4m-17 -23 12 -10m-74 -11v-12',
    'none','#d88e38',5.3,'opacity=".6"'),
  P('M57 48l-12 -10m11 37 -15 -4m142 5 16 -4m-17 -23 12 -10m-74 -11v-12',
    'none','#ffe48e',3.2),
  P('M102 197q18 26 36 0Z',G('cap'),'#4e4766',1.3),
  P(bulb,G('bulb'),'#d6974a',1.5),
  P('M75 81Q77 55 107 43Q118 40 125 42Q90 49 75 81Z',G('sheen')),
  P('M81 71q7 -13 23 -21m-25 28 -1 6','none','#fff6ce',2.6),
  P('M149 64Q158 73 160 88','none','#fff0b1',2.4,'opacity=".66"'),
  P('M105 149L98 100Q97 94 102 95L108 100 120 86 132 100 138 95Q144 94 143 100L135 149',
    'none','#ab6836',2.8),
  P('M103 96l5 5 12 -14 12 14 6 -5','none','#fff5bd',1.9),
  P('M90 147Q120 151 151 147L147 185Q146 198 136 202Q120 208 104 202Q94 197 94 186Z',G('cap'),'#524563',1.4),
  P('M94 158q24 5 54 -1m-53 11q24 5 52 -1m-50 11q24 4 48 -1m-45 11q17 5 40 0','none','#594764',3.3),
  P('M97 159q22 3 48 -1m-47 11q20 3 46 -1m-44 11q20 3 42 -1m-39 11q16 3 35 -1','none','#edd3d5',1.3,'opacity=".73"'),
].join(''))

const route = 'M37 177C61 186 93 168 102 146C112 122 90 111 73 119C58 126 66 150 87 154C114 160 141 132 147 107C153 82 164 61 197 62'
add('dashed-route','手绘虚线导引','将圆点放在起始对象附近，箭头朝向目标对象，用于步骤引导或视线转移。',['手绘','箭头','路径','教程'],[
  P(route,'none','#162236',12.7,'opacity=".2" stroke-dasharray="4 11" transform="translate(1 2)"'),
  P(route,'none','#faf0d4',11.5,'stroke-dasharray="4 11"'),
  P(route,'none','#177678',5.4,'stroke-dasharray="4 11"'),
  E(31,175,11.4,11.4,'#fff4d9','stroke="#1c595e" stroke-width="1.2"'),
  E(31,175,6.1,6.1,'#277f81'),
  P('M187 43Q198 46 213 60Q217 64 209 67L185 84','none','#fff0d5',15),
  P('M187 43Q198 46 213 60Q217 64 209 67L185 84','none','#1e5a60',8.5),
  P('M188 43Q198 47 213 61','none','#65d1bb',2.9),
].join(''))

const camera = 'M28 109Q28 102 37 102H61Q35 93 36 69Q37 42 62 34Q87 27 101 49Q117 26 141 32Q163 40 164 66Q166 90 145 102H160Q169 102 169 111V123L204 103Q215 97 216 108V179Q215 189 204 183L169 165V186Q169 196 159 196H37Q28 196 28 186Z'
function reel(x,y,r){
  return E(x,y,r,r,'#e4ad64','stroke="'+ink+'" stroke-width="3.4"')+
    E(x,y,r-5,r-5,'#f3d18c','stroke="#9a644e" stroke-width="1.6"')+
    [0,72,144,216,288].map(deg=>{
      const rad=deg*Math.PI/180
      const orbit=(r-9)*.67
      return E((x+Math.sin(rad)*orbit).toFixed(2),(y+Math.cos(rad)*orbit).toFixed(2),4.4,5.2,'#755367',
        'transform="rotate('+(-deg)+' '+(x+Math.sin(rad)*orbit)+' '+(y+Math.cos(rad)*orbit)+')"')
    }).join('')+E(x,y,3.2,3.2,ink)+
    P('M'+(x-r*.63)+' '+(y-r*.5)+'q5 -6 12 -7','none','#fff5cb',2)
}
add('reel-camera','双盘复古摄影机','放在幕后花絮、镜头解析或旧影像片头，用于提示录制和拍摄。',['摄影机','复古','幕后','贴纸'],[
  P(camera,'none','#291d30',17,'opacity=".23" transform="translate(1 5)"'),
  P(camera,'#5c9fa1','#fff2d8',16),
  P(camera,'#5c9fa1',ink,4.8),
  E(69,69,33,31,'#c86d58','stroke="'+ink+'" stroke-width="3.5"'),
  E(131,65,32,33,'#d4835d','stroke="'+ink+'" stroke-width="3.5"'),
  reel(69,68,27),reel(132,65,27),
  R(32,106,134,87,7,'#77b6ad','stroke="'+ink+'" stroke-width="4"'),
  P('M35 125H163M35 175H163','none',ink,2.6),
  P('M38 112h113m-105 6h41','none','#d3e6bf',2.1),
  R(46,136,70,29,5,'#35575d','stroke="'+ink+'" stroke-width="2.8"'),
  P('M50 141h40m-40 19h58m-64 23h57','none','#c6ddd6',1.7,'opacity=".76"'),
  E(140,151,10,10,'#f29962','stroke="'+ink+'" stroke-width="2.9"'),
  E(137,148,2.4,2.4,'#fff3a1'),
  P('M168 123l35 -18q7 -4 8 2v72q0 6 -8 2l-35 -17Z','#cb7865',ink,3.5),
  P('M175 129l26 -13v57l-26 -13Z','#e5a26f'),
  R(201,106,10,74,3.7,'#a36169','stroke="'+ink+'" stroke-width="2.5"'),
  P('M204 115v31m-14 15 -7 -4m7 9 -7 -4','none','#fff0b7',1.9,'opacity=".85"'),
].join(''))

const defs = [
  grad('paper',[[0,'#fff8df'],[44,'#f5e5bd'],[86,'#e9d2a8'],[100,'#fff0ca']]),
  grad('fiber-shade',[[0,'#d4aa71',0],[58,'#bf8e5a',.24],[100,'#9f703f',.35]],0,100),
  grad('film',[[0,'#80565a'],[34,'#523a48'],[65,'#463145'],[100,'#724b53']]),
  grad('pin-side',[[0,'#ff926d'],[34,'#bc3d52'],[100,'#722c49']]),
  grad('pin-face',[[0,'#ffc0a1'],[25,'#fa7b67'],[62,'#e54853'],[100,'#aa3459']]),
  grad('pin-dot',[[0,'#ffcead'],[57,'#fb947b'],[100,'#e76163']]),
  grad('sheen',[[0,'#fffdf0',.85],[100,'#fffdf0',0]],40,100),
  grad('handle',[[0,'#d6f8e8'],[39,'#6ebbb9'],[70,'#5e8ba0'],[100,'#2a4b60']]),
  grad('grip',[[0,'#c2787b'],[40,'#784c66'],[100,'#48344f']]),
  grad('glass',[[0,'#ebfffc',.05],[53,'#aae8e8',.18],[100,'#65b4cd',.27]],62,100),
  grad('lens-metal',[[0,'#dffbf1'],[28,'#86cfc2'],[63,'#4a8b95'],[100,'#a4dcd7']]),
  grad('lens-bevel',[[0,'#4c9f9c'],[100,'#244863']]),
  grad('bulb',[[0,'#fff9bf'],[25,'#ffeb9a'],[62,'#fbd565'],[100,'#e48939']]),
  grad('cap',[[0,'#fde3ba'],[22,'#ba9ca6'],[70,'#766782'],[100,'#514b70']]),
  '<radialGradient id="halo"><stop offset="0%" stop-color="#fee987" stop-opacity=".47"/><stop offset="45%" stop-color="#fee98a" stop-opacity=".33"/><stop offset="73%" stop-color="#ffc969" stop-opacity=".12"/><stop offset="100%" stop-color="#ffd17b" stop-opacity="0"/></radialGradient>',
  '<filter id="blur" x="-.17" y="-.3" width="1.34" height="1.6" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.6"/></filter>',
].join('')
function svg(drawing){
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" viewBox="0 0 240 240"><defs>'+defs+'</defs>'+drawing+'</svg>'
}
async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try {
    const page=await browser.newPage({viewport:{width:1600,height:1600}})
    for(const {id,drawing} of items){
      await page.setContent('<!doctype html><style>html,body{margin:0}svg{display:block}</style>'+svg(drawing))
      await page.screenshot({path:out(id+'.png'),omitBackground:true})
    }
    await fs.writeFile(out('index.json'),JSON.stringify(items.map(({drawing,...entry})=>entry),null,2)+'\n')
    const cards=await Promise.all(items.map(async ({id,name})=>
      '<figure><img alt="" src="data:image/png;base64,'+
      (await fs.readFile(out(id+'.png'))).toString('base64')+'"><figcaption>'+name+'</figcaption></figure>'))
    await page.setViewportSize({width:1280,height:515})
    await page.setContent('<!doctype html><meta charset="utf-8"><style>'+
      '*{box-sizing:border-box}body{margin:0;display:grid;grid-template-columns:1fr 1fr;font:17px "Microsoft YaHei",sans-serif}'+
      'section{padding:26px}.light{background:#f6f1e7;color:#292235}.dark{background:#211c2a;color:#f7eddd}'+
      'h1{margin:4px 0 22px;font-size:28px}.row{display:flex;justify-content:center;gap:10px}.row+.row{margin-top:12px}'+
      'figure{flex:0 0 calc((100% - 30px)/4);margin:0;min-width:0;border-radius:10px;padding:16px 3px 18px;text-align:center;border:1px solid #877e8534}'+
      '.light figure{background:#fdfaf2}.dark figure{background:#302838}img{width:100%;display:block;margin:0 auto 8px}figcaption{font-size:14px}'+
      '</style>'+['light','dark'].map((theme,i)=>'<section class="'+theme+'"><h1>'+['浅色画面','深色画面'][i]+'</h1>'+
      '<div class="row">'+cards.slice(0,4).join('')+'</div><div class="row">'+cards.slice(4).join('')+'</div></section>').join(''))
    await page.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
    await page.screenshot({path:out('overview.png'),fullPage:true})
  } finally {
    await browser.close()
  }
}
main().catch(err=>{console.error(err);process.exitCode=1})
