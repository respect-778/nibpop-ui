let panorama;
function coral(x,y,k,color,angle=0,depth=4){
 place(x,y,k,k,angle,()=>{
  path('M0 0Q-16 -80 0 -138',null,color,20);
  if(depth<=0)return;
  coral(-4,-131,.71,color,r(-.25,.2),depth-1);
  for(let s of [-1,1])coral(-4,r(-101,-43),.62,color,s*r(.41,1.18),depth-1)
 })
}
function fish(x,y,k,a){
 place(x,y,k,k,a,()=>{
  path('M-42 0L-83 -24Q-97 0 -83 31Z','#ff9834');oval(0,0,61,34,'#ff8732');
  path('M-26 -31 Q-7 -8 -24 31 M24 -31Q13 0 26 31',null,'#ffeed0',13);dot(42,-6,6,'#151735')
 })
}
function turtle(){
 place(2398,460,1.3,-1.3,2.9,()=>{
  function flipper(x,y,angle,k=1){place(x,y,k,k,angle,()=>{
    path('M0 0Q114 -23 157 51 Q196 110 195 155 Q161 147 116 115 Q65 64 -10 80Z','#409b87','#164956',5);
    for(let i=0;i<12;i++)oval(19+14*i,23+5*i+max(i-8,0)*9,9,13,'#256859',-.2)
  })}
  flipper(-163,-65,-2,.67);flipper(99,-25,-1.12,1.17);
  path('M112 -8L213 -19Q290 -85 347 7Q343 58 211 54L123 60Z','#7bc18e','#1f5964',6);dot(297,-4,17,'#132b3b');dot(302,-9,6,'white');
  path('M301 34Q332 35 344 18',null,'#174956',4);
  for(let j=0;j<12;j++)oval(r(192,268),r(-8,34),r(4,10),r(3,8),'#358270');
  flipper(-147,21,1.94,.81);flipper(93,30,.64,1.29);
  oval(-21,0,226,139,'#164649');oval(-18,0,217,134,'#debd69');oval(-20,4,208,124,'#217769');
  for(let i=-2;i<3;i++)for(let j=-1;j<=1;j++){
   let x=-16+i*75+18*abs(j),y=j*73;
   if(abs(i)+abs(j)>2)continue;
   let h=new Path2D();for(let l=0;l<6;l++)h.lineTo(x+41*cos((l+.5)*T/6),y+43*sin((l+.5)*T/6));h.closePath();
   path(h,pick(['#6a993f','#8aa94b','#469255']),'#ecd07a',4);arc(x,y,18,.2,5.63,'#d2c96086',6)
  }
 })
}
function prepare(){
 panorama=sheet(3200,1080);let mainCtx=c;c=panorama.getContext('2d');box(0,0,3200,H,vert(0,1046,'#50d6ce','#008aad','#045277','#0f284a'));
 for(let i=0;i<64;i++){let x=r(3800);path('M'+x+' 0h'+r(10,142)+'l-661 847h-90Z',vert(0,831,'#a7fff52c','#a7fff500'))}
 for(let i=0;i<235;i++)oval(r(3200),r(59),r(2,98),r(2,10),'#c4fff53b');
 for(let i=0;i<1400;i++)dot(r(3200),r(H),r(.7,3),'#ceffff56');
 for(let i=0;i<40;i++){let x=r(3200),y=r(318,625);place(x,y,r(.46,1.28),.88,0,()=>path('M0 0Q44 -25 70 0Q43 22 0 0L-13 -12L-12 11Z','#02385b5e'))}
 for(let i=0;i<28;i++)coral(r(3200),1011,r(.5,1.25),'#0e5571',r(-.4,.4),3);
 for(let i=0;i<16;i++)fish(353+i*94+r(-15,15),359+sin(i*.57)*109+(i%2?103:-103),r(.5,1.29),r(-.29,.27));
 turtle();
 for(let i=0;i<119;i++)oval(r(3200),r(942,1233),r(50,233),r(61,155),pick(['#162d51','#124964','#0c3553']));
 for(let [x,k,f] of [[58,1.87,'#e96959'],[593,.94,'#f99b58'],[963,1.13,'#faa65a'],[1422,.78,'#e75472'],[1622,1.26,'#f08376'],[2598,.61,'#ffa971'],[3024,1.40,'#ed655c']])coral(x,1019,k,f,-.07,3);
 for(let i=0;i<76;i++)place(r(3200),r(1050,1200),1,r(.4,1.24),r(-.43,.43),()=>path('M0 0Q-55 -88 0 -167Q33 -216 -8 -299Q82 -202 52 -122Q17 -103 25 0Z',pick(['#175065','#228484','#143050'])));
 for(let i=0;i<96;i++){let x=r(3200),y=r(166,932),m=r(3,16);arc(x,y,m,0,T,'#a1ffed7f',2);arc(x,y,m*.75,4,5.5,'#eaffffb3',3)}
 c.fillStyle=c.createPattern(grainLayer,'repeat');c.globalCompositeOperation='overlay';c.fillRect(0,0,3200,H);c=mainCtx
}
function draw(n){c.drawImage(panorama,1280*smooth(n,15,134),0,1920,H,0,0,1920,H)}
