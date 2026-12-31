"""Download ETTh1 from the official ETDataset repo and verify it.

Licence of the data: CC BY-ND 4.0 (https://github.com/zhouhaoyi/ETDataset).
"""
import hashlib
import urllib.request
from pathlib import Path

COMMIT = "1d16c8f4f943005d613b5bc962e9eeb06058cf07"
URL = f"https://raw.githubusercontent.com/zhouhaoyi/ETDataset/{COMMIT}/ETT-small/ETTh1.csv"
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "ETTh1.csv"
# Hash of the file with LF line endings, so Windows and Linux agree.
SHA256 = "f18de3ad269cef59bb07b5438d79bb3042d3be49bdeecf01c1cd6d29695ee066"
ROWS = 17420


def main():
    data = urllib.request.urlopen(URL, timeout=60).read().replace(b"\r\n", b"\n")
    digest = hashlib.sha256(data).hexdigest()
    if digest != SHA256:
        raise SystemExit(f"ETTh1.csv does not match the expected file: {digest}")
    rows = len(data.strip().split(b"\n")) - 1
    if rows != ROWS:
        raise SystemExit(f"expected {ROWS} rows, got {rows}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(data)
    print(f"saved {OUT} ({rows} rows, sha256 {digest[:12]}...)")


if __name__ == "__main__":
    main()
