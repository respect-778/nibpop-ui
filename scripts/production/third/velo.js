const paints=['#eb582b','#0288bc','#cc2346'],D='#171d22';
let base,topBike,painted;
function wheel(x,y){
 oval(x,247,216,8,'#3c352d37');
 for(let i=0;i<30;i++){let a=i*T/30,b=a+(i%2?-.65:.65);line(x+cos(b)*24,y+sin(b)*24,x+cos(a)*216,y+sin(a)*216,'#545352',1.6)}
 for(let [rr,col,w] of [[239,D,18],[231,'#ab8463',7],[216,'#23292a',23],[204,'#151917',3],[61,'#969996',11],[49,'#b5b7b2',4]])arc(x,y,rr,0,T,col,w);
 for(let i=0;i<6;i++)place(x,y,1,1,i*T/6,()=>{line(0,0,11,-56,'#8f918a',8);dot(0,-62,2,D)});
 for(let i of [0,1])place(x,y,1,1,PI*i+.35,()=>label('V E L O   /   7 0 0',0,-211,13,'#dedbd3','ink',800,'center'));
 dot(x,y,22,D);dot(x,y,10,'#909493')
}
function tubes(f){
 path('M-390 0 L-188 -338 M-390 0L-37 22',null,f,16);
 path('M-189 -337 L248 -403 L275 -327 L-37 22 L-189 -337',null,f,32);
 path('M-168 -296 L-50 16 L282 -317 L289 -306 L-25 44 L-64 35Z',f);
 path('M253 -347 L293 -357 Q318 -160 409 -7 L392 7 Q319 -112 253 -347Z',f);
 line(238,-441,278,-311,f,48);line(-194,-342,-178,-304,f,36);
 place(121,-141,1,1,-.805,()=>label('A E R O',0,12,33,paper,'ink',900,'center'))
}
function prepare(){
 base=make(()=>{
  box(0,0,W,H,vert(100,H,'#f4f2ea','#e1dfd4'));box(0,880,W,200,vert(880,H,'#d9d6c945','#eae9df'));
  place(1213,608,.99,.99,0,()=>{
   oval(0,250,728,25,grad(-728,0,728,0,'#31221200','#41352926','#392a1c00'));wheel(-390,0);wheel(400,0);
   line(-183,-311,-255,-476,D,26);path('M-300 -489L-279 -461H-219L-194 -480M245 -416L229 -462L337 -476',null,D,19);
   path('M-339 -503 Q-349 -523 -300 -513 Q-215 -499 -152 -504 Q-129 -500 -156 -489 L-317 -479Z',D);
   path('M306 -471L435 -473 C555 -473 498 -337 415 -354 L381 -355M424 -476L464 -513',null,D,29);
   path('M457 -535 Q487 -537 480 -490 L474 -412 L462 -453 L420 -461Z',D);
   for(let i=0;i<7;i++)line(341+i*11,-484,335+i*11,-461,'#494b4d',3)
  })
 });
 painted=paints.map(f=>make(()=>place(1213,608,.99,.99,0,()=>tubes(f))));
 topBike=make(()=>place(1213,608,.99,.99,0,()=>{
   path('M-390 -28L-38 -54 A77 77 0 0 1 -38 100 L-390 28 A28 28 0 0 1 -390 -28Z',null,'#565753',6);
   for(let x of [-390,400]){dot(x,0,13,D);dot(x,0,5,'#aaa')}
   line(-390,0,-365,76,D,18);dot(-364,68,18,D);line(-364,68,-115,91,D,4);
   arc(-37,23,65,0,T,D,20);arc(-37,23,71,0,T,'#696c68',3);
   for(let i=0;i<5;i++)place(-37,23,1,1,i*T/5,()=>{line(0,0,11,-55,D,19);dot(11,-52,4,'#898b8a')});
   line(-88,-85,14,131,D,22);line(-11,131,41,131,D,12);line(-114,-86,-64,-86,D,12);dot(-37,23,17,'#343535');dot(-37,23,7,'#a5a6a1')
 }))
}
function draw(n){
 const t=n/30,j=+(t>=1.4)+(t>=3),f=paints[j],down=d=>smooth(t,d-.1,d)*(1-smooth(t,d,d+.19));
 c.drawImage(base,0,0);c.drawImage(painted[0],0,0);
 for(let k=1;k<=j;k++){let a=k===1?1.4:3;crop(720,0,1000*smooth(t,a,a+.45),H,()=>c.drawImage(painted[k],0,0))}
 c.drawImage(topBike,0,0);
 for(let i=0;i<3;i++)place(102+i*20,190,1,1,.45,()=>box(0,0,14,40,D));
 tag('ROAD SERIES',181,218,25,D);
 label('AERO',88,407,158,D,'ink',900,'left',-9);label('01',88,535,158,D,'ink',900,'left',-9);
 line(101,616,470,616,'#b9baaf',2);label(['Persimmon','Lake blue','Berry red'][j],102,686,40,D);
 paints.forEach((p,i)=>{let x=146+i*134;dot(x,786,40,p);if(j===i)arc(x,786,50,0,T,D,4)});
 texture(grainLayer,.38);pointer(320-40*smooth(t,.58,1.4)+134*smooth(t,2.35,3),911-110*smooth(t,.58,1.4)+64*smooth(t,3.64,4.2),t,.58,3.8,down(1.4)+down(3))
}
