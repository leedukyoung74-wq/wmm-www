# 193개 나라 '빛의 땅'. 경계: Natural Earth 대한민국 기준판(공공 영역) · 불빛: NASA Earth Observatory Black Marble 2016
import cv2,json,math,os,sys,time,gc,numpy as np
from PIL import Image
S=json.load(open('/tmp/w/geo/slugs.json')); ISO=sorted(set(S.values())); OUT='/tmp/w/gr/public/assets/land/'; os.makedirs(OUT,exist_ok=True)
G={}
for f in json.load(open('/tmp/w/geo/a_kor.geojson'))['features']:
    k=f['properties'].get('ISO_A2_EH','').lower()
    if k in ISO: g=f['geometry']; G.setdefault(k,[]).extend([np.array(p[0])[:,:2] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])])
print('경계 없음',[k for k in ISO if k not in G])
ar=lambda a:abs(np.dot(a[:,0],np.roll(a[:,1],1))-np.dot(a[:,1],np.roll(a[:,0],1)))/2*math.cos(math.radians(a[:,1].mean()))
THR={'us':3,'fr':3,'nl':1,'cl':3,'ec':3,'es':3,'pt':3,'no':3,'au':4,'za':3,'in':3,'kr':3,'jp':6,'gq':6,'kn':3,'ki':30,'gb':2.5,'ye':4,'co':3,'cr':2,'ve':3,'br':3,'my':9,'st':4,'tv':20,'mh':20,'fm':25,'pw':8,'sc':9,'mu':3,'mv':20,'bs':6,'cv':6,'sb':8,'vu':6,'to':8,'fj':4,'pg':6,'nz':4,'dk':3,'gr':3,'id':8,'ph':5,'tt':3,'ag':3,'vc':3,'gd':3,'km':4,'ws':4,'nr':2,'ru':12,'ca':12}
BOX,PAD=1200,64
class C: pass
def dens(a):
    o=[]; 
    for p,q in zip(a,np.roll(a,-1,0)):
        n=max(1,int(np.hypot(*(q-p))/.6)); o.append(p+(q-p)*np.arange(n)[:,None]/n)
    return np.vstack(o)
def plan(k):
    c=C(); A=G[k]; m=max(A,key=ar); cx=m[:,0].mean(); A=[a+[360*round((cx-a[:,0].mean())/360),0] for a in A]; bb=lambda a:np.r_[a.min(0),a.max(0)]
    B=bb(m); R=[]; L=[a for a in A if a is not m]; keep=[m]; ch=True; th=THR.get(k,max(2,.18*math.hypot(B[2]-B[0],B[3]-B[1])))
    while ch:
        ch=False
        for a in list(L):
            b=bb(a); dx=max(0,b[0]-B[2],B[0]-b[2])*math.cos(math.radians(b[1])); dy=max(0,b[1]-B[3],B[1]-b[3])
            if math.hypot(dx,dy)<th: keep.append(a); L=[x for x in L if x is not a]; B=np.r_[np.minimum(B[:2],b[:2]),np.maximum(B[2:],b[2:])]; ch=True
    c.drop=len(L); c.dropa=sum(map(ar,L))/sum(map(ar,A)); keep=[dens(a) for a in keep]
    l0=math.radians((B[0]+B[2])/2); p0=math.radians((B[1]+B[3])/2); c.l0,c.p0=l0,p0
    def F(a):
        l=np.radians(a[:,0])-l0; p=np.radians(a[:,1]); K=np.sqrt(2/(1+math.sin(p0)*np.sin(p)+math.cos(p0)*np.cos(p)*np.cos(l)))
        return np.stack([K*np.cos(p)*np.sin(l),-K*(math.cos(p0)*np.sin(p)-math.sin(p0)*np.cos(p)*np.cos(l))],1)
    Q=[F(a) for a in keep]; q=np.vstack(Q); a0,a1=q.min(0),q.max(0); c.k=(BOX-2*PAD)/max(a1-a0); c.o=a0; c.W=int((a1-a0)[0]*c.k+2*PAD); c.H=int((a1-a0)[1]*c.k+2*PAD)
    c.P=[(x-a0)*c.k+PAD for x in Q]; c.bb=B; c.ppd=c.k*math.pi/180; c.dots=[]
    if k=='kr': c.dots=[((F(np.array([[131.8655,37.2415]]))[0]-a0)*c.k+PAD)]
    c.buf=np.zeros((c.H,c.W,3),np.uint8); return c
def inv(c):
    X,Y=np.meshgrid((np.arange(c.W)-PAD)/c.k+c.o[0],-((np.arange(c.H)-PAD)/c.k+c.o[1])); r=np.hypot(X,Y)+1e-12; a=2*np.arcsin(np.clip(r/2,0,1)); s,co=np.sin(a),np.cos(a)
    la=np.degrees(np.arcsin(np.clip(co*math.sin(c.p0)+Y*s*math.cos(c.p0)/r,-1,1))); lo=np.degrees(c.l0+np.arctan2(X*s,r*math.cos(c.p0)*co-Y*math.sin(c.p0)*s)); return ((lo+180)%360-180),la
def ar2(a): return abs(np.dot(a[:,0],np.roll(a[:,1],1))-np.dot(a[:,1],np.roll(a[:,0],1)))/2
def draw(k,c):
    W,H=c.W,c.H; top=np.zeros((H,W),np.uint8); land=sum(ar2(a) for a in c.P)/(W*H); mr=12 if land<.004 else 8 if land<.02 else 3.6
    for a in c.P:
        cv2.fillPoly(top,[np.round(a*16).astype(np.int32)],255,cv2.LINE_AA,4); z=a.max(0)-a.min(0)
        if max(z)<mr*1.9: cv2.circle(top,tuple(np.round(a.mean(0)*16).astype(int)),int(mr*16),255,-1,cv2.LINE_AA,4)
    for d in c.dots: cv2.circle(top,tuple(np.round(d*16).astype(int)),int(4*16),255,-1,cv2.LINE_AA,4)
    D=14; side=top.copy(); dep=np.where(top>127,0,99).astype(np.float32)
    for d in range(1,D+1):
        s=np.zeros_like(top); s[d:]=top[:-d]; side=np.maximum(side,s); dep=np.where((s>127)&(dep>90),d,dep)
    up=c.ppd/240; b=(cv2.GaussianBlur(c.buf,(0,0),.75*up) if up>1.6 else c.buf).astype(np.float32)/255; l=np.clip((b[...,2]-.17)/.83,0,1); g=np.clip((b[...,0]-.055)/.3,0,1)*(1-np.clip(l*3,0,1)); t=top.astype(np.float32)/255
    v=l[top>127]; q=np.percentile(v,99.6) if v.size else 1; l=np.clip(l*np.clip(.92/max(q,1e-3),.8,2.2),0,1)**1.35; lit=float((l[top>127]>.5).mean()) if v.size else 0; l=l*(1-.42*np.clip((lit-.2)/.5,0,1)); l=np.maximum(l,.55*np.clip(cv2.GaussianBlur((top>127).astype(np.float32),(0,0),2),0,1)) if land<.004 else l
    glow=cv2.resize(cv2.GaussianBlur(cv2.resize(l,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),3.4),(W,H))
    sm=cv2.GaussianBlur(t,(0,0),4.6); bev=np.clip((cv2.Sobel(sm,cv2.CV_32F,1,0)*.5+cv2.Sobel(sm,cv2.CV_32F,0,1)*.85)*1.6,0,1)
    Go=np.array([231,204,148],np.float32)/255; Y=np.linspace(1.35,.95,H,dtype=np.float32)[:,None,None]
    f=np.array([.135,.124,.108],np.float32)*Y+np.array([.10,.09,.07],np.float32)*g[...,None]+bev[...,None]*Go*.5+Go*np.array([1,.86,.62],np.float32)*glow[...,None]*.7+np.array([1,.79,.45],np.float32)*l[...,None]
    r=np.clip(t-cv2.erode(top,np.ones((3,3),np.uint8)).astype(np.float32)/255,0,1)[...,None]*.9; f=f*(1-r)+np.array([.98,.89,.68],np.float32)*r
    sd=np.array([.80,.64,.38],np.float32)*((.95-.6*np.clip(dep/D,0,1))*(.75+.25*np.sin(np.arange(W,dtype=np.float32)*.02))[None])[...,None]
    al=side.astype(np.float32)/255; sh=cv2.resize(cv2.GaussianBlur(cv2.resize(np.roll(al,26,0),(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6),(W,H))*.55; oa=al+sh*(1-al)
    Cc=(sd*(1-t[...,None])+f*t[...,None])*al[...,None]/np.maximum(oa,1e-4)[...,None]
    p=OUT+k+'.webp'; Image.fromarray((np.clip(np.dstack([Cc,oa]),0,1)*255+.5).astype(np.uint8),'RGBA').save(p,quality=80,method=4); return os.path.getsize(p)
if __name__=='__main__':
    t0=time.time(); G['us_ak']=[a for a in G['us'] if a[:,1].mean()>51 and a[:,0].mean()<-129]; G['us_hi']=[a for a in G['us'] if a[:,1].mean()<24 and a[:,0].mean()<-150]; THR.update(us_ak=9,us_hi=5); P={k:plan(k) for k in ISO+['us_ak','us_hi']}
    for j,t in enumerate(('A1','B1','C1','D1','A2','B2','C2','D2')):
        lo0=-180+90*(j%4); la0=90 if j<4 else 0; T=cv2.imread(f'/tmp/w/nl/{t}.jpg',cv2.IMREAD_COLOR); lv=[T]
        while lv[-1].shape[0]>700: lv.append(cv2.resize(lv[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
        n=0
        for k,c in P.items():
            B=c.bb
            if B[3]+3<la0-90 or B[1]-3>la0: continue
            lo,la=inv(c); m=(lo>=lo0)&(lo<lo0+90)&(la<=la0)&(la>la0-90)
            if not m.any(): continue
            i=0
            while i+1<len(lv) and lv[i+1].shape[0]/90>=c.ppd*.95: i+=1
            I=lv[i]; pp=I.shape[0]/90; q=cv2.remap(I,((lo-lo0)*pp-.5).astype(np.float32),((la0-la)*pp-.5).astype(np.float32),cv2.INTER_LINEAR if pp>c.ppd else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); c.buf[m]=q[m]; n+=1
        print(t,n,'나라',round(time.time()-t0),'초',flush=True); del T,lv; gc.collect()
    Z={k:draw(k,c) for k,c in P.items()}
    m=Image.open(OUT+'us.webp').convert('RGBA'); A,B=[Image.open(OUT+x+'.webp').convert('RGBA') for x in('us_ak','us_hi')]; n=Image.new('RGBA',(m.width,m.height+150)); n.alpha_composite(m); A.thumbnail((330,330)); B.thumbnail((190,190)); n.alpha_composite(A,(30,n.height-A.height-4)); n.alpha_composite(B,(385,n.height-B.height-12)); n.save(OUT+'us.webp',quality=80,method=4); P['us'].H=n.height
    for x in('us_ak','us_hi'): os.remove(OUT+x+'.webp'); P.pop(x); Z.pop(x); print('완료',len(Z),'개',round(sum(Z.values())/1e6,1),'MB 최대',max(Z.values())//1024,'KB',round(time.time()-t0),'초')
    json.dump({k:[c.W,c.H] for k,c in P.items()},open('/tmp/w/geo/land.json','w')); print('뺀 땅 비율 큰 곳',sorted([(round(c.dropa*100,1),k,c.drop) for k,c in P.items() if c.dropa>.004],reverse=True)[:30])
