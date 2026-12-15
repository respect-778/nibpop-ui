let landscape,front;
function prepare(){
 if(job==='wind'){
 landscape=make(()=>{
 box(0,0,W,H,vert(0,800,'#1f6185','#82c4cb','#ffdfad','#fcd079'));glow(1236,385,430,'#ffe4a8b5');dot(1236,385,113,'#fff5cd');
 for(let i=0;i<78;i++){let y=r(276,492),x=r(W);oval(x,y,r(13,340),r(.6,5),'#fff0c485',-.045)}
 for(let [i,col] of ['#739692','#497775','#23595b','#1a454c'].entries())mount(554+i*78,130-i*12,col,.0068-i*.0011,2.83*i);
 });
 front=make(()=>{
 mount(870,114,'#103745',.0036,4.4);mount(969,111,'#082939',.0044,4.14);
 for(let j=0;j<240;j++){let x=r(-86,1930),y=1007+62*sin(x*.004+4.14);
 for(let k=0;k<14;k++){let u=r(-38,34);line(x,y,x+u,y+r(-78,-3),'#082534',r(1,4))}
 }
 })
 }else if(job==='rift')landscape=make(()=>{
 box(0,0,W,H,vert(0,900,'#060827','#142555','#544e9b','#ee989d'));
 for(let i=0;i<1031;i++)dot(r(W),r(737),r(.4,1.87),pick(['#fffad7','#ceb4ffc0','#8ac1ffb5']));
 for(let i=0;i<55;i++)star(r(W),r(580),r(2,6),'#cce5fe');
 dot(1423,303,97,'#faffed');glow(1423,303,192,'#82ddff88')
 })
}
function windmill(x,y,l,p,a){
 place(x,y,l,l,0,()=>{
 path('M-6 1 L-18 760 H18 L6 1Z',grad(-10,0,10,0,'#74959c','#e5dcc3','#fff7d5'));
 for(let i=0;i<3;i++)place(0,0,1,1,a+p+i*T/3,()=>{
 path('M0 2 C-3 -45 -18 -49 -11 -118 Q-9 -177 15 -227 C14 -202 8 -94 7 -22 L4 0Z','#fff5d4');
 path('M-1 -8 C-6 -70 -15 -91 -4 -146 L5 -32Z','#d0d8c7');
 });
 dot(0,1,13,'#64878b');dot(4,-2,11,'#fff1c5')
 })
}
function wind(t){
 c.drawImage(landscape,0,0);
 for(let [x,y,z,s] of [[1240,651,.43,2],[1694,590,.65,4],[293,514,.92,6],[720,376,1.27,0]])windmill(x,y,z,s,t*(z<.7?2:1));
 c.drawImage(front,0,0);
 for(let i=0;i<231;i++){
 let x=r(-46,1930),y=1010+r(-11,151)+44*sin(x*.004+4.1),h=r(62,201),x2=x+32+36*sin(t*2+x*.007),y2=y-h;
 path('M'+x+' '+y+' Q'+x+' '+(y-h*.52)+' '+x2+' '+y2,null,'#0c2532',r(1,4));oval(x2,y2,5,r(11,29),pick(['#faae53','#f28238','#ffe193','#9b772c']),.48+.23*sin(2*t+x*.007))
 }
 for(let i=0;i<9;i++){let x=1395+r(316)+90*sin(t),y=180+r(191)+37*cos(t+i),m=sin(6*t+i)*9-4;place(x,y,.65,.65,-.19,()=>path('M-34 '+m+' Q-15 -14 0 3 Q12 -11 35 '+m,null,'#133443',5))}
 texture(grainLayer,.72)
}
function rift(t){
 c.drawImage(landscape,0,0);
 c.save();c.globalCompositeOperation='screen';
 for(let x=-4;x<=W+6;x+=3){
 const u=x*.0038, y=393+119*sin(u+t)+78*sin(1.7*u-t)+16*sin(5*u+3*t);
 const z=156+151*(1+cos(u+2*t))*.5;
 const f=grad(x,y,x+130,y-z,'#41ffd000','#31ffdfa5','#24aca481','#597aff3e','#b56fff00');
 c.globalAlpha=.31+.39*pow(sin(7*u+t+2*sin(u*2+t)),2)+.21*r();
 path('M'+x+' '+y+'l4 0 l136 '+(-z)+' h-7Z',f)
 }
 c.restore();
 seed=833;for(let i=0;i<4;i++)mount(714+i*69,121,['#46407a','#312e60','#171c47','#0c1133'][i],.0051,.68+3*i);
 box(0,858,W,300,vert(858,1080,'#312e61','#0c1537'));
 for(let i=0;i<1285;i++){let x=r(1920),y=r(859,1083),j=cos(t*3+x*.008+y*.12);oval(x,y,r(4,64),r(.3,2.2),abs(x-1423)<r(46,136)?'#d6d7ff89':j>.73?'#488fa476':'#0d133544')}
 for(let x=0;x<1920;x+=13){if(x>492&&x<1628)continue;let h=r(138,275)*.6+133*cos(x*.003);box(x,1073-h,4,h+30,'#070d23');
 for(let j=0;j<32;j++){let y=1064-h+j*h/32,k=h*j*.0078;path('M'+x+' '+(y-22)+' l'+k+' 36 l'+(-2*k)+' 0Z','#070d23')}}
 texture(grainLayer,.75)
}
function motion(t){
 box(0,0,W,H,job==='phase'?'#fd6040':'#121024');
 place(960,540,1,1,0,()=>{
 if(job==='phase'){
 for(let j=0;j<40;j++)place(0,0,1,1,(j/40)*T+t*.5,()=>{
 let v=cos(4*T*j/40+t*3),l=260+v*61;
 line(l-93,0,l+166,0,j%2?'#18151d':'#fff2db',21);
 dot(l+198,0,9,'#fff2db')
 });
 dot(0,0,63+33*cos(2*t),'#151321');star(0,0,55+20*sin(2*t),'#fffcee')
 }else{
 const all=[];
 for(let i=0;i<142;i++)for(let j=0;j<44;j++){
 let u=i*T/142,v=j*T/44,q=1.5*u+t*2;
 let x=(491+114*cos(v))*cos(u),y=(491+114*cos(v))*sin(u),z=190*sin(3*u+t)+104*sin(v);
 let h=.44+.16*cos(t),e=y*sin(h)+z*cos(h),d=y*cos(h)-z*sin(h);
 all.push([d,x,e,u+v+t])
 }
 all.sort((a,b)=>a[0]-b[0]);for(let [d,x,y,a] of all){
 let k=1680/(2060-d);dot(x*k*1.31,y*k,1.3+k*3,'hsl('+(205+60*cos(a)+52*k)+' 95% '+(37+34*k)+'%)')
 }
 }
 })
 texture(grainLayer,.68)
}
function drawing(){
 place(800,800,1,1,0,()=>{
 if(job==='pinwheel'){
 for(let i=0;i<18;i++)place(0,0,1,1,i*T/18,()=>{
 path('M26 54 C310 69 399 -274 614 -212 C810 -145 734 -36 576 27 Q217 146 26 54Z',i%2?'#e4321c':'#fe6029','#30131a',10)
 });dot(0,0,261,'#241327');dot(0,0,247,'#fff2bb');star(0,0,213,'#251324')
 }else if(job==='fan'){
 for(let i=0;i<13;i++)place(0,375,.727,.727,-1.24+i*.195,()=>{
 path('M0 0 L-61 -970 L86 -1020 L142 -958Z',i%2?'#3b55ff':'#151eb5','#111782',6);path('M0 0 L80 -1017 L142 -957Z','#7bb8fd');
 path('M-51 -841L66 -887 L124 -820',null,'#eeeacc',24)
 });dot(0,376,75,'#353fce');dot(0,376,40,'#ffd462')
 }else if(job==='scribble'){
 path('M-703 291 C-378 308 214 -118 11 -258 C-123 -372 -325 163 211 56 Q416 29 679 -238 M332 -247 Q507 -257 693 -299 Q653 -144 577 32',null,'#ff412c',85);
 path('M-642 408 Q-280 400 -79 264',null,'#ff412c',37)
 }else{
 path('M-398 13L-698 666 L-428 573 L-337 743 L78 101 L352 724 L449 544 L711 634 L366 -27Z','#f36a30','#271e2c',24);
 burst(0,-187,554,15,'#242031','#242031',21);burst(-19,-214,550,15,'#ffcc30','#242031',20);
 dot(-19,-214,357,'#211d2c');dot(-19,-214,329,'#ffeeaa');
 place(-18,-224,1,1,-.12,()=>{let shape=new Path2D();for(let i=0;i<10;i++){let a=i*T/10-PI/2,w=i%2?132:271;shape.lineTo(w*cos(a),w*sin(a))}shape.closePath();path(shape,'#ff5924','#23192d',19)})
 }
 })
}
function draw(n){if(job==='wind')wind(n*T/216);else if(job==='rift')rift(n*T/180);else if(job==='phase'||job==='orbitals')motion(n*T/120);else drawing()}
