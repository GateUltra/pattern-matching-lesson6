from pathlib import Path
import os,asyncio,hashlib,io,sys,html,json
root=Path(__file__).resolve().parent
cache=root/'cache'
cache.mkdir(exist_ok=True)
def get(name):return [s for s in (root/(name+'.txt')).read_text(encoding='utf-8-sig').splitlines() if s.strip()]
def parse(k):
 out=[]
 for row in get(k):
  if row.startswith('#'):
   num,*t=row[1:].split('|');out.append(dict(s=int(num),title=t,lines=[]))
  else:out[-1]['lines'].append(row.split('|'))
 assert [len(s['lines']) for s in out]==[5]*10
 return out
def voices(k):
 return dict(cast=['en-US-Andrew','en-GB-Thomas'] if k=='lc' else ['en-GB-Ryan','en-US-Aria'],
  zh=['zh-CN-Yunxi','zh-CN-Yunjian' if k=='lc' else 'zh-CN-Xiaoxiao'],
  us=['en-US-Andrew','en-US-Brian' if k=='lc' else 'en-US-Aria'],
  gb=['en-GB-Ryan','en-GB-Thomas' if k=='lc' else 'en-GB-Sonia'],
  ind=['en-IN-Prabhat','en-IN-Prabhat' if k=='lc' else 'en-IN-Neerja'])
def recipe(v,s,lines,k):
 voice=voices(k)[v][s]
 t=('' if v=='zh' else ' ').join(r[v=='zh'] for r in lines)
 if v=='zh':
  t=t.replace('第一金属层','第一层金属').replace('第二金属层','第二层金属')
 rate={'Andrew':-9,'Ryan':-3,'Thomas':-4,'Yunxi':-2,'Yunjian':-2,'Xiaoxiao':-4,'Neerja':5,'Prabhat':6}.get(voice.split('-')[-1],-4)
 if len(lines)>1 and v!='zh':
  t=t.replace('far edge of C.', 'far edge of the last building.')
  if v=='ind':t=t.replace('edge of A.', 'edge of A on the left.').replace('right of B.', 'right of B on the mask.').replace('between A and B.', 'between A and B on metal one.')
  if v!='ind':rate-=14 if k=='lc' else 9
 spec=dict(text=t,voice=voice+'Neural',rate=f'{rate:+}%',pitch=('-3Hz' if s and k=='lc' else '+1Hz'),boundary='SentenceBoundary')
 return hashlib.sha256(json.dumps(spec,sort_keys=True).encode()).hexdigest()[:18],spec
def items(k,v):
 for i,section in enumerate(parse(k)):yield str(i),recipe(v,section['s'],section['lines'],k)
 for row in get('replies'):
  a,s,i,*lines=row.split('|')
  if a==k:yield i,recipe(v,int(s),[lines],k)
def stored(sig):
 if (cache/(sig+'.json')).is_file() and (cache/(sig+'.mp3')).is_file():return json.loads((cache/(sig+'.json')).read_text(encoding='utf8'))
async def record(pool,sig,spec,who):
 if stored(sig):return
 import edge_tts
 async with pool:
  for i in range(5):
   try:
    data=bytearray();marks=[]
    async for ev in edge_tts.Communicate(**spec,proxy=os.getenv('COURSE_TTS_PROXY'),connect_timeout=10,receive_timeout=30).stream():
     if ev['type']=='audio':data.extend(ev['data'])
     if ev['type']=='SentenceBoundary':marks.append([ev['offset']/1e7,(ev['offset']+ev['duration'])/1e7,html.unescape(ev['text'])])
    assert marks and len(data)>4000
    (cache/(sig+'.mp3')).write_bytes(data)
    (cache/(sig+'.json')).write_text(json.dumps(dict(recipe=spec,marks=marks,sha=hashlib.sha256(data).hexdigest()),ensure_ascii=False),encoding='utf8')
    print(who,len(marks),round(marks[-1][1],2),flush=True)
    return
   except Exception as ex:
    print(who,'retry',str(ex)[:100],flush=True);await asyncio.sleep(2+i)
async def run():
 pool=asyncio.Semaphore(4);todo={}
 for v in voices('pm'):
  for k in ['pm']:
   for tag,(sig,spec) in items(k,v):todo.setdefault(sig,(spec,k+' '+v+' '+tag))
 await asyncio.gather(*(record(pool,sig,*args) for sig,args in todo.items()))
if __name__=='__main__':
 if '--online' in sys.argv:asyncio.run(run())
 for k in ['pm']:
  for v in voices(k):
   n=0;d=0
   for tag,(sig,spec) in items(k,v):
    m=stored(sig)
    if not m:n+=1;continue
    if tag.isdigit():
     d+=m['marks'][-1][1]
     if len(m['marks'])!=5:print('timing',k,v,tag,[x[-1][:10] for x in m['marks']])
   print(k,v,'sec',round(d,1),'missing',n)
