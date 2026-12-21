"""Verify local study copies. With --fetch, download missing files from publisher URLs."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile
import urllib.request

root = Path(__file__).resolve().parent
library = root.parent / "GeoLab-library"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--fetch", action="store_true")
args = parser.parse_args()
records = json.loads((root / "docs/library.json").read_text())
errors = []


def checksum(handle):
    digest = hashlib.sha256()
    for chunk in iter(lambda: handle.read(1024 ** 2), b""):
        digest.update(chunk)
    return digest.hexdigest()


for item in records:
    filename = item["name"]
    assert filename == Path(filename).name and item["url"].startswith("https://")
    target = library / filename
    try:
        if args.fetch and not target.exists():
            library.mkdir(exist_ok=True)
            with tempfile.TemporaryFile(dir=library) as tmp:
                with urllib.request.urlopen(item["url"], timeout=180) as response:
                    for part in iter(lambda: response.read(1024 ** 2), b""):
                        tmp.write(part)
                        if tmp.tell() > item["bytes"]:
                            raise ValueError("Edition or web page changed")
                tmp.seek(0)
                if checksum(tmp) != item["sha256"]:
                    raise ValueError("Source changed, review before use")
                tmp.seek(0)
                with target.open("xb") as output:
                    for part in iter(lambda: tmp.read(1024 ** 2), b""):
                        output.write(part)
        with target.open("rb") as handle:
            if checksum(handle) != item["sha256"]:
                raise ValueError("Checksum mismatch")
        print("OK", filename)
    except (OSError, ValueError) as err:
        errors.append(filename)
        print(filename, err)
if errors:
    raise SystemExit(1)
