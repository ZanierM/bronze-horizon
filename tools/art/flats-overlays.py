# Builds the Salt Flats channel overlays from the painted art: the strip of water in front of the pan wall, column by
# column, so the overlay follows its edges exactly. 'wet' fills it with deeper water (the north pan flooded); 'dry'
# turns it to a salt-crusted bed (drained). Both are the art's size, transparent everywhere else.
import colorsys,random
from PIL import Image,ImageFilter
art=Image.open('assets/saltmere/flats.webp').convert('RGB');W,H=art.size;px=art.load()
y0,y1=int(H*.655),int(H*.722)
water=lambda r,g,b:(lambda h,s,v:170<=h*360<=215 and s>=.10 and v>=.42)(*colorsys.rgb_to_hsv(r/255,g/255,b/255))
strip={}
for x in range(int(W*.30),W):
  ys=[y for y in range(y0,y1) if water(*px[x,y])]
  # the sluice's waterfall stays as painted
  if int(W*.495)<=x<=int(W*.56):ys=[y for y in ys if y>=int(H*.69)]
  if len(ys)>=2:strip[x]=(min(ys),max(ys))
# smooth the top and bottom edges over neighbouring columns so salt speckles don't bite into the strip
xs=sorted(strip);sm={}
for x in xs:
  near=[strip[k] for k in range(x-6,x+7) if k in strip]
  sm[x]=(sorted(t for t,_ in near)[len(near)//2],sorted(b for _,b in near)[len(near)//2])
random.seed(7)
for kind in ('wet','dry'):
  out=Image.new('RGBA',(W,H),(0,0,0,0));o=out.load()
  for x,(t,b) in sm.items():
    top=t-(2 if kind=='wet' else 0)   # flooded water rises a little up the wall's salt line
    for y in range(top,b+1):
      r,g,bb=px[x,y];L=(0.3*r+0.59*g+0.11*bb)/255;d=(y-top)/max(1,b-top)
      hh,ss,vv=colorsys.rgb_to_hsv(r/255,g/255,bb/255)
      # only the painted water, foam and salt change: plants, posts and stones stay as drawn
      if not (water(r,g,bb) or (ss<.28 and vv>.55)):continue
      if kind=='wet':
        # deeper water: darker toward the bottom, a pale glint band near the surface
        base=(44,104,140) if d>.35 else (66,134,164);k=.55+.5*L
        col=tuple(min(255,int(c*k)) for c in base)
        if d<.18 and L>.7:col=(150,205,220)
      else:
        # dry bed: packed sand with salt crust where the painted water was brightest
        # shadow under the wall at the top, salt crust along both edges, damp sand with grain in between
        n=random.uniform(-.06,.06);edge=min(y-top,b-y)
        if edge<=1 and random.random()<.6:col=(236,230,216)
        elif random.random()<.06:col=(226,220,206)
        else:
          base=(150,118,86) if d<.25 else (186,150,108) if d<.7 else (172,136,98)
          col=tuple(max(0,min(255,int(c*(1+n)))) for c in base)
      o[x,y]=col+(255,)
  out.save('assets/saltmere/flats-pan-'+kind+'.webp','WEBP',quality=90,alpha_quality=100,method=6)  # as the backgrounds
  print(kind,'strip columns',len(sm))
