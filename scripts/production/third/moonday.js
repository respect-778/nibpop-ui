let sky,moon;
function prepare(){
 sky=make(()=>{
 box(0,0,W,H,vert(0,1350,'#07122a','#17274a','#101e37'));
 for(let i=0;i<265;i++){let x=r(W),y=r(15,615);dot(x,y,r(.5,2),'#cedbffae');if(i%16===0)star(x,y,r(5,16),'#ffdfa1')}
 glow(540,378,417,'#ffcb6942');
 arc(540,372,259,0,T,'#ebbd7735',2);arc(540,372,290,.8,2.32,'#f5d29356',2)
 });
 moon=make(()=>{
 dot(540,372,214,grad(439,210,617,626,'#fff6d2','#ffda8b','#e7944c'));
 for(let i=0;i<230;i++){let rad=pow(r(),3)*23+2,a=r(T),m=r(206-rad),x=540+m*cos(a),y=372+m*sin(a);oval(x,y+rad*.12,rad,rad*.92,'#ffffcc69');dot(x,y,rad,'#c88a413b')}
 texture(grainLayer,.9)
 })
}
const px=i=>142+((i-1)%7)*133,py=i=>872+floor((i-1)/7)*115;
function draw(n){
 let t=n/30,a=smooth(t,1.4,1.72),b=smooth(t,3.1,3.42),d=t<1.4?4:t<3.1?14:21;
 c.drawImage(sky,0,0);c.drawImage(moon,0,0);
 let phase=(4+10*smooth(t,1.4,2.15)+7*smooth(t,3.1,3.85))*T/28;
 let p=new Path2D();let side=phase>PI?1:-1;
 for(let i=0;i<=220;i++){let a=i*PI/220;p.lineTo(540+side*215*sin(a),372+215*cos(a))}
 for(let i=220;i>=0;i--){let a=i*PI/220;p.lineTo(540-side*cos(phase)*215*sin(a),372+215*cos(a))}
 path(p,'#061631e9');arc(540,372,214,0,T,'#ffebba73',1.7);
 label('MOON DIARY',81,115,46,'#fff2c6','ser',480,'left',4);tag('DAY   '+String(d).padStart(2,'0'),993,110,30,'#ffda92','right');
 line(93,690,987,690,'#687189',2);[...'MTWTFSS'].forEach((v,i)=>tag(v,px(i+1),774,31,'#8ea7c6','center'));
 let x=px(4)+(px(14)-px(4))*a,y=py(4)+115*(a+b);
 dot(x,y,49,'#ffd28c1a');arc(x,y,50,0,T,'#ffd490',4);
 for(let i=1;i<=28;i++)label(i,px(i),py(i)+15,42,i===d?'#ffd491':'#eceaff','ink',i===d?800:500,'center');
 pointer(621+351*smooth(t,.57,1.4),906+99*smooth(t,.57,1.4)+115*smooth(t,2.47,3.1),t,.57,3.45,max(0,1-abs(t-1.4)*8,1-abs(t-3.1)*8))
}
