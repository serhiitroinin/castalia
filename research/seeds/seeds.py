import math, json
def f(v): return f"{v:.2f}".rstrip('0').rstrip('.') if abs(v)>=0.005 else "0"
K=0.8  # squircle handle: fraction of the way to the corner
def rpoly(pts,e,closed=True):
    """Rounded polygon: each vertex softened with a squircle corner reaching e along both edges."""
    n=len(pts); out=[]
    for i in range(n):
        p=pts[i]; a=pts[i-1]; b=pts[(i+1)%n]
        def toward(q,dist):
            dx,dy=q[0]-p[0],q[1]-p[1]; L=math.hypot(dx,dy); d=min(dist,L/2.2); return (p[0]+dx/L*d,p[1]+dy/L*d)
        ee=e[i] if isinstance(e,list) else e
        s=toward(a,ee); t=toward(b,ee)
        c1=(s[0]+K*(p[0]-s[0]),s[1]+K*(p[1]-s[1])); c2=(t[0]+K*(p[0]-t[0]),t[1]+K*(p[1]-t[1]))
        out.append((s,c1,c2,t))
    d=f"M{f(out[0][3][0])} {f(out[0][3][1])}"
    for i in list(range(1,n))+[0]:
        s,c1,c2,t=out[i]
        d+=f"L{f(s[0])} {f(s[1])}C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(t[0])} {f(t[1])}"
    return d+"Z"
def rr(x,y,w,h,e): return rpoly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],e)
P=lambda d,min=0:{"d":d,"min":min}
dot=lambda x,y,min=0:P(f"M{x} {y}h.01",min)
def gear():
    pts=[]
    for i in range(160):
        t=2*math.pi*i/160; r=8.1+1.45*math.tanh(2.2*math.cos(6*t))/math.tanh(2.2)
        pts.append((12+r*math.cos(t),12+r*math.sin(t)))
    return "M"+"L".join(f"{f(x)} {f(y)}" for x,y in pts)+"Z"
def trigon(b,c=0,w=19.5,bottom=20.75,n=180):
    pts=[]
    for i in range(n):
        th=2*math.pi*i/n; r=1+b*math.cos(3*th)+c*math.cos(6*th)
        pts.append((r*math.sin(th),-r*math.cos(th)))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; s=w/(max(xs)-min(xs))
    pts=[(12+x*s,bottom-(max(ys)-y)*s) for x,y in pts]
    return "M"+"L".join(f"{f(x)} {f(y)}" for x,y in pts)+"Z", sum(p[1] for p in pts)/n
AL,ACY=trigon(.1,w=19,bottom=20.5); ACY+=.4
R="rotate(-45 12 12)"
icons={
 "search":[P("M10.5 3.5a7 7 0 1 1 0 14a7 7 0 0 1 0-14Z"),P("M15.7 15.7L20.5 20.5"),P("M7 10.5a3.5 3.5 0 0 1 3.5-3.5",20)],
 "file":[P(rpoly([(14,2.5),(4,2.5),(4,21.5),(20,21.5),(20,8.5)],[0,5,5,5,0])),P("M14 2.5V6.3a2.2 2.2 0 0 0 2.2 2.2H20"),P("M8 12.5h3",24),P("M8 15.5h8",20),P("M8 18.5h5",24)],
 "folder":[P(rpoly([(2.5,4),(9.5,4),(11.8,6.5),(21.5,6.5),(21.5,20),(2.5,20)],[3.5,1.2,1.2,4.5,4.5,4.5])),P("M2.5 10.5h19",20),P("M15 15.5h3",24)],
 "calendar":[P(rr(3,4.5,18,16.5,5)),P("M3 10H21"),P("M8 2.75V6"),P("M16 2.75V6"),dot(8,14.25,24),dot(12,14.25,24),dot(16,14.25,24),dot(8,17.25,24),dot(12,17.25,24)],
 "mail":[P(rr(2.5,5,19,14,5)),P("M6.5 9.5l4.4 3.1a1.9 1.9 0 0 0 2.2 0l4.4-3.1")],
 "bell":[P("M4.5 17.25c1-.6 1.5-1.6 1.5-3.1v-3.4a6 6 0 0 1 12 0v3.4c0 1.5.5 2.5 1.5 3.1Z"),P("M10 20.25a2.1 2.1 0 0 0 4 0"),P("M12 4.75V3.25",20),P("M9 11a3.2 3.2 0 0 1 1.9-2.8",24)],
 "user":[P("M12 3.25a4.25 4.25 0 1 1 0 8.5a4.25 4.25 0 0 1 0-8.5Z"),P("M5 20.75C5 17.3 8.1 14.75 12 14.75S19 17.3 19 20.75")],
 "gear":[P(gear()),P("M12 9a3 3 0 1 1 0 6a3 3 0 0 1 0-6Z")],
 "heart":[P("M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z"),P("M6.25 9.25a2.3 2.3 0 0 1 1.8-1.9",24)],
 "pencil":[dict(P("M7.4 8.84H18.04a3.16 3.16 0 0 1 0 6.32H7.4L2.69 12.69a.8.8 0 0 1 0-1.38Z"),t=R),dict(P("M7.4 8.84v6.32",20),t=R),dict(P("M15.16 8.84v6.32",20),t=R)],
 "alert":[P(AL),P(f"M12 {f(ACY-5)}V{f(ACY-.5)}"),dot(12,round(ACY+2.55,2))],
 "arrow":[P("M4.5 12h15"),P("M15.5 7.5L20 12l-4.5 4.5")],
}
json.dump(icons,open('seeds.json','w'))
