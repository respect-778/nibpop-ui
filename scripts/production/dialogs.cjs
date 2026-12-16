const {chromium}=require('playwright-core'),assert=require('assert/strict');
const args=process.argv.slice(2);
(async()=>{
const b=await chromium.launch({headless:true,channel:'chrome',ignoreDefaultArgs:['--hide-scrollbars']});
try{
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',permissions:['clipboard-write','clipboard-read']});
p.setDefaultTimeout(5400);const errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:3217/');await p.waitForFunction(n=>document.querySelectorAll('article').length===n,197+require('../../src/library/styles.json').length);await p.waitForTimeout(400);
const dlg=p.locator('dialog');
const snap=()=>p.evaluate(()=>{
 const el=s=>document.querySelector(s),rect=s=>{const {x,y,width,height}=el(s).getBoundingClientRect();return [x,y,width,height].map(v=>Math.round(v*100)/100)};
 return {id:el('.asset-id').innerText,d:rect('dialog'),v:rect('.viewer'),s:rect('.stage'),panel:rect('.details'),scroll:['dialog','.dialog-grid','.details'].map(s=>el(s).scrollHeight-el(s).clientHeight),x:['dialog','.dialog-grid','.details'].map(s=>el(s).scrollWidth-el(s).clientWidth),offset:rect('header .brand')[0]};
});
for(const w of args.map(Number)){
 const h=w===1680?898:w===1280?720:w===390?844:w===320?615:w===852?510:900;
 await p.setViewportSize({width:w,height:h});await p.emulateMedia({colorScheme:w===1280||w===390?'dark':'light'});await p.waitForTimeout(130);
 const x=await p.locator('header .brand').evaluate(e=>e.getBoundingClientRect().left);
 let dims;
 for(const id of w>=1400?['MP-138','postmark','dial','spring-bubble','launch-rocket','corner-table','MP-008','arrival','MP-027']:['dial','petaltime','MP-138','spring-bubble','corner-table','launch-rocket']){
  await p.locator('[data-asset="'+id+'"] .open').evaluate(e=>e.click());await dlg.waitFor({state:'visible'});
  await p.waitForTimeout(190);
  const s=await snap();
  console.log(w,id,...s.d,'preview',s.v.slice(2),'stage',s.s.slice(2),'over',s.scroll,s.x);
  if(!dims)dims=[s.d,s.v];
  assert.deepEqual([s.d,s.v],dims);assert(Math.abs(s.offset-x)<.1);assert(s.x.every(n=>n<=1));assert(s.scroll[0]<=1);
  assert(s.s[2]<=s.v[2]+1 && s.s[3]<=s.v[3]+1);
  await dlg.screenshot({path:w+'-'+id+'.jpg',quality:90});
  if(await p.locator('dialog .instruction').count()){
   await p.getByRole('button',{name:'复制提示词',exact:true}).click();
   assert.equal((await p.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r',''),await p.locator('.instruction p').textContent());
  }
  await p.keyboard.press('Escape');await dlg.waitFor({state:'detached'});
 }
}assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
