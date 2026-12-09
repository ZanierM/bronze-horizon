# Turn a generated 4x4 walk sheet (flat background) into a 448x448 game sheet of 112px frames.
# Usage: python3 tools/packsheet.py generated.png assets/<name>Steps.webp [--height 92] [--row 2=strip.png]
# Rows: towards viewer, right, away, down-right. Feet land on y=104 in every frame.
# --row N=strip.png swaps in a separately generated 1x4 strip for row N (1-4), sized to match.
import sys,numpy as np
from PIL import Image
BASE=104

def load(src):
  im=np.asarray(Image.open(src).convert('RGB')).astype(float)
  bg=np.median(np.concatenate([im[:8].reshape(-1,3),im[-8:].reshape(-1,3),im[:,:8].reshape(-1,3),im[:,-8:].reshape(-1,3)]),0)
  alpha=np.clip((np.sqrt(((im-bg)**2).sum(2))-28)/30,0,1)
  return im,bg,alpha

def cells(src,rows,cols):
  im,bg,alpha=load(src);h,w=im.shape[:2];out=[]
  for r in range(rows):
    for c in range(cols):
      y0,y1,x0,x1=round(r*h/rows),round((r+1)*h/rows),round(c*w/cols),round((c+1)*w/cols)
      m=alpha[y0:y1,x0:x1]>.5;ys=np.where(m.sum(1)>2)[0];xs=np.where(m.sum(0)>2)[0]
      t,b,l,rr=y0+ys[0],y0+ys[-1]+1,x0+xs[0],x0+xs[-1]+1
      sub,al=im[t:b,l:rr],alpha[t:b,l:rr]
      fg=np.where(al[...,None]>0,(sub-bg*(1-al[...,None]))/np.maximum(al[...,None],1e-3),0).clip(0,255)
      out.append(np.dstack([fg*al[...,None],al*255]))  # premultiplied
  return out

def shrink(pm,k):
  sw,sh=max(1,round(pm.shape[1]*k)),max(1,round(pm.shape[0]*k))
  sm=np.asarray(Image.fromarray(pm.round().astype('uint8')).resize((sw,sh),Image.BOX)).astype(float)
  A=sm[...,3];rgb=sm[...,:3]/np.maximum(A[...,None],1)*255
  return Image.fromarray(np.dstack([rgb,np.where(A>120,255,0)]).clip(0,255).astype('uint8'))

args=sys.argv[1:];src,dst=args[0],args[1];H=92;rows={}
i=2
while i<len(args):
  if args[i]=='--height':H=int(args[i+1])
  elif args[i]=='--row':n,f=args[i+1].split('=');rows[int(n)-1]=f
  i+=2
main=cells(src,4,4);k=H/max(c.shape[0] for c in main)
frames=[shrink(c,k) for c in main]
for r,f in rows.items():
  strip=cells(f,1,4);target=max(fr.size[1] for fr in frames[r*4:r*4+4])
  ks=target/max(c.shape[0] for c in strip)
  frames[r*4:r*4+4]=[shrink(c,ks) for c in strip]
# The game shows column 2 as the standing pose. Rotate each row's cycle (order kept) so the
# frame with the feet closest together lands there.
def stance(cell):
  M=np.asarray(cell)[...,3]>0;h=M.shape[0];xs=np.where(M[int(h*.85):].any(0))[0]
  return xs[-1]-xs[0] if len(xs) else 0
for r in range(4):
  row=frames[r*4:r*4+4];j=min(range(4),key=lambda n:stance(row[n]))
  frames[r*4:r*4+4]=[row[(j-1+n)%4] for n in range(4)]
out=Image.new('RGBA',(448,448),(0,0,0,0))
for n,cell in enumerate(frames):
  r,c=divmod(n,4);sw,sh=cell.size
  # anchor on the lower half (legs and body), so staffs and capes do not pull the figure sideways
  M=np.asarray(cell)[...,3]>0;low=M[sh//2:];cx=np.where(low)[1].mean() if low.any() else sw/2
  out.alpha_composite(cell,(c*112+round(56-cx),r*112+BASE-sh))
out.save(dst,'WEBP',lossless=True,method=6);print(dst,'scale',round(k,3))
