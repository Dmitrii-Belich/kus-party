'use strict'
;(()=>{
  const $=id=>document.getElementById(id)
  const form=$('gate'),input=$('password'),btn=$('unlock'),status=$('status')
  const buf=Uint8Array.from(atob($('sealed').content.textContent),c=>c.charCodeAt(0))
  $('sealed').remove()
  const keyName='kus.unlock.v2'
  if(location.hash.length===9)$('info').textContent='Тебя пригласили в комнату. Введи пароль игры, затем выбери ник.'
  if(!crypto.subtle){status.textContent='Открой игру по HTTPS в современном браузере.';btn.disabled=true;return}
  $('show').onclick=()=>{
    input.type=input.type==='password'?'text':'password'
    $('show').setAttribute('aria-pressed',String(input.type==='text'))
    $('show').setAttribute('aria-label',input.type==='text'?'Скрыть пароль':'Показать пароль')
  }
  async function enter(raw){
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(16,28)},key,buf.slice(28))
    const {css,js}=JSON.parse(new TextDecoder().decode(plain))
    try{sessionStorage.setItem(keyName,JSON.stringify({k:Array.from(new Uint8Array(raw)),time:Date.now()}))}catch{}
    input.value=''
    const script=document.createElement('script'),sheet=document.createElement('link')
    sheet.rel='stylesheet'
    sheet.href=URL.createObjectURL(new Blob([css.replaceAll('url(vendor/','url('+new URL('vendor/',location.href).href)],{type:'text/css'}))
    script.src=URL.createObjectURL(new Blob([js],{type:'text/javascript'}))
    script.onload=()=>URL.revokeObjectURL(script.src)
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
      const data=new TextEncoder().encode(input.value.trim().replace(/[-\s]/g,'').toUpperCase())
      const material=await crypto.subtle.importKey('raw',data,'PBKDF2',false,['deriveBits'])
      const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:buf.slice(0,16),iterations:600000,hash:'SHA-256'},material,256)
      await enter(raw)
    }catch{status.textContent='Неверный пароль. Проверь символы и попробуй ещё раз.';btn.disabled=false;input.select()}
  }
  try{
    const cached=JSON.parse(sessionStorage.getItem(keyName))
    if(cached&&Date.now()-cached.time<6*3600000)enter(new Uint8Array(cached.k)).catch(()=>sessionStorage.removeItem(keyName))
    else sessionStorage.removeItem(keyName)
  }catch{}
})()
