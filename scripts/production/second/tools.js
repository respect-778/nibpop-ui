function cast(x,y,b,col,draw){c.save();c.shadowOffsetX=x;c.shadowOffsetY=y;c.shadowBlur=b;c.shadowColor=col;draw();c.restore()}
function arc(x,y,r,a,b,color,d=4,cap='round'){c.beginPath();c.arc(x,y,r,a,b);c.lineCap=cap;c.strokeStyle=color;c.lineWidth=d;c.stroke()}
function pointer(x,y,t,start,end,click=0){
 const f=smooth(t,start,start+.22)*(1-smooth(t,end,end+.35));
 if(!f)return;
 withAlpha(f,()=>cast(1,6,9,'#0c141947',()=>cursor(x,y,.84-.14*click)));
}
function circText(text,x,y,r,a,span,sz,col,font='mono',wt=500){
 [...text].forEach((ch,i)=>place(x,y,1,1,a+span*(i/(text.length-1)-.5),()=>label(ch,0,-r,sz,col,font,wt,'center')))
}
