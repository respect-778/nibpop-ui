const blue='#103992',cream='#fff5d6',red='#e9361b',sea='#1c989d';
let card,desk,stamp;
function hills(){
 box(0,0,870,620,'#f5a082');dot(582,127,101,'#fff2ab');
 path('M0 215Q196 169 351 229 Q505 180 549 237Q580 268 674 272Q761 207 913 202V372H0Z','#ba6773');
 path('M255 316Q436 246 545 286Q582 314 651 301L730 270Q812 243 867 243V352H240','#544782');
 box(0,323,880,317,sea);path('M870 384Q346 337 266 454Q213 562 760 620H903Z','#158487');
 for(let j=0;j<87;j++){let x=r(860),y=r(327,636);box(x,y,r(5,94),r(2,5),pick(['#99dfba8a','#fff2b9a1','#15347968']),4)}
 for(let j=0;j<18;j++)box(555+r(-40,74),332+j*13,r(8,49),4,'#ffe8a3ab');
 path('M-8 85L42 84L84 112L122 97L195 162L247 219L366 260L446 330L595 359L278 404L115 503L-19 522Z','#183f49');
 function house(x,y,w,h,tone){
  box(x,y,w,h,tone);box(x+.71*w,y,.29*w,h,'#76294670');
  path('M'+(x-5)+' '+y+'l'+w*.2+' -15h'+w*.64+'l'+(w*.16+10)+' 15Z',red);
  for(let i=0;i<2;i++)for(let j=0;j<h-20;j+=26)box(x+w*(.13+.33*i),y+8+j,w*.13,14,blue)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
  let x=i*70+34*j-64,y=69+j*75+43*i;
  if(y<385)house(x,y,r(57,95),r(84,146),pick(['#fff6c9','#f4ac27','#f87444','#fbdf9b']))
 }
 house(210,111,60,203,cream);path('M207 111L240 31L273 111Z',blue);
 dot(240,131,12,blue);dot(240,131,7,cream);box(203,156,73,9,red);
 path('M-10 289L82 307L151 353L274 359L289 383L417 400L401 427L309 443L260 488L237 577L279 637L-16 632Z','#103376');
 for(let j=0;j<45;j++){let x=r(0,247);oval(x,297+x*.44+r(-59,54),r(13,63),r(13,39),pick(['#063934','#00765b','#73a650']))}
 function sail(x,y,s){
  place(x,y,s,s,0,()=>{
   line(0,0,0,-185,blue,4);path('M-10 -172 Q-96 -47 -89 -15H-10Z',cream);path('M9 -133L65 -18H9Z','#ffd837');
   path('M-108 -8H82L60 15H-88Z',blue);box(-67,17,98,6,'#a3ecea');
   for(let i=0;i<4;i++)box(-24-i*7,29+i*9,63-i*9,3,cream);
  })
 }
 sail(474,479,.73);sail(591,368,.29);
 for(let i=0;i<3;i++)place(384+i*44,51+22*abs(i-1),.78,.78,r(-.33,.28),()=>path('M-18 0Q-4 0 0 11Q2 0 18 0',null,blue,4));
 for(let j=0;j<3;j++)place(85+j*83,510+j*41,1,1,j*.5,()=>{
  for(let i=0;i<7;i++)place(0,0,1,1,T*i/7,()=>oval(0,-30,16,33,j%2?red:'#ffbb06'));dot(0,0,14,blue);
 })
}
function prepare(){
 desk=make(()=>{
 box(0,0,W,H,'#174dae');
 for(let j=-30;j<1440;j+=53)line(0,j,W,j,'#a0cced35',1);
 for(let j=10;j<1110;j+=53)line(j,0,j,H,'#a0cced35',1);
 place(540,606,1,1,.105,()=>{cast(4,13,27,'#0b154a67',()=>box(-450,-490,900,980,'#ffb923'));for(let j=0;j<28;j++)box(-442,-480+j*34,873,3,'#d94b2b77')});
 texture(grainLayer,1.6)
 });
 card=make(()=>{
 cast(7,21,27,'#27100c43',()=>box(73,97,934,976,cream));
 tag('POSTCARD',112,153,24,blue);tag('THE SUMMER SERIES     /     No. 08',966,153,21,blue,'right');
 line(112,174,968,174,blue,3);
 label('RIVIERA',531,352,224,blue,'ink',900,'center',-12,879);
 crop(109,393,862,573,()=>place(109,393,1,1,0,hills));
 tag('MEDITERRANEAN COAST',111,1032,24,blue);
 star(470,1020,15,blue);
 c.globalCompositeOperation='destination-out';
 for(let y=102;y<=1074;y+=32)for(let x of [72,1008])dot(x,y,8,'#000');
 for(let x=80;x<=1002;x+=32)for(let y of [97,1073])dot(x,y,8,'#000');
 c.globalCompositeOperation='source-over';
 place(546,90,1,1,-.053,()=>{box(-118,-31,236,64,'#ffebaecc');for(let x=-116;x<116;x+=5)box(x,-30,1,63,'#ad816235')});
 texture(grainLayer,2);
 });
 stamp=make(()=>{
 place(540,675,1,1,0,()=>{
 for(let [d,w] of [[161,10],[146,3],[104,4]])arc(0,0,d,0,T,red,w);
 circText('BON VOYAGE',0,0,113,0,2.48,33,red,'ink',880);
 circText('COASTAL MAIL',0,0,-137,0,-2.52,31,red,'ink',880);
 for(let x of [-123,123])star(x,0,17,red);
 box(-145,-39,290,78,cream);line(-145,-39,145,-39,red,6);line(-145,39,145,39,red,6);
 label('18 AUG',0,22,57,red,'mono',500,'center',-2);
 for(let y of [-72,72])star(0,y,22,red);
 c.globalCompositeOperation='destination-out';for(let i=0;i<6900;i++)oval(r(-169,169),r(-169,169),r(.35,2),r(.2,1.4),'#000c',r(T));
 })
 });
}
function draw(n){
 let t=n/30,u=inside(t,0,.86),v=step(t,2.2,2.5),hit=sin(PI*step(t,2.5,2.72)),done=t>=2.5;
 c.drawImage(desk,0,0);
 place(540,583+510*(1-u)+11*hit,1,1,-.05+.23*(1-u),()=>{
 c.drawImage(card,-540,-583);
 if(v>0)place(247,313,1+.65*(1-v),1+.65*(1-v),-.28,()=>withAlpha(v,()=>{c.drawImage(stamp,-540,-675)}))
 });
 let press=sin(PI*step(t,2,2.23));
 box(254,1159,572,134,'#0a2048',68);
 box(254,1146+11*press,572,134,done?cream:'#ffcc34',68);
 label(done?'Stamped':'Stamp it',578,1232+11*press,53,blue,'spin',740,'center',-2);
 place(366,1213+11*press,1,1,0,()=>path(done?'M-20 0L-5 17L23 -16':'M-21 22H21M-20 12Q-23 -1 -6 -4L-12 -18Q-12 -34 0 -34Q12 -34 12 -18L6 -4Q23 -1 20 12Z',null,blue,6));
 let move=smooth(t,1.16,2);
 pointer(915-192*move,1108+124*move,t,1.2,2.25,press)
}
