"""Build and validate the local, bilingual teaching kit without publishing it."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
target = ROOT / "dist" / "GeoLab-preview.zip"
files = {
    name: ROOT / name for name in ("GeoLab.html", "serve.py", "THIRD_PARTY_NOTICES")
}
files["START.txt"] = ROOT / "docs/OFFLINE.md"
for prefix in ("Foundations", "GeoLab", "GeoLab-QAPF", "History", "Workbook"):
    for lang in ("ru", "en"):
        name = f"{prefix}-{lang}.pdf"
        files["PDF/" + name] = ROOT / "dist/plates" / name
for pattern in ("examples/*.json", "examples/*.csv", "examples/*.geolab",
                "docs/*.md", "docs/screens/v2/*.png", "docs/qa/*.json", "docs/qa/*.txt"):
    for path in sorted(ROOT.glob(pattern)):
        files[path.relative_to(ROOT).as_posix()] = path

for name, path in files.items():
    if not path.is_file() or path.stat().st_size == 0:
        raise ValueError(f"Missing or empty file: {path}")
    if name.endswith(".pdf") and not path.read_bytes().startswith(b"%PDF-"):
        raise ValueError(f"Invalid PDF header: {path}")
if files["GeoLab.html"].read_bytes() != (ROOT / "dist/pages/index.html").read_bytes():
    raise ValueError("Offline HTML and local Pages build differ")

temporary = target.with_suffix(".zip.tmp")
with ZipFile(temporary, "w", ZIP_DEFLATED) as archive:
    for name, path in files.items():
        archive.write(path, name)
with ZipFile(temporary) as archive:
    failed = archive.testzip()
    if failed is not None or set(archive.namelist()) != set(files):
        raise ValueError(f"Archive verification failed: {failed}")
temporary.replace(target)
print(f"Verified {len(files)} files in {target.name} ({target.stat().st_size:,} bytes)")
