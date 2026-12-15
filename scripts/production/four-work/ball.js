let surface,gl,tick,tex,glprog;
const fsBall=`#version 300 es
precision highp float;
out vec4 pixel;
uniform float tm;
uniform sampler2D backdrop;
float sat(float t){return clamp(t,0.,1.);}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float seam(vec3 n){
 float d=n.y-.94*(n.x*n.x-n.z*n.z);
 vec3 slope=vec3(-1.88*n.x,1.,1.88*n.z);
 return abs(d)/(length(slope-n*dot(n,slope))+.0001);
}
vec3 tennis(vec2 p,float t){
 float dt=t-1.75;
 float cx=923.+(dt<0.?335.:290.)*dt;
 float ry=pow(dt<0.?1.75:1.34,2.)-pow(abs(dt+(dt<0.?1.75:-1.34)),2.);
 float alt=max(0.,ry*156.);
 float squash=(dt<0.?0.:.098*sin(3.14159265*min(dt/ .132,1.)));
 float radius=190.;
 vec2 R=radius*vec2(1.+.50*squash,1.-squash);
 float cy=904.-R.y-alt*(1.-min(squash*8.,1.));
 vec2 uv=(p-vec2(cx,cy))/R;
 float radial=length(uv);
 vec3 col=texture(backdrop,p/vec2(1920.,1080.)).rgb;
 if(p.y>=245.){
  float d=500./(p.y-104.);
  vec2 court=vec2((p.x-960.)*d,4200.-d*4200.);
  float line1=1.-smoothstep(29.,32.+clamp(810.-p.y,0.,240.)*.08,abs(court.x+.545*court.y-1290.));
  float line2=1.-smoothstep(28.,35.+clamp(810.-p.y,0.,240.)*.08,abs(court.y-.50*court.x+270.));
  vec3 hard=mix(vec3(.049,.285,.64),vec3(.03,.54,.73),smoothstep(0.,1700.,court.x+.545*court.y-680.));
  hard=mix(hard,vec3(.98,.98,.96),max(line1,line2));
  float pen=smoothstep(-48.,48.,court.x+.85*court.y+829.);
  hard*=mix(vec3(.39,.53,.74),vec3(1.06,1.04,1.),pen);
  hard*=.83+.17*smoothstep(310.,685.,p.y);
  float grit=(hash(floor(court*1.28))-.5)*.19+(noise(court*.64)-.5)*.22+(hash(floor(p))-.5)*.105;
  hard=clamp(hard+grit*vec3(.6,.87,1.),0.,1.);
  hard=mix(hard,vec3(.10,.37,.66),.72*(1.-smoothstep(345.,658.,p.y)));
  hard=mix(hard,vec3(.07,.33,.65),.2*smoothstep(920.,1090.,p.y));
  float h=alt+R.y;
  vec2 q=p-vec2(cx+h*.76,904.+h*.092);q.y-=q.x*.055;
  float blur=10.+h*.105;
  float shad=1.-smoothstep(236.-blur,236.+blur,length(q*vec2(1.,3.45)));
  hard*=mix(vec3(1.),vec3(.26,.38,.55),shad*.93);
  float contact=length((p-vec2(cx,904.))*vec2(.006,.021));
  hard*=1.-.82*exp(-contact*contact)*exp(-alt/77.);
  hard+=vec3(.039,.057,.002)*exp(-contact*contact*.55-alt*.026);
  col=mix(col,hard,smoothstep(245.,340.,p.y));
 }
 if(radial<1.043){
  vec2 u=uv*min(.99999/max(radial,.01),1.);
  vec3 n=vec3(u.x,-u.y,sqrt(max(0.,1.-dot(u,u))));
  vec3 local=n;
  local.xy=rot(1.85*t+.28)*local.xy;
  local.xz=rot(.85+.64*t)*local.xz;
  local.yz=rot(.55)*local.yz;
  vec2 grain=vec2(atan(local.x,local.z),asin(clamp(local.y,-1.,1.)))*R.x;
  float fibers=noise(grain*.5)*.37+noise(grain*1.56)*.37+hash(floor(grain*2.36))*.26;
  float dist=seam(local)+.022*(fibers-.5);
  float white=1.-smoothstep(.054,.067,dist);
  vec3 color=mix(vec3(.842,.951,.051),vec3(1.,.996,.874),white);
  vec3 light=normalize(vec3(-.81,1.16,.34));
  float facing=dot(n,light)+.23*(fibers-.5);
  float diffuse=smoothstep(-.36,.74,facing);
  float rim=pow(1.-n.z,2.)*smoothstep(-.21,.9,dot(light,n));
  float abrasion=(fibers-.5)*.46+(.5-noise(grain*.166))*.095;
  color*=mix(vec3(.38,.48,.37),vec3(1.16,1.09,1.32),diffuse);
  color+=vec3(.045,.07,.15)*(1.-diffuse)+vec3(.01,.12,.22)*max(-n.y,0.);
  color+=smoothstep(.22,1.,facing)*vec3(.08,.07,.25);
  color+=vec3(1.,.84,.46)*rim*.91;
  color+=abrasion*mix(vec3(.93,.91,.65),vec3(.34),white);
  color*=1.-.27*exp(-pow(abs(dist-.058)*96.,2.));
  color*=.99-.4*exp(-(904.-p.y)*.024);
  float edge=radial*radius-radius;
  float radialGrain=hash(vec2(floor(atan(uv.y,uv.x)*558.),1.));
  float tip=(radialGrain-.4)*4.8+hash(floor(p*1.2))*2.44;
  float fuzz=(1.-smoothstep(0.,1.5,edge-tip));
  col=mix(col,color,fuzz);
 }
 return col;
}
void main(){
 vec2 px=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y);
 vec3 col=tennis(px,tm);
 col*=1.03-.16*pow(length((px-vec2(895.,555.))/vec2(1300.,1060.)),2.);
 pixel=vec4(col,1.);
}`;
function init(){
 seed=108;
 const sky=make(()=>{
 box(0,0,1920,1080,vert(0,300,'#093944','#082537','#114876'));
 for(let i=0;i<670;i++)dot(r(W),r(200),r(4,53),pick(['#0b606043','#b1d2a92b','#0f2436a5','#06283eac','#a8db8919']));
 for(let i=0;i<6;i++)box(i*380,0,25,250,'#04222e');
 box(0,40,W,230,'#031d3470');
 for(let i=0;i<78;i++)line(i*26,0,i*26,290,'#101726',5);
 for(let i=0;i<11;i++)line(0,i*28,W,i*28,'#101625',5);
 box(0,12,W,24,'#e7e2be');box(0,19,W,13,'#9cb6ad');
 box(0,237,W,40,'#052040');
 });
 const blur=make(()=>{c.filter='blur(7px)';c.drawImage(sky,-16,-20,1952,1100)});
 surface=sheet();gl=surface.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});
 const makeS=(kind,src)=>{let shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader};
 glprog=gl.createProgram();
 gl.attachShader(glprog,makeS(gl.VERTEX_SHADER,`#version 300 es
 void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`));
 gl.attachShader(glprog,makeS(gl.FRAGMENT_SHADER,fsBall));gl.linkProgram(glprog);
 if(!gl.getProgramParameter(glprog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(glprog));gl.useProgram(glprog);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,blur);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);tick=gl.getUniformLocation(glprog,'tm')
}
function source(n){
 const t=n/30,i=floor(t),a=t-i;
 return Math.round(60*([0,1,1.75,2.75][i]+[1,1,.5,1.5][i]*a+[0,-.25,.5,-.25][i]*a*a))
}
function draw(n){
 let t=source(n)/60;
 gl.uniform1f(tick,t);gl.drawArrays(gl.TRIANGLES,0,3);
 c.drawImage(surface,0,0);
 let d=t-1.75;
 if(d>.015&&d<1.75){
 seed=117;
 for(let i=0;i<76;i++){
 let k=r(-1,1),v=r(101,405),x=923+k*45+d*k*r(85,490),base=904+r(-8,13)+d*r(-35,41),y=base-d*v+310*d*d;
 let sz=r(.75,3.25),a=(1-min(1,d/1.26))*.68*min(1,d*10);
 if(y>base||d*.99<.035*r()||d<.12&&abs(x-923-290*d)<85&&y<900)continue;
 c.globalAlpha=a;line(x,y,x+k*sz,y-(v-620*d)*.008,'#fffed0',sz)
 }
 c.globalAlpha=1;
 }
}
