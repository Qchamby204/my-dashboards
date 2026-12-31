# Cuts each 3 by 3 icon picture into the 4 by 3 sheet the game uses (ninth cell is the weapon).
import sys,os
import numpy as np
from PIL import Image
src,out=sys.argv[1:3]
names={'fine-plate':'plate','fine-robe':'robe','fine-leather':'leather','winterglass-robe':'winterglass','sunlion-plate':'sunlion','cinder-plate':'cinder'}
rec='warrior paladin hunter rogue mage warlock priest druid shaman'.split()
S=168
# Icons are about 36 pixels wide on a phone, so the middle tones are lifted.
lift=[min(255,round(255*(1.12*(i/255)**.85))) for i in range(256)]*3
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):continue
    n=f[:-4];im=Image.open(f'{src}/{f}').convert('RGB');W=im.width;c=W/3
    sheet=Image.new('RGB',(S*4,S*3),(10,20,36))
    for t in range(9):
        x,y=t%3*c,t//3*c;cell=np.asarray(im.crop((round(x),round(y),round(x+c),round(y+c)))).astype(float).mean(2)
        # step in past white or black gutters: each edge moves until its line looks like background
        lim=int(c*.09);e=[0,0,0,0]
        for k,g in enumerate((lambda i:cell[:,i],lambda i:cell[i],lambda i:cell[:,-1-i],lambda i:cell[-1-i])):
            bad=[i for i in range(lim) if np.median(g(i))>90 or np.median(g(i))<9]
            e[k]=(bad[-1]+1 if bad else 0)+int(c*.012)
        p=max(e)+c*.025
        sheet.paste(im.crop((round(x+p),round(y+p),round(x+c-p),round(y+c-p))).resize((S,S),Image.LANCZOS).point(lift),(t%4*S,t//4*S))
        if t==0:print(n,e)
    o='recruit-'+n if n in rec else names.get(n,n)
    sheet.save(f'{out}/items-{o}.webp',quality=86,method=6)
