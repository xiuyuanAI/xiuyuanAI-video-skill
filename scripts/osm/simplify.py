import json,sys,math
def dp(P,tol):
    if len(P)<3:return P
    a,b=P[0],P[-1];dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy) or 1e-12
    i,dm=0,0
    for k in range(1,len(P)-1):
        d=abs(dy*(P[k][0]-a[0])-dx*(P[k][1]-a[1]))/L
        if d>dm:i,dm=k,d
    if dm<=tol:return [a,b]
    return dp(P[:i+1],tol)[:-1]+dp(P[i:],tol)
sys.setrecursionlimit(100000)
r=json.load(open(sys.argv[1]))
o={k:[[round(x,4),round(y,4)] for x,y in dp(v,0.006)] for k,v in r.items()}
json.dump(o,open(sys.argv[2],'w'),separators=(',',':'))
print(sum(len(v) for v in r.values()),sum(len(v) for v in o.values()))
