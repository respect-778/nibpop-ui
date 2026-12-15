const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process'),fs=require('node:fs'),{once}=require('node:events'),{pathToFileURL}=require('node:url'),path=require('node:path');
const jobs=process.argv.slice(2), samples=jobs[0]==='proof';if(samples)jobs.shift();
(async()=>{
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
for(const id of jobs){
 const port=['lumen','tempo'].includes(id), square=['pinwheel','fan','scribble','ribbon'].includes(id);
 const w=square?1600:port?1080:1920,h=square?1600:port?1350:1080;
 const frames=({grove:180,wind:216,rift:180,phase:120,orbitals:120})[id]||150;
 const poster=({punch:67,lumen:89,index26:80,grove:48,tempo:114,parcel:85,wind:37,rift:75,phase:61,orbitals:49})[id]||0;
 const p=await browser.newPage();
 p.on('pageerror',e=>console.error(e));
 await p.goto(pathToFileURL(path.resolve('stage.html')).href);
 let lib=fs.readFileSync('../four-work/lib.js','utf8').replace('W=1920,H=1080','W='+w+',H='+h).replace('alpha:false','alpha:true');
 const entry=fs.existsSync(id+'.js')?id:'extras';
 for(const s of [lib,fs.readFileSync('design.js','utf8'),fs.readFileSync(entry+'.js','utf8')])await p.addScriptTag({content:s});
 await p.evaluate(async id=>{await setup(id)},id);
 const frame=async(n,small=false)=>Buffer.from(await p.evaluate(([n,small,square])=>{
 c.save();seed=15;c.clearRect(0,0,W,H);draw(n);c.restore();
 let v=screenC;if(small){v=sheet(W/2,H/2);v.getContext('2d').drawImage(screenC,0,0,W/2,H/2)}
 return v.toDataURL(square?'image/png':'image/jpeg',.977).split(',')[1]
 },[n,small,square]),'base64');
 if(square){fs.writeFileSync(id+'.png',await frame(0));}
 else if(samples){for(const i of [...new Set([poster,frames-1])])fs.writeFileSync(id+'-'+i+'.jpg',await frame(i,true))}
 else{
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-threads','5','-movflags','+faststart',id+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const exit=once(ff,'close');
 for(let j=0;j<frames;j++){const b=await frame(j);if(!ff.stdin.write(b))await once(ff.stdin,'drain');if(j===poster)fs.writeFileSync(id+'.jpg',await frame(j,true))}
 ff.stdin.end();if((await exit)[0])throw Error(id)
 }
 await p.close();console.log(id,'ok')
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
