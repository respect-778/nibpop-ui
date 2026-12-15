const N='#0f1015',orange='#ff9c58',violet='#ba97fc',mint='#55dbba',off='#888c99';
let strips=[];
function prepare(){
 for(let k=0;k<3;k++){
 const f=[mint,orange,violet][k],w=k===1?316:632;
 strips[k]=make(()=>{
 let bw=w-9;
 box(0,0,bw,237,f,17);label('ABC'[k]+'    /    0'+(w/158)+'s',20,47,31,N,'mono');
 let p=new Path2D();p.roundRect(7,65,bw-14,165,10);
 area(p,()=>{for(let j=0;j<w/158;j++)place(158*j,65,1,1,0,()=>{
   crop(0,0,157,165,()=>{
   box(0,0,158,165,vert(0,165,['#113251','#683649','#201644'][k],['#ec8994','#f48d50','#ae77ce'][k],'#181837'));dot(109-j*14,34,17,'#fff7cd');
   for(let z=0;z<2;z++){for(let x=0;x<161;x+=23){let y=r(45,101)+z*18;box(x,y,25,151,z?'#0f182c':'#392948');
    for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(r()<.5)box(x+3+a*6,y+5+b*9,3,4,pick([f,'#ffc872']))}}
   box(0,139,158,27,'#182138');for(let a=0;a<60;a++)box(r(154),r(140,165),r(3,14),1,pick([f,'#807f95','#cf685a']));
   line(41+j*11,79,41+j*11,145,'#0f1323',4);line(41+j*11,79,66+j*11,79,'#0f1323',5);glow(64+j*11,83,28,'#ffce67bf');line(58+j*11,82,69+j*11,82,paper,3);
   });})});
 box(0,257,bw,138,f,16);for(let x=11;x<bw-11;x+=5){let v=6+r(9,49)*(.32+.68*abs(sin(x*.035+2*k)));line(x,326-v,x,326+v,'#17172ab8',2.9)}
 })
 }
}
function draw(n){
 const t=n/30,sel=t>=1.2&&t<2.6,b=1-smooth(t,2.6,2.85),shift=smooth(t,2.85,3.5);
 box(0,0,W,H,vert(0,H,'#22242d','#0d0e13'));box(118,133,57,67,mint,9);path('M139 149L161 166L139 185Z',N);label('NIGHT WALK',201,188,61,paper,'ink',780,'left',-1);
 tag(t<3.5?'00:00:10:00':'00:00:08:00',1021,185,43,paper,'right');line(1080,124,1080,207,'#444657',3);
 arc(1183,168,21,PI*1.15,T+1.5,t>=2.85?paper:off,5);path('M1161 141L1160 163L1182 160',null,t>=2.85?paper:off,5);
 box(1288,113,516,107,sel?orange:'#343641',23);let f=sel?N:'#989aa5';arrow(1355,168,.87,f);arrow(1410,168,.87,f,PI);label('Ripple delete',1453,182,46,f);
 line(118,292,1803,292,'#434553',2);box(78,354,1764,622,'#17181f',28);
 tag('V1',145,624,34,off,'center');tag('A1',145,842,34,off,'center');line(203,376,203,925,'#383944',2);
 for(let j=0;j<=50;j++){let x=233+31.6*j;if(j%5===0)tag(''+j/5,x,407,28,'#b2b5c6','center');line(x,458,x,458-(j%5===0?23:9),'#7e8296',3)}
 for(let i=0;i<3;i++){let x=233+[0,632,948-316*shift][i];if(i===1&&b===0)continue;
  place(x,496,i===1?b:1,1,0,()=>{c.drawImage(strips[i],0,0);if(i===1&&sel){for(let [y,h] of [[0,237],[257,138]])outline(-3,y-3,313,h+6,18,null,'#fff7dd',7)}})}
 line(861,455,861,927,'#fff',4);path('M843 419H879V448L861 471L843 448Z','#fff');
 const p=smooth(t,1.9,2.57);pointer(731+258*smooth(t,.3,1.2)+556*p,762-92*smooth(t,.3,1.2)-494*p,t,.3,3,max(0,1-abs(t-1.2)*7,1-abs(t-2.6)*7))
}
