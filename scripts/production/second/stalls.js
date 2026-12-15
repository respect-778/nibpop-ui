const bg='#072c31',deep='#062326',gold='#f6d08d',gd='#a98454',pearl='#fff0c6';
let ballroom,ticket;
function fanDeco(x,y,r,angle,col=gold){
 place(x,y,r,r,angle,()=>{
 for(let i=-6;i<=6;i++){
  let a=i*.21;line(0,0,cos(a)*sin(a)*113,-85*cos(a),col,1.65)
 }
 path('M-57 -38Q-23 -50 0 -85Q23 -50 57 -38L0 0Z',null,col,2);
 star(0,-61,11,col)
 })
}
function prepare(){
 ballroom=make(()=>{
 box(0,0,W,H,grad(0,0,1510,1100,'#114748',bg,deep));
 for(let x of [40,1880])for(let y of [40,1040])place(x,y,x===40?1:-1,y===40?1:-1,0,()=>{
  for(let j=0;j<3;j++)path('M'+(j*9)+' 261V'+(110-j*22)+'H'+(62+j*24)+'V'+(j*9)+'H306',null,j===2?gold:gd,1.7);
  star(24,34,21,gold)
 });
 for(let y of [40,1040])line(316,y,1604,y,gd,2);
 for(let x of [40,1880])line(x,301,x,779,gd,2);
 label('The Grand Hall',637,175,90,pearl,'ser',480,'center',-3);
 for(let k of [-1,1]){line(638+326*k,145,638+435*k,145,gd,2);star(638+392*k,145,16,gold)}
 path('M196 328Q632 210 1070 328L1058 301Q631 179 208 301Z',grad(196,0,1070,0,'#956834','#f6cf8b','#fbe9ba','#d7a05d','#926e36'));
 path('M201 343Q633 224 1067 343',null,gold,2);
 label('STAGE',636,339,28,gold,'ink',540,'center',8);
 for(let j=0;j<4;j++)tag('ABCD'[j],140,448+121*j,34,gold,'center');
 for(let k=0;k<2;k++)place(431+k*336,925,1,1,0,()=>{
  outline(-93,-18,32,31,8,k?gold:'#195354',k?gold:gd,3);
  label(k?'Selected':'Available',-41,8,32,pearl,'ink',450);
 });
 for(let y=285;y<879;y+=11)dot(1154,y,1.5,gd);
 fanDeco(1154,258,.69,0);fanDeco(1154,899,.69,PI);
 texture(grainLayer,.71)
 });
 ticket=make(()=>{
 box(0,0,544,806,'#fce8b8');
 outline(14,14,516,778,2,null,gd,2);
 outline(21,21,502,764,1,null,gd,1.5);
 fanDeco(272,146,1.15,0,bg);
 for(let k of [-1,1]){line(272+k*94,116,272+k*207,116,gd,2);star(272+k*143,116,16,gd)}
 label('NOCTURNE',272,238,73,bg,'ser',630,'center',-2.7,467);
 label('EVENING SHOW',272,294,26,bg,'ink',640,'center',6);
 line(52,341,492,341,gd,2);
 tag('SEATS',53,407,25,bg);tag('QTY',487,407,25,bg,'right');
 for(let i=0;i<39;i++)box(41+12*i,549,7,2,gd);
 c.globalCompositeOperation='destination-out';
 for(let x of [0,544]){dot(x,550,35,'#fff');for(let y of [0,806])dot(x,y,38,'#fff')}
 for(let i=10;i<542;i+=15)for(let y of [0,806])dot(i,y,5,'#fff');
 c.globalCompositeOperation='source-over';texture(grainLayer,.57)
 })
}
function draw(n){
 const t=n/30,k=t>=2.5?2:t>=1.5?1:0,yes=t>=4,appear=out(t,4,4.47);
 c.drawImage(ballroom,0,0);
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  let x=246+111*i,y=437+121*j,active=j===2&&(i===3||i===4),a=t-(1.5+i-3);
  const press=active?sin(PI*step(a,-.1,.03)):0,selected=active&&a>=0;
  const u=1-press*.12+(active?.13*sin(PI*step(a,.03,.34)):0);
  place(x,y,u,u,0,()=>{
   let seat=selected?gold:'#1b5556',edge=selected?pearl:'#ba9b63';
   if(selected)glow(0,0,75,'#f5c67253');
   outline(-37,-42,74,68,17,seat,edge,2.4);
   outline(-45,0,11,36,5,seat,edge,2);
   outline(34,0,11,36,5,seat,edge,2);
   outline(-34,16,68,20,6,seat,edge,2);
   tag(i+1+'',0,-1,27,selected?bg:'#f1e3c1','center');
  })
 }
 const press=sin(PI*step(t,3.92,4.12));
 place(1240,154-42*appear,1,1,0,()=>{
  cast(6,20,15,'#001616ad',()=>c.drawImage(ticket,0,0));
  label(['—','C4','C4, C5'][k],50,492,66,bg,'ser',600);
  label(k+'',485,492,66,bg,'ser',600,'right');
  box(56,616+5*press,432,111,yes?'#973c2a':k?bg:'#9f9678',2);
  label(yes?'Confirmed':'Confirm',272,688+5*press,46,pearl,'ser',550,'center');
  if(yes){place(116,667,appear,appear,0,()=>path('M-12 0L-2 10L15 -12',null,pearl,5))}
 });
 let a=smooth(t,.67,1.5),b=smooth(t,1.88,2.5),d=smooth(t,2.93,3.98);
 const click=[1.5,2.5,4].reduce((v,h)=>v+sin(PI*step(t,h-.083,h+.12)),0);
 pointer(345+234*a+111*b+940*d,862-176*a-16*sin(PI*b)+156*d-60*sin(PI*d),t,.59,4.07,click)
}
