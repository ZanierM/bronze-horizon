# Turn a generated single sprite (flat background) into a game prop that replaces an existing one.
# Usage: python3 tools/packprop.py generated.png assets/<name>.webp [--by-height]
# --by-height matches the old height and widens the canvas if needed (scale the prop's width % to match).
# The new art is fitted inside the old picture's footprint (same canvas, same ground line, centred),
# so every scene that places the old prop keeps working unchanged.
import sys,numpy as np
from PIL import Image
src,dst=sys.argv[1],sys.argv[2];byh='--by-height' in sys.argv
old=Image.open(dst).convert('RGBA');W,H=old.size;l,t,r,b=old.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox()
im=np.asarray(Image.open(src).convert('RGB')).astype(float)
bg=np.median(np.concatenate([im[:8].reshape(-1,3),im[-8:].reshape(-1,3),im[:,:8].reshape(-1,3),im[:,-8:].reshape(-1,3)]),0)
al=np.clip((np.sqrt(((im-bg)**2).sum(2))-28)/30,0,1);m=al>.5
ys=np.where(m.sum(1)>2)[0];xs=np.where(m.sum(0)>2)[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
sub,a=im[y0:y1,x0:x1],al[y0:y1,x0:x1]
fg=np.where(a[...,None]>0,(sub-bg*(1-a[...,None]))/np.maximum(a[...,None],1e-3),0).clip(0,255)
pm=np.dstack([fg*a[...,None],a*255]);k=(b-t)/pm.shape[0] if byh else min((r-l)/pm.shape[1],(b-t)/pm.shape[0])
sw,sh=round(pm.shape[1]*k),round(pm.shape[0]*k)
sm=np.asarray(Image.fromarray(pm.round().astype('uint8')).resize((sw,sh),Image.BOX)).astype(float)
A=sm[...,3];rgb=sm[...,:3]/np.maximum(A[...,None],1)*255
cell=Image.fromarray(np.dstack([rgb,np.where(A>120,255,0)]).clip(0,255).astype('uint8'))
W2=max(W,sw+2*min(l,W-r));out=Image.new('RGBA',(W2,H),(0,0,0,0));out.alpha_composite(cell,(round(W2/2-sw/2) if W2>W else round((l+r)/2-sw/2),b-sh))
if W2>W:print('canvas widened x%.3f: multiply the prop width by this'%(W2/W))
out.save(dst,'WEBP',lossless=True,method=6);print(dst,(W,H),'content',(sw,sh))
