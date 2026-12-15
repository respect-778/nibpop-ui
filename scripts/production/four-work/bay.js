let bg=[],overlay=[],cloth,skyPuffs=[],gust;
function puffs(n){
 for(const [x,y,s] of [[54,355,1.1],[969,400,.64],[1580,231,.76],[1181,267,.4],[395,476,.49],[1727,379,.59]]){
 place(x,y,s,s,0,()=>{
 let f=n?'#383f8e':vert(-111,50,'#fffedd','#fff4d3','#ffc79a');
 let pts=[];for(let i=0;i<40;i++){
 const xx=r(-336,336),yy=r(4,53),h=(1-Math.abs(xx)/336)*r(57,160);pts.push([xx,yy,r(35,112),h+6])
 }
 c.save(); c.beginPath(); c.rect(-475,-240,940,286); c.clip(); for(const [a,b,u,v] of pts)oval(a,b,u,v,f); c.restore();
 box(-354,9,744,45,f,22);
 for(let i=0;i<44;i++)oval(r(-419,419),r(38,93),r(6,100),r(.3,3.4),n?'#706dab55':'#fff6dd83')
 })
 }
}
function land(n){
 seed=394;
 let black=n?'#121838':'#253f51',green=n?'#172453':'#126359',white=n?'#6c7dc7':'#fff4d9',roof=n?'#732e52':'#dc4e2d',shadow=n?'#363670':'#d8a890';
 box(0,0,W,H,n?vert(0,590,'#080c39','#162869','#4755b5','#e286a0'):vert(0,595,'#129cca','#5ddcec','#f8efc4','#ffbd8f'));
 if(n){for(let i=0;i<990;i++)dot(r(W),r(540),r(.1,1.6),'#fff6dfb0');for(let i=0;i<55;i++)star(r(W),r(478),r(1,6),'#f1f7ff')}
 glow(588,268,387,n?'#9db5ff70':'#ffdf8190');dot(588,268,n?82:112,n?'#fef7d2':'#fffecc');
 if(n)for(let i=0;i<24;i++){let a=r(T),u=r(66);dot(588+u*cos(a),268+u*sin(a),r(1,10),'#e9d8a33a')}
}
function terrain(n){
 seed=63;
 const green=n?'#121c4d':'#165647',pale=n?'#8294d4':'#fff3d3',blue=n?'#20265e':'#447390',black=n?'#101434':'#273749',roof=n?'#883051':'#ed5634',shadow=n?'#45418a':'#ce8863';
 for(let i=0;i<4;i++){
 let mountain=new Path2D();mountain.moveTo(-3,600);
 for(let x=0;x<=W+8;x+=4){let v=i*6+x*.009,slope=abs(x-776)/900,y=551+34*i+23*cos(.51*v)-slope*(205-i*29+89*cos(.65*v)+49*sin(v*1.8)+19*sin(v*4)+5*cos(21*v))+r(-1,1);mountain.lineTo(x,min(605,y))}
 mountain.lineTo(1924,640);mountain.lineTo(-3,640);path(mountain,(n?['#715e9c','#45388b','#29276b','#222055']:['#d79d90','#9c919e','#6188a0','#276788'])[i])
 }
 box(0,594,W,490,n?vert(594,1080,'#65589d','#263e8b','#112455','#071234'):vert(594,1070,'#ffbd87','#4bbac5','#089fad','#006b80','#004057'));
 box(0,594,W,2,n?'#e3caff':'#fff4b6');
 for(let i=0;i<2200;i++){let y=r(599,1080),x=r(W),sz=(y-530)/410;oval(x,y,r(4,114)*sz,.15+r(2)*sz,pick(n?['#a7c7f122','#08083552','#5681c428']:['#ffe9b840','#39f6d935','#002b5344']))}
 const cliff=path('M1033 712 L1097 686 L1110 653 L1164 647 L1178 561 L1253 517 L1311 512 L1369 457 L1469 467 L1539 508 L1716 462 L1822 483 L1923 417 L1935 817 L1810 814 L1715 761 L1517 748 L1441 735 L1262 744 L1164 718Z',n?'#191840':'#21455a');
 area(cliff,()=>{for(let i=0;i<120;i++){const x=r(1050,1970),y=r(474,799),w=r(13,70),h=r(42,193);place(x,y,w,h,r(.14,.46),()=>{path('M-.5 -.5 L.2 -.8 L.42 .2 L-.1 .64 L-.53 .04Z',pick(n?['#24214f','#312756','#17183d']:['#855059','#4a495d','#786067','#303e50']));path('M-.48 -.51 L.2 -.8 L-.32 -.2 L-.46 .23Z',n?'#574072':'#ed945d')})}})
 function leafbank(x,y,w,h){for(let i=0;i<w*.43;i++){let dx=r(-w,w),dy=r(-h,h)*sqrt(1-dx*dx/w/w);dot(x+dx,y+dy,r(3,19),pick(n?['#18194c','#161d49','#21244d']:['#376637','#155451','#47763a','#92983b']))}}
 function pine(x,y,h){line(x,y,x,y-h,black,4);for(let i=0;i<55;i++){let d=i/55;dot(x+r(-6,6)*d,y-h+h*d*.87,r(4,11)*sqrt(d),green)}}
 function house(x,y,w,h){
 box(x,y-h,w,h,pale);box(x+w*.63,y-h,w*.38,h,shadow);
 path('M'+(x-5)+' '+(y-h+3)+'l'+w*.31+' -23h'+w*.52+'l'+w*.26+' 23Z',roof);
 for(let a=0;a<3;a++)for(let b=0;b<h/27-1;b++){const u=x+9+a*(w-24)/2,v=y-h+11+b*26;box(u,v,9,14,n?'#ffc874':blue,1.5);if(n)glow(u,v,18,'#ffc36953')}
 }
 for(let i=0;i<25;i++)pine(r(1490,1920),r(519,590),r(80,220));
 for(let i=0;i<4;i++)leafbank(1315+i*157,535,140,45);
 for(let j=0;j<2;j++)for(let i=0;i<5;i++)house(1485+i*97+52*j,551+j*67-r(10,48),r(61,112),r(67,118));
 house(1290,504,117,78);
 for(let i=0;i<12;i++)leafbank(1213+i*67,548+sin(i*.78)*33,64,r(25,57));
 // lighthouse with striped tapered plaster walls
 let tower=path('M1369 489 L1398 244 H1458 L1485 489Z',pale);
 area(tower,()=>{box(1350,288,146,57,roof);box(1350,400,146,57,roof);box(1435,236,80,269,'#3023455a');for(let i=0;i<3;i++)box(1415,258+i*60,13,24,n?'#ffd378':black,5);box(1405,436,29,62,black,12)});
 box(1370,231,116,19,black,5);for(let i=0;i<10;i++)line(1374+i*12,232,1374+i*12,208,black,2);
 line(1368,208,1488,208,black,4);box(1391,169,74,58,pale);
 for(let i=0;i<4;i++)box(1393+i*18,171,14,46,n?'#ffdb71':'#395875');
 path('M1383 171 L1428 141 L1473 171 L1473 177 H1383Z',roof);
 line(1428,143,1428,106,black,4);dot(1428,110,6,roof);
 for(let i=0;i<10;i++)pine(r(1232,1326),r(505,538),r(53,147));
 leafbank(1368,514,111,25);
 for(let i=0;i<93;i++){let x=r(1099,1920);oval(x,710+(x-1067)*.117+r(-9,17),r(1,58),r(.4,2.7),n?'#6e99d766':'#aef9e2a3')}
}
function sail(t,n){
 let x=379+t*97,y=840+6*sin(t*3.8);
 for(let i=0;i<48;i++){let a=i*2.6,y1=y+a;oval(x-a*.7-109+sin(i*3+t)*11,y1,r(10,92),r(.5,2.4),n?'#96e9ffa8':'#e0ffeba8')}
 for(let i=0;i<47;i++)oval(x+sin(i*1.8+t*3)*18,y+23+i*3.9,r(19,143)*(1-i*.014),r(1,3),n?'#080e33a3':'#0c4b60af');
 place(x,y,1,1,.037*sin(t*3.3),()=>{
 let edge=n?'#0d143a':'#213f51',f=n?'#9cbef4':'#fff6d8';
 line(0,16,0,-265,edge,5);line(-148,-24,2,-263,edge,1.6);line(133,-23,0,-261,edge,1.3);
 path('M-9 -241 Q-85 -143 -142 -53 Q-78 -34 -9 -45Z',f);path('M8 -212 Q44 -81 119 -57 L8 -49Z',n?'#ae4c5e':'#f34826');
 path('M-120 -80 L-11 -62 L-11 -48 L-137 -56Z',n?'#575dac':'#f68b3d');path('M-105 -98 L-11 -79 L-11 -70 L-114 -88Z',n?'#575dac':'#f68b3d');
 box(-65,-36,100,24,f,6);box(-56,-31,68,11,edge,4);path('M-156 -27 Q0 -14 151 -36 L113 8 Q-14 27 -132 7Z',edge);
 path('M-155 -25 Q0 -15 148 -35',null,f,5);path('M-136 3 Q0 15 127 -7',null,n?'#d34d68':'#e74a21',7);
 path('M0 -260 l-55 '+(5*sin(t*9))+' l55 20Z','#fa4d21');if(n){dot(4,-264,4,'#ffffd4');glow(4,-264,20,'#ffe08594')}
 })
}
function scene(n,k){
 const t=k/30; c.drawImage(bg[n],0,0);
 c.drawImage(skyPuffs[n],-60+14*t,0);
 c.drawImage(overlay[n],0,0);
 seed=345;
 for(let i=0;i<1050;i++){
 let y=r(598,1083),s=(y-577)/410,b=sin(3.1*t+r(7)),x=588+(r(-175,175)+r(-102,102))*s+b*20;
 c.globalAlpha=(b+1)*.41;oval(x,y,r(3,31)*(s+.38),r(.45,2.86)*(s+.42),n?'#fff1c6':'#fffddd')
 }
 c.globalAlpha=1;
 if(n){
 let y=151+195*sin(t*1.25-4);const beam=grad(420,0,1428,0,'#fff3ab00','#ffed9958','#ffeaaaaf');
 path('M1427 198 L202 '+(y-117)+' V'+(y+143)+'Z',beam);glow(1428,198,116,'#ffbd38d1');dot(1428,198,22,'#fff5b4');
 }
 seed=993;sail(t,n);
 for(let i=0;i<7;i++){
 let x=541+r(0,480)+79*t,y=275+r(-140,132)-t*14,s=r(.45,1),h=sin(i+4.1*t)*16-9;
 place(x,y,s,s,-.1,()=>path('M-38 '+h+' Q-21 -12 0 3 Q19 -15 37 '+(h-7),null,n?'#c8d9f9':'#243c57',4))
 }
 texture(cloth,.88)
}
function init(){for(let n=0;n<2;n++){
 bg.push(make(()=>land(n)));overlay.push(make(()=>terrain(n)));seed=274;skyPuffs.push(make(()=>puffs(n)))}cloth=grain(432,462,42)}
function draw(k){if(k<89)scene(0,k);if(k>=79){c.save();c.beginPath();c.rect(0,0,k>=89?W:Math.round(W*(k-78)/11),H);c.clip();scene(1,k);c.restore()}}
