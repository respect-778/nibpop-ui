const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright-core');
const jobs = require('./index.json');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const fonts = {
  spin:['unbounded','100 900'], ser:['fraunces','100 900'], mono:['ibmplexmono','500'],
};

function buildPlayer() {
  const faceStyles=Object.entries(fonts).map(([name,[file,weight]])=>{
    const bytes=fs.readFileSync(path.join(__dirname,'../../web-studio/fonts',file+'.ttf'));
    return '@font-face{font-family:'+name+';font-weight:'+weight
      +';src:url(data:font/ttf;base64,'+bytes.toString('base64')+') format("truetype")}';
  }).join('\n');
  const licenses=Object.values(fonts).map(([file])=>read('../../web-studio/fonts/'+file+'-OFL.txt')).join('\n');
  const html=`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nibpop 动态图形</title>
<!-- ${licenses.replaceAll('--','–')} -->
<style>
${faceStyles}
:root{color-scheme:dark;font:15px system-ui;background:#101116;color:#fff}
body{box-sizing:border-box;min-height:100vh;margin:0;display:grid;grid-template-rows:1fr auto;place-items:center;padding:16px;gap:12px}
canvas{display:block;width:min(100%, calc((100vh - 90px)*1.7778));height:auto}
nav{display:flex;gap:.55rem;flex-wrap:wrap;align-items:center} output{min-width:6ch}
button,select{padding:.44rem .75rem;font:inherit}
</style>
<nav><select aria-label="选择素材"></select><button type="button" id="play">暂停</button>
<button type="button" id="restart">重播</button><output></output></nav>
<script>
${read('../../four-work/lib.js')}
${read('../../web-studio/design.js').split('const clamp=')[1].replace(/^/,'const clamp=')}
${read('motion.js')}
const items = ${JSON.stringify(jobs.map(({id,loop,frames,name})=>({id,loop,frames,name})))};
const selector = document.querySelector('select');
const playButton = document.querySelector('#play');
const display = document.querySelector('output');
for (const entry of items) selector.add(new Option(entry.name,entry.id));
document.body.prepend(screenC);
const active = () => items.find(entry=>entry.id===selector.value);
const ready = Promise.all([
  document.fonts.load('700 32px spin'), document.fonts.load('650 32px ser'),
  document.fonts.load('500 32px mono'), document.fonts.ready,
]);
const render = (id,n) => {
  const entry=items.find(entry=>entry.id===id);
  const phase=entry.loop ? ((n%entry.frames)+entry.frames)%entry.frames/entry.frames : n/(entry.frames-1);
  c.save();
  try {
    c.clearRect(0,0,W,H);
    scenes[id](phase===0?0:phase);
  } finally {c.restore()}
};
window.captureFrame = render;
window.motionReady = ready;
if (!location.search.includes('render')) {
  let offset=0, began=performance.now(), last=-1, paused=false;
  const elapsed = now=>offset+(paused?0:now-began);
  const replay = () => {offset=0;began=performance.now();last=-1;paused=false;playButton.textContent='暂停'};
  const toggle = () => {
    const now=performance.now();
    offset=elapsed(now);began=now;paused=!paused;
    playButton.textContent=paused?'播放':'暂停';
  };
  selector.onchange=replay;
  playButton.onclick=toggle;
  document.querySelector('#restart').onclick=replay;
  window.addEventListener('keydown', e=>{
    if(e.code==='KeyR' && !e.ctrlKey && !e.metaKey) replay();
    if(e.target.closest('select,button')) return;
    if(e.code==='Space') {e.preventDefault();toggle()}
  });
  const update = now => {
    const item=active(), idx=Math.floor(elapsed(now)*.03);
    const frame=item.loop?idx%item.frames:Math.min(idx,item.frames-1);
    if(frame!==last){
      render(item.id,frame);
      display.value=(frame/30).toFixed(2)+' 秒';
      last=frame;
    }
    requestAnimationFrame(update);
  };
  ready.then(()=>requestAnimationFrame(update));
}
</script></html>`;
  fs.writeFileSync(path.join(__dirname,'player.html'),html);
}

async function capture(page,id,n,small) {
  return Buffer.from(await page.evaluate(([id,n,small])=>{
    window.captureFrame(id,n);
    if(!small) return screenC.toDataURL('image/jpeg',.981).split(',')[1];
    const thumb=sheet(W/2,H/2);
    const context=thumb.getContext('2d',{alpha:false});
    context.imageSmoothingQuality='high';
    context.drawImage(screenC,0,0,W/2,H/2);
    return thumb.toDataURL('image/jpeg',.944).split(',')[1];
  },[id,n,small]),'base64');
}

async function renderVideo(page,job) {
  const video=spawn('ffmpeg',[
    '-v','error','-y','-threads','2','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0',
    '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast',
    '-crf','15','-threads','4','-an','-movflags','+faststart',path.join(__dirname,job.id+'.mp4'),
  ],{stdio:['pipe','inherit','inherit']});
  const exit=once(video,'close');
  for (let n=0;n<job.frames;n++) {
    if(!video.stdin.write(await capture(page,job.id,n,false))) await once(video.stdin,'drain');
  }
  video.stdin.end();
  if ((await exit)[0] !== 0) throw new Error(job.id+' failed ffmpeg');
}

(async()=>{
  const [mode,...ids]=process.argv.slice(2);
  if(mode==='proof' || !fs.existsSync(path.join(__dirname,'player.html'))) buildPlayer();
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try {
    const page=await browser.newPage();
    let pageError;
    page.on('pageerror',error=>{pageError=error});
    await page.goto(pathToFileURL(path.join(__dirname,'player.html')).href+'?render');
    if(pageError) throw pageError;
    await page.evaluate(async()=>await window.motionReady);
    const proofDir=path.join(__dirname,'proof');
    fs.mkdirSync(proofDir,{recursive:true});
    for(const job of jobs.filter(item=>!ids.length||ids.includes(item.id))) {
      fs.writeFileSync(path.join(__dirname,job.id+'.jpg'),await capture(page,job.id,job.poster,true));
      if(mode==='proof') {
        for(const n of [0,Math.round(job.frames*.24),Math.round(job.frames*.73),job.frames-1]) {
          fs.writeFileSync(path.join(proofDir,job.id+'-'+n+'.jpg'),await capture(page,job.id,n,true));
        }
        if(job.loop) {
          const start=await capture(page,job.id,0,true);
          const seam=await capture(page,job.id,job.frames,true);
          if(!start.equals(seam)) throw new Error('Mismatched loop sample '+job.id);
        }
      } else {
        await renderVideo(page,job);
      }
      console.log(job.id+' '+mode+' ok');
    }
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
