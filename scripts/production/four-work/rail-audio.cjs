const fs = require("node:fs");
const approach=require('./approach');
const sr=48000,N=6*sr,tau=Math.PI*2,{sin,cos,exp,min,max,sqrt,pow}=Math;
let sd=14609;function rand(){sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/2147483648-1}
const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
function layer(n){return [new Float64Array(n),new Float64Array(n)]}
const air=layer(3*sr),rail=layer(sr*3.4),master=layer(N)
function noiseBand(len,a,b){
 const out=new Float64Array(len);let lo=0,hi=0,sum=0;
 const u=1-exp(-a*tau/sr),v=1-exp(-b*tau/sr);
 for(let i=0;i<len;i++){const z=rand();lo+=(z-lo)*u;hi+=(z-hi)*v;out[i]=hi-lo;sum+=out[i]*out[i]}
 const norm=sqrt(len/sum);for(let i=0;i<len;i++)out[i]*=norm;return out
}
function chirp(t0,n,f0,f1,f2,vol,p){
 const a=Math.round(t0*sr);let phase=0;
 for(let j=0;j<n*sr;j++){
 const t=j/sr,u=t/n;phase+=tau*(f0+(f1-f0)*u+f2*sin(u*3.14159)+17*sin(73*t))/sr;
 let x=vol*(sin(phase)+.066*sin(2.02*phase))*pow(Math.sin(Math.PI*u),1.5);
 for(let k=0;k<2;k++)air[k][j+a]+=x*sqrt(k?p:1-p)
 }
}
for(let [t,f,g,p] of [[.16,2220,3650,.26],[1.42,1970,3140,.72],[2.14,2750,3680,.6]]){
 chirp(t,.126,f,g,180,.053,p);chirp(t+.143,.107,g-180,f+420,610,.057,p);chirp(t+.29,.17,f+245,g-103,944,.039,p);chirp(t+.472,.087,g-50,f,212,.05,p);
}
function ringing(lane,sec,freq,duration,level){for(let k=0;k<2;k++)for(let i=0;i<duration*sr&&i+Math.round(sec*sr)<lane[k].length;i++){let t=i/sr;lane[k][i+Math.round(sec*sr)]+=level*sin(tau*t*(freq+k*1.3))*exp(-5.2*t/duration)*smooth(t/.004)}}
for(let [s,f] of [[.875,1231],[1.075,1643]])for(let a of [1,2.735,5.04])ringing(air,s,f*a,1.62,.029/a);
const wheels=[355,563,2867,3075].map(off=>approach.wheelTime(off)-2.6).filter(t=>t>=0&&t<3.4);
console.log('Joint impacts',wheels.map(x=>(x+2.6).toFixed(4)));
let rum=noiseBand(rail[0].length,41,174),growl=noiseBand(rail[0].length,172,620);
for(let k=0;k<2;k++){
 const wood=noiseBand(air[k].length,80,420),hiss=noiseBand(air[k].length,340,3200);
 for(let i=0;i<air[k].length;i++){let t=i/sr;air[k][i]+=wood[i]*.005+hiss[i]*(.005+.003*sin(t*4.39+k))+.003*sin(50*tau*t);}
 let len=rail[k].length,rush=noiseBand(len,460,4120),body=noiseBand(len,80,455);
 let p=0,wh=0,wh2=0,brake=0,slide=0;
 for(let i=0;i<len;i++){
 const t=i/sr,clock=t+2.6,q=(960-approach.x(clock))/1210;
 const v=approach.speed(clock),panning=.88+(k?-1:1)*Math.tanh(q*3)*.19;
 const wind=(.37+.62*smooth(t/.9))*(.065+.935*min(1,pow(v,.75)));
 let z=(rum[i]*.061+body[i]*.032+growl[i]*.015+rush[i]*.036)*wind*(1+.14*sin(t*47.1));
 p+=tau*(51+41*v-4.7*Math.tanh(q*6)+.5*sin(17*t))/sr;
 z+=wind*(.056*sin(p)+.022*sin(2*p)+.014*sin(2.975*p)+.009*sin(8.71*p)+.008*sin(11.67*p));
 let freq=343-15*Math.tanh(q*6)+1.2*sin(t*48)+.1*k;
 wh+=tau*freq/sr;wh2+=tau*freq*1.247/sr;
 let steam=smooth((t-.005)/.06)*(.74+.25*smooth((t-.27)/.1))*(1-smooth((t-.56)/.34));
 z+=steam*(.093*sin(wh)+.076*sin(wh2)+.041*sin(wh*2)+.029*sin(wh2*2)+.015*sin(wh*3)+.01*sin(wh2*4)+.012*rush[i]);
 z+=.132*exp(-q*q*12)*v*(rum[i]*.41+.27*rush[i]);
 // Faint brake whine and short pneumatic release, then the door latch and rollers.
 const stop=clock-approach.stop;
 brake+=tau*(680+280*v+5*sin(46*t))/sr;
 z+=smooth((stop+1.23)/.8)*smooth(-stop/.24)*(.018*sin(brake)+.006*sin(brake*2.018)+.012*rush[i]);
 z+=smooth((stop+.24)/.078)*exp(-max(0,stop+.15)*7)*(.05*rush[i]+.02*growl[i]);
 const travel=(clock-approach.open)/(approach.opened-approach.open);
 const opening=travel>=0&&travel<=1?sin(Math.PI*travel):0;
 slide+=tau*(156+87*opening)/sr;
 z+=opening*(.031*body[i]+.013*rush[i]+.012*sin(slide)+.008*sin(slide*2.01));
 for(let when of [approach.unlock,approach.opened]){
   const gap=clock-when;
   if(gap>=0)z+=smooth(gap/.002)*(.09*body[i]*exp(-gap*48)+.093*sin(tau*191*gap)*exp(-gap*34)+.043*sin(tau*566*gap)*exp(-gap*61));
 }
 z+=.006*hiss[i%hiss.length]*smooth((clock-4.5)/.72);
 for(let when of wheels){
 const u=t-when; if(u>=0&&u<.37){
 z+=smooth(u/.0025)*(.171*sin(tau*(129*u-78*u*u))*exp(-u*28)+(.104*body[i]+.059*rush[i])*exp(-u*58)+.069*sin(tau*659*u)*exp(-u*44)+.04*sin(tau*u*1170.8)*exp(-u*20));
 }
 }
 rail[k][i]=z*panning;
 }
 for(let a of [air[k],rail[k]]){
  const dry=a.slice();
  for(let i=0;i<a.length;i++)for(const [l,b] of [[.033,.135],[.081,.1],[.122,.089],[.204,.063],[.272,.047]]){
    let j=i-Math.round((l+.0017*k)*sr);if(j>=0)a[i]+=b*dry[j]
  }
 }
 for(let i=0;i<N;i++){
 const t=i/sr,x=max(0,min(1,(t-2.6)/.1)),j=i-124800;
 const a=i<air[k].length?air[k][i]:0,b=j<0?0:rail[k][j];
 master[k][i]=Math.tanh(1.46*(a*cos(x*Math.PI/2)+b*sin(x*Math.PI/2)))*smooth(t/.048)*smooth((6-t)/.28)
 }
}
function wav(name,tr){
 let n=tr[0].length,peak=0;
 for(const a of tr)for(let x of a)peak=max(peak,Math.abs(x));
 let buf=Buffer.alloc(44+n*6);buf.write("RIFF");buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(sr,24);buf.writeUInt32LE(sr*6,28);buf.writeUInt16LE(6,32);buf.writeUInt16LE(24,34);buf.write('data',36);buf.writeUInt32LE(n*6,40);
 for(let i=0;i<n;i++)for(let ch=0;ch<2;ch++)buf.writeIntLE(Math.round(8388607*tr[ch][i]*.807/peak),44+6*i+3*ch,3);
 fs.writeFileSync(name+'.wav',buf);
}
wav('rail',master);wav('carriage-ref',rail);wav('platform-ref',air);
