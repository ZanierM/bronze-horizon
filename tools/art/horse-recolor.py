# Recolours the battle horse to the Mill Pond cart horse: dark brown mane and tail instead of magenta, and a brown
# leather blanket instead of the crimson festival one (its brass trim stays). The chestnut coat is untouched.
import sys,colorsys
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA');px=im.load()
for y in range(im.height):
  for x in range(im.width):
    r,g,b,a=px[x,y]
    if a==0:continue
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255);H=h*360
    if 300<=H<352 and s>=.3:            # magenta mane and tail → the field horse's dark brown
      h2,s2,v2=19/360,min(.72,s*.95+.05),v*.58
    elif (H>=352 or H<7) and s>=.5 and v>=.28:  # crimson blanket (and the odd reddish coat shadow) → brown leather
      h2,s2,v2=21/360,min(.7,s*.85),v*.72
    elif 40<=H<60 and s>=.45 and v>=.35:  # festival gold → the field harness's darker brass
      h2,s2,v2=37/360,s*.78,v*.8
    else:continue
    r2,g2,b2=colorsys.hsv_to_rgb(h2,s2,v2);px[x,y]=(round(r2*255),round(g2*255),round(b2*255),a)
im.save(dst,'WEBP',quality=92,alpha_quality=100,method=6)  # as the other large painted sprites
