const K='#32241d',Y='#ffcb43',S='#fff0cd',F='#f15339';
function bread(y,top){
 place(540,y,1,1,-.038,()=>{
 let shape='M-304 -43C-361 -102 -251 -189 -58 -146Q72 -174 210 -121C347 -90 363 -19 291 1L220 98Q210 119 159 120L-214 99Q-260 98 -267 58Z';
 place(0,56,1,1,0,()=>path(shape,'#df7330',K,11));path(shape,'#ffb547',K,11);
 place(0,-2,.89,.79,0,()=>path(shape,'#ffe19c','#da7c30',6));
 for(let i=0;i<36;i++)oval(r(-223,176),r(-88,58),r(3,10),r(3,7),'#ebad56',-1);
 if(top){for(let dx of [-152,-65,22,109])line(dx+61,-89,dx-31,42,'#d98740',22);for(let a of [-1,1]){let x=149*a;dot(x,49,16,K);oval(x+36*a,62,22,10,'#fa8954')}arc(0,33,34,.23,PI-.23,K,10)}
 })
}
function tomato(x,y){oval(x,y+28,143,71,'#b52823',0);for(let off of [27,0]){c.beginPath();c.ellipse(x,y+off,149,68,0,0,T);c.fillStyle=off?'#b62d25':'#fb4c35';c.fill();c.strokeStyle=K;c.lineWidth=10;c.stroke()}
 place(x,y,1,.47,0,()=>{dot(0,0,118,'#ff8661');for(let i=0;i<5;i++)place(0,0,1,1,i*T/5,()=>{oval(0,-78,43,34,'#bf3727');oval(3,-85,8,19,'#ffda74')})})}
function draw(n){
 let t=n/30,d=s=>smooth(t,s,s+.22),on=s=>inside(t,s+.22,s+.56),close=s=>inside(t,s+.56,s+.96),lift=s=>182*d(s)-122*close(s);
 box(0,0,W,H,S);for(let i=0;i<1100;i++)dot(r(W),r(H),r(2),'#ae663734');
 label('SANDWICH',542,200,144,F,'ink',900,'center',-7,934);
 oval(538,920,388,57,'#e4b074');
 bread(780,false);
 place(536,742,1,1,0,()=>{let p=new Path2D();for(let i=0;i<190;i++){let a=i*T/190;p.lineTo((322+21*sin(a*15))*cos(a),(95+30*sin(a*15))*sin(a))}p.closePath();path(p,'#86c965',K,11)});
 path('M207 697L480 575L875 669L729 809Q690 831 675 797L628 763L371 795Z',Y,K,11);
 if(t>1.32)place(-910*(1-on(1.1)),0,1,1,0,()=>{tomato(388,654);tomato(676,673)});
 if(t>3.02)place(540+940*(1-on(2.8)),591,1,1,.05,()=>{
 path('M-265 -40C-216 -104 -147 -38 -80 -93C25 -167 96 -62 166 -89C333 -93 333 53 223 61C114 69 104 124 24 93C-83 84 -112 157 -205 81Q-345 39 -265 -40Z','#fffdf2',K,11);path('M-75 35Q-89 87 -58 82Q-27 74 -29 103C-26 162 20 158 19 110Q19 87 35 95C61 111 94 73 82 25Q1 -70 -75 35Z','#ffa722',K,8);line(-12,110,-12,127,'#ffe578',8)});
 bread(615-lift(1.1)-lift(2.8)-28*close(2.8),true);
 for(let side of [-1,1])for(let i=-1;i<=1;i++)place(540+side*391,537,side,1,i*.56,()=>line(0,0,48,0,F,12));
 const s1=t>=2.06,s2=t>=3.76;
 tag('EXTRAS   0'+(+s1+ +s2),540,1058,33,K,'center');
 for(let i=0;i<2;i++){
  let x=70+487*i,done=i?s2:s1;
  box(x+7,1113,448,137,K,67);outline(x,1100,448,137,67,done?i?Y:F:'#fffdf5',K,9);
  if(done)path('M'+(x+52)+' 1168l17 19l36 -40',null,K,10);
  else{line(x+53,1168,x+97,1168,K,9);line(x+75,1146,x+75,1190,K,9)}
  label(i?'Egg':'Tomato',x+257,1190,64,K,'ink',850,'center',-2)
 }
 texture(grainLayer,.84);pointer(327+490*smooth(t,2,2.8),1265-71*smooth(t,.48,1.1)+37*smooth(t,3.4,4),t,.48,3.52,max(0,1-abs(t-1.1)*6,1-abs(t-2.8)*6))
}
