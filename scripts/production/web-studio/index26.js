function draw(n){
 const t=n/30,u=smooth(t,1.6,1.92)+smooth(t,3.2,3.52),k=Math.round(u),red='#fe381d',black='#131311',white='#f4f3ec';
 box(0,0,W,H,white);
 for(let i=0;i<3;i++){let x=[72,972,1848][i];
 label(['International Design Week','Zürich, CH','Programme'][i],x,78,34,black,'ink',700,i===2?'right':'left',-1)}
 line(72,108,1848,108,black,4);
 crop(58,128,1189,314,()=>label('Form',57,399+375*(1-out(t,0,.74)),370,black,'ink',800,'left',-22,710));
 label('26',928,245+68*(1-out(t,.09,.7)),121,red,'ink',650,'right',-8);
 label('15—17 May',78,542,72,black,'ink',650,'left',-4)
 label('2026',917,542,72,black,'ink',650,'right',-4);
 line(76,595,934,595,black,3);
 box(74,645+u*117,860,117,red);
 for(let i=0;i<3;i++){const y=645+i*117;line(74,y,934,y,black,2);
 tag('0'+(i+1),98,y+72,30);
 label(['Type & Space','Moving Image','New Objects'][i],222,y+77,55,black,'ink',650,'left',-2);
 arrow(876,y+59,.95,black,i===k?-.77:0)}
 line(74,996,934,996,black,2);
 let s=out(t,0,.78);
 place(1421,548,s,s,u*PI/6,()=>{
 for(let j=0;j<15;j++){
 let a=j*T/15;let length=166+211*out(t,j*.019,.47+j*.019);
 line(165*cos(a),165*sin(a),length*cos(a),length*sin(a),black,56)
 }
 });
 dot(1421,548,135*s,red);label('0'+(k+1),1421,584,102,black,'ink',750,'center',-7);
 tag('F / 26',1016,990,23);tag(['09:30','13:00','16:45'][k],1832,990,23,black,'right');
 texture(grainLayer,.71)
}
