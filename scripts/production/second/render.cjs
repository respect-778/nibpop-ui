const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require('playwright-core');
const {spawn}=require('child_process'),{once}=require('events');
const [mode,...ids]=process.argv.slice(2), jobs=require('./cases.json').filter(j=>!ids.length||ids.includes(j.id));
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
 for(const {id,frames,poster,portrait} of jobs){
  const w=portrait?1080:1920,h=portrait?1350:1080,p=await browser.newPage();
  p.on('pageerror',e=>console.error(e));
  await p.goto(pathToFileURL(path.resolve('../web-studio/stage.html')).href);
  for (const f of ['../four-work/lib','../web-studio/design','tools',id])await p.addScriptTag({content:fs.readFileSync(f+'.js','utf8').replace('W=1920,H=1080','W='+w+',H='+h)});
  await p.evaluate(async id=>{await setup(id)},id);
  async function frame(n,small){
   return Buffer.from(await p.evaluate(([n,small])=>{
    c.save();seed=15;c.clearRect(0,0,W,H);draw(n);c.restore();
    let v=screenC;if(small){v=sheet(W/2,H/2);let g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(screenC,0,0,W/2,H/2)}
    return v.toDataURL('image/jpeg',small?.94:.981).split(',')[1];
   },[n,small]),'base64')
  }
  if(mode==='render'){
   const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-threads','5','-movflags','+faststart',id+'.mp4'],{stdio:['pipe','inherit','inherit']});
   const exit=once(ff,'close');for(let n=0;n<frames;n++)if(!ff.stdin.write(await frame(n,false)))await once(ff.stdin,'drain');
   ff.stdin.end();if((await exit)[0])throw Error(id);
   fs.writeFileSync(id+'.jpg',await frame(poster,true));
  }else for(const i of mode==='proof'?[poster]:mode.split(',').map(Number))fs.writeFileSync(id+'-'+i+'.jpg',await frame(i,true))
  console.log(id,'ok');await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
