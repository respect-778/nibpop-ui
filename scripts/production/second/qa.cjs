const {chromium}=require('playwright-core');
const assert=require('assert/strict'),{createHash}=require('crypto'),fs=require('fs');
const root='../../../',records=require(root+'src/library/release.json').filter(a=>a.tags.includes('第二批')),prompts=require('./verified-prompts.json');
const base='http://127.0.0.1:3217/';
(async()=>{
const b=await chromium.launch({headless:true,channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1440,height:960},permissions:['clipboard-read','clipboard-write']});
 p.setDefaultTimeout(6300);
 let errors=[];
 p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
 p.on('pageerror',e=>errors.push(e.message));
 const wait=ms=>p.waitForTimeout(ms);
 async function go(path,num){await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000}); await p.waitForFunction(n=>document.querySelectorAll('article').length===n,num);await wait(380)}
 const shot=async s=>{await wait(280);await p.screenshot({path:s+'.jpg',type:'jpeg',quality:89})};
 const tile=id=>p.locator('[data-asset="'+id+'"]');
 async function open(id){await tile(id).locator('.caption').click();await p.waitForSelector('dialog[open]')}
 async function close(){await p.keyboard.press('Escape');await p.locator('dialog').waitFor({state:'detached'})}
 await go('',197+require('../../../src/library/styles.json').length);await shot('home');
 await go('?q=第二批&group=前端动效',6);await shot('ui');
 await go('?q=第二批&group=图形',12);await shot('png');
 await go('?q=第二批&group=音效',12);await shot('wav');
 await go('?q=第二批',30);
 for(const item of records){
  const id=item.id;
  await open(id);await wait(160);
  const dlg=p.locator('dialog');
  if(item.group==='前端动效'){
   const view=dlg.locator('video');
   await p.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>.08);
   const m=await view.evaluate(v=>[v.duration,v.muted,v.videoWidth,v.videoHeight,getComputedStyle(v).objectFit]);
   assert.deepEqual(m,[item.duration,true,item.width,item.height,'contain']);
   await dlg.getByRole('button',{name:'复制提示词',exact:true}).click();
   assert.equal((await p.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r',''),prompts[id]);
   assert(await dlg.evaluate(d=>d.querySelector('.instruction').getBoundingClientRect().left>d.querySelector('.viewer').getBoundingClientRect().right));
   if(id==='postmark'){await view.evaluate(v=>{v.pause();v.currentTime=3.4});await shot('desk')}
  }else{
   assert.equal(await dlg.locator('.instruction').count(),0);
   if(item.group==='图形'){
    assert.deepEqual(await dlg.locator('.graphic img').evaluate(el=>[el.naturalWidth,el.naturalHeight]),[1600,1600]);
   }else{
    assert((await dlg.innerText()).includes(item.sync.at+' 秒'));
    await dlg.locator('.playback').click();await p.waitForSelector('dialog [data-playing=true]');
   }
  }
  const [file]=await Promise.all([p.waitForEvent('download'),dlg.locator('a[download]').click()]);
  const data=fs.readFileSync(await file.path());
  assert.equal(createHash('sha256').update(data).digest('hex'),item.sha256);
  await close()
 }
 console.log('30 downloads, 12 audio controls, 12 PNG sizes, 6 MP4, clipboard OK');
 await p.setViewportSize({width:390,height:844});await p.emulateMedia({colorScheme:'dark'});
 await go('?q=第二批',30);await shot('mobile');await open('petaltime');await shot('phone-detail');
 assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));await close();
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
