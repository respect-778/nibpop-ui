const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process'), fs=require('node:fs'), {once}=require('node:events');
const meta={lamp:['01-midnight',120],ball:['02-serve',120],bay:['03-twilight',168],train:['04-arrival',180]};
const [job, ...proofs]=process.argv.slice(2);
const [base,frames]=meta[job];
fs.mkdirSync('../four-pilots',{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const p=await browser.newPage({viewport:{width:1920,height:1080}});
  p.on('pageerror',e=>console.error(e)); p.on('console',m=>{if(m.type()!=='warning')console.log(m.text())});
  for(const file of job==='train'?['lib','approach',job]:['lib',job])await p.addScriptTag({content:fs.readFileSync(file+'.js','utf8')});
  await p.evaluate(()=>init());
  const get=async(n,width)=>Buffer.from(await p.evaluate(([n,w])=>{draw(n);let v=screenC;if(w<1920){v=sheet(w,w*9/16);v.getContext('2d').drawImage(screenC,0,0,w,w*9/16)}return v.toDataURL('image/jpeg',.985).split(',')[1]},[n,width]),'base64');
  if(proofs.length){for(let n of proofs.map(Number))fs.writeFileSync(job+n+'.jpg',await get(n,1152)); return}
  let args=['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0'];
  if(job==='train')args.push('-i','rail.wav','-c:a','aac','-b:a','256k','-ar','48000');
  args.push('-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-threads','6','-movflags','+faststart','../four-pilots/'+base+'.mp4');
  const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});const exit=once(ff,'close');
  const start=Date.now();
  for(let i=0;i<frames;i++){const buf=await get(i,1920);if(!ff.stdin.write(buf))await once(ff.stdin,'drain');if(i%40===0)console.log(job,i,Date.now()-start)}
  ff.stdin.end(); const [code]=await exit; if(code)throw Error('encode '+code);console.log('Finished',job,Date.now()-start);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
