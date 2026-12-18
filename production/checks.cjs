'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const site=path.resolve(__dirname, '..','site')
const data={},read=k=>data[k],save=(k,v)=>{data[k]=v}
const ctx={console,read,save,assert,I:()=>'',by:()=>({checked:true}),gates:[2,4,7],attempted:new Set(),T:(a,b)=>b,txt:a=>a[1],button:(a,b)=>a+' '+b,ctrl:(a,b)=>a+' '+b,pad:n=>('0'+n).slice(-2),ease:p=>Math.min(1,Math.max(0,p)),lerp:(a,b,p)=>a+(b-a)*p,bound:(n,a,b)=>Math.max(a,Math.min(b,n)),pocket:{matches:false}}
const js=['course','lab','plate','district'].map(name=>fs.readFileSync(path.join(site,name+'.js'),'utf8')).join('\n')
const {course,Lab,District:D,emit,audit,canon}=vm.runInNewContext(js+'\n;({course,Lab,District,emit,audit,canon})',ctx)
for(const [v,track] of Object.entries(course.tracks)){
 assert.equal(track.time.length,51)
 assert(track.time.every((t,i,a)=>i===0||t>a[i-1]))
 for(const b of course.book)assert(b.lines.every(l=>l.length===7&&l.every(Boolean)))
 for(const [key,m] of Object.entries(course.replies)){
  assert.equal(m.lines.length,7)
  assert(m.lines.every(Boolean))
  assert(fs.statSync(path.join(site,'audio',track.msg[key]+'.mp3')).size>1200)
 }
 console.log(v,track.cast.join(' · '),track.time.at(-1),Object.keys(track.msg).length)
}
for(let i=0;i<10;i++)for(let p=0;p<5;p+=.25){
 const s=Lab.draw(Lab.scene(i,p),i,p);assert(!/NaN|undefined/.test(s))
}
for(let i=0;i<4;i++){
 const z=Object.assign(Lab.create('practice',i),{mode:'practice',i})
 const steps=[['nextShape','nextShape','check'],['nextShape','check'],['rm2'],['rm1','addAB','check']][i]
 for(let a of steps.slice(0,-1))Lab.act(z,a)
 assert(Lab.act(z,steps.at(-1))[1])
}
function run(z,k){const o=D.act(z,k);if(o&&o[1])D.award(z);return o}
function play(i){
 const z=D.create(i)
 const expected=emit(z.shapes)
 assert.equal(expected.length,[1,4,6][i])
 assert(!run(z,'check')[1])
 for(let id of ['M1','M2','VIA'].slice(0,i+1)){
  run(z,id)
  assert(!/NaN|undefined/.test(D.draw(z)+D.tools(z)))
  for(let k of D.commandList(z).filter(c=>c.startsWith('mark '))){
   const old=z.marks.map(canon).join(';')
   run(z,'cmd:'+k);run(z,'undo');assert.equal(z.marks.map(canon).join(';'),old)
  }
 }
 for(let k=0;k<14&&!audit(z.shapes,z.marks).pass;k++){
  const cue=D.ask(z,true);assert(course.replies[cue])
  if(z.row!=null)run(z,'rm'+z.row)
  else {
   const m=expected.find(m=>m.shapes.join('')===z.probe&&m.layer===z.layer)
   assert(m)
   if(i===2){z.value=m.value;z.limit=m.limit}
   run(z,'record')
  }
 }
 assert(run(z,'check')[1])
 return z
}
D.beginRound();assert.equal(D.next(),0)
const early=D.create(0);run(early,'pick:J');run(early,'record');D.create(1)
assert.equal(D.create(0).marks.length,1);run(early,'undo')
for(let i=0;i<3;i++){
 let z=play(i);assert.equal(D.next(i),i===2?-1:i+1)
 assert(D.tools(z).includes(i===2?'victory':'level'+(i+1)))
 const good=z.marks
 for(const m of good){
  assert(!audit(z.shapes,good.concat(m)).pass)
  for(const key of ['limit','value','layer'])assert(!audit(z.shapes,good.map(r=>r===m?{...r,[key]:123}:r)).pass)
 }
}
D.beginRound();const lobby=D.side(D.create(-1));assert.equal(lobby.split('曾通过').length,4);assert(lobby.includes('0 / 3'))
for(let i=0;i<3;i++){assert.equal(D.next(),i);assert(!D.create(i).won);play(i)}
D.beginRound();play(2);assert.equal(D.next(2),0);play(0);assert.equal(D.next(0),1);play(1);assert.equal(D.next(1),-1)
console.log('OK · 200 frames, 4 drills, 3 audits, hint-driven repair, undo, 2 full rounds, manual jumps')
