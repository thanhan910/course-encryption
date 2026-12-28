// A small DOM test double exercises the reader controller without a browser package.
// This tests state transitions, not layout, browser parsing or typography.
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { lessons, page } from '../course.js'

function start(saved = {}) {
  const nodes = new Map(), handlers={}, events={}
  function node(selector) {
    if(!nodes.has(selector)) nodes.set(selector,{
      dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){}},
      setAttribute(k,v){this[k]=v},close(){this.open=false},showModal(){this.open=true},
      focus(){},querySelector:node,offsetTop:0,offsetHeight:30,clientHeight:550,scrollTop:0
    })
    return nodes.get(selector)
  }
  const document={querySelector:node,querySelectorAll:()=>[],body:node('body'),
    documentElement:node('html'),addEventListener:(k,fn)=>handlers[k]=fn}
  const context=vm.createContext({
    document,location:{hash:''},history:{},window:{addEventListener:(k,fn)=>events[k]=fn},
    matchMedia:()=>({matches:false}),scrollTo(){},scrollY:0,clearTimeout(){},setTimeout(){},
    localStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v}
  })
  vm.runInContext(page(false,false).match(/<script>([\s\S]*?)<\/script>/)[1],context)
  const click=action=>handlers.click({target:{closest:s=>s==='button'?{dataset:{action}}:null}})
  function submit(value,answer){
    const target={id:answer?'':'ask',querySelector:()=>({value}),dataset:{answer},nextElementSibling:{},reset(){}}
    handlers.submit({preventDefault(){},target})
    return target.nextElementSibling
  }
  return {node,context,events,submit,click,handlers}
}

test('render every route, check every answer, recover from unknown route',()=>{
  const {node,context,events,submit}=start()
  for(const l of lessons()){
    context.location.hash='#'+l.id
    events.hashchange()
    const title=node('main').innerHTML.match(/<h1>(.*?)<\/h1>/)[1]
    if(l.title.includes('$')){
      assert.match(title,/<math /,l.id)
      assert.doesNotMatch(title,/\$|unsupported/,l.id)
      assert.doesNotMatch(context.document.title,/\$|\\mathbb/,l.id)
    } else assert.equal(title,l.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),l.id)
    const answer=node('main').innerHTML.match(/data-answer="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
    for (const accepted of answer.split('|')) assert.equal(submit(accepted,answer).className,'correct',l.id+' '+accepted)
    assert.equal(submit('wrong',answer).className,'retry')
  }
  context.location.hash='#missing'
  events.hashchange()
  assert.match(node('main').innerHTML,/What is a prime/)
})

test('bookmarks, completion, notes, and reading position survive a new session',async()=>{
  const stored={}
  const a=start(stored)
  a.context.location.hash='#hashes'
  a.events.hashchange()
  await a.click('done')
  await a.click('bookmark')
  await a.click('note')
  a.node('textarea').value='Why is it one-way?'
  a.node('textarea').oninput()
  a.context.scrollY=240
  a.events.pagehide()
  const b=start(stored)
  assert.match(b.node('main').innerHTML,/Hash functions/)
  assert.equal(b.node('#count').textContent,1)
  assert.equal(b.node('#bar').value,1)
  assert.equal(JSON.parse(stored['crypto-reader-1']).positions.hashes,240)
  await b.click('note')
  assert.equal(b.node('textarea').value,'Why is it one-way?')
  await b.click('done')
  assert.equal(b.node('#bar').value,0)
})

test('light mode and font choice survive a new session',async()=>{
  const stored={}
  const a=start(stored)
  assert.equal(a.node('html').dataset.mode,'dark')
  assert.equal(a.node('html').dataset.font,'serif')
  await a.click('theme')
  assert.equal(JSON.parse(stored['crypto-reader-1']).theme,'light')
  assert.equal(start(stored).node('html').dataset.mode,'light')
  const old=start({'crypto-reader-1':JSON.stringify({theme:'dark',v2:true,v3:true,done:['hashes']})})
  assert.equal(old.node('html').dataset.font,'serif')
  assert.equal(old.node('#bar').value,1)
})

test('study guide cites matching text and handles missing content',async()=>{
  const {node,submit,click}=start()
  submit('what is a nonce?')
  assert.match(node('#response').innerHTML,/href="#streams"/)
  submit('zzzzzz')
  assert.match(node('#response').innerHTML,/No matching/)
  await click('search')
  const field=node('dialog input')
  field.value='chung chi'
  field.oninput()
  assert.match(node('#matches').innerHTML,/href="#certificate"/)
})

test('all routes have unique, reachable steps and navigate in both directions',async()=>{
  const {context,events,node}=start()
  const paths=vm.runInContext('paths',context)
  assert.equal(paths.length,8)
  for(const p of paths){
    const ids=p.lessons.map(l=>l.id)
    assert.equal(new Set(ids).size,ids.length)
    vm.runInContext('state.path="'+p.id+'"',context)
    for(const [i,id] of ids.entries()){
      context.location.hash='#'+id
      events.hashchange()
      const links=Array.from(node('#pathnav').innerHTML.matchAll(/href="#([^"]+)"/g),m=>m[1])
      if(i)assert.equal(links[0],ids[i-1],id)
      if(i+1<ids.length)assert.equal(links.at(-1),ids[i+1],id)
    }
  }
})
test('detours preserve the active route and resume after reload and language switch',async()=>{
  const saved={'crypto-reader-1':JSON.stringify({path:'fix',last:'method',done:['method']})}
  const a=start(saved)
  assert.match(a.node('#pathnav').innerHTML,/href="#xfields"/)
  a.context.location.hash='#xfields'
  a.events.hashchange()
  a.context.location.hash='#bits'
  a.events.hashchange()
  await a.click('lang')
  const b=start(saved)
  assert.match(b.node('#pathnav').innerHTML,/href="#xfields">← Trở về/)
  await b.click('map')
  assert.match(b.node('#modal').innerHTML,/data-path="fix" href="#xfields">Học tiếp/)
  await b.click('review')
  assert.doesNotMatch(b.node('#response').innerHTML,/href="#primes"/)
})
test('course map, review links and topic graph refer to the correct lessons',()=>{
  const {context}=start()
  const {nodes,edges,stages}=vm.runInContext('topicMap',context)
  const parts=lessons()
  const known=new Set(nodes.map(n=>n[1]))
  assert.equal(known.size,nodes.length)
  for(const [stage,,id] of nodes) assert.equal(parseInt(parts.find(l=>l.id===id)?.part),stage,id)
  for(const [x,y] of edges) assert.ok(known.has(x)&&known.has(y),x+' → '+y)
  assert.equal(new Set(stages.flat()).size,14)
  const ids=parts.map(l=>l.id)
  for(const [id,req] of Object.entries(vm.runInContext('preparation',context))){
    assert.ok(ids.includes(id))
    for(const r of req.split(' '))assert.ok(ids.includes(r)&&ids.indexOf(r)<ids.indexOf(id),r+' → '+id)
  }
  for(const lang of ['en','vi']){
    const map=vm.runInContext("state.lang='"+lang+"';appearance();roadmap()",context)
    assert.equal(map.match(/<progress /g).length,14+1)
    assert.equal(map.match(/data-preview=/g).length,8)
    for(const [,id] of map.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),id)
  }
})
test('large counts must be exact and decimal commas work in Vietnamese',async()=>{
  const {submit,click}=start()
  assert.equal(submit('4294967295','4294967296').className,'retry')
  assert.equal(submit('1100','1101').className,'retry')
  await click('lang')
  assert.equal(submit('0,64','0.64').className,'correct')
})
test('preview is temporary until a route lecture is selected',async()=>{
  const {node,context,click,handlers}=start()
  await click('map')
  const follow=dataset=>handlers.click({preventDefault(){},target:{closest:()=>({dataset,hash:'#primes'})}})
  await follow({preview:'machine'})
  assert.match(node('#routepreview').innerHTML,/href="#registers"/)
  assert.equal(vm.runInContext('activePath().id',context),'full')
  assert.equal(node('dialog').open,true)
  await follow({path:'machine'})
  assert.equal(vm.runInContext('activePath().id',context),'machine')
  assert.equal(node('dialog').open,false)
})
