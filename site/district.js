'use strict'
// A report is a multiset of measured records. The independent scan in lab.js
// reconstructs the expected set from source geometry, never from this ledger.
const District=(()=>{
 const levels=[['The short edge','短边初检'],['Overlapping scans','双层复核'],['The forged log','伪造的清单']]
 const badges=[['Starter','入门'],['Intermediate','进阶'],['Expert','专家']]
 const goals=[
 ['Find the only strip narrower than 3. Select it, record its width, then run the audit.','找出唯一短边不足 3 格的金属条。选中它，写入记录，再独立复查。'],
 ['Check both layers. Tap a strip or a dotted gap to measure it. Remove bad rows and add missing markers.','逐层检查。点金属条量短边，点虚线间隙量间距。删除错项，补上漏项。'],
 ['Rebuild the report using grid coordinates. Supply both measured value and rule limit. A point contact has no facing interval.','用网格坐标复原报告，亲自填入实测和下限。只在端点齐平的两条边没有相对区间。']
 ]
 const plates=[
 [['J','M1',2,4,7,9],['K','M1',10,4,12,11],['L','M1',15,5,22,8]],
 case2,
 [['A','M1',2,2,7,6],['B','M1',8,3,12,6],['D','M1',14,2,16,10],['H','M1',17,10,21,13],
  ['C','M2',3,7,9,11],['E','M2',10,5,11,11],['F','M2',13,3,17,7],['G','M2',18,5,22,9],
  ['V','VIA',4,8,6,10],['U','VIA',14,4,15,6]]
 ]
 const held=new Map(),passedEver=new Set()
 const key='marker-badges-v2'
 function init(){
  try{const list=JSON.parse(read(key)||'[]')
   if(Array.isArray(list))for(const i of list)if(Number.isInteger(i)&&levels[i])passedEver.add(i)
  }catch{}
 }
 function beginRound(){held.clear();init()}
 const passed=i=>!!held.get(i)?.won
 function award(z){z.won=true;held.set(z.i,z);init();passedEver.add(z.i);save(key,JSON.stringify([...passedEver]))}
 function next(after=-1){
  for(let step=1;step<=levels.length;step++){const i=(after+step)%levels.length;if(!passed(i))return i}
  return -1
 }
 const layers=z=>['M1','M2','VIA'].slice(0,z.i+1)
 const code=m=>m.shapes.join('')
 // Only draw gaps between directly facing neighbours. With these plates, any
 // farther pair has intervening metal or is already above the spacing limit.
 function probes(z){
  const all=candidates(z.shapes)
  return all.filter(m=>m.layer===z.layer&&(m.type==='width'||(z.i>0&&m.value<=4&&!z.shapes.some(a=>a[1]===m.layer&&a[2]>=m.bounds[0]&&a[4]<=m.bounds[2]&&a[3]<m.bounds[3]&&a[5]>m.bounds[1]))))
 }
 function create(i,reset=false){
  if(i<0)return {advanced:true,i,lobby:true}
  if(!reset&&held.has(i))return held.get(i)
  const shapes=plates[i],pick=s=>candidates(shapes).find(m=>code(m)===s)
  let marks=[]
  if(i===1)marks=['D','D','B','CE'].map(pick)
  if(i===2)marks=[{...pick('D'),value:1},pick('AB'),pick('CE'),{...pick('V'),limit:3},
   {type:'space',layer:'M1',shapes:['D','H'],value:1,limit:2,bounds:[16,10,17,10]},pick('CE')]
  const z={advanced:true,i,shapes,marks,layer:'M1',history:[],won:false,probe:null,value:1,limit:2}
  held.set(i,z)
  return z
 }
 function base(z){
  if(z.won||z.victory)return 'win'
  if(z.briefing)return 'expert'
  if(z.lobby)return 'intro'
  return z.cue||['probe','compare','values'][z.i]
 }
 function title(z){return z.lobby?txt(Lab.hard):txt(levels[z.i])}
 function instruction(z){
  if(z.won)return T('Verified. Each violation is reported exactly once.','复查通过。每处违规都有且只有一条准确记录。')
  if(z.lobby||z.briefing)return ''
  return txt(goals[z.i])
 }
 function lobby(won){
  return `<canvas id="districtScene" aria-hidden="true"></canvas>${Impact.switchMotion()}
   <div class="entryCopy"><small>${won?T('VERIFIED　03 / 03','复核通过　03 / 03'):T('INSPECTION LAB　/　03 CASES','检测实验室　/　三关挑战')}</small>
   <h3>${won?T('All cases closed','三案结清'):T('Inside the mask','深入金属层')}</h3>
   <p>${won?T('Three clean reports. You separated true defects from duplicates, false alarms and altered measurements.','三份报告均已通过。你排除了误报和重复项，补齐了漏报，还纠正了被篡改的测量值。'):T('A thin strip. Two scans that disagree. Then a notebook where even the numbers lie.','先找出一条过窄的金属线，再核对两层扫描结果。最后，连清单上的数字都可能是假的。')}</p>
   ${button(won?'return':'level0',(won?T('Back to lesson','回到课堂'):T('Open case 01','进入第 01 关'))+I('arr',18),'solid')}</div>`
 }
 function side(z){
  const tabs=levels.map((r,i)=>{
   const done=passed(i),current=z.i===i,status=done?T('Passed this round','本轮通过'):passedEver.has(i)?T('Passed before','曾通过'):''
   return button('level'+i,`<b>${pad(i+1)}</b><span>${txt(r)}</span><small>${txt(badges[i])}${status?'<i>'+I('check',13)+status+'</i>':''}</small>`,'level'+(current?' now':'')+(done?' cleared':''),current?'aria-current="step"':'')
  }).join('')
  const progress=levels.map((_,i)=>'<i class="'+(passed(i)?'cleared':'')+'"></i>').join('')
  const nav=`<div class="coursepath"><div class="progressLine" aria-live="polite"><strong>${T('This round','本轮进度')}</strong><b>${levels.filter((_,i)=>passed(i)).length} / 3</b></div><div class="districtProgress">${progress}</div>${tabs}</div>`
  if(z.briefing)return nav+Impact.rules()
  if(z.lobby)return nav+`<section class="goal"><h3>${z.victory?T('Audit report','通关报告'):T('Inspection protocol','复核准则')}</h3>${z.victory?plates.map((s,i)=>'<div class="checkline">'+txt(levels[i])+'<b>✓ '+held.get(i).marks.length+' / '+emit(s).length+'</b></div>').join('')+'<p>'+T('All records agree with the independent scan. The defects remain on the chip.','所有记录都与独立扫描一致。版图上的缺陷仍然存在。')+'</p>':'<p>'+T('Each violation needs exactly one marker. Leave the chip untouched. Every visit starts with case 01. You can choose a case above.','保留原版图，每处违规只记一次。每次进入从第 01 关开始，也可以从上方自由选关。')+'</p>'}</section>`
  if(z.won)return nav+'<section class="goal"><h3>'+T('Verified records','已通过复查的记录')+'</h3>'+z.marks.map(m=>'<div class="checkline">'+labelRule(m)+'<b>'+numberLabel(m)+'</b></div>').join('')+'</section>'
  return nav+`<section class="goal"><h3>${T('Independent audit','独立复查')}</h3><div id="checks" aria-live="polite"></div>
  <div class="actionline">${button('hint',I('hint',16)+T('Hint','导师提示'),'outline')}${button('reset',I('undo',15)+T('Reset','重置'))}</div>
  <details class="console"><summary>${T('Lab console','实验命令台')} · Tab ↹</summary>
  <input id="cmd" autocomplete="off" spellcheck="false" aria-label="Command" placeholder="${z.i===2?'mark AB 1 2':'mark '+z.shapes[0][0]}"><div class="cmd"></div><div id="response"></div></details></section>`
 }
 function metrics(z){
  const a=z.result
  return [[T('False or incorrect','误报或数值错误'),a?a.falseAlarms:'—'],[T('Missing','漏报'),a?a.missing.length:'—'],[T('Duplicates','重复'),a?a.duplicates:'—']]
 }
 function checks(z){
  if(z.lobby||z.briefing)return
  const a=metrics(z)
  if(by('checks'))by('checks').innerHTML=a.map(([label,val])=>`<div class="checkline">${label}<b class="${val>0?'errorCount':''}">${val}</b></div>`).join('')
  by('liveChecks').innerHTML=a.map(([k,v])=>`<span class="${v===0?'good':''}">${k} <b>${v}</b></span>`).join('')
 }
 const numberLabel=(m)=>m.layer+' · '+shortId(m)+'　'+m.value+' / '+m.limit
 function tools(z){
  if(z.lobby||z.briefing)return ''
  if(z.won){
   const target=next(z.i)
   return (target<0?button('victory',I('check',16)+T('See final report','查看通关报告'),'solid'):button('level'+target,T('Open case ','进入第 ')+pad(target+1)+T('',' 关')+I('arr',16),'solid'))+button('reset',I('undo',15)+T('Retry','再试一次'))
  }
  const row=z.marks.map((m,i)=>ctrl('rm'+i,'<i>'+pad(i+1)+'</i> '+numberLabel(m)+' ×',z.row===i?'locate':'')).join('')
  const pick=probes(z).map(m=>ctrl('pick:'+code(m),shortId(m),code(m)===z.probe?'selected':'')).join('')
  const step=(k,name)=>{
   const change=dir=>{
    const down=dir==='-',title=(down?T('Decrease ','减少'):T('Increase ','增加'))+name
    return `<button data-lab="${k+dir}" aria-label="${title}" title="${title}" ${z[k]===(down?1:9)?'disabled':''}>${down?'−':'＋'}</button>`
   }
   return `<div class="stepper" role="group" aria-label="${name}">${name} ${change('-')}<b aria-live="polite">${z[k]}</b>${change('+')}</div>`
  }
  const gauge=z.probe&&z.i===2?step('value',T('Measured','实测'))+step('limit',T('Limit','下限')):''
  return `<div class="probeTools"><div class="layerSelect">${layers(z).map(l=>ctrl(l,l,z.layer===l?'selected':'')).join('')}</div><div class="sampleSelect">${pick}</div>${gauge}${z.probe?ctrl('record',I('pencil',14)+T('Record ','记录 ')+z.probe,'solid'):''}</div>
   <div class="ledger"><strong>${T('Report','清单')} · ${z.marks.length}</strong>${row||T('No markers yet','尚无标记')}</div>
   <div class="verifyRow"><span>${T('Actual / limit · tap to delete','实测 / 下限 · 点击记录删除')}</span>${z.history.length?ctrl('undo',I('undo',15)+T('Undo','撤销')):''}${ctrl('check',I('check',16)+T('Run audit','独立复查'),'solid')}</div>`
 }
 function display(z){
  const el=by('compass')
  el.hidden=!z?.advanced||z.lobby||z.briefing||z.won
  if(el.hidden){el.innerHTML='';return}
  const msg=z.note?txt(z.note):T('Tap a listed entry to remove it. Keep the original geometry.','点击清单中的记录即可删除，图形本身保持不变。')
  const sel=probes(z).find(m=>code(m)===z.probe),rule=rules[z.layer]
  let live=z.layer+'　'+T('Width','线宽')+' ≥ '+rule[0]+(z.i&&rule[1]?'　'+T('Gap','间距')+' ≥ '+rule[1]:'')
  if(sel)live+='<br>'+shortId(sel)+'　X '+sel.bounds[0]+' → '+sel.bounds[2]+'　Y '+sel.bounds[1]+' → '+sel.bounds[3]+(z.i===2?'':'　'+sel.value+(sel.value<sel.limit?' < ':' ≥ ')+sel.limit)
  el.innerHTML=`<div class="reading" role="status"><b class="portable">${live}</b>${msg}</div>${button('detail',I('hint',15)+T('Guide me','详细指引'),'coachMore')}`
 }
 function commandList(z){
  const commands=layers(z).map(l=>'layer '+l).concat(z.marks.map((_,i)=>'drop '+(i+1)),['verify','undo'])
  return probes(z).map(m=>'mark '+code(m)+(z.i===2?' '+z.value+' '+z.limit:'')).concat(commands)
 }
 function valid(z,c){
  if(commandList(z).includes(c))return true
  const r=/^mark ([A-Z]{1,2}) ([1-9]) ([1-9])$/.exec(c)
  return z.i===2&&r&&probes(z).some(m=>code(m)===r[1])
 }
 function storeBefore(z){
  z.history.push(z.marks.slice());if(z.history.length>40)z.history.shift()
  z.result=null
 }
 function act(z,a){
  if(z.won||z.lobby||z.briefing)return
  const row=z.row
  if(/^(limit|value)[+-]$/.test(a)){const k=a.slice(0,-1);z[k]=bound(z[k]+(a.endsWith('+')?1:-1),1,9);return}
  z.note=z.row=z.cue=null
  if(a.startsWith('cmd:')){
   let c=a.slice(4)
   if(!valid(z,c))return
   const [op,id,v,k]=c.split(' ')
   if(op==='mark'){z.probe=id;if(v){z.value=+v;z.limit=+k}a='record'}
   else a=op==='drop'?'rm'+(+id-1):op==='layer'?id:op==='verify'?'check':op
  }
  if(layers(z).includes(a)){z.layer=a;z.probe=null;return}
  if(a.startsWith('pick:')){
   const id=a.slice(5)
   if(probes(z).some(m=>code(m)===id))z.probe=id
   z.note=z.i===2?['Use the numbered grid. Set the measured value and rule limit below.','对照网格刻度，在下方填写实测值和规则下限。']:['Read the gauge. Record a marker only below the limit.','查看量尺，只有低于下限才需要记录。']
   return
  }
  if(a==='undo'){
   if(z.history.length){z.marks=z.history.pop();z.result=null}
   return
  }
  if(a.startsWith('rm')){
   const i=+a.slice(2)
   if(z.marks[i]){
    storeBefore(z);z.marks.splice(i,1)
    if(row===i){
     const m=probes(z).find(p=>code(p)===z.probe)
     if(m&&m.value<m.limit&&!z.marks.some(p=>canon(p)===canon(m))){
      z.note=['Re-enter '+shortId(m)+' with measured '+m.value+' and limit '+m.limit+'.','重新记录 '+shortId(m)+'，实测 '+m.value+'、下限 '+m.limit+'。']
      z.cue='values'
     }
     else z.probe=null
    }
   }
   return
  }
  if(a==='record'){
   const m=probes(z).find(m=>code(m)===z.probe)
   if(!m)return
   if(z.marks.length>=10){z.note=['Report full. Delete incorrect entries first.','记录已满，请先删除错项。'];return ['fail',false]}
   storeBefore(z)
   z.marks.push(z.i===2?{...m,value:z.value,limit:z.limit}:m)
   z.note=['Recorded '+shortId(m)+'. Verify the report when ready.','已记录 '+shortId(m)+'，完成后请独立复查。']
   z.probe=null
   return
  }
  if(a==='check'){
   z.result=audit(z.shapes,z.marks)
   if(z.result.pass)return ['win',true]
   const r=z.result,summary=r.falseAlarms+' / '+r.missing.length+' / '+r.duplicates
   z.note=['Incorrect / missing / repeated　'+summary+'. Ask for a clue to locate the next discrepancy.','错项 / 漏报 / 重复　'+summary+'。点详细指引，定位下一处差异。']
   return ['fail',false]
  }
 }
 function ask(z,deep){
  const expected=emit(z.shapes),available=candidates(z.shapes),same=(a,b)=>code(a)===code(b)&&a.layer===b.layer
  const focus=(cue,general,detail,m,row)=>{
   z.note=deep?detail:general;z.row=deep?row:null;z.cue=cue
   if(deep&&m){z.layer=m.layer;z.probe=probes(z).some(p=>same(p,m))?code(m):null}
   return cue
  }
  const idx=z.marks.findIndex((m,i)=>z.marks.findIndex(t=>canon(t)===canon(m))!==i)
  if(idx>=0){
   const m=z.marks[idx],j=z.marks.findIndex(t=>canon(t)===canon(m))
   return focus('unique',['Overlapping windows can record one defect twice. Compare all five fields.','两个扫描窗口可能记录同一处违规。核对每条记录的五个字段。'],['Rows '+(j+1)+' and '+(idx+1)+' both report '+numberLabel(m)+'. Delete the highlighted copy.','第 '+(j+1)+' 和 '+(idx+1)+' 条都是 '+numberLabel(m)+'。删掉高亮的副本。'],m,idx)
  }
  for(const [i,m] of z.marks.entries()){
   if(expected.some(t=>canon(t)===canon(m)))continue
   const real=available.find(t=>same(t,m)),id=m.layer+' '+shortId(m),n=i+1
   if(!real)return focus('overlap',['A horizontal spacing test needs facing edges. Compare the two vertical intervals.','水平间距检查需要相对的边，先比较两段纵向区间。'],['Row '+n+' · D ends at y = 10, where H begins. Their common height is zero. Delete this spacing flag.','第 '+n+' 条，D 的上沿和 H 的下沿都在 y = 10。重叠高度为零，删除 D–H 间距误报。'],m,i)
   const bad=real.value<real.limit,calc=measure(real),why=id+' · '+calc+' '+(bad?'<':'≥')+' '+real.limit
   return focus(real.layer==='VIA'?'via':bad?'wrong':real.value===3?'equal':'values',
    bad?['An ID can be right with a wrong value. Measure '+id+' again.','编号正确也可能数值错误，重新测量 '+id+'。']:['Check '+id+' against its own layer rule. Equality passes.','用所在层的规则检查 '+id+'。等于下限就合格。'],
    ['Row '+n+' · '+why+'. '+(bad?'Delete this row and record the correct measurement.':'Legal. Delete this false alarm.'),'第 '+n+' 条，'+why+'。'+(bad?'删除错误记录，再按实测和下限重新写入。':'该项合格，删除误报。')],real,i)
  }
  const m=expected.find(t=>!z.marks.some(a=>canon(t)===canon(a)))
  if(m){
   const w=m.type==='width',id=m.layer+' '+shortId(m),why=id+' · '+measure(m)+' < '+m.limit
   return focus(m.layer==='VIA'?'via':z.i===0?'probe':w?'values':'layers',
    [m.layer+' · '+(w?'Measure the shorter dimension of each shape.':'Test the open interval between facing vertical edges.'),m.layer+' 层，'+(w?'比较各图形的短边和下限。':'检查纵向范围重叠的相邻图形之间的空白。')],
    [why+'. '+(z.i===2?'Set measured to '+m.value+' and limit to '+m.limit+', then record.':'Record this selection.'),why+'。'+(z.i===2?'填入实测 '+m.value+'、下限 '+m.limit+'，再写入清单。':'把选中项记入清单。')],m)
  }
  return focus('unique',['Run the independent audit.','清单已齐，执行独立复查。'],['Every marker agrees. Select Run audit.','记录与版图一致，点击独立复查。'])
 }
 function measure(m){
  const [x,y,X,Y]=m.bounds,[from,to]=m.type==='width'&&Y-y<X-x?[y,Y]:[x,X]
  return to+' − '+from+' = '+m.value
 }
 function draw(z){return z.lobby||z.briefing?'':Plate.draw(z,probes(z))}
 return {init,create,beginRound,award,next,base,title,instruction,lobby,side,tools,metrics,checks,display,commandList,valid,act,ask,draw}
})()
