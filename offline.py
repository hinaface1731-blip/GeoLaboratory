from pathlib import Path
import mimetypes,base64,re
root=Path('dist')
def uri(s):
 return 'data:'+mimetypes.guess_type(s)[0]+';base64,'+base64.b64encode((root/s.lstrip('/')).read_bytes()).decode()
css=next(root.glob('assets/*.css')).read_text()
css=re.sub(r'url\((/[^)]+)\)',lambda m:'url('+uri(m[1])+')',css)
js=next(root.glob('assets/*.js')).read_text().replace('/block.webp',uri('block.webp'))
shared=[]
for photo in [root/'academy.webp',root/'cg.jpg',root/'minerals/granite.png',*(root/'minerals').glob('*.jpg'),*(root/'sandstone').glob('*.jpg')]:
 path='/'+photo.relative_to(root).as_posix()
 # Keep the Commons identifier separate from the embedded source URL.
 assert path in js, path
 # Reference each repeated photo once in the inline module.
 literal='`'+path+'`'
 if js.count(path)>1 and js.count(path)==js.count(literal):
  name='embeddedPhoto'+str(len(shared))
  shared.append("const "+name+"='"+uri(path)+"';")
  js=js.replace(literal,name)
 else:
  js=js.replace(path,uri(path))
js=''.join(shared)+js
html=(root/'index.html').read_text().replace('/icon.svg',uri('icon.svg'))
html=re.sub(r'<script .*?</script>',lambda m:'<script type="module">'+js+'</script>',html)
html=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',html)
tmp = Path('GeoLab.html.tmp')
tmp.write_text(html+'<!--'+Path('THIRD_PARTY_NOTICES').read_text().replace('--','—')+'-->')

tmp.replace('GeoLab.html')
