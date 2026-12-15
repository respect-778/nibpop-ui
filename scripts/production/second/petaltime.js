let base,head;
const grape='#493776',lime='#c6f777';
function prepare(){
 base=make(()=>{
 box(0,0,W,H,grad(100,0,757,1460,'#f6eeff','#e7d9ff','#c7acf5'));
 label('TAKE A BREAK',540,125,65,grape,'spin',840,'center',-2);
 // Concave track.
 cast(-5,-7,13,'#ffffffb8',()=>dot(540,574,369,'#b8a1de'));
 cast(5,11,19,'#5d379536',()=>dot(540,574,367,vert(204,948,'#ad8ace','#f5e9ff')));
 dot(540,574,360,vert(217,930,'#9270c6','#bb9cde','#d6bffa'));
 dot(540,574,329,'#eee0ff');
 dot(540,574,325,vert(246,899,'#dac0ef','#eadbff','#dfc6fa'));
 for(let j=0;j<60;j++)place(540,574,1,1,j*T/60,()=>dot(0,-344,j%5?2.6:5,'#f9e9ff'));
 for(const [x,y,z] of [[116,253,21],[966,782,35],[74,705,28],[901,198,11],[208,965,12],[859,1006,14]]){
  cast(3,7,11,'#734cab40',()=>dot(x,y,z,sun(x-.28*z,y-.41*z,z*1.42,'#fffcff','#e7d1ff','#ba90ed')))
 }
 texture(grainLayer,.31)
 });
 head=make(()=>{
 place(540,574,1,1,0,()=>{
  for(let k=0;k<9;k++)place(0,0,1,1,T*k/9,()=>{
   const light=sin(T*k/9+.65);
   oval(0,-181,89,113,vert(-286,-80,'#ed6999','#da5a87','#c9558a'));
   oval(0,-189,89,110,sun(-46*light,-239,177,'#ffe1e9','#ffacce','#ff7ca8','#db568f'));
   glow(-37*light,-256,44,'#ffefee82');
  });
  cast(2,9,24,'#8c295784',()=>dot(0,0,154,sun(-51,-72,227,'#fff6af','#ffdf63','#ffbd31','#f4922f')));
  arc(0,0,146,3.7,4.64,'#ffffbf8a',6);
  for(let x of [-87,87])place(x,26,1,.62,0,()=>glow(0,0,39,'#ff6d4bd9'))
 })
 })
}
function draw(n){
 const t=n/30,p=step(t,1,4),running=t>=1&&t<4,done=t>=4,press=sin(PI*step(t,.93,1.15));
 const u=step(t,4,4.73),bounce=sin(PI*u),rise=53*bounce,breath=running?sin(p*T*2):0;
 let size=.87+.038*breath+.06*bounce,turn=.052*sin(T*t/3);
 c.drawImage(base,0,0);
 if(p>0){
  arc(540,574,344,-PI/2,-PI/2+T*p,'#729f40',31);
  arc(540,572,344,-PI/2,-PI/2+T*p,vert(227,914,'#e4ff92','#b7f460','#a3e868'),27);
  dot(540+344*sin(p*T),572-344*cos(p*T),12,'#f5ffd1')
 }
 place(540,592-rise*.4,1,.88,0,()=>glow(0,0,335,'#793b99c7'));
 place(540,574-rise,size,size,turn,()=>{
  c.drawImage(head,-540,-574);
  for(let x of [-61,61]){
   if(running)path('M'+(x-23)+' -15 q23 27 46 0',null,'#532639',11);
   else{oval(x,-14,13,24,'#492337');dot(x-3,-24,4,'#ffefcb')}
  }
  if(done){path('M-42 24Q-40 108 17 84Q41 76 42 24Q0 31 -42 24Z','#522038');path('M-25 68Q0 43 25 68Q5 101 -25 68Z','#ff787c')}
  else path('M-23 34Q0 56 23 34',null,'#582734',10)
 });
 if(done)for(let i=0;i<10;i++){
  let a=T*i/10+.22,z=step(t,4+(i%3)*.06,5.1+(i%3)*.06),rr=247+186*out(z,0,1),d=sin(PI*z);
  if(d>0)place(540+rr*cos(a),557+rr*sin(a),d,d,z*.78,()=>{star(0,0,28+8*(i%2),'#ffad31');star(-3,-4,23+8*(i%2),'#fff384')})
 }
 label('00:0'+Math.ceil(3-3*p),540,1100,161,grape,'spin',760,'center',-6);
 cast(2,12,18,'#82559556',()=>box(271,1169,538,129,'#789d4c',70));
 box(271,1158+press*10,538,128,vert(1158,1291,'#edffae',lime,'#ade95c'),70);
 label(done?'Again':running?'Breathe':'Start',540,1242+press*10,52,'#334721','spin',740,'center',-1);
 let f=1-smooth(t,.5,1);
 pointer(676+185*f,1238-128*f,t,.46,1.12,press)
}
