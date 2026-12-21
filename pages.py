"""Generate an allowlisted GitHub Pages tree, separate from the source branch."""
import pathlib,shutil,re
root=pathlib.Path('dist/pages')
root.mkdir(parents=True,exist_ok=False)
html=pathlib.Path('GeoLab.html').read_text()
if re.search(r'(?:src|href)="/|sourceMappingURL=|/workspace/|/tmp/codex-',html):
    raise ValueError("Non-portable asset or source reference")
(root/'index.html').write_text(html)
(root/'.nojekyll').touch()
shutil.copyfile('THIRD_PARTY_NOTICES',root/'licenses.txt')
