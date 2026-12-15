import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const dir=new URL('./',import.meta.url);
const cases={
 'amber-glint':{times:[.2,2,3.6,4.75],params:{beam:'#eac978',angle:-32,density:470},loop:true},
 'silk-current':{times:[0,1.2,2.3,4.96],params:{shade:'#124246',light:'#ffb66c',amplitude:110,highlight:1450},loop:true},
 'violet-spectrum':{times:[0,.24,2.15,4.96],params:{label:'THE EXTENDED SUBHARMONIC RESPONSE MONITOR BOARD',columns:49,beats:12,low:'#8669dc',high:'#ffccee'},loop:true,text:true},
 'cobalt-cut':{frames:144,exit:[4,4.8],times:[.13,1.23,2.2,4.57],params:{first:'HEADLAND PASSAGE',second:'ENVIRONMENTAL OBSERVATIONS',sub:'A LONGER DESCRIPTION TO EXERCISE THE MOTION GRAPHIC TITLE SAFE AREA',sweep:'left',lime:'#cbeb68'},text:true},
 'chapter-fold':{frames:150,exit:[4.35,5],times:[.13,1.02,2.25,4.76],params:{first:'THE ILLUSTRATED',second:'HISTORY OF EVERGREEN RIDGE',number:'104',subtitle:'AN EXTENDED ARCHIVE SERIES INDEX FOR THE NORTHERN MOUNTAINS',paper:'#f6f1df'},text:true},
 'tracking-lock':{times:[0,1.2,2.6,4.96],params:{title:'SECONDARY OBSERVATION FIELD SENSOR INTERFACE',coordinate:'EAST +128.04023   NORTH -44.9102   ALT +0025.0',scan:'ccw',trace:'#86f0be'},loop:true,text:true},
 'halftone-snap':{frames:126,exit:[3.7,4.2],times:[.03,1.05,2.2,4.13],params:{word:'SOUNDWAVE BURST',entry:'right',spacing:23,warm:'#ffd547'},text:true}
};
const selected=new Set(process.argv.slice(2));
for(const id of selected)if(!cases[id])throw new Error('Unknown page: '+id);
const previous=selected.size?new Map(JSON.parse(readFileSync(new URL('verification.json',dir))).map(result=>[result.page,result])):new Map();
const priorOverview=selected.size?readFileSync(new URL('overview.png',dir)).toString('base64'):null;
const canvasSize={width:560,height:315};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
const ctx=await browser.newContext({viewport:canvasSize,offline:true});
const rows=[],results=[],detail=[];
for(const [id,options] of Object.entries(cases)){
 const captions=[...options.times,'替换'];
 if(selected.size&&!selected.has(id)){
  rows.push({id,times:captions,images:captions.map(()=>null)});
  results.push(previous.get(id));
  continue;
 }
 const frames=options.frames??150, duration=frames/30;
 const page=await ctx.newPage();
 const browserErrors=[];
 page.on('pageerror',error=>browserErrors.push(String(error)));
 page.on('request',req=>{if(/^https?:/.test(req.url()))browserErrors.push(req.url())});
 await page.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(s,x,y,...rest){
   const width=this.measureText(s).width;
   const left=this.textAlign==='center'?x-width/2:this.textAlign==='right'?x-width:x;
   const matrix=this.getTransform();
   const edge1=matrix.transformPoint({x:left,y});
   const edge2=matrix.transformPoint({x:left+width,y});
   if(window.textMetrics)window.textMetrics.push({s,left:Math.min(edge1.x,edge2.x),right:Math.max(edge1.x,edge2.x)});
   return original.call(this,s,x,y,...rest);
  };
 });
 const url=new URL(id+'.html',dir);
 const errors=[];
 const assert=(test,message)=>{if(!test)errors.push(message)};
 const status=()=>page.evaluate(()=>preview.state());
 const seek=t=>page.evaluate(t=>preview.seek(t),t);
 const sample=t=>page.evaluate(t=>{
  preview.seek(t);
  const canvas=document.querySelector('canvas'), small=document.createElement('canvas');
  small.width=96;small.height=54;
  const g=small.getContext('2d',{willReadFrequently:true});
  g.drawImage(canvas,0,0,96,54);
  const data=g.getImageData(0,0,96,54).data;
  return Array.from(data).filter((_,i)=>i%4!==3);
 },t);
 const delta=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
 const images=[];
 try{
  await page.goto(url.href,{waitUntil:'load'});
  const dims=await page.locator('canvas').evaluate(c=>[c.width,c.height]);
  assert(dims[0]===1920&&dims[1]===1080,'尺寸');
  if(options.frames){
   const metadata=await status();
   assert(metadata.frameCount===frames&&metadata.duration===duration&&!metadata.loop,'时长和总帧数');
  }
  for(const t of options.times){
   await seek(t);
   assert((await status()).frame===Math.floor(t*30+1e-7),'30fps 帧编号 '+t);
   images.push(await page.screenshot({type:'jpeg',quality:84}));
  }
  const first=await sample(0), end=await sample(duration-.001), terminal=await sample(duration);
  const seam=delta(first,end);
  if(options.loop){
   assert(delta(first,terminal)===0,'循环寻址');
   assert(seam<12,'连续循环帧差 '+seam.toFixed(2));
  }else{
   assert((await status()).frame===frames-1&&delta(end,terminal)===0,'末帧精确保持');
   const [exitStart,exitEnd]=options.exit;
   assert(exitEnd===duration,'转场终点');
   const before=await sample(exitStart);
   const during=await sample((exitStart+exitEnd)/2);
   assert(delta(before,during)>5&&delta(during,end)>5,'尾段遮罩推进');
   if(id==='cobalt-cut'||id==='chapter-fold'){
    assert(end.every((value,index)=>value===end[index%3]),'末帧完整覆盖');
   }else{
    const hasPink=end.some((value,index)=>index%3===0&&value>140&&end[index+1]<125&&end[index+2]>90);
    assert(!hasPink,'末帧擦除桃红区域');
   }
  }
  if(id==='amber-glint'){
   assert(first.every(x=>x===0)&&end.every(x=>x===0),'首尾全黑');
   assert(delta(first,await sample(2))>.65,'双束峰值');
   assert(delta(first,await sample(3.85))<delta(first,await sample(2)),'尾段掠出');
  }
  const active=await sample(2.2);
  if(id!=='violet-spectrum'&&id!=='tracking-lock'&&id!=='silk-current')assert(delta(first,active)>.65,'主画面变化');
  await seek(2);
  const frozen=await status();
  await page.waitForTimeout(140);
  assert((await status()).frame===frozen.frame,'暂停时帧推进');
  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  const playing=await status();
  assert(!playing.paused&&playing.frame>frozen.frame,'空格继续');
  await page.keyboard.press('Space');
  const paused=await status();
  await page.waitForTimeout(140);
  assert(paused.paused&&(await status()).frame===paused.frame,'空格暂停');
  await page.keyboard.press('r');
  const replay=await status();
  assert(!replay.paused&&replay.frame<=4,'R 重播');
  await seek(duration-.1);
  await page.keyboard.press('Space');
  await page.waitForTimeout(170);
  const finish=await status();
  if(options.loop)assert(finish.frame<18,'实时循环到下一轮');
  else{
   assert(finish.frame===frames-1&&finish.paused,'正常播放抵达末帧即停');
   await page.waitForTimeout(80);
   assert((await status()).frame===frames-1,'末帧停留');
  }
  for(const [key,value] of Object.entries(options.params))url.searchParams.set(key,value);
  await page.goto(url.href,{waitUntil:'load'});
  const metrics=await page.evaluate(()=>{
   window.textMetrics=[];
   preview.seek(2.2);
   return window.textMetrics;
  });
  if(options.text){
   const replaced=Object.values(options.params).filter(value=>typeof value==='string' && /[A-Z]{3}/.test(value));
   assert(replaced.every(s=>metrics.some(m=>m.s===s&&m.left>=0&&m.right<=1920)),'替换文案安全边');
  }
  assert(delta(active,await sample(2.2))>.30,'替换参数生效');
  images.push(await page.screenshot({type:'jpeg',quality:84}));
  detail.push({id,seam:Number(seam.toFixed(2)),keyframes:options.times,errors});
 }catch(error){errors.push(String(error))}
 errors.push(...browserErrors);
 rows.push({id,times:captions,images});
 results.push({page:id,result:errors.length?'FAIL':'PASS'});
 console.log(id,errors.join(' | ')||'PASS');
 await page.close();
}
const overview=await ctx.newPage({viewport:{width:1560,height:900}});
await overview.setViewportSize({width:1560,height:900});
const img=(bytes,caption)=>'<figure>'+(bytes?'<img class="still" src="data:image/jpeg;base64,'+bytes.toString('base64')+'">':'<div class="still preserved"></div>')+'<figcaption>'+caption+'</figcaption></figure>';
const html='<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:26px;background:#171820;color:#f2f2f4;font:15px system-ui}h1{margin:0 0 22px;font-size:28px}h2{margin:12px 0 6px;font-size:16px}.row{display:grid;grid-template-columns:repeat(5,1fr);gap:9px}figure{margin:0}.still{display:block;width:100%;aspect-ratio:16/9}figcaption{margin-top:3px;color:#b8bac4}</style><h1>Nibpop · 七项独立复现</h1>'+rows.map(row=>'<h2>'+row.id+'</h2><div class="row">'+row.images.map((bytes,i)=>img(bytes,typeof row.times[i]==='number'?row.times[i].toFixed(2)+' 秒':row.times[i])).join('')+'</div>').join('');
await overview.setContent(html,{waitUntil:'load'});
if(priorOverview){
 await overview.evaluate(image=>{
  const url='url(data:image/png;base64,'+image+')';
  for(const el of document.querySelectorAll('.preserved')){
   const bounds=el.getBoundingClientRect();
   el.style.backgroundImage=url;
   el.style.backgroundPosition=-Math.round(bounds.x)+'px '+-Math.round(bounds.y)+'px';
  }
 },priorOverview);
}
await overview.screenshot({path:fileURLToPath(new URL('overview.png',dir)),fullPage:true});
await browser.close();
writeFileSync(new URL('verification.json',dir),JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify(detail));
