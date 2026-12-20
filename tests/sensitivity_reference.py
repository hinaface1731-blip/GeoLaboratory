"""Generate independent five-point derivatives from SciPy quadrature."""
import json
from math import log,exp
from pathlib import Path
from ves_reference import reference

cases=[]
for array in ['W','S']:
    for model in [[100,12,450,18,42],[40,600,30,18,42]]:
        for spacing in [10,50,200]:
            expected=[]
            for j in range(5):
                def f(step):
                    m=model.copy()
                    m[j]*=exp(step)
                    return log(reference(m[:3],m[3:],spacing,array))
                d=0.001
                expected.append((f(-2*d)-8*f(-d)+8*f(d)-f(2*d))/(12*d))
            cases.append(dict(model=model,array=array,spacing=spacing,expected=expected))
Path("tests/sensitivity.json").write_text(json.dumps(cases,indent=2))
