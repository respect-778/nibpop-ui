const {chromium}=require('playwright-core');
const assert=require('assert/strict'),{createHash}=require('crypto'),fs=require('fs');
const root='../../../',records=require(root+'src/library/release.json').filter(a=>a.tags.includes('第三批')),prompts=require('./verified-prompts.json');
const base='http://127.0.0.1:3217/';
(async()=>{
const b=await chromium.launch({headless:true,channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1440,height:960},permissions:['clipboard-read','clipboard-write']});
 p.setDefaultTimeout(10000);
 let errors=[];
 p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
 p.on('pageerror',e=>errors.push(e.message));
 const wait=ms=>p.waitForTimeout(ms);
 async function go(path,num){await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000}); await p.waitForFunction(n=>document.querySelectorAll('article').length===n,num);await wait(380)}
 const shot=async s=>{await wait(280);await p.screenshot({path:s+'.jpg',type:'jpeg',quality:89})};
 const tile=id=>p.locator('[data-asset="'+id+'"]');
 async function open(id){await tile(id).locator('.caption').click();await p.waitForSelector('dialog[open]')}
 async function close(){await p.keyboard.press('Escape');await p.locator('dialog').waitFor({state:'detached'})}
 await go('',require('../library-count.cjs'));await shot('home');
 await go('?q=第三批&group=前端动效',8);await shot('ui');
 await go('?q=第三批&group=图形',7);await shot('png');
 await go('?q=第三批&group=音效',9);await shot('wav');
 await go('?q=第三批&group=配乐',5);await shot('music');
 await go('?q=第三批&group=动态图形',6);await shot('motion');
 await go('?q=第三批&group=背景',1);
 await go('?q=二期',99);
 await go('?q=第三批',42);
 const bounds=new Set();
 for(const item of records){
  const id=item.id;console.log('checking',id);
  await open(id);await wait(285);
  const dlg=p.locator('dialog');
  bounds.add(JSON.stringify(await dlg.evaluate(el=>[el.clientWidth,el.clientHeight])));
  if(item.media_kind==='video'){
   const view=dlg.locator('video');
   await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>.08);
   const m=await view.evaluate(v=>[v.duration,v.muted,v.videoWidth,v.videoHeight,getComputedStyle(v).objectFit]);
   assert(Math.abs(m[0]-item.duration)<.01);assert.deepEqual(m.slice(1),[true,item.width,item.height,'contain']);
   if(prompts[id]){
   await dlg.getByRole('button',{name:'复制提示词',exact:true}).click();
   assert.equal((await p.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r',''),prompts[id]);
   assert(await dlg.evaluate(d=>d.querySelector('.instruction').getBoundingClientRect().left>d.querySelector('.viewer').getBoundingClientRect().right));
   }else assert.equal(await dlg.locator('.instruction').count(),0);
   if(id==='habitat'){await view.evaluate(v=>{v.pause();v.currentTime=3.4});await shot('desk')}
  }else{
   assert.equal(await dlg.locator('.instruction').count(),0);
   if(item.group==='图形'){
    assert.deepEqual(await dlg.locator('.graphic img').evaluate(el=>[el.naturalWidth,el.naturalHeight]),[1600,1600]);
   }else{
    assert((await dlg.innerText()).includes(item.bpm?item.bpm+' BPM':item.sync.at+' 秒'));
    await dlg.locator('.playback').click();await p.waitForSelector('dialog [data-playing=true]');
   }
  }
  const [file]=await Promise.all([p.waitForEvent('download'),dlg.locator('a[download]').click()]);
  const data=fs.readFileSync(await file.path());
  assert.equal(createHash('sha256').update(data).digest('hex'),item.sha256);
  await close()
 }
 assert.equal(bounds.size,1);console.log('42 downloads, 14 audio controls, 7 PNG sizes, 21 MP4, 19 prompts, fixed dialogs OK');
 await p.setViewportSize({width:390,height:844});await p.emulateMedia({colorScheme:'dark'});
 await go('?q=第三批',42);await shot('mobile');await open('stackwich');await shot('phone-detail');
 assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));await close();
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
