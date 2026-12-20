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
manifest={'manifest_version':3,'name':'Yalın','description':'Seçtiğin kaynaklardan yerel ve reklamsız bir günlük bülten.','version':'1.2.0','permissions':['storage','unlimitedStorage'],'host_permissions':sorted(set('https://'+urlparse(s['url']).netloc+'/*' for s in sources)),'optional_host_permissions':['https://*/*'],'icons':{'128':'icon.png'},'action':{'default_title':'Yalın’ı aç'},'background':{'service_worker':'worker.js'},'content_security_policy':{'extension_pages':"default-src 'self'; object-src 'none'; connect-src https:; base-uri 'none'; img-src 'self' data:; form-action 'none'"}}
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

archive=dump(json.loads(read('archive.json'))).replace('<',r'\u003c')
live=page('window.YALIN_WEB=true;window.YALIN_ARCHIVE='+archive+';').replace("default-src 'none';", "default-src 'none'; connect-src https:;")
(root/'Yalin.html').write_text(live,'utf8')

# Windows helper. The selection file is a list of IDs, never executable code.
# Keep all network targets and output paths fixed at build time.
lines = [r'@echo off', 'setlocal DisableDelayedExpansion', r'cd /d "%~dp0" || exit /b 1',
         'if not exist "Yalin-secim.txt" goto missing',
         r'if not exist "%SystemRoot%\System32\curl.exe" goto unsupported',
         'if not exist "Yayinlar" mkdir "Yayinlar"',
         'if not exist "Yayinlar" goto failed',
         'echo Yalin - Secilen yayinlar indiriliyor...',
         'set /a count=0']
for source in sources:
    key, url = source['id'], source['url']
    if not re.fullmatch(r'f[0-9]+',key) or not re.fullmatch(r'https://[A-Za-z0-9._/?%+=:-]+',url):
        raise ValueError("Invalid preset for Windows downloader")
    lines.extend([rf'"%SystemRoot%\System32\findstr.exe" /l /x /c:"{key}" "Yalin-secim.txt" >nul',
                  'if not errorlevel 1 (',
                  f'  echo {key} - {urlparse(url).hostname}',
                  rf'  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\{key}.part" "{url.replace("%","%%")}"',
                  '  if not errorlevel 1 (',
                  rf'    move /y "Yayinlar\{key}.part" "Yayinlar\{key}.xml" >nul && set /a count+=1 >nul',
                  '  ) else (',
                  f'    echo {key} indirilemedi. Eski dosya varsa korundu.',
                  '  )',
                  ')'])
lines.extend(['echo %count% dosya guncellendi.','echo Yalin.html icinde XML yukle ile Yayinlar klasorundeki XML dosyalarini sec.',
              'goto end',':missing','echo Yalin.html - Windows ile getir - Secimi indir. Yalin-secim.txt dosyasini bu klasore koy.',
              'goto end',':unsupported','echo Windows curl.exe bulunamadi. Yalin tarayici uzantisini kullan.',
              'goto end',':failed','echo Klasore yazilamiyor. ZIP dosyasini ayikladigindan emin ol.',':end','pause'])
(root/'Yayinlari-Getir.cmd').write_bytes(('\r\n'.join(lines)+'\r\n').encode('ascii'))
