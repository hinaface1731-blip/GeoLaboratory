"""Generate comparison data with phreeqpy 0.6.0 and IPhreeqc 3.7.3.
Download https://raw.githubusercontent.com/usgs-coupled/phreeqc3/v3.7.3/database/phreeqc.dat as base.dat.
"""
from phreeqpy.iphreeqc.phreeqc_dll import IPhreeqc
import json
engine=IPhreeqc()
engine.load_database('base.dat')
if engine.get_error_string():raise ValueError(engine.get_error_string())
rows=[]
for salt in [5,10,25]:
 for logp in [-4,-3.38,-3,-2.5,-2,-1.5]:
  engine.run_string(f"""
SOLUTION 1
 temp 25
 units mmol/kgw
 Na {salt}
 Cl {salt}
EQUILIBRIUM_PHASES 1
 Calcite 0 1
 CO2(g) {logp} 1
SELECTED_OUTPUT
 -reset false
 -high_precision true
 -pH true
 -totals Ca
 -molalities Ca+2 HCO3- CO3-2
 -saturation_indices Calcite
END
""")
  ph,total,ca,hco3,co3,si=engine.get_selected_output_array()[-1]
  assert abs(si)<1e-7
  rows.append(dict(salt=salt,logp=logp,pH=ph,totalCa=total*1000,freeCa=ca*1000,bicarbonate=hco3*1000,carbonate=co3*1000))
print(json.dumps(rows,indent=2))
