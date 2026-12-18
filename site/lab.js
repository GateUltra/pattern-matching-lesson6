'use strict'
const mask=[
 ['A','M1',2,2,10,6],['B','M1',11,2,15,5],['D','M1',18,2,19,8],['C','M2',4,8,14,12],['V','VIA',5,3,7,5]]
const case2=[
 ['A','M1',2,2,8,6],['B','M1',9,2,13,5],['D','M1',17,2,18,8],['C','M2',2,10,10,14],['E','M2',11,10,15,14],['F','M2',19,10,21,14]]
const rules={M1:[3,2],M2:[3,2],VIA:[2,null]}
function widthMark(a){
 let [id,layer,x,y,X,Y]=a
 return {type:'width',layer,shapes:[id],value:Math.min(X-x,Y-y),limit:rules[layer][0],bounds:[x,y,X,Y]}
}
function gaps(shapes){
 let found=[]
 for(let a of shapes)for(let b of shapes){
 if(a===b||a[1]!==b[1]||a[4]>b[2]||!rules[a[1]][1])continue
 let y=Math.max(a[3],b[3]),Y=Math.min(a[5],b[5])
 if(y>=Y)continue
 found.push({type:'space',layer:a[1],shapes:[a[0],b[0]],value:b[2]-a[4],limit:rules[a[1]][1],bounds:[a[4],y,b[2],Y]})
 }
 return found
}
const candidates=shapes=>shapes.map(widthMark).concat(gaps(shapes)),emit=shapes=>candidates(shapes).filter(m=>m.value<m.limit)
const canon=m=>[m.type,m.layer,...m.shapes,m.value,m.limit].join('/')
// Independent reference: examine each integer scan row, counting unoccupied columns between facing edges.
function audit(shapes,ledger){
 let expected=new Set(),seen=new Set(),duplicates=0,falseAlarms=0
 for(let [id,layer,x,y,X,Y] of shapes){
  let [w,g]=rules[layer]
  if(X-x<w||Y-y<w)expected.add(['width',layer,id,Math.min(Y-y,X-x),w].join('/'))
  if(!g)continue
  for(let row=y;row<Y;row++)for(let [name,l,left,bottom,right,top] of shapes)
   if(name!==id&&l===layer&&bottom<=row&&row<top&&left>=X&&left-X<g)expected.add(['space',l,id,name,left-X,g].join('/'))
 }
 for(let line of ledger){
  const k=canon(line)
  if(seen.has(k))duplicates++
  else if(!expected.has(k))falseAlarms++
  seen.add(k)
 }
 const missing=[...expected].filter(k=>!seen.has(k))
 return {duplicates,falseAlarms,missing,pass:!duplicates&&!falseAlarms&&!missing.length}
}
const [thin,air]=emit(mask),falseB=widthMark(mask[1])
const labelRule=m=>m.type==='width'?T('Width','线宽'):T('Space','间距')
const shortId=m=>m.shapes.join('–')
const center=m=>[(m.bounds[0]+m.bounds[2])/2,(m.bounds[1]+m.bounds[3])/2]
const inside=(m,x,y,pad=.06)=>x>=m.bounds[0]-pad&&x<=m.bounds[2]+pad&&y>=m.bounds[1]-pad&&y<=m.bounds[3]+pad
const dx=24,dy=17.9,L=52,B=328,P=(x,y)=>[L+x*dx,B-y*dy]
function find(z){
 let list=candidates(mask).filter(m=>m.layer===z.layer)
 if(z.kind==='gap')list.sort((a,b)=>(a.type==='width')-(b.type==='width'))
 return list.find(m=>inside(m,z.u,z.h,z.kind==='gap'&&m.type==='space'?.34:.045))
}
function microscope(z,n,p){
 let {u=6,h=4,marks,advanced:a,kind,layer}=z,[cx,cy]=P(u,h)
 let shapes=mask,active=!!z.mode,lens=kind==='width'||kind==='gap'||kind==='explore',panel=!lens,hit=find(z)
 let o=`<defs><linearGradient id="copper" x2=".15" y2="1"><stop stop-color="#ffea9d"/><stop offset=".5" stop-color="#e6ac53"/><stop offset="1" stop-color="#c3893a"/></linearGradient><linearGradient id="foil" x2=".2" y2="1"><stop stop-color="#c4e5ed"/><stop offset="1" stop-color="#79a0b6"/></linearGradient><linearGradient id="plate" x2=".55" y2="1"><stop stop-color="#205c51"/><stop offset="1" stop-color="#0d3833"/></linearGradient><linearGradient id="ring" x1="0" y1="0" x2=".4" y2=".95"><stop stop-color="#fff2ae"/><stop offset=".45" stop-color="#d49943"/><stop offset=".7" stop-color="#aa7028"/><stop offset="1" stop-color="#f9d779"/></linearGradient><radialGradient id="glass" cx=".35" cy=".28"><stop stop-color="#fff" stop-opacity=".24"/><stop offset=".84" stop-color="#c9fff6" stop-opacity=".035"/><stop offset="1" stop-color="#71cbaa" stop-opacity=".35"/></radialGradient><linearGradient id="ray"><stop stop-color="#87ffd4" stop-opacity="0"/><stop offset="1" stop-color="#9ff8cb" stop-opacity=".45"/></linearGradient><filter id="drop" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="5"/></filter><pattern id="grid" patternUnits="userSpaceOnUse" x="52" y="${B-dy*16}" width="24" height="17.9"><path d="M24 0H0V17.9" stroke="#8acad9" stroke-opacity=".32" stroke-width="1" fill="none"/><circle r="1.8" fill="#c0e9d890"/></pattern><pattern id="flag" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="#c84832" stroke-width="3"/></pattern><clipPath id="lens"><circle cx="${cx}" cy="${cy}" r="60"/></clipPath></defs>`
 let pine='#123e35',brick='#b6412f',gold='#ffca63'
 const rect=(x,y,w,h,f,c='none',r=0,sw=1,k='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${sw}" ${k}/>`
 const text=(x,y,s,size=14,c=pine,k='')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="700" text-anchor="middle" ${k}>${s}</text>`
 const dot=(x,y,r,f,c='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
 const path=(d,s,w=1,k='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${k}/>`
 o+=rect(30,34,620,322,'#173e3440','none',17,1,'filter="url(#drop)"')
 for(let j=0;j<24;j++)for(let y of [16,337])o+=rect(L+dx*j+5,y,13,18,'url(#ring)','#96611c',1.5)
 for(let j=0;j<12;j++)for(let x of [20,642])o+=rect(x,46+j*24,17,11,'url(#ring)','#986e39',1.5)
 o+=rect(32,33,616,313,'#0a2f2a','#1f4337',13,2)+rect(32,26,616,314,'url(#plate)','#133931',12,2)+rect(38,32,604,302,'none','#70a28a',9)
 let field=rect(L,B-16*dy,24*dx,16*dy,'url(#grid)')
 for(let i=0;i<4;i++)field+=dot(i%2?632:48,i<2?42:324,4,'#0b332d','#d7b367',2)
 for(let i=0;i<5;i++){
  let x=205+i*13,y=56+i*6
  field+=path(`M54 ${y} H${x-40} l15 15h34`,'#6bb7974a',2)+dot(x+9,y+15,3,'#78b79977')
  field+=path(`M${620-i*9} 309 V${190+i*7}l-16 -16v-31`,'#70ad9366',1.5)+dot(604-i*9,143+i*7,2.7,'#8dba9d99')
 }
 for(let i=0;i<24;i++)field+=rect(52+24*i,318,12,3,'#9bdbc575')
 for(let [id,l,x,y,X,Y] of shapes){
 let [sx,sy]=P(x,Y),w=(X-x)*dx,g=(Y-y)*dy,m=l==='M1',via=l==='VIA',fg=m?'#345669':'#704d26'
 let alpha=layer===l||layer==='ALL'||z.all?1:via?0:.2
 if(z.hide&&l!=='M1')alpha=0
 field+=`<g opacity="${alpha}">`
 field+=rect(sx,sy+4,w,g,m?'#446978':'#855b28','#092e2a',3,1.4)+rect(sx,sy,w,g,m?'url(#foil)':'url(#copper)','#102e29',3,1.6)
 field+=rect(sx+3,sy+3,w-6,g-6,'none',m?'#d5f2f5':'#ffe7a2',1,1.1)
 if(!via)for(let q=9;q<w-8;q+=9)field+=rect(sx+q,sy+g-8,4,2.2,fg+'99')
 if(via)field+=dot(sx+w/2,sy+g/2,11,'#b57e32','#ffefbf',2)
 let tx=(id==='A'&&!a)?sx+w*.79:sx+w/2
 field+=text(tx,sy+g/2+5.5,id,via?13:17,via?'#fff5c3':fg)
 if(w>88)field+=text(sx+21,sy+18,l,12,fg,'font-family="mono"')
 field+='</g>'
 }
 let listed=[...new Set(marks.map(canon))].map(k=>marks.find(m=>canon(m)===k))
 for(let m of listed){
 let [x,y,X,Y]=m.bounds,[sx,sy]=P(x,Y),w=(X-x)*dx,g=(Y-y)*dy
 field+=rect(sx-3,sy-3,w+6,g+6,'#e9503c52','#ff9b80',3,5,'filter="url(#drop)"')+rect(sx-2,sy-2,w+4,g+4,'url(#flag)','#ff8d72',2,2.6)
 field+=rect(sx-7,sy-17,Math.max(w+14,36),20,brick,'#ffcbac',5)+text(sx+w/2,sy-3,m.type==='width'?'W':'S',13,'#fff9f1')
 }
 o+=`<g id="metal">${field}</g>`
 if(!active&&panel){
  // Connect the inspection point to the record as the narrator reads its fields.
  let f=p%1,step=Math.min(4,Math.floor(p)),slot=0,probe=thin,words=''
  if(n===5){
   slot=step<3?0:1;probe=slot?air:thin
   words=step<1?T('M1 · 2 hits','M1 · 两处命中'):slot?'M1    A–B    1 < 2':'M1    D    1 < 3'
  }else if(n===6){
   slot=-1;probe=widthMark(mask[step<2?3:4])
   words=step<2?'M2    C    4 ≥ 3':step===4?T('Enclosure · separate test','包围规则 · 另行检查'):'VIA    V    2 ≥ 2'
  }else if(n===7){
   slot=step===4?1:(Math.floor(p*2)%2)*2
   if(!marks[slot])slot=0
   probe=marks[slot];words=marks.length===3?T('3 entries · 2 distinct','3 条记录 · 2 处违规'):T('2 distinct markers','2 条独立标记')
  }else if(n===8){
   slot=step===1||step===2?-1:1
   probe=step===1||step===2?air:marks[1]
   words=p<1?T('B · false alarm','B · 误报'):p<3.6?T('A–B · missing','A–B · 漏报'):T('A–B · restored','A–B · 已恢复')
  }else{
   slot=step%2;probe=marks[slot]
   words=step<2?(slot?'M1   A–B   1 < 2':'M1   D   1 < 3'):T('Verified  2 / 2','复核通过  2 / 2')
  }
  let [x,y,X,Y]=probe.bounds,[sx,sy]=P(x,Y),w=(X-x)*dx,g=(Y-y)*dy
  let margin=7+2*Math.sin(p*8)
  o+=rect(sx-margin,sy-margin,w+2*margin,g+2*margin,'none','#ffe497',5,2.4,'stroke-dasharray="12 5" stroke-dashoffset="'+(-p*29)+'"')
  o+=rect(69,54,225,33,'#103b33','#8cc193',7)+text(181,76,words,15,'#ffebaf')
  if(slot>=0&&marks[slot]){
   let tx=684,ty=118+45*slot,ex=sx+w+8,ey=sy+g*.54
   const cord=`M${ex} ${ey}H${ex+24}L650 ${ty}H${tx}`
   o+=path(cord,'#173f38',4)+path(cord,'#ffcf65',2.5,'pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-ease(f*2.6))+'"')
   o+=dot(ex,ey,4.5,'#fff4c1',pine,1.3)+rect(682,96+slot*45,186,44,'none','#d99323',9,2.7)
  }
  if(n===7&&step===1){
   let m=420+60*f
   for(let j of [-1,1])o+=rect(m+j*21,150,82,164,'#e5ffc914','#cdffd2',5,1.6,'stroke-dasharray="5 3"')
  }
 }
 let scan=L+((p/5+.04)%1)*24*dx
 if(!active&&n<5)o+=rect(scan-36,44,36,275,'url(#ray)')+path(`M${scan} 44V319`,'#acffda',1.6)
 if(!active&&[3,4].includes(n)){
 let y=P(0,3.6)[1]
 let t=n===3?ease((p-1.1)/1.5):1
 for(let [a,b] of [[10,11],[15,18]]){
  const left=P(a,0)[0],right=P(b,0)[0],to=lerp(left,right,t),lo=P(0,5)[1],hi=P(0,2)[1]
  o+=rect(left,lo,to-left,hi-lo,'#fde99629')+path(`M${left} ${lo}V${hi}M${to} ${lo}V${hi}`,'#ffe29a',1.8)+dot(to,y,4,'#fff8c2')
 }
 o+=path(`M${P(2,0)[0]} ${y}H${P(19,0)[0]}`,'#ffda74',2.2,'stroke-dasharray="5 6"')
 }
 if(!active&&n===1&&p>2.45){
  const [x,y]=P(15,5),end=P(15,2)[1],t=ease((p-2.45)*2)
  o+=path(`M${x+7} ${y}h16m-8 0V${lerp(y,end,t)}m-8 0h16`,'#ffe085',2.5)
  if(t>.88)o+=text(x+32,(y+end)/2+6,'3',18,'#fff3bf')
 }
 if(lens){
 let angle=cy>225?-1:1,dir=cx>505?-1:1
 o+=`<g data-grip="lens">`+dot(cx+3,cy+7,72,'#021f2640')
 o+=`<g transform="translate(${cx},${cy}) rotate(${angle>0?dir===1?43:137:dir===1?-43:-137})">`+rect(59,-8,87,16,'url(#ring)','#122f2c',7,2)+rect(83,-11,71,22,'#1d483d','#0d3027',9,2)+rect(87,-11,8,22,'url(#ring)',pine,1)+rect(138,-11,10,22,'url(#ring)',pine,2)+path('M100 -5H133','#648c73',2.5)+'</g>'
 o+=dot(cx,cy,69,'url(#ring)','#0c302b',2.5)+dot(cx,cy,62,'#1a564c','#72572d',2)
 o+=`<g clip-path="url(#lens)"><use href="#metal" transform="translate(${cx} ${cy}) scale(1.62) translate(${-cx} ${-cy})"/></g>`
 o+=dot(cx,cy,60,'url(#glass)',pine,2)+path(`M${cx-48} ${cy-19}q9-24 37-31`,'#ffffff9c',4)
 for(let j=0;j<12;j++)o+=`<g transform="translate(${cx} ${cy}) rotate(${j*30})">${path('M0 -64V-67','#78552a',1.2)}</g>`
 o+=path(`M${cx-21} ${cy}h14m14 0h14M${cx} ${cy-21}v14m0 14v14`,'#0c352c',3)+dot(cx,cy,4.2,'#fff7c7',pine,1.6)+'</g>'
 }
 o+=rect(674,27,202,313,'#fffef8','#b7cbbb',14,1.1)
 if(!panel){
  o+=text(775,59,T('Inspection lens','检查镜头'),17)+text(775,82,layer+'    /    1.62×',14,'#427366','font-family="mono"')
  o+=rect(692,100,166,113,hit&&hit.value<hit.limit?'#fcebe1':'#e9f2ed','none',10)
  o+=text(775,127,hit?labelRule(hit)+'  ·  '+shortId(hit):T('Scanning…','扫描中…'),15)
  o+=text(775,167,hit?hit.value+(hit.value<hit.limit?' < ':' ≥ ')+hit.limit:'—',29,hit&&hit.value<hit.limit?brick:pine,'font-family="mono"')
  o+=text(775,195,T('Actual / limit','实测值 / 下限'),13,'#536e63')
  o+=text(775,246,T('Width','最小线宽')+'   ≥ 3',16)+text(775,273,T('Space','最小间距')+'   ≥ 2',16)
  o+=text(775,316,T('GRID   24 × 16','网格   24 × 16'),13,'#4f7264','font-family="mono"')
 }else{
  o+=text(754,59,T('Marker log','标记清单'),17)+dot(846,53,15,pine)+text(846,58,marks.length,15,'white')
  o+=text(775,84,active?T('Tap a row to remove','点一条记录即可删除'):T('Rule  ·  ID  ·  Value / limit','规则 · 编号 · 实测 / 下限'),13,'#507365')
  let step=marks.length>=5?36:45
  marks.forEach((m,i)=>{
   let y=98+i*step
   o+=`<g data-act="rm${i}">`+rect(684,y,182,step-5,'#fff1e7','#edc1ad',7)+rect(684,y+3,4,step-11,brick,'none',2)
   o+=text(713,y+step/2+2,labelRule(m),13.5,brick)+text(764,y+step/2+2,shortId(m),14,pine)+text(817,y+step/2+2,m.value+' / '+m.limit,13,pine,'font-family="mono"')
   if(active)o+=text(853,y+step/2+2,'×',17,brick)
   o+='</g>'
  })
  if(!marks.length)o+=text(775,160,T('Empty report','暂时没有标记'),15)
  if(marks.length<=5){
   o+=path('M690 285H860','#cad9cb')+text(775,310,a?layer+'   ·   '+T('Active layer','当前层'):T('Width + space','线宽 + 间距'),15)
  }
 }
 return o
}
const Lab={
 tag:['Pattern Matching / Lesson 06','模式匹配 / 第 06 课'],title:['The silicon detective','芯片缺陷侦探'],hard:['Marker audit lab','标记复核工坊'],finish:['Two violations. One clean report.','两处违规，一份准确的报告'],recap:['D is too thin. A and B are too close. Can you audit a second chip?','D 过窄，A 和 B 太近。再来复查一块芯片吧。'],
 names:[['Tommy Flowers','汤米·弗劳尔斯'],['Lynn Conway','琳恩·康威']],roles:[['Inspector','缺陷定位'],['Rule audit','规则复核']],
 bio:[['I guide the lens. Measure a single strip for width, or the empty channel between two facing edges for spacing.','我负责引导镜头。量短边得到线宽，量相对边之间的空白得到间距。'],['I check every record against the geometry. A correct total can still hide two different mistakes.','我把每一条记录和几何图形单独比对。即使总数正确，也可能同时出现误报和漏报。']],
 chapters:[['Read the mask','看懂金属层'],['Follow the edges','沿边寻找线索'],['Emit a marker','生成违规标记'],['Audit the log','核对记录'],['Verify every entry','逐条独立复查']],
 jobs:[['Find the thin strip','找出窄线'],['Inspect the gap','检查间距'],['Remove a duplicate','删除重复标记']],
 practice:[['Measure a strip','测量金属条'],['Probe a gap','检查空隙'],['Keep one copy','保留一份记录'],['Repair a report','修复一份报告']],
 thumb(i){return `<g stroke="#193f36" stroke-width="1.4"><rect x="7" y="7" width="44" height="28" rx="4" fill="#347161"/><path d="M9 16h13v-5h14M15 29h15v-6h18" fill="none" stroke="#f7c965" stroke-width="3"/>${i<2?`<path d="M32 24l13 12" stroke-width="5"/><circle cx="${i===0?25:30}" cy="17" r="11" fill="#e7f9f1cd" stroke="#be8839" stroke-width="3"/><path d="M20 18h11m-5-5v10"/>`:i===2?'<rect x="25" y="17" width="11" height="13" fill="#c9553d" stroke="#ffb789"/>':'<rect x="23" y="4" width="26" height="33" rx="3" fill="#fffdec"/><path d="M28 12h15m-15 6h15m-15 6h8"/><path d="M36 29l4 4 10-12" stroke="#c24c38" fill="none" stroke-width="3"/>'}</g>`},
 scene(n,p){
  let f=ease(p/4.6),z={kind:'width',layer:'M1',marks:[],u:6,h:4}
  if(n===0)Object.assign(z,{u:10.5+5.2*Math.sin(p*1.5),h:7.1+3*Math.sin(p*1.2),all:p<4})
  if(n===1)Object.assign(z,{u:lerp(6,13,ease(p/3)),hide:true})
  if(n===2)Object.assign(z,{u:lerp(4,18.5,ease(p/3.9)),h:4.6,hide:true})
  if(n===3)Object.assign(z,{kind:p>=1?'gap':'width',u:lerp(18.5,10.5,f),marks:[thin],h:3.8,hide:true})
  if(n===4)Object.assign(z,{u:lerp(16.5,10.5,ease(p/3.2)),kind:'gap',marks:[thin],h:3.5,hide:true})
  if(n>=5)Object.assign(z,{kind:'log',marks:[thin,air],all:n>=6})
  if(n===5)z.marks=p<1?[]:p<3?[thin]:[thin,air]
  if(n===7&&p<4.45)z.marks=[thin,air,thin]
  if(n===8&&p<3.6)z.marks=[thin,falseB]
  if(by('pause').checked&&!attempted.has(gates.indexOf(n))){
   if(n===2)z.u=lerp(4,13,ease(p/3.2))
   if(n===4)z.u=16.5+.8*Math.sin(p*2)
   if(n===7)z.marks=[thin,air,thin]
  }
  return z
 },
 pose(n,p){return n===9?3:n===7||n===8&&p<3.6?2:[2,4].includes(n)&&p>1?1:0},
 draw:microscope,
 create(mode,i){
  let z={kind:['width','gap','log','log'][i],layer:'M1',u:i===0?5:15.8,h:3.6,marks:[[],[thin],[thin,air,thin],[thin,falseB]][i],hide:i<2}
  return z
 },
 speaker:z=>+(z.advanced||z.i>=2),
 prompt(z){
 return [T('Slide the lens onto metal thinner than 3 units. Release to measure.','把镜头拖到宽度不足三格的金属上，松开测量。'),T('Drag the crosshair into the gap that is less than 2 units wide.','把准星拖进不足两格的间隙中，松开检查。'),T('Two entries point to the same strip. Tap one of them in the log.','两条记录指向了同一根金属条。点击清单中多余的一条。'),T('Remove the false width flag, restore the missing gap and verify.','删除误报的线宽标记，补上漏报的间距标记，再复查。')][z.i]
 },
 allow:z=>!z.advanced&&z.i<2,
 move(z,[x,y]){z.u=bound((x-L)/dx,1,23);z.h=bound((B-y)/dy,1,15)},
 act(z,k){
 if(z.i===3){
  k=k.replace('cmd:','').replace('layer ','').replace('mark ','add').replace('verify','check')
  if(k.startsWith('drop '))k='rm'+(+k.slice(5)-1)
  if(k==='M1'||k==='M2'){z.layer=k;return}
  if(k.startsWith('rm')){z.marks.splice(+k.slice(2),1);return}
  if(k.startsWith('add')){
   let m=candidates(mask).find(t=>t.shapes.join('')===k.slice(3))
   if(!m||m.layer!==z.layer)return ['',false,T('Switch to the layer with the requested geometry.','请先切换到包含这个图形的金属层。'),1]
   if(z.marks.length>=5)return ['',false,T('Log full. Clear duplicate and false entries first.','清单已满，请先清除重复项与误报。'),1]
   z.marks.push(m);return
  }
  if(k==='check'){
   let r=audit(mask,z.marks)
   if(r.pass)return ['audit',true]
   return ['fail',false,this.hint(z)]
  }
  return
 }
 if(z.i===2){
  if(k.startsWith('rm')&&z.marks[+k.slice(2)]?.type==='width'){z.marks.splice(+k.slice(2),1);return ['dedup',true]}
  return ['keep',false]
 }
 if(k==='nextShape'){
  const points=z.i===0?[[5,4],[13,3.6],[18.5,5]]:[[16.5,3.6],[10.5,3.6]]
  z.pick=((z.pick??0)+1)%points.length;[z.u,z.h]=points[z.pick];return
 }
 const m=find(z)
 if(z.i===0&&m&&canon(m)===canon(thin)){z.marks=[thin];return ['narrow',true]}
 if(z.i===1&&m&&canon(m)===canon(air)){z.marks=[thin,air];return ['gap',true]}
 return [z.i===0?'metal':'space',false]
 },
 tools(z){
 if(z.won)return ctrl('next',z.i===3?T('Open challenge','进阶挑战'):T('Next drill','下一题'),'solid')
 if(z.i<2)return ctrl('reset',I('undo',15)+T('Reset','复位'))+ctrl('nextShape',T('Next position','下一处'))+ctrl('check',T('Measure','测量'),'solid')
 if(z.i===2&&pocket.matches)return ctrl('reset',I('undo',15)+T('Reset','复位'))
 return ctrl('reset',I('undo',15)+T('Reset','复位'))+(z.i===3?ctrl('addAB','+ A–B')+ctrl('addD','+ D')+ctrl('check',T('Verify','复查'),'solid'):z.marks.map((m,i)=>ctrl('rm'+i,'× '+shortId(m)+' · '+(i+1))).join(''))
 },
 hint(z){
 if(z.i<3)return [T('Compare the short side of D with 3.','量一量 D 的短边，与三比较。'),T('Look just to the right of A, halfway up B.','看 A 右侧和 B 半高处之间的空白。'),T('Compare the two rows for D.','对照两条关于 D 的记录。')][z.i]
 let r=audit(mask,z.marks)
 if(r.duplicates)return T('Keep one copy of each rule and shape combination. Look for two identical rows.','比对规则与图形编号，完全相同的两行只需保留一行。')
 if(r.falseAlarms)return T('A value equal to the limit passes. Remove any row where the actual value is at least the limit.','等于下限也合法。实测值大于或等于下限的记录要删掉。')
 if(r.missing.length){let [type,l,id]=r.missing[0].split('/');return T('Inspect '+l+' near '+id+'. Check the '+(type==='width'?'shorter side.':'empty space on the right.'),'检查 '+l+' 层的 '+id+' 附近，注意'+(type==='width'?'短边。':'右方的空隙。'))}
 return T('Ready to verify. Run the independent check.','清单准备好了，执行独立复查。')
 },
}
