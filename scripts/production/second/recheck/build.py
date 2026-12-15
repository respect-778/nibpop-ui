from pathlib import Path
import json


HERE = Path(__file__).parent


def emit(name, dimensions, duration, copy, art, behavior, css=''):
    width, height = dimensions
    stage_width, stage_height = width // 2, height // 2
    cursor = '<g id="cursor" visibility="hidden" pointer-events="none"><path d="M0 0V22L6 16L11 26L16 23L11 14H21Z" fill="white" stroke="#222" stroke-width="1.6"/></g>'
    html = f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{copy['title']}</title>
<style>html,body{{margin:0;height:100%;background:#171717}}body{{display:grid;place-items:center;overflow:hidden}}
svg{{display:block;width:min(100vw,calc(100vh * {width} / {height}));height:auto;max-height:100vh;font-family:Arial,sans-serif;touch-action:none;user-select:none}}
[role=button],[role=slider]{{cursor:pointer;outline:none}}[role=button]:focus-visible,[role=slider]:focus-visible{{filter:drop-shadow(0 0 4px #73a7ff)}}[aria-disabled=true]{{cursor:default}}{css}</style>
<svg id="stage" width="{width}" height="{height}" viewBox="0 0 {stage_width} {stage_height}" aria-label="{copy['title']}">{art}{cursor}</svg>
<script>
"use strict";
const COPY={json.dumps(copy, ensure_ascii=False)}, FPS=30, DURATION={duration};
const $=id=>document.getElementById(id), stage=$('stage');
const clamp=(x,a=0,b=1)=>Math.min(Math.max(x,a),b), mix=(a,b,p)=>a+(b-a)*p;
const phase=(t,a,b)=>clamp((t-a)/(b-a)), smooth=p=>p*p*(3-2*p), ease=p=>1-(1-p)**3;
const attr=(id,key,value)=>$(id).setAttribute(key,value);
const show=(id,on)=>attr(id,'visibility',on?'visible':'hidden');
const label=(id,value)=>$(id).textContent=value;
function fit(id,value,limit,size) {{
  label(id,value); attr(id,'font-size',size);
  const actual=$(id).getComputedTextLength();
  if(actual>limit) attr(id,'font-size',size*limit/actual);
}}
function mouse(x,y,visible=true) {{ show('cursor',visible); attr('cursor','transform','translate('+x+' '+y+')'); }}
function point(event) {{return new DOMPoint(event.clientX,event.clientY).matrixTransform(stage.getScreenCTM().inverse());}}
function button(id,action) {{
  $(id).addEventListener('click',action);
  $(id).addEventListener('keydown',e=>{{if(e.key==='Enter'||e.key===' '){{e.preventDefault();action(e);}}}});
}}
let generation=0;
function manual() {{generation++;show('cursor',false);}}
function animate(draw,seconds) {{
  const token=++generation, start=performance.now(); let previous=-1;
  function tick(now) {{
    if(token!==generation)return;
    const frame=Math.min(seconds*FPS,Math.max(0,Math.floor((now-start)*FPS/1000)));
    if(frame!==previous){{draw(frame/FPS);previous=frame;}}
    if(frame<seconds*FPS)requestAnimationFrame(tick);
  }}
  draw(0);requestAnimationFrame(tick);
}}
function seek(t) {{t=Math.round(clamp(t,0,DURATION)*FPS)/FPS;stage.dataset.time=t;render(t);}}
function replay() {{ reset();animate(seek,DURATION); }}
{behavior}
addEventListener('keydown',e=>{{if(e.key.toLowerCase()==='r')replay();}});
window.review={{seek(t){{manual();reset();seek(t);}},replay}};
replay();
</script></html>'''
    (HERE / f'{name}.html').write_text(html, encoding='utf-8')


def dial():
    ticks = ''.join(
        f'<path d="M{x} 197v{12 if i % 4 == 0 else 6}"/>'
        + (f'<text x="{x}" y="225">{88 + i // 2}</text>' if i % 4 == 0 else '')
        for i in range(41) for x in [431 + i * 8.95]
    )
    speaker = ''.join(f'<circle cx="{195+x*15}" cy="{203+y*15}" r="3.1"/>'
                      for y in range(11) for x in range(12))
    knob_lines = ''.join(f'<path d="M731 274v5" transform="rotate({i*15} 731 335)"/>' for i in range(24))
    emit('dial', (1920,1080), 5, {'title':'Harbor Weather Relay Radio'}, f'''
<defs><linearGradient id="body" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff6db"/><stop offset="1" stop-color="#d7c3a5"/></linearGradient>
<radialGradient id="knobpaint" cx=".37" cy=".3" r=".66"><stop stop-color="#fcf7e8"/><stop offset=".78" stop-color="#c2b49f"/><stop offset="1" stop-color="#8b7a62"/></radialGradient>
<filter id="shadow"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#6c2a17" flood-opacity=".5"/></filter></defs>
<rect width="960" height="540" fill="#d78952"/><rect x="126" y="113" width="708" height="315" rx="32" fill="#a99a83" stroke="#f5e4ca" stroke-width="3" filter="url(#shadow)"/>
<rect x="133" y="119" width="694" height="299" rx="27" fill="url(#body)" stroke="#86775e"/>
<text id="title" x="163" y="163" fill="#3f3025" font-weight="700" letter-spacing="2"/>
<rect x="171" y="179" width="213" height="196" rx="16" fill="#b7a78e" stroke="#fff2d2"/>
<g fill="#3a3026">{speaker}</g>
<rect x="413" y="177" width="394" height="67" rx="7" fill="#242826" stroke="#786959" stroke-width="3"/>
<g fill="#e9dbbf" stroke="#e9dbbf" font-size="10" text-anchor="middle" paint-order="stroke" stroke-width=".35">{ticks}</g>
<path id="needle" d="M0 186v47" stroke="#ec5444" stroke-width="2.6"/>
<rect x="414" y="279" width="203" height="59" rx="7" fill="#242826"/>
<text id="frequency" x="430" y="318" fill="#f4dfb7" font-size="34" font-family="monospace"/>
<text x="553" y="316" fill="#c2ac88" font-size="13">MHz</text>
<circle id="signal" cx="424" cy="363" r="6" fill="#5d5d43"/>
<g id="bars" fill="#3d8a5d">{''.join(f'<rect id="bar{i}" x="{448+i*12}" y="361" width="7" height="4" rx="1"/>' for i in range(10))}</g>
<g id="knob" role="slider" tabindex="0" aria-label="频率 MHz" aria-valuemin="88.4" aria-valuemax="104.6">
<circle cx="731" cy="337" r="68" fill="#9d8c71" stroke="#fff0cf" stroke-width="2"/>
<circle cx="731" cy="335" r="62" fill="url(#knobpaint)" stroke="#766951" stroke-width="2"/>
<g id="rotator" stroke="#685f52" stroke-width="1.4">{knob_lines}<path d="M731 280v20" stroke="#a63629" stroke-width="3.2"/></g>
</g>''', '''
fit('title',COPY.title.toUpperCase(),420,16);
const CENTER={x:731,y:335}, SWEEP=216;
let rotation=0, dragging=false, previousAngle=0;
function angle(x,y){return Math.atan2(x-CENTER.x,CENTER.y-y)*180/Math.PI;}
function dialState(degrees,t){
  rotation=clamp(degrees,0,SWEEP);
  if(rotation>SWEEP-.65)rotation=SWEEP;
  const f=mix(88.4,104.6,rotation/SWEEP), locked=rotation===SWEEP;
  stage.dataset.frequency=f.toFixed(1);stage.dataset.locked=locked;
  label('frequency',f.toFixed(1));attr('knob','aria-valuenow',f.toFixed(1));
  attr('rotator','transform','rotate('+rotation+' 731 335)');
  attr('needle','transform','translate('+(431+(f-88)*17.9)+' 0)');
  attr('signal','fill',locked?'#55cf70':'#5d5d43');
  show('bars',locked);
  if(locked)for(let i=0;i<10;i++){
    const height=4+15*(0.5+0.5*Math.sin(t*19+i*1.6));attr('bar'+i,'height',height);attr('bar'+i,'y',366-height);
  }
}
function reset(){dragging=false;rotation=0;}
function render(t){
  const a=SWEEP*ease(phase(t,1.2,3.4)), rad=a*Math.PI/180;
  dialState(a,t);
  const travel=smooth(phase(t,.6,1.2));
  mouse(t<1.2?mix(864,731,travel):731+58*Math.sin(rad),
        t<1.2?mix(472,277,travel):335-58*Math.cos(rad),t>=.6&&t<3.65);
}
function manualMeter(){
  if(rotation===SWEEP)animate(t=>dialState(SWEEP,t),Infinity);
}
$('knob').onpointerdown=e=>{
  manual();dragging=true;const p=point(e);previousAngle=angle(p.x,p.y);
  $('knob').setPointerCapture(e.pointerId);
};
$('knob').onpointermove=e=>{
  if(!dragging)return;
  const p=point(e), next=angle(p.x,p.y), delta=((next-previousAngle+540)%360)-180;
  previousAngle=next;dialState(rotation+delta,performance.now()/1000);
};
$('knob').onpointerup=()=>{dragging=false;manualMeter();};
$('knob').onpointercancel=()=>{dragging=false;};
$('knob').onkeydown=e=>{
  const directions={Home:-SWEEP,End:SWEEP,ArrowUp:6,ArrowRight:6,ArrowDown:-6,ArrowLeft:-6};
  if(!(e.key in directions))return;e.preventDefault();manual();dialState(rotation+directions[e.key],0);manualMeter();
};
''')


def nodeway():
    emit('nodeway',(1920,1080),6,{'title':'LUMA'},'''
<defs><radialGradient id="orb"><stop stop-color="#205047"/><stop offset="1" stop-color="#131f20"/></radialGradient>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#274138"/></pattern></defs>
<rect width="960" height="540" fill="#111817"/><rect x="25" y="25" width="910" height="490" rx="12" fill="#171f1d" stroke="#39483f"/>
<path d="M25 97H935M505 97V515" stroke="#374740"/><rect x="506" y="98" width="428" height="416" fill="url(#grid)"/>
<circle cx="54" cy="61" r="4" fill="#8ae9be"/><text id="title" x="70" y="68" fill="#e2e7dd" font-weight="bold"/>
<text x="62" y="146" fill="#80aa99" font-size="11" letter-spacing="2">LOCAL DEPLOYMENT</text>
<rect x="59" y="170" width="415" height="57" rx="5" fill="#101715" stroke="#5b7d6d"/>
<text x="76" y="205" fill="#91e5bc" font-size="22">›</text><text id="cmd" x="102" y="205" fill="#e3ede4"/>
<g id="returnKey"><rect id="keyFace" x="426" y="185" width="33" height="26" rx="4" fill="#283830" stroke="#698575"/><text id="keyGlyph" x="442.5" y="203" text-anchor="middle" fill="#9ce7ba" font-size="15">↵</text></g>
<g font-size="18" fill="#d9e4dc">
<text x="75" y="280">01  构建</text><text x="75" y="337">02  上传</text><text x="75" y="394">03  发布</text></g>
<g fill="#8ef0bc" font-size="20" text-anchor="end"><text id="s0" x="462" y="280"/><text id="s1" x="462" y="337"/><text id="s2" x="462" y="394"/></g>
<path d="M60 299H470M60 356H470M60 414H470" stroke="#303e37"/>
<text id="live" x="64" y="464" fill="#9cf1c4" font-size="24" font-weight="bold">● LIVE</text>
<circle cx="721" cy="296" r="146" fill="url(#orb)" stroke="#548875"/>
<g id="mesh" fill="none" stroke="#74ac96" stroke-width=".65" opacity=".55"></g>
<g id="dots" fill="#598e79" opacity=".64"></g>
<g id="network" fill="none" stroke="#91f0be" stroke-width="1.9"/>
<g id="nodes" fill="#a8ffd0" stroke="#396b54" stroke-width="4"/>
<text id="count" x="906" y="482" fill="#9cf1c4" font-size="20" text-anchor="end"/>
''','''
fit('title',COPY.title,720,22);
const fullCommand='deploy '+COPY.title, steps=[2.8,3.8,4.8];
const sphere=(lat,lon,t)=>{
  const r=145,l=lon+t*.27,a=Math.cos(lat);
  return [721+r*a*Math.sin(l),296-r*Math.sin(lat),a*Math.cos(l)];
};
function path(positions){
  return positions.map((p,i)=>p[2]<0?'':(i===0||positions[i-1][2]<0?'M':'L')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
}
function globe(t,count){
  const lines=[],dots=[];
  for(let i=-4;i<=4;i++){
    const lat=i*Math.PI/12;
    lines.push(path(Array.from({length:65},(_,j)=>sphere(lat,j*Math.PI/32,t))));
    for(let j=0;j<28;j++){const p=sphere(lat,j/28*2*Math.PI,t);if(p[2]>0)dots.push('<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.2"/>');}
  }
  for(let i=0;i<12;i++)lines.push(path(Array.from({length:35},(_,j)=>sphere((j/34-.5)*Math.PI,i*Math.PI/6,t))));
  $('mesh').innerHTML=lines.map(d=>'<path d="'+d+'"/>').join('');
  $('dots').innerHTML=dots.join('');
  const stations=[[-.45,-1.18],[.38,-.72],[.1,-.06]];
  $('nodes').innerHTML=stations.slice(0,count).map(([lat,lon])=>{const p=sphere(lat,lon,t);return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6"/>';}).join('');
  $('network').innerHTML=stations.slice(0,Math.min(count,2)).map(([lat,lon],i)=>{
    const p=phase(t,steps[i],steps[i+1]), [endLat,endLon]=stations[i+1];
    return '<path d="'+path(Array.from({length:22},(_,j)=>{const u=j/21*p;return sphere(mix(lat,endLat,u)+Math.sin(u*Math.PI)*.16,mix(lon,endLon,u),t);} ))+'"/>';
  }).join('');
}
function reset(){}
function render(t){
  const n=steps.filter(at=>t>=at).length, submitted=t>=1.8;
  const typed=Math.floor(fullCommand.length*phase(t,.4,1.6)+.000001);
  fit('cmd',fullCommand.slice(0,typed),312,19);
  const keyDown=submitted&&t<1.95;
  attr('returnKey','transform','translate(0 '+(keyDown?2:0)+')');
  attr('keyFace','fill',keyDown?'#97e7b7':'#283830');
  attr('keyGlyph','fill',keyDown?'#153021':'#9ce7ba');
  for(let i=0;i<3;i++)label('s'+i,n>i?'✓':submitted&&n===i?'运行中':'—');
  show('live',n===3);
  label('count',n+'/3 NODES');
  stage.dataset.count=n;stage.dataset.submitted=submitted;
  globe(t,n);
}
addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.repeat)return;e.preventDefault();
  if(stage.dataset.submitted==='true')return;manual();
  animate(t=>{stage.dataset.time=1.8+t;render(1.8+t);},4.2);
});
''','svg{font-family:Consolas,"Courier New",monospace}')


def postmark():
    holes=''.join(f'<circle cx="{55+i*18}" cy="{y}" r="4"/>' for i in range(21) for y in [145,500])
    holes+=''.join(f'<circle cx="{x}" cy="{148+i*17}" r="4"/>' for i in range(22) for x in [49,421])
    buildings=''.join(f'<path d="M{x} {y}l13 -9 14 9" stroke="#a34036" stroke-width="3" fill="none"/><rect x="{x+2}" y="{y}" width="24" height="{300-y}" fill="{c}"/><path d="M{x+9} {y+7}v5m9 -5v5" stroke="#7b5450" stroke-width="2"/>'
                       for x,y,c in [(245,276,'#fff2b9'),(270,266,'#f6b181'),(293,260,'#ffd8a6'),(318,248,'#f6e1ad'),(343,239,'#eea078')])
    waves=''.join(f'<path d="M{x} {y}q13 -5 27 -2m6 1 7 -1"/>' for x,y in [(90,347),(120,382),(202,370),(248,395),(292,332),(320,370)])
    emit('postmark',(1080,1350),5,{'title':'Three Quiet Mornings on Kestrel Bay','date':'07 · 09 · 26','button':'盖章','done':'已打卡'},f'''
<defs><pattern id="papergrain" width="17" height="19" patternUnits="userSpaceOnUse">
<path d="M1 4h1m7 8h.5m5 3h1m0 -13h.6M4 16h.7" stroke="#263d5b" opacity=".19"/></pattern>
<pattern id="inkloss" width="13" height="17" patternUnits="userSpaceOnUse"><path d="M1 4h2m7 9h1m2 -11h.6" stroke="#fff" opacity=".45"/></pattern>
<filter id="paperShadow"><feDropShadow dx="5" dy="11" stdDeviation="8" flood-color="#223653" flood-opacity=".42"/></filter>
<clipPath id="sceneclip"><rect x="80" y="219" width="305" height="207"/></clipPath></defs>
<rect width="540" height="675" fill="#385e95"/><rect width="540" height="675" fill="url(#papergrain)"/>
<rect x="74" y="104" width="394" height="413" fill="#c98673" transform="rotate(8 270 305)" filter="url(#paperShadow)"/>
<rect x="75" y="141" width="388" height="362" fill="#e4c8a1" transform="rotate(4 270 305)"/>
<path d="M421 380l112 -26 -8 74 -87 17z" fill="#e5bd8c" opacity=".83"/>
<g id="card" transform="translate(35 0)">
<g transform="rotate(-5 235 330)">
<path d="M48 144H422V506H48Z" fill="#fff1d0" filter="url(#paperShadow)"/>
<g fill="#426497">{holes}</g><rect x="62" y="158" width="346" height="333" fill="url(#papergrain)"/>
<text id="title" x="80" y="200" fill="#343f50" font-family="Georgia,serif" font-weight="bold"/>
<g clip-path="url(#sceneclip)">
<rect x="80" y="219" width="305" height="207" fill="#f1c799"/>
<circle cx="159" cy="260" r="23" fill="#dc8363"/>
<path d="M81 325Q143 283 197 297Q226 301 267 274Q321 242 391 231V405H79Z" fill="#6e8876"/>
<path d="M80 316Q135 302 193 322Q231 339 267 316Q319 282 387 291V430H80Z" fill="#5e91a4"/>
{buildings}
<g stroke="#e4d9a8" opacity=".85" fill="none">{waves}</g>
<path d="M147 355h50l-9 7h-31Z" fill="#804b3d"/><path d="M167 352v-38l-18 38Z" fill="#fff2ca"/><path d="M170 352v-34l17 34Z" fill="#f1ab76"/>
</g><rect x="80" y="219" width="305" height="207" fill="none" stroke="#5e6b68"/>
<path d="M81 455h122m-122 10h83" stroke="#c2ae8c"/>
<path d="M106 136l65 -10 3 32 -67 10z" fill="#edc67e" opacity=".8"/>
<g id="stamp" visibility="hidden">
<g fill="none" stroke="#b7453e"><circle r="58" stroke-width="4.2" stroke-dasharray="25 1 12 2 34 1"/><circle r="49" stroke-width="1.5" stroke-dasharray="9 .6 13 .8"/></g>
<path d="M0 -37l3 7 8 1-6 5 2 7-7-4-7 4 2-7-6-5 8-1Z" fill="#b7453e"/>
<text id="date" y="7" text-anchor="middle" font-weight="bold" fill="#b7453e"/>
<path d="M-19 20H19" stroke="#b7453e" stroke-width="2" stroke-dasharray="12 2 5 1"/>
<circle r="58" fill="url(#inkloss)"/>
</g></g></g>
<g id="action" role="button" tabindex="0" aria-label="盖章"><rect x="149" y="557" width="242" height="58" rx="11" fill="#a8413c" stroke="#f3b187" stroke-width="2"/>
<text id="buttonText" x="270" y="593" text-anchor="middle" fill="#fff3d1" font-weight="bold"/></g>
''','''
fit('title',COPY.title,305,31);fit('date',COPY.date,80,15);
function print(p,pressed){
  const scale=mix(1.65,1,ease(p));
  show('stamp',p>=0);attr('stamp','transform','translate(331 413) rotate(-14) scale('+scale+')');
  attr('action','transform','translate(0 '+(pressed?4:0)+')');
  fit('buttonText',p>=1?COPY.done:COPY.button,210,21);
  stage.dataset.stamped=p>=1;
}
function card(y){attr('card','transform','translate(35 '+y+')');}
function reset(){}
function render(t){
  const p=phase(t,0,.8), arrival=225*(1-p)**3-16*Math.sin(Math.PI*p)*(1-p);
  const mark=t<2.2?-1:phase(t,2.2,2.5), bump=10*Math.sin(Math.PI*Math.max(mark,0));
  card(arrival+bump);print(mark,t>=2&&t<2.2);
  const move=smooth(phase(t,1.2,2));mouse(mix(485,294,move),mix(526,588,move),t>=1.2&&t<2.6);
}
button('action',()=>{
  manual();
  animate(t=>{const mark=t<.2?-1:phase(t,.2,.5);card(10*Math.sin(Math.PI*Math.max(mark,0)));print(mark,t<.2);},.5);
});
''')


def gauge():
    ticks=''.join(f'<path d="M{x} 437v13" stroke="#797d80"/><text x="{x}" y="477" text-anchor="middle">{100+i*100}</text>' for i in range(9) for x in [83+i*99.25])
    emit('gauge',(1920,1080),5,{'title':'Counterforms in Motion.','sample':'SPECIMEN 17 / TYPE STUDY'},f'''
<rect width="960" height="540" fill="#fcfcfa"/>
<path d="M62 102H898M62 347H898M62 398H898" stroke="#c9cdd2" fill="none"/>
<path id="capLine" stroke="#c9cdd2" fill="none"/>
<text id="sample" x="62" y="73" fill="#282b31" font-family="monospace"/>
<text id="weight" x="898" y="73" fill="#234cd5" text-anchor="end" font-size="27" font-family="monospace"/>
<foreignObject x="62" y="110" width="836" height="280">
<canvas xmlns="http://www.w3.org/1999/xhtml" id="specimen" width="1672" height="560" style="display:block;width:836px;height:280px" role="img"></canvas>
</foreignObject>
<g id="slider" role="slider" tabindex="0" aria-label="字重" aria-valuemin="100" aria-valuemax="900">
<rect x="63" y="414" width="834" height="48" fill="transparent"/>
<path d="M83 437H877" stroke="#aeb4c0" stroke-width="2"/>
<g fill="#363a43" font-family="monospace" font-size="12">{ticks}</g>
<path id="active" fill="none" stroke="#234cd5" stroke-width="3"/>
<circle id="thumb" cy="437" r="12" stroke="#fff" stroke-width="2" fill="#234cd5"/>
</g>''','''
fit('sample',COPY.sample,640,14);
attr('specimen','aria-label',COPY.title);
const ctx=$('specimen').getContext('2d');ctx.scale(2,2);
let size=199, weight=200, held=false;
function font(){ctx.font='400 '+size+'px Arial';}
font();
const measured=ctx.measureText(COPY.title);
size=Math.min(size,817/Math.max(1,measured.width)*size,202/Math.max(1,measured.actualBoundingBoxAscent)*size);
font();
const capY=347-ctx.measureText(COPY.title).actualBoundingBoxAscent;
attr('capLine','d','M62 '+capY+'H898');
function setWeight(value){
  weight=Math.round(clamp(value,100,900));
  const x=83+(weight-100)*794/800;
  stage.dataset.weight=weight;label('weight',weight);attr('slider','aria-valuenow',weight);
  attr('thumb','cx',x);attr('active','d','M83 437H'+x);
  ctx.clearRect(0,0,836,280);font();
  ctx.fillStyle='#16191d';ctx.strokeStyle='#16191d';ctx.lineJoin='round';
  ctx.fillText(COPY.title,8,237);
  if(weight>100){ctx.lineWidth=Math.min(size*.11,7)*(weight-100)/800;ctx.strokeText(COPY.title,8,237);}
}
function reset(){held=false;}
function render(t){
  setWeight(t<=3?mix(200,900,smooth(phase(t,1,2.6))):mix(900,650,smooth(phase(t,3,4))));
  const x=83+(weight-100)*794/800;
  const reach=smooth(phase(t,.4,1));mouse(t<1?mix(611,x,reach):x,t<1?mix(508,437,reach):437,t>=.4&&t<4.2);
}
function drawPointer(e){setWeight(100+(point(e).x-83)*800/794);}
$('slider').onpointerdown=e=>{manual();held=true;$('slider').setPointerCapture(e.pointerId);drawPointer(e);};
$('slider').onpointermove=e=>{if(held)drawPointer(e);};
$('slider').onpointerup=$('slider').onpointercancel=()=>{held=false;};
$('slider').onkeydown=e=>{
  const offsets={ArrowLeft:-10,ArrowRight:10,ArrowDown:-10,ArrowUp:10,Home:-800,End:800};
  if(!(e.key in offsets))return;e.preventDefault();manual();setWeight(weight+offsets[e.key]);
};
''')


def petaltime():
    petals=''.join(f'<ellipse cx="270" cy="198" rx="39" ry="62" transform="rotate({i*45} 270 286)"/>' for i in range(8))
    stars=''.join(f'<path id="star{i}" d="M0 -11Q2 -2 11 0Q2 2 0 11Q-2 2 -11 0Q-2 -2 0 -11Z"/>' for i in range(5))
    emit('petaltime',(1080,1350),6,{'title':'A tiny breath between busy moments','start':'开始','again':'再来一次'},f'''
<defs><radialGradient id="back"><stop stop-color="#f0e9ff"/><stop offset="1" stop-color="#cfc0ed"/></radialGradient>
<radialGradient id="petal" cx=".34" cy=".24" r=".78"><stop stop-color="#ffe7f1"/><stop offset=".55" stop-color="#f1a6c2"/><stop offset=".87" stop-color="#d77b9e"/><stop offset="1" stop-color="#b96489"/></radialGradient>
<radialGradient id="face" cx=".32" cy=".23" r=".75"><stop stop-color="#fff1a9"/><stop offset=".77" stop-color="#efbf61"/><stop offset="1" stop-color="#d59949"/></radialGradient>
<filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="contact"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#8b496f" flood-opacity=".43"/></filter>
</defs><rect width="540" height="675" fill="url(#back)"/>
<text id="title" x="270" y="97" text-anchor="middle" fill="#463a65" font-family="Georgia,serif" font-weight="bold"/>
<circle cx="270" cy="286" r="169" fill="none" stroke="#b4a6d4" stroke-width="13"/>
<circle cx="270" cy="288" r="169" fill="none" stroke="#f2e9ff" stroke-width="9"/>
<circle id="progress" cx="270" cy="286" r="169" fill="none" stroke="#7970b8" stroke-width="8" stroke-linecap="round" pathLength="100" transform="rotate(-90 270 286)"/>
<ellipse id="shadow" cx="270" cy="416" rx="99" ry="17" fill="#705575" opacity=".32" filter="url(#soft)"/>
<g id="flower" filter="url(#contact)">
<g fill="url(#petal)">{petals}</g>
<circle cx="270" cy="286" r="61" fill="url(#face)" stroke="#c9874f" stroke-width="1.5"/>
<g id="open" fill="#5a3f43"><ellipse cx="248" cy="279" rx="5.4" ry="7"/><ellipse cx="291" cy="279" rx="5.4" ry="7"/></g>
<g id="closed" fill="none" stroke="#63464a" stroke-linecap="round" stroke-width="3.5"><path d="M241 281q7 6 14 0m28 0q7 6 14 0"/></g>
<path id="smile" d="M258 299q12 15 24 0" fill="none" stroke="#63464a" stroke-linecap="round" stroke-width="3.5"/>
<ellipse cx="237" cy="294" rx="9" ry="4" fill="#e68881" opacity=".75"/><ellipse cx="303" cy="294" rx="9" ry="4" fill="#e68881" opacity=".75"/>
</g><g id="stars" fill="#fff4b2" stroke="#e9af5f" stroke-width="1">{stars}</g>
<text id="timer" x="270" y="530" text-anchor="middle" font-size="68" fill="#493d66" font-family="Consolas,monospace"/>
<g id="start" role="button" tabindex="0" aria-label="开始"><rect x="157" y="561" width="226" height="59" rx="30" fill="#b6dca5" stroke="#83ad79" stroke-width="2"/>
<text id="actionText" x="270" y="598" text-anchor="middle" fill="#354f38" font-weight="bold"/></g>
''','''
fit('title',COPY.title,460,35);
function clock(elapsed,active){
  const running=active&&elapsed<3, complete=active&&elapsed>=3;
  const remain=active?Math.max(0,3-Math.floor(elapsed+1e-7)):3, progress=active?clamp(elapsed/3):0;
  label('timer','00:0'+remain);stage.dataset.remaining=remain;stage.dataset.complete=complete;
  attr('progress','stroke-dasharray',(100*progress)+' 100');show('progress',progress>0);
  show('open',!running);show('closed',running);show('smile',!running);
  const p=phase(elapsed,3,3.52), jump=31*Math.sin(Math.PI*p), breath=running?1+.019*Math.sin(elapsed*Math.PI*3):1;
  attr('flower','transform','translate(0 '+(-jump)+') translate(270 286) scale('+breath+') translate(-270 -286)');
  attr('shadow','opacity',.32-jump/190);
  const drift=phase(elapsed,3,3.75);
  show('stars',complete&&drift<1);attr('stars','opacity',1-drift);
  for(let i=0;i<5;i++){
    const a=(-.85+i*.425)*Math.PI;
    attr('star'+i,'transform','translate('+(270+Math.sin(a)*(113+66*drift))+' '+(285-Math.cos(a)*(118+70*drift))+')');
  }
  const next=complete?COPY.again:COPY.start;
  fit('actionText',next,196,23);attr('start','aria-label',next);
  attr('start','transform','translate(0 '+(active&&elapsed<.10?4:0)+')');
}
function reset(){}
function render(t){
  clock(Math.max(0,t-1),t>=1);
  const move=smooth(phase(t,.5,1));mouse(mix(457,291,move),mix(533,591,move),t>=.5&&t<1.22);
}
button('start',()=>{manual();animate(t=>clock(t,true),4);});
''')


def stalls():
    seats=[]
    for row,letter in enumerate('ABCD'):
        y=235+row*54
        seats.append(f'<text x="112" y="{y+13}" fill="#caaa75" font-size="17">{letter}</text>')
        for col in range(8):
            x=148+col*52
            code=letter+str(col+1)
            seats.append(f'<g id="{code}" role="button" tabindex="0" aria-label="座位 {code}" aria-pressed="false"><g transform="translate({x} {y})"><rect id="fill{code}" width="39" height="32" rx="7" fill="#184749" stroke="#a98554"/><text id="num{code}" x="19.5" y="21" text-anchor="middle" fill="#ebd1a7" font-size="14">{col+1}</text></g></g>')
    rays=''.join(f'<path d="M325 195L{x} 105"/>' for x in range(97,555,26))
    notches=''.join(f'<circle cx="{x}" cy="{y}" r="5"/>' for x in [636,883] for y in range(163,437,16))
    emit('stalls',(1920,1080),6,{'title':'The Glass Garden at Midnight, Act II','confirm':'确认选座','confirmed':'已确认'},f'''
<defs><linearGradient id="green" x2="0" y2="1"><stop stop-color="#173d40"/><stop offset="1" stop-color="#092328"/></linearGradient>
<filter id="ticketShadow"><feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#061417" flood-opacity=".7"/></filter></defs>
<rect width="960" height="540" fill="url(#green)"/>
<g stroke="#b79965" fill="none"><rect x="29" y="29" width="902" height="482"/><rect x="37" y="37" width="886" height="466" opacity=".45"/>
<path d="M29 71l42-42m-42 440 42 42m860-440-42-42m42 440-42 42M579 55v430" opacity=".65"/></g>
<g stroke="#b9945f" opacity=".29">{rays}</g>
<path d="M113 104Q325 226 540 104L531 133Q325 243 121 133Z" fill="#123134" stroke="#d6b980" stroke-width="1.5"/>
<text x="325" y="166" fill="#ead4a6" text-anchor="middle" font-family="Georgia,serif" letter-spacing="3">舞台</text>
{''.join(seats)}
<g id="ticket">
<rect x="636" y="145" width="247" height="299" rx="11" fill="#f1d7a6" filter="url(#ticketShadow)"/>
<g fill="#123235">{notches}</g>
<path d="M653 161H865V428H653Z" stroke="#9c8157" fill="none"/>
<text id="title" x="759" y="212" fill="#24393a" text-anchor="middle" font-family="Georgia,serif" font-weight="bold"/>
<path d="M660 229H859M660 386H859" stroke="#9c8157" stroke-dasharray="4 3"/>
<text x="668" y="255" fill="#374844" font-size="13" letter-spacing="2">座位</text>
<g id="selected" fill="#203638" font-family="Consolas,monospace" font-size="14"/>
<text id="count" x="668" y="413" fill="#283b3b" font-size="16"/>
<text id="mark" x="847" y="413" text-anchor="end" fill="#36735f" font-size="16" font-weight="bold"/>
</g>
<g id="confirm" role="button" tabindex="0" aria-label="确认选座"><rect id="confirmFill" x="637" y="457" width="246" height="45" rx="4" fill="#c8a676" stroke="#d7bd90"/>
<text id="actionText" x="760" y="486" text-anchor="middle" fill="#263b39" font-weight="bold"/></g>
''','''
fit('title',COPY.title,199,26);fit('actionText',COPY.confirm,209,17);
const codes=[...'ABCD'].flatMap(row=>Array.from({length:8},(_,i)=>row+(i+1)));
let selections=[],locked=false;
function ticket(press=null,bob=0,depth=0){
  for(const code of codes){
    const selected=selections.includes(code);
    attr(code,'aria-pressed',selected);attr(code,'aria-disabled',locked);
    attr(code,'transform','translate(0 '+(code===press?depth:0)+')');
    attr('fill'+code,'fill',selected?'#dabe86':'#184749');
    attr('num'+code,'fill',selected?'#253a3c':'#ebd1a7');
  }
  $('selected').innerHTML=selections.map((code,i)=>'<text x="'+(669+(i%8)*24)+'" y="'+(281+Math.floor(i/8)*28)+'">'+code+'</text>').join('');
  label('count','张数 '+selections.length);label('mark',locked?COPY.confirmed:'');
  attr('ticket','transform','translate(0 '+(-bob)+')');
  attr('confirm','aria-disabled',locked||selections.length===0);
  attr('confirmFill','opacity',locked||selections.length===0?.46:1);
  stage.dataset.selected=selections.join(',');stage.dataset.locked=locked;
}
function reset(){selections=[];locked=false;}
function bounce(t){
  const p=phase(t,0,.22);
  return 4*Math.sin(p*2*Math.PI)*(1-p);
}
function render(t){
  reset();
  if(t>=1.5)selections.push('C4');
  if(t>=2.5)selections.push('C5');
  if(t>=4)locked=true;
  const pressing=t>=1.5&&t<1.72?'C4':t>=2.5&&t<2.72?'C5':null;
  ticket(pressing,locked?8*ease(phase(t,4,4.3)):0,pressing?bounce(t-(pressing==='C4'?1.5:2.5)):0);
  const from=[294,362], to=[346,362], end=[761,478];
  let x,y,p;
  if(t<1.5){p=smooth(phase(t,.7,1.5));x=mix(217,from[0],p);y=mix(463,from[1],p);}
  else if(t<2.5){p=smooth(phase(t,1.8,2.5));x=mix(from[0],to[0],p);y=to[1];}
  else {p=smooth(phase(t,3.1,4));x=mix(to[0],end[0],p);y=mix(to[1],end[1],p);}
  mouse(x,y,t>=.7&&t<4.22);
}
for(const code of codes) button(code,()=>{
  if(locked)return;
  manual();
  selections=selections.includes(code)?selections.filter(value=>value!==code):[...selections,code];
  animate(t=>ticket(code,0,bounce(t)),.3);
});
button('confirm',()=>{
  if(locked||!selections.length)return;manual();
  locked=true;
  animate(t=>ticket(null,8*ease(phase(t,0,.3))),.3);
});
''')


if __name__ == '__main__':
    for build in [dial, nodeway, postmark, gauge, petaltime, stalls]:
        build()
