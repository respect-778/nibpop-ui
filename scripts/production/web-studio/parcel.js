function icon(x,y,rows,sz,pal){rows.forEach((row,j)=>[...row].forEach((s,i)=>{if(pal[s])box(x+i*sz,y+j*sz,sz+.15,sz+.15,pal[s])}))}
function draw(n){
 const t=n/30,f=step(t,.8,3.8),k=floor(20*f),done=k===20;
 const dark='#13142c',gray='#d4d3cb',blue='#2320a5',sun='#ffea67';
 box(0,0,W,H,'#64c6ff');
 let pal={X:dark,W:'#fff',B:'#4668e4',G:'#adb1cf',Y:'#ffba28',L:sun,P:'#ed6487',S:'#c2eaff'};
 for(let i=0;i<7;i++)icon((i*363+Math.round(t*2)*9)%2390-330,[124,260,73,141,36,213,77][i],['    WWWWW   ','   WWWWWWW  ',' WWWSWWWWWW ','WWWWWWWWWWWW','SSSSSSSSSSSS'],18,pal);
 for(let i=0;i<3;i++)for(let x=0;x<1920;x+=12){
 let y=roundGrid(655+i*139+91*sin(x*.006+i*4));
 box(x,y,12,H-y,['#2b816d','#56b460','#97db52'][i]);box(x,y,12,12,['#61b778','#98dc61','#dcfc82'][i])
 }
 function roundGrid(v){return Math.round(v/12)*12}
 for(let j=0;j<88;j++){
 let x=r(W),y=r(913,1090);if(j%4)box(x,y,19,6,'#6eaf48');else icon(x,y,[' P ','PYP',' P '],7,pal)}
 function panel(x,y,w,h,f,raised=true){
 box(x,y,w,h,dark);box(x+5,y+5,w-10,h-10,raised?'white':'#79778c');box(x+12,y+12,w-17,h-17,raised?'#787588':'white');box(x+12,y+12,w-24,h-24,f)}
 const s=inside(t,.18,.63);
 place(960,528,.25+.75*s,.25+.75*s,0,()=>{
 box(-592,-324,1240,709,'#070a3675');panel(-620,-354,1240,709,gray);
 box(-602,-335,1205,82,blue);tag('FILE TRANSFER',-564,-280,41,'white');panel(520,-328,70,68,gray);tag('X',555,-277,42,dark,'center');
 icon(-452,-192,[' XXXXXXXX ','XBBWWWBBBX','XBBWWWBBBX','XBBBBBBBBX','XBXXXXXXBX','XBWGWWWGBX','XBWWWWWGBX','XBWGWWWGBX','XBBBBBBBBX','XXXXXXXXXX'],15,pal)
 icon(259,-185,[' XXXXX      ','XLLLLLXXXXXX','XLLLLLLLLLLX','XLLXXXXXXXXX','XLXYYYYYYYYX','XLXYYYYYYYYX','XLXYYYYYYYYX','XLXYYYYYYYYX','XXXXXXXXXXXX'],16,pal)
 for(let j=0;j<15;j++)box(-262+j*35,-110,13,8,'#76758a');
 if(!done){let u=(f*4)%1;place(-295+551*u,-162-80*4*u*(1-u),1,1,(u-.5)*.66,()=>icon(0,0,['XXXXXX  ','XWWWWXX ','XWWWWXXX','XWWWWWWX','XWGGGGWX','XWWWWWWX','XWGGGGWX','XWWWWWWX','XXXXXXXX'],9,pal))}
 else path('M-63 -148L-19 -98L68 -203',null,'#108852',23);
 tag(done?'PIXEL.ZIP transferred':'Copying PIXEL.ZIP',-527,36,43);tag(k*5+'%',532,36,43,ink,'right');
 panel(-530,77,1060,86,'#fbf9f1',false);for(let i=0;i<k;i++)box(-511+i*51.4,95,45,50,blue);
 panel(-163,209,326,91,gray);tag(done?'Restart':'Cancel',0,268,37,ink,'center');
 if(done)cursor(122,272,.87)
 })
}
