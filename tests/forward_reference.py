"""Generate teaching references. geoana 0.9.0, pygimli 1.6.1, numpy 2.5.5."""
import json
import numpy as np
import pygimli as pg
from pygimli.physics import ert
from geoana.em.tdem.simple_functions import vertical_magnetic_flux_time_deriv_horizontal_loop as transient
t = np.logspace(-5,-2,13)
tem = [dict(rho=r,a=a,values=transient(t, sigma=1/r,mu=4e-7*np.pi,radius=a,current=10).tolist())
       for r,a in [(10,100),(50,50),(200,80)]]
survey=ert.createData(np.arange(13)*10.,schemeName='wa')
world=pg.meshtools.createWorld(start=[-400,0],end=[520,-400],worldMarker=True)
rect=pg.meshtools.createRectangle(start=[45,-10],end=[75,-25],marker=2,area=0.65)
geom=world+rect
for i in range(-20,141):
    geom.createNode([i,0])
    geom.createNode([i,-0.5])
mesh=pg.meshtools.createMesh(geom,quality=33)
cases=[]
for rho in [50,200]:
    values=ert.simulate(mesh,scheme=survey,res=[[1,100.],[2,float(rho)]],verbose=False)
    cases.append(dict(rho=rho,data=[[int(a),int(m)-int(a),float(y)] for a,m,y in zip(survey['a'],survey['m'],values['rhoa'])]))
print(mesh,len(cases[0]['data']))
with open('tests/forward_reference.json','w') as f:
    json.dump(dict(tem=tem,ert=cases),f,indent=2)
