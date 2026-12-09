# Turn a generated 4x4 walk sheet (flat background) into a 448x448 game sheet of 112px frames.
# Usage: python3 tools/packsheet.py generated.png assets/<name>Steps.webp [body height px, default 92]
# Rows: towards viewer, right, away, down-right. Feet land on y=104 in every frame.
import sys,numpy as np
from PIL import Image
src,dst=sys.argv[1],sys.argv[2];H=int(sys.argv[3]) if len(sys.argv)>3 else 92;BASE=104
im=np.asarray(Image.open(src).convert('RGB')).astype(float);h,w=im.shape[:2]
bg=np.median(np.concatenate([im[:8].reshape(-1,3),im[-8:].reshape(-1,3),im[:,:8].reshape(-1,3)]),0)
dist=np.sqrt(((im-bg)**2).sum(2))
alpha=np.clip((dist-28)/30,0,1)
cells=[];ch,cw=h/4,w/4
for r in range(4):
  for c in range(4):
    y0,y1,x0,x1=round(r*ch),round((r+1)*ch),round(c*cw),round((c+1)*cw)
    al=alpha[y0:y1,x0:x1];m=al>.5
    # keep the largest blob region: drop specks by requiring rows/cols with enough pixels
    ys=np.where(m.sum(1)>2)[0];xs=np.where(m.sum(0)>2)[0]
    cells.append((y0,x0,ys[0],ys[-1]+1,xs[0],xs[-1]+1))
tall=max(b[3]-b[2] for b in cells);k=H/tall
out=Image.new('RGBA',(448,448),(0,0,0,0))
for i,(y0,x0,t,b,l,rr) in enumerate(cells):
  r,c=divmod(i,4)
  sub=im[y0+t:y0+b,x0+l:x0+rr];al=alpha[y0+t:y0+b,x0+l:x0+rr]
  # un-mix the background from edge pixels, premultiply
  fg=np.where(al[...,None]>0,(sub-bg*(1-al[...,None]))/np.maximum(al[...,None],1e-3),0).clip(0,255)
  pm=np.dstack([fg*al[...,None],al*255])
  sw,sh=max(1,round(pm.shape[1]*k)),max(1,round(pm.shape[0]*k))
  sm=np.asarray(Image.fromarray(pm.round().astype('uint8')).resize((sw,sh),Image.BOX)).astype(float)
  A=sm[...,3];rgb=sm[...,:3]/np.maximum(A[...,None],1)*255
  cell=Image.fromarray(np.dstack([rgb,np.where(A>120,255,0)]).clip(0,255).astype('uint8'))
  # horizontal anchor: centre of mass of the lower half (legs/body), not the staff
  M=np.asarray(cell)[...,3]>0;low=M[sh//2:];cx=np.where(low)[1].mean() if low.any() else sw/2
  out.alpha_composite(cell,(c*112+round(56-cx),r*112+BASE-sh))
out.save(dst,'WEBP',lossless=True,method=6);print('scale',round(k,3),'tallest',tall)
