"""Hint the seed icons to the pixel grid at 16/20/24.
1.5px strokes: centre lines go to k/2+0.25 px, so at 2x the 3-device-px stroke is fully
crisp and at 1x one edge lands on a pixel boundary. Like TrueType IUP: snap anchor
coordinates, then warp every other point piecewise-linearly between anchors."""
import json, bisect
from svgelements import Path, Matrix, Move, Line, CubicBezier, QuadraticBezier, Arc, Close
I=json.load(open('seeds.json'))
SIZES=[16,20,24]; EPS=1e-6
def segs(p):
    path=Path(p["d"])
    if p.get("t"): path=path*Matrix(p["t"]); path.reify()
    out=[]
    for s in path:
        if isinstance(s,Arc): out+=list(s.as_cubic_curves())
        elif isinstance(s,QuadraticBezier): out.append(CubicBezier(s.start,s.start+(s.control-s.start)*2/3,s.end+(s.control-s.end)*2/3,s.end))
        else: out.append(s)
    return out
def anchors(S):
    xs,ys=[],[]
    for s in S:
        if isinstance(s,Line):
            if abs(s.start.y-s.end.y)<EPS: ys.append(s.start.y)
            if abs(s.start.x-s.end.x)<EPS: xs.append(s.start.x)
            if s.start.distance_to(s.end)<.05: xs.append(s.start.x); ys.append(s.start.y)  # dots
        elif isinstance(s,CubicBezier):
            for a,b in ((s.start,s.control1),(s.end,s.control2)):
                if abs(a.y-b.y)<EPS and abs(a.x-b.x)>EPS: ys.append(a.y)
                if abs(a.x-b.x)<EPS and abs(a.y-b.y)>EPS: xs.append(a.x)
    pts=[q for s in S if not isinstance(s,(Move,Close)) for q in (s.start,s.end)]
    # extremes of every subpath via sampled bbox
    sub=[]; cur=[]
    for s in S:
        if isinstance(s,Move):
            if cur: sub.append(cur)
            cur=[]
        else: cur.append(s)
    if cur: sub.append(cur)
    for c in sub:
        P=[s.point(t/16) for s in c if not isinstance(s,Close) for t in range(17)]
        if not P: continue
        xs+= [min(q.x for q in P),max(q.x for q in P)]; ys+=[min(q.y for q in P),max(q.y for q in P)]
    return xs,ys
def plan(vals,sc):
    vals=sorted(set(round(v,3) for v in vals)); groups=[]
    for v in vals:
        if groups and v-groups[-1][-1]<.12: groups[-1].append(v)
        else: groups.append([v])
    res=[]; last=-1e9
    for g in groups:
        c=sum(g)/len(g); px=c*sc; t=round((px-.25)*2+1e-9)/2+.25
        if t<=last: t=last+.5          # keep distinct strokes apart
        last=t; res.append((c,t/sc))
    return res
def warp(v,A):
    if not A: return v
    o=[a for a,_ in A]
    if v<=o[0]: return v+A[0][1]-A[0][0]
    if v>=o[-1]: return v+A[-1][1]-A[-1][0]
    i=bisect.bisect_right(o,v); (a0,b0),(a1,b1)=A[i-1],A[i]
    return b0+(v-a0)*(b1-b0)/(a1-a0)
f=lambda n:('%.3f'%n).rstrip('0').rstrip('.') or '0'
def emit(S,AX,AY):
    W=lambda q:f"{f(warp(q.x,AX))} {f(warp(q.y,AY))}"; d=''
    for s in S:
        if isinstance(s,Move): d+='M'+W(s.end)
        elif isinstance(s,Close): d+='Z'
        elif isinstance(s,Line): d+='L'+W(s.end)
        else: d+='C'+W(s.control1)+' '+W(s.control2)+' '+W(s.end)
    return d
OUT={}; report=[]
for name,paths in I.items():
    OUT[name]={}
    for px in SIZES:
        live=[p for p in paths if px>=p["min"]]; S=[segs(p) for p in live]
        xs,ys=[],[]
        for s in S: a,b=anchors(s); xs+=a; ys+=b
        sc=px/24; AX=plan(xs,sc); AY=plan(ys,sc)
        OUT[name][px]=[{"d":emit(s,AX,AY),"min":0} for s in S]
        mv=max([abs(a-b)*sc for a,b in AX+AY]+[0])
        report.append(f"{name}@{px}: {len(AX)}x/{len(AY)}y anchors, max move {mv:.2f}px")
json.dump(OUT,open('snapped.json','w'))
print('\n'.join(report))
