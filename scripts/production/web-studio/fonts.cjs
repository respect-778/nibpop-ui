const fs=require('fs'),crypto=require('crypto'),https=require('https');
const expected={
  "archivo": "0e094a7d3c7c4c25cf1310c4b30014f1dae9332220b1c2c88f4fa996f0b05053",
  "bebasneue": "08e4623805102d819f58601e46e345648846075e363b2ceb23313c2d1c83ec73",
  "fraunces": "177ff6c0f14e5550a3c624247cd1189611d4eb65d000b14944c63d967958abbb",
  "ibmplexmono": "a9b4c49bb299e05b5f6c481e7fb5e78943d2793249a0c8874ab574a2d1ea6755",
  "unbounded": "323b511be380c8d474ef030686b71aedde501f8d9cd46da558b7c40454372c3f"
};
async function get(url){return new Promise((resolve,reject)=>{const req=https.get(url,res=>{if(res.statusCode!==200){reject(new Error(res.statusCode+url));res.resume();return}const parts=[];res.on('data',b=>parts.push(b));res.on('end',()=>resolve(Buffer.concat(parts)))});req.on('error',reject);req.setTimeout(15000,()=>req.destroy(Error('timeout')))})}
(async()=>{
fs.mkdirSync('fonts',{recursive:true});
const files=['unbounded:Unbounded[wght]','fraunces:Fraunces[SOFT,WONK,opsz,wght]','ibmplexmono:IBMPlexMono-Medium','archivo:Archivo[wdth,wght]','bebasneue:BebasNeue-Regular'];
await Promise.all(files.map(async item=>{
let [name,src]=item.split(':'),base='https://raw.githubusercontent.com/google/fonts/main/ofl/'+name+'/';
const b=await get(base+encodeURIComponent(src)+'.ttf');
if(crypto.createHash('sha256').update(b).digest('hex')!==expected[name])throw Error(name+' font changed; check the new font and license before updating');
const license=await get(base+'OFL.txt');if(!license.toString().includes('SIL Open Font License'))throw Error('license');
fs.writeFileSync('fonts/'+name+'.ttf',b);fs.writeFileSync('fonts/'+name+'-OFL.txt',license);
console.log(name,b.length,crypto.createHash('sha256').update(b).digest('hex'))
}))
})().catch(e=>{console.error(e.message);process.exitCode=1});
