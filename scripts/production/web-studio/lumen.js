function draw(n){
 let t=n/30,play=t>=1&&t<4,elapsed=step(t,1,4),a=elapsed*T;
 const cream='#f5f8ff';
 box(0,0,W,H,vert(0,H,'#091331','#151248','#0c214f'));
 for(let i=0;i<6;i++){
 let x=490+628*cos(i+1.11+t*.51),y=672+530*sin(i*1.78+t*.76);
 glow(x,y,669,['#185afe','#ea55bd','#6c50fa','#96f0fc','#ba81fc','#006dee'][i]+'b5')}
 for(let i=0;i<54;i++){
 let q=i/54,x=85*sin(t*.98+i*.017),y=-148+i*7;
 path('M-180 '+(1050+y)+' C83 '+(1282+y)+' '+(798+x)+' '+(720+y)+' 1248 '+(178+y),null,grad(0,0,W,H,'#b7faff08','#daecff51','#d8c8ff32'),i%13===0?3:1.15)}
 let dis=64-64*out(t,0,.8);
 place(540,656+dis,1,1,0,()=>{
 c.save();c.shadowColor='#12102b55';c.shadowOffsetY=55;c.shadowBlur=75;
 let glass=outline(-422,-541,844,1082,54,grad(-422,-541,410,530,'#ffffff39','#6566a6ac','#151541ad'),grad(-422,-541,410,530,'#ffffffca','#ece2ff24','#ffffff70'),2.5);c.restore();
 area(glass,()=>{c.save();c.filter="blur(32px)";c.drawImage(screenC,-540,-656-dis);c.restore();glow(158,-203,532,'#4f91e78f');glow(-376,-234,520,'#cfb8ff3d');glow(274,487,510,'#6e306c56')});
 tag('NOW PLAYING',-355,-456,23,cream);for(let k=0;k<3;k++)dot(305+k*23,-467,5,cream);
 place(0,-166,1,1,a,()=>{
 c.save();c.shadowColor='#08102f8d';c.shadowBlur=47;dot(0,0,262,'#111638');c.restore();
 let halo=c.createConicGradient(0,0,0);stops(halo,['#ffcfde','#fc7364','#743ece','#51abfc','#7ffafa','#c475f7','#ffcfde']);dot(0,0,258,halo);
 for(let k=0;k<79;k++){let d=251-k*2.16;c.beginPath();c.arc(0,0,d,0,T);c.strokeStyle=k%4===0?'#30304b6e':'#3310446b';c.lineWidth=1.24;c.stroke()}
 dot(0,0,108,'#0b113d');dot(0,0,93,'#1e2454');star(0,0,77,'#fff2da');dot(0,0,13,'#050921');
 dot(8,-191,14,'#fffcf7');dot(179,-41,5,'#fff');
 });
 label('Lumen',0,201,90,cream,'ink',600,'center',-4);
 label('Azure Tape    /    07',0,249,28,'#dddaf5','ink',500,'center',1)
 seed=93;for(let i=0;i<85;i++){let x=-339+8*i,amp=5+r(5,39)*(.63+.37*cos(.34*i+a*2));line(x,333-amp,x,333+amp,i<85*elapsed?'#faffff':'#dddfff61',4.5)}
 let radius=55-(t<1.079&&t>.91?5:0);
 dot(0,445,radius,cream);
 if(!play)path('M-10 422L22 445L-10 467Z','#28214b');else for(let b of [-12,4])box(b,427,9,36,'#28214b',4);
 for(let d of [-1,1])place(d*177,445,d,1,0,()=>path('M-17 -17 L8 0 L-17 17Z M8 -17 H14 V17 H8Z',cream))
 });
 texture(grainLayer,.54)
}
