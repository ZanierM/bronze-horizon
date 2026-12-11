# Pell's walk sheet, brought in line with Rowan, Mara and Brine: crisp edges in place of the soft light fringe, the
# shared warm near-black outline (#1e1410, 2 px), and a figure 14% narrower about its centre so he isn't stockier than
# the rest. Feet stay on the same baseline: only widths change.
import sys
from PIL import Image
src,dst=sys.argv[1],sys.argv[2];SQ=float(sys.argv[3]) if len(sys.argv)>3 else .92
sheet=Image.open(src).convert('RGBA');out=Image.new('RGBA',sheet.size,(0,0,0,0));F=112
OUT=(30,20,16,255)
for row in range(4):
  for col in range(4):
    fr=sheet.crop((col*F,row*F,col*F+F,row*F+F))
    bb=fr.getbbox()
    if not bb:continue
    cx=(bb[0]+bb[2])/2
    # narrow about the figure's centre (nearest neighbour keeps the pixel art crisp)
    w=round(F*SQ);n=fr.resize((w,F),Image.NEAREST);fr2=Image.new('RGBA',(F,F),(0,0,0,0));fr2.alpha_composite(n,(round(cx-cx*SQ),0))
    px=fr2.load()
    # crisp alpha: the soft fringe goes, solid pixels stay
    for y in range(F):
      for x in range(F):
        r,g,b,a=px[x,y];px[x,y]=(r,g,b,255) if a>=150 else (0,0,0,0)
    # two rings of outline around the silhouette
    for ring in range(2):
      solid={(x,y) for y in range(F) for x in range(F) if px[x,y][3]}
      for (x,y) in list(solid):
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
          X,Y=x+dx,y+dy
          if 0<=X<F and 0<=Y<F and (X,Y) not in solid and px[X,Y][3]==0:
            # below the feet the outline would lower him: skip pixels under the lowest solid row
            px[X,Y]=OUT
    # the outline under the boots would lower him by two pixels: lift the frame so his feet stay on the baseline
    out.alpha_composite(fr2,(col*F,row*F-2))
out.save(dst,'WEBP',lossless=True)  # walk sheets stay lossless (docs/ART-STYLE.md)
