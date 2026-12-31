const paths={
  plus:'M12 5v14M5 12h14',arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
  enter:'M14 4h6v16h-6M3 12h12m-5-5 5 5-5 5',copy:'M9 8h11v13H9zM5 16H3V3h11v2',
  play:'M6 4v16l14-8Z',check:'M4 13l5 5L20 6',x:'M6 6l12 12M6 18 18 6',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  help:'M8 8a4 4 0 1 1 6 3.5q-2 1-2 3M12 19h.1',
  eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  people:'M2 20v-1a7 6 0 0 1 14 0v1M13 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M17 4q6 3 0 6m2 4q4 2 3 6',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
  target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v4m0 12v4M2 12h4m12 0h4M12 12h.1',
  shield:'M12 2Q7 6 3 6q0 12 9 16 9-4 9-16-4 0-9-4Z',
  crown:'M3 6l5 5 4-8 4 8 5-5-2 12H5zM6 21h12',
  link:'M10 13q3 3 6 0l4-4a4 4 0 0 0-6-6l-3 3m3 5q-3-3-6 0l-4 4a4 4 0 0 0 6 6l3-3',
  exit:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  robot:'M4 7h16v13H4zM12 7V3M10 3h4M8 12v2m8-2v2M1 12v3m22-3v3',
  bolt:'M14 2 3 14h8l-1 8 11-13h-8Z'
}
export const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
export const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const button=(a,t,i='',c='',disabled=false)=>`<button class="btn ${c}" data-a="${a}" ${disabled?'disabled':''}>${i?icon(i):''}${t}</button>`
export const dot=(a,i,t)=>`<button data-a="${a}" class="dot" aria-label="${t}">${icon(i)}</button>`
export const qr=url=>{
  const q=qrcode(0,'M');q.addData(url);q.make()
  return q.createSvgTag({cellSize:4,margin:16,scalable:true})
}
