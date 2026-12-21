"""2.5D cross-check on an independently meshed faulted section."""
from pygimli.physics import ert
import pygimli as pg
import numpy as np
import json

survey=ert.createData(np.arange(13)*50.+100,schemeName='wa')
def contacts(x,side):
    xx=max(0,min(800,x))
    top=22-11*np.cos(2*np.pi*(xx-240)/530)+32*side
    return max(top,22+17*np.exp(-((xx-305)/135)**2)),top+64
world=pg.meshtools.createWorld(start=[-2400,0],end=[3200,-2500],worldMarker=True,marker=1)
# polygons with shared vertices at fault, independent of the numerical forward grid
top=[]
bed=[]
for side,(l,r) in enumerate([(0,400),(400,800)]):
    for x in range(l,r+1,4):
        roof,floor=contacts(x,side)
        top.append((x,-roof))
        bed.append((x,-floor))
def boundary(points):
    return pg.meshtools.createPolygon([(-2400,points[0][1]),*points,(3200,points[-1][1])],isClosed=False)
geom=world+boundary(top)+boundary(bed)
geom.addRegionMarker([350,-10],marker=1,area=15.)
geom.addRegionMarker([350,-52],marker=2,area=18.)
geom.addRegionMarker([350,-200],marker=3,area=600.)
for i in range(50,751,2):
    geom.createNode([i,0])
    geom.createNode([i,-0.5])
geom+=pg.meshtools.createCircle(pos=[495,-270],radius=70,nSegments=100,marker=4,area=40)
mesh=pg.meshtools.createMesh(geom,quality=33)
print(mesh,np.unique(mesh.cellMarkers()))
for z in [-10,-50,-90,-160]:
    print(z,mesh.findCell([350,z]).marker(),mesh.findCell([420,z]).marker())
def model(rho):
    values=ert.simulate(mesh,scheme=survey,res=[[1,120.],[2,93.33139093535132],[3,850.],[4,rho]],verbose=False)
    return np.array(values['rhoa']).copy()
host=model(850.)
full=model(50.)
rows=[[int(a),int(m)-int(a),float(y),float(z)] for a,m,y,z in zip(survey['a'],survey['m'],host,full)]
print(rows[0],rows[-1])
with open('tests/deep.json','w') as f: json.dump(rows,f,indent=2)
