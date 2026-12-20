"""Independent integration over depth after analytically integrating x and strike."""
from scipy.integrate import quad
from math import atan
import json
from pathlib import Path

def value(x,left,right,top,bottom,rho):
    def integrand(z):
        return 2*(atan((right-x)/z)-atan((left-x)/z))
    return 6.67430e-6*rho*quad(integrand,top,bottom,epsabs=1e-11,epsrel=1e-12)[0]
cases=[]
for x in [0,110,125,130,155,200,700]:
    for z in [0,20]:
        params=[x,110,155,z,64,-450]
        cases.append([params,value(*params)])
Path("tests/prisms.json").write_text(json.dumps(cases,indent=2))
