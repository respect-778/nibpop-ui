let platform, commuter, foreground, noisepaper, doorPanel, vestibule;
function sakura(x,y,w,h,bloom=1){
 const shade=['#bc6d88','#e58e9d','#f8abc0','#ffccd0','#ffebe0'];
 for(let j=0;j<4;j++)for(let i=0;i<w*.68;i++){
 let dx=r(-1,1),dy=r(-1,1)*sqrt(1-dx*dx),u=x+dx*w,v=y+dy*h-(j-1.8)*.21*h;
 let sz=r(.15,.54)*min(w,h)*.43;
 dot(u,v,sz,shade[j]);for(let l=0;l<6;l++)oval(u+r(-sz*1.25,sz*1.25),v+r(-sz*1.24,sz*1.24),r(1,7)*bloom,r(1,4)*bloom,shade[j+1],r(T))
 }
}
function view(){
 seed=25;box(0,0,W,H,vert(0,720,'#208bc5','#90e2ea','#ffe3c0'));
 for(let i=0;i<17;i++){
 let x=r(-80,2010),y=r(116,519),w=r(52,159); c.save();c.beginPath();c.rect(x-w*2,y-w*1.25,4*w,w*1.25+6);c.clip();for(let j=0;j<8;j++)oval(x+r(-w,w),y-r(4,w*.28),r(w*.34,w*.81),r(5,w*.32),'#fffce5c1');
 box(x-w*1.32,y,w*2.48,5,'#ffffdfc5',5);c.restore()
 }
 let peak=path('M-20 704 Q350 609 685 374 L853 231 L898 228 L916 235 L949 230 Q1260 505 1970 699Z',vert(200,690,'#667fbb','#94a8c7','#6383a1'));
 area(peak,()=>{path('M450 425 L656 354 L624 423 L765 342 L739 401 L809 325 L808 371 L883 311 L894 383 L926 338 L998 443 L974 352 L1151 466 L993 314 L1340 467 L973 120 L440 159Z','#fff3e6');for(let k=0;k<220;k++){let x=r(725,1100),y=r(242,412);line(x,y,x+(x-906)*r(.65),y+r(15,106),pick(['#dae4ee8c','#fff6eb63','#5c6c9730']),r(1,6))}})
 for(let k=0;k<31;k++){let x=r(0,W),y=r(413,524);oval(x,y,r(22,215),r(.2,9),'#fffbe6b8')}
 mount(588,123,'#6985a4',.0077,1.4);mount(601,103,'#427589',.0093,4.1);mount(622,92,'#22565f',.011,3);
 for(let i=0;i<70;i++){
 let x=r(W),y=675+r(-57,60),w=r(39,123),h=r(42,109);
 box(x,y-h,w,h,'#f4d5ac');box(x+w*.59,y-h,w*.41,h,'#c19478');for(let j=0;j<w-20;j+=23)box(x+7+j,y-h+9,12,17,'#557486');
 path('M'+(x-5)+' '+(y-h)+'l17 -19h'+(w-32)+'l23 19Z',pick(['#356179','#784645','#cc4734']))
 }
 for(let k=0;k<55;k++){let x=r(W),y=r(663,720);dot(x,y,r(30,65),pick(['#287062','#1b5551','#4d8b53']))}
 for(let k=0;k<8;k++)sakura(k*267+r(-60,50),607+r(14,79),r(89,146),r(47,82),.65);
 for(let x of [392,1247,1806]){
 box(x,0,15,805,'#334055');line(x-83,269,x+74,269,'#334055',9);
 for(let a of [-65,-27,41,65])box(x+a,238,10,36,'#384457');
 line(x,423,x+158,309,'#304058',6);line(x,312,x+276,312,'#304058',9)
 }
 for(let j=0;j<3;j++){
 let y=248+j*23;
 path('M-450 '+(y-74)+' Q-75 '+(y+88)+' 333 '+y+' Q748 '+(y+121)+' 1188 '+y+' Q1487 '+(y+99)+' 1750 '+y+' L2050 '+(y+56),null,'#253451cf',2.5)
 }
 for(let x=0;x<W;x+=62){box(x,689,6,137,'#243549');box(x,695,1.5,126,'#ede4c3')}
 box(0,685,W,11,'#20324c');box(0,779,W,9,'#2a4151');
 box(0,815,W,115,'#dcbba5');box(0,822,W,4,'#715363');
 for(let i=-4;i<=4;i++)line(960+i*211,816,960+i*283,949,'#715c605e',1.6);
 for(let i=0;i<130;i++)box(i*15,881,12,9,'#e49933',2)
 box(0,890,W,17,'#ffc243');box(0,909,W,16,'#96807c');box(0,926,W,157,'#253349');
 for(let x=-20;x<W;x+=78){box(x,932,75,79,'#434258');box(x+8,932,50,79,'#3a3b51')}
 box(0,1008,W,73,'#232131');
 for(let j=0;j<2100;j++){let x=r(W),y=r(1014,1080);oval(x,y,r(4,17),r(.4,6),pick(['#372c3b','#554850','#4b3d48']),r(.9))}
 box(0,1021,W,14,'#262737');box(0,1021,W,4,'#ce8870');
 box(0,1061,W,12,'#232536');box(0,1061,W,3,'#d6a599');
}
function waiting(){
 view();trees();
 for(let x of [116,1689]){box(x,0,49,848,'#182e46');box(x+40,0,9,848,'#527985');box(x-10,766,70,90,'#10283c',3)}
 box(0,0,W,105,'#1a2840');box(0,103,W,19,'#273a50');box(0,64,W,6,'#376172');
 for(let x of [105,1684]){line(x+20,359,x+260,81,'#162943',26);line(x+20,379,x-230,64,'#192942',27)}
 box(1062,43,417,28,'#101d30',4);box(1071,59,402,13,'#ffedc3',5);
 // Station clock
 box(431,115,15,105,'#182942');dot(438,282,104,'#132234');dot(438,282,96,'#657a7e');dot(438,282,90,vert(190,370,'#ffe5af','#fffae1','#ffecbd'));
 for(let i=0;i<60;i++)place(438,282,1,1,i*T/60,()=>line(0,-83,0,i%5?-80:-68,'#20334a',i%5?2:6));
 for(let i=1;i<=12;i++){
   c.fillStyle='#253854';c.textAlign='center';c.textBaseline='middle';c.font='bold 15px Arial';
   c.fillText(i,438+56*sin(i*T/12),282-56*cos(i*T/12)+1);
 }
 line(438,282,404,259,'#192c45',8);line(438,282,485,230,'#192c45',6);
 path('M367 242 Q397 189 459 200',null,'#ffffffba',4);
 // platform sign
 box(1395,106,8,78,'#1f2d44');box(1496,106,8,78,'#1f2d44');
 box(1353,171,199,151,'#152c44',9);box(1360,177,184,137,'#f9edc2',5);box(1365,182,174,127,'#1c4550',3);
 path('M1422 222 C1421 191 1481 190 1481 221 C1481 242 1440 258 1421 288 H1484',null,'#fff3d5',14);
 function trees(){for(let u of [0,1])place(1863-u*1835,753,u?-.86:.84,1,.01,()=>{
 path('M-49 54 Q-29 -166 -140 -286 Q-237 -391 -398 -443 Q-300 -422 -169 -382 L-265 -548 L-194 -493 L-71 -384 Q-96 -523 -69 -614 L-22 -437 L84 -664 L52 -394 L181 -475 L54 -265 L26 -62 L60 84Z',grad(-60,0,50,0,'#542f36','#39253b','#252239'));
 for(let i=0;i<25;i++){let x=r(-414,199),y=r(-609,-350);if(x<-291)y-=r(1,82);sakura(x,y,r(53,126),r(28,71),1)}
 });
 } // bench
 oval(935,856,399,16,'#79475283');
 for(let x of [702,1160]){box(x,724,18,130,'#182e42',4);box(x-14,844,53,11,'#273645',6)}
 for(let j=0;j<5;j++){let y=j<3?641+j*25:752+(j-3)*15;box(611,y,654,23,'#562934',4);box(611,y,654,15,'#be5025',4);box(611,y,654,3,'#fcad5b',2);for(let x of [709,1170])dot(x,y+8,3,'#683331')}
 for(let x of [687,1184])path('M'+x+' 762 v-52 q0 -18 14 -18 h18 q14 0 14 18 v52',null,'#253345',9)
 for(let j=0;j<201;j++)oval(r(W),r(818,909),r(1,8),2,pick(['#fad0ce','#f59d9f','#fff3d8']),r(-.46,.46));
}
function carriage(){
 seed=803;
 const dark='#203141',cream='#fff4cc',black='#102535',red='#c72c23',trim='#506471';
 function wheel(x){dot(x,925,84,'#172030');dot(x,925,65,'#43505b');place(x,925,1,1,0,()=>{for(let i=0;i<9;i++)place(0,0,1,1,i*T/9,()=>line(0,8,0,55,'#43505b',14))});dot(x,925,19,black)}
 for(let x of [355,563,2867,3075])wheel(x);
 box(90,815,3190,123,black,20);
 for(let x=233;x<3180;x+=329){box(x,844,299,98,'#283846',10);for(let i=0;i<4;i++)box(x+44,859+i*14,163,7,'#0f2031')}
 for(let x of [201,2710]){box(x,898,503,44,black,18);box(x+10,886,388,21,trim,6)}
 box(275,95,329,86,'#465164',15);box(1112,80,698,125,'#8a959c',22);
 for(let j=0;j<24;j++)box(1150+j*25,95,12,48,'#384c60',2)
 box(2210,106,386,48,'#485564',9);
 for(let j=0;j<16;j++)box(2241+j*21,112,12,27,'#2f3d4c',2);
 box(57,136,3315,644,vert(136,274,'#cbd5cd','#485260','#253449'),72);
 box(3326,261,121,538,black,14);for(let j=0;j<5;j++)box(3354+16*j,273,10,491,trim)
 box(32,202,3346,658,vert(202,861,'#ff763c','#f84d23','#ff5a25','#c02e24'),48);
 box(33,298,3343,300,dark,17);
 box(34,600,3343,100,cream);box(34,719,3343,15,cream);box(51,828,3318,17,'#942827',5)
 function pane(x,y,w,h,door=false){
  box(x-9,y-9,w+18,h+18,'#1c2533',19);box(x-4,y-4,w+8,h+8,'#55717e',15);
  let p=new Path2D();p.roundRect(x,y,w,h,12);path(p,vert(y,y+h,'#274457','#24445d','#4f7983'));
  area(p,()=>{
   box(x,y+20,w,6,'#93b7ab');box(x,y+40,w,6,'#ffd68a');
   for(let u=x+33;u<x+w&&x>550;u+=94){line(u,y+25,u,y+75,'#d6dbc2',5);path('M'+u+' '+(y+74)+' l-14 20 h28Z',null,'#ffefd1',4)}
   box(x,y+h-95,w,100,'#243e59');for(let u=x;u<x+w&&x>550;u+=99){box(u+1,y+h-85,93,101,'#996052',17);box(u+8,y+h-81,78,21,'#cf9475',9)}
   box(x,y,w,h,vert(y,y+h,'#5991c35c','#33869d57','#1e43527a'));
   place(x,y,1,1,0,()=>{path('M0 0 H134 L-56 344 H-167Z M179 0 H220 L36 344 H-10Z','#fff3d130')})
  });
  if(!door)box(x+w/2-5,y-3,10,h+6,'#202e3b');
 }
 // front and cab
 box(16,260,222,510,red,31);box(12,279,212,310,dark,27);pane(41,308,152,248,true);
 box(14,598,215,100,cream);box(14,715,214,18,cream);
 for(let x of [51,189]){dot(x,640,30,dark);dot(x,640,23,'#ffdd7a');dot(x,640,17,'#ffffcd');glow(x,640,77,'#ffce5492')}
 box(24,775,281,76,dark,10);box(14,751,204,35,'#6d2c28',5);
 pane(279,320,276,245,true);box(312,234,210,44,black,6);box(331,247,168,14,'#f9c037',2)
 function door(x){
  box(x,272,424,554,'#1e303c',9);
  const old=c;
  if(!doorPanel){
   doorPanel=sheet(207,531);c=doorPanel.getContext('2d');c.translate(-666,-279);
   const a=666;
   box(a,279,206,532,vert(277,815,'#ff652b','#cf3722'),4);pane(a+25,326,154,225,true);
   // The same far doors remain visible through the tinted sliding glass.
   area('M704 329H832Q842 329 842 339V538Q842 549 832 549H704Q694 549 694 539V339Q694 329 704 329Z',()=>{
     c.clearRect(691,326,154,225);box(691,326,154,225,vert(326,551,'#153855d9','#265478ac','#153957c9'));
     path('M759 326H811L698 556H646ZM822 326H842L729 556H709Z','#fffbdb2c');
   });
   box(a,600,206,99,cream);box(a,719,206,14,cream);box(a+162,619,18,51,black,5);
   box(a+195,280,8,527,'#ff8150');box(a+4,283,3,516,'#fc8855');box(a+204,279,3,531,black);
   vestibule=sheet(412,529);c=vestibule.getContext('2d');
   box(0,0,412,529,vert(0,529,'#70412b','#ffca80','#ffc26b','#5c3730'));
   box(35,64,342,388,'#462f2d',8);
   for(let u of [41,209]){
     box(u,70,162,373,vert(60,450,'#ffe3af','#c78248'),4);
     box(u+16,104,130,182,'#54332a',13);
     c.clearRect(u+24,115,114,160);
     box(u+24,115,114,160,'#ffd16b35');
     box(u+5,343,152,4,'#feda9a');
   }
   box(0,446,412,93,vert(446,530,'#733d32','#d19963'));
   for(let u=8;u<412;u+=55)line(u,447,u+(u-206)*.8,530,'#884d3770',2);
   box(73,20,266,13,'#ffffce',6);glow(207,23,190,'#ffce6f78');
   for(let u of [63,139,274,350]){
     line(u,55,u,117,'#5e3f39',6);path('M'+u+' 116l-13 20h26Z',null,'#fff3bf',6);
   }
   for(let u of [0,1])place(u*412,0,1-2*u,1,0,()=>{
     box(0,331,53,123,'#c0422c',12);box(0,337,53,28,'#f88955',11);
     box(28,54,11,418,'#734d38');box(30,54,5,418,'#ffdc99');
     box(0,0,13,530,'#57383192');
   });
   box(0,507,412,16,'#ffe183');box(0,524,412,5,'#6e4630');
   c=old;
  }
  box(x+8,808,407,16,trim);box(x+112,228,197,27,'#492042',6);
  box(x+142,236,136,8,'#ffc266',4);
 }
 door(660);door(2695);for(let j=0;j<3;j++)pane(1162+j*501,320,448,242);
 pane(3167,321,147,234,true);
 for(let j=0;j<4;j++){let x=1284+j*34;box(x,650-j*8,22,28+j*8,red,7)}
 for(let j=0;j<20;j++)box(2540+4*j,762,2,28,'#8e261e');
 box(71,203,3250,8,'#ffb467',4);
 for(let x=89;x<3367;x+=33)dot(x,817,2.6,'#963525')
}
function ease(t){t=min(1,max(0,t));return t*t*(3-2*t)}
function petals(t,front){
 seed=6834;
 for(let i=0;i<192;i++){
  let z=r(.25,1.65),a=r(T),wind=ease((t-3.08)/2),u=r(-470,2340)+t*63*z+44*sin(t*2.18+a)-wind*375*z,y=(r(1320)+t*75*z)%1320-124+25*sin(t*3.4+a)-116*z*sin(wind*PI);
  let w=r(4,9),color=pick(['#fff2e1','#ffc5ce','#ffc7d6','#ff94ab']);
  if((z>1.18)!==front)continue;
  place(u,y,z,z,a+t*2.5,()=>oval(0,0,w,.75+abs(cos(a*2+t*4))*3.6,color));
 }
}
function init(){
 platform=make(waiting,2);noisepaper=grain(569,419,47);
 commuter=sheet(3450,1080);c=commuter.getContext('2d');carriage();c=main;
 foreground=make(()=>{box(0,1021,W,5,'#f8b483');box(0,1026,W,10,'#132030');box(907,1024,18,14,'#383643');for(let x of [40,1818])box(x,1032,16,23,'#1d2f41')});
}
function train(t){
 const s=approach.scale,x=approach.x(t),v=approach.speed(t);
 const bodyY=1021-1009*s, shake=(sin(t*31)*.94+sin(t*19)*.76)*v;
 const progress=ease((t-approach.open)/(approach.opened-approach.open));
 box(x-87,944,W,77,grad(x-87,0,x+45,0,'#12132600','#14192ebe'));
 place(x,bodyY+shake,s,s,0,()=>{
  c.drawImage(commuter,0,0);
  for (let u of [355,563,2867,3075]){
   c.save();c.beginPath();c.rect(u-66,944,132,69);c.clip();
   place(u,925,1,1,x/(s*84),()=>{for(let k=0;k<9;k++)place(0,0,1,1,T*k/9,()=>line(0,27,0,58,'#1b2b3aa0',11))});c.restore();
  }
  for(let u of [660,2695]){
   place(u+6,279,1,1,0,()=>{
    area('M0 0h412v529h-412Z',()=>{
     // Align the view through the far windows with the actual bench behind the train.
     c.drawImage(platform,2*(x+(u+6)*s),2*(bodyY+shake+279*s),2*412*s,2*529*s,0,0,412,529);
     c.drawImage(vestibule,0,0);
     const gap=progress*188;
     c.drawImage(doorPanel,-gap,0);
     place(412+gap,0,-1,1,0,()=>c.drawImage(doorPanel,0,0));
    });
    if(t>=approach.unlock)box(138,-43,136,8,'#c9ffb5',4);
   });
  }
  // Warm sunlight skims the cab and rails.
  glow(40,638,147,'#ffba546b');
  path('M12 627 L-399 715 L-399 810 L12 656Z',grad(-400,0,12,0,'#ffeb9e00','#ffdb6b47'));
 });
 c.drawImage(foreground,0,0);
}
function draw(k){
 const t=k/30;
 c.save();
 if(k<90){
  // The two framings share the clock, skyline, platform and continuous petal trajectories.
  const zoom=1.81-.055*ease(t/3);
  c.scale(zoom,zoom);c.translate(-96,-24);
 }
 c.imageSmoothingQuality='high';c.drawImage(platform,0,0,W,H);
 let angle=T*(.27+(floor(t)+ease(t%1*11))/60);
 line(438-20*cos(angle),282-20*sin(angle),438+71*cos(angle),282+71*sin(angle),'#d24122',3);dot(438,282,8,'#222636');
 petals(t,false);
 if(k>=90)train(t);
 petals(t,true);
 c.restore();
 box(0,0,W,H,sun(870,512,1372,'#14122f00','#21112e00','#1c13315e'));
 texture(noisepaper,.69);
}
