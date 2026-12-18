'use strict'
const Impact=(()=>{
 let frozen=false,last=0,elapsedMs=0,scene,modeClip,finish,seen

 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Count only visible playback time, even if the lesson ends in a background tab.
 document.addEventListener('visibilitychange',()=>{last=0})
 const pi=Math.PI,turn=2*pi
 const switchMotion=()=>'<div class="shotControls">'+button('intro','','introBtn')+button('motion','','motionBtn')+'</div>'
function outro(){
  return `<canvas id="closingScene" aria-hidden="true"></canvas>${switchMotion()}<div class="outText">
   <div class="signalTag">${I('check',16)} ${T('Lesson complete','本课完成')}<i></i> ${done.size}/3 ${T('activities','课堂操作')}</div>
   <h2>${T('<em>2</em> defects found','发现 <em>2</em> 处违规')}</h2>
   <div class="mathStrip"><b>D</b> 1 &lt; 3　<b>A–B</b> 1 &lt; 2</div>
   <div class="nextLabel">${T('NEXT　/　INSPECTION LAB','下一站　/　标记复核工坊')}</div>
   <p>${T('The total looks right. Would you sign the report without checking every line?','如果总数正确，但清单里的数字被改过，你能查出哪一条有问题吗？')}</p>
   ${button('challenge',I('layers',21)+T('Try a harder case','试试更难的')+I('arr',19),'takeLead')}
   <div class="afterLinks">${button('replay',I('undo',17)+T('Replay','重看'))+button('practice',I('pencil',17)+T('Practice','练习'))}</div>
  </div>`
 }
 function briefing(){
  return `<canvas id="summit" aria-hidden="true"></canvas>${switchMotion()}<div class="missionCopy">
   <div class="signalTag"><span class="rank">❯❯❯</span> ${T('FINAL CASE','最终关')}　03 / 03</div>
   <h3>${T('A forged report','伪造的清单')}</h3>
   <div class="odds"><span><b>3</b> ${T('layers','层版图')}</span><i></i><span><b>6</b> ${T('entries','条记录')}</span></div>
   <p>${T('Some measurements were altered. Read the grid and rebuild the evidence, down to the last unit.','记录中混入了假数据。拿起量尺，核实每个图形的读数和下限，找回被掩盖的违规。')}</p>
   ${button('launch',T('Begin inspection','接管检测台')+I('arr',18),'takeLead')}
  </div>`
 }
 function rules(){
  const labels=[[T('Metal width','金属线宽'),3],[T('Horizontal gap','同层水平间距'),2],[T('Via width','通孔宽度'),2]]
  return `<section class="goal missionRules"><h3>${T('Rule card','规则卡')}</h3>${labels.map(([k,v],i)=>'<div class="briefRule"><i>'+pad(i+1)+'</i>'+k+'<b>≥ '+v+'</b></div>').join('')}<p>${T('The gap rule applies only to facing edges on the same metal layer. Vias have a separate width check.','仅对同一金属层、纵向有重叠区间的两条相对边检查水平间距。通孔只检查宽度。')}</p></section>`
 }

 function syncSwitch(running){
  const bar=scene.parentElement.querySelector('.shotControls')
  const b=bar.querySelector('.motionBtn'),intro=bar.querySelector('.introBtn')
  b.hidden=reduced.matches&&!running
  b.innerHTML=I(frozen?'play':'pause',14)
  b.title=frozen?T('Resume motion','继续动画'):T('Pause motion','暂停动画')
  b.setAttribute('aria-label',b.title)
  const label=running?T('Skip intro','跳过入场'):T('Replay intro','重播入场')
  intro.innerHTML=I(running?'arr':'undo',15)+'<span>'+label+'</span>'
  intro.title=intro.textContent
  intro.setAttribute('aria-label',intro.title)
 }
 function toggleMotion(){
  frozen=!frozen
  last=0;seen='';update(performance.now())
 }
 function toggleIntro(){
  start(scene.dataset.stage==='intro')
 }
 function start(instant=false){
  scene=by('summit')||by('closingScene')||by('districtScene')
  modeClip=scene.id==='summit'?'expert':scene.id==='districtScene'?'lab':'end'
  finish=({end:3.74,expert:4.32,lab:3.1})[modeClip]
  frozen=false
  elapsedMs=instant?finish*1000:0
  last=0;seen=''
  update(performance.now())
 }
 function reveal(age){
  const panel=scene.parentElement.querySelector('.missionCopy,.outText,.entryCopy')
  const a=modeClip==='end'?2.35:modeClip==='expert'?3.08:1.98
  const kids=Array.from(panel.children)
  for(const [i,child] of kids.entries()){
   const p=bound((age-a-.14*i)/.52),f=1-(1-p)**3
   child.style.opacity=String(ease(p))
   child.style.transform='translate('+((1-f)*(scene.clientWidth<560?0:-32))+'px,'+(1-f)*13+'px)'
   child.style.visibility=p<.02?'hidden':'visible'
  }
  const counter=panel.querySelector('h2 em')
  if(counter){
   const n=String(Math.round(2*ease((age-a-.12)/.59)))
   if(counter.textContent!==n)counter.textContent=n
  }
 }
 function update(now){
  if(document.hidden||!scene?.isConnected||!scene.offsetWidth||(last&&now-last<22))return
  // All entrances play once. Reduced motion only stops the continuous backdrop.
  const next=elapsedMs+(last&&!frozen?now-last:0)
  const age=(reduced.matches?Math.min(next,finish*1000):next)/1000
  const running=age<finish
  const stamp=[scene.clientWidth,scene.clientHeight,frozen,reduced.matches,running].join('-')
  if(seen===stamp&&(frozen||(!running&&(reduced.matches||now-last<32))))return
  if(running||seen!==stamp)reveal(age)
  if(seen!==stamp){
   seen=scene.dataset.view=stamp
   scene.dataset.stage=running?'intro':'idle'
   syncSwitch(running)
  }
  elapsedMs=age*1000
  last=now
  Scope.entrance(scene,age,modeClip)
 }
 return {outro,briefing,rules,switchMotion,toggleMotion,toggleIntro,start,update}
})()
