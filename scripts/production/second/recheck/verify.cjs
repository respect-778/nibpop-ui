const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { mkdirSync, writeFileSync } = require('node:fs');
const { chromium } = require('playwright-core');

const root = __dirname;
const shots = path.join(root, 'screenshots');
mkdirSync(shots, { recursive: true });
const specs = {
  dial: {
    size: [1920, 1080], frames: [0, 1.8, 5],
    points: [[0, {frequency:'88.4', locked:'false'}], [1.2,{frequency:'88.4'}], [2,{locked:'false'}], [3.4,{frequency:'104.6',locked:'true'}]],
    async manual(page, seek, read){
      await seek(0);
      const scalePoint = (x, y) => page.evaluate(([x, y]) => {
        const p = new DOMPoint(x,y).matrixTransform(document.getElementById('stage').getScreenCTM());
        return [p.x, p.y];
      }, [x, y]);
      await page.mouse.move(...await scalePoint(731, 277));
      await page.mouse.down();
      for (let degrees = 12; degrees <= 216; degrees += 12) {
        const a = degrees * Math.PI / 180;
        await page.mouse.move(...await scalePoint(731 + 58 * Math.sin(a), 335 - 58 * Math.cos(a)));
      }
      await page.mouse.up();
      assert.equal((await read()).frequency, '104.6');
      assert.equal((await read()).locked, 'true');
      const initialBar = await page.locator('#bar2').getAttribute('height');
      await page.waitForTimeout(180);
      assert.notEqual(await page.locator('#bar2').getAttribute('height'), initialBar);
      await page.locator('#knob').focus();
      await page.keyboard.press('Home');
      assert.equal((await read()).locked,'false');
    }
  },
  nodeway: {
    size: [1920, 1080], frames: [0, 3.4, 6],
    points: [[0,{count:'0',submitted:'false'}],[1.8,{count:'0',submitted:'true'}],[2.8,{count:'1'}],[3.8,{count:'2'}],[4.8,{count:'3'}]],
    async manual(page, seek, read){
      await seek(0);
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.getElementById('stage').dataset.count==='3');
      assert.equal(await page.locator('#cmd').textContent(), 'deploy LUMA');
      await page.keyboard.press('Enter');
      assert.equal((await read()).count,'3');
    }
  },
  postmark: {
    size: [1080, 1350], frames: [0.8, 2.3333333333333335, 5],
    points: [[0,{stamped:'false'}],[2.2,{stamped:'false'}],[2.5,{stamped:'true'}]],
    async manual(page, seek, read){
      await seek(5);
      await page.locator('#action').click();
      assert.equal((await read()).stamped, 'false');
      await page.locator('#action').click();
      await page.waitForFunction(()=>document.getElementById('stage').dataset.stamped==='true');
      assert.equal(await page.locator('#stamp').count(),1);
      assert.equal(await page.locator('#buttonText').textContent(),'已打卡');
    }
  },
  gauge: {
    size: [1920, 1080], frames: [0, 2.6, 5],
    points: [[0,{weight:'200'}],[1,{weight:'200'}],[2.6,{weight:'900'}],[3,{weight:'900'}],[4,{weight:'650'}]],
    async manual(page, seek, read){
      await seek(0);
      const box = await page.locator('#slider').boundingBox();
      await page.mouse.move(box.x + box.width * .15, box.y + box.height * .4);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 3, box.y + box.height * .4);
      assert.equal((await read()).weight,'900');
      await page.mouse.move(box.x + 3, box.y + box.height * .4);
      await page.mouse.up();
      assert.equal((await read()).weight,'100');
      assert.equal(await page.locator('#weight').textContent(),'100');
      assert.equal(await page.locator('#thumb').getAttribute('cx'),'83');
      await seek(2.6);
      const edges = await page.locator('#specimen').evaluate(canvas=>{
        const rows = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        const hasInk = (x,y) => Boolean(rows.data[(y*canvas.width+x)*4+3]);
        const contacts = Array.from({length:canvas.height},(_,y)=>hasInk(0,y)||hasInk(canvas.width-1,y));
        return contacts.some(Boolean);
      });
      assert.equal(edges,false);
    }
  },
  petaltime: {
    size: [1080, 1350], frames: [0, 2.5, 6],
    points: [[0,{remaining:'3',complete:'false'}],[1,{remaining:'3'}],[2,{remaining:'2'}],[3,{remaining:'1'}],[4,{remaining:'0',complete:'true'}]],
    async manual(page, seek, read){
      await seek(0);
      await page.locator('#start').click();
      await page.waitForFunction(()=>document.getElementById('stage').dataset.remaining==='2');
      await page.locator('#start').click();
      assert.equal((await read()).remaining,'3');
      await page.waitForFunction(()=>document.getElementById('stage').dataset.complete==='true');
      assert.equal(await page.locator('#actionText').textContent(),'再来一次');
      await page.locator('#start').click();
      assert.equal((await read()).remaining,'3');
    }
  },
  stalls: {
    size: [1920, 1080], frames: [0, 2.5, 6],
    points: [[0,{selected:'',locked:'false'}],[1.5,{selected:'C4'}],[2.5,{selected:'C4,C5'}],[4,{selected:'C4,C5',locked:'true'}]],
    async manual(page, seek, read){
      await seek(0);
      assert.equal(await page.locator('#confirm').getAttribute('aria-disabled'),'true');
      await page.locator('#A1').click();
      await page.locator('#D8').click();
      await page.locator('#A1').click({force:true});
      assert.equal((await read()).selected,'D8');
      await page.locator('#confirm').click();
      await page.locator('#D8').click({force:true});
      assert.equal((await read()).selected,'D8');
      assert.equal((await read()).locked,'true');
    }
  }
};

async function verify(browser, [name, record]) {
  const [width, height] = record.size;
  const context = await browser.newContext({ viewport:{width,height}, offline:true });
  const page = await context.newPage();
  const failures = [];
  const external = [];
  page.on('pageerror', e => failures.push(String(e)));
  page.on('request', r => {if (!r.url().startsWith('file:')) external.push(r.url());});
  const file = pathToFileURL(path.join(root, name + '.html'));
  await page.goto(file.href);
  assert.deepEqual(failures,[]);
  const seek = t => page.evaluate(t => window.review.seek(t), t);
  const read = () => page.locator('#stage').evaluate(el => ({...el.dataset}));
  await page.waitForFunction(()=>+document.getElementById('stage').dataset.time>0);
  for (const [t, expectations] of record.points) {
    await seek(t);
    const actual = await read();
    for (const [key, expected] of Object.entries(expectations)) assert.equal(actual[key], expected, name+' '+t+' '+key);
  }
  for (const [index, t] of record.frames.entries()) {
    await seek(t);
    await page.screenshot({ path:path.join(shots,name+'-'+['start','middle','end'][index]+'.png') });
  }
  await record.manual(page, seek, read);
  await page.keyboard.press('r');
  const reset = await read();
  assert.ok(Number(reset.time)<.2, name+' replay');
  for (const [key, expected] of Object.entries(record.points[0][1])) assert.equal(reset[key],expected,name+' replay '+key);
  await page.waitForFunction(()=>+document.getElementById('stage').dataset.time>=.3);
  const end = record.frames.at(-1);
  await page.waitForFunction(end=>+document.getElementById('stage').dataset.time===end,end);
  await page.waitForTimeout(140);
  assert.equal(Number((await read()).time),end,name+' automatic stop');
  await page.setViewportSize({width:390,height:844});
  const box = await page.locator('#stage').boundingBox();
  assert.ok(Math.abs(box.width/width-box.height/height)<.001,name+' aspect');
  if(name !== 'gauge'){
    const title = await page.locator('#title').evaluate(el=>({ text:el.textContent, width:el.getBBox().width }));
    assert.ok(title.text.length>0 && title.width>0 && title.width<width/2,name+' title');
  }
  assert.deepEqual(failures,[]);
  assert.deepEqual(external,[]);
  await context.close();
  console.log(name+' PASS');
  return name;
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const result = await Promise.allSettled(Object.entries(specs).map(item=>verify(browser,item)));
    const problems = result.filter(x=>x.status==='rejected');
    for (const problem of problems) console.error(problem.reason);
    writeFileSync(path.join(root,'verification.json'), JSON.stringify(result.map((entry,index)=>({
      page:Object.keys(specs)[index], result:entry.status==='fulfilled'?'PASS':String(entry.reason)
    })),null,2)+'\n');
    if(problems.length)process.exitCode=1;
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
