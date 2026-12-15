const W=1920,H=1080,PI=Math.PI,T=PI*2,{cos,sin,sqrt,abs,pow,max,min,floor}=Math;
function sheet(w=W,h=H){const v=document.createElement('canvas');v.width=w;v.height=h;return v}
const screenC=sheet(),main=screenC.getContext('2d',{alpha:false});let c=main;
let seed=42;
function r(a=1,b){seed=(Math.imul(1664525,seed)+1013904223)>>>0;let v=seed/4294967296;return b===undefined?a*v:a+(b-a)*v}
const pick=a=>a[floor(r(a.length))];
function stops(g,v){v.forEach((x,i)=>g.addColorStop(i/(v.length-1),x));return g}
const grad=(x,y,u,v,...s)=>stops(c.createLinearGradient(x,y,u,v),s);
const sun=(x,y,size,...s)=>stops(c.createRadialGradient(x,y,0,x,y,size),s);
const vert=(y,z,...colors)=>grad(0,y,0,z,...colors);
function box(x,y,w,h,f,d=0){c.fillStyle=f;if(!d)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,d);c.fill()}}
function oval(x,y,w,h,f,a=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fill()}
function dot(x,y,w,f){oval(x,y,w,w,f)}
function glow(x,y,w,f){dot(x,y,w,sun(x,y,w,f,f.slice(0,7)+'00'))}
function path(p,f,s,d=2){p=typeof p==='string'?new Path2D(p):p;if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=d;c.lineCap=c.lineJoin='round';c.stroke(p)}return p}
function line(x,y,u,v,s,d=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineCap='round';c.lineWidth=d;c.strokeStyle=s;c.stroke()}
function place(x,y,w,h,a,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);draw();c.restore()}
function area(p,draw){c.save();c.clip(typeof p==='string'?new Path2D(p):p);draw();c.restore()}
function make(draw,k=1){const canvas=sheet(W*k,H*k),old=c;c=canvas.getContext('2d');c.scale(k,k);draw();c=old;return canvas}
function grain(w=480,h=360,amp=30){let v=sheet(w,h),g=v.getContext('2d'),pixels=g.createImageData(w,h),b=pixels.data;for(let i=0;i<b.length;i+=4){let x=r(255);b[i]=b[i+1]=b[i+2]=x;b[i+3]=r(amp)}g.putImageData(pixels,0,0);return v}
function texture(v,op=1){c.save();c.globalCompositeOperation='overlay';c.globalAlpha=op;c.fillStyle=c.createPattern(v,'repeat');c.fillRect(0,0,W,H);c.restore()}
function star(x,y,m,f){place(x,y,m,m,0,()=>path('M0 -1 Q.06 -.1 .78 0 Q.06 .1 0 1 Q-.06 .1 -.78 0 Q-.06 -.1 0 -1',f))}
function mount(y,amp,col,fr=0.008,p=0){let h=new Path2D();h.moveTo(-1,H);for(let x=-1;x<=W+2;x+=2){let t=x*fr+p;h.lineTo(x,y+amp*(sin(t)*.55+sin(t*2.1)*.19+cos(t*3.9)*.17+sin(t*8.2)*.07+sin(t*19)*.032)+r(-2,2))}h.lineTo(W+3,H);path(h,col)}
