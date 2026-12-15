const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const a=(p,s,k)=>p.locator(s).getAttribute(k);
const text=(p,s)=>p.locator(s).textContent();
const equalText=async(p,s,v)=>assert.equal(await text(p,s),v);
const current=(p,s,attr)=>p.locator(s).evaluate((node,attr)=>node[attr],attr);
const run=(p,n)=>p.clock.runFor(n);
const click=(p,s)=>p.locator(s).evaluate(el=>el.click());
const value=(p,s)=>current(p,s,'value');
const numberStyle=(p,s,f)=>p.locator(s).evaluate((node,f)=>parseFloat(node.style[f]),f);
const input=(p,s,v)=>p.locator(s).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},v);
const replay=(p)=>p.keyboard.press('r');
const gt=(x,y)=>assert.ok(x>y,x+' > '+y);
const lt=(x,y)=>assert.ok(x<y,x+' < '+y);
const eqAttr=async(p,s,k,v)=>assert.equal(await a(p,s,k),v);
async function label(p,s){await p.screenshot({path:path.join(__dirname,s+'.png'),clip:await p.locator('#stage').boundingBox()});}
const tests={
 velo:async(p)=>{
 await equalText(p,'#color','Persimmon');
 await run(p,1300);await equalText(p,'#color','Persimmon');await run(p,160);await equalText(p,'#color','Lagoon blue');
 const width=+await a(p,'#wipe','width');gt(width,0);lt(width,1360);
 await run(p,450);await eqAttr(p,'#wipe','width','1360');await run(p,1200);await equalText(p,'#color','Mulberry');
 await run(p,450);await eqAttr(p,'#wipe','width','1360');await label(p,'velo');await click(p,'#c1');await click(p,'#c0');await run(p,500);await eqAttr(p,'#next-frame','stroke','#de572d');
 await replay(p);await equalText(p,'#color','Persimmon');await click(p,'#c2');await run(p,3500);await equalText(p,'#color','Mulberry');
 },
 habitat:async(p)=>{
 await equalText(p,'#amount','0%');await run(p,1450);const mid=parseFloat(await text(p,'#amount'));gt(mid,0);lt(mid,35);
 await run(p,500);await equalText(p,'#amount','35%');await run(p,1050);const drag=+await value(p,'#range');gt(drag,35);lt(drag,90);
 await run(p,710);await equalText(p,'#amount','90%');await eqAttr(p,'#room-glow','opacity','0.9');await label(p,'habitat');
 await p.locator('#power').click();await run(p,650);await equalText(p,'#amount','0%');await click(p,'#power');await run(p,650);await equalText(p,'#amount','90%');
 await input(p,'#range',100);await run(p,70);await equalText(p,'#amount','100%');await input(p,'#range',0);await run(p,70);await eqAttr(p,'#power','aria-checked','false');
 await replay(p);await run(p,100);await equalText(p,'#amount','0%');
 },
 stackwich:async(p)=>{
 await equalText(p,'#subtotal','0');const first=await a(p,'#bread','transform');await run(p,1340);
 assert.notEqual(await a(p,'#bread','transform'),first);await equalText(p,'#subtotal','0');
 await run(p,700);await equalText(p,'#subtotal','1');await eqAttr(p,'#tomato-btn','aria-pressed','true');
 await run(p,1700);await equalText(p,'#subtotal','2');await label(p,'stackwich');
 await click(p,'#egg-btn');await run(p,900);await equalText(p,'#subtotal','1');await click(p,'#tomato-btn');await run(p,900);await equalText(p,'#subtotal','0');
 await click(p,'#egg-btn');await run(p,900);await equalText(p,'#subtotal','1');await replay(p);await equalText(p,'#subtotal','0');
 },
 ripplecut:async(p)=>{
 await equalText(p,'#duration','00:10');assert.equal(await current(p,'#delete','disabled'),true);
 await run(p,1300);await eqAttr(p,'#clip-B','data-picked','true');
 await run(p,1430);const shrink=await numberStyle(p,'#clip-B','width');lt(shrink,20);gt(shrink,0);
 await run(p,260);const shift=await numberStyle(p,'#clip-C','left');lt(shift,60);gt(shift,40);
 await run(p,470);await equalText(p,'#duration','00:08');assert.equal(await numberStyle(p,'#clip-C','left'),40);await label(p,'ripplecut');
 await click(p,'#undo');await run(p,70);await equalText(p,'#duration','00:10');await click(p,'#select-B');await run(p,70);await click(p,'#delete');await run(p,900);await equalText(p,'#duration','00:08');
 await replay(p);await equalText(p,'#duration','00:10');
 },
 silkpress:async(p)=>{
 await equalText(p,'#number','01');await run(p,1450);await equalText(p,'#number','01');
 assert.equal(await p.locator('#sheet-1').evaluate(el=>el.style.visibility),'visible');
 await run(p,170);await equalText(p,'#number','02');await equalText(p,'#poster-title','UPDRAFT');await run(p,2630);
 await equalText(p,'#number','03');await label(p,'silkpress');
 await click(p,'#next');await click(p,'#next');await run(p,700);await equalText(p,'#number','01');
 await click(p,'#prev');await run(p,100);assert.match(await p.locator('#sheet-2').evaluate(el=>el.style.transform),/translateX\(-/);
 await run(p,600);await equalText(p,'#number','03');await replay(p);await equalText(p,'#number','01');
 },
 moonday:async(p)=>{
 await equalText(p,'#day','Day 4');const start=await a(p,'#phase-shape','d');await run(p,1580);await equalText(p,'#day','Day 14');
 const mid=await a(p,'#phase-shape','d');assert.notEqual(mid,start);
 await run(p,650);const full=await a(p,'#phase-shape','d');assert.notEqual(full,mid);
 assert.match(full,/449 240/);assert.match(full,/31 240/);
 await run(p,1700);await equalText(p,'#day','Day 21');await label(p,'moonday');
 const half=await a(p,'#phase-shape','d');assert.match(half,/240 240/);
 await click(p,'#day-28');await run(p,800);const empty=await a(p,'#phase-shape','d');assert.notEqual(empty,half);
 await click(p,'#day-1');await run(p,800);await equalText(p,'#day','Day 1');await replay(p);await equalText(p,'#day','Day 4');
 },
 flapboard:async(p)=>{
 await eqAttr(p,'.line:first-child','data-value','08:20|EAST QUAY|02');const locked=await a(p,'.line:nth-child(2)','data-value');
 await run(p,1350);const moving=await p.locator('.line').first().evaluate(el=>[...el.querySelectorAll('.flap')].filter(x=>x.style.visibility==='visible').length);gt(moving,0);lt(moving,17);
 await run(p,1900);await eqAttr(p,'.line:first-child','data-value','09:45|PINE MOUNTAIN|05');await eqAttr(p,'.line:nth-child(2)','data-value',locked);
 const grouped=await p.locator('.line:first-child .group:nth-child(2) .top b').allTextContents();assert.equal(grouped.join(''),'PINE MOUNTAIN');assert.equal(grouped.length,10);await label(p,'flapboard');
 await click(p,'#refresh');await click(p,'#refresh');await run(p,1400);await eqAttr(p,'.line:first-child','data-value','08:20|EAST QUAY|02');
 await click(p,'#refresh');await run(p,1400);await replay(p);await eqAttr(p,'.line:first-child','data-value','08:20|EAST QUAY|02');
 },
 squeeze:async(p)=>{
 await equalText(p,'#time','08:00');await equalText(p,'#fruit-0 output','42 cups');await run(p,900);await equalText(p,'#time','08:00');
 await run(p,1800);const cups=parseFloat(await text(p,'#fruit-2 output'));gt(cups,24);lt(cups,98);
 await run(p,2500);await equalText(p,'#time','12:00');await eqAttr(p,'#fruit-2','data-rank','1');await eqAttr(p,'#fruit-3','data-rank','3');await label(p,'squeeze');
 await input(p,'#scrub',250);await run(p,380);await equalText(p,'#time','09:00');await run(p,850);await equalText(p,'#time','09:00');
 await input(p,'#scrub',0);await run(p,350);await equalText(p,'#time','08:00');await eqAttr(p,'#fruit-0','data-rank','1');await replay(p);await equalText(p,'#time','08:00');
 }
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const results=[], images=[];
 for(const [name,test] of Object.entries(tests)){
 const p=await browser.newPage({viewport:{width:768,height:540},deviceScaleFactor:1});
 const requests=[], errors=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 p.on('pageerror',e=>errors.push(e.message));
 try{
 await p.clock.install({time:new Date('2026-12-15T00:00:00Z')});
 await p.clock.pauseAt(new Date('2026-12-15T00:00:00.100Z'));
 await p.goto(pathToFileURL(path.join(__dirname,name+'.html')).href);
 await run(p,32);
 const initial=await p.locator('#stage').boundingBox();assert.ok(initial.width<=769&&initial.height<=541);
 await test(p);
 await p.setViewportSize({width:620,height:320});await p.evaluate(()=>dispatchEvent(new Event('resize')));
 const bounds=await p.locator('#stage').boundingBox();const design=await p.evaluate(()=>[config.w,config.h]);
 assert.ok(bounds.width<=621&&bounds.height<=321);assert.ok(Math.abs(bounds.width/bounds.height-design[0]/design[1])<.01);
 const sizes=await p.locator('h1').evaluate(el=>[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight,getComputedStyle(el).fontSize]);assert.ok(sizes[0]<=sizes[1]+1&&sizes[2]<=sizes[3]+1,'heading fits '+sizes.join(','));
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 images.push(name);results.push({page:name,result:'PASS'});
 }catch(e){results.push({page:name,result:'FAIL'});process.stderr.write(name+' '+e.stack+' pageErrors='+JSON.stringify(errors)+'\n');}
 await p.close();
 }
 fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(results,null,2)+'\n');
 const overview=await browser.newPage({viewport:{width:1344,height:600}});
 await overview.setContent(`<style>body{margin:0;background:#14151c;color:#f5ebdc;padding:22px;font:600 19px Arial}.sheet{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}figure{margin:0;padding:13px;background:#222431;border-radius:12px}img{width:100%;height:210px;object-fit:contain}figcaption{padding:12px 0 3px}</style><div class="sheet">${images.map(n=>`<figure><img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname,n+'.png')).toString('base64')}"><figcaption>${n}</figcaption></figure>`).join('')}</div>`);
 await overview.screenshot({path:path.join(__dirname,'overview.png')});await browser.close();
 console.log(results);
 if(results.some(r=>r.result==='FAIL'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
