'use strict'
// Orthographic camera. Board, scan plane, reticle and labels share a projection.
// Frames are stateless so that a seek, language change or replay lands exactly.
const Scope=(()=>{
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
 const smooth=(t,a,b)=>ease((t-a)/(b-a))
 function paint(canvas,t,shot,q=0){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<2||h<2)return
  const ratio=Math.min(2,devicePixelRatio||1),W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const c=canvas.getContext('2d')
  c.setTransform(ratio,0,0,ratio,0,0)
  const film=shot==='film',expert=shot==='expert',lab=shot==='lab',end=shot==='end',small=w<560
  const zoomOut=film?1:smooth(t,expert?1.72:.94,expert?3.38:lab?2.23:2.75)
  const layer=film&&q>26&&q<36,close=film&&q>45
  const first=film&&!layer&&!close
  const glide=first?smooth(q,.34,1.4):1
  const rush=film?1:smooth(t,.08,expert?2.55:1.94)
  const split=lab?1:expert?0:layer?Math.sin(Math.PI*smooth(q,29.7,33.85)) :first?smooth(q,3.68,4.53):0
  const apex=film?.629:.725
  const x=lerp(.5,small?.50:apex,zoomOut)*w
  const cy=small&&!film?.234:film?.522:.512
  const y=lerp(.505,cy,zoomOut)*h
  const base=film?Math.min(h*.70,w*(small?.448:.343)):small?Math.min(w*.45,h*.263):Math.min(h*(lab?.54:.63),w*.277)
  const r=base*(film?(.94+.06*glide+.015*sin(t*.78)):1+(1-rush)*(lab?1.45:expert?2.5:1.21))*(1-.06*split)
  const yaw=film?-.465+.127*sin(t*.39)+.36*smooth(q,4,4.85):-.47+(1-rush)*(expert?1.4:-.72)+.045*sin(.56*t)
  const pitch=film?.57+.115*sin(t*.49)+.23*smooth(q,4.1,4.8)*(1-smooth(q,26,30)):expert?.79-.54*(1-rush):lab?.409+.24*(1-rush):.62+.1*sin(.51*t)
  const ux=cos(yaw),uy=sin(yaw),proj=(a,b,z=0)=>[x+r*(ux*a-uy*b),y+r*(pitch*(uy*a+ux*b)-z)]
  function circle(x,y,r,f,stroke,line=1,a=0,b=tau){
   c.beginPath();c.arc(x,y,Math.max(0,r),a,b)
   if(f){c.fillStyle=f;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
  }
  function line(p,ink,th=1,fill){
   c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(ink){c.lineWidth=th;c.strokeStyle=ink;c.stroke()}
  }
  function glow(a,b,d,color){
   const g=c.createRadialGradient(a,b,0,a,b,d)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(a-d,b-d,d*2,d*2)
  }
  function print(str,a,b,n,col='#f5f5df',align='left',family='mono'){
   c.fillStyle=col;c.font='600 '+n+'px '+family+', sans-serif';c.textAlign=align;c.fillText(str,a,b)
  }
  function grad(a,b,d,e,...colors){
   const g=c.createLinearGradient(a,b,d,e)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
   return g
  }
  const bg=grad(0,0,w,h,'#081f22','#0e3834','#07272a','#051d21')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  glow(x,y,base*1.46,expert?'#6c6c489f':'#278f75bb')
  // Instrument backplane, etched feed lines and travelling pulses.
  for(let i=0;i<34;i++){
   const sign=i%2?1:-1,k=(i>>1)-8,a=sign*w*.64,b=k*base*.125
   const py=y+b*.85,px=x+a*.74
   line([[x+a,py],[px,py],[px-sign*34,py+24],[x+sign*base*.5,py+24]],i%4?'#89caaa24':'#e6ca7940',.8)
   const f=(t*.17+i*.237)%1
   circle(lerp(px-sign*34,x+sign*base*.5,f),py+24,1.65,i%4?'#88ecd988':'#ffdb83a1')
  }
  for(let i=0;i<94;i++){
   const d=base*(.76+(i*.578)%1*.79),a=i*1.84+t*.047
   circle(x+cos(a)*d,y+sin(a)*d*.78,.7+(i%3)*.24,i%2?'#b4f6cb4f':'#fede825e')
  }
  function plane(z,fn){
   c.save();c.transform(r*ux,r*uy*pitch,-r*uy,r*ux*pitch,x,y-r*z)
   fn();c.restore()
  }
  // Sawn wafer and individual dies. Slowly travelling interference bands.
  function wafer(a){
   c.save();c.globalAlpha=a
   plane(-.09,()=>{
    const d=.967
    circle(0,.035,d,'#0e171e','#bcaf80',.015)
    circle(0,0,d,grad(-1,-1,.82,.8,'#215775','#85c1ae','#456584','#f6ce8c','#548082','#354564','#9bcab9'),'#fff1b5',.009)
    c.save();circle(0,0,.932);c.clip()
    for(let i=-6;i<6;i++)for(let j=-6;j<6;j++){
     const a=i*.16,b=j*.16
     c.fillStyle=['#293e55','#476274','#275150','#577d83','#315769'][Math.abs(i*41+j*3)%5]
     c.fillRect(a+.004,b+.004,.152,.152)
     c.fillStyle='#b6f0d082';c.fillRect(a+.016,b+.017,.073,.124)
     c.fillStyle='#102e42'
     for(let k=0;k<5;k++)c.fillRect(a+.02,b+.024+k*.023,.062,.015)
     c.fillStyle='#d2c684c9';c.fillRect(a+.096,b+.02,.048,.055)
     c.fillStyle='#bce7eb9e';c.fillRect(a+.097,b+.083,.047,.055)
    }
    c.globalCompositeOperation='screen'
    c.fillStyle=grad(-.88+sin(t*.6)*.56,-.3,.66+sin(t*.6)*.56,.58,'#41337077','#3a6773a1','#cc906e88','#e7fff7cf','#42c9b675','#337a8b34','#49579461')
    c.fillRect(-1,-1,2,2);c.restore()
    circle(0,0,.947,null,'#d6ffe96e',.009)
   });c.restore()
  }
  const filmWafer=first?1-smooth(q,.7,1.32):0
  if(filmWafer>0||end)wafer(end?1:filmWafer)
  const boardAlpha=first?smooth(q,.51,1.22):end?smooth(t,.47,1.64):1
  const size=film?.748:end?.625:.732
  const s=size*(first?.12+.88*glide:end?.19+.81*rush:1)
  const z0=-.03-.245*split
  function box(a,b,m,n,z,thick,top,front,side,stroke){
   const pt=(u,v,d)=>proj(u*s,v*s,d)
   let p=[pt(a,b,z),pt(a+m,b,z),pt(a+m,b+n,z),pt(a,b+n,z)]
   const low=p.map(pt=>[pt[0],pt[1]+thick*r])
   for(const j of [0,1,2,3]){
    const k=(j+1)%4
    if(p[k][0]<p[j][0])line([p[j],p[k],low[k],low[j]],'#021b2480',.6,j%2?side:front)
   }
   line(p,stroke,.9,top)
  }
  if(boardAlpha>0){
   c.save();c.globalAlpha=boardAlpha
   for(let j=0;j<15;j++)for(let sign of [-1,1]){
    const a=-.933+j*.129
    box(a,sign*.977-.101,.071,.21,z0-.028,.031,'#f4cd75','#ac773d','#c6964f','#704c2a')
    box(sign*.977-.101,a,.21,.071,z0-.028,.031,'#f4cd75','#ac773d','#c6964f','#704c2a')
   }
   box(-1,-1,2,2,z0,.087,grad(x-r,y-r,x+r,y+r,'#193e44','#164c49','#0a222a'),'#092427','#071d23','#bce2c3')
   box(-.925,-.925,1.85,1.85,z0+.015,.016,'#0a3031','#16333b','#385359','#dfbc6b')
   plane(z0+.016,()=>{
    c.scale(s,s)
    for(let j=0;j<15;j++){
     const a=j*.12-.84
     line([[a,-.89],[a,.89]],'#8ec6b631',.003);line([[-.89,a],[.89,a]],'#8ec6b631',.003)
    }
    for(let j=0;j<13;j++)for(let l of [1,-1]){
     const a=j*.132-.82,d=.18+.061*((j*13)%5)
     const path=[[a,l*.94],[a,l*(.82+j%3*.025)],[a+.079,l*.70],[a+.079,l*d]]
     line(path,'#8bbdb970',.012)
     circle(...path[3],.019,'#f5c873')
    }
   })
   const blue=grad(x-r*.5,y-r*.4,x+r*.5,y+r*.33,'#4e92a7','#b3e2eb','#6ba9ba','#e3fff4','#6594bb')
   const gold=grad(x-r*.25,y-r*.35,x+r*.63,y+r*.25,'#b57532','#f9dc7f','#fff3b1','#e4a642','#dfc272')
   const metals=[[-.81,.055,.70,.37],[-.018,.146,.35,.279],[.602,-.146,.088,.57]]
   for(const [a,b,m,n] of metals){
    box(a,b,m,n,z0+.078,.048,blue,'#37667a','#588194','#b8e7f1')
    plane(z0+.08,()=>{c.scale(s,s);for(let i=0;i<m-.04;i+=.048)line([[a+.024+i,b+.02],[a+.024+i,b+n-.02]],'#173e4446',.007)})
   }
   const viaZ=z0+.112+.222*split,upperZ=z0+.142+.410*split
   if(!first||q<4.52){
    if(split>.1)for(const a of [-.55,-.39])line([proj(a*s,.23*s,z0+.08),proj(a*s,.23*s,upperZ)],'#fff4a8aa',1.1)
    box(-.56,.166,.172,.172,viaZ,.048,gold,'#a87232','#764626','#fff1ac')
    const fade=first?1-smooth(q,3.99,4.48):1
    c.globalAlpha=fade*boardAlpha
    box(-.638,-.639,.876,.366,upperZ,.043,gold,'#bc7531','#815235','#ffedac')
    plane(upperZ+.001,()=>{
     c.scale(s,s)
     for(let j=0;j<4;j++)line([[-.6,-.57+j*.072],[.19,-.57+j*.072]],'#995e2c88',.011)
    })
    c.globalAlpha=boardAlpha
   }
   const pos=sin(t*.92)*s*.83
   plane(z0+.1,()=>{
    c.fillStyle=grad(pos-.21,0,pos,0,'#6dffc300','#93ffda66')
    c.fillRect(pos-.21,-s,.21,2*s)
    line([[pos,-s],[pos,s]],'#c6ffdd',.006)
   })
   // Project the two true marker bounds onto the actual metal and gap.
   const mark=(a,b,m,n,lit)=>{
    if(lit<=0)return
    const f=1+.08*sin(t*4.4),mx=a+m/2,my=b+n/2
    const g=proj(mx*s,my*s,z0+.1)
    glow(...g,r*.184,'#fe482ee3')
    c.save();c.globalAlpha*=lit
    plane(z0+.103,()=>{
     c.scale(s,s);c.translate(mx,my);c.scale(f,f)
     c.fillStyle='#ef4a3d65';c.strokeStyle='#ff805b';c.lineWidth=.033
     c.fillRect(-m/2,-n/2,m,n);c.strokeRect(-m/2,-n/2,m,n)
    })
    circle(...g,3,'#fff3c6');c.restore()
   }
   const on=end?smooth(t,1.14,1.75):expert?smooth(t,1.3,2.3):close?1:0
   mark(.56,-.177,.17,.636,on)
   mark(-.119,.116,.11,.336,on*(!film?smooth(t,1.5,2.15):1))
   c.restore()
  }
  const d=base*(film?.93:.96)
  function reticle(cx,cy,rd,heavy){
   c.save();c.translate(cx,cy)
   if(heavy){
    const iris=grad(-rd,-rd,rd,rd,'#825423','#ffcf72','#fff3b2','#b67738','#f3d898','#804527')
    circle(0,3,rd,null,'#001b1fce',rd*.115)
    circle(0,0,rd,null,iris,rd*.083)
    circle(0,0,rd*.947,null,'#1e3937',rd*.036)
    circle(0,0,rd*.92,null,'#ffd69a',1.3)
   }
   c.rotate(t*.18)
   for(let j=0;j<100;j++){
    const ang=j*tau/100,unit=[cos(ang),sin(ang)],p=unit.map(v=>v*rd*.89),b=unit.map(v=>v*rd*(j%5?.875:.842))
    line([p,b],j%5?'#dcffe477':'#fff4ae',j%5?.8:1.65)
   }
   for(let j=0;j<4;j++)circle(0,0,rd*1.082,null,j%2?'#8cf4cdab':'#ffdb8899',1.45,j*tau/4,j*tau/4+1.07)
   c.rotate(-t*.45)
   circle(0,0,rd*.985,null,'#f7ffda',1.25,.2,.61)
   circle(0,0,rd*.89,null,'#8afad2',2.2,2.7,3.28)
   c.restore()
  }
  if(first&&q>.91&&q<3.91){
   let a=smooth(q,.91,1.45)*(1-smooth(q,3.5,3.91))
   const [cx,cy0]=proj(s*(.08+.51*sin(1.44*t)),s*(.11+.19*cos(t*1.5)),.05)
   c.save();c.globalAlpha=a;circle(cx,cy0,r*.222,'#cdfbea27')
   reticle(cx,cy0,r*.247,true)
   line([[cx-12,cy0],[cx+12,cy0]],'#f9ffdd',1.4);line([[cx,cy0-12],[cx,cy0+12]],'#f9ffdd',1.4)
   c.restore()
  }
  if(!film&&lab){
   const shift=base*(.42+.045*sin(t*1.7))
   c.save();c.translate(x,y-shift);c.scale(1,.41);reticle(0,0,d*.76,true);c.restore()
   line([[x-d*.67,y-shift],[x-d*.57,y+r*.18],[x+d*.49,y+r*.17],[x+d*.66,y-shift]],null,0,grad(x,y-shift,x,y+r*.38,'#aaffdb02','#99fbd23d'))
  }else if(!film||filmWafer>.1){
   c.save();if(film)c.globalAlpha=filmWafer
   reticle(x,y,d*(1+(1-rush)*.7),expert)
   c.restore()
  }
  if(!film){
   // A travelling aperture opens on the wafer. Expert evidence starts scattered,
   // is triangulated, then docks to the chip in the centre of the instrument.
   if(expert&&t<3){
    for(let i=0;i<6;i++){
     const k=smooth(t,.1*i,1.92+.12*i),a=tau*i/6+1.7*(1-k),dist=(1-k)*.73+.46
     const xx=x+cos(a)*base*dist,yy=y+sin(a)*base*dist*.83,sz=base*(.073+.138*(1-k))
     c.save();c.globalAlpha=1-smooth(t,1.57,2.75)
     line([[xx,yy],[x,y]],'#ffae6a8f',1.35)
     c.translate(xx,yy);c.rotate(a*.45);c.fillStyle='#7f3026cf';c.fillRect(-sz,-sz,sz*2,sz*2)
     c.strokeStyle='#ffbc8e';c.lineWidth=2;c.strokeRect(-sz,-sz,sz*2,sz*2)
     c.rotate(-a*.45);print(pad(i+1),0,5,Math.max(12,sz*.75),'#ffeac2','center');c.restore()
    }
   }
   if(t<1.28){
    const open=smooth(t,0,1.28),iris=base*(.11+2.55*open)
    c.save();c.translate(x,y);c.rotate(.8*open)
    for(let j=0;j<10;j++){
     c.rotate(tau/10)
     line([[iris,0],[iris*.81,iris*.59],[w*1.55,w*1.9],[w*2,-w*.07]],'#49947f',1,grad(iris,0,w*.72,w*.4,'#153b38','#062022','#1b504a'))
    }
    c.restore()
   }
   if(zoomOut<1){
    const py=h*((t*.78)%1)
    c.save();c.globalAlpha=1-zoomOut
    c.fillStyle=grad(0,py-48,0,py,'#adffe800','#99ffea45');c.fillRect(0,py-48,w,48)
    line([[0,py],[w,py]],'#c5ffe5',1.8);c.restore()
   }
   const dim=small?grad(0,0,0,h,'#06272200','#06272200','#072620ef','#05251fff','#05221fff'):grad(0,0,w,0,'#082621ff','#092923ee','#08272215','#08272200')
   c.globalAlpha=zoomOut;c.fillStyle=dim;c.fillRect(0,0,w,h);c.globalAlpha=1
  }else{
   const n=layer?(q<31?5:q<32?6:7):close?8:Math.min(4,Math.floor(q))
   const captions=[['Wafer inspection','晶圆初检'],['Metal & air','金属与空隙'],['Probe the die','镜头寻迹'],['Log the evidence','记录证据'],['Isolate M1','分离第一层'],['Layer stack','分层检查'],['C · 4 ≥ 3','C · 4 ≥ 3'],['V · 2 ≥ 2','V · 2 ≥ 2'],['Audit passed','复核通过']]
   let fs=Math.max(10,Math.min(15,w*.017))
   const ax=w*.047,ay=small?h*.139:h*.27
   print('SILICON  /  '+(layer?'M2 + VIA':close?'02 / 02':'PM 06'),ax,ay,fs,'#9addbb')
   line([[ax,ay+11],[ax+.106*w,ay+11]],'#edbb66',2.4)
   const type=Math.min(w*(small?.041:.044),h*.11)
   print(txt(captions[n]),ax,ay+type+21,type,'#fff0c7','left',zh?'"Microsoft YaHei"':'display')
   if(!small){
    const labels=[['M1','  W ≥ 3'],['M2','  W ≥ 3'],['VIA','  W ≥ 2']]
    const colors=['#a5dbe5','#ffcf74','#b9f2b7']
    labels.forEach(([key,rule],i)=>{
     const yy=h*.62+fs*1.96*i
     c.fillStyle=colors[i];c.fillRect(ax,yy-9,11,11)
     print(key,ax+20,yy,fs,colors[i]);print(rule,ax+63,yy,fs,'#c9decb')
    })
   }
   const yy=h*.936
   for(let j=0;j<=18;j++)line([[ax+j*fs*.72,yy],[ax+j*fs*.72,yy-(j%3?4:8)]],j<=(t*8)%19?'#efc266':'#66a99590',1.3)
  }
 }
 return {film:(canvas,q,t)=>paint(canvas,t,'film',q),entrance:paint}
})()
