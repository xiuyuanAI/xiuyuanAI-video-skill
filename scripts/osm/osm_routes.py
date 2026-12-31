# 工具包 · 按城市点在 OSM 铁路网上找最短路径，输出每条线的经纬度折线（来自第 5 集第 2 批）
# 用法：python3 osm_routes.py 线网.json spec.json 输出.json [--hsr]
#   默认只用普速线（跳过 highspeed=yes）；加 --hsr 只用高铁线。spec 格式见 spec5.json：CT 城市点经纬度，LN49 每条线的城市点序列
# 之后：python3 simplify.py 输出.json 输出_s.json（Douglas-Peucker 0.006°）
import json,sys,math,heapq
HSR='--hsr' in sys.argv
src,spec,out=[a for a in sys.argv[1:] if a!='--hsr'][:3]
S=json.load(open(spec));CT=S['CT'];LN=S['LN49']
d=json.load(open(src))
ways=[]
if 'elements' in d:
    for e in d['elements']:
        if e.get('type')=='way' and e.get('geometry'):
            tg=e.get('tags',{})
            if (tg.get('highspeed')=='yes')!=HSR:continue
            ways.append([(round(p['lon'],6),round(p['lat'],6)) for p in e['geometry'] if p])
else:
    for f in d['features']:
        g=f['geometry'];pp=f.get('properties',{})
        if (pp.get('highspeed')=='yes')!=HSR:continue
        if g['type']=='LineString':ways.append([(round(x,6),round(y,6)) for x,y in g['coordinates']])
        elif g['type']=='MultiLineString':
            for l in g['coordinates']:ways.append([(round(x,6),round(y,6)) for x,y in l])
print('ways',len(ways),file=sys.stderr)
bb=[(min(p[0] for p in w),min(p[1] for p in w),max(p[0] for p in w),max(p[1] for p in w)) for w in ways]
def km(a,b):
    x=(b[0]-a[0])*math.cos(math.radians((a[1]+b[1])/2));y=b[1]-a[1];return 111.2*math.hypot(x,y)
def segdist(p,a,b):
    cx=math.cos(math.radians(p[1]));ax,ay=(a[0]-p[0])*cx,a[1]-p[1];bx,by=(b[0]-p[0])*cx,b[1]-p[1]
    dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy;t=0 if L==0 else max(0,min(1,-(ax*dx+ay*dy)/L))
    return 111.2*math.hypot(ax+t*dx,ay+t*dy)
def path(A,B,pad=0.6,lam=0.15):
    x0,y0,x1,y1=min(A[0],B[0])-pad,min(A[1],B[1])-pad,max(A[0],B[0])+pad,max(A[1],B[1])+pad
    adj={}
    for w,(a,b,c,e) in zip(ways,bb):
        if c<x0 or a>x1 or e<y0 or b>y1:continue
        for i in range(len(w)-1):
            p,q=w[i],w[i+1]
            if not(x0<=p[0]<=x1 and y0<=p[1]<=y1):continue
            L=km(p,q);m=((p[0]+q[0])/2,(p[1]+q[1])/2);c_=L*(1+lam*segdist(m,A,B))
            adj.setdefault(p,[]).append((q,c_));adj.setdefault(q,[]).append((p,c_))
    if not adj:return None,None
    # 补缺口：度为 1 的端点，连到 1.5 km 内最近的其他节点（OSM 道岔、站场处常断开）
    G={}
    for n in adj:G.setdefault((int(n[0]*50),int(n[1]*50)),[]).append(n)
    ends=[n for n in adj if len(adj[n])==1]
    for n in ends:
        cx,cy=int(n[0]*50),int(n[1]*50);best=None;bd=3.0
        nb=set(q for q,_ in adj[n])
        for i in (-1,0,1):
            for j in (-1,0,1):
                for m in G.get((cx+i,cy+j),[]):
                    if m==n or m in nb:continue
                    dk=km(n,m)
                    if dk<bd:bd=dk;best=m
        if best:adj[n].append((best,bd*3+0.2));adj[best].append((n,bd*3+0.2))
    S0=[n for n in adj if km(n,A)<12];T0=set(n for n in adj if km(n,B)<12)
    if not S0 or not T0:return None,None
    dist={};prev={};h=[]
    for n in S0:dist[n]=km(n,A)*3;h.append((dist[n],n))
    heapq.heapify(h);t=None
    while h:
        dd,u=heapq.heappop(h)
        if dd>dist.get(u,1e18):continue
        if u=='SINK':break
        if u in T0:
            nd=dd+km(u,B)*3
            if nd<dist.get('SINK',1e18):dist['SINK']=nd;prev['SINK']=u;heapq.heappush(h,(nd,'SINK'))
        for v,c_ in adj[u]:
            nd=dd+c_
            if nd<dist.get(v,1e18):dist[v]=nd;prev[v]=u;heapq.heappush(h,(nd,v))
    if 'SINK' not in prev:return None,None
    t=prev['SINK'];P=[t]
    while P[-1] in prev:P.append(prev[P[-1]])
    P=P[::-1];ds,dt=km(P[0],A),km(t,B)
    return P,(ds,dt)
res={};rep=[]
for rid,ks in LN:
    full=[]
    for i in range(len(ks)-1):
        A,B=CT[ks[i]],CT[ks[i+1]]
        P,info=path(A,B)
        if P is not None and sum(km(P[j],P[j+1]) for j in range(len(P)-1))>1.7*km(A,B)+20:
            P2,i2=path(A,B,pad=0.35,lam=0.6)
            if P2 is not None:P,info=P2,i2
        if P is None:
            P,info=path(A,B,pad=2.5,lam=0.15)
        if P is None:
            rep.append(f'{rid} {ks[i]}-{ks[i+1]} 无路径，用直线');P=[tuple(A),tuple(B)]
        else:
            Lp=sum(km(P[j],P[j+1]) for j in range(len(P)-1));Ls=km(A,B)
            r_=sum(km(P[j],P[j+1]) for j in range(len(P)-1))/max(1,km(A,B));rep.append(('!! ' if r_>1.6 or max(info)>15 else '')+f'{rid} {ks[i]}-{ks[i+1]} 端点偏差 {info[0]:.1f}/{info[1]:.1f} km 路径 {Lp:.0f} km 直线 {Ls:.0f} km')
        full+= P if not full else P[1:]
    res[rid]=full
json.dump(res,open(out,'w'))
print('\n'.join(rep))
