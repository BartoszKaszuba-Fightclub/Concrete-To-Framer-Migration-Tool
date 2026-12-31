import sys
from fontTools.ttLib import TTFont
for p in sys.argv[1:]:
    f = TTFont(p); print("==", p.split("/")[-1])
    for r in f["name"].names:
        if r.platformID in (3,) or r.platformID==1:
            try: s = r.toUnicode()
            except Exception: continue
            print(f"  name{r.nameID}: {s[:300]}")
    o = f["OS/2"]; print("  OS/2 fsType:", o.fsType, "usWeightClass:", o.usWeightClass, "usWidthClass:", o.usWidthClass, "vendor:", o.achVendID)
    if "fvar" in f:
        for a in f["fvar"].axes: print("  axis", a.axisTag, a.minValue, a.defaultValue, a.maxValue)
        for i in f["fvar"].instances: print("  instance", f["name"].getDebugName(i.subfamilyNameID), i.coordinates)
    if "STAT" in f: print("  STAT present")
    print("  tables:", sorted(f.keys()))
