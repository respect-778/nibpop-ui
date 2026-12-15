import {writeFileSync} from 'node:fs';

const common = `
const W=1920,H=1080,D=FRAME_COUNT/30,TAU=Math.PI*2;
const c=document.querySelector('canvas'), g=c.getContext('2d');
const v=new URLSearchParams(location.search);
const option=(key,fallback)=>v.get(key)||fallback;
const number=(key,fallback,min,max)=>Math.max(min,Math.min(max,Number(option(key,fallback))||fallback));
const color=(key,fallback)=>/^#[a-f0-9]{6}$/i.test(option(key,fallback))?option(key,fallback):fallback;
const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16));
const mix=(a,b,k)=>'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*k)).join(',')+')';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const gate=(t,a,b)=>ease((t-a)/(b-a));
function rng(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function shape(coords,col){g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill()}
function line(x,y,x2,y2,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}
function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function frame(x,y,w,h,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.strokeRect(x,y,w,h)}
function label(s,x,y,size,col,face='700 1px system-ui',max=W,align='left'){
 g.font=face.replace('1px',size+'px');
 let actual=g.measureText(s).width;
 if(actual>max)g.font=face.replace('1px',size*max/actual+'px');
 g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=col;g.fillText(s,x,y);g.textAlign='left';
}
`;
const timeline = `
let paused=false,origin=performance.now(),time=0,lastFrame=-1;
function display(t,force=false){
 time=LOOP?((t%D)+D)%D:clamp(t,0,D);
 const frame=Math.min(FRAME_COUNT-1,Math.floor(time*30+1e-8));
 if(force||frame!==lastFrame){render(frame/30);c.dataset.frame=String(frame);lastFrame=frame}
}
function tick(now){
 if(!paused){
  display((now-origin)/1000);
  if(!LOOP&&time>=D)paused=true;
 }
 requestAnimationFrame(tick);
}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'){
  e.preventDefault();paused=!paused;
  if(!paused){if(!LOOP&&time>=D)display(0);origin=performance.now()-time*1000}
 }
 if(e.code==='KeyR'){paused=false;origin=performance.now();display(0)}
});
window.preview={seek(t){paused=true;display(t,true)},state(){return{time,paused,frame:Number(c.dataset.frame),duration:D,frameCount:FRAME_COUNT,loop:LOOP}}};
display(0);requestAnimationFrame(tick);
`;
const pages = {
'amber-glint':`
const beam=color('beam','#ff9c64'), hue=rgb(beam), angle=number('angle',-23,-65,-6)*Math.PI/180;
const seeded=rng(24073), dust=Array.from({length:Math.round(number('density',420,40,700))},()=>[
 seeded()*2600-1300,(seeded()+seeded()-1)*140,seeded()*TAU,seeded(),seeded()
]);
function glow(x,y,w,h,alpha){
 g.save();g.translate(x,y);g.scale(w,h);
 let a=g.createRadialGradient(0,0,0,0,0,1);
 a.addColorStop(0,'rgba('+hue+', '+alpha+')');a.addColorStop(.25,'rgba('+hue+', '+alpha*.4+')');a.addColorStop(1,'rgba('+hue+',0)');
 rect(-1,-1,2,2,a);g.restore();
}
function render(t){
 rect(0,0,W,H,'#000000');
 const strength=gate(t,.4,1.65)*(1-gate(t,3.6,4.6));
 if(!strength)return;
 g.save();g.translate(960,548);g.rotate(angle);g.globalCompositeOperation='screen';
 const center=-1300+690*t, offset=280*(t-2);
 glow(center,0,810,65,.36*strength);glow(center,0,570,24,.48*strength);
 g.save();g.rotate(.035);glow(center-offset,0,630,42,.30*strength);glow(center-offset,1,530,8,.74*strength);g.restore();
 glow(center,0,602,3,.95*strength);glow(center,0,195,1.5,.94*strength);
 for(const [x,y,phase,size,level] of dust){
  const p=TAU*t/D+phase, px=x+44*Math.sin(p), py=y+11*Math.cos(p);
  const local=Math.exp(-Math.pow((px-center)/570,2))*(.25+.75*Math.pow(.5+.5*Math.sin(p),2));
  g.globalAlpha=strength*local*(.2+.8*level);
  circle(px,py,.46+size*size*2.45,level>.8?'#fff5cd':beam);
 }
 g.restore();
}
`,
'silk-current':`
const shade=rgb(color('shade','#073e40')), light=rgb(color('light','#ecc29b'));
const amp=number('amplitude',90,20,145), hx=number('highlight',1510,360,1800);
const folds=60;
function surface(x,i,t){
 return 320+.30*x+(i-90)*3.05+amp*(.72*Math.sin(x*.0045+i*.026+TAU*t/D)+.28*Math.sin(x*.0051+i*.046+TAU*t/D*2));
}
function render(t){
 const bg=g.createLinearGradient(0,0,W,H);
 bg.addColorStop(0,'#020d10');bg.addColorStop(.58,'#092127');bg.addColorStop(1,'#24332b');rect(0,0,W,H,bg);
 g.save();
 const cols=80, step=W/cols;
 for(let layer=2;layer>=0;layer--){
  g.save();g.translate(0,layer*110-70);
  g.globalAlpha=[1,.60,.36][layer];
  const ys=Array.from({length:folds},(_,i)=>Array.from({length:cols+1},(_,j)=>surface(j*step,i*3+layer,t+layer*.43)));
  for(let i=0;i<folds;i++){
   g.beginPath();ys[i].forEach((y,j)=>j?g.lineTo(j*step,y):g.moveTo(0,y));
   const grad=g.createLinearGradient(0,0,W,0);
   for(let j=0;j<=8;j++){
    const x=W*j/8,y=ys[i][j*10],prior=ys[Math.max(0,i-1)][j*10];
    const ridge=clamp(1-Math.abs((y-prior)/3-1)/4);
    const spot=Math.exp(-Math.pow((x-hx)/490,2));
    const edge=Math.pow(Math.sin(Math.PI*(i+.5)/folds),.38);
    const value=(.08+.83*spot*Math.pow(ridge,2.4))*edge*(i%5===0?.8:1);
    grad.addColorStop(j/8,mix(shade,light,value));
   }
   g.strokeStyle=grad;g.lineWidth=4.1;g.stroke();
  }
  g.restore();
 }
 const veil=g.createLinearGradient(0,0,W,0);veil.addColorStop(0,'#020b0de8');veil.addColorStop(.55,'#020b0d32');veil.addColorStop(1,'#00000000');rect(0,0,W,H,veil);
 g.restore();
}
`,
'violet-spectrum':`
const low=rgb(color('low','#7456d8')), high=rgb(color('high','#f4b8dd'));
const columns=Math.round(number('columns',45,21,65)), beats=Math.round(number('beats',10,2,18)), caption=option('label','SUBHARMONIC TEST PATTERN');
const left=141, right=1779, mid=534;
function render(t){
 const bg=g.createRadialGradient(960,500,80,960,500,1000);
 bg.addColorStop(0,'#241139');bg.addColorStop(1,'#0d0719');rect(0,0,W,H,bg);
 for(let x=120;x<=1800;x+=48)line(x,124,x,930,'#ceb6ff13');
 for(let y=126;y<=930;y+=48)line(120,y,1800,y,'#ceb6ff13');
 frame(120,126,1680,804,'#e5e1f4a0',2);line(120,mid,1800,mid,'#e5e1f4a4',2);
 for(let i=0;i<=8;i++){
  let y=mid+(i-4)*86;line(119,y,135,y,'#f2e6ffaf',2);line(1785,y,1801,y,'#f2e6ffaf',2);
 }
 const step=(right-left)/columns;
 for(let i=0;i<columns;i++){
  const u=Math.abs((i+.5)/columns*2-1);
  const cap=10+Math.floor(7*Math.pow(1-u,.60));
  const slow=Math.pow(.5+.5*Math.cos(TAU*beats*t/D),1.45);
  const wings=.5+.5*Math.sin(TAU*(beats+4)*t/D+i*.77);
  const moving=.5+.5*Math.cos(TAU*3*t/D-i*.43);
  const value=cap*(.19+.4*slow*(1-u)+.28*wings*u+.32*moving*(.2+.8*u));
  for(let j=0;j<cap;j++){
   let level=ease((value-j+.32)/1.1);
   if(level<.02)continue;
   let y=12+j*17;
   g.globalAlpha=.18+.82*level;
   const ink=mix(low,high,Math.pow(j/16,.73));
   let x=left+i*step+step*.12;
   rect(x,mid-y-9,step*.76,9,ink);rect(x,mid+y,step*.76,9,ink);
  }
 }
 g.globalAlpha=1;
 label(caption,960,1000,27,'#eee2fc','650 1px monospace',1480,'center');
}
`,
'cobalt-cut':`
const bg=color('base','#101e39'), blue=color('blue','#526dff'), lime=color('lime','#eac956'), milk=color('white','#f5f4ea');
const words=[option('first','COASTAL'),option('second','OBSERVATIONS')], sub=option('sub','AN ATLAS OF SHORELINE SOUND');
function reveal(t,delay,x,y,w,h,dx,dy,draw){
 const p=gate(t,.20+delay,1.03+delay);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate((1-p)*dx,(1-p)*dy);draw();g.restore();
}
function render(t){
 rect(0,0,W,H,bg);
 reveal(t,0,0,0,1470,260,-1500,0,()=>shape([[0,0],[1470,0],[1370,249],[0,188]],blue));
 reveal(t,.06,1370,0,550,1080,640,0,()=>shape([[1470,0],[1920,0],[1920,1080],[1370,1080]],blue));
 reveal(t,.12,1290,320,630,650,0,700,()=>{
  g.beginPath();g.moveTo(1920,341);g.arc(1920,341,600,Math.PI*.5,Math.PI);g.closePath();g.fillStyle=lime;g.fill();
 });
 reveal(t,.18,0,840,1920,240,0,270,()=>{
  shape([[0,981],[1920,844],[1920,1080],[0,1080]],milk);
  g.save();g.translate(0,981);g.transform(1,-.071,0,1,0,0);
  for(let j=0;j<2;j++)for(let i=0;i<31;i++)if((i+j)%2===0)rect(i*64,j*54,64,54,bg);
  g.restore();
 });
 reveal(t,.27,0,744,1180,101,-1220,0,()=>shape([[0,831],[1130,744],[1180,798],[0,844]],lime));
 words.forEach((word,i)=>{
  const p=gate(t,1+i*.16,1.64+i*.16), y=479+i*179;
  g.save();g.beginPath();g.rect(115,y-159,1110,174);g.clip();
  label(word,125,y+(1-p)*182,190,milk,'950 1px Arial',1090);g.restore();
 });
 const a=gate(t,1.4,1.8);g.globalAlpha=a;label(sub,134,729,27,milk,'700 1px monospace',1030);g.globalAlpha=1;
 const p=gate(t,D-.8,D), reverse=option('sweep','right')==='left';
 if(p){g.save();if(reverse){g.translate(W,0);g.scale(-1,1)}const x=W+260-(W+520)*p;shape([[x+260,0],[2600,0],[2600,H],[x,H]],blue);g.restore()}
}
`,
'chapter-fold':`
const paper=color('paper','#e9e5db'), ink=color('ink','#242e2d'), red=color('accent','#a14b63');
const chapters=[option('first','THE LONG'),option('second','RETURN')];
const page=option('number','07'), series=option('subtitle','WALKING BACK FROM THE EDGE');
const grain=rng(78342), marks=Array.from({length:4800},()=>[grain()*W,grain()*H,grain()*4+.2,grain()*.09]);
function render(t){
 rect(0,0,W,H,paper);
 for(const [x,y,l,a] of marks)line(x,y,x+l,y+l*.22,'rgba(53,39,31,'+a+')');
 const a=gate(t,.25,.94), b=gate(t,.56,1.25);
 for(const [i,p] of [a,b].entries()){
  const y=433+i*199;
  g.save();g.beginPath();g.rect(124,y-187,1060,191*p);g.clip();
  label(chapters[i],131,y,186,ink,'900 1px Georgia',1040);g.restore();
  if(p>0&&p<1){const bottom=y-187+191*p;shape([[124,bottom-17],[1181,bottom-17],[1162,bottom+12],[124,bottom+12]],'#78706639');line(124,bottom-17,1181,bottom-17,'#fcfaf1b0',2)}
 }
 const p=gate(t,.75,1.65);
 if(p){
  g.save();g.translate(1280,0);g.scale(.04+.96*p,1);g.globalAlpha=.3+.7*p;
  label(page,0,695,470,red,'700 1px Georgia',510);g.restore();
  if(p<1)line(1280+520*p,296,1280+520*p,699,'#3b2e2844',2);
 }
 line(131,815,1790,815,ink,3);line(131,930,1790,930,ink,1);
 label(series,133,886,32,ink,'700 1px Georgia',1210);
 label(page,1788,886,29,red,'700 1px monospace',170,'right');
 const fold=gate(t,4.35,D);
 if(fold){
  const x=W-(W+200)*fold;
  shape([[x+160*(1-fold),0],[W,0],[W,H],[x,H]],red);
  shape([[x+160*(1-fold),0],[x+210*(1-fold),0],[x+72*(1-fold),H],[x,H]],'#1c131b30');
 }
}
`,
'tracking-lock':`
const base=color('base','#101d34'), green=color('trace','#87d9ec'), title=option('title','DRIFT VECTOR ACQUISITION'), coord=option('coordinate','X +128.040   Y −44.910'), reverse=option('scan','cw')==='ccw'?-1:1;
const Cx=638,Cy=559,R=326;
function polar(r,a){return[Cx+r*Math.cos(a),Cy+r*Math.sin(a)]}
function arc(r,a,b,col,w){g.beginPath();g.arc(Cx,Cy,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function corner(x,y,sx,sy,L){
 line(x,y,x+sx*L,y,green,3);line(x,y,x,y+sy*L,green,3);
}
function render(t){
 rect(0,0,W,H,base);
 for(let x=64;x<W;x+=48)line(x,94,x,982,green+'18');
 for(let y=94;y<982;y+=48)line(64,y,1856,y,green+'18');
 label(title,226,154,27,green,'700 1px monospace',1430);
 const scan=reverse*t/D*TAU-Math.PI/2;
 for(let i=0;i<56;i++){
  let a=scan-reverse*i*.014;
  g.beginPath();g.moveTo(Cx,Cy);g.arc(Cx,Cy,R,a,a+.025);g.closePath();g.fillStyle=green+Math.round(46*(1-i/56)).toString(16).padStart(2,'0');g.fill();
 }
 for(const r of [166,250,326,346])arc(r,0,TAU,green+'36',2);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  arc(R,a+.017,a+TAU/12-.017,green+(i%3===0?'db':'5e'),7);
  const [x,y]=polar(282,a);
  label(String(i*30).padStart(3,'0'),x,y+6,15,green,'600 1px monospace',60,'center');
 }
 for(let i=0;i<120;i++){const a=i/120*TAU;line(...polar(i%5===0?351:355,a),...polar(365,a),green+(i%5===0?'c0':'58'),i%5===0?2:1)}
 line(Cx-325,Cy,Cx+325,Cy,green+'60');line(Cx,Cy-325,Cx,Cy+325,green+'60');
 const [ex,ey]=polar(R,scan);line(Cx,Cy,ex,ey,green+'a0',2);
 const tx=Cx+105*Math.cos(TAU*t/D),ty=Cy+73*Math.sin(TAU*t/D*2);
 frame(tx-25,ty-25,50,50,green,3);circle(tx,ty,4,green);
 for(const sx of [-1,1])for(const sy of [-1,1])corner(Cx+sx*230,Cy+sy*230,-sx,-sy,38);
 frame(1128,286,620,514,green+'92',2);label(coord,1165,745,29,green,'600 1px monospace',543);
 for(let row=0;row<3;row++){
  let y=375+row*112;
  line(1165,y,1713,y,green+'46');
  g.beginPath();
  for(let j=0;j<=132;j++){
   let x=1165+j*4;
   let a=TAU*j/132,b=TAU*t/D;
   let v=.67*Math.sin((3+row)*a+(row+1)*b)+.29*Math.sin(11*a-2*b+row);
   j?g.lineTo(x,y+32*v):g.moveTo(x,y+32*v);
  }
  g.strokeStyle=green;g.lineWidth=2;g.stroke();
 }
}
`,
'halftone-snap':`
const yellow=color('warm','#f3b842'), pink=color('pink','#e65398'), ink=color('ink','#181728');
const wording=option('word','WHIPLASH'), pitch=number('spacing',17,9,35), mirror=option('entry','left')==='right';
function dots(x,y,w,h,angle,spacing,radius,col){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+w/2,y+h/2);g.rotate(angle);
 g.fillStyle=col;g.beginPath();
 const span=Math.ceil(Math.hypot(w,h)/spacing/2)+1;
 for(let j=-span;j<=span;j++)for(let i=-span;i<=span;i++){
  const px=i*spacing+(j%2)*spacing/2,py=j*spacing;
  g.moveTo(px+radius,py);g.arc(px,py,radius,0,TAU);
 }
 g.fill();g.restore();
}
function render(t){
 rect(0,0,W,H,yellow);
 const p=gate(t,.1,.9);
 g.save();if(mirror){g.translate(W,0);g.scale(-1,1)}
 g.translate(-W*(1-p),0);
 shape([[0,0],[1510,0],[786,H],[0,H]],ink);
 shape([[0,0],[1180,0],[465,H],[0,H]],pink);
 g.restore();
 const grow=gate(t,2.4,3.8);
 dots(0,0,485,350,.23,pitch,(2.2+2.8*grow)*pitch/17,ink+'b0');
 dots(1435,736,485,344,-.35,pitch*.94,(2.6+2.9*grow)*pitch/17,ink+'bc');
 g.save();g.globalAlpha=p;
 for(let i=0;i<24;i++){
  const a=TAU*i/24+.051;
  const r=445+(i%4)*42, end=1230+(i%3)*90;
  shape([[960+r*Math.cos(a),538+.67*r*Math.sin(a)],[960+end*Math.cos(a-.012),538+.67*end*Math.sin(a-.012)],[960+end*Math.cos(a+.014),538+.67*end*Math.sin(a+.014)]],i%4===0?pink:ink);
 }
 g.restore();
 const plate=gate(t,.75,1.7);
 if(plate){
  g.save();g.translate(958,560+510*(1-plate));g.rotate((-12+8*plate)*Math.PI/180);g.globalAlpha=gate(t,.75,1.01);
  shape([[-582,-159],[611,-159],[552,192],[-633,192]],ink);
  const panel=[[-586,-180],[586,-180],[520,160],[-650,160]];
  shape(panel,ink);g.save();g.scale(.972,.925);shape(panel,yellow);g.restore();
  label(wording,-22,52,198,ink,'950 1px Arial',1002,'center');g.restore();
 }
 const sweep=gate(t,D-.5,D);
 if(sweep){
  const x=-120+(W+360)*sweep;
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(x+110,0);g.lineTo(x-110,H);g.lineTo(0,H);g.clip();
  rect(0,0,W,H,yellow);dots(0,0,W,H,.12,pitch,.15*pitch,ink+'ae');g.restore();
 }
}
`
};

const clips={'cobalt-cut':144,'chapter-fold':150,'halftone-snap':126};
const selected=process.argv.slice(2);
for(const [id,script] of Object.entries(pages)){
 if(selected.length&&!selected.includes(id))continue;
 const timing='const FRAME_COUNT='+(clips[id]??150)+',LOOP='+(!clips[id])+';\n';
 const html='<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+id+'</title>\n<style>html,body{margin:0;background:#000;display:grid;place-items:center;height:100%;overflow:hidden}canvas{display:block;width:min(100vw,177.7778vh);height:auto;aspect-ratio:16/9}</style>\n<canvas width="1920" height="1080" aria-label="'+id+'"></canvas><script>\n'+timing+common+script+timeline+'\n</script></html>\n';
 writeFileSync(new URL(id+'.html',import.meta.url),html);
}
