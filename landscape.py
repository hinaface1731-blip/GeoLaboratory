"""Synthetic editorial cross-section. Coordinates in image pixels only."""
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter1d
rng=np.random.default_rng(71)
W,H=2880,1160
x=np.arange(W)
def noise(n,scale):
 a=gaussian_filter1d(rng.normal(size=n),scale)
 return a/a.std()
def rough():
 return sum(noise(W,s)*s**.62 for s in (1,3,8,22,54))
im=Image.new('RGB',(W,H),'#f7f5ed')
d=ImageDraw.Draw(im)
d.ellipse((1970,123,2350,503),'#de8050')
for l,color in enumerate(['#e5dcc8','#c1c7b7','#89a399','#52796d','#29584e','#183e37']):
 y=830+40*l- (580-62*l)*np.exp(-((x-2170-l*46)/(620+12*l))**2)+rough()*(1.65-l*.2)
 y+=np.cos(x/170+l)*53
 y+=105/(1+np.exp((x-1500)/120))
 if l==2:
  y=np.interp(x,[0,790,1260,1530,1690,1810,1940,2020,2130,2210,2320,2420,2590,2880],[930,980,900,750,540,505,322,390,240,172,352,421,658,390])+rough()*1.16
  z=rough()
  for j in range(W):
   for k in range(0,680,2):
    i=int(j+.51*k+np.sin(j/36+k/53)*k*.13)
    if i>=W:break
    h=int(y[j]+k)
    if h<y[i]:continue
    shade= (y[j]-y[max(0,j-6)])*.09+z[j]*.02+rng.normal()*.13
    if h<315+abs(shade)*65+z[j]*2 and shade>-.48:c='#faf3dd'
    elif shade>.66:c='#d8d8be'
    elif shade>.18:c='#afbfaa'
    elif shade>-.3:c='#76968b'
    elif shade>-.9:c='#527669'
    else:c='#365e57'
    d.line((i,h,i+2,h+3),fill=c,width=3)
 else:
  d.polygon([(int(i),int(j)) for i,j in enumerate(y)]+[(W,H),(0,H)],fill=color)
 if l>=3:
  for i in range(0,W,3):
   h=int(y[i]+rng.uniform(0,19));s=rng.uniform(4,15)*(l-2)
   d.polygon([(i-s*.17,h+4),(i,h-s),(i+s*.17,h+4)],fill=color)
surface=972+55*np.sin(x/222)+54*np.cos(x/408)-118*np.exp(-((x-2230)/470)**2)+rough()*.26
for i in range(W):
 h=surface[i]
 for k,(dz,c) in enumerate([(0,'#153f38'),(16,'#a8835b'),(31,'#ead1a0'),(61,'#b75432'),(86,'#df9660'),(99,'#edd1a0'),(145,'#69877a'),(173,'#254f49'),(239,'#133b37')]):
  b=int(h+dz*(1+.18*np.sin(i/80)) +k*3*np.cos(i/93))
  d.line((i,b,i,H),fill=c)
  for n in range(1,6):d.point((i,b+2*n),fill='#203d34' if n==2 else c)
a=np.array(im).astype('float32')
a+=rng.normal(size=(H,W,1))*np.where(np.arange(H)[:,None,None]<100,2,5)
Image.fromarray(a.clip(0,255).astype('uint8')).save('public/landscape.webp',quality=91)
