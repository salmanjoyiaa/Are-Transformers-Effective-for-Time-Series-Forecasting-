"""Download hourly weather for the Cholistan Desert from the Open-Meteo archive.

Saves the raw JSON answer, a cleaned CSV and a data report. Times are UTC, so there
are no clock changes and every day has 24 rows. Pakistan time is UTC+5.
Data: Open-Meteo.com (CC BY 4.0), based on ERA5 / ERA5-Land / IFS reanalysis.
Use --offline to rebuild the CSV from the saved raw file.
"""
import argparse
import json
import urllib.parse
import urllib.request
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "cholistan_open_meteo.json"
CSV = ROOT / "data" / "cholistan.csv"
REPORT = ROOT / "results" / "cholistan" / "data_report.json"
API = "https://archive-api.open-meteo.com/v1/archive"
# The target (temperature) is last because the FEDformer loader moves the target to the
# end and the DLinear loader does not. This way both models see the same column order.
COLS = ["relative_humidity_2m", "wind_speed_10m", "surface_pressure", "shortwave_radiation", "temperature_2m"]
PARAMS = {"latitude": 28.77, "longitude": 71.33, "start_date": "2020-01-01",
          "end_date": "2023-12-31", "hourly": ",".join(COLS), "timezone": "GMT"}
EXPECTED_ROWS = 35064
# Wide physical limits for a hot desert at about 100 m above sea level.
LIMITS = {"temperature_2m": (-10, 55), "relative_humidity_2m": (0, 100), "wind_speed_10m": (0, 150),
          "surface_pressure": (950, 1050), "shortwave_radiation": (0, 1200)}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--offline", action="store_true")
    if not p.parse_args().offline:
        RAW.parent.mkdir(parents=True, exist_ok=True)
        RAW.write_bytes(urllib.request.urlopen(f"{API}?{urllib.parse.urlencode(PARAMS)}", timeout=90).read())
    d = json.loads(RAW.read_text(encoding="utf-8"))
    df = pd.DataFrame(d["hourly"]).rename(columns={"time": "date"})[["date", *COLS]]
    df["date"] = pd.to_datetime(df["date"])

    full = pd.date_range("2020-01-01", "2023-12-31 23:00", freq="h")
    report = {
        "source": API, "request": PARAMS,
        "grid_latitude": d["latitude"], "grid_longitude": d["longitude"], "elevation_m": d["elevation"],
        "timezone": d["timezone"], "units": d["hourly_units"], "rows": len(df),
        "first": str(df.date.min()), "last": str(df.date.max()),
        "duplicate_times": int(df.date.duplicated().sum()), "missing_times": len(full.difference(df.date)),
        "nan_values": {c: int(df[c].isna().sum()) for c in COLS},
        "out_of_range": {c: int((~df[c].between(*LIMITS[c])).sum()) for c in COLS},
        "min": df[COLS].min().to_dict(), "max": df[COLS].max().to_dict(),
        "mean": df[COLS].mean().round(4).to_dict()}
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    problems = (len(df) != EXPECTED_ROWS or report["duplicate_times"] or report["missing_times"]
                or any(report["nan_values"].values()) or any(report["out_of_range"].values())
                or not df.date.is_monotonic_increasing)
    if problems:
        raise SystemExit("data check failed, CSV not written")
    df.to_csv(CSV, index=False, date_format="%Y-%m-%d %H:%M:%S", lineterminator="\n")
    print(f"wrote {CSV}")


if __name__ == "__main__":
    main()
