const fs=require('node:fs/promises')
const path=require('node:path')
const {randomUUID,createHash}=require('node:crypto')
module.exports=async function savePdf(dialog,win,name,bytes){
 if(!(bytes instanceof Uint8Array)||Buffer.from(bytes.buffer,bytes.byteOffset,Math.min(bytes.length,5)).toString()!=='%PDF-')return {error:'Dữ liệu PDF không hợp lệ.'}
 const base=String(name).replace(/\.pdf$/i,'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,155)
 const {canceled,filePath}=await dialog.showSaveDialog(win,{title:'Lưu tài liệu PDF',defaultPath:(base||'Document')+'.pdf',filters:[{name:'PDF',extensions:['pdf']}],properties:['showOverwriteConfirmation']})
 if(canceled||!filePath)return {cancel:true}
 if(!/\.pdf$/i.test(filePath))return {error:'Hãy chọn tên tệp có đuôi .pdf.'}
 const tmp=path.join(path.dirname(filePath),'.reader-'+randomUUID()+'.tmp')
 let created=false
 try{
  const f=await fs.open(tmp,'wx')
  created=true
  try{await f.writeFile(bytes);await f.sync()}finally{await f.close()}
  await fs.rename(tmp,filePath)
  return {name:path.basename(filePath),id:createHash('sha256').update(filePath.toLowerCase()).digest('hex')}
 }catch(e){
  if(created)await fs.unlink(tmp).catch(()=>{})
  return {error:e.code==='ENOSPC'?'Ổ đĩa đã đầy.':'Không ghi được PDF. Hãy kiểm tra quyền ghi hoặc chọn tên khác.'}
 }
}
