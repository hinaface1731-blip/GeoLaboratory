"""Build the student distribution after pages, plates, workbook, qapbook, foundations and historybook."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
version = json.loads((root / "package.json").read_text())["version"]
tag = version.removesuffix(".0")
target = root.parent / f"GeoLab-{tag}.zip"
files = {
    name: root / name
    for name in (
        "START.txt", "GeoLab.html", "serve.py", "THIRD_PARTY_NOTICES",
        "README.md", "CITATION.cff", "CHANGELOG.md",
    )
}
for pattern in (
    "docs/*.md", "docs/library.json", "docs/screens/volume*.webp", "docs/screens/deep*.webp",
    "docs/screens/equal-mass.webp", "docs/screens/v*/*.webp",
    "examples/*.json", "examples/*.csv", "benchmarks/*",
):
    for path in sorted(root.glob(pattern)):
        if path.is_file() and not path.name.startswith("."):
            files[path.relative_to(root).as_posix()] = path

for lang in ("ru", "en"):
    for prefix in ("GeoLab", "Workbook", "GeoLab-QAPF", "Foundations", "History"):
        name = f"{prefix}-{lang}.pdf"
        files[name] = root / "dist" / "plates" / name
for video in ("GeoLab-motion-ru.mp4", "GeoLab-history-ru.mp4"):
    preview = root / "dist" / video
    if preview.is_file():
        files[preview.name] = preview
for path in files.values():
    if not path.is_file() or not path.stat().st_size:
        raise FileNotFoundError(path)

if (root / "dist/pages/index.html").read_bytes() != files["GeoLab.html"].read_bytes():
    raise ValueError("Rebuild Pages and standalone HTML together")

with ZipFile(target, "w", ZIP_DEFLATED) as archive:
    for name, path in files.items():
        archive.write(path, name)
with ZipFile(target) as archive:
    bad = archive.testzip()
    if bad:
        raise ValueError(bad)
print(target, len(files), target.stat().st_size)
