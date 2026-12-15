let sea;
function prepare(){
 sea=make(()=>{
 box(0,0,W,H,grad(330,20,740,H,'#145271','#082b4c','#071534','#050e24'));
 glow(307,-100,859,'#63e2efa0');
 for(let i=0;i<24;i++){let x=r(100,2100),s=r(2,181);path('M'+x+' 0h'+s+'l-482 922h-'+s*2+'Z',vert(0,930,'#94efff09','#94efff00'))}
 for(let i=0;i<1800;i++)dot(r(W),r(H),r(.4,1.9),'#87dfef49')
 texture(grainLayer,.9)
 })
}
function jelly(x,y,k,angle,tm,bright){
 let q=sin(tm*2),w=1+.081*q,h=1-.102*q;
 place(x+26*cos(tm),y-38*sin(tm*2-.76)+22*cos(tm),k,k,angle+.044*sin(tm),()=>{
 c.save();c.globalCompositeOperation='lighter';
 const light=bright?'#fe83b6':'#5be7fd',d=bright?'#ad67e7':'#276bdd',pearl=bright?'#ffdfcc':'#cfffff';
 glow(0,7,397,d+'48');glow(0,-96,314,light+'58');
 for(let i=-13;i<=13;i++){
  let p=new Path2D(),a=i*.91,len=339+174*(1+sin(i*5));
  for(let j=0;j<=85;j++){
   let m=j/85;
   p.lineTo(i*16*w*(1-.52*m)+m*(46*sin(9*m-2*tm+a)+41*cos(m*8-tm))+16*sin(24*m-tm+a),m*len)
  }
  path(p,null,vert(0,len,pearl+'65',light+'88',d+'00'),i%3?1.4:3.3)
 }
 for(let i=0;i<7;i++){
  let a=i*2.8,b=(i-3)*25,len=404+117*cos(a);
  for(let j=0;j<86;j++){
   let m=j/86,l=1-m,x=b*(1-m*.24)+38*sin(8*m-tm+a)+28*m*cos(19*m-tm+a),y=m*len-17;
   let w=(11+10*sin(63*m-2*tm+a)+9)*l;
   oval(x,y,w+1,7*l+1,light+'28',.5*cos(23*m+tm+a));
   dot(x+w*.72,y,3*l,pearl+'5f')
  }
 }
 place(0,0,w,h,0,()=>{
  let shape='M-257 4C-259 -136 -160 -243 -8 -248 C143 -257 253 -157 260 1 Q224 38 115 49 Q-116 77 -257 4Z';
  path(shape,vert(-250,48,d+'89',light+'52',d+'12'),light+'bb',4);
  area(shape,()=>{
   glow(-81,-132,230,light+'6e');glow(38,-30,177,d+'95');
   for(let i=-10;i<=10;i++){
    let x=i*25,p='M-11 -246Q'+(x*1.11)+' -169 '+x+' 83';path(p,null,vert(-246,25,pearl+'23',light+'69',pearl+'23'),i%3?2:6)
   }
   for(let j=0;j<300;j++){let a=r(T);dot(cos(a)*244,r(-242,42),r(1,5),pearl+'55')}
   path('M-226 -74Q-179 -228 -32 -226Q-141 -198 -226 -74Z',pearl+'6b')
  });
  oval(0,4,254,59,sun(0,23,262,d+'18',light+'53'));arc(0,-1,1,0,T,pearl,4);
  for(let i=0;i<32;i++){let a=i*T/32;oval(248*cos(a),55*sin(a),19,13+5*sin(5*a+tm*2),light+'56');dot(248*cos(a),55*sin(a)+8,4,pearl+'ce')}
  for(let i=0;i<4;i++)place(0,-70,1,.53,.11,()=>place(0,0,1,1,i*PI*.5,()=>{arc(49,0,34,-2.25,2.25,pearl+'55',11)}))
 });c.restore()
 })
}
function draw(n){
 let a=n*T/180;c.drawImage(sea,0,0);
 withAlpha(.42,()=>{jelly(849,199,.27,.22,a+1,false);jelly(1732,590,.38,-.27,a-.4,false);jelly(130,820,.48,.41,a-2,true)});
 jelly(504,471,.73,.32,a+2,false);withAlpha(.77,()=>jelly(1250,409,1.19,-.27,a,true));
 for(let i=0;i<196;i++){let x=r(W)+19*sin(a+i),y=r(H)+43*cos(a+i);dot(x,y,r(1,4),'#b0f7ff59');if(i%6===0)glow(x,y,13,'#86ebff59')}
}
