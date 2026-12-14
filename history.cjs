const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
module.exports=(app,ipc,win,queue,wake)=>{
 const db=path.join(app.getPath('userData'),'pdf-recent-2.json')
 let rows=[]
 const covers=new Map()
 const valid=f=>typeof f==='string'&&/^[a-z]:\\.*\.pdf$/i.test(f)&&!f.slice(2).includes(':')
 const hash=f=>crypto.createHash('sha256').update(f.toLowerCase()).digest('hex')
 try{const data=JSON.parse(fs.readFileSync(db,'utf8'));if(Array.isArray(data))rows=data.filter(x=>valid(x?.file)&&x.id===hash(x.file)).slice(0,32)}catch{}
 function save(){
  rows.sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)||b.t-a.t)
  rows=rows.slice(0,32)
  for(const k of covers.keys())if(!rows.some(r=>r.id===k))covers.delete(k)
  try{fs.writeFileSync(db+'.new',JSON.stringify(rows));fs.renameSync(db+'.new',db)}catch{}
 }
 function add(file){
  if(!valid(file))return
  const id=hash(file),row=rows.find(r=>r.id===id)
  if(row)row.t=Date.now()
  else rows.push({file,id,t:Date.now(),pin:false})
  save();return id
 }
 const on=(name,fn)=>ipc.handle('desk:'+name,(e,...args)=>{
  if(win()&&e.senderFrame===win().webContents.mainFrame)return fn(...args)
 })
 on('theme',theme=>win().setTitleBarOverlay({color:theme==='dark'?'#191d25':theme==='black'?'#101010':'#e8edf5',symbolColor:theme==='light'?'#202633':'#f5f7fd',height:44}))
 on('recent',()=>rows.map(({id,file,t,pin})=>({id,name:path.basename(file),t,pin,cover:covers.get(id)})))
 on('record',add)
 on('reopen',id=>{const r=rows.find(r=>r.id===id);if(r){queue.push(r.file);wake()}})
 on('manage',(id,action)=>{
  const row=rows.find(r=>r.id===id);if(!row)return
  if(action==='pin')row.pin=!row.pin
  if(action==='forget')rows=rows.filter(r=>r!==row)
  save()
 })
 on('thumbnail',(id,data)=>{if(rows.some(r=>r.id===id)&&typeof data==='string'&&data.length<100000&&data.startsWith('data:image/jpeg;base64,'))covers.set(id,data)})
 return add
}
