const blue='#123eff',black='#101319',bg='#f8f7f2';
function draw(n){
 const t=n/30,weight=Math.round(200+700*smooth(t,1,2.6)-250*smooth(t,3,4)),u=(weight-100)/800;
 box(0,0,W,H,bg);
 line(80,155,1840,155,black,3);
 for(let j=0;j<4;j++)box(80+20*j,64,4+4*j,55,blue);
 label('Type Lab',178,116,65,black,'ink',780,'left',-3);
 tag('SPECIMEN    /    03',780,104,28,black);
 tag('VARIABLE   GROTESK',1840,104,28,black,'right');
 for(let i of [283,379,584,686]){
  c.save();if(i!==584)c.setLineDash([8,10]);line(79,i,1841,i,i===584?blue:'#b2c1f1',i===584?2.3:1.8);c.restore();
 }
 label('Shape.',953,584,420,black,'ink',weight,'center',-13,1620);
 for(let x of [80,1840])for(let y of [283,584]){box(x-6,y-6,12,12,bg);outline(x-5,y-5,10,10,1,null,blue,2)}
 tag('WGHT',80,823,30,blue);
 label('Weight',251,828,53,black,'ink',620,'left',-2);
 label(String(weight),1832,832,119,blue,'mono',500,'right',-6);
 const x=106+1708*u;
 box(103,904,1714,8,'#d2d5dd',4);box(103,904,x-102,8,blue,4);
 for(let i=0;i<=8;i++){
  let a=106+i*213.5;
  dot(a,908,8,a<=x?blue:'#b5b7c0');tag(String(100+i*100),a,990,29,black,'center');
 }
 const press=smooth(t,.91,1.01)*(1-smooth(t,4,4.12));
 dot(x,908,28+6*press,blue);dot(x,908,9,bg);
 const move=1-smooth(t,.32,1);
 pointer(x+115*move,914-192*move,t,.24,4.15,press);
 texture(grainLayer,.24)
}
