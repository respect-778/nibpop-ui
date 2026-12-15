let fascia;
const dark='#282922',vin='#eb531b',ivory='#fff7d9';
const chrome=(x,y,r)=>grad(x-r,y-r,x+r,y+r,'#827c72','#fffef7','#c8c0ae','#fffce9','#afa699','#615d52');
function prepare(){
 fascia=make(()=>{
 box(0,0,W,H,grad(270,30,1350,1210,'#ffc867','#ff9536','#ef6120'));
 cast(31,74,75,'#68280675',()=>box(237,201,1460,748,'#642b13',80));
 for(const x of [350,1390])box(x,893,180,67,vert(912,966,'#231d18','#584336'),14);
 box(430,130,1063,185,chrome(910,210,600),76);
 box(446,146,1031,190,'#393630',64);
 box(491,191,940,116,'#e88832',33);
 box(179,181,1562,755,vert(184,928,'#fff7d7','#a99778','#b29673','#92775e'),87);
 box(179,160,1562,749,vert(153,913,'#fffdef','#f8edcf','#e5d8bb','#c9b79d'),84);
 outline(194,174,1531,717,71,grad(240,130,920,930,'#fff9e4','#efe5ca','#e1d2b5'),'#fff7e282',4);
 for(const x of [246,1674])for(const y of [229,840]){
 dot(x,y,12,'#b7a989');dot(x,y,10,chrome(x,y,11));line(x-4,y+5,x+4,y-5,'#85775e',3);
 }
 // A circular grille of individually bevelled holes.
 const cx=559,cy=529;
 dot(cx,cy,302,vert(229,835,'#bfad8d','#fffae2'));dot(cx,cy,297,vert(239,824,'#f5ecd7','#d5c4a7'));
 for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){
 let x=20*i+abs(j%2)*10,y=j*18;if(x*x+y*y>278**2)continue;
 let a=cx+x,b=cy+y;dot(a,b+2,7.4,'#fffce9');dot(a,b,7.2,'#a99982');dot(a,b-.3,6.5,vert(b-7,b+5,'#161812','#423c2f'));
 }
 outline(894,237,748,253,32,'#fff9e6','#fffdeb',5);
 box(893,233,750,251,vert(233,484,'#9b8d77','#ece4cb'),30);
 box(901,243,734,232,vert(242,476,'#151511','#25261f','#3c3c30'),23);
 for(let j=0;j<=100;j++){
 const x=947+j*6.42,ht=j%10===0?51:j%5===0?34:18;
 line(x,405,x,405-ht,j%5?'#bab59d':ivory,j%5?1.7:3);
 if(j%10===0)tag(88+j*.2+'',x,334,31,ivory,'center');
 }
 line(939,418,1596,418,'#f2b35d',2);
 for(let j=0;j<3;j++)box(925+17*j,555,11,39,vin,5);
 label('FIELD RADIO',987,592,46,dark,'ink',870,'left',-1.5,300);
 line(923,632,1290,632,'#b4a787',2);
 tag('FM',924,701,28,dark);tag('MHz',924,749,26,dark);
 tag('TUNE',1473,843,23,dark,'center');
 for(let j=0;j<=32;j++)place(1473,669,1,1,(-135+j*270/32)*PI/180,()=>line(0,-161,0,j%4?-154:-143,dark,j%4?2:4));
 cast(6,16,14,'#46311466',()=>dot(1473,669,132,dark));
 dot(1473,669,126,chrome(1473,669,116));
 for(let j=0;j<110;j++)place(1473,669,1,1,T*j/110,()=>line(0,-125,0,-111,'#44372670',2));
 dot(1473,669,111,'#9d9386');dot(1473,669,108,vert(557,784,'#fffef3','#c7c1ae'));
 dot(1473,669,100,grad(1403,563,1543,760,'#cfc9bb','#fffef2','#e3ddd1'));
 for(let i=1;i<45;i++)arc(1473,669,2.2*i,0,T,'#91888127',.9);
 texture(grainLayer,.55)
 })
}
function draw(n){
 const t=n/30,z=step(t,1.2,3.4),u=1-(1-z)**2*(1+.52*z),freq=88.4+16.2*u,ang=(-112+216*u)*PI/180,x=947+642*(freq-88)/20,live=t>=3.4;
 c.drawImage(fascia,0,0);
 cast(0,0,12,'#ff4529',()=>box(x-3.5,248,7,221,'#ff4e22',2));
 path('M'+x+' 408l-13 29h26Z','#ff5827');
 area('M918 251H1621V459H918Z',()=>path('M877 223H1105L973 480H754ZM1154 222H1230L1102 480H1022Z','#fffde30c'));
 label(freq.toFixed(1),1294,749,119,dark,'mono',500,'right',-7,299);
 dot(938,804,13,'#908465');dot(938,803,10,live?'#41cd5a':'#636254');
 if(live)glow(938,803,32,'#48ec59a9');
 tag('ST',965,812,24,dark);
 for(let j=0;j<26;j++){let v=live?7+29*abs(cos(j*.238+t*6))*abs(sin(j*.36-t*5)):4;box(1030+j*10,804-v/2,6,v,j<20?dark:vin,3)}
 place(1473,669,1,1,ang,()=>line(0,-90,0,-53,vin,11));
 const px=1473+75*sin(ang),py=669-75*cos(ang),f=smooth(t,.6,1.2);
 pointer(px+256*(1-f),py+170*(1-f),t,.55,3.53,smooth(t,1.09,1.2)*(1-smooth(t,3.4,3.53)))
}
