// Local sound-on editing test, timeline and effects are aligned to output frames.
const {spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const shots=[
 ['duneflight',20,79],['moonrise',6,150],['jellyfall',32,71],
 ['velo',28,79],['silkpress',22,121],['twinspin',24,100],
 ['motion/halftone-snap',0,71],['ripplecut',17,106],['habitat',6,123]
];
const score=[['tide-station',0,300,0,-4],['catwalk-cut',300,300,0,-4],['pixel-commute',600,300,0,-5]];
const fx=[
 ['camera-undersweep',79,-7],['flash-thread',154,-14],['whip-cut',300,-1],['caption-tap',314,-1],['caption-tap',362,-1],
 ['whip-cut',405,-6],['whip-cut',474,-6],['magnet-splice',551,0],
 ['reveal-hold',600,-2],['caption-tap',690,0],['whip-cut',747,-6],['caption-tap',807,1],['reel-afterglow',869,-3]
];
let args=['-v','error','-y'],parts=[],i=0,count=0;
const clips=[],mix=[];
for(const [id,start,length] of shots){
 args.push('-threads','3','-i',id+'.mp4');
 parts.push('['+i+':v]trim=start_frame='+start+':end_frame='+(start+length)+',setpts=PTS-STARTPTS,scale=1280:720:flags=lanczos,setsar=1,format=yuv420p[v'+i+']');
 count+=length;clips.push('[v'+i+']');i++
}
assert.equal(count,900);
parts.push(clips.join('')+'concat=n='+shots.length+':v=1:a=0,fade=t=in:d=0.16,fade=t=out:st=29.6:d=0.4[v]');
for(let [id,frame,length,from,gain] of score){
 args.push('-i','audio/'+id+'.wav');let len=length/30;
 parts.push('['+i+':a]atrim=start='+from+':duration='+len+',asetpts=PTS-STARTPTS,afade=in:d=0.045,afade=out:st='+(len-(frame===600?1.15:.35))+':d='+(frame===600?1.15:.35)+',volume='+gain+'dB,adelay='+(frame*1600)+'S:all=1[a'+i+']');
 mix.push('[a'+i+']');i++
}
for(let [id,frame,gain] of fx){
 args.push('-i','audio/'+id+'.wav');let pos=require('./audio/index.json').find(r=>r.id===id).sync.at;
 parts.push('['+i+':a]volume='+gain+'dB,adelay='+(frame*1600-Math.round(pos*48000))+'S:all=1[a'+i+']');
 mix.push('[a'+i+']');i++
}
parts.push(mix.join('')+'amix=inputs='+mix.length+':normalize=0:duration=longest,alimiter=limit=0.83:level=0:latency=1,afade=out:st=29.58:d=0.42,atrim=duration=30[a]');
args.push('-filter_complex_threads','4','-filter_complex',parts.join(';'),'-map','[v]','-map','[a]','-c:v','libx264','-threads','4','-crf','17','-preset','fast','-r','30','-c:a','aac','-ar','48000','-b:a','192k','-movflags','faststart','Nibpop-30s.mp4');
const r=spawnSync('ffmpeg',args,{stdio:'inherit'});assert.equal(r.status,0)
