function draw(n){
 const t=n/30,g=inside(t,.05,.84),hit=smooth(t,2.06,2.14)-smooth(t,2.23,2.39),added=t>=2.24;
 const pink='#ff90c4',lime='#c7fe4b',yellow='#ffdf39',red='#ff4f23';
 box(0,0,W,H,'#fff9e9');box(952,113,968,967,pink);
 for(let y=137;y<H;y+=32)for(let x=975;x<W;x+=32)dot(x,y,2.3,'#bb458852')
 line(0,113,W,113,ink,6);line(952,113,952,H,ink,6);
 burst(99,56,37,14,red,ink,3);oval(91,49,3.5,8,ink);oval(107,49,3.5,8,ink);path('M84 60q14 24 30 0',null,ink,4);
 label('PUNCH!',152,75,53,ink,'spin',900,'left',-3);label('FLAVORS',1104,69,25,ink,'spin',650);label('OUR STORY',1333,69,25,ink,'spin',650);
 outline(1648,23,201,66,34,added?lime:yellow,ink,4);tag('BAG   [ '+(added?1:0)+' ]',1749,65,24,ink,'center')
 outline(82,209,357,57,26,lime,ink);tag('REAL FRUIT  /  Nº 03',260,246,24,ink,'center');
 for(let j=0;j<2;j++){let y=305+j*194;
 crop(51,y-10,884,200,()=>label(j?'SODA':'PEACH',73,y+171+202*(1-out(t,.10*j,.57+.11*j)),209,ink,'spin',900,'left',-6,804))}
 label('Juicy peach. Big bubbles.',87,770,42,ink,'ink',600,'left',-.9)
 box(93,849,540,117,ink,5);outline(82+hit*10,838+hit*10,540,117,6,added?lime:yellow,ink,6);
 label(added?'ADDED TO BAG':'ADD TO BAG',121+hit*10,909+hit*10,33,ink,'spin',800);arrow(552+hit*10,897+hit*10,1,ink,-.75);
 tag('6 PACK',684,875,24);label('$18',683,935,56,ink,'spin',800);
 place(1436,598,g,g,.10*t,()=>burst(0,0,447,17,lime,ink,6));
 const jump=t>2.24?Math.max(0,sin((t-2.24)/.46*PI))*Number(t<2.7):0;
 let z=.78+.22*g;
 place(1441,603-43*jump+65*(1-g),z,z,.209+.16*(1-g)+.038*sin(2.6*t),()=>{
 const body='M-158 -319 Q-158 -297 -183 -277 Q-195 -265 -195 -233 V260 Q-193 280 -171 303 L-164 321 Q0 356 164 321 L171 303 Q195 280 195 260 V-233 Q195 -264 183 -277 Q158 -297 158 -319Z';
 place(15,17,1,1,0,()=>path(body,ink));
 const shape=path(body,grad(-196,0,196,0,'#b32d16','#ff7443','#ff5224','#fa4017','#b0251d'),ink,5);
 area(shape,()=>{
 oval(0,-292,241,54,'#ffba6b73');line(-170,-250,181,-250,'#ffe39256',4);
 label('ORIGINAL',0,-187,23,'#fff6d7','mono',500,'center',6)
 label('PUNCH',-3,-57,125,ink,'tall',400,'center',-3,368);label('PUNCH',-8,-64,125,'#fff6db','tall',400,'center',-3,368);
 path('M-2 29 C-155 -56 -143 189 0 190 C150 167 133 -44 -2 29Z','#ff9ec1',ink,6);path('M-2 29Q26 59 11 106',null,ink,5);path('M1 19Q31 -46 91 -25Q61 9 1 19Z',lime,ink,5);
 star(-58,74,27,'#fffada');star(86,138,33,'#fffdd7');
 tag('PEACH  /  330 ML',0,257,24,'#fffbe5','center');
 box(-193,-320,390,650,grad(-190,0,190,0,'#ffffff00','#ffffff43','#ffffff00','#ffffff00','#651b1600','#701a213a'));
 });
 const metal=grad(-177,0,177,0,'#71696c','#fffdf0','#dcd9cd','#62595b','#fdf5e6');
 outline(-167,-343,334,34,15,metal,ink,5);oval(0,-331,154,7,'#979289');
 outline(-168,304,336,31,14,metal,ink,5)
 });
 place(1726,332,.99,.99,-.18,()=>{dot(4,8,97,ink);dot(0,0,96,ink);dot(0,0,91,yellow);tag('ZERO',0,-12,31,ink,'center');label('SUGAR',0,31,29,ink,'spin',800,'center',-1)});
 const x=smooth(t,1.3,2.09),y=smooth(t,2.7,3.6);
 if(t>1.3)cursor(987-505*x+239*y,1144-225*x+74*y,1-.18*hit);
 texture(grainLayer,.54)
}
