function draw(n){
 const t=n/30,v=out(t,1,3),dark='#101114',fg='#eff1ed',orange='#ff5c29',lilac='#c9b5ff';
 box(0,0,W,H,dark);
 for(let i=0;i<3;i++)line(54+23*i,99,71+23*i,56,orange,15)
 label('Tempo',154,102,66,fg,'ink',750,'left',-3);tag('DAILY REPORT',1022,98,24,fg,'right');
 const places=[[54,162,972,362,orange],[54,549,470,455,fg],[549,549,477,455,lilac],[54,1029,972,261,'#27292e']];
 for(let i=0;i<4;i++){
 let [x,y,w,h,f]=places[i],s=out(t,.1*i,.5+.1*i);
 withAlpha(.17+.83*s,()=>place(x,y+40*(1-s),1,1,0,()=>{
 box(0,0,w,h,f,42)
 if(i===0){
 tag('01  /  STEPS',43,70,27);label(Math.round(8420*v).toLocaleString('en-US'),35,238,177,dark,'ink',740,'left',-12,540);tag('GOAL    10,000',47,309,26);
 const a=PI*.75,stop=1.5*PI;
 for(let k=0;k<=64;k++){
 let q=a+stop*k/64,u=760+cos(q)*120,j=184+sin(q)*120;line(u,j,u+cos(q)*23,j+sin(q)*23,k/64<v*.842?dark:'#18171336',8)}
 label((84.2*v).toFixed(1)+'%',760,202,54,dark,'ink',750,'center',-3);
 }else if(i===1){
 tag('02  /  THIS WEEK',36,62,24);label('5.8K',33,172,98,dark,'ink',730,'left',-6);tag('AVG',273,167,24);
 for(let j=0;j<7;j++){let u=41+57*j,h=13+[72,133,88,110,164,55,84][j]*out(t,1+j*.065,2.6+j*.065);box(u,370-h,36,h,j===4?orange:dark,18);tag('MTWTFSS'[j],u+18,415,22,dark,'center')}
 }else if(i===2){
 tag('03  /  PULSE',36,62,24);label('126',32,172,98,dark,'ink',730,'left',-6);tag('BPM',231,167,24);
 for(let j=0;j<4;j++)line(39,232+54*j,434,232+54*j,'#1a143827',2)
 crop(29,190,420*v,249,()=>path('M37 329 H63 L83 291 L103 370 L137 222 L161 341 L188 330 H213 L229 303 L247 363 L279 252 L305 346 L331 331 H359 L372 298 L385 384 L411 229 L430 331',null,dark,9))
 }else{
 tag('DISTANCE',44,73,25,'#c9cace');tag('ACTIVE TIME',527,73,25,'#c9cace');line(488,44,488,214,'#48494e',2);
 label('6.42',38,202,117,fg,'ink',720,'left',-6);label('km',298,201,45,orange);
 label('48',522,202,117,fg,'ink',720,'left',-6);label('min',682,201,45,lilac)
 }
 }))
 }
}
