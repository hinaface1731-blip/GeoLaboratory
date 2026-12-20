from pathlib import Path
import mimetypes,base64,re
root=Path('dist')
def uri(s):
 return 'data:'+mimetypes.guess_type(s)[0]+';base64,'+base64.b64encode((root/s.lstrip('/')).read_bytes()).decode()
css=next(root.glob('assets/*.css')).read_text()
css=re.sub(r'url\((/[^)]+)\)',lambda m:'url('+uri(m[1])+')',css)
js=next(root.glob('assets/*.js')).read_text().replace('/block.webp',uri('block.webp'))
html=(root/'index.html').read_text().replace('/icon.svg',uri('icon.svg'))
html=re.sub(r'<script .*?</script>',lambda m:'<script type="module">'+js+'</script>',html)
html=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',html)
Path('GeoLab.html').write_text(html+'<!--'+Path('THIRD_PARTY_NOTICES').read_text().replace('--','—')+'-->')
