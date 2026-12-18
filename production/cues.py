"""Reuse sentence boundaries from this lesson's five local recordings."""
from tempo import ffmpeg, PACE
from concurrent.futures import ThreadPoolExecutor
from voice import items, stored, cache
extra={
 'qwidth':12,'qgap':22,'qdup':38,'qrepair':42,
 'probe':6,'equal':9,'shorter':7,'edge':19,'facing':16,'overlap':18,
 'via':32,'layers':33,'compare':37,'unique':39,'values':43,'wrong':44,
 'intro':48,'expert':49,'full':29
}
# Same language order as pm-cc.txt
more={
'narrow':"Genau. D ist nur eine Einheit breit, nötig sind drei.|Exacto. D solo mide una unidad de ancho y se necesitan tres.|Exact. D ne mesure qu’une unité de large, il en faut trois.|正解。D の幅は 1 マスで、必要な幅は 3 マスです。|맞아요. D의 폭은 한 칸이고 세 칸이 필요해요.",
'metal':"Miss die kurze Seite. Drei ist erlaubt. Suche etwas Schmaleres.|Mide el lado corto. Tres aún vale. Busca algo más estrecho.|Mesure le petit côté. Trois est permis. Cherche plus étroit.|短辺を測ってください。3 マスは合格です。もっと細い部分を探しましょう。|짧은 변을 재세요. 세 칸은 허용되니 더 좁은 곳을 찾아보세요.",
'gap':"Gut gesehen. Zwischen A und B liegt nur eine Einheit statt der nötigen zwei.|Bien visto. Solo hay una unidad entre A y B y se necesitan dos.|Bien vu. Il n’y a qu’une unité entre A et B, il en faut deux.|正解。A と B の間隔は 1 マスで、必要なのは 2 マスです。|좋아요. A와 B 사이는 한 칸인데 두 칸이 필요해요.",
'space':"Ziele in die Lücke zwischen den gegenüberliegenden Kanten.|Apunta al hueco entre los bordes enfrentados, sin tocar el metal.|Vise l’espace entre les bords opposés en évitant le métal.|金属を避け、向かい合う辺の隙間を狙いましょう。|금속을 피해 마주 보는 모서리 사이의 틈을 겨냥하세요.",
'dedup':"Genau. Ein Breitenfehler und ein Abstandsfehler, je einmal erfasst.|Exacto. Quedan una infracción de ancho y otra de separación, sin duplicados.|Exact. Un défaut de largeur et un d’espacement, chacun signalé une seule fois.|正解。幅と間隔の違反が 1 件ずつ残りました。|맞아요. 폭과 간격 위반이 하나씩 남았어요.",
'keep':"Die Lücke ist ein echter Fehler. Suche dieselbe Regel und Form zweimal.|Ese hueco sí infringe la regla. Busca dos entradas con la misma regla y figura.|Cet écart est bien fautif. Cherche deux entrées de même règle et de même forme.|その隙間は違反です。規則と図形が同じ 2 行を探してください。|그 간격은 실제 위반입니다. 규칙과 도형이 같은 두 항목을 찾으세요.",
'audit':"Gut erkannt. Die Anzahl stimmte, aber zwei Korrekturen waren nötig.|Bien visto. El total era correcto, pero hacían falta dos correcciones.|Bien vu. Le total était juste, mais il fallait deux corrections.|正解。合計は合っていましたが、2 か所の修正が必要でした。|잘했어요. 총수는 맞았지만 두 곳을 고쳐야 했어요.",
'fail':"Prüfe das Protokoll erneut. Vergleiche Formen und Regel für jeden Eintrag.|Revisa la lista. Compara las figuras y la regla en cada entrada.|Vérifie le rapport ligne par ligne en comparant les formes et la règle.|記録を再確認し、図形と規則を 1 行ずつ照合しましょう。|목록에서 도형과 규칙을 한 줄씩 다시 확인하세요.",
'win':"Alle Marker stimmen mit der unabhängigen Messung überein. Fall abgeschlossen.|Cada marcador coincide con la medición independiente. Caso cerrado.|Chaque repère correspond à la mesure indépendante. Affaire classée.|全マーカーが独立した測定結果と一致しました。調査完了です。|모든 마커가 독립 측정 결과와 일치해요. 사건 해결입니다."
}
def attach(book,tracks,replies,media,fast):
 for name,line in replies.items():line['lines']+=more[name].split('|')
 jobs=[]
 for name,i in extra.items():
  b=book[i//5]
  replies[name]=dict(s=b['s'],lines=b['lines'][i%5])
  for v,tr in tracks.items():
   dest=media/f'cue-{v}-{i:02d}.mp3'
   tr['msg'][name]=dest.stem
   if fast and dest.exists(): continue
   sig=[item[0] for tag,item in items('pm',v) if tag.isdigit()][i//5]
   start,end,_=stored(sig)['marks'][i%5]
   jobs.append((cache/(sig+'.mp3'),dest,start,end))
 def cut(args):
  src,dest,a,b=args
  ffmpeg('-i',src,'-af',f'atrim=start={max(0,a-.03)}:end={b},asetpts=PTS-STARTPTS,atempo={PACE},afade=t=in:d=0.012','-b:a','96k',dest)
 with ThreadPoolExecutor(4) as pool:list(pool.map(cut,jobs))
