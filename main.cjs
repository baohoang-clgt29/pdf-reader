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
 const info=await wc.executeJavaScript("(async()=>{await lib();const doc=await PDFLib.PDFDocument.create();doc.addPage().drawText('PDF Reader test');await openFile(new File([await doc.save()],'test.pdf',{type:'application/pdf'}));await new Promise(r=>setTimeout(r,900));const out=await build();return [pdf.numPages,(await PDFLib.PDFDocument.load(out)).getPageCount(),out.length,typeof showOpenFilePicker,typeof showSaveFilePicker,document.querySelectorAll('canvas').length]})()")
 console.log(JSON.stringify(info))
 app.exit(info[0]===1&&info[1]===1?0:1)
}).catch(err=>{if(test)console.error(err);else dialog.showErrorBox('PDF Reader',err.message);app.exit(1)})
}

