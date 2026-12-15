from pathlib import Path
import json
import math

OUT = Path(__file__).parent

BASE = '''*{box-sizing:border-box}body{margin:0;overflow:hidden;background:#1b1a18;font-family:Arial,sans-serif}button{font:inherit;cursor:pointer;color:inherit}button:focus-visible{outline:4px dashed #0c70e2;outline-offset:6px}#stage{position:absolute;left:50%;top:50%;width:var(--w);height:var(--h);overflow:hidden;transform:translate(-50%,-50%) scale(var(--fit,1));transform-origin:center}#replay{position:fixed;right:16px;bottom:16px;padding:9px 15px;background:#111;color:white;border:1px solid white;border-radius:5px;font:15px Arial}body.capture #replay{display:none}[data-fit]{display:block;white-space:nowrap}'''

RUNTIME = '''
const $ = id => document.getElementById(id);
const clamp = x => Math.max(0,Math.min(1,x));
const span = (t,start,end) => clamp((t-start)/(end-start));
const ease = x => x*x*(3-2*x);
const out = x => 1-Math.pow(1-x,3);
const measure = document.createElement('canvas').getContext('2d');
function fitText() {
  document.querySelectorAll('[data-fit]').forEach(el=>{
    const style = getComputedStyle(el);
    const size = Number(el.dataset.originalSize || parseFloat(style.fontSize));
    el.dataset.originalSize = size;
    measure.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
    const width = measure.measureText(el.textContent).width + (parseFloat(style.letterSpacing)||0) * el.textContent.length;
    el.style.fontSize = `${Math.min(size,size*Number(el.dataset.fit)/Math.max(1,width))}px`;
  });
}
for(const [key,value] of Object.entries(config)){
  if($(key) && typeof value === 'string') $(key).textContent=value;
}
const fit = () => document.documentElement.style.setProperty('--fit',Math.min(innerWidth/W,innerHeight/H));
fit(); addEventListener('resize',fit);
fitText();
const sampled = seconds => Math.floor(Math.max(0,seconds)*30+1e-6)/30;
let start=performance.now(), locked=false;
function current(){return sampled((performance.now()-start)/1000);}
function play(){ reset(); start=performance.now(); locked=false; render(0,0); }
function loop(){ if(!locked){ const clock=current(); render(Math.min(DURATION,clock),clock); } requestAnimationFrame(loop); }
const capture=new URLSearchParams(location.search).has('capture');
if(capture) document.body.classList.add('capture');
window.reviewFrame = frame => { reset(); locked=true; const t=frame/30; render(Math.min(DURATION,t),t); };
$('replay').addEventListener('click',play);
'''


def write(name, width, height, duration, config, css, markup, logic):
    title = next(iter(config.values()))
    page = f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><style>:root{{--w:{width}px;--h:{height}px}}{BASE}\n{css}</style>
<body><main id="stage">{markup}</main><button id="replay" type="button">Replay ↻</button>
<script>
// Edit the copy and data in this object.
const config={json.dumps(config, ensure_ascii=False, indent=2)};
const W={width},H={height},DURATION={duration};
{RUNTIME}
{logic}
play(); requestAnimationFrame(loop);
</script></body></html>'''
    (OUT / f'{name}.html').write_text(page, encoding='utf-8')


def punch():
    sticker = ' '.join(f'{290+((270 if i%2==0 else 170)*math.cos(i*math.pi/14)):.2f},{290+((270 if i%2==0 else 170)*math.sin(i*math.pi/14)):.2f}' for i in range(28))
    write('punch', 1920, 1080, 5, {'brand':'ZING', 'flavor':'PINK GUAVA','product':'SODA','subtitle':'Sparkling pink guava. Bright, tart, ice cold.'},
       '''#stage{background:#f8f1df;color:#191614}header{position:absolute;top:0;width:100%;height:111px;border-bottom:5px solid;display:flex;align-items:center;justify-content:space-between;padding:0 68px;font-size:28px;font-weight:900;letter-spacing:.03em}.brand{font-size:56px;letter-spacing:-.08em}#art{position:absolute;right:0;top:111px;width:49%;height:969px;background:#f3a5b2;border-left:5px solid;overflow:hidden}#burst{position:absolute;width:760px;left:50%;top:49%;transform:translate(-50%,-50%) rotate(-13deg)}#can{width:445px;position:absolute;top:42px;left:255px;transform-origin:center center}#left{position:absolute;left:69px;top:192px;width:875px}.line{height:216px;overflow:hidden}.line span{font-size:220px;font-weight:1000;line-height:.98;letter-spacing:-.105em}#subtitle{font-size:29px;font-weight:700;margin:21px 0 49px}#add{background:#f8e94f;border:5px solid #191614;box-shadow:9px 9px #191614;padding:20px 38px;font-weight:900;font-size:31px;min-width:273px;text-align:left}#pointer{position:absolute;z-index:2;pointer-events:none;width:54px;filter:drop-shadow(2px 3px 0 #000)}.size{position:absolute;right:48px;bottom:31px;font-weight:900;font-size:24px}''',
       f'''<header><b class="brand" id="brand" data-fit="350"></b><span>Fruit soda</span><span>Bag <b id="bag">0</b></span></header><div id="left"><div class="line"><span id="flavor" data-fit="860"></span></div><div class="line"><span id="product" data-fit="860"></span></div><p id="subtitle" data-fit="850"></p><button id="add">Add to bag ↗</button></div><div id="art" aria-hidden="true"><svg id="burst" viewBox="0 0 580 580"><polygon points="{sticker}" fill="#d5f441"/></svg><svg id="can" viewBox="0 0 460 830"><defs><linearGradient id="metal"><stop stop-color="#6a5048"/><stop offset=".17" stop-color="#f8e9dc"/><stop offset=".45" stop-color="#fff8ef"/><stop offset=".72" stop-color="#c9a491"/><stop offset="1" stop-color="#6b4b45"/></linearGradient><linearGradient id="wrap"><stop stop-color="#b33163"/><stop offset=".14" stop-color="#eb729a"/><stop offset=".34" stop-color="#ffd0cc"/><stop offset=".64" stop-color="#ef8caa"/><stop offset="1" stop-color="#92304f"/></linearGradient></defs><ellipse cx="230" cy="777" rx="155" ry="43" fill="url(#metal)"/><path d="M86 54 Q82 108 54 155V720Q55 756 78 775Q230 807 382 775Q406 749 406 720V155Q379 106 374 54Z" fill="url(#metal)"/><path d="M54 156Q230 183 406 156V707Q230 736 54 707Z" fill="url(#wrap)"/><ellipse cx="230" cy="55" rx="145" ry="31" fill="url(#metal)" stroke="#967877" stroke-width="4"/><ellipse cx="230" cy="55" rx="130" ry="21" fill="#cfaa9c" stroke="#f8e2d2" stroke-width="4"/><path d="M219 49h30q23 7 0 15h-35q-25-7 5-15z" fill="none" stroke="#fbf1e1" stroke-width="5"/><path d="M109 185v487M121 192v426" stroke="#fff" stroke-width="3" opacity=".52"/><ellipse cx="227" cy="478" rx="116" ry="112" fill="#c9da85"/><ellipse cx="227" cy="478" rx="96" ry="92" fill="#f3abb0" stroke="#fbdfb5" stroke-width="12"/><path d="M227 412l9 18m26 10 18 4m-27 49 14 16m-42-10-6 25m-26-30-16 10m21-42-19-8" stroke="#ad405e" stroke-width="6" stroke-linecap="round"/><text id="canLabel" x="230" y="319" text-anchor="middle" font-family="Arial" font-size="84" font-weight="900" fill="#29171b"></text></svg><span class="size">330 mL</span></div><svg id="pointer" viewBox="0 0 44 54" aria-hidden="true"><path d="M4 3v43l10-11 8 15 8-5-8-14 16-2z" fill="#fff6e5" stroke="#171717" stroke-width="4"/></svg>''',
       '''let manual=null;
function reset(){manual=null;}
function render(t,clock){
  ['flavor','product'].forEach((key,i)=>$(key).style.transform=`translateY(${(1-out(span(t,i*.12,.75)))*225}px)`);
  $('canLabel').textContent=config.brand;
  const label=$('canLabel'); label.removeAttribute('textLength');
  if(label.getComputedTextLength()>285) label.setAttribute('textLength',285);
  const action=manual===null?t-2.1:clock-manual;
  const pressed=action>=0 && action<.14;
  const added=action>=.14;
  const step=span(t,1.3,2.1), pointer=ease(step);
  const jump=action>=.14 && action<.84 ? 40*Math.sin(Math.PI*span(action,.14,.84)) : 0;
  const size=.78+.22*out(span(t,0,.75))+.047*Math.sin(Math.PI*span(t,.27,.75));
  $('can').style.transform=`translateY(${-jump}px) rotate(12deg) scale(${size})`;
  $('pointer').style.display=t>=1.3 && t<2.8 && manual===null?'block':'none';
  $('pointer').style.transform=`translate(${712-526*pointer}px,${949-160*pointer}px)`;
  $('add').style.transform=pressed?'translate(9px,9px)':'';
  $('add').style.boxShadow=pressed?'none':'';
  $('add').textContent=added?'Added ✓':'Add to bag ↗';
  $('bag').textContent=added?'1':'0';
}
$('add').addEventListener('click',()=>manual=current());''')


def index26():
    spokes = ''.join(f'<line data-n="{i}" x1="255" y1="0" x2="115" y2="0" transform="rotate({i*360/18})"/>' for i in range(18))
    schedule = [('09:30','Type in Motion'),('12:10','Reading the City'),('16:20','Tools for Tomorrow')]
    write('index26', 1920, 1080, 5, {'festival':'FRAME 27','organizer':'Common Form Design Festival','year':'2027','schedule':schedule},
       '''#stage{background:#f4f0e7;color:#1b1917;padding:77px 80px;display:grid;grid-template-columns:repeat(12,1fr);column-gap:14px;grid-template-rows:90px 347px 400px}header{grid-column:1/-1;border-top:2px solid;display:flex;justify-content:space-between;padding-top:19px;font-size:30px;align-items:flex-start}#nameMask{grid-column:1/8;overflow:hidden;height:234px;margin-top:54px}#festival{margin:0;font-size:214px;line-height:1;letter-spacing:-.105em;font-weight:900}#schedule{grid-column:1/7;position:relative;align-self:start;border-bottom:2px solid;z-index:2}.entry{position:relative;display:flex;width:100%;height:113px;align-items:center;gap:42px;border:0;border-top:2px solid;background:transparent;text-align:left;padding:0 20px;font-size:39px;letter-spacing:-.05em;font-weight:700}.entry time{font-size:27px;letter-spacing:0;font-weight:400;flex:0 0 105px}.entry[data-highlight=true]{color:white}#selected{position:absolute;inset:0 0 auto;height:113px;background:#d83a28}#radial{grid-column:8/13;grid-row:2/4;position:relative;align-self:center;width:100%;transform:translateY(-78px)}#radial line{stroke:#1b1917;stroke-width:13;stroke-linecap:round}#ordinal{position:absolute;right:82px;bottom:118px;font-size:104px;font-weight:900;letter-spacing:-.1em;color:#d83a28}''',
       f'''<header><span id="organizer" data-fit="1250"></span><span id="year"></span></header><div id="nameMask"><h1 id="festival" data-fit="1010"></h1></div><div id="schedule"><div id="selected"></div></div><svg id="radial" viewBox="-290 -290 580 580" role="img" aria-label="A red center surrounded by eighteen black spokes"><g id="spokes">{spokes}</g><circle r="62" fill="#d83a28"/></svg><div id="ordinal" aria-live="polite">01</div>''',
       '''let manual=null, active=0, position=0;
function reset(){manual=null;active=0;position=0;}
for(const [i,[time,title]] of config.schedule.entries()){
  const entry=document.createElement('button'), clock=document.createElement('time'), label=document.createElement('span');
  entry.className='entry'; clock.textContent=time; label.textContent=title; label.dataset.fit=620;
  entry.append(clock,label); $('schedule').append(entry);
  entry.addEventListener('click',()=>manual={time:current(),from:position,target:i});
}
fitText();
const lines=[...document.querySelectorAll('#spokes line')];
function render(t,clock){
  $('festival').style.transform=`translateY(${246*(1-out(span(t,0,.8)))}px)`;
  position=ease(span(t,1.6,1.92))+ease(span(t,3.2,3.52));
  active=t<1.6?0:t<3.2?1:2;
  if(manual){ active=manual.target; position=manual.from+(active-manual.from)*ease(span(clock,manual.time,manual.time+.32)); }
  $('selected').style.transform=`translateY(${position*113}px)`;
  $('spokes').setAttribute('transform',`rotate(${position*30})`);
  if($('ordinal').textContent!==`0${active+1}`) $('ordinal').textContent=`0${active+1}`;
  [...document.querySelectorAll('.entry')].forEach((row,i)=>{
    row.setAttribute('aria-pressed',i===active);
    row.dataset.highlight=i===active && Math.abs(position-i)<.04;
  });
  lines.forEach((line,i)=>{
    const progress=out(span(t,i*.026,.31+i*.026));
    line.setAttribute('x1',String(255*progress)); line.setAttribute('x2',String(115*progress));
  });
}''')


def lumen():
    bars = ''.join(f'<i style="height:{18+int(60*abs(math.sin(i*1.45))*abs(math.cos(i*.25)))}px"></i>' for i in range(54))
    write('lumen',1080,1350,5,{'track':'Night Current','artist':'Violet Coast','otherTracks':['Over Water','After the Tide']},
      '''#stage{background:#100e2a;color:#fff}.light{position:absolute;width:1230px;height:324px;border-radius:50%;filter:blur(77px);transform:rotate(-41deg)}#blue{background:#145bc1;top:150px;left:-320px}#violet{background:#7525b4;top:490px;left:-40px}#coral{background:#bc475d;top:840px;left:32px}#glass{position:absolute;top:176px;left:119px;width:842px;height:990px;border-radius:54px;border:2px solid #d8dcff63;background:linear-gradient(145deg,#faf5ff3d,#1a163f9e);box-shadow:inset 0 1px 0 #ffffff83,0 35px 90px #0a071b6c;backdrop-filter:blur(32px);padding:59px 70px 44px;text-align:center}#disc{margin:0 auto;width:486px;height:486px;border-radius:50%;background:radial-gradient(circle,#191631 0 18%,transparent 18.4%),repeating-radial-gradient(circle at center,transparent 0 9px,#ffffff44 10px 11px,transparent 12px 16px),conic-gradient(from 40deg,#e993ba,#4329af,#6deddd,#121440,#954dcb,#e993ba);box-shadow:0 20px 45px #07042599;position:relative}#disc:after{content:'';position:absolute;left:50%;top:50%;width:30px;height:89px;border-radius:50%;transform-origin:center top;transform:rotate(130deg);background:#ffe2f1;opacity:.7}#track{font-size:70px;letter-spacing:-.07em;margin:30px 0 4px}#artist{font-size:23px;color:#fff;margin:0 0 23px}#wave{height:85px;display:flex;gap:7px;align-items:center;justify-content:center}#wave i{width:5px;display:block;border-radius:10px;background:#eae6ff63}#wave i.active{background:#affff2}#times{display:flex;justify-content:space-between;margin:7px 11px;color:#fff;font:20px monospace}#transport{display:flex;gap:39px;justify-content:center;align-items:center;margin-top:20px}#transport button{border:0;border-radius:50%;height:64px;width:64px;background:#f3edff22;font-size:26px}#transport #toggle{width:95px;height:95px;background:#f6f0ff;color:#201642;font-size:39px}''',
      f'''<div class="light" id="blue"></div><div class="light" id="violet"></div><div class="light" id="coral"></div><section id="glass"><div id="disc" aria-hidden="true"></div><h1 id="track" data-fit="700"></h1><p id="artist" data-fit="700"></p><div id="wave" role="progressbar" aria-label="Track progress" aria-valuemin="0" aria-valuemax="100">{bars}</div><div id="times"><span id="elapsed">0:00</span><span>0:04</span></div><div id="transport"><button id="prev" aria-label="Previous track">❮</button><button id="toggle" aria-label="Play">▶</button><button id="next" aria-label="Next track">❯</button></div></section>''',
      '''let override=null,trackIndex=0,state={time:0,playing:false};
const wave=[...$('wave').children];
const tracks=[config.track,...config.otherTracks];
function reset(){override=null;trackIndex=0;}
function render(t,clock){
  $('glass').style.transform=`translateY(${64*(1-out(span(t,0,.8)))}px)`;
  $('glass').style.opacity=span(t,0,.8);
  ['blue','violet','coral'].forEach((id,i)=>$(id).style.transform=`translate(${Math.sin(t*.8+i)*82}px,${Math.sin(t*.9+i)*42}px) rotate(${-41+i*2}deg)`);
  state=override?{time:Math.min(4,override.time+(override.playing?clock-override.start:0)),playing:override.playing}:{time:Math.max(0,Math.min(3,t-1)),playing:t>=1 && t<4};
  if(state.time>=4) state.playing=false;
  $('disc').style.transform=`rotate(${state.time*78}deg)`;
  wave.forEach((line,i)=>line.classList.toggle('active',i<Math.floor(wave.length*state.time/4)));
  $('wave').setAttribute('aria-valuenow',Math.floor(state.time*25));
  $('elapsed').textContent=`0:0${Math.floor(state.time)}`;
  $('toggle').textContent=state.playing?'Ⅱ':'▶';
  $('toggle').setAttribute('aria-label',state.playing?'Pause':'Play');
  $('toggle').setAttribute('aria-pressed',state.playing);
  const title=tracks[trackIndex];
  if($('track').textContent!==title){$('track').textContent=title;fitText();}
}
$('toggle').addEventListener('click',()=>override={time:state.time>=4?0:state.time,playing:!state.playing,start:current()});
for(const [id,delta] of [['prev',-1],['next',1]]){
  $(id).addEventListener('click',()=>{trackIndex=(trackIndex+delta+tracks.length)%tracks.length;override={time:0,playing:state.playing,start:current()};});
}''')


def parcel():
    cells=''.join('<i></i>' for _ in range(20))
    write('parcel',1920,1080,5,{'filename':'STUDIO_GRID.7Z','task':'Archive transfer','source':'WORK DISK','destination':'PROJECTS'},
      '''#stage{background:#83c4fa;color:#151828;font-family:'Courier New',monospace}#land{position:absolute;width:100%;height:100%;shape-rendering:crispEdges}#modal{position:absolute;left:364px;top:206px;width:1192px;height:669px;background:#d3d2ca;border:8px solid;border-color:#f8f6e9 #656661 #656661 #f8f6e9;box-shadow:8px 8px #111c69}#taskbar{height:66px;padding:9px 17px;background:#172882;color:#fff;font-size:36px;font-weight:700;display:flex;align-items:center;justify-content:space-between}#task{flex:1}.dash{padding:0 11px;color:#191a1d;background:#e5e3d8;border:4px outset #f6f4e7}#filearea{position:relative;margin:32px 46px 12px;text-align:center}#filename{font-size:45px;margin:0 0 18px;letter-spacing:-.04em}#paths{height:174px;display:flex;justify-content:space-between;align-items:center;padding:0 124px;font-size:24px;font-weight:700}#paths figure{margin:0;width:245px}#paths svg{width:110px;height:110px;shape-rendering:crispEdges}#doc{position:absolute;left:0;top:0;width:49px;height:61px;background:#f8f7ed;border:5px solid #242554;color:#242554;font-weight:900;font-size:25px;display:grid;place-items:center;clip-path:polygon(0 0,72% 0,100% 23%,100% 100%,0 100%)}#progress{margin:26px 46px 0;padding:8px 9px;height:64px;border:5px solid;border-color:#777770 #f6f4e7 #f6f4e7 #777770;display:grid;grid-template-columns:repeat(20,1fr);gap:6px;background:#bcbcb4}#progress i.active{background:#192f99}#statusbar{margin:26px 46px;display:flex;align-items:center;gap:20px;font-size:27px;font-weight:700}#percent{margin-left:auto}#restart{position:absolute;right:46px;bottom:25px;border:5px outset #eeece2;background:#d9d7cb;padding:12px 23px;font-size:23px;font-weight:700}#check{display:none;color:#15593a;font-size:30px}''',
      f'''<svg id="land" viewBox="0 0 1920 1080" aria-hidden="true"><path fill="#dbf0ff" d="M90 173h106v-26h89v-26h158v26h98v26h94v58H90ZM1163 128h99v-28h69V75h146v25h102v28h155v52h-571Z"/><path fill="#96cd75" d="M0 629h128v-39h153v-35h117v-32h252v32h178v42h151v33h171v-33h156v-34h155v-30h228v34h131v513H0Z"/><path fill="#5caf6c" d="M0 785h118v-38h177v-38h132v-40h239v31h221v31h149v-30h183v-39h197v-35h236v29h134v29h134v395H0Z"/><path fill="#2d825f" d="M0 921h144v-30h122v-30h189v-38h231v32h231v40h179v-30h189v-35h261v32h177v-32h197v250H0Z"/><path fill="#e6ef8c" d="M72 949h18v10H72zm36-14h18v10h-18zm1649-49h18v10h-18zm35 14h18v10h-18zM1612 985h18v10h-18z"/></svg><section id="modal"><div id="taskbar"><span id="task" data-fit="1050"></span><span class="dash" aria-hidden="true">−</span></div><div id="filearea"><h1 id="filename" data-fit="1000"></h1><div id="paths"><figure><svg viewBox="0 0 32 32"><path fill="#141e62" d="M3 2h24v2h3v25H2V3h1Z"/><path fill="#5575d8" d="M4 4h22v2h2v21H4Z"/><path fill="#f5f1fa" d="M7 16h18v9H7Z"/><path fill="#c0c8d1" d="M9 4h15v9H9Z"/><path fill="#25254e" d="M18 4h3v7h-3zm-8 14h12v2H10Z"/></svg><figcaption id="source" data-fit="245"></figcaption></figure><figure><svg viewBox="0 0 32 32"><path fill="#6e4312" d="M2 5h12v3h15v7h2l-5 14H3L1 11h1Z"/><path fill="#e5a626" d="M4 7h9v3h14v5H4Z"/><path fill="#ffd55a" d="M5 16h23l-4 11H5Z"/><path fill="#fff09c" d="M6 17h21v2H6Z"/></svg><figcaption id="destination" data-fit="245"></figcaption></figure></div><div id="doc" aria-hidden="true">≡</div></div><div id="progress" role="progressbar" aria-label="Transfer progress" aria-valuemin="0" aria-valuemax="100">{cells}</div><div id="statusbar"><b id="check">✓</b><span id="status" role="status">Ready</span><span id="percent">0%</span></div><button id="restart">Transfer again</button></section>''',
      '''let rerun=null;
const cells=[...$('progress').children];
function reset(){rerun=null;}
function render(t,clock){
 const open=out(span(t,.2,.55));
 $('modal').style.transform=`scale(${.62+.38*open})`;
 $('modal').style.opacity=open;
 const transfer=rerun===null?t-.8:clock-rerun;
 const fill=Math.max(0,Math.min(20,Math.floor((transfer+1e-6)*20/3)));
 const done=fill===20;
 cells.forEach((cell,i)=>cell.classList.toggle('active',i<fill));
 $('percent').textContent=`${fill*5}%`;
 $('progress').setAttribute('aria-valuenow',fill*5);
 $('doc').style.display=transfer<0 || done?'none':'grid';
 const step=((Math.max(0,transfer)*1.2)%1);
 $('doc').style.transform=`translate(${223+step*599}px,${142-127*4*step*(1-step)}px)`;
 $('check').style.display=done?'inline':'none';
 const status=done?'Transfer complete':transfer<0?'Ready':'Transferring archive…';
 if($('status').textContent!==status) $('status').textContent=status;
}
$('restart').addEventListener('click',()=>rerun=current());''')


def grove():
    def botany(index, color, bright, dark, background):
        leaf_angles = [(242,421,-96,1.1),(288,368,18,.77),(322,309,-106,.84),(357,258,-22,1),(389,206,-89,.72),(409,167,-52,.65),(241,427,136,.91),(211,497,162,.65),(309,337,43,.74)]
        leaves=''.join(f'<g transform="translate({x} {y}) rotate({rotation}) scale({size})"><path d="M0 0Q-12-72 95-89Q105-31 0 0Z" fill="#425840" stroke="#2f4730" stroke-width="1.5"/><path d="M0 0Q42-41 91-86M28-28l5-26m5 19 35-11M57-56l6-18" fill="none" stroke="#91a070" stroke-width="1.3"/></g>' for x,y,rotation,size in leaf_angles)
        segments=''.join(f'<path d="M0 7Q11 14 19 90Q3 106-18 89Q-12 19 0 7Z" fill="{bright}" stroke="{dark}" stroke-width="1.1" transform="rotate({angle})"/>' for angle in range(0,360,45))
        dots=''.join(f'<circle cx="{int(420+82*math.cos(i*27))}" cy="{int(464+89*math.sin(i*23))}" r="{1+i%2}"/>' for i in range(48))
        shape='M340 457Q337 385 399 368Q430 348 471 371Q516 391 513 454Q522 533 453 567Q412 591 374 552Q339 527 340 457Z' if index==0 else 'M347 420Q363 358 424 355Q501 349 522 424Q540 496 484 542Q433 579 383 538Q328 496 347 420Z'
        return f'''<svg viewBox="0 0 680 760" role="img" aria-label="Botanical fruit illustration"><defs><radialGradient id="fruit{index}" cx=".43" cy=".35" r=".72"><stop stop-color="{bright}"/><stop offset=".55" stop-color="{color}"/><stop offset="1" stop-color="{dark}"/></radialGradient><clipPath id="peel{index}"><path d="{shape}"/></clipPath></defs><rect width="680" height="760" fill="{background}"/><path d="M146 626Q194 536 243 420Q276 358 309 337Q391 256 425 130M309 337Q420 326 432 387" fill="none" stroke="#4c6142" stroke-width="8" stroke-linecap="round"/><path d="M146 626Q194 536 243 420Q276 358 309 337Q391 256 425 130M309 337Q420 326 432 387" fill="none" stroke="#b7b170" stroke-width="1.5"/>{leaves}<path d="{shape}" fill="url(#fruit{index})" stroke="{dark}" stroke-width="2"/><g clip-path="url(#peel{index})" fill="{dark}" opacity=".62">{dots}</g><g transform="translate(329 591) rotate(-7)"><circle r="115" fill="{color}" stroke="{dark}" stroke-width="2"/><circle r="105" fill="#f8de92"/>{segments}<circle r="9" fill="#fff2d1"/></g></svg>'''
    write('grove',1920,1080,6,{'magazine':'The Graft Quarterly','pages':[['Bergamot','Citrus bergamia','A fragrant yellow citrus with a rough, oil-rich rind.'],['Blood Orange','Citrus × sinensis','A red-fleshed orange with a bright, tart finish.']]},
      '''#stage{background:#f5f0e2;color:#263823;font-family:Georgia,serif;padding:67px 85px}#stage:after{content:'';pointer-events:none;position:absolute;inset:0;opacity:.12;background:repeating-linear-gradient(2deg,transparent 0 3px,#72634821 3px 4px)}header{height:89px;border-top:1px solid;border-bottom:1px solid;display:flex;justify-content:space-between;align-items:center;font-size:28px}#magazine{font-size:37px;letter-spacing:-.055em}.edition{font:18px Arial;letter-spacing:.13em;text-transform:uppercase}.left{position:absolute;left:85px;top:330px;width:882px}.kicker{font:20px Arial;letter-spacing:.17em;text-transform:uppercase;margin-bottom:43px}.titleMask{position:relative;height:175px;overflow:hidden}h1{position:absolute;inset:0 auto auto 0;margin:0;font-size:151px;font-weight:400;line-height:1.08;letter-spacing:-.075em}#latin{font-size:40px;margin:22px 0 64px;font-style:italic}#description{font-size:26px;padding-top:24px;border-top:1px solid;line-height:1.35}.access{position:absolute;left:85px;right:1004px;bottom:112px;display:flex;align-items:center;gap:16px;border-top:1px solid;padding-top:25px}.access button{width:71px;height:56px;border:1px solid;background:transparent;font-size:31px}.access button:disabled{opacity:.5}.access #pageNum{margin-left:auto;font:24px Arial;letter-spacing:.08em}#arch{position:absolute;right:132px;top:205px;width:680px;height:760px;border:1px solid #637958;border-radius:360px 360px 0 0;overflow:hidden}#strip{display:flex;width:1360px;height:760px}#strip svg{width:680px;height:760px;flex:none}''',
      f'''<header><span id="magazine" data-fit="1350"></span><span class="edition">Citrus edition</span></header><div class="left"><div class="kicker">Field notes / Citrus</div><div class="titleMask"><h1 id="first" data-fit="875"></h1><h1 id="second" data-fit="875"></h1></div><div id="latin" data-fit="860"></div><p id="description" data-fit="860"></p></div><div id="arch"><div id="strip">{botany(0,'#d3b044','#f1cf61','#a97723','#e4e7cd')}{botany(1,'#ca662c','#e47752','#a64026','#ebe2cc')}</div></div><div class="access"><button id="left" aria-label="Previous page">←</button><button id="right" aria-label="Next page">→</button><span id="pageNum" aria-live="polite">01 / 02</span></div>''',
      '''let manual=null,position=0;
function reset(){manual=null;position=0;}
$('first').textContent=config.pages[0][0]; $('second').textContent=config.pages[1][0]; fitText();
function render(t,clock){
  position=manual?manual.from+(manual.to-manual.from)*ease(span(clock,manual.start,manual.start+.9)):ease(span(t,2.4,3.3));
  const page=position<.5?0:1;
  $('arch').style.transform=`translateY(${48*(1-out(span(t,0,.8)))}px)`;
  $('first').style.transform=`translateY(${-176*position}px)`;
  $('second').style.transform=`translateY(${176*(1-position)}px)`;
  $('first').setAttribute('aria-hidden',page===1);
  $('second').setAttribute('aria-hidden',page===0);
  $('strip').style.transform=`translateX(${-680*position}px)`;
  if($('pageNum').textContent!==`0${page+1} / 02` || !$('latin').textContent){
    $('pageNum').textContent=`0${page+1} / 02`;
    $('latin').textContent=config.pages[page][1];
    $('description').textContent=config.pages[page][2];fitText();
  }
  $('left').disabled=page===0; $('right').disabled=page===1;
}
for(const [id,to] of [['left',0],['right',1]]) $(id).addEventListener('click',()=>manual={start:current(),from:position,to});''')


def tempo():
    write('tempo',1080,1350,5,{'headline':'Stride Log','date':'Wednesday, May 19','steps':8420,'goal':10000,'week':[4310,6120,5360,7490,6010,8930,8420],'distance':'6.4 km','minutes':'54 min'},
      '''#stage{background:#171717;color:#faf7f2;font-family:Arial,sans-serif;padding:62px 64px}header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:30px}h1{font-size:79px;letter-spacing:-.09em;margin:0}header span{font-size:24px;color:#ded8d1}.grid{display:grid;gap:22px;grid-template-columns:1fr 1fr}.card{border:0;border-radius:35px;text-align:left;overflow:hidden;color:#161515;padding:34px 36px}.wide{grid-column:1/-1}#activity{position:relative;width:100%;height:365px;background:#fd7757}#activity>span{display:block}.label{font-size:26px;font-weight:750;letter-spacing:-.04em}#count{font-size:130px;font-weight:900;letter-spacing:-.115em;line-height:.98;margin:15px 0 10px}.goal{font-size:23px;font-weight:630}#ring{position:absolute;right:56px;top:46px;width:268px;height:268px}#ratio{position:absolute;right:56px;top:155px;width:268px;text-align:center;font-size:47px;font-weight:800;letter-spacing:-.08em}.minor{height:382px;position:relative}.minor h2{font-size:28px;margin:0 0 17px;letter-spacing:-.04em}#weekCard{background:#f8f6f0}#heart{background:#d9c8fa}.sub{font-weight:800;font-size:49px;letter-spacing:-.09em;line-height:1.1}.sub small{font-size:19px;letter-spacing:0}.chart{position:absolute;left:36px;right:36px;bottom:38px;height:154px}.chart:before,.chart:after{position:absolute;display:block;content:'';width:100%;border-top:1px solid #44385733;top:0}.chart:after{top:51%}#bars{height:100%;display:grid;grid-template-columns:repeat(7,1fr);gap:12px;align-items:end;border-bottom:1px solid #44385766;padding-bottom:1px}#bars i{display:block;border-radius:6px 6px 0 0;background:#242323}#bars i:last-child{background:#c74a31}.days{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;text-align:center;margin-top:7px;font:17px Arial}#lineChart{width:100%;height:100%;overflow:visible}.bottom{height:219px;background:#2c2b29;color:#faf7f2;display:grid;grid-template-columns:1fr 1fr;align-items:center}.bottom .label{color:#e1d9d0}.bottom b{font-size:59px;letter-spacing:-.08em;display:block;margin-top:12px}.bottom>div+div{border-left:1px solid #ffffff52;padding-left:36px}''',
      '''<header><h1 id="headline" data-fit="680"></h1><span id="date" data-fit="235"></span></header><div class="grid"><button class="card wide" id="activity" aria-label="Replay step count"><span class="label">Steps today</span><b id="count">0</b><span class="goal">Daily goal <span id="goal"></span></span><svg id="ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="85" pathLength="100" transform="rotate(118 100 100)" fill="none" stroke="#22201935" stroke-width="13" stroke-dasharray="84 100" stroke-linecap="round"/><circle id="ringFill" cx="100" cy="100" r="85" pathLength="100" transform="rotate(118 100 100)" fill="none" stroke="#1c1917" stroke-width="13" stroke-dasharray="0 100" stroke-linecap="round"/></svg><span id="ratio">0.0%</span></button><section class="card minor" id="weekCard"><h2>Seven-day steps</h2><div class="sub" id="average"></div><div class="chart"><div id="bars" role="img" aria-label="Step totals for seven days"></div><div class="days" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></div></section><section class="card minor" id="heart"><h2>Heart rate</h2><div class="sub">78 <small>bpm</small></div><div class="chart"><svg id="lineChart" viewBox="0 0 376 135" preserveAspectRatio="none" role="img" aria-label="Heart rate by time"><path id="pulse" d="M0 104l24-11 22 12 25-28 22 9 20-40 19 17 23-23 23 40 23-21 24 11 22-48 17 18 20-14 23 43 21-17 20 6 28-25" pathLength="100" stroke="#41296a" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg></div></section><section class="card wide bottom" id="totals"><div><span class="label">Distance</span><b id="distance" data-fit="395"></b></div><div><span class="label">Active time</span><b id="minutes" data-fit="360"></b></div></section></div>''',
      '''const group=['activity','weekCard','heart','totals'];
let again=null;
function reset(){again=null;}
const normal=(number)=>number.toLocaleString('en-US');
$('goal').textContent=normal(config.goal);
$('average').textContent=normal(Math.round(config.week.reduce((a,b)=>a+b,0)/config.week.length));
const max=Math.max(1,...config.week);
const bars=config.week.map(steps=>{ const element=document.createElement('i');$('bars').append(element);return {steps,element}; });
function render(t,clock){
  group.forEach((id,i)=>{
    const step=out(span(t,i*.1,.5+i*.1));
    $(id).style.transform=`translateY(${40*(1-step)}px)`;
    $(id).style.opacity=step;
  });
  const step=ease(again===null?span(t,1,3):span(clock,again,again+2));
  const count=Math.round(config.steps*step), ratio=count/config.goal;
  $('count').textContent=normal(count);
  $('ratio').textContent=`${(ratio*100).toFixed(1)}%`;
  $('ringFill').style.strokeDasharray=`${clamp(ratio)*84} 100`;
  $('ringFill').style.opacity=count>0?1:0;
  const plot=ease(span(t,1,3));
  bars.forEach(({steps,element})=>element.style.height=`${plot*steps/max*100}%`);
  $('pulse').style.strokeDasharray=`${plot*100} 100`;
  $('pulse').style.opacity=plot>0?1:0;
}
$('activity').addEventListener('click',()=>again=current());''')


if __name__ == '__main__':
    for build in (punch,index26,lumen,parcel,grove,tempo):
        build()
