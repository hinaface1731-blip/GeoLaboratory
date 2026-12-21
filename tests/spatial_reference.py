"""Geoana 0.9.0. Geometry in local E, N, down coordinates. No remanence."""
import json
from pathlib import Path
import numpy as np
from geoana.gravity import Sphere
from geoana.em.static import MagnetostaticSphere
mu=4e-7*np.pi
center=[495.,200.,270.]
coords=np.array([[0,0,0],[400,70,-80],[495,200,0],[495,300,-30],[650,200,0],[800,400,-200]],dtype=float)
cases=[]
for inc,dec in [(61,12),(-33,-95),(0,0),(90,0)]:
    i,d=np.deg2rad([inc,dec])
    field=np.array([np.sin(d)*np.cos(i),np.cos(d)*np.cos(i),np.sin(i)])*5e-5
    mag=MagnetostaticSphere(70,mu*1.052,mu,primary_field=field/mu,location=center)
    gravity=Sphere(70,920,location=center)
    # Differentiate Geoana's scalar potential on a fourth-order stencil.
    step=0.25
    def potential(p):
        return mag.potential(p,field="secondary")
    anomaly=np.array([mu*1e9*(potential(coords+2*h)-8*potential(coords+h)+8*potential(coords-h)-potential(coords-2*h))/(12*step) for h in step*np.eye(3)]).T
    # Second reference: quadrature of the surface pole density M dot normal.
    z,w=np.polynomial.legendre.leggauss(40)
    phi=np.arange(80)*2*np.pi/80
    nx=np.outer(np.sqrt(1-z*z),np.cos(phi))
    ny=np.outer(np.sqrt(1-z*z),np.sin(phi))
    normals=np.stack([nx,ny,np.broadcast_to(z[:,None],nx.shape)],axis=-1)
    moment_density=.052*field/(mu*(1+.052/3))
    charges=(normals@moment_density)*w[:,None]*(2*np.pi/80)*70**2
    quadrature=[]
    for p in coords:
        delta=p-center-70*normals
        quadrature.append(100*np.sum(delta*(charges/np.linalg.norm(delta,axis=2)**3)[:,:,None],axis=(0,1)))
    print(inc,'potential vs quadrature, nT',np.max(np.abs(anomaly-quadrature)), 'vector API vs quadrature, nT',np.max(np.abs(mag.magnetic_flux_density(coords,field='secondary')*1e9-quadrature)))
    assert np.max(np.abs(anomaly-quadrature))<1e-7
    g=gravity.gravitational_field(coords)[:,2]*1e5
    cases.append(dict(inc=inc,dec=dec,xyz=coords.tolist(),g=g.tolist(),B=anomaly.tolist()))
Path('tests/spatial.json').write_text(json.dumps(cases,indent=2))

# Infinite y-axis cylinder. Integrate over the circumference after analytical
# integration of the axial coordinate. Gravity via area quadrature.
phi=np.arange(128)*2*np.pi/128
u=np.stack([np.cos(phi),np.zeros_like(phi),np.sin(phi)],axis=-1)
d,i=np.deg2rad([12,61])
h0=5e-5/mu*np.array([np.sin(d)*np.cos(i),np.cos(d)*np.cos(i),np.sin(i)])
d,i=np.deg2rad([-80,-25])
mr=.65*np.array([np.sin(d)*np.cos(i),np.cos(d)*np.cos(i),np.sin(i)])
M=(.052*h0+mr)/(1+np.array([.026,0,.026]))
poles=u@M*70*2*np.pi/128
r,weights=np.polynomial.legendre.leggauss(32)
r=35*(r+1)
mass=(weights*35*920*r*2*np.pi/128)[:,None]
samples=[]
for p in coords:
    dist=(p-center)*[1,0,1]
    d=dist-70*u
    B=200*np.sum(d*(poles/np.sum(d*d,axis=1))[:,None],axis=0)
    d=dist-r[:,None,None]*u
    g=-2e5*6.67430e-11*np.sum(mass*d[:,:,2]/np.sum(d*d,axis=2))
    samples.append(dict(xyz=p.tolist(),B=B.tolist(),g=g))
Path('tests/cylinder.json').write_text(json.dumps(samples,indent=2))
