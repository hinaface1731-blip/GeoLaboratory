"""Independent transfer-matrix and least-squares check. Run from the repository root."""
import json
import subprocess
import numpy as np
from scipy.optimize import least_squares

# Only observations, predictions and final fit are imported from the app.
cases = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
import {experiment,defaults,target} from './src/mt/model.ts'
console.log(JSON.stringify(['rho','phase','joint'].map(data=>{
 const {obs,fits}=experiment(target,{...defaults,data,band:"full",lambda:3})
 return {obs,data,answer:fits[0],truth:fits[2]}
})))
"""]))

for case in cases:
    f, sr, sp, rho, phase = np.array([[o[k] for k in ('f','sr','sp','rho','phase')]
                                       for o in case['obs']]).T
    w = 2*np.pi*f
    mu = 4e-7*np.pi

    def fields(r, h):
        # Propagate continuous tangential E,H to the surface, initially a downgoing wave.
        E = np.sqrt(1j*w*mu*850)
        H = np.ones_like(E)
        for R, thickness in ((r,h), (120,35)):
            Z = np.sqrt(1j*w*mu*R)
            t = Z*thickness/R
            a, b = np.cosh(t), np.sinh(t)
            E, H = a*E+b*Z*H, b*E/Z+a*H
        return E/H

    def residual(m):
        z = fields(*np.exp(m))
        a = np.log(abs(z)**2/(w*mu*rho))/sr
        b = (np.angle(z, deg=True)-phase)/sp
        err = {'rho': a, 'phase': b, 'joint': np.r_[a,b]}[case['data']]
        return np.r_[err, np.sqrt(3)*(m-np.log([4,20]))]

    ref = fields(7.6,43)
    actual = np.array([complex(p['re'],p['im']) for p in case['truth']['rows']])
    dz = np.max(abs(actual/ref-1))
    assert dz < 1e-10
    fit = least_squares(residual, np.log([90,90]), bounds=np.log([[1,4],[1000,200]]),
                        ftol=1e-12, xtol=1e-12, gtol=1e-12)
    model = case['answer']['m']
    dm = np.max(abs(np.array([model['r'],model['h']])/np.exp(fit.x)-1))
    print(case['data'], 'relative impedance error', dz, 'relative parameter difference', dm)
    assert fit.success and dm < 1e-4
    assert abs(case['answer']['score']-2*fit.cost) < 1e-6
