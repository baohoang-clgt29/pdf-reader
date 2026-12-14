const {app,BrowserWindow,Menu,dialog,session,ipcMain}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
const test=process.argv.includes('--self-test')
app.setAppUserModelId('Bao.PDFReader')
if(test) app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'reader-check-')))
let win,ready=false
const queue=[]
function files(argv,cwd) {
 return argv.filter(p=>typeof p==='string' && !p.startsWith('-') && !p.includes('\0') && /\.pdf$/i.test(p))
 .map(p=>path.resolve(cwd,p)).filter(p=>/^[a-z]:\\/i.test(p)&&!p.slice(2).includes(':'))
}
function wake(){
 if(!ready||!win||win.isDestroyed())return
 if(win.isMinimized())win.restore()
 win.show()
 win.focus()
 if(queue.length)win.webContents.send('pdf:pending')
}
const paths=files(process.argv.slice(1),process.cwd())
if(!app.requestSingleInstanceLock({paths}))app.quit()
else {
const rememberFile=require('./history.cjs')(app,ipcMain,()=>win,queue,wake)
queue.push(...paths)
app.on('second-instance',(_,argv,cwd,data)=>{
 queue.push(...files(Array.isArray(data?.paths)?data.paths:argv.slice(1),cwd))
 wake()
})
ipcMain.handle('pdf:save',async(e,name,bytes)=>{
 if(!win||e.senderFrame!==win.webContents.mainFrame)return {cancel:true}
 return require('./save.cjs')(dialog,win,name,bytes)
})
ipcMain.handle('pdf:next',async e=>{
 if(!win||e.senderFrame!==win.webContents.mainFrame)return null
 const file=queue.shift()
 if(!file)return null
 const name=path.basename(file)
 try{
  const st=await fs.promises.stat(file)
  if(!st.isFile())throw Error()
  const id=require('node:crypto').createHash('sha256').update(file.toLowerCase()).digest('hex')
  const bytes=await fs.promises.readFile(file);rememberFile(file);return {name,id,mtime:st.mtimeMs,bytes}
 }catch{return {name,error:true}}
})
app.on('window-all-closed',()=>app.quit())
app.whenReady().then(async()=>{
 Menu.setApplicationMenu(null)
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,cb)=>cb({cancel:true}))
 win=new BrowserWindow({titleBarStyle:'hidden',titleBarOverlay:{height:44,color:'#e8edf5',symbolColor:'#202633'},width:1280,height:860,minWidth:690,minHeight:490,show:false,title:'PDF Reader',icon:path.join(__dirname,'icon-512.png'),webPreferences:{preload:path.join(__dirname,"preload.cjs"),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false}})
 const wc=win.webContents
 wc.on('will-navigate',e=>e.preventDefault())
 wc.setWindowOpenHandler(({url})=>({action:url.startsWith('blob:')?'allow':'deny'}))
 wc.on('will-prevent-unload',e=>{
 if(dialog.showMessageBoxSync(win,{type:'warning',message:'Bạn còn ghi chú chưa lưu. Đóng ứng dụng và bỏ thay đổi?',buttons:['Quay lại','Bỏ thay đổi'],defaultId:0,cancelId:0})===1)e.preventDefault()
 })
 await win.loadFile(path.join(__dirname,'index.html'))
 if(!test){ready=true;wake();return}
 async function testInk(){
  const check=(ok,what)=>{if(!ok)throw Error('Ink test failed: '+what)}
  await lib()
  const sample=await PDFLib.PDFDocument.create()
  sample.addPage().drawText('PDF Reader test')
  const openSample=async(bytes,name)=>{
   await openFile(new File([bytes],name,{type:'application/pdf'}))
   for(let i=0;i<100 && !(pages[0]?.vis && pages[0].ov.width>1);i++)await new Promise(r=>setTimeout(r,50))
   check(pages[0]?.vis && pages[0].ov.width>1,'render')
   return pages[0]
  }
  const first=await openSample(await sample.save(),'test.pdf')
  const button=t=>document.querySelector('[data-t='+t+']')
  check(button('text').querySelector('path').getAttribute('d').startsWith('M4 7V4'),'T icon')
  button('text').click()
  check(tool==='text','text tool')
  button('pen').click()
  check(tool==='pen' && button('pen').querySelector('svg'),'pen tool')
  const stroke=(page,offsets)=>{
   const o=page.ov,rect=o.getBoundingClientRect()
   // Synthetic events have no OS pointer to capture.
   o.setPointerCapture=()=>{}
   try{
    for(const [type,x] of offsets)o.dispatchEvent(new PointerEvent('pointer'+type,{
     bubbles:true,pointerId:7,pointerType:'pen',clientX:rect.left+x,clientY:rect.top+100,buttons:type==='up'?0:1
    }))
   }finally{delete o.setPointerCapture}
  }
  stroke(first,[['down',70],['move',110],['move',160],['up',160]])
  const ink=first.ann.s[0]
  check(ink?.t==='p' && ink.p.length>=3 && ink.w===2,'ink points')
  const preview=document.createElement('canvas');preview.width=first.w*2;preview.height=first.h*2
  const ctx=preview.getContext('2d');paint(ctx,first,2)
  const [x,y]=ink.p[1]
  check(ctx.getImageData(Math.floor(2*x),Math.floor(2*y),1,1).data[3]===255,'opaque ink')
  undo();check(!first.ann.s.length,'undo');redo();check(first.ann.s.length===1,'redo')
  const out=await build(),parsed=await PDFLib.PDFDocument.load(out)
  check(parsed.getPage(0).node.Annots()?.size()>0,'PDF annotation')
  const restored=await openSample(out,'reopened.pdf')
  check(restored!==first && JSON.stringify(restored.ann.s[0])===JSON.stringify(ink),'reopen ink')
  button('erase').click();erase(restored,ink.p[1]);commit(restored)
  check(!restored.ann.s.length,'erase')
  return [pdf.numPages,parsed.getPageCount(),out.length,'PASS: pen, T, opacity, undo, redo, export, reopen, erase']
 }
 const info=await wc.executeJavaScript('('+testInk.toString()+')()')
 console.log(JSON.stringify(info))
 app.exit(info[0]===1&&info[1]===1?0:1)
}).catch(err=>{if(test)console.error(err);else dialog.showErrorBox('PDF Reader',err.message);app.exit(1)})
}

