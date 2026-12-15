let posters=[];
const names=['TIDE','WING','BLOOM'],colors=[['#faf1db','#f13226','#191522'],['#f8e64b','#132fcc','#fffadf'],['#f0abc2','#016345','#fff0c3']],B='#201830';
function print(i){
 let [a,b,d]=colors[i];box(0,0,698,918,a);
 function screen(p,col){area(p,()=>{for(let y=-100;y<1000;y+=12)for(let x=-10;x<750;x+=12)dot(x+(y%24==0?6:0),y,3.4,col)})}
 if(i===0){
  dot(357,396,304,b);
  for(let j=0;j<10;j++)arc(348,422,304+j*11,0,T,d,2);
  for(let j of [0,1])place(348,381+(j?-53:53),.91,.90,j*PI-.41,()=>{
  let f=j?d:a;
  path('M-49 -50 C-36 8 92 76 196 61 Q260 59 306 0 Q300 52 253 91 Q327 92 377 169 Q285 126 214 119 Q54 204 -85 115 Q-224 36 -284 -128Q-177 -189 -49 -50Z',f);
  path('M-47 107Q-26 191 50 211L47 116Z M-49 -32Q16 -38 39 -8L-18 13Z',f);
  arc(-245,-1,94,-1.16,.25,b,6);dot(-203,-82,14,b);dot(-203,-82,7,d);
  for(let z=0;z<8;z++)arc(-121+z*29,14+z*10,62,-1,.7,b,3)
  });
  screen('M0 694L698 567V763H0Z',d)
 }else if(i===1){
  dot(354,389,275,d);screen('M0 199L698 0V228L0 395Z',b);
  path('M0 573Q278 427 234 0Q352 93 389 315Q492 201 698 185Q512 313 478 424L698 671Q516 664 358 524L0 756L176 539Z',b);
  path('M331 386Q487 224 550 345L681 381L527 396Q523 542 362 574L44 709Q228 505 331 386Z',a);
  dot(491,347,16,b);path('M552 345L681 381L529 396Z',b);
  for(let j=0;j<6;j++)path('M'+(118+j*36)+' 0q126 234 56 327',null,a,6)
 }else{
  for(let j=0;j<3;j++){let x=[84,492,280][j],y=[285,197,557][j];line(x,y,x-78,756,b,16);
   place(x,y,1,1,j,()=>{for(let k=0;k<10;k++)place(0,0,1,1,k*T/10,()=>oval(0,-131,53,116,b));dot(0,0,100,d);for(let l=0;l<96;l++){let v=r(T),m=r(87);dot(m*cos(v),m*sin(v),6,b)}})}
  screen('M330 0H700V800L253 780Z',b)
 }
 box(0,758,698,160,a);line(24,758,674,758,b,4);
 label(names[i],19,886,142,b,'ink',900,'left',-7,509);tag('NO. 0'+(i+1),667,822,28,b,'right');tag('PRINT',667,865,28,b,'right');texture(grainLayer,1.5)
}
function prepare(){for(let i=0;i<3;i++)posters.push(make(()=>print(i)))}
function draw(n){
 let t=n/30,p=smooth(t,1.25,1.90)+smooth(t,3.55,4.2),j=Math.round(p);
 box(0,0,W,H,B);box(932,0,988,H,'#30283e');texture(grainLayer,.66);
 cast(22,24,39,'#120c21a6',()=>box(1070,81,698,918,B));
 crop(1070,81,698,918,()=>posters.forEach((v,i)=>c.drawImage(v,0,0,698,918,1070+698*(i-p),81,698,918)));
 for(let i=0;i<3;i++)arc(168+i*22,194,27,0,T,paper,4);
 tag('PRINT    /    ARCHIVE',264,205,27,paper);
 tag('0'+(j+1)+'  —  03',148,371,34,colors[j][0]);
 crop(126,395,768,208,()=>label(names[j],131,585+222*abs(2*(j-p)),238,paper,'ink',900,'left',-12,678));
 for(let i=0;i<3;i++)dot(176+75*i,696,43,colors[j][i]);arc(326,696,43,0,T,'#fff7de4a',2);
 for(let k=0;k<2;k++){let x=200+k*160;dot(x,891,65,k?paper:B);arc(x,891,65,0,T,paper,3);arrow(x,891,1.43,k?B:paper,k?0:PI)}
 pointer(477-99*smooth(t,.43,1.25),971-58*smooth(t,.43,1.25),t,.43,4.25,max(0,1-abs(t-1.25)*7,1-abs(t-3.55)*7))
}
