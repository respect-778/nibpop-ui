const scenes = {};

function polygon(points, fill, stroke, width) {
  const p = new Path2D();
  points.forEach(([x,y], i) => i ? p.lineTo(x,y) : p.moveTo(x,y));
  p.closePath();
  return path(p, fill, stroke, width);
}

function arcMark(x,y,r,start,end,color,width=2) {
  const p = new Path2D();
  p.arc(x,y,r,start,end);
  path(p,null,color,width);
}

function strokes(points,color,width) {
  const p = new Path2D();
  points.forEach(([x,y],i) => i ? p.lineTo(x,y) : p.moveTo(x,y));
  path(p,null,color,width);
}

seed = 156422;
const motes = Array.from({length:420}, () => ({
  x:r(-1220,1220), y:r(-1,1)**3*169, speed:r(28,90), phi:r(T),
  radius:r(.61,2.46), opacity:r(.2,.83),
}));
const speckColors = ['#6d3612','#b77335','#e0a65f','#fddca4','#fff2cc'];

scenes['amber-glint'] = t => {
  box(0,0,W,H,'#000');
  const envelope = smooth(t,.065,.32)*(1-smooth(t,.64,.925));
  if (!envelope) return;
  const focus = -1100+2520*smooth(t,.05,.95);
  place(972,591,1,1,-.331,() => {
    c.globalCompositeOperation = 'screen';
    withAlpha(.87*envelope,() => {
      c.save();
      c.scale(1,.137);
      dot(focus,-72,616,sun(focus,-72,616,'#cc7b32','#703012','#1a0b03','#00000000'));
      dot(focus+147,-74,325,sun(focus+147,-74,325,'#704213b5','#280e05a0','#00000000'));
      c.scale(1,2.05);
      dot(focus-347,128,450,sun(focus-347,128,450,'#281003','#0d0300','#00000000'));
      c.restore();
    });
    for (let i=0; i<15; i++) {
      const drift=(i-7)*8;
      const y=drift+6*sin(i*1.5+T*t);
      const x=focus+(i-7)*83;
      const width=170+(7-abs(i-7))*79;
      const a=(.85-abs(i-7)*.079)*envelope;
      const beam=grad(x-width,y,x+width,y,'#00000000','#42200c35',i%4===0?'#ffedbb':'#ce833a','#3f1a0938','#00000000');
      withAlpha(a,() => line(x-width,y,x+width,y-12+4*i/15,beam,i%4===0?1.6:.85));
    }
    motes.forEach((m,i) => {
      const x=m.x+m.speed*sin(T*t+m.phi);
      const y=m.y+18*cos(T*t+m.phi);
      const falloff=Math.exp(-(((x-focus)/550)**2));
      const a=envelope*m.opacity*(.18+.82*falloff)*(.42+.58*abs(sin(2*T*t+m.phi)));
      withAlpha(a,() => {
        if (i%17===0 && falloff>.3) {
          dot(x,y,m.radius*5,sun(x,y,m.radius*5,'#bd76316b','#00000000'));
          line(x-m.radius*2.9,y,x+m.radius*2.9,y,'#e7a560',.9);
        }
        dot(x,y,m.radius,speckColors[i%speckColors.length]);
      });
    });
    c.globalCompositeOperation = 'source-over';
  });
};

const fabric = [
  ['#020e13','#123741','#265e61','#a7b6a0','#254344','#071a22','#12313b'],
  ['#020c13','#123c48','#477f78','#e3c288','#916744','#12363e','#05222d'],
  ['#041a23','#18434a','#3c6661','#dbbd8f','#735b43','#0a2930','#031119'],
];
const fabricWidths = [236,302,177];
const textile = Array.from({length:190}, (_,i) => ({
  unit:i/189,
  fine:i%6===4 || i%13===2,
  fleck:.45+.55*cos(2.73*i)**4,
}));

function foldY(x,t,unit,k) {
  const u=x/W, v=T*t;
  return 1012-655*u+k*187+unit*fabricWidths[k]
    + (115+43*cos(k+v))*sin(6.8*u+1.28*k+v+1.23*unit)
    + 62*sin(10.3*u-2*v+.83*k+2*unit)
    + 15*sin(19*u+v+k+3.3*unit);
}

scenes['silk-current'] = t => {
  box(0,0,W,H,grad(0,0,W,H,'#061315','#08262a','#091619'));
  dot(1515,470,1020,sun(1515,470,1020,'#2e5d4f68','#0c292b2c','#00000000'));
  for (const k of [2,1,0]) {
    const material=grad(290,1010,1860,257,...fabric[k]);
    const edge=new Path2D();
    for(let x=0;x<=W;x+=16) edge.lineTo(x,foldY(x,t,0,k));
    for(let x=W;x>=0;x-=16) edge.lineTo(x,foldY(x,t,1,k));
    edge.closePath();
    path(edge,material);
    area(edge,() => {
      for(const {unit,fine,fleck} of textile) {
        const p=new Path2D();
        for(let x=0;x<=W;x+=16) p.lineTo(x,foldY(x,t,unit,k));
        const shine=(.45+.55*cos(27*unit+k+T*t)**8)*fleck;
        withAlpha(shine,()=>path(p,null,fine?'#f7d7a659':'#07191899',fine?.92:1.16));
      }
      withAlpha(.40,() => {
        for(const unit of [.04,.19,.47,.63,.79,.97]) {
          const p=new Path2D();
          for(let x=0;x<=W;x+=16) p.lineTo(x,foldY(x,t,unit,k));
          path(p,null,grad(200,0,1900,0,'#00000000','#d0ac7c1c','#f9dea58c','#231f1c00'),unit===.04?3:1.5);
        }
      });
    });
  }
  box(0,0,1120,H, grad(0,0,1120,0,'#050e11eb','#060f11a8','#050e1100'));
  box(0,0,W,H, vert(0,H,'#00000013','#00000000','#00000024'));
};

const spectrumPalette=['#54278e','#7142b8','#9054d7','#b66deb','#d585f2','#f5aff5','#fccef8'];
scenes['violet-spectrum'] = t => {
  box(0,0,W,H,grad(0,0,W,H,'#10091d','#1d1035','#080813'));
  dot(963,523,824,sun(963,523,824,'#4821768c','#29134a52','#00000000'));
  const x0=210, x1=1710, y0=296, y1=792, mid=544;
  outline(105,85,1710,910,28,null,'#513777',1.4);
  line(105,210,1815,210,'#5e4782',1);
  line(105,858,1815,858,'#5e4782',1);
  tag('SIGNAL / 01',160,147,27,'#f1dffa');
  tag('SPECTRAL DISPLAY',1762,144,20,'#a58fc3','right');
  tag('LOW',204,910,17,'#c7ace2');
  tag('FREQUENCY',960,910,17,'#b59bd5','center');
  tag('HIGH',1713,910,17,'#c7ace2','right');
  for (let i=0;i<=8;i++) {
    const y=y0+(y1-y0)*i/8;
    line(x0,y,x1,y,i===4?'#9873bd':'#473166',i===4?1.4:.7);
    line(x0-12,y,x0-5,y,'#a480c8',1.3);
    line(x1+5,y,x1+12,y,'#a480c8',1.3);
  }
  const pulse=.56+.44*(.5+.5*cos(10*T*t))**3;
  for(let col=0;col<45;col++) {
    const u=(col-22)/22, x=x0+17+33.3*col;
    const lift=(13.4-8.2*abs(u)**.85)*pulse;
    const energy=lift+3.8*cos(10.1*u-3*T*t)**2+1.9*sin(26*u+5*T*t);
    if(col%4===0) {
      line(x+11,y0,x+11,y1,'#412c5e',.8);
      line(x+11,y1+17,x+11,y1+22,'#ad8bd3',1.4);
    }
    for(let j=0;j<17;j++) {
      const amount=clamp(energy-j-.14);
      const color=spectrumPalette[min(6,floor(j*.46))];
      const y=mid-9-14*j;
      const yr=mid+4+14*j;
      box(x,y,21,7,'#392857',1.2);
      box(x,yr,21,7,'#332448',1.2);
      if(amount>0) withAlpha(amount,()=>{
        box(x,y,21,7,color,1.2);
        withAlpha(.62,()=>box(x,yr,21,7,color,1.2));
      });
    }
  }
  withAlpha(.75,()=>line(222,mid,1698,mid,'#cc9df3',1.2));
};

const cobalt='#335dfa', acid='#deff60', white='#f4f5ed', deep='#14244b';
scenes['cobalt-cut'] = t => {
  box(0,0,W,H,deep);
  const enter=(a,b) => out(t,a,b);
  place(0,0,1,1,0,()=>{
    c.translate(-1320+1320*enter(.02,.25),0);
    polygon([[0,0],[1270,0],[1020,890],[0,890]],cobalt);
  });
  place(0,0,1,1,0,()=>{
    c.translate(1080-1080*enter(.07,.31),0);
    polygon([[1270,0],[1920,0],[1920,925],[1020,890]],acid);
    area('M1270 0H1920V925L1020 890Z',()=>{
      dot(1835,415,549,cobalt);
      dot(1835,415,378,acid);
      dot(1835,415,199,deep);
      box(1830,0,95,910,deep);
      for(let d=0;d<8;d++) box(1198+d*24,593+d*5,9,274,deep);
    });
  });
  place(0,840+250*(1-enter(.1,.29)),1,1,0,()=>{
    box(0,0,W,250,white);
    for(let row=0;row<3;row++) for(let col=0;col<9;col++) if((row+col)%2===0) box(1248+79*col,79*row,79,79,deep);
    tag('VISUAL JOURNAL',125,141,26,deep);
    line(425,133,1130,133,deep,2);
    tag('01',1170,141,24,deep,'right');
  });
  place(0,0,1,1,0,()=>{
    c.translate(-1100+1100*enter(.12,.32),0);
    polygon([[0,139],[1082,139],[931,759],[0,759]],deep);
    line(127,208,943,208,cobalt,1.4);
    tag('SERIES 01',130,263,21,acid);
    tag('OBSERVATION',938,259,18,white,'right');
  });
  crop(126,300,750,184,()=>label('FIELD',129,474+195*(1-enter(.19,.38)),173,white,'spin',700,'left',-9,725));
  crop(126,486,750,199,()=>label('NOTES',129,662+203*(1-enter(.245,.434)),173,white,'spin',700,'left',-10,735));
  const leave=out(t,.81,1);
  if(leave>0) {
    const x=2300-2760*leave;
    polygon([[x+206,0],[2500,0],[2500,H],[x-70,H]],acid);
    polygon([[x+365,0],[2500,0],[2500,H],[x+90,H]],cobalt);
  }
};

const bookInk='#242620', brick='#ac483b', bookPaper='#f1ede2';
const fibers = Array.from({length:520}, () => ({x:r(W),y:r(H),n:r(2,10),a:r(-4,4)}));
scenes['chapter-fold'] = t => {
  box(0,0,W,H,grad(0,0,W,H,'#f8f5ec',bookPaper,'#e8e0cf'));
  for(const f of fibers) line(f.x,f.y,f.x+f.n,f.y+f.a,'#63421916',.75);
  const rule=out(t,.025,.19);
  line(128,149,128+1663*rule,149,bookInk,1.3);
  line(128,868,128+1663*rule,868,bookInk,1.3);
  withAlpha(smooth(t,.1,.26),() => {
    tag('CONTENTS',129,111,22,bookInk);
    tag('CHAPTER CARD',1791,111,22,bookInk,'right');
    tag('VOLUME ONE',129,931,22,bookInk);
    tag('01 / 08',1791,931,22,bookInk,'right');
    line(1133,149,1133,868,'#9a8f7d',.8);
  });
  const reveal=out(t,.045,.24);
  const reveal2=out(t,.125,.34);
  crop(129,228,1000,221,() => label('Next',118,423+249*(1-reveal),231,bookInk,'ser',660,'left',-14));
  crop(129,458,1000,240,()=>label('Chapter',116,658+250*(1-reveal2),223,bookInk,'ser',660,'left',-14,969));
  const fold=smooth(t,.14,.35);
  if(fold>0) place(1470,0,.05+.95*fold,1,0,()=>{
    label('01',10,691,398,brick,'ser',650,'center',-25,628);
  });
  const ruled=out(t,.28,.435);
  line(133,748,133+982*ruled,748,'#9a8f7d',.9);
  withAlpha(ruled,()=>{
    tag('THE NEXT SECTION',133,799,21,bookInk);
    tag('01',1105,799,20,bookInk,'right');
  });
  const cover=smooth(t,.87,1);
  if(cover>0) {
    const edge=W-(W+270)*cover;
    polygon([[edge+220,0],[W,0],[W,H],[edge,H]],grad(edge,0,edge+540,0,'#612620',brick,'#984136'));
    polygon([[edge+220,0],[edge+287,0],[edge+68,H],[edge,H]],'#772d27');
  }
};

const mint='#8af3d5', midMint='#429d9c', dimMint='#285253';
function cornerCross(x,y,w,h,p,color) {
  const p1=[[x+p,y],[x,y],[x,y+p]];
  const p2=[[x+w-p,y],[x+w,y],[x+w,y+p]];
  const p3=[[x+p,y+h],[x,y+h],[x,y+h-p]];
  const p4=[[x+w-p,y+h],[x+w,y+h],[x+w,y+h-p]];
  for (const points of [p1,p2,p3,p4]) strokes(points,color,2);
}
scenes['tracking-lock'] = t => {
  const a=T*t-PI/2, x=641, y=553;
  box(0,0,W,H,grad(0,0,W,H,'#091a23','#081722','#0b1a21'));
  dot(x,y,880,sun(x,y,880,'#184e4d83','#102a36b3','#00000000'));
  crop(122,159,1676,780,()=>{
    for(let gx=127;gx<1800;gx+=36) line(gx,159,gx,939,gx%4===3?'#1e3b454d':'#1e3b4533',1);
    for(let gy=159;gy<=939;gy+=36) line(122,gy,1798,gy,'#1d3f4960',1);
  });
  line(122,142,1798,142,dimMint,1.4);
  line(122,945,1798,945,dimMint,1.4);
  tag('TARGET ACQUISITION',125,112,25,mint);
  tag('OPTICAL / 01',1798,109,19,'#b5d8db','right');
  tag('AZIMUTH',125,987,20,'#739f9f');
  tag('LIVE TRACK',1798,987,20,mint,'right');
  for(const rr of [111,198,259,292,332]) arcMark(x,y,rr,0,T,rr===292?midMint:dimMint,rr===332?.85:1.3);
  for(let tick=0;tick<120;tick++) {
    const angle=tick*T/120, i=tick%10===0?306:317;
    line(x+i*cos(angle),y+i*sin(angle),x+326*cos(angle),y+326*sin(angle),tick%10===0?mint:midMint,tick%10===0?2.5:1);
    if(tick%30===0) {
      const labelAngle=angle+PI/2, value=floor(labelAngle/T*360)%360;
      tag(String(value).padStart(3,'0'),x+357*cos(angle),y+357*sin(angle)+6,17,'#8ebfc0','center');
    }
  }
  for(let seg=0;seg<11;seg++) {
    const p=new Path2D(), fade=(1-seg/11)**2;
    p.moveTo(x,y);p.arc(x,y,290,a-(seg+1)*.063,a-seg*.063);p.closePath();
    withAlpha(fade*.10,()=>path(p,mint));
  }
  line(x,y,x+290*cos(a),y+290*sin(a),'#8af3d568',1.3);
  line(x-272,y,x+272,y,dimMint,.9);
  line(x,y-268,x,y+268,dimMint,.9);
  const tx=x+108*cos(T*t+.8), ty=y+86*sin(T*t+1.63);
  line(tx-159,ty,tx+159,ty,'#79ccad66',.9);
  line(tx,ty-143,tx,ty+143,'#79ccad66',.9);
  cornerCross(tx-36,ty-36,72,72,14,mint);
  dot(tx,ty,3.2,mint);
  arcMark(x,y,260,a-.1,a+.13,mint,4.3);
  cornerCross(1114,258,683,619,20,mint);
  tag('POSITION READOUT',1149,310,19,mint);
  label((24.71+.052*cos(T*t+.8)).toFixed(2)+'°',1145,439,96,'#d9f4ea','mono',500);
  tag('NORTH / DEG',1749,437,17,'#a5c5c8','right');
  label((85.32+.066*sin(T*t+1.63)).toFixed(2)+'°',1145,566,96,'#d9f4ea','mono',500);
  tag('EAST / DEG',1749,564,17,'#a5c5c8','right');
  line(1149,601,1752,601,dimMint,1);
  for(let row=0;row<3;row++) {
    const yy=657+68*row;
    tag(['GAIN','PULSE','DRIFT'][row],1151,yy+6,16,midMint);
    line(1270,yy,1750,yy,dimMint,.7);
    const samples=Array.from({length:81},(_,i)=>{
      const u=i/80, v=T*t;
      const envelope=.2+.8*sin(PI*u)**2;
      return [1270+480*u,yy+(12*sin(PI*(8+2*row)*u-v)+7*cos(PI*22*u+2*v+row))*envelope];
    });
    strokes(samples,row===1?mint:midMint,1.65);
  }
};

const yellow='#ffdf43', hot='#f9478d', jet='#20151d';
function dotsLayer(step,radius,color) {
  const pattern=sheet(step,step);
  const ctx=pattern.getContext('2d');
  ctx.beginPath();ctx.arc(step/2,step/2,radius,0,T);
  ctx.fillStyle=color;ctx.fill();
  return pattern;
}
const dotsDark=dotsLayer(22,4.5,'#20151d');
const dotsPink=dotsLayer(17,3.2,'#f9478d');
scenes['halftone-snap'] = t => {
  box(0,0,W,H,jet);
  const come=out(t,.02,.235);
  const enter=out(t,.128,.399);
  const leave=out(t,.79,1);
  place((come-1)*2130,0,1,1,0,()=>{
    polygon([[0,0],[1920,0],[1920,909],[0,536]],hot);
    box(0,0,W,569,c.createPattern(dotsDark,'repeat'));
    polygon([[440,0],[1353,0],[1215,112],[201,362]],yellow);
    polygon([[1214,788],[1920,421],[1920,1080],[828,1080]],yellow);
    area('M1214 788L1920 421V1080H828Z',()=>box(790,370,1200,710,c.createPattern(dotsPink,'repeat')));
    for(let i=0;i<8;i++) polygon([[22+i*37,729+i*16],[514+i*12,761+i*19],[38+i*34,750+i*19]],i%3===0?yellow:hot);
    for(let i=0;i<6;i++) polygon([[1919,74+i*30],[1455+i*25,205+i*25],[1920,104+i*35]],jet);
  });
  const sway=sin(2*T*t)*.026*(1-smooth(t,.64,.8));
  const recoil=.032*sin((t-.32)*T*4)*(1-smooth(t,.34,.57))*smooth(t,.30,.38);
  place(946,529+868*(1-enter)-122*leave,1+recoil,1+recoil,-.117+sway+.20*(1-enter),()=>{
    const points=[[-642,-143],[538,-241],[672,-93],[621,201],[-479,258],[-712,94]];
    const shape=points.map(([x,y])=>[x+22,y+27]);
    polygon(shape,hot,jet,13);
    polygon(points,yellow,jet,13);
    area('M-642 -143L538 -241L672 -93L621 201L-479 258L-712 94Z',()=>{
      polygon([[-710,82],[-377,115],[-216,255],[-480,282],[-726,91]],c.createPattern(dotsPink,'repeat'));
      polygon([[388,-251],[591,-232],[687,-85],[554,-38]],c.createPattern(dotsDark,'repeat'));
      for(let i=0;i<4;i++) line(-596+i*12,-100+i*20,-482+i*19,-107+i*20,jet,8-i);
      label('SNAP',8,142,304,hot,'spin',850,'center',-22,1100);
      label('SNAP',-9,126,304,jet,'spin',850,'center',-22,1100);
    });
  });
  if(leave>0) {
    const x=2250-2510*leave;
    const p=polygon([[x+240,0],[W+250,0],[W+250,H],[x-32,H]],yellow,jet,6);
    area(p,()=>withAlpha(.8,()=>box(0,0,W,H,c.createPattern(dotsPink,'repeat'))));
  }
};
