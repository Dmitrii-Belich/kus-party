'use strict'
;(()=>{
  const $=id=>document.getElementById(id)
  const form=$('gate'),input=$('password'),btn=$('unlock'),status=$('status')
  const buf=Uint8Array.from(atob($('sealed').content.textContent),c=>c.charCodeAt(0))
  $('sealed').remove()
  const file='kus.access.v1'
  const note='Регистр не важен. Вход сохранится в этом браузере.'
  const tabOnly='Браузер не сохраняет вход. В следующий раз понадобится пароль.'
  if(location.hash.length===9)$('info').textContent='Тебя пригласили в комнату. Введи пароль игры, затем выбери ник.'
  if(!crypto.subtle){status.textContent='Открой игру по HTTPS в современном браузере.';btn.disabled=true;return}
  try{sessionStorage.removeItem('kus.unlock.v2')}catch{}
  $('show').onclick=()=>{
    input.type=input.type==='password'?'text':'password'
    $('show').setAttribute('aria-pressed',String(input.type==='text'))
    $('show').setAttribute('aria-label',input.type==='text'?'Скрыть пароль':'Показать пароль')
  }

  // Store only the non-exportable decryption key, never the entered text.
  function access(op,key){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(file,1)
      let stopped=false
      const timer=setTimeout(()=>{stopped=true;reject(Error('Storage timeout'))},3000)
      function finish(error,value){
        clearTimeout(timer)
        if(error)reject(error)
        else resolve(value)
      }
      req.onupgradeneeded=()=>req.result.createObjectStore('access')
      req.onerror=()=>finish(req.error)
      req.onsuccess=()=>{
        const db=req.result
        if(stopped){db.close();return}
        try{
          const tx=db.transaction('access',op==='read'?'readonly':'readwrite')
          const store=tx.objectStore('access')
          const action=op==='read'?store.get('key'):op==='save'?store.put(key,'key'):store.delete('key')
          tx.oncomplete=()=>finish(null,action.result)
          tx.onabort=()=>finish(tx.error||Error('Storage unavailable'))
        }catch(e){finish(e)}
        finally{db.close()}
      }
    })
  }
  let remembered=false
  window.kusForgetAccess=async()=>{
    if(remembered)await access('forget')
    location.reload()
  }
  async function enter(key,restore){
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(16,28)},key,buf.slice(28))
    const {css,js}=JSON.parse(new TextDecoder().decode(plain))
    input.value=''
    remembered=restore
    if(!restore){
      try{await access('save',key);remembered=true}catch{}
    }
    const script=document.createElement('script'),sheet=document.createElement('link')
    sheet.rel='stylesheet'
    sheet.href=URL.createObjectURL(new Blob([css.replaceAll('url(vendor/','url('+new URL('vendor/',location.href).href)],{type:'text/css'}))
    script.src=URL.createObjectURL(new Blob([js],{type:'text/javascript'}))
    script.onload=()=>{
      URL.revokeObjectURL(script.src)
      if(!remembered){
        $('toast').textContent=tabOnly
        setTimeout(()=>{if($('toast').textContent===tabOnly)$('toast').textContent=''},4400)
      }
    }
    sheet.onload=()=>{
      URL.revokeObjectURL(sheet.href)
      $('coverStyle').remove()
      form.remove()
      document.head.append(script)
    }
    document.head.append(sheet)
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(btn.disabled)return
    btn.disabled=true;status.textContent='Открываем…'
    try{
      const data=new TextEncoder().encode(input.value.trim().toLowerCase())
      const material=await crypto.subtle.importKey('raw',data,'PBKDF2',false,['deriveKey'])
      const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:buf.slice(0,16),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
      await enter(key,false)
    }catch{status.textContent='Неверный пароль. Проверь символы и попробуй ещё раз.';btn.disabled=false;input.select()}
  }
  async function restore(){
    let message=note
    try{
      const key=await access('read')
      if(key){
        try{await enter(key,true);return}
        catch{message='Введи пароль ещё раз, чтобы обновить сохранённый вход.'}
      }
    }catch{message=tabOnly}
    status.textContent=message
    btn.disabled=false
    form.hidden=false
    $('opening').remove()
  }
  restore()
})()
