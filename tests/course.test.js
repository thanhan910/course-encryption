import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'
import { library } from '../reference/build.js'
import { lessons, page, read, root, enhanced } from '../course.js'

const course = lessons()
// Load the same KaTeX and markdown-it bundles the reader inlines.
function renderer(withLibs) {
  const context = vm.createContext({})
  context.window = context
  if (withLibs) for (const lib of ['katex/dist/katex.min.js','markdown-it/dist/markdown-it.min.js'])
    vm.runInContext(readFileSync(root+'node_modules/'+lib,'utf8'), context)
  return vm.runInContext(['render','crypto','labs.vi','labs'].map(f=>read('src/'+f+'.js')).join('\n')+
    '\n;({setLang:l=>{uiLang=l}, labWords, labText, labHtml, render, math, flow, labs, control, sha256, hmac, aesStates, utf8, hex, base64, unbase64, enigma, vigenere, egcd, inverseMod, powMod, millerRabin, isPrime, orderMod, curveAdd, curveMul, gfMul, paillierEncrypt, paillierDecrypt, lweDecrypt, hostMatches, nfsBits, certificate, certificateElements})', context)
}
const api = renderer(enhanced)
const portable = renderer(false)
const same = (a,b) => assert.equal(JSON.stringify(a),JSON.stringify(b))

test('all lectures are addressable, internally linked and complete',()=>{
  const ids = new Set(course.map(l=>l.id))
  assert.equal(ids.size,course.length)
  assert.ok(course.length>=75, 'expected at least 75 lectures, got '+course.length)
  assert.equal(new Set(course.map(l=>l.part)).size,14)
  const experiments = new Set()
  let diagrams=0
  for(const {id,title,vi,body,goal,level} of course) {
    assert.match(id,/^[a-z-]+$/)
    assert.ok(goal && title && vi && body.length>1200,id)
    assert.match(level,/^(Established|Proved here|Standard|Current|Open question)$/,id)
    const html=api.render(body)
    assert.doesNotMatch(html,/unsupported|katex-error|undefined|:::|```|\$\$/,id)
    const practice=html.match(/class="practice"/g)?.length||0
    assert.ok(practice>=2,id+' needs a check and an exercise')
    assert.equal(html.match(/Worked solution/g)?.length,practice,id)
    assert.ok(html.includes('data-answer='),id+' needs a quick check')
    assert.ok(html.includes(enhanced?'class="katex"':'<math '),id)
    for(const [,ref] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(ref),id+' → '+ref)
    for(const [,name] of html.matchAll(/data-lab="([^"]+)"/g)) experiments.add(name)
    diagrams += body.match(/```mermaid/g)?.length || 0
  }
  same([...experiments].sort(),Object.keys(api.labs).sort())
  assert.ok(diagrams>=24,'diagrams '+diagrams)
})

test('the built page is self-contained and its scripts compile',()=>{
  for (const full of [false, ...(enhanced?[true]:[])]) {
    const html=page(false, full)
    assert.doesNotMatch(html,/<(?:script|link)[^>]+(?:src|href)="(?!data:)/)
    for (const [,css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) assert.doesNotMatch(css,/url\((?!data:)/)
    const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    assert.equal(scripts.length, full?4:1)
    for (const [,code] of scripts) new vm.Script(code)
  }
})

test('math, diagrams and fenced code are encoded',()=>{
  assert.match(portable.math('\\frac{1}{2}'),/<mfrac>/)
  assert.match(api.math('\\unknowncommand{'),/unsupported/)
  assert.match(api.render('| a | b |\n|---|---|\n| 1 | $x$ |'),/<table>.*<td>/s)
  assert.match(api.render('```bash\nls -l  # list\n```'),/tok-c/)
  assert.match(api.flow('flowchart TD\nA[Left] --> B[Right]'),/<svg/)
  assert.doesNotMatch(api.render('```html\n<script>bad()</script>\n```'),/<script>/)
  assert.doesNotMatch(api.render('<img src=x>'),/<img/)
})

test('hash, MAC and cipher labs agree with OpenSSL',()=>{
  for(const s of ['','abc','é'.repeat(70),'x'.repeat(55),'x'.repeat(56),'x'.repeat(64)]) {
    const b=Buffer.from(s)
    assert.equal(api.hex(api.utf8(s)),b.toString('hex'))
    assert.equal(api.base64(api.utf8(s)),b.toString('base64'))
    assert.equal(api.hex(api.sha256(b)),crypto.createHash('sha256').update(b).digest('hex'))
    for(const key of ['k','k'.repeat(80)]) assert.equal(api.hex(api.hmac(Buffer.from(key),b)),crypto.createHmac('sha256',key).update(b).digest('hex'))
  }
  for(let i=0;i<20;i++){
    const key=crypto.randomBytes(16), block=crypto.randomBytes(16)
    const c=crypto.createCipheriv('aes-128-ecb',key,null).setAutoPadding(false)
    assert.equal(api.hex(api.aesStates([...block],[...key])[10]),c.update(block,null,'hex'))
  }
})

test('number theory, curve and classical labs compute known values',()=>{
  assert.equal(api.gfMul(0x57,0x83),0xc1)
  assert.equal(api.inverseMod(17,3120),2753)
  assert.equal(api.powMod(65,17,3233),2790)
  for(let n=5;n<2100;n+=2) if(api.isPrime(n)) for(const a of [2,3,5,7]) if(n>a) assert.ok(api.millerRabin(n,a).passes,n+' base '+a)
  assert.equal(api.millerRabin(561,2).passes,false)
  assert.equal(api.millerRabin(2047,2).passes,true)
  assert.equal(api.orderMod(2,21),6)
  assert.equal(api.curveMul(19,[5,1],2,17),null)
  same(api.curveMul(18,[5,1],2,17),[5,16])
  assert.equal(api.enigma('AAAAA',[0,0,0]),'BDZGO')
  assert.equal(api.enigma(api.enigma('ATTACKATDAWN',[3,16,21]),[3,16,21]),'ATTACKATDAWN')
  assert.equal(api.vigenere('ATTACKATDAWN','LEMON'),'LXFOPVEFRNHR')
  for(let a=0;a<=70;a+=7) for(let b=0;b<=70;b+=5) assert.equal(api.paillierDecrypt(api.paillierEncrypt(a,7)*api.paillierEncrypt(b,17)%143**2),a+b)
  assert.ok(Math.abs(api.nfsBits(2048)-110)<1 && Math.abs(api.nfsBits(3072)-132)<1)
  for(const bit of [0,1]) assert.equal(api.lweDecrypt(bit,3).bit,bit)
})

test('the certificate lab holds a real certificate',()=>{
  const cert=new crypto.X509Certificate(Buffer.from(api.certificate))
  assert.match(cert.subject,/www\.example\.test/)
  assert.ok(cert.verify(cert.publicKey))
  assert.equal(api.certificateElements.length,66)
})

test('host names match as browsers match them',()=>{
  for(const [p,h,ok] of [['example.com','EXAMPLE.com',true],['*.example.com','a.example.com',true],['*.example.com','example.com',false],
    ['*.example.com','a.b.example.com',false],['*.example.com','.example.com',false]]) assert.equal(api.hostMatches(p,h),ok,p+' '+h)
})

test('labs accept every extreme and escape typed text',()=>{
  for(const [id,[,params,draw]] of Object.entries(api.labs)){
    const options=params.map(p=>Array.isArray(p)?[p[1],p[2],p[3]]:p.options?p.options.map(String):[p.value,'','<i>x'])
    const visit=values=>{
      if(values.length<params.length) return options[values.length].forEach(v=>visit([...values,v]))
      const [html,message]=draw(...values)
      assert.doesNotMatch(html+message,/NaN|undefined|Infinity/,id+' '+values)
      assert.doesNotMatch(html,/<i>x/i,id+' '+values)
    }
    visit([])
    for(const p of params) assert.match(api.control(p),/<label>/)
  }
})

// A Vietnamese edition may be added lecture by lecture in lectures/vi/. Each one must mirror its English version.
test('translated lectures match their English version',()=>{
  const shape = body => ({
    math: (body.match(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/g)||[]).length,
    labs: [...body.matchAll(/```lab\n(\w+)/g)].map(m=>m[1]).join(),
    diagrams: (body.match(/```mermaid/g)||[]).length,
    callouts: (body.match(/^:::\w+/gm)||[]).length
  })
  for (const l of course) {
    assert.ok(l.tr?.vi,l.id+' has no Vietnamese edition')
    same(shape(l.tr.vi.body),shape(l.body))
    const html=api.render(l.tr.vi.body)
    assert.doesNotMatch(html,/unsupported|katex-error|undefined|:::|```|\$\$/,l.id)
    same([...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).sort(),[...api.render(l.body).matchAll(/href="([^"]+)"/g)].map(m=>m[1]).sort())
  }
})

test('labs are fully translated',()=>{
  const plain=/^([a-zA-Z]( mod \d+)?|[A-Z]{3}|\d+)$/, english=/\b(the|is|are|of|and|with|gives|not|bytes|bits|years?|days?|after|from|needs?)\b/i
  api.setLang('vi')
  for(const [id,[title,params,draw]] of Object.entries(api.labs)){
    const labels=[title,...params.flatMap(p=>Array.isArray(p)?[p[0]]:p.options?[p.select,...p.options.map(String)]:[p.text])]
    for(const l of labels) assert.ok(plain.test(l)||Object.hasOwn(api.labWords,l),id+': '+l)
    const options=params.map(p=>Array.isArray(p)?[...new Set([p[1],p[2],p[3],...(p[2]-p[1]<30?Array.from({length:Math.floor((p[2]-p[1])/(p[4]||1))+1},(_,i)=>+(p[1]+i*(p[4]||1)).toFixed(6)):[])])].slice(0,params.length>2?6:40):p.options?p.options.map(String):[p.value,''])
    const visit=values=>{
      if(values.length<params.length) return options[values.length].forEach(v=>visit([...values,v]))
      const [html,message]=draw(...values)
      // Typed text and tool messages in parentheses stay as they are.
      const shown=[...params.flatMap(p=>p.text?[p.value,p.value.toUpperCase()]:[]),/\b[A-Z]{3}\b/g].reduce((s,typed)=>s.replaceAll(typed,''),api.labHtml(html).replace(/aria-label="([^"]*)"/g,'>$1<').replace(/<[^>]+>/g,' | ')+' | '+api.labText(message)).replace(/“[^”]*”/g,'').replace(/\((?:ok|unable|self-signed|certificate|hostname)[^)]*\)/g,'').replace(/subject alternative name/g,'')
      assert.doesNotMatch(shown,english,id+' '+values+': '+shown.slice(0,1500))
    }
    visit([])
  }
  api.setLang('en')
})

test('sampling assumptions and the two TLS connections are independent',()=>{
  const sample=api.labs.sampling[2], proxy=api.labs.proxy[2]
  assert.match(sample(4,'Independent')[0],/68.4%/)
  assert.match(sample(4,'Sticky')[0],/25.0%/)
  const edge='shop.example.test', origin='app.internal.test'
  assert.match(proxy(edge,edge,'Trusted')[0],/Wrong name/)
  assert.match(proxy(edge,origin,'Missing')[0],/Unknown issuer/)
  assert.match(proxy(origin,origin,'Trusted')[0],/Skipped/)
  assert.equal(proxy(edge,origin,'Trusted')[0].match(/>OK</g).length,2)
})

test('worked examples agree with the interactive results',()=>{
  const draw=id=>api.labs[id][2]
  assert.match(draw('tiles')(15,4)[0],/15 = 3 × 4 \+ 3/)
  assert.match(draw('carry')(200,100)[1],/300 = 1 × 256 \+ 44.*01 2c.*2c 01/)
  assert.match(draw('recordsize')(5,8)[1],/30 B.*35 B/)
  const readable=mode=>draw('readers')(mode)[0].match(/>Readable</g).length
  same(['Disk only','TLS on both hops','End to end'].map(readable),[5,3,2])
  for(const [id,keys,answers] of [
    ['clinic','1234',['Missing intermediate','Name mismatch','Untrusted root','Expired leaf']],
    ['credential','ABCDEF',['X.509','OpenSSH','CSR','OpenPGP','PKCS #12','Private key']]
  ]){
    for(const [i,key] of [...keys].entries()){
      const correct=api.labs[id][1][1].options.filter(answer=>draw(id)(key,answer)[1].startsWith('Correct.'))
      same(correct,[answers[i]])
    }
  }
})

test('reference pages render in both languages in the enhanced and portable readers',()=>{
  const docs=library()
  for(const r of docs){
    for(const edition of [r,r.tr.vi]){
      for(const renderer of [api,portable]){
        const html=renderer.render(edition.body)
        assert.doesNotMatch(html,/class="unsupported"|katex-error|```|:::|undefined/,r.id)
        assert.equal((html.match(/class="practice"/g)||[]).length,(html.match(/Worked solution/g)||[]).length,r.id)
        assert.equal((html.match(/data-lab=/g)||[]).length,(edition.body.match(/```lab/g)||[]).length,r.id)
      }
    }
  }
})
