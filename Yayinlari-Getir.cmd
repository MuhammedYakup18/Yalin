@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
if not exist "Yalin-secim.txt" goto missing
if not exist "%SystemRoot%\System32\curl.exe" goto unsupported
if not exist "Yayinlar" mkdir "Yayinlar"
if not exist "Yayinlar" goto failed
echo Yalin - Secilen yayinlar indiriliyor...
set /a count=0
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f11" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f11 - www.aa.com.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f11.part" "https://www.aa.com.tr/tr/rss/default?cat=bilim-teknoloji"
  if not errorlevel 1 (
    move /y "Yayinlar\f11.part" "Yayinlar\f11.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f11 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f10" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f10 - www.donanimhaber.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f10.part" "https://www.donanimhaber.com/rss/tum/"
  if not errorlevel 1 (
    move /y "Yayinlar\f10.part" "Yayinlar\f10.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f10 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f27" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f27 - webrazzi.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f27.part" "https://webrazzi.com/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f27.part" "Yayinlar\f27.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f27 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f26" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f26 - bilimgenc.tubitak.gov.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f26.part" "https://bilimgenc.tubitak.gov.tr/rss.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f26.part" "Yayinlar\f26.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f26 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f25" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f25 - evrimagaci.org
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f25.part" "https://evrimagaci.org/rss.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f25.part" "Yayinlar\f25.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f25 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f8" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f8 - www.tcmb.gov.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f8.part" "https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB%%2BTR/Bottom%%2BMenu/Diger/RSS/Veriler"
  if not errorlevel 1 (
    move /y "Yayinlar\f8.part" "Yayinlar\f8.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f8 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f12" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f12 - www.aa.com.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f12.part" "https://www.aa.com.tr/tr/rss/default?cat=ekonomi"
  if not errorlevel 1 (
    move /y "Yayinlar\f12.part" "Yayinlar\f12.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f12 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f3" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f3 - openai.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f3.part" "https://openai.com/news/rss.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f3.part" "Yayinlar\f3.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f3 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f4" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f4 - deepmind.google
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f4.part" "https://deepmind.google/blog/rss.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f4.part" "Yayinlar\f4.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f4 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f5" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f5 - huggingface.co
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f5.part" "https://huggingface.co/blog/feed.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f5.part" "Yayinlar\f5.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f5 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f14" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f14 - rss.arxiv.org
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f14.part" "https://rss.arxiv.org/rss/cs.AI"
  if not errorlevel 1 (
    move /y "Yayinlar\f14.part" "Yayinlar\f14.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f14 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f16" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f16 - www.sciencedaily.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f16.part" "https://www.sciencedaily.com/rss/computers_math/artificial_intelligence.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f16.part" "Yayinlar\f16.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f16 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f0" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f0 - www.nasa.gov
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f0.part" "https://www.nasa.gov/technology/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f0.part" "Yayinlar\f0.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f0 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f2" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f2 - www.jpl.nasa.gov
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f2.part" "https://www.jpl.nasa.gov/feeds/news/"
  if not errorlevel 1 (
    move /y "Yayinlar\f2.part" "Yayinlar\f2.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f2 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f35" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f35 - www.esa.int
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f35.part" "https://www.esa.int/rss/science.rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f35.part" "Yayinlar\f35.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f35 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f15" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f15 - www.quantamagazine.org
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f15.part" "https://www.quantamagazine.org/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f15.part" "Yayinlar\f15.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f15 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f28" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f28 - github.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f28.part" "https://github.com/ollama/ollama/releases.atom"
  if not errorlevel 1 (
    move /y "Yayinlar\f28.part" "Yayinlar\f28.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f28 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f41" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f41 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f41.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCv6jcPwFujuTIwFQ11jt1Yw"
  if not errorlevel 1 (
    move /y "Yayinlar\f41.part" "Yayinlar\f41.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f41 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f24" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f24 - www.mahfiegilmez.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f24.part" "https://www.mahfiegilmez.com/feeds/posts/default"
  if not errorlevel 1 (
    move /y "Yayinlar\f24.part" "Yayinlar\f24.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f24 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f19" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f19 - karpathy.github.io
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f19.part" "https://karpathy.github.io/feed.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f19.part" "Yayinlar\f19.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f19 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f17" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f17 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f17.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCXUPKJO5MZQN11PqgIvyuvQ"
  if not errorlevel 1 (
    move /y "Yayinlar\f17.part" "Yayinlar\f17.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f17 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f6" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f6 - simonwillison.net
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f6.part" "https://simonwillison.net/atom/everything/"
  if not errorlevel 1 (
    move /y "Yayinlar\f6.part" "Yayinlar\f6.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f6 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f40" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f40 - bsky.app
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f40.part" "https://bsky.app/profile/simonwillison.net/rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f40.part" "Yayinlar\f40.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f40 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f100" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f100 - www.webtekno.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f100.part" "https://www.webtekno.com/rss.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f100.part" "Yayinlar\f100.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f100 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f108" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f108 - shiftdelete.net
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f108.part" "https://shiftdelete.net/feed"
  if not errorlevel 1 (
    move /y "Yayinlar\f108.part" "Yayinlar\f108.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f108 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f110" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f110 - www.log.com.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f110.part" "https://www.log.com.tr/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f110.part" "Yayinlar\f110.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f110 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f114" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f114 - www.teknoblog.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f114.part" "https://www.teknoblog.com/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f114.part" "Yayinlar\f114.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f114 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f112" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f112 - teknoseyir.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f112.part" "https://teknoseyir.com/feed"
  if not errorlevel 1 (
    move /y "Yayinlar\f112.part" "Yayinlar\f112.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f112 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f101" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f101 - www.ntv.com.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f101.part" "https://www.ntv.com.tr/teknoloji.rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f101.part" "Yayinlar\f101.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f101 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f103" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f103 - www.bilimoloji.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f103.part" "https://www.bilimoloji.com/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f103.part" "Yayinlar\f103.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f103 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f102" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f102 - www.ntv.com.tr
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f102.part" "https://www.ntv.com.tr/ekonomi.rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f102.part" "Yayinlar\f102.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f102 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f104" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f104 - blog.google
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f104.part" "https://blog.google/innovation-and-ai/technology/ai/rss/"
  if not errorlevel 1 (
    move /y "Yayinlar\f104.part" "Yayinlar\f104.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f104 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f116" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f116 - techcrunch.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f116.part" "https://techcrunch.com/category/artificial-intelligence/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f116.part" "Yayinlar\f116.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f116 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f117" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f117 - www.theverge.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f117.part" "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f117.part" "Yayinlar\f117.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f117 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f118" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f118 - blogs.nvidia.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f118.part" "https://blogs.nvidia.com/feed/"
  if not errorlevel 1 (
    move /y "Yayinlar\f118.part" "Yayinlar\f118.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f118 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f119" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f119 - news.mit.edu
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f119.part" "https://news.mit.edu/rss/topic/artificial-intelligence2"
  if not errorlevel 1 (
    move /y "Yayinlar\f119.part" "Yayinlar\f119.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f119 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f120" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f120 - www.sciencedaily.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f120.part" "https://www.sciencedaily.com/rss/space_time.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f120.part" "Yayinlar\f120.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f120 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f121" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f121 - www.sciencedaily.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f121.part" "https://www.sciencedaily.com/rss/computers_math/robotics.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f121.part" "Yayinlar\f121.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f121 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f106" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f106 - www.nature.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f106.part" "https://www.nature.com/nature.rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f106.part" "Yayinlar\f106.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f106 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f105" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f105 - feeds.arstechnica.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f105.part" "https://feeds.arstechnica.com/arstechnica/technology-lab"
  if not errorlevel 1 (
    move /y "Yayinlar\f105.part" "Yayinlar\f105.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f105 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f126" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f126 - latent.space
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f126.part" "https://latent.space/feed"
  if not errorlevel 1 (
    move /y "Yayinlar\f126.part" "Yayinlar\f126.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f126 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f133" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f133 - www.ycombinator.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f133.part" "https://www.ycombinator.com/blog/rss"
  if not errorlevel 1 (
    move /y "Yayinlar\f133.part" "Yayinlar\f133.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f133 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f134" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f134 - www.fast.ai
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f134.part" "https://www.fast.ai/index.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f134.part" "Yayinlar\f134.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f134 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f122" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f122 - lilianweng.github.io
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f122.part" "https://lilianweng.github.io/index.xml"
  if not errorlevel 1 (
    move /y "Yayinlar\f122.part" "Yayinlar\f122.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f122 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f130" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f130 - www.ruder.io
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f130.part" "https://www.ruder.io/rss/"
  if not errorlevel 1 (
    move /y "Yayinlar\f130.part" "Yayinlar\f130.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f130 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f132" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f132 - martinfowler.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f132.part" "https://martinfowler.com/feed.atom"
  if not errorlevel 1 (
    move /y "Yayinlar\f132.part" "Yayinlar\f132.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f132 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f135" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f135 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f135.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCYO_jab_esuFRV4b17AJtAw"
  if not errorlevel 1 (
    move /y "Yayinlar\f135.part" "Yayinlar\f135.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f135 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f136" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f136 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f136.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCsXVk37bltHxD1rDPwtNM8Q"
  if not errorlevel 1 (
    move /y "Yayinlar\f136.part" "Yayinlar\f136.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f136 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f137" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f137 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f137.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCHnyfMqiRRG1u-2MsSQLbXA"
  if not errorlevel 1 (
    move /y "Yayinlar\f137.part" "Yayinlar\f137.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f137 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f138" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f138 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f138.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCdKG2JnvPu6mY1NDXYFfN0g"
  if not errorlevel 1 (
    move /y "Yayinlar\f138.part" "Yayinlar\f138.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f138 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f139" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f139 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f139.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCbfYPyITQ-7l4upoX8nvctg"
  if not errorlevel 1 (
    move /y "Yayinlar\f139.part" "Yayinlar\f139.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f139 indirilemedi. Eski dosya varsa korundu.
  )
)
"%SystemRoot%\System32\findstr.exe" /l /x /c:"f140" "Yalin-secim.txt" >nul
if not errorlevel 1 (
  echo f140 - www.youtube.com
  "%SystemRoot%\System32\curl.exe" -q -fsSL --proto "=https" --proto-redir "=https" --max-redirs 5 --connect-timeout 6 --max-time 18 --max-filesize 8000000 -o "Yayinlar\f140.part" "https://www.youtube.com/feeds/videos.xml?channel_id=UCfzlCWGWYyIQ0aLC5w48gBQ"
  if not errorlevel 1 (
    move /y "Yayinlar\f140.part" "Yayinlar\f140.xml" >nul && set /a count+=1 >nul
  ) else (
    echo f140 indirilemedi. Eski dosya varsa korundu.
  )
)
echo %count% dosya guncellendi.
echo Yalin.html icinde XML yukle ile Yayinlar klasorundeki XML dosyalarini sec.
goto end
:missing
echo Yalin.html - Windows ile getir - Secimi indir. Yalin-secim.txt dosyasini bu klasore koy.
goto end
:unsupported
echo Windows curl.exe bulunamadi. Yalin tarayici uzantisini kullan.
goto end
:failed
echo Klasore yazilamiyor. ZIP dosyasini ayikladigindan emin ol.
:end
pause
