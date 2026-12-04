"""Paint the Milljaw Beetle from the gate beetle: horn off, chestnut-bronze shell,
heavy serrated stag jaws and a little flour. Run from the repository root:
python3 tools/paint_milljaw.py"""
import math, random, sys
from PIL import Image, ImageDraw
A='assets/'
def lerp(a,b,t):return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def ramp(stops,t):
    t=max(0,min(1,t))
    for i in range(len(stops)-1):
        a,b=stops[i],stops[i+1]
        if t<=b[0]:return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]))
    return stops[-1][1]
SHELL=[(0,(34,18,12)),(.25,(78,42,22)),(.5,(132,76,36)),(.75,(190,128,64)),(1,(250,214,150))]
LEG=[(0,(30,14,10)),(.4,(84,36,22)),(.75,(138,66,36)),(1,(206,128,80))]
def milljaw():
    src=Image.open(A+'beetle.webp').convert('RGBA');w,h=src.size
    b=src.copy();px=b.load();sp=src.load()
    # 1. take off the horn (everything up and forward of the head)
    for y in range(h):
        for x in range(w):
            if (x<72 and y<84) or (x<56 and y<101):
                px[x,y]=(0,0,0,0)
    # 2. recolour: blue shell -> chestnut bronze, red legs -> dark lacquered umber
    for y in range(h):
        for x in range(w):
            r,g,bb,a=px[x,y]
            if a<8:continue
            lum=(r*.3+g*.59+bb*.11)/255
            if bb>r+10 and bb>g:   px[x,y]=ramp(SHELL,lum*1.25)+(a,)
            elif r>120 and g<90 and bb<80: px[x,y]=ramp(LEG,lum*1.5)+(a,)
    d=ImageDraw.Draw(b)
    O=(26,14,10,255)
    def shaded(poly,stops,rim=None,lift=0):
        """Fill a polygon with a top-lit gradient per column, then outline it."""
        m=Image.new('L',(w,h),0);ImageDraw.Draw(m).polygon(poly,fill=255);mp=m.load()
        for x in range(w):
            ys=[y for y in range(h) if mp[x,y]]
            if not ys:continue
            y0,y1=min(ys),max(ys);span=max(1,y1-y0)
            for y in ys:
                v=(y-y0)/span
                t=.95-v*.9+lift
                if v<.18:t=min(1,t+.08)
                px[x,y]=ramp(stops,t)+(255,)
            if rim and y1-y0>2:px[x,y0+1]=rim
        edge=[];ring=[]
        for x in range(w):
            for y in range(h):
                nb=[(x+dx,y+dy) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))]
                if mp[x,y] and any(not(0<=a<w and 0<=c<h) or not mp[a,c] for a,c in nb):edge.append((x,y))
                elif not mp[x,y] and px[x,y][3]<40 and any(0<=a<w and 0<=c<h and mp[a,c] for a,c in nb):ring.append((x,y))
        for p in edge:px[p]=O
        for p in ring:px[p]=(26,14,10,200)
    JAW=[(0,(36,18,10)),(.3,(84,44,20)),(.6,(140,82,36)),(.85,(196,140,76)),(1,(236,200,140))]
    # 3. close the head where the horn was
    head=[(58,104),(54,97),(56,90),(62,84),(70,80),(80,78),(90,80),(97,86),(98,94),(92,104)]
    shaded(head,SHELL,rim=(226,170,70,255),lift=-.12)
    for y in range(84,101):
        for x in range(72,92):
            r,g,bb,a=sp[x,y]
            if a>200 and (x-81)**2/90+(y-92)**2/60<1 and (r+g+bb<200 or (r>200 and g>200 and bb>200) or abs(r-g)<18 and abs(g-bb)<18):
                px[x,y]=(r,g,bb,a)
    # 4. mandibles: heavy serrated stag jaws, crossing at the tips
    def jaw(base,flip):
        bx,by=base;pts=[]
        for k in range(0,61):
            t=k/60
            x=bx-t*62
            y=by-flip*(math.sin(t*math.pi*.85)*15)+flip*t**2.2*17
            th=9*(1-t)**.8+1.6
            pts.append((x,y,th))
        poly=[(x,y-th) for x,y,th in pts]+[(x,y+th) for x,y,th in pts][::-1]
        shaded(poly,JAW)
        for k in (18,30,42):
            x,y,th=pts[k];s=flip
            tooth=[(x-3,y+s*(th)),(x+2,y+s*(th)),(x,y+s*(th+5))]
            d.polygon(tooth,fill=(64,32,14,255))
            d.point((round(x-1),round(y+s*(th+1))),fill=(188,132,70,255))
    jaw((60,104),-1)
    jaw((60,96),1)
    d.polygon([(62,95),(53,98),(53,104),(62,107)],fill=(40,20,12,255))
    # 5. a dusting of flour along the top of the shell and in the leg joints
    r=random.Random(11)
    for x in range(100,w):
        for y in range(h):
            if px[x,y][3]>200:
                if r.random()<.12:px[x,y+1 if y+1<h else y]=(244,234,210,255)
                break
    return b.crop(b.getbbox())
if __name__=='__main__':
    m=milljaw();m.save(A+'milljaw.webp','WEBP',quality=92,method=6);print('wrote milljaw',m.size)
