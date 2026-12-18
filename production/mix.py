"""Build only PM06. Reuse cached original TTS segments so repeated builds are idempotent."""
import sys
from pathlib import Path
here=Path(__file__).resolve().parent
if here.name=='pm2':sys.path.insert(0,str(here.parent))
from tempo import PACE, SAMPLE_RATE, master, mix_prompts
import numpy as np,subprocess
from voice import *
def target(k):
 return (root.parent/'Pattern_Matching_L06' if here.name=='pm2' else here.parent)/'site'
def write(p,data):p.write_text(data,encoding='utf8')
def dump(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
def decoded(p):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ar','24000','-ac','1','-']),dtype='<i2').astype(float)/32768
def build(k,fast):
 site=target(k);media=site/'audio';media.mkdir(exist_ok=True)
 book=parse(k)
 if (root/(k+'-cc.txt')).is_file():
  rows=[r.split('|') for r in get(k+'-cc')]
  assert len(rows)==50 and all(len(x)==5 for x in rows)
  for i,r in enumerate(rows):book[i//5]['lines'][i%5]+=r
 replies={t[2]:dict(s=int(t[1]),lines=t[3:]) for t in (r.split('|') for r in get('replies')) if t[0]==k}
 proof=site.parent/'production'/'timings.json'
 if fast:tracks=json.loads(proof.read_text(encoding='utf8'))
 else:
  tracks={};prompts={}
  for v,cast in voices(k).items():
   parts=[];clock=[];dur=0;msg={};segments=[]
   for tag,(sig,spec) in items(k,v):
    m=stored(sig)
    if not m:raise RuntimeError((k,v,tag))
    p=cache/(sig+'.mp3')
    assert hashlib.sha256(p.read_bytes()).hexdigest()==m['sha']
    if not tag.isdigit():
     msg[tag]=sig
     prompts[media/p.name]=(p,0)
     continue
    a=decoded(p)
    assert np.max(abs(a))>.04
    a*=min(.935/max(abs(a)),.079/np.sqrt(np.mean(a*a)))
    marks=m['marks']
    assert len(marks)==5,(tag,k,v,len(marks))
    clock.extend([round(dur/24000+(t[0] if i else 0),3) for i,t in enumerate(marks)])
    segments.append({'id':tag,'voice':spec['voice'],'rate':spec['rate'],'sha':m['sha']})
    parts.append(a)
    parts.append(np.zeros(int((1.55 if int(tag) in (2,4,6 if k=='lc' else 7) else .9)*24000)))
    dur+=len(a)+len(parts[-1])
   x=np.concatenate(parts)
   # The prior mix stretched tracks under 301 s to 305 s. Fold this into one render.
   base_ratio=len(x)/(305*SAMPLE_RATE) if len(x)<301*SAMPLE_RATE else 1
   ratio=base_ratio*PACE
   samples=round(len(x)/ratio)
   master(x,ratio,samples,media/(v+'.mp3'))
   clock=[round(t/ratio,3) for t in clock]
   dur=len(decoded(media/(v+'.mp3')))/SAMPLE_RATE
   assert abs(dur-samples/SAMPLE_RATE)<.005,(k,v,dur)
   print(k,v,dur,flush=True)
   tracks[v]=dict(cast=cast,time=clock+[round(dur,3)],msg=msg,segments=segments,masterTempo=PACE,sourceTempo=ratio)
  mix_prompts(prompts)
  proof.parent.mkdir(exist_ok=True)
  write(proof,json.dumps(tracks,indent=1,ensure_ascii=False))
 from cues import attach
 attach(book,tracks,replies,media,fast)
 for v,tr in tracks.items():
  tr.pop('segments',None);tr.pop('sourceTempo',None);tr.pop('masterTempo',None)
 write(site/'course.js','const course='+dump(dict(id=k,stopLead=.94/PACE,book=book,replies=replies,tracks=tracks))+';\n')
if __name__=='__main__':build('pm','--fast' in sys.argv)

