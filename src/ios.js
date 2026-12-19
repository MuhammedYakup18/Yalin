// Variables used by Scriptable.
// icon-color: teal; icon-glyph: leaf;
const html=__PAGE__;
const fm=FileManager.local();
const dir=fm.joinPath(fm.libraryDirectory(),"Yalin");
if(!fm.fileExists(dir)) fm.createDirectory(dir,true);
const view=new WebView();
await view.loadHTML(html);
let ended=false;
const end=view.present(true).then(()=>{ ended=true; return null; });
async function handle(message) {
 const {id,cmd,data}=message;
 let value=null,error='';
 try {
  if(cmd==='read'||cmd==='write'){
   if(!/^(prefs|cache)$/.test(data.key))throw Error("Dosya adı geçersiz");
   const file=fm.joinPath(dir,data.key+'.json');
   if(cmd==='write'){
    const tmp=file+'.tmp', prev=file+'.bak';
    fm.writeString(tmp,data.value);
    if(fm.fileExists(prev))fm.remove(prev);
    if(fm.fileExists(file))fm.move(file,prev);
    fm.move(tmp,file);
    if(fm.fileExists(prev))fm.remove(prev)
   } else {
    const src=fm.fileExists(file)?file:file+'.bak';
    value=fm.fileExists(src)?fm.readString(src):null
   }
  } else if(cmd==='get'){
   if(!/^https:\/\//i.test(data.url))throw Error("HTTPS gerekli");
   const request=new Request(data.url);
   request.timeoutInterval=18;
   request.headers={Accept:"application/rss+xml, application/atom+xml, application/xml, text/xml, */*"};
   request.onRedirect=r=>/^https:\/\//i.test(r.url)?r:null;
   value=await request.loadString();
   const status=request.response.statusCode;
   if(status<200||status>=300)throw Error('HTTP '+status);
   if(value.length>8000000)throw Error('Dosya çok büyük')
  } else if(cmd==='open'){
   if(/^https:\/\//i.test(data.url))Safari.open(data.url)
  } else if(cmd==='export'){
   await DocumentPicker.exportString(data.value,'Yalin-yedek.json')
  } else if(cmd==='import'){
   const files=await DocumentPicker.open(['public.json','public.plain-text']);
   if(!files.length)throw Error('Dosya seçilmedi');
   value=fm.readString(files[0])
  }
 }catch(e){error=String(e.message||e);value=null}
 if(!ended)await view.evaluateJavaScript('window.receive('+JSON.stringify({id,value,error})+');void 0',false)
}
while(!ended){
 const msg=await Promise.race([end,view.evaluateJavaScript('window.nextMessage(completion);void 0',true)]);
 if(!msg||ended)break;
 await handle(JSON.parse(msg))
}
await end;
Script.complete();
