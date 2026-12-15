let job,grainLayer;
async function setup(id){
 job=id;
 for(let [name,file,weight] of [['spin','unbounded','100 900'],['ink','archivo','100 900'],['ser','fraunces','100 900'],['mono','ibmplexmono','500'],['tall','bebasneue','400']]){
 const face=new FontFace(name,'url(./fonts/'+file+'.ttf)',{weight});document.fonts.add(await face.load())}
 grainLayer=grain(450,445,30);if(typeof prepare==='function')prepare()
}
const clamp=t=>max(0,min(1,t)),step=(t,a,b)=>clamp((t-a)/(b-a)),smooth=(t,a,b)=>{let x=step(t,a,b);return x*x*(3-2*x)},out=(t,a,b)=>1-pow(1-step(t,a,b),4),inside=(t,a,b)=>{let x=step(t,a,b)-1;return 1+2.4*x**3+1.4*x**2};
const paper='#f7f6ed',ink='#181713';
function label(s,x,y,size,f=ink,font='ink',weight=600,align='left',spacing=0,maxw=2000){
 c.save();c.font=weight+' '+size+'px '+font;c.letterSpacing=spacing+'px';c.textAlign=align;c.fillStyle=f;c.fillText(s,x,y,maxw);c.restore()
}
function tag(s,x,y,size=20,f=ink,align='left'){label(s,x,y,size,f,'mono',500,align)}
function outline(x,y,w,h,d,f,s,b=4){let p=new Path2D();p.roundRect(x,y,w,h,d);return path(p,f,s,b)}
function burst(x,y,rad,z,f,s,d=5){
 let p=new Path2D();for(let i=0;i<z*2;i++){let a=PI*i/z,v=i%2?rad*.79:rad;p.lineTo(x+v*cos(a),y+v*sin(a))}p.closePath();return path(p,f,s,d)
}
function cursor(x,y,k=1){place(x,y,k,k,-.189,()=>{path('M0 0 L9 71 L24 55 L38 84 L52 77 L39 50 L66 49Z','#fff',ink,5)})}
function arrow(x,y,s,f,angle=0){place(x,y,s,s,angle,()=>path('M-20 0H19 L2 -17 M19 0 L2 17',null,f,4))}
function crop(x,y,w,h,fn){let p=new Path2D();p.rect(x,y,w,h);area(p,fn)}
function withAlpha(a,fn){c.save();c.globalAlpha=clamp(a);fn();c.restore()}
