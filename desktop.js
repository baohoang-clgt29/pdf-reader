(()=>{
const os=matchMedia('(prefers-color-scheme:dark)')
const desk=$('#desk'),slot=$('#slot'),box=$('#dtabs'),panel=$('#cfg')
const make=(id,title,icon,fn)=>{
 const btn=el('button','db');btn.id=id;btn.title=title;btn.ariaLabel=title;btn.innerHTML=IC[icon]||'+';btn.onclick=fn;desk.append(btn);return btn
}
make('newDoc','Mở thêm PDF','',openDialog)
make('layoutBtn','Đổi hướng tab','tabs',()=>{cfg.layout=cfg.layout==='vertical'?'horizontal':'vertical';setTabs(true);applyCfg()})
make('settings20','Cài đặt','gear',()=>$('#cfgb').click())
$('#open2').innerHTML=IC.open+' Mở PDF <kbd>Ctrl O</kbd>'
for(const [pane,title,icon] of [['tocl','Mục lục','list'],['thl','Hình thu nhỏ','fitp'],['bml','Dấu trang','mark']]){
 const b=el('button','ib');b.title=title;b.ariaLabel=title;b.innerHTML=IC[icon];b.dataset.pane=pane
 b.onclick=()=>{const side=$('#side');if(!side.hidden&&!$('#'+pane).hidden){$('#toc').click();return}if(side.hidden)$('#toc').click();document.querySelector('[data-p="'+pane+'"]').click()}
 $('#rail20').append(b)
}
const intro=$('#hero .intro')
intro.append($('#open2'))
$('#hero').append($('#mascotWrap'))
const section=(s,before)=>panel.insertBefore(el('div','sect',s),before)
function option(id,label,items){
 const row=el('label','row',label),select=el('select');select.id='opt-'+id
 for(const [key,value] of Object.entries(items))select.add(new Option(value,key))
 select.onchange=()=>{cfg[id]=select.value;applyCfg()}
 row.append(select);panel.insertBefore(row,$('#c-tone').parentElement)
}
$('#c-theme').add(new Option('Theo Windows','auto'))
section('Diện mạo',$('#c-theme').parentElement)
option('accent','Màu nhấn',{blue:'Xanh lam',jade:'Ngọc bích',violet:'Tím',orange:'Cam đất'})
option('layout','Vị trí tab',{horizontal:'Ngang',vertical:'Dọc'})
section('Đọc tài liệu',$('#c-tone').parentElement)
panel.querySelector('dl').insertAdjacentHTML('afterbegin','<dt>Ctrl+W</dt><dd>Đóng tab</dd><dt>F1</dt><dd>Trợ giúp nhanh</dd>')
window.syncDesktop=()=>{
 const root=document.documentElement
 const theme=cfg.theme==='auto'?(os.matches?'dark':'light'):cfg.theme
 const dark=theme!=='light'
 root.dataset.theme=theme
 const colors={blue:['#2563eb','#86b6ff'],jade:['#047857','#55dfb6'],violet:['#7044ce','#c4a4ff'],orange:['#af4613','#ffb67e']}
 root.style.setProperty('--acc',(colors[cfg.accent]||colors.blue)[+dark]);root.style.setProperty('--on',dark?'#101827':'white')
 window.readerInbox?.theme?.(theme)
 const v=cfg.layout==='vertical'
 $('#opt-layout').value=v?'vertical':'horizontal';$('#opt-accent').value=cfg.accent||'blue'
 document.body.classList.toggle('vertical',v)
 if(v)$('#wrap').insertBefore(box,$('#rszTabs'));else slot.append(box)
 box.setAttribute('aria-orientation',v?'vertical':'horizontal')
 $('#layoutBtn').title=v?'Chuyển sang tab ngang':'Chuyển sang tab dọc'
 $('#caption').textContent=v||box.hidden?(name||''):''
 updateOverlays()
}
os.addEventListener('change',syncDesktop)
$('#slot').addEventListener('wheel',e=>{if(box.scrollWidth>box.clientWidth){box.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})
const zoom=$('#scaleRange');zoom.oninput=()=>setScale(zoom.value/100)
$('#zoomLess').onclick=()=>$('#zo').click();$('#zoomMore').onclick=()=>$('#zi').click()

const preview=$('#preview20')
let wait
function dismiss(){clearTimeout(wait);preview.hidden=true}
box.addEventListener('pointerover',e=>{
 const d=e.target.closest('.dt');if(!d||d.contains(e.relatedTarget))return
 dismiss()
 wait=setTimeout(()=>{
  const t=T.find(t=>t.id===Number(d.dataset.tid));if(!t||!d.isConnected)return
  preview.replaceChildren()
  if(t.cover){let im=new Image();im.src=t.cover;preview.append(im)}
  preview.append(el('strong','',t.name),el('div','','Trang '+(t===tab?curPage():t.page||1)+' / '+t.total+(t.dirty?' · Chưa lưu':'')))
  preview.hidden=false;const r=d.getBoundingClientRect()
  preview.style.left=Math.min(innerWidth-200,cfg.layout==='vertical'?r.right+8:r.left)+'px'
  preview.style.top=Math.min(innerHeight-preview.offsetHeight-6,cfg.layout==='vertical'?r.top:r.bottom+6)+'px'
 },420)
})
box.addEventListener('pointerout',e=>{if(!e.target.closest('.dt')?.contains(e.relatedTarget))dismiss()})
for(const ev of ['pointerdown','keydown','blur'])window.addEventListener(ev,dismiss,true)
const selbar=$('#sel20')
function clear(){selbar.hidden=true}
document.addEventListener('selectionchange',()=>{
 const s=getSelection()
 if(tool!=='hand'||!s.rangeCount||s.isCollapsed||!s.anchorNode?.parentElement?.closest('.txl')||!s.toString().trim())return clear()
 const r=s.getRangeAt(0).getBoundingClientRect()
 selbar.hidden=false
 selbar.style.left=Math.max(8,Math.min(innerWidth-selbar.offsetWidth-8,r.left+r.width/2-selbar.offsetWidth/2))+'px'
 selbar.style.top=(r.top>115?r.top-selbar.offsetHeight-7:r.bottom+5)+'px'
})
sc.addEventListener('scroll',clear);selbar.onmousedown=e=>e.preventDefault()
$('#copy20').onclick=async()=>{const ok=await copyText(getSelection().toString());clear();toast(ok?'Đã sao chép':'Không thể sao chép')}
$('#highlight20').onclick=()=>{const g=getSelection();if(!g.rangeCount)return;const rg=g.getRangeAt(0);let made=0
 for(const p of pages){
 if(!p.vis)continue
 const list=textRects(rg,p.txl).map(r=>{const a=xy({clientX:r.left,clientY:r.top},p),z=xy({clientX:r.right,clientY:r.bottom},p);return [Math.min(a[0],z[0]),Math.min(a[1],z[1]),Math.abs(a[0]-z[0]),Math.abs(a[1]-z[1])]})
 if(list.length){p.ann.s.push({t:'r',c:cols.hl,r:list});draw(p);commit(p);made++}
 }
 g.removeAllRanges();clear();if(made)mark()
}
window.cover20=(p)=>{
 if(!tab||!p.cv.width||p.cv.width<3||tab.cover||pages[p.i]!==p)return
 const c=document.createElement('canvas');c.width=156;c.height=Math.max(1,Math.min(220,Math.round(156*p.cv.height/p.cv.width)))
 c.getContext('2d').drawImage(p.cv,0,0,c.width,c.height);tab.cover=c.toDataURL('image/jpeg',.75)
 if(!curPwd&&tab.diskId)window.readerInbox?.thumbnail?.(tab.diskId,tab.cover)
}
window.recent20=async()=>{
 const list=await window.readerInbox?.recent?.()||[]
 const handles=await recGet()
 const rows=list.concat(handles.filter(h=>!list.some(x=>x.name===h.name)))
 const target=$('#recent');target.replaceChildren(el('div','rh','Tài liệu gần đây'))
 if(!rows.length)target.append(el('div','note','Các tệp bạn mở trên máy sẽ xuất hiện ở đây.'))
 for(const row of rows){
  const line=el('div','recline'),cover=el('div','cover','PDF')
  if(row.cover){const img=new Image();img.src=row.cover;cover.replaceChildren(img)}
  const btn=fileBtn(row.name,()=>row.id?readerInbox.reopen(row.id):openHandle(row.handle,row.name))
  const pg=positions()['doc:'+row.id]?.p
  btn.append(el('small','',(pg>1?'Trang '+pg+' · ':'')+relTime(row.t)));line.append(cover,btn)
  if(row.id){
   const pin=el('button','pin',row.pin?'★':'☆');pin.title=row.pin?'Bỏ ghim':'Ghim tài liệu';pin.ariaLabel=pin.title
   pin.onclick=async()=>{await readerInbox.manage(row.id,'pin');recent20()}
   const del=el('button','','×');del.title='Xóa khỏi danh sách gần đây';del.ariaLabel=del.title
   del.onclick=async()=>{await readerInbox.manage(row.id,'forget');if(handles.some(h=>h.name===row.name))await recDel(row.name);recent20()};line.append(pin,del)
  }
  target.append(line)
 }
}
syncDesktop();recent20()
})()
