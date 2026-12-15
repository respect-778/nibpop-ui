const Y='#ffd136',white='#f2eedf';
function cell(x,y,old,next,q,f){
 function half(v,up,k=1){
  place(x,y,1,k,0,()=>crop(0,up?-80:0,88,80,()=>{
   box(0,-79,88,158,up?vert(-79,0,'#3d3e41','#27282b'):vert(0,79,'#1e2022','#323235'),9);
   label(v,44,35,102,f,'mono',500,'center');
   if(k<1)box(0,-79,88,158,'rgba(0,0,0,'+(.7*(1-k))+')')
  }))
 }
 half(next,true);half(old,false);
 if(q<.5)half(old,true,cos(q*PI));else if(q>.5)half(next,false,-cos(q*PI));
 box(x,y-2,88,5,'#080809');
 for(let dx of [0,82]){box(x+dx,y-10,6,20,'#717276',2);dot(x+dx+3,y,2,'#080809')}
}
function draw(n){
 const t=n/30;box(0,0,W,H,vert(0,H,'#232323','#0e0f10'));
 let k=smooth(t,1.2,2.05);
 outline(64,77,1792,926,41,vert(0,H,'#232426','#18191b'),'#44464b',4);
 box(131,137,107,112,Y,20);outline(155,152,59,65,10,null,ink,6);box(164,164,41,24,ink,5);
 for(let a of [-1,1]){dot(185+14*a,202,5,ink);line(185+18*a,217,185+29*a,232,ink,5)}
 label('DEPARTURES',270,224,88,Y,'ink',800,'left',1);
 arc(1724,191,49,0,T,Y,4);place(1724,191,1,1,k*T,()=>{arc(0,0,22,-1.2,3.52,Y,5);path('M11 -5L24 -17L34 -2',null,Y,5)});
 line(135,294,1785,294,'#646564',2);
 for(let [x,l] of [[119,'TIME'],[628,'DESTINATION'],[1589,'PLATFORM']])tag(l,x,364,31,'#c8c8c3');
 const rows=['08:20HARBOR    02','10:15OAKLAND   03','10:30WESTPORT  01'];
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
  const next=j?ch:'09:45HILLSIDE  05'[i],p=j?1:step(t,1.2+i*.055,1.64+i*.055);
  cell(113+96*i+34*(i>=5)+36*(i>=15),480+184*j,ch,next,p,i<5?Y:white)
 }));
 texture(grainLayer,.66);
 pointer(1561+176*smooth(t,.49,1.2),325-119*smooth(t,.49,1.2),t,.49,1.85,clamp(1-abs(t-1.2)*6))
}
