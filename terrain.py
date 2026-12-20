import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
rng=np.random.default_rng(32)
N=1800
y,x=np.mgrid[:1650,:N]/N
u=x+(y-.42)/.65
v=x-1.5*(y-.42)/.65
inside=(u>=0)&(v>=0)&(u<=1)&(v<=1)
def noise(s):
 a=gaussian_filter(rng.normal(size=x.shape),s)
 return a/a.std()
r=noise(32)*.011+noise(10)*.003+noise(3)*.0008+noise(1)*.0003
h=(.076*np.exp(-((v-.78-.1*np.cos(u*9))/.19)**2)+.028*np.sin(12*u+6*v)**2*v+r*(.13+v))*np.minimum(1,np.maximum(0,v*4))
dy,dx=np.gradient(h*N)
light=np.clip((.4+dx*.8-dy*.4)/np.sqrt(1+dx**2+dy**2),-1,1)
a=np.clip(.19+light*.6+h*3+noise(2)*.03,0,1)
top=np.array([20,50,47])+a[:,:,None]*[219,195,163]
im=np.zeros((*x.shape,4),dtype='uint8')
for j in range(N):
 i=np.where(inside[:,j])[0]
 if not len(i):continue
 b=i[-1]
 t=j/N
 z=np.arange(-200,414)/N
 d=z+.021*np.sin(t*12)+.012*np.cos(t*24)+.005*np.sin(t*38)
 cols=np.array([[78,102,78],[190,159,107],[232,210,166],[174,89,58],[228,178,125],[100,126,119],[47,80,80]])[np.searchsorted([.009,.028,.069,.101,.116,.178],d)]
 color=cols*(1 if t<.6 else .74)+(rng.normal(0,10,len(z))+6*np.sin(d*980)+5*np.sin(d*401)+3*np.cos(d*2100))[:,None]
 im[b-200:b+414,j,:3]=np.clip(color,0,255)
 im[b-200:b+414,j,3]=255
 for k in [0,1,2,3,4]:
  ids=np.maximum(0,np.rint(i-h[i,j]*N).astype(int)+k)
  im[ids,j,:3]=top[i,j]
  im[ids,j,3]=255
 im[:ids.min()-4,j]=0
Image.fromarray(im).resize((1200,1100)).save('public/block.webp',quality=93)
