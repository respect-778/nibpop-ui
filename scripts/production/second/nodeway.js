const mint='#65ffbe',white='#effaf6',dim='#879f9e',grid='#264747',cx=1392,cy=530,R=350;
const regions=[
 [[-8,36],[9,38],[26,31],[34,30],[44,14],[52,10],[41,0],[38,-13],[29,-33],[18,-35],[12,-20],[9,2],[-2,6],[-10,4],[-18,15],[-13,27]],
 [[-9,36],[-8,44],[1,43],[-5,49],[10,54],[4,58],[19,69],[43,69],[46,64],[64,71],[116,76],[163,69],[181,66],[162,59],[148,60],[142,51],[139,41],[129,42],[125,34],[118,35],[122,25],[107,20],[104,9],[95,16],[85,22],[77,7],[67,22],[57,25],[49,27],[48,36],[38,36],[28,42],[20,38],[18,44],[10,45],[7,50],[0,43],[-4,36]],
 [[33,31],[51,26],[58,21],[44,12],[38,21]], [[-8,50],[-3,59],[2,52]], [[49,-13],[48,-23],[43,-26],[44,-17]],
 [[-83,10],[-70,12],[-55,4],[-36,-7],[-42,-19],[-55,-35],[-65,-55],[-71,-45],[-71,-22],[-82,-5]],
 [[-164,65],[-146,72],[-105,73],[-73,70],[-55,52],[-79,42],[-82,25],[-96,30],[-90,17],[-78,8],[-88,13],[-107,22],[-126,51],[-160,59]], [[-68,77],[-26,85],[-20,72],[-47,59]],
 [[97,5],[122,-5],[131,0],[117,-10],[106,-6]], [[112,-21],[130,-11],[153,-23],[146,-39],[114,-34]]
];
let stars=[];
function prepare(){
 const continents=regions.map(points=>{let p=new Path2D();for(const [x,y] of points)p.lineTo(x,y);p.closePath();return p});
 for(let j=-86;j<88;j+=1.55){
  const lat=j*PI/180;
  for(let i=-180;i<180;i+=1.65/cos(lat)){
   const land=continents.some(p=>c.isPointInPath(p,i,j));
   if(land||r()<.085)stars.push([lat,i*PI/180,land,r(.77,1.18)])
  }
 }
}
function draw(n){
 const t=n/30,phi=(5+t*7.4)*PI/180,stage=min(3,max(0,(n-54)/30)),done=floor(stage);
 box(0,0,W,H,'#081112');
 for(let i=0;i<29;i++)for(let j=0;j<16;j++)dot(i*70+25,j*70+15,1.5,'#29403c');
 glow(cx,cy,588,'#14584875');
 path('M86 100L110 53L134 100L110 88Z',mint);label('NORTHSTAR',156,95,44,white,'ink',760,'left',2);
 tag('PRODUCTION    /    01',1829,90,26,dim,'right');
 line(84,137,1836,137,grid,2);line(84,933,1836,933,grid,2);
 tag('01   /   DEPLOYMENT',90,246,26,mint);
 const typed='deploy NORTHSTAR'.slice(0,floor(step(t,.4,1.6)*16+.001));
 label('>',87,369,69,mint,'mono',500);
 label(typed,151,369,69,white,'mono',500);
 if(t<1.8&&(t>.4||n%12<8))box(155+typed.length*41.4,310,18,66,mint);
 line(90,432,852,432,grid,2);
 for(let i=0;i<3;i++){
  const y=520+136*i,f=clamp(stage-i),finish=done>i;
  if(finish){
   dot(115,y-14,23,mint);path('M103 '+(y-15)+'l9 10 16 -19',null,'#081413',5)
  }else{
   arc(115,y-14,20,0,T,grid,4);
   if(f>0)arc(115,y-14,20,t*10,t*10+4,mint,4);
  }
  label(['Build','Upload','Publish'][i],172,y,49,f>0?white:dim,'mono',500);
  box(482,y-23,244,16,'#263a38',2);
  for(let j=0;j<22*f;j++)box(482+j*11,y-23,8,16,mint,1);
  tag(Math.round(f*100)+'%',851,y-1,32,f>0?mint:dim,'right');
 }
 function pos(a,b,rad=R){
  const x=cos(a)*sin(b-phi),y=-sin(a),z=cos(a)*cos(b-phi);
  return [cx+rad*(x*.977-y*.213),cy+rad*(y*.977+x*.213),z]
 }
 dot(cx,cy,R,sun(cx-88,cy+47,465,'#061c1d','#082020','#0a3534'));
 arc(cx,cy,R,0,T,'#57a38e',2);
 for(let i=0;i<24;i++){
  let p=new Path2D(),down=false;
  for(let j=0;j<=130;j++){
   let [x,y,z]=i<15?pos(PI*(j/130-.5),T*i/15):pos((i-19)*PI/10,T*j/130);
   if(z>0){if(down)p.lineTo(x,y);else p.moveTo(x,y)}down=z>0
  }path(p,null,'#4cb69956',1.4)
 }
 for(let [a,b,land,r] of stars){
  const [x,y,z]=pos(a,b);
  if(z<=0)continue;
  dot(x,y,(land?3.1:1.4)*r*(.48+.52*sqrt(z)),land?'#52ce9e':'#56d3af79')
 }
 const nodes=[[51,0],[1,35],[34,84]].map(([a,b])=>pos(a*PI/180,b*PI/180));
 for(let i=0;i<3;i++){
  let [x,y]=nodes[i],active=i<done;
  if(active&&i<2){
   let [x2,y2]=nodes[i+1],part=clamp(stage-i-1),p=new Path2D();p.moveTo(x,y);
   for(let k=0;k<=80;k++){
    let u=k*part/80;p.lineTo(x+(x2-x)*u+103*sin(PI*u),y+(y2-y)*u-104*sin(PI*u))
   }
   path(p,null,'#e8ffc1',3)
  }
  if(active){let pulse=((t-.8)%1);glow(x,y,39,mint);arc(x,y,16+24*pulse,0,T,'#7bffba80',2);dot(x,y,11,white)}
  else {dot(x,y,10,'#113535');arc(x,y,10,0,T,mint,2)}
 }
 dot(103,1000,10,done===3?mint:dim);
 tag(done===3?'LIVE':t>=1.8?'DEPLOYING':'READY',138,1011,31,done===3?mint:white);
 tag('NODES   '+done+'/3',1832,1011,32,mint,'right')
}
