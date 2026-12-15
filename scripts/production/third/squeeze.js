const forest='#123d31',C=['#fd932a','#8cb83b','#ed5c5f','#6374c3'],base=[42,35,24,17],gain=[36,21,74,47];
function fruit(i){
 if(i<2){
 dot(0,0,53,C[i]);dot(0,0,45,'#fff6d4');
 for(let k=0;k<9;k++)place(0,0,1,1,T*k/9+.2,()=>{path('M0 -7 L-11 -37Q0 -44 11 -37Z',C[i]);line(2,-22,4,-32,'#ffffff6c',3)})
 }else if(i===2){
 path('M-49 -17C-48 -44 -18 -47 0 -35C70 -62 64 11 9 50Q-2 62 -20 41Q-53 5 -49 -17Z',C[i]);
 for(let k=-1;k<2;k++)place(0,-34,1,1,k*.92,()=>oval(0,-7,11,25,forest));
 for(let y=-1;y<=2;y++)for(let x=-1;x<=1;x++)if(y<2||!x)oval(20*x+4*(y%2),14*y,2,4,'#fff2b2')
 }else{
 dot(0,0,51,C[i]);dot(-8,-8,41,'#8696d6');place(-10,-8,1,1,.25,()=>{for(let j=0;j<5;j++)place(0,0,1,1,T*j/5,()=>path('M0 -26L-14 2H14Z','#314175'));dot(0,0,11,'#6374c3')});arc(0,0,42,3.47,4.46,'#c2d3ff',5)
 }
}
function draw(n){
 let t=n/30,p=step(t,1,5),m=Math.round(480+240*p);
 box(0,0,W,H,'#fff6dc');label('JUICE BAR',124,196,133,forest,'ink',900,'left',-6);
 tag(String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),1782,195,100,forest,'right');
 line(130,254,1780,254,forest,4);
 for(let j=0;j<=4;j++){let x=573+274*j;line(x,311,x,902,'#d8d7bc',2)}
 for(let i=0;i<4;i++){
 let rank=i;
 for(let k=0;k<4;k++)if(i!==k){let x=(base[k]-base[i])/(gain[i]-gain[k]);if(x>0&&x<1)rank+=(k>i?1:-1)*smooth(p,x-.04,x+.04)}
 let v=base[i]+gain[i]*p,y=379+148*rank,w=v*10.96;
 place(0,y,1,1,0,()=>{
  box(108,-63,436,126,'#fff6dc',37);place(187,0,1,1,0,()=>fruit(i));label(['Orange','Lime','Strawberry','Blueberry'][i],276,16,49,forest,'ink',640,'left',-1);
  box(573,-46,w,92,C[i],46);label(Math.round(v),606+w,20,56,forest,'ink',760)
 })
 }
 line(144,967,1776,967,'#d5d9bf',12);line(144,967,144+1632*p,967,forest,12);dot(144+1632*p,967,20,forest);texture(grainLayer,.41)
}
