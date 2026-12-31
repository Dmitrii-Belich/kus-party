import {generateSecretKey,getPublicKey,finalizeEvent,verifyEvent,nip44} from './vendor/nostr.js'

const endpoints=['wss://relay.primal.net','wss://relay.nostr.net']
const kind=24576
export const secret=()=>Array.from(generateSecretKey())
export const publicId=sk=>getPublicKey(new Uint8Array(sk))
export const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')

// The invitation key is used only for discovery. All moves and views are pairwise.
export async function connect({code,sk,host},receive,status){
  const key=new Uint8Array(sk), id=publicId(sk)
  const shared=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kus-1/'+code)))
  const room=getPublicKey(shared)
  const topic=room.slice(0,40), address=id.slice(0,16)
  const conversations=new Map(), seen=new Set(), links=new Map(), timers=[]
  let closed=false
  const pair=peer=>{
    if(!conversations.has(peer)){
      if(conversations.size>64) conversations.clear()
      conversations.set(peer,nip44.utils.getConversationKey(key,peer))
    }
    return conversations.get(peer)
  }
  function parse(raw){
    if(typeof raw!=='string'||raw.length>100000)return
    let body,event
    try{
      const [type,sub,e]=JSON.parse(raw)
      if(type!=='EVENT'||sub!=='table'||e.kind!==kind||e.pubkey===id||seen.has(e.id)
         ||!e.tags.some(t=>t[0]==='d'&&t[1]===topic)||Math.abs(Date.now()/1000-e.created_at)>180||!verifyEvent(e))return
      if(seen.size>512) seen.delete(seen.values().next().value)
      seen.add(e.id)
      const box=JSON.parse(e.content)
      if(host && box.hello) {
        body=JSON.parse(nip44.decrypt(box.hello,nip44.utils.getConversationKey(shared,e.pubkey)))
        if(body.type!=='hello')return
      } else {
        if(typeof box[address]!=='string')return
        body=JSON.parse(nip44.decrypt(box[address],pair(e.pubkey)))
        if(body.type==='hello')return
      }
      if(!body||body.code!==code)return
      event=e
    }catch{return}
    receive(event.pubkey,body)
  }
  function send(messages){
    if(closed||!messages.length)return
    const box={}
    for(const [to,body] of messages){
      box[to?to.slice(0,16):'hello']=nip44.encrypt(JSON.stringify({...body,code}),pair(to||room))
    }
    const e=finalizeEvent({kind,created_at:Math.floor(Date.now()/1000),tags:[['d',topic]],content:JSON.stringify(box)},key)
    const raw=JSON.stringify(['EVENT',e])
    for(const ws of links.values())if(ws.live&&ws.readyState===1) ws.send(raw)
  }
  const count=()=>[...links.values()].filter(ws=>ws.live).length
  function open(url,delay=1000){
    if(closed||links.has(url))return
    const ws=new WebSocket(url)
    links.set(url,ws)
    const timeout=setTimeout(()=>{if(!ws.live)ws.close()},9000)
    ws.onopen=()=>ws.send(JSON.stringify(['REQ','table',{kinds:[kind],'#d':[topic],limit:0}]))
    ws.onmessage=({data})=>{
      if(closed)return
      if(!ws.live && typeof data==='string' && data.includes('"EOSE"')){
        ws.live=true
        delay=1000
        status(count())
      }
      parse(data)
    }
    ws.onclose=()=>{
      clearTimeout(timeout)
      links.delete(url)
      if(closed)return
      status(count())
      timers.push(setTimeout(()=>open(url,Math.min(15000,delay*2)),delay))
    }
  }
  endpoints.forEach(url=>open(url))
  return {send,close(){closed=true; timers.forEach(clearTimeout);links.forEach(ws=>ws.close())},
    refresh(){links.forEach(ws=>ws.close())}}
}
