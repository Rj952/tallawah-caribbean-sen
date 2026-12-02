"""Run: python3 tests/map.test.py — checks the map data parser offline with sample SDG API records."""
import importlib.util, pathlib
spec = importlib.util.spec_from_file_location("fm", pathlib.Path(__file__).resolve().parent.parent / "scripts" / "fetch_map_data.py")
fm = importlib.util.module_from_spec(spec); spec.loader.exec_module(fm)
recs = [
  {"geoAreaCode": "388", "geoAreaName": "Jamaica", "timePeriodStart": 2019.0, "value": "41.2", "dimensions": {"Education level": "PRIMAR", "Reporting Type": "G"}},
  {"geoAreaCode": "388", "geoAreaName": "Jamaica", "timePeriodStart": 2022.0, "value": "48.6", "dimensions": {"Education level": "PRIMAR", "Reporting Type": "G"}},
  {"geoAreaCode": "780", "geoAreaName": "Trinidad and Tobago", "timePeriodStart": 2021.0, "value": "30", "dimensions": {"Education level": "LOWSEC"}},
  {"geoAreaCode": "52", "geoAreaName": "Barbados", "timePeriodStart": 2020.0, "value": "NaN", "dimensions": {"Education level": "PRIMAR"}},
  {"geoAreaCode": "52", "geoAreaName": "Barbados", "timePeriodStart": 2020.0, "value": "130", "dimensions": {"Education level": "PRIMAR"}},
  {"geoAreaCode": "1", "geoAreaName": "World", "timePeriodStart": 2020.0, "value": "50", "dimensions": {"Other": "X"}},
]
out = fm.build(recs)
assert out["PRIMAR"]["388"] == {"v": 48.6, "y": 2022, "n": "Jamaica"}, out["PRIMAR"]
assert out["LOWSEC"]["780"]["v"] == 30.0
assert "52" not in out["PRIMAR"], "invalid values must be dropped"
assert all("1" not in lv for lv in out.values()), "records without an education level are dropped"
print("map parser tests passed")
