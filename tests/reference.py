# scipy + external checkout of mt_inv on PYTHONPATH (see docs/REFERENCES.md)
import math
from scipy.integrate import quad
from scipy.special import j0
print(20+40*quad(lambda k:(j0(k)-j0(2*k))*2*.875/(math.exp(2*k)-.875),0,60)[0])
from mtinv.inv1d import rho_phase_1d
print(rho_phase_1d([20,300],[100],[1,100,10000]))
print(rho_phase_1d([100,10,1000],[1000,2000],[.01,1,100,10000]))
