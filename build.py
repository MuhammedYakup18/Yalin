"""Build the unpacked extension, iPhone script and live and offline HTML versions. Python 3.9+."""
import json, shutil, re
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parent
src=root/'src'
win=root/'Windows'
ios=root/'iPhone'
win.mkdir(exist_ok=True)
ios.mkdir(exist_ok=True)
def read(n): return (src/n).read_text('utf8')
def dump(data): return json.dumps(data,ensure_ascii=False,separators=(',',':'))
sources=json.loads(read('sources.json'))
(win/'sources.js').write_text('const presets='+dump(sources)+';','utf8')
for file in ['index.html','app.js','style.css','core.js','art.js','platform.js','worker.js','icon.png']:
 shutil.copyfile(src/file,win/file)
manifest={'manifest_version':3,'name':'Yalın','description':'Seçtiğin kaynaklardan yerel ve reklamsız bir günlük bülten.','version':'1.1.0','permissions':['storage','unlimitedStorage'],'host_permissions':sorted(set('https://'+urlparse(s['url']).netloc+'/*' for s in sources)),'optional_host_permissions':['https://*/*'],'icons':{'128':'icon.png'},'action':{'default_title':'Yalın’ı aç'},'background':{'service_worker':'worker.js'},'content_security_policy':{'extension_pages':"default-src 'self'; object-src 'none'; connect-src https:; base-uri 'none'; img-src 'self' data:; form-action 'none'"}}
(win/'manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False),'utf8')
def page(flags):
 html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>')
 html=html.replace('<title>',"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>""")
 html=re.sub(r'<script src="(\w+\.js)"></script>',lambda m:'<script>'+(win/m[1]).read_text('utf8').replace('</script>',r'<\/script>')+'</script>',html)
 return html.replace('<body>','<body><script>'+flags+'</script>')
code=read('ios.js').replace('__PAGE__',dump(page('window.YALIN_IOS=true;')))
(ios/'Yalin.js').write_text(code,'utf8')
(ios/'Yalin.scriptable').write_text(dump(dict(always_run_in_app=True,icon=dict(color="teal",glyph="leaf"),name="Yalın",script=code,share_sheet_inputs=[],show_in_share_sheet=False)),'utf8')
example=read('example.json')
(root/'Yalin-Ornek.html').write_text(page('const example='+example+';'),'utf8')

live=page('window.YALIN_WEB=true;').replace("default-src 'none';", "default-src 'none'; connect-src https:;")
(root/'Yalin.html').write_text(live,'utf8')
