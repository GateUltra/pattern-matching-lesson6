'use strict'
const Plate=(()=>{
 // A single unit has the same physical size on both axes.
 function draw(z,items){
  const s=20,px=x=>61+s*x,py=y=>321-s*y
  const code=m=>m.shapes.join(''),selected=items.find(m=>code(m)===z.probe)
  const layer=z.layer,expert=z.i===2,accent=layer==='M1'?'#b5e2f5':layer==='M2'?'#fbd188':'#b6efbd'
  const t=(x,y,msg,size=14,col='#def5e7',anchor='middle',f='mono')=>`<text x="${x}" y="${y}" fill="${col}" font-family="${f}" font-size="${size}" font-weight="600" text-anchor="${anchor}">${msg}</text>`
  const line=(d,c,w=1,more='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${more}/>`
  const rect=(x,y,w,h,fill,stroke='none',r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`
  let o=`<defs>
   <pattern id="bed" width="20" height="20" x="1" y="1" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#a6e5d23d" stroke-width="1.45"/><circle r="1.4" fill="#b8ecd47d"/></pattern>
   <pattern id="foilLab" width="20" height="20" x="1" y="1" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#132e3460" stroke-width="1.35"/></pattern>
   <linearGradient id="tin" x2=".8" y2="1"><stop stop-color="#123e3b"/><stop offset="1" stop-color="#0b2c2a"/></linearGradient>
   <linearGradient id="maskColor" x2=".18" y2="1"><stop stop-color="${accent}"/><stop offset=".94" stop-color="${layer==='M1'?'#82adc8':layer==='M2'?'#d79a41':'#77be93'}"/></linearGradient>
   <linearGradient id="gleam"><stop stop-color="#ffd17c" stop-opacity="0"/><stop offset="1" stop-color="#fff5bb" stop-opacity=".2"/></linearGradient></defs>`
  o+=rect(14,9,565,348,'url(#tin)','#072c26',12)+rect(21,16,551,334,'none','#88b39d80',9)
  o+=rect(px(0),py(14),480,280,'url(#bed)','#82b6a8')
  for(let i=0;i<=24;i++){
   if(!(i%2))o+=t(px(i),341,i,12,'#a3cabd')+t(px(i),33,i,12,'#a3cabd')
   if(i<=14&&!(i%2))o+=t(44,py(i)+4,i,12,'#a3cabd')+t(556,py(i)+4,i,12,'#a3cabd')
  }
  for(let x of [28,564])for(let y of [24,342])o+=`<circle cx="${x}" cy="${y}" r="4" stroke="#d3b978" fill="#092c26"/>`
  const windowMsg=T('Probe','探针'),nom=rules[layer]
  if(layer==='VIA')for(const [,l,x,y,X,Y] of z.shapes)if(l!=='VIA')o+=rect(px(x),py(Y),s*(X-x),s*(Y-y),'#c7dac508','#b8cec546',0,'stroke-dasharray="5 4"')
  for(const m of items){
   const [x,y,X,Y]=m.bounds,w=(X-x)*s,h=(Y-y)*s,cx=px((x+X)/2),cy=py((y+Y)/2),on=selected===m,air=m.type==='space'
   const ink='#103435',glow=on?'#fff3b7':'#bcdecc',id=code(m),seen=z.marks.some(a=>a.layer===layer&&code(a)===id)
   const name=labelRule(m)+' '+shortId(m)
   o+=`<g class="device${on?' focus':''}" data-act="pick:${id}" aria-label="${name}"><title>${name}</title>`
   if(!air){
    o+=rect(px(x),py(Y),w,h,'url(#maskColor)',ink,1)+rect(px(x),py(Y),w,h,'url(#foilLab)',on?glow:accent,1,on?'stroke-width="3"':'')
    o+=rect(px(x)+3,py(Y)+3,w-6,h-6,'none','#fffbe386',1)
    o+=t(cx,cy+5,id,16,ink)
    if(seen)o+=rect(px(x)+2,py(Y)+2,8,8,'#c14a36','#ffe0b8',1)
   }else{
    o+=rect(px(x)+1,py(Y)+1,w-2,h-2,on?'#fed1776b':'#e6f9da12',seen?'#fa8b72':glow,1,'stroke-dasharray="4 3"')
    o+=line(`M${px(x)+2} ${cy}h${w-4}m-4 -4l4 4 -4 4M${px(x)+6} ${cy-4}l-4 4 4 4`,seen?'#ff967c':glow,1.8)
   }
   o+='</g>'
  }
  if(selected){
   const [x,y,X,Y]=selected.bounds,across=selected.type==='space'||X-x<=Y-y
   const a=across?px(x):py(Y),b=across?px(X):py(y),base=across?py(Y)-13:px(X)+13
   const d=across?`M${a} ${py(14)}V${py(0)}M${b} ${py(14)}V${py(0)}`:`M${px(0)} ${a}H${px(24)}M${px(0)} ${b}H${px(24)}`
   o+='<g pointer-events="none">'+line(d,'#ffe798',1.6,'stroke-dasharray="5 4"')
   const rule=across?`M${a} ${base-6}v12m0 -6H${b}m0 -6v12`:`M${base-6} ${a}h12m-6 0V${b}m-6 0h12`
   o+=line(rule,'#13362b',4.5)+line(rule,'#fff5bc',2.3)+'</g>'
  }
  if(z.row!=null&&code(z.marks[z.row])==='DH')o+=line('M341 121h140','#ff8873',3,'stroke-dasharray="5 3" pointer-events="none"')
  o+=rect(592,9,290,348,'#f3f5e8','#c6d8c5',12)
  o+=rect(606,24,262,42,'#153f35','none',7)+t(624,51,layer+'   /   '+T('1 grid = 1 unit','每小格 1 单位'),15,'#f5ebc9','start','sans-serif')
  const words=(y,text,size=15,c='#295144')=>t(614,y,text,size,c,'start','sans-serif')
  o+=words(93,T('Width','线宽')+' ≥ '+nom[0]+(nom[1]&&z.i!==0?'　·　'+T('Gap','水平间距')+' ≥ '+nom[1]:''),16)
  o+=line('M612 110H861','#bdd1c4')
  if(z.won){
   o+=words(151,T('Audit passed','复查通过'),22,'#14644a')+words(196,z.marks.length+T(' verified markers',' 条标记全部匹配'),18)+words(244,T('No duplicates or misses.','无误报、漏报或重复。'))
  }else if(selected){
   const [x,y,X,Y]=selected.bounds,across=selected.type==='space'||X-x<=Y-y
   o+=words(143,labelRule(selected)+'   /   '+shortId(selected),20)
   o+=words(179,'X '+x+' → '+X+'　·　Y '+y+' → '+Y,16)
   o+=words(215,expert?(across?'X   '+X+' − '+x+' = ?':'Y   '+Y+' − '+y+' = ?'):selected.value+(selected.value<selected.limit?' < ':' ≥ ')+selected.limit,24,expert?'#97601f':selected.value<selected.limit?'#aa402f':'#176649')
   o+=words(252,expert?T('Enter both values below.','在下方填入实测和下限。'):selected.value<selected.limit?T('Below limit · record it','低于下限，需要记录'):T('Legal · no marker','合格，无需标记'),15)
  }else{
   o+=words(148,windowMsg+'  /  '+T('Ready','就绪'),20)
   o+=words(188,T('Tap a strip to measure width.','点击图形，测量短边。'),15)
   if(z.i)o+=words(219,T('Tap a dotted gap for spacing.','点击虚线区域，测量水平间距。'),15)
   o+=words(250,T('Equality passes.','等于下限即合格。'),15)
  }
  o+=line('M612 279H861','#b7d3c2')+rect(614,301,11,11,'#bc4939','none',2)+t(636,312,T('Listed in report','已列入清单'),14,'#365c4c','start','sans-serif')+t(855,313,pad(z.marks.filter(m=>m.layer===layer).length),22,'#163c35','end')
  return o
 }
 return {draw}
})()
