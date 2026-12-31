export const foods=['Бургер','Пончик','Ролл','Тако','Фри','Груша','Торт','Тост']
const shuffle=items=>{
  const a=[...items]
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export const clean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069<>]/g,'').trim().slice(0,14):''
export function create(name,id,rounds){
  return {phase:'lobby',round:0,rounds,rev:1,players:[{name,id,score:0}],blocked:[]}
}
export function admit(g,id,name){
  if(g.blocked.includes(id))return 'Ведущий убрал тебя из комнаты.'
  if(g.players.some(p=>p.id===id))return ''
  if(g.phase!=='lobby')return 'Партия уже идёт. Дождись следующей игры.'
  if(g.players.length>=8)return 'Все восемь мест заняты.'
  name=clean(name)
  if(!name)return 'Нужен ник.'
  if(g.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return 'Этот ник занят. Придумай другой.'
  g.players.push({name,id,score:0})
  g.rev++
  return ''
}
function deal(g){
  const n=g.players.length, ring=shuffle(g.players.map((_,i)=>i))
  const roles=shuffle(foods.map((_,i)=>i)).slice(0,n)
  g.menu=[...roles].sort((a,b)=>a-b)
  g.decoys=Math.min(3,Math.floor(n/2))
  g.round++
  g.phase='mask'
  g.players.forEach((p,i)=>{
    const j=ring.indexOf(i)
    p.role=roles[i]
    p.prey=ring[(j+1)%n]
    p.hunter=ring[(j+n-1)%n]
    p.mask=p.vote=p.points=null
  })
}
function settle(g){
  const ps=g.players
  ps.forEach((p,i)=>{
    const hit=p.vote[0]===p.prey
    const read=p.vote[1]===p.hunter
    const hid=ps[p.hunter].vote[0]!==i
    p.points=[hit?2:0,read?1:0,hid?1:0]
    p.score+=p.points.reduce((a,b)=>a+b,0)
  })
  g.phase='result'
}
export function act(g,i,a){
  const ps=g.players,p=ps[i]
  if(!p||!a||a.round!==g.round||a.phase!==g.phase)return false
  if(i===0&&a.type==='start'&&g.phase==='lobby'&&ps.length>=3)deal(g)
  else if(i===0&&a.type==='next'&&g.phase==='result'&&g.round<g.rounds)deal(g)
  else if(i===0&&a.type==='again'&&g.phase==='result'&&g.round===g.rounds){
    g.round=0;g.phase='lobby'
    g.players=ps.map(({name,id,bot})=>({name,id,score:0,bot}))
  }else if(i===0&&a.type==='kick'&&g.phase==='lobby'&&Number.isInteger(a.seat)&&a.seat>0&&ps[a.seat]){
    g.blocked.push(ps[a.seat].id)
    ps.splice(a.seat,1)
  }else if(i===0&&a.type==='replace'&&g.phase!=='lobby'&&Number.isInteger(a.seat)&&a.seat>0&&ps[a.seat]&&!ps[a.seat].bot){
    const who=ps[a.seat]
    g.blocked.push(who.id)
    who.bot=true
    who.id='bot'+a.seat
  }else if(a.type==='play'&&Array.isArray(a.pick)){
    const v=a.pick
    if(new Set(v).size!==v.length)return false
    if(g.phase==='mask'&&!p.mask&&v.length===g.decoys&&v.every(x=>g.menu.includes(x)&&x!==p.role)){
      p.mask=shuffle([p.role,...v])
      if(ps.every(x=>x.mask))g.phase='hunt'
    }else if(g.phase==='hunt'&&!p.vote&&v.length===2&&v.every(x=>Number.isInteger(x)&&x!==i&&ps[x])){
      p.vote=[...v]
      if(ps.every(x=>x.vote))settle(g)
    }else return false
  }else return false
  g.rev++
  return true
}
export function view(g,me){
  const {rev,phase,round,rounds,menu,decoys}=g, ps=g.players, self=ps[me]
  const v={rev,phase,round,rounds,me,menu,decoys,players:ps.map((p,i)=>{
    const item={name:p.name,score:p.score,bot:!!p.bot,ready:!!(phase==='mask'?p.mask:p.vote)}
    if(phase==='hunt'||phase==='result'||me===i)item.mask=p.mask
    if(phase==='result')Object.assign(item,{role:p.role,points:p.points,vote:p.vote,prey:p.prey,hunter:p.hunter})
    return item
  })}
  if(phase!=='lobby'){
    v.role=self.role
    v.target=ps[self.prey].role
    v.danger=ps[self.hunter].role
  }
  return v
}
export function robots(g){
  if(!['mask','hunt'].includes(g.phase))return
  const phase=g.phase
  g.players.forEach((p,i)=>{
    if(!p.bot||g.phase!==phase)return
    let pick
    if(phase==='mask')pick=shuffle(g.menu.filter(r=>r!==p.role)).slice(0,g.decoys)
    else{
      const others=g.players.map((_,j)=>j).filter(j=>j!==i)
      const guess=(role,skip)=>shuffle(others.filter(j=>j!==skip&&g.players[j].mask.includes(role)))[0]??shuffle(others.filter(j=>j!==skip))[0]
      const x=guess(g.players[p.prey].role)
      pick=[x,guess(g.players[p.hunter].role,x)]
    }
    act(g,i,{phase,round:g.round,type:'play',pick})
  })
}

// A guest receives data from another browser, even when it came through an encrypted channel.
export function validView(v){
  if(!v||!['lobby','mask','hunt','result'].includes(v.phase)||!Array.isArray(v.players))return false
  const n=v.players.length
  const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
  const role=x=>int(x,7),seat=x=>int(x,n-1)
  if(!int(v.rev,1e6)||!seat(v.me)||n>8||![3,5,7].includes(v.rounds)||!int(v.round,v.rounds))return false
  if(v.phase!=='lobby'&&(![v.role,v.target,v.danger].every(role)||!Array.isArray(v.menu)
    ||v.menu.length!==n||!v.menu.every(role)||!int(v.decoys,3)))return false
  return v.players.every(p=>p&&typeof p.name==='string'&&p.name.length<=14&&int(p.score,28)
    &&(p.mask==null||Array.isArray(p.mask)&&p.mask.length<=4&&p.mask.every(role))
    &&(v.phase!=='hunt'||p.mask)
    &&(v.phase!=='result'||role(p.role)&&seat(p.prey)&&seat(p.hunter)
      &&Array.isArray(p.vote)&&p.vote.length===2&&p.vote.every(seat)
      &&Array.isArray(p.points)&&p.points.length===3&&p.points.every(x=>int(x,2))))
}
