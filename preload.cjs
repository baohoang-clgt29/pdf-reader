const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('readerInbox',{
 recent:()=>ipcRenderer.invoke('desk:recent'),
 reopen:id=>ipcRenderer.invoke('desk:reopen',id),
 manage:(id,a)=>ipcRenderer.invoke('desk:manage',id,a),
 theme:t=>ipcRenderer.invoke('desk:theme',t),
 thumbnail:(id,data)=>ipcRenderer.invoke('desk:thumbnail',id,data),
 record:async f=>{try{const p=require('electron').webUtils.getPathForFile(f);if(p)return await ipcRenderer.invoke('desk:record',p)}catch{}},
 save:(name,bytes)=>ipcRenderer.invoke('pdf:save',name,bytes),
 next:()=>ipcRenderer.invoke('pdf:next'),
 listen:callback=>{ipcRenderer.on('pdf:pending',()=>{callback()})}
})
