import {food,cover} from './art.js'
import {foods,clean} from './game.js'
import {button as btn,dot,esc,icon,qr} from './ui.js'
import {enter,membership,saved,forget} from './room.js'
const root=document.querySelector('#root'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast')
const codeOf=s=>s.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8)
const invite=codeOf(location.hash.slice(1))
const base=location.href.split('#')[0].split('?')[0]
let page=invite?'join':'home',room,rounds=3,pick=[],stage='',hidden=true,mode=0,editCode=invite
let sound=true,ctx,msgTimer,nick=''
try{sound=localStorage.kusMute!=='1';nick=localStorage.kusNick||''}catch{}
const me=v=>v.players[v.me]
const showCode=s=>s.slice(0,4)+' '+s.slice(4)
const link=()=>base+'#'+room.s.code
const layout=t=>'<section class="page">'+t+'</section>'
function pop(high=false){
  if(!sound)return
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume()
    const o=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime
    o.type='sine';o.frequency.setValueAtTime(high?370:520,now)
    o.frequency.exponentialRampToValueAtTime(high?940:180,now+.085)
    v.gain.setValueAtTime(.09,now);v.gain.exponentialRampToValueAtTime(.0001,now+.14)
    o.connect(v);v.connect(ctx.destination);o.start();o.stop(now+.15)
  }catch{}
}
function note(t){toast.textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>toast.textContent='',3600)}
function dialog(t){modal.innerHTML=dot('close','x','Закрыть')+t;modal.showModal();modal.scrollTop=0}
function guide(){
  dialog(`<h2>Как играть</h2>
  <div class="guide">${food(2)}${food(0)}${food(1)}</div>
  <p>Соберитесь за столом. Один создаёт комнату, остальные сканируют QR-код камерой телефона или вводят код. Ведущий тоже играет.</p>
  <h3>1. Запомни тройку</h3><p>У всех разные роли. В центре ты, справа твоя цель, слева тот, кто охотится на тебя. Не показывай экран!</p>
  <h3>2. Запутай друзей</h3><p>Выбери приманки. На общем столе они перемешаются с твоей ролью. В каждой строке ровно один настоящий персонаж.</p>
  <h3>3. Вычисли двух игроков</h3><p>Выбери, у кого твоя цель и у кого твой охотник. Ищи персонажей в строках, исключай невозможное, обсуждай и блефуй.</p>
  <div class="scoreline">Угадал цель <b>+2</b></div><div class="scoreline">Узнал охотника <b>+1</b></div><div class="scoreline">Охотник промахнулся мимо тебя <b>+1</b></div>
  <p>После каждого раунда роли меняются. Побеждает тот, у кого больше очков. При равном счёте победу делят.</p>
  <small>Нужен интернет. Держите вкладку ведущего открытой. Обмен ходами идёт через публичные ретрансляторы Nostr. Для игры достаточно вымышленного ника.</small>
  ${btn('close','Понятно','check')}`)
}
function head(left,mid=''){
  return `<header>${left}${mid}<div class="controls">${dot('sound',sound?'sound':'mute',sound?'Выключить звук':'Включить звук')}${dot('rules','help','Как играть')}</div></header>`
}
function home(){
  return `<section class="home">${head('<span class="brand">'+icon('bolt')+' Игра для компании</span>')}
    <div class="hero"><h1 class="sr">Кусь!</h1>${cover()}
    <div class="meta"><span>${icon('people')}3–8 игроков</span><i></i><span>${icon('time')}10–15 мин</span></div></div>
    <div class="actions">${btn('create','Создать комнату','plus')}${btn('join','Войти по коду','enter','cream')}
    ${btn('demo','Попробовать с ботами','robot','text')}</div></section>`
}
function form(){
  const create=page==='create'
  return layout(head(dot('home','back','Назад'))+`<form>
    <div class="intro">${food(create?0:1)}<h2>${create?'Новая комната':'Войти в игру'}</h2></div>
    <label>Твой ник<input id="name" value="${esc(nick)}" placeholder="Например, Хрум" autocomplete="off" maxlength="14" required enterkeyhint="${create?'done':'next'}"></label>
    ${create?`<fieldset><legend>Сколько раундов?</legend><div class="row options">${[3,5,7].map(n=>`<button type="button" class="tile ${rounds===n?'on':''}" data-a="rounds" data-i="${n}">${n}</button>`).join('')}</div></fieldset>`:`<label>Код комнаты<input id="code" value="${esc(editCode)}" maxlength="9" placeholder="ABCD 2345" autocapitalize="characters" autocomplete="off" spellcheck="false" required></label>`}
    <p class="hint">${create?'Друзья войдут по QR-коду. Держи эту вкладку открытой до конца партии.':'Код есть на экране ведущего. У каждого игрока должен быть свой ник.'}</p>
    <button class="btn" type="submit">${create?'Создать комнату':'Войти в комнату'} ${icon('arrow')}</button>
  </form>`)
}
function start(data){
  if(!data.demo)nick=data.name
  if(!data.demo){
    try{localStorage.kusNick=nick}catch{}
    history.replaceState(null,'','#'+data.code)
  }
  stage='';room=enter(data,render,quit);render()
}
function quit(message=''){
  room=undefined;page='home';stage='';editCode=''
  history.replaceState(null,'',base);modal.close();render()
  if(message)note(message)
}
function lobby(v){
  const host=room.s.host
  return `<div class="panel share"><div class="qr">${qr(link())}</div><div>
    <small>Код комнаты</small><strong>${showCode(room.s.code)}</strong>
    ${btn('copy','Ссылка','copy','mini')}</div></div>
    <div class="section"><h3>За столом · ${v.players.length}/8</h3><span>${v.rounds} раунд${v.rounds===3?'а':'ов'}</span></div>
    <div class="list">${v.players.map((p,i)=>`<div class="person"><b class="num c${i}">${i+1}</b><b>${esc(p.name)}</b>${v.me===i?'<small>ты</small>':''}<em></em>${!i?icon('crown'):host?`<button aria-label="Убрать игрока" data-a="manage" data-i="${i}">${icon('x')}</button>`:''}</div>`).join('')}</div>
    <footer>${host?btn('start',v.players.length>=3?'Начать игру':v.players.length===1?'Ждём ещё двоих':'Ждём ещё одного','play','',v.players.length<3||!room.online):'<p>Ждём старта от ведущего…</p>'}</footer>`
}
function chain(v){
  if(hidden)return btn('reveal',me(v).ready?'Подсмотреть роль':'Открыть мою роль','eye','cream reveal')
  return `<button class="chain panel" data-a="reveal" aria-label="Скрыть роли">${[v.danger,v.role,v.target].map((r,i)=>`<div><small>${['Охотник','Ты','Цель'][i]}</small>${food(r)}<b>${foods[r]}</b></div>`).join(icon('arrow'))}<span>Нажми, чтобы скрыть</span></button>`
}
const total=v=>v.players.filter(p=>p.ready).length
const locked=v=>room.busy||me(v).ready
function ready(v){
  return `<div class="waiting"><h3>${room.busy?'Отправляем ход…':'Ход принят!'}</h3>
    <p>Готовы ${total(v)} из ${v.players.length}</p>
    <div class="list">${v.players.map((p,i)=>`<div class="person"><b class="num c${i}">${i+1}</b>${esc(p.name)}<em></em>${p.ready?icon('check'):'…'}</div>`).join('')}</div></div>`
}
function mask(v){
  const n=v.decoys
  return `<div class="section"><h3>${n===1?'Выбери приманку':'Выбери приманки'}</h3><b>${pick.length}/${n}</b></div>
    <p class="hint">Эти персонажи появятся рядом с твоей ролью в случайном порядке. Запутай охотника!</p>
    <div class="grid">${v.menu.filter(i=>i!==v.role).map(i=>`<button class="tile ${pick.includes(i)?'on':''}" data-a="bait" data-i="${i}" aria-pressed="${pick.includes(i)}">${food(i)}${foods[i]}</button>`).join('')}</div>
    <footer>${btn('play','Замаскироваться','check','',pick.length!==n)}</footer>`
}
function hunt(v){
 const roles=[v.target,v.danger],labels=['Цель','Охотник']
 return `<div class="tabs">${labels.map((l,i)=>`<button data-a="slot" data-i="${i}" class="tile ${mode===i?'on':''}"><small>${icon(i?'shield':'target')}${l} +${2-i}</small><b>${pick[i]!=null?esc(v.players[pick[i]].name):'Выбрать'}</b></button>`).join('')}</div>
  <p class="hint">У кого ${foods[roles[mode]]}? В каждой строке одна настоящая роль. Остальные — приманки.</p>
  <div class="list suspects">${v.players.map((p,i)=>i===v.me?'':`<button data-a="suspect" data-i="${i}" class="person ${pick.includes(i)?'picked':''}"><b>${esc(p.name)}</b><em></em>
  ${p.mask.map(r=>`<span class="${r===roles[mode]?'focus':''}" aria-label="${foods[r]}">${food(r)}</span>`).join('')}
  <i>${pick.includes(i)?icon(pick[0]===i?'target':'shield'):''}</i></button>`).join('')}</div>
  <footer>${btn('play','Кусь!','bolt','',pick[0]==null||pick[1]==null)}</footer>`
}
function result(v){
 const self=me(v),ps=v.players,final=v.round===v.rounds
 const sorted=ps.map((p,i)=>({...p,i})).sort((a,b)=>b.score-a.score)
 const winners=sorted.filter(p=>p.score===sorted[0].score)
 const name=i=>esc(ps[i].name)
 return `<div class="winner">${food(final?sorted[0].role:self.role)}
   <h2>${final?(winners.length>1?'Ничья!':winners[0].i===v.me?'Ты победил!':'Победа!'):'Итоги раунда'}</h2>
   ${final?`<p>${winners.map(w=>name(w.i)).join(' · ')} · ${sorted[0].score} очк${suffix(sorted[0].score)}</p>`:''}</div>
   <div class="panel recap">
   <div class="scoreline">${icon('target')} <div>Цель · ${name(self.prey)}<small>Твой выбор — ${name(self.vote[0])}</small></div><b>+${self.points[0]}</b></div>
   <div class="scoreline">${icon('shield')} <div>Охотник · ${name(self.hunter)}<small>Твой выбор — ${name(self.vote[1])}</small></div><b>+${self.points[1]}</b></div>
   <div class="scoreline">${icon('eye')} ${self.points[2]?'Тебя не нашли':'Тебя вычислили'} <b>+${self.points[2]}</b></div></div>
   <div class="section"><h3>Общий счёт</h3><small>За раунд / всего</small></div>
   <div class="list">${sorted.map(p=>`<div class="person">${food(p.role)}<div><b>${name(p.i)} ${p.i===v.me&&!room.s.demo?'· ты':''}</b><small>${foods[p.role]} → ${name(p.vote[0])} ${p.points[0]?'✓':'×'}</small></div><em></em><span>+${p.points.reduce((a,b)=>a+b,0)}</span><strong>${p.score}</strong></div>`).join('')}</div>
   <footer>${room.s.host?btn(final?'again':'next',final?'Сыграть ещё':'Следующий раунд','arrow'):'Ждём ведущего…'}</footer>`
}
const suffix=n=>n%100>=11&&n%100<=14?'ов':n%10===1?'о':n%10>=2&&n%10<=4?'а':'ов'
function table(){
 const v=room.v
 let bar=head(dot('leave','exit','Выйти'),`<button class="tableName" data-a="players" aria-label="Игроки и управление комнатой">${!v||v.phase==='lobby'?'Комната':(room.s.demo?'Тренировка':'Раунд')+' '+v.round+' / '+v.rounds}</button>`)
 if(room.notice)bar+=`<button class="warning" data-a="retry">${esc(room.notice)} ↻</button>`
 if(!v||(!room.online&&room.s.host&&v.phase==='lobby'&&v.players.length===1))return layout(bar+'<div class="center">'+food(1)+'<h3>Подключаемся…</h3><p>'+showCode(room.s.code)+'</p>'+btn('retry','Повторить','','text')+'</div>')
 const now=v.round+v.phase
 if(stage!==now){if(stage)pop(true);pick=[];mode=0;hidden=document.hidden||v.phase!=='hunt';stage=now;window.scrollTo(0,0)}
 if(v.phase==='lobby')return layout(bar+lobby(v))
 if(v.phase==='result')return layout(bar+result(v))
 if(room.s.host&&v.players.some((p,i)=>room.absent(i)))bar+='<button class="warning" data-a="players">Игрок без связи · Управление</button>'
 return layout(bar+`<div class="section"><b>${v.phase==='mask'?'1 · Маскировка':'2 · Охота'}</b>
 <button class="count" data-a="players">${icon('people')}${total(v)}/${v.players.length}</button></div>`+chain(v)+
 (locked(v)?ready(v):hidden?'<div class="center secret">'+food(0)+'<h3>Только для тебя</h3><p>Прикрой экран от соседей и открой свою роль.</p></div>':v.phase==='mask'?mask(v):hunt(v)))
}
function render(){
 const html=room?table():page==='home'?home():form()
 if(html!==render.prev){root.innerHTML=html;render.prev=html}
}
function roster(){
 const v=room?.v
 if(!v)return
 dialog(`<h2>За столом</h2><p>${room.s.demo?'Тренировка':showCode(room.s.code)}</p><div class="list">${v.players.map((p,i)=>`<div class="person">${esc(p.name)}${p.bot?icon('robot'):room.s.host&&room.absent(i)?' · нет связи':p.ready?icon('check'):''}<em></em>${p.score}${room.s.host&&i&&!p.bot?`<button data-a="manage" data-i="${i}">${icon('x')}</button>`:''}</div>`).join('')}</div>`+(room.s.demo?'':btn('copy','Скопировать ссылку','link')))
}
root.addEventListener('submit',e=>{
  e.preventDefault()
  const name=clean(document.querySelector('#name').value),code=page==='join'?codeOf(document.querySelector('#code').value):''
  if(!name)return note('Введи свой ник')
  if(page==='join'&&!/^[A-HJ-NP-Z2-9]{8}$/.test(code))return note('Введи восемь символов кода без 0, 1, I и O')
  start(membership(name,code,rounds))
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]')
 if(!b||b.disabled)return
 const a=b.dataset.a,i=Number(b.dataset.i),v=room?.v
 if(a!=='sound')pop()
 if(a==='close')return modal.close()
 if(a==='rules')return guide()
 if(a==='players')return roster()
 if(a==='sound'){
   sound=!sound;try{localStorage.kusMute=sound?'0':'1'}catch{}pop()
   b.innerHTML=icon(sound?'sound':'mute');b.setAttribute('aria-label',sound?'Выключить звук':'Включить звук')
   render.prev=null;return
 }
 if(a==='home'||a==='create'||a==='join'){
   page=a;history.replaceState(null,'',base)
 }else if(a==='demo')return start(membership('Ты','',3,true))
 else if(a==='rounds'){
   rounds=i;document.querySelectorAll('.options button').forEach(t=>t.classList.toggle('on',t===b));return
 }else if(a==='leave'){
   return dialog('<h2>Выйти?</h2><p>'+(room.s.host&&!room.s.demo?'Комната закроется для всех игроков.':'Текущая партия для тебя закончится.')+'</p>'+btn('yes','Выйти','exit','rose')+btn('close','Остаться','','cream'))
 }else if(a==='yes'){room.close();return quit()}
 else if(a==='copy'){
   const url=link()
   try{await navigator.clipboard.writeText(url);note('Ссылка скопирована')}
   catch{dialog('<h2>Приглашение</h2><input readonly value="'+esc(url)+'">');modal.querySelector('input').select()}
   return
 }else if(a==='retry')return room.retry()
 else if(a==='manage'){
   if(!v?.players[i])return
   modal.close()
   const kick=v.phase==='lobby'
   dialog('<h2>'+esc(v.players[i].name)+'</h2><p>'+(kick?'Убрать игрока из комнаты?':'Бот доиграет вместо этого игрока. Вернуться на это место уже не получится.')+'</p><button class="btn rose" data-a="replace" data-i="'+i+'" data-name="'+esc(v.players[i].name)+'">'+(kick?'Убрать игрока':'Заменить ботом')+'</button>'+btn('close','Отмена','','cream'));return
 }else if(a==='replace'){
   modal.close();if(v.players[i]?.name===b.dataset.name)room.play({type:v.phase==='lobby'?'kick':'replace',seat:i});return
 }else if(a==='again'&&room.s.demo){room.close();return start(membership('Ты','',3,true))}
 else if(['start','next','again'].includes(a))return room.play({type:a})
 else if(a==='reveal')hidden=!hidden
 else if(a==='bait'){
   if(pick.includes(i))pick=pick.filter(x=>x!==i)
   else {if(pick.length===v.decoys)pick.shift();pick.push(i)}
 }else if(a==='slot')mode=i
 else if(a==='suspect'){
   if(pick[mode]===i)pick[mode]=null
   else{
     if(pick[1-mode]===i)pick[1-mode]=null
     pick[mode]=i
     if(pick[1-mode]==null)mode=1-mode
   }
 }else if(a==='play'){
   hidden=true;room.play({type:'play',pick:[...pick]});return
 }
 render()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&room?.v&&['mask','hunt'].includes(room.v.phase)){hidden=true;render()}
 if(!document.hidden)room?.wake()
})
window.addEventListener('online',()=>room?.retry())
const old=saved()
if(old&&Date.now()-old.time<21600000&&(!invite||invite===old.code))start(old)
else{forget();render()}
