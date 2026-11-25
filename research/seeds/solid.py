"""Solid (selected-state) variant: container filled, details knocked out at stroke width."""
import json
I=json.load(open('seeds.json'))
# per icon: fill = filled+stroked container, line = drawn as outline, knock = cut out as stroke, hole = cut out as fill
SPEC={
 "search":dict(line=[0,2],thick=[1]),
 "file":dict(fill=[0],knock=[1,2,3,4]),
 "folder":dict(fill=[0],knock=[1,2]),
 "calendar":dict(fill=[0],line=[2,3],knock=[1,4,5,6,7,8]),
 "mail":dict(fill=[0],knock=[1]),
 "bell":dict(fill=[0],line=[1,2],knock=[3]),
 "user":dict(fill=[0,1],close=[1]),
 "gear":dict(fill=[0],hole=["M12 9.25a2.75 2.75 0 1 1 0 5.5a2.75 2.75 0 0 1 0-5.5Z"]),
 "heart":dict(fill=[0],knock=[1]),
 "pencil":dict(fill=[0],knock=[1,2]),
 "alert":dict(fill=[0],knock=[1,2]),
 "arrow":dict(line=[0,1]),
}
OUT={}
for n,sp in SPEC.items():
    P=I[n]; g=lambda k:[dict(P[i],**({"d":P[i]["d"]+"Z"} if i in sp.get("close",[]) else {})) for i in sp.get(k,[])]
    OUT[n]={"fill":g("fill"),"line":g("line"),"knock":g("knock"),"hole":[{"d":d,"min":0} for d in sp.get("hole",[])],"thick":g("thick")}
json.dump(OUT,open('solid.json','w'))
STROKE={48:1.25,24:1.5,20:1.8,16:2.25}; uid=[0]
def el(p,px,extra):
    return f'<path d="{p["d"]}"'+(f' transform="{p["t"]}"' if p.get("t") else '')+extra+'/>' if px>=p["min"] else ''
def outline(n,px):
    body=''.join(el(p,px,'') for p in I[n])
    return f'<svg viewBox="0 0 24 24" width="{px}" height="{px}"><g fill="none" stroke="currentColor" stroke-width="{STROKE[px]}" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>'
def solid(n,px):
    s=OUT[n]; uid[0]+=1; m=f"m{uid[0]}"; w=STROKE[px]
    mask=(''.join(el(p,px,' fill="#fff" stroke="#fff"') for p in s["fill"])+
          ''.join(el(p,px,' fill="none" stroke="#000"') for p in s["knock"])+
          ''.join(el(p,px,' fill="#000" stroke="none"') for p in s["hole"]))
    lines=''.join(el(p,px,'') for p in s["line"])+''.join(el(p,px,f' stroke-width="{w*2}"') for p in s["thick"])
    return (f'<svg viewBox="0 0 24 24" width="{px}" height="{px}"><defs><mask id="{m}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">'
            f'<g stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{mask}</g></mask></defs>'
            f'<rect width="24" height="24" fill="currentColor" mask="url(#{m})"/>'
            f'<g fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{lines}</g></svg>')
names=list(I)
head='<div></div>'+''.join(f'<div class="c n">{k}</div>' for k in names)
rows=''
for px in [48,24,20,16]:
    rows+=f'<div class="lab">{px} outline</div>'+''.join(f'<div class="c">{outline(k,px)}</div>' for k in names)
    rows+=f'<div class="lab">{px} solid</div>'+''.join(f'<div class="c">{solid(k,px)}</div>' for k in names)
tabs=[("search","Search"),("calendar","Calendar"),("mail","Inbox"),("bell","Alerts"),("user","Profile")]
def bar(sel,px):
    return '<div class="bar">'+''.join(f'<div class="tab{" on" if k==sel else ""}">{(solid if k==sel else outline)(k,px)}<span>{lab}</span></div>' for k,lab in tabs)+'</div>'
side=''.join(f'<div class="row{" on" if k=="folder" else ""}">{(solid if k=="folder" else outline)(k,16)}<span>{k.title()}</span></div>' for k in ["file","folder","calendar","heart","gear"])
html=f'''<!doctype html><html><head><meta charset="utf-8"><title>Solid variant</title><style>
body{{margin:0}} section{{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:12px;margin-bottom:10px}}
.g{{display:grid;grid-template-columns:62px repeat(12,minmax(0,1fr));row-gap:10px;align-items:center}}
.c{{display:flex;justify-content:center}} .lab,.n{{font-size:10px;color:var(--muted-foreground)}}
.demo{{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}}
.bar{{display:flex;gap:4px;flex:1;min-width:300px;justify-content:space-around;border-top:1px solid var(--border);padding-top:8px}}
.tab{{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--muted-foreground)}} .tab.on{{color:var(--foreground)}}
.side{{display:flex;flex-direction:column;gap:2px;width:170px}} .row{{display:flex;gap:8px;align-items:center;padding:5px 8px;border-radius:6px;font-size:13px;color:var(--muted-foreground)}}
.row.on{{background:var(--accent);color:var(--foreground)}}
</style></head><body><section><div class="g">{head}{rows}</div></section>
<section class="demo"><div class="side">{side}</div>{bar("mail",24)}</section></body></html>'''
open('solid.html','w').write(html); print('ok')
