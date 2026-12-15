function draw(n){
 const t=n/30,u=smooth(t,2.4,3.3),f=u>.5,leaf='#133e2e',cream='#fff7e4';
 box(0,0,W,H,cream);
 line(72,126,1848,126,leaf,2);
 label('Orchard',72,83,62,leaf,'ser',650,'left',-2);
 tag('THE BOTANICAL COLLECTION',960,72,21,leaf,'center');tag('INDEX   /   06',1846,72,23,leaf,'right');
 const arc=path('M950 957 V598 A421 421 0 0 1 1792 598 L1792 957Z','#e8dcb1');
 area(arc,()=>{
  for(let j=0;j<2;j++){
   let peel=j?'#e9601f':'#f6c421',flesh=j?'#fe8d34':'#f6d946';
   let blush=j?'#b73b0d':'#d8970d';
   crop(948+(j-u)*846,135,847,835,()=>{box(947+(j-u)*846,122,852,880,j?'#f1ceb3':'#e7e8bd');place(1371+(j-u)*846,577+48*(1-out(t,0,.85)),.91,.91,-.10,()=>{

    function twig(x,y,a,s=1){
     place(x,y,s,s,a,()=>{
     const p=path('M0 0 Q-121 -135 -303 -26 Q-99 100 0 0',grad(-230,-33,-50,20,'#779449','#395931','#143d27'));
     area(p,()=>{path('M0 0 L-302 -26 V90 H20','#091e2444');for(let h=0;h<14;h++)line(-h*20,-h*1.67,-h*20-54,-76,'#fff9c660',1)});
     line(-287,-25,-3,-2,'#fff3ad',1.6)})
    }
    path('M-31 154Q-20 -190 169 -483',null,'#485334',16);
    twig(76,-293,.73,1.25);twig(49,-252,2.78,1.06);twig(49,-221,-.04,1.25);twig(6,-128,3.14,1.31);twig(-4,-45,.65,1.16);
    place(-34,63,1,j?1:1.17,.24,()=>{
      let base=j?'M-5 -225 C285 -223 307 205 1 228 C-308 231 -281 -224 -5 -225Z':'M-8 -222 C-208 -223 -325 32 -92 221 Q-60 274 -34 254 C220 246 268 -146 67 -211 Q40 -246 -8 -222Z';
      let fruit=path(base,sun(-105,-75,350,'#ffec87',peel,peel,blush));area(fruit,()=>{seed=461;for(let i=0;i<5400;i++)dot(r(-257,253),r(-246,255),r(.4,2.7),pick(['#83280020','#fff6bc73']))});twig(22,-219,.28,.81)
    });
    place(181,231,1,1,.05,()=>{
     dot(0,0,187,blush);dot(0,0,182,peel);dot(0,0,165,cream);dot(0,0,149,flesh);
     for(let i=0;i<11;i++)place(0,0,1,1,T*i/11,()=>{line(0,0,149,0,cream,6);
     for(let k=0;k<27;k++){let a=r(.038,.535),w=r(12,131);line(w*cos(a),w*sin(a),(w+17)*cos(a),(w+17)*sin(a),'#fff9cfa1',r(1,4))}})
     dot(0,0,17,cream)
    })
   })
  })}
 });
 tag('PLATE   0'+(f?2:1)+'     •     CITRUS',112,322,25,leaf);
 for(let j=0;j<2;j++)crop(84,380,808,268,()=>label(['Citron','Orange'][j],92,588+(j-u)*284,225,leaf,'ser',540,'left',-8,765));
 place(119,711,1,1,-.02,()=>{c.transform(1,0,-.195,1,0,0);label(f?'Citrus sinensis':'Citrus medica',0,0,49,leaf,'ser',410)});
 for(let j=0;j<2;j++){dot(173+j*123,901,55,leaf);dot(173+j*123,901,53,j?leaf:cream);arrow(173+j*123,901,.96,j?cream:leaf,j?0:PI)}
 tag(f?'02    /    06':'01    /    06',464,910,24,leaf,'center');
 line(72,999,1848,999,leaf,2);tag('FIELD NOTES',74,1050,19,leaf);tag('VOL.  01',1848,1050,19,leaf,'right');texture(grainLayer,1)
}
