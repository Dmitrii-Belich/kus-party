import {connect,secret,publicId,makeCode} from './net.js'
import {admit,create,view,act,robots,validView} from './game.js'

const saveKey='kus.table.v1'
export const saved=()=>{try{return JSON.parse(sessionStorage.getItem(saveKey))}catch{return null}}
export const forget=()=>{try{sessionStorage.removeItem(saveKey)}catch{}}
export function membership(name,code,rounds,demo=false){
  const sk=secret(),host=!code, id=publicId(sk)
  const g=host?create(name,id,rounds):null
  if(demo){
    ;['Мира','Тим','Макс','Ася'].forEach((nick,i)=>{
      admit(g,'bot'+i,nick===name?nick+' 2':nick)
      g.players.at(-1).bot=true
    })
    act(g,0,{phase:'lobby',round:0,type:'start'})
    robots(g)
  }
  return {host,sk,code:code||makeCode(),name,g,demo,leader:host?id:null}
}
export function enter(s,redraw,exit){
  const {host,g,sk,demo}=s, me=publicId(sk)
  let wire,stopped=false,connections=0,last=0,waiting=null,tick,sendTimer,refreshTime=Date.now()
  const activity=new Map(),start=Date.now()
  function persist(){
    if(!demo)try{sessionStorage.setItem(saveKey,JSON.stringify({...s,time:Date.now()}))}catch{}
  }
  const api={s,v:host?view(g,0):null,busy:false,notice:'',online:demo,play,close,retry,
    absent:i=>host&&i>0&&!g.players[i].bot&&Date.now()-(activity.get(g.players[i].id)||start)>31000}
  function close(announce=true){
    if(stopped)return
    if(announce&&wire){
      if(host)wire.send(g.players.slice(1).filter(p=>!p.bot).map(p=>[p.id,{type:'end'}]))
      else if(s.leader)wire.send([[s.leader,{type:'bye'}]])
    }
    stopped=true
    clearInterval(tick);clearTimeout(sendTimer)
    if(wire)setTimeout(()=>wire.close(),150)
    forget()
  }
  function stop(reason){close(false);exit(reason)}
  function snapshot(i){return [g.players[i].id,{type:'state',v:view(g,i)}]}
  function changed(){
    robots(g);api.v=view(g,0)
    persist();redraw()
    if(!demo){
      clearTimeout(sendTimer)
      sendTimer=setTimeout(()=>wire?.send(g.players.flatMap((p,i)=>i&&!p.bot?[snapshot(i)]:[])),120)
    }
  }
  function play(action){
    if(stopped||!api.v||api.busy)return
    const a={...action,phase:api.v.phase,round:api.v.round}
    if(host){
      const other=g.players[a.seat]?.id
      if(act(g,0,a)){
        if(other&&!other.startsWith('bot'))wire?.send([[other,{type:'end'}]])
        changed()
      }
    }else if(a.type==='play'){
      waiting=a;api.busy=true;sendGuest();redraw()
    }
  }
  function sendGuest(){
    if(!wire||!connections||host)return
    if(!s.leader)wire.send([[null,{type:'hello',name:s.name}]])
    else wire.send([[s.leader,{type:'check',name:s.name,rev:api.v?.rev||0,action:waiting}]])
  }
  function incoming(id,b){
    if(stopped)return
    if(host){
      if(!['hello','check','bye'].includes(b.type))return
      const old=g.rev
      let i=g.players.findIndex(p=>p.id===id)
      if(b.type==='bye'){
        if(i>0&&g.phase==='lobby'){g.players.splice(i,1);g.rev++;changed()}
        else if(i>0){activity.set(id,1);redraw()}
        return
      }
      if(i<0){
        const reason=admit(g,id,b.name)
        if(reason){wire.send([[id,{type:'denied',reason}]]);return}
        i=g.players.length-1
      }
      const wasGone=api.absent(i)
      activity.set(id,Date.now())
      if(b.type==='check'&&b.action?.type==='play')act(g,i,b.action)
      if(g.rev!==old)changed()
      else{
        if(wasGone)redraw()
        wire.send([b.rev===g.rev&&!b.action?[id,{type:'alive'}]:snapshot(i)])
      }
    }else{
      if(s.leader&&s.leader!==id)return
      if(b.type==='denied')return stop(b.reason)
      if(b.type==='end'&&s.leader)return stop('Ведущий закрыл комнату или освободил твоё место.')
      if(b.type==='state'&&validView(b.v)&&b.v.rev>=(api.v?.rev||0)){
        s.leader=id
        api.v=b.v
        if(waiting&&(waiting.phase!==b.v.phase||waiting.round!==b.v.round||b.v.players[b.v.me].ready)){
          waiting=null;api.busy=false
        }
        persist()
      }else if(b.type!=='alive')return
      last=Date.now()
      const notify=api.notice||b.type==='state'
      api.notice='';api.online=true
      if(notify)redraw()
    }
  }
  function retry(){
    refreshTime=Date.now()
    wire?.refresh()
    api.notice='Переподключаемся…'
    redraw()
  }
  function update(n){
    connections=n
    api.online=!!n&&(host||!!last)
    api.notice=!n?'Ищем связь…':!host&&!last?'Ищем ведущего…':''
    if(n){sendGuest();if(host)changed()}
    redraw()
  }
  if(!demo){
    persist()
    connect(s,incoming,update).then(w=>{
      if(stopped)w.close()
      else wire=w
    }).catch(()=>stop('Не удалось открыть соединение. Обнови браузер и попробуй снова.'))
    let t=0
    tick=setInterval(()=>{
      t++
      const age=Date.now()-(last||start)
      if(!host&&(!last||waiting||age>17000||t%6===0))sendGuest()
      const note=!connections?'Нет связи с сетью':!host&&age>15000?'Нет ответа от ведущего. Проверь код и интернет.':''
      if(note&&api.notice!==note){api.notice=note;api.online=false;redraw()}
      if(host&&t%4===0)redraw()
      if(!host&&age>28000&&Date.now()-refreshTime>30000)retry()
    },2500)
  }
  api.wake=()=>{if(!host)sendGuest();else if(wire)changed()}
  return api
}
