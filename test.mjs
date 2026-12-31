import test from 'node:test'
import assert from 'node:assert/strict'
import {create,admit,act,view,validView,robots} from './game.js'

for(let n=3;n<=8;n++){
  test('Полная партия, игроков '+n,()=>{
    const g=create('Ведущий','host',7)
    for(let i=1;i<n;i++) assert.equal(admit(g,'id'+i,'Игрок '+i),'')
    const action=(i,type,pick)=>act(g,i,{phase:g.phase,round:g.round,type,pick})
    assert.equal(action(1,'start'),false)
    for(let r=1;r<=7;r++){
      assert(action(0,r===1?'start':'next'))
      assert.equal(g.round,r)
      assert.equal(new Set(g.players.map(p=>p.role)).size,n)
      assert.equal(g.phase,'mask')
      assert(admit(g,'intruder','Друг'))
      for(let i=0;i<n;i++){
        const v=view(g,i),p=g.players[i]
        assert(validView(v))
        assert(v.players.every((q,j)=>!q.role&&!q.vote&&(j===i||!q.mask)))
        assert.equal(g.players[p.hunter].prey,i)
        assert.notEqual(p.hunter,p.prey)
        assert(!action(i,'play',[p.role]))
        assert(action(i,'play',g.menu.filter(x=>x!==p.role).slice(0,g.decoys)))
      }
      assert.equal(g.phase,'hunt')
      for(let i=0;i<n;i++){
        const v=view(g,i),p=g.players[i]
        assert(validView(v))
        assert(v.players.every((q,j)=>!('role' in q)&&!('vote' in q)&&q.mask.includes(g.players[j].role)))
        assert(!action(i,'play',[p.prey,p.prey]))
        assert(!action(i,'play',[i,p.hunter]))
        assert(action(i,'play',[p.prey,p.hunter]))
      }
      assert.equal(g.phase,'result')
      assert(validView(view(g,0)))
      assert(g.players.every(p=>p.score===r*3))
    }
    assert(action(0,'again'));assert.equal(g.phase,'lobby')
    assert(g.players.every(p=>p.score===0))
  })
}
test('Боты доигрывают раунд и получают очки за уход от охотника',()=>{
  const g=create('Я','host',3)
  for(let i=1;i<=3;i++){admit(g,'id'+i,'Бот '+i);g.players[i].bot=true}
  act(g,0,{phase:'lobby',type:'start',round:0})
  robots(g)
  const p=g.players[0]
  act(g,0,{phase:'mask',type:'play',round:1,pick:g.menu.filter(x=>x!==p.role).slice(0,2)})
  robots(g)
  act(g,0,{phase:'hunt',type:'play',round:1,pick:[p.hunter,p.prey]})
  assert.equal(g.phase,'result')
  assert.equal(g.players[p.prey].points[2],1)
})
