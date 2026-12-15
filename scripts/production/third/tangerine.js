let table;
function citrus(x,y,k,a,m){
 place(x,y,k,k,a,()=>{
 let color=m?'#a5ce36':'#ff8c0b';
 dot(0,0,159,color);dot(0,0,148,'#fff1b5');
 for(let j=0;j<10;j++)place(0,0,1,1,T*j/10,()=>{
  path('M-3 -12 Q-26 -73 -36 -120Q-39 -138 0 -137Q39 -138 36 -120Q28 -76 5 -13Q0 -4 -3 -12',vert(-121,0,color,m?'#d5dc52':'#ffbc15'));
  for(let i=0;i<121;i++){let y=r(22,130),x=r(-.25,.25)*y;oval(x,-y,r(.5,2.7),r(1,6),i%3?'#fffbd24a':'#ee671224',x/y)}
 })
 })
}
function leaf(x,y,k,a){
 place(x,y,k,k,a,()=>{path('M0 0Q-80 -104 82 -202 Q132 -91 0 0Z','#0e6648');path('M0 0Q57 -69 82 -202 Q132 -91 0 0Z','#318350');path('M0 0Q57 -69 82 -202',null,'#96bd57',3);
 for(let i=0;i<7;i++){let p=i/9;let x=100*p,y=-141*p;path('M'+x+' '+y+'q-35 -20 -40 -44M'+x+' '+y+'l34 -10',null,'#bada753f',3)}})
}
function prepare(){table=make(()=>{
 box(0,0,W,H,'#449f9c');for(let x=0;x<W;x+=275){box(x,0,5,H,'#a7d5be');box(x+5,0,2,H,'#257976')}
 for(let y=0;y<H;y+=275){box(0,y,W,5,'#bde1cf');box(0,y+5,W,2,'#257976')}
 place(515,907,1,1,.29,()=>{box(-913,-841,944,1682,'#fff2d1');
 for(let i=0;i<13;i++){box(-913+i*74,-841,36,1682,'#e943255f');box(-913,-365+i*74,944,36,'#e943254f')}
 for(let i=0;i<3;i++)line(-18-i*13,-840,-18-i*13,841,'#d64125',5)});
 cast(96,92,34,'#21303063',()=>{dot(383,860,208,'#813628');dot(1682,101,166,'#518128')});citrus(383,860,1.36,-.3);citrus(1682,101,1.14,.1,true);
 for(let i=0;i<4;i++)leaf(317,263,r(1.3,1.95),i*1.42);
 for(let i=0;i<3;i++)leaf(1590,846,1.2,.4+i*1.71);
 cast(42,72,65,'#12443d99',()=>dot(960,542,402,'#f3d6a3'));
 for(let j=0;j<24;j++)arc(960,542,346+j*2.25,0,T,j%2?'#bd8751':'#ffdda2',2);
 dot(960,540,359,'#fff5d4');dot(960,540,344,grad(695,262,1141,859,'#cb5814','#ff9020','#ffbd34'));
 let p=new Path2D();p.arc(960,540,339,0,T);
 area(p,()=>{
 for(let i=0;i<329;i++)dot(r(610,1310),r(182,899),r(2,10),'#ffeb633a');
 for(let i=0;i<12;i++)place(960,540,1,1,T*i/12,()=>place(r(-55,53),r(-300,-183),1,1,i*.9,()=>{
 outline(-73,-62,129,128,22,grad(-80,0,79,61,'#fffabea6','#fff8d920','#fffcea66'),'#fff3b487',5);
 path('M-64 23L-46 -40L33 -49L-60 -56Z','#fff9cecc')
 }));
 line(939,569,1275,255,'#ffe794',35);
 citrus(922,511,1.19,.4);
 leaf(1039,629,.78,1.18);leaf(1039,629,.71,2.05);leaf(1039,629,.85,3.6);
 for(let j=0;j<500;j++){let a=r(T),m=r(167,336),x=960+m*cos(a),y=540+m*sin(a),e=r(1,7);dot(x,y,e,'#ab53164a');arc(x,y,e,3.91,5.8,'#fffcddad',1.9)}
 });
 arc(960,540,347,0,T,'#ffebccab',17);arc(960,540,329,3.01,4.35,'#fffee393',10);
 let straw='M1105 414L1425 100';path(straw,null,'#d64427',43);c.setLineDash([21,32]);c.lineCap='butt';c.strokeStyle='#fff5de';c.stroke(new Path2D(straw));c.lineCap='round';c.setLineDash([]);
 line(1098,405,1416,92,'#ffffff6b',5);dot(1425,100,22,'#fff8d3');dot(1425,100,16,'#8c3227');
 texture(grainLayer,.85)
},2)}
function draw(n){let k=1.85-.85*smooth(n,15,134);c.imageSmoothingQuality='high';c.drawImage(table,1920*(1-1/k),1080*(1-1/k),3840/k,2160/k,0,0,W,H)}
