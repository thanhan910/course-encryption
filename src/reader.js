const $ = s=>document.querySelector(s)
const all = s=>[...document.querySelectorAll(s)]
const icons={
  book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  flask:'M9 3H15 M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3 M8 14H16',
  panel:'M4 3H20Q22 3 22 5V19Q22 21 20 21H4Q2 21 2 19V5Q2 3 4 3ZM9 3V21',
  search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
  bookmark:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',
  note:'M12 3H5Q3 3 3 5V19Q3 21 5 21H19Q21 21 21 19V12M9 15L10 11L19 2L22 5L13 14Z',
  up:'M5 11L12 4L19 11M12 4V21', map:'M9 4L3 6V20L9 18L15 20L21 18V4L15 6L9 4ZM9 4V18M15 6V20', plus:'M12 4V20M4 12H20',close:'M5 5L19 19M5 19L19 5',
  sun:'M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.4 6.4M17.6 17.6L19 19M19 5L17.6 6.4M6.4 17.6L5 19',
  moon:'M20 14A8.5 8.5 0 1 1 10 4A7 7 0 0 0 20 14Z'
}
const iconSvg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[name]+'"/></svg>'
all('[data-icon]').forEach(el=>{
  el.innerHTML=iconSvg(el.dataset.icon)
  if(el.title) el.setAttribute('aria-label',el.title)
})
all('[title]').forEach(el=>el.dataset.titleEn=el.title)
let state={done:[],saved:[],notes:{},positions:{},theme:'dark',font:'serif',size:14,lang:'en'}
try {if(!smokeMode) Object.assign(state,JSON.parse(localStorage.getItem('crypto-reader-1')))} catch {}
// Version 2 of the reader starts in charcoal at 16 px. Older saved sizes were 18 px or more.
if(!state.v2){state.v2=true;if(state.theme==='auto')state.theme='dark';if(state.size>=18)state.size=16}
if(!['en','vi'].includes(state.lang)) state.lang='en'
if(!['light','dark','auto'].includes(state.theme)) state.theme='dark'
if(!['serif','sans'].includes(state.font)) state.font='serif'
// Version 3 reads at 14 px by default. Larger saved sizes move down once; the slider still sets any size.
if(!state.v3){state.v3=true;if(state.size>14)state.size=14}
// The lecture as shown in the chosen language. Untranslated lectures fall back to English.
const L=l=>state.lang==='vi'&&l.tr?.vi?{...l,...l.tr.vi,shown:'vi'}:{...l,shown:'en'}
let current,idx,timeout,scrollTimer
const number = n=>String(n+1).padStart(2,'0')
function notify(msg) {
  $('#toast').textContent=msg
  clearTimeout(timeout)
  timeout=setTimeout(()=>$('#toast').textContent='',2400)
}
function save() {
  if(smokeMode) return
  try {localStorage.setItem('crypto-reader-1', JSON.stringify(state))}
  catch {notify('Storage unavailable. Changes last for this session only.')}
}
const systemLight=matchMedia('(prefers-color-scheme: light)')
const isDark=()=>state.theme==='dark'||(state.theme==='auto'&&!systemLight.matches)
// Mermaid measures its labels, so the reading font has to be loaded before a diagram is drawn.
const fontReady=()=>Promise.all(['400','600'].map(w=>document.fonts?.load(w+' 14px '+getComputedStyle(document.body).fontFamily,'aạ→'))).catch(()=>{})
function appearance() {
  document.documentElement.dataset.mode=state.theme
  document.documentElement.dataset.font=state.font
  const themeButton=$('[data-action="theme"]')
  themeButton.innerHTML=iconSvg(isDark()?'sun':'moon')
  themeButton.dataset.titleEn=isDark()?'Switch to light mode':'Switch to dark mode'
  window.mermaid?.initialize({startOnLoad:false,securityLevel:'strict',theme:isDark()?'dark':'neutral',fontFamily:getComputedStyle(document.body).fontFamily,themeVariables:{fontSize:'15px'},flowchart:{nodeSpacing:40,rankSpacing:70,padding:10,curve:'basis'}})
  document.documentElement.style.setProperty('--size',state.size+'px')
  uiLang=state.lang
  document.documentElement.lang=state.lang
  all('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t))
  all('[data-t-placeholder]').forEach(el=>el.placeholder=tr(el.dataset.tPlaceholder))
  all('[data-title-en]').forEach(el=>{el.title=tr(el.dataset.titleEn);if(el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.title)})
}
const small=matchMedia('(max-width: 850px)')
// Browser titles and plain-text dialogs have no math rendering surface.
const plainTitle = title=>title.replace(/\\mathbb\{([FQZ])\}_p/g,(_,k)=>({F:'𝔽',Q:'ℚ',Z:'ℤ'}[k]+'ₚ')).replaceAll('$','')
function sidebar() {
  const opened=all('nav details[open]').map(d=>d.dataset.part)
  const parts=[...new Set(course.map(l=>l.part))]
  $('nav').innerHTML=parts.map((part,i)=>'<details data-part="'+i+'" '+(current.part===part||opened.includes(String(i))?'open':'')+'><summary title="'+esc(L(course.find(l=>l.part===part)).goal)+'">'+esc(L(course.find(l=>l.part===part)).part)+'</summary>'+
    course.map((l,n)=>l.part===part?'<a href="#'+l.id+'" '+(onRoute(l)?'class="short" ':'')+(l===current?'aria-current="page"':'')+'><span>'+number(n)+'</span><i>'+titleHTML(L(l).title)+'</i>'+(state.done.includes(l.id)?'<b>✓</b>':'')+'</a>':'').join('')+'</details>').join('')
  const completed=course.filter(l=>state.done.includes(l.id)).length
  for(const link of all('#rail a.mapbtn')) {
    if(link.hash==='#'+current.kind)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  $('#progress').textContent=completed+' '+tr('of')+' '+course.length+' '+tr('completed')
  $('#bar').max=course.length
  $('#bar').value=completed
  $('#count').textContent=state.saved.length
  $('[data-action="bookmark"]').setAttribute('aria-pressed',state.saved.includes(current.id))
  $('[data-action="note"]').setAttribute('aria-pressed',!!state.notes[current.id])
  const link=$('nav [aria-current]')
  const nav=$('nav')
  if(link&&(link.offsetTop<nav.scrollTop || link.offsetTop+link.offsetHeight>nav.scrollTop+nav.clientHeight))
    nav.scrollTop=link.offsetTop-nav.clientHeight/2
}
function updatePosition() {
  let index=0
  all('main h2').forEach((el,i)=>{if(el.getBoundingClientRect().top<155) index=i})
  all('#margin button').forEach((el,i)=>el.classList.toggle('here',i===index))
}
function openLecture() {
  clearTimeout(scrollTimer)
  $('dialog').close()
  $('#response').hidden=true
  document.body.classList.remove('menu')
  current=pages.get(location.hash.slice(1)||state.last)||course[0]
  idx=course.indexOf(current)
  state.last=current.id
  if(!current.kind)state.lastLecture=current.id
  const c=L(current)
  document.title=plainTitle(c.title)+' · '+(current.kind?entryLabel(current):tr('Lectures'))
  for(const action of ['note','bookmark']) $('[data-action="'+action+'"]').hidden=!!current.dir
  $('#crumb').innerHTML='<span>'+esc(c.part)+'</span> <i> / </i> '+(current.kind?entryLabel(current):tr('Lecture')+' '+number(idx))
  if(activePath().lessons.includes(current)){
    state.pathLast={...state.pathLast,[activePath().id]:current.id}
  }
  save()
  $('main').lang=c.shown
  if(current.dir)directoryPage(current)
  else $('main').innerHTML='<div class="stagebar"><span>'+esc(c.part)+'</span>'+(current.kind?'':'<span class="badge '+levelClass(current.level)+'" title="'+esc(tr(levelNote(current.level)))+'">'+esc(tr(current.level))+'</span>')+
    pathBadge()+'</div><h1>'+titleHTML(c.title)+'</h1>'+preparationLinks()+
    (c.shown!==state.lang?'<p class="fallback">'+tr('This lecture is not translated yet. Showing the English version.')+'</p>':'')+
    render(c.body)+relatedLinks(current)+'<footer><button data-action="done"></button><section id="pathnav"></section></footer>'
  all('.lab').forEach(mountLab)
  if(window.mermaid) drawDiagrams()
  if(!current.dir)marginLinks()
  refresh()
  const experiment=focusExperiment&&all('main .lab').find(el=>el.dataset.lab===focusExperiment)
  focusExperiment=''
  if(experiment)experiment.scrollIntoView({block:'start'})
  else scrollTo(0,state.positions[current.id]||0)
  updatePosition()
}
// Status labels keep proofs, published standards and fast-changing facts apart.
function levelClass(level){
  const l=level.toLowerCase()
  return /current/.test(l)?'claim':/open/.test(l)?'research':/proved/.test(l)?'proof':/standard/.test(l)?'model':'established'
}
function levelNote(level){
  return {claim:'Checked in December 2026. Dates and advice here will change.',research:'Open questions and unproved assumptions.',
    proof:'Proved in full in this lecture.',model:'Follows a published standard or specification.',
    established:'Standard, reviewed material.'}[levelClass(level)]
}
// Topic map: each node is a group of lectures (its first lecture is the link target); arrows mean "is used by".
const topicMap={
  nodes:[
    [1,'N1','primes','Primes and Euclid','Số nguyên tố và Euclid'],
    [1,'N2','modular','Clock arithmetic, inverses','Số học đồng dư, nghịch đảo'],
    [2,'O1','start','Goals and vocabulary','Mục tiêu và từ vựng'],
    [2,'C1','caesar','Caesar, substitution, Vigenère','Caesar, thay thế, Vigenère'],
    [2,'C2','transposition','Transposition and Enigma','Hoán vị và Enigma'],
    [2,'F1','bits','Bits and encodings','Bit và cách biểu diễn'],
    [2,'C3','onetimepad','One-time pad','Sổ khóa dùng một lần'],
    [3,'N3','powers','Powers, Fermat, orders','Lũy thừa, Fermat, cấp'],
    [3,'N4','crt','Chinese remainder theorem','Định lý thặng dư Trung Hoa'],
    [3,'N5','primality','Prime testing and factoring','Kiểm tra nguyên tố, phân tích'],
    [3,'G1','groups','Groups','Nhóm'],
    [3,'G2','fields','Finite fields','Trường hữu hạn'],
    [4,'O3','trust','Keys and trust','Khóa và sự tin cậy'],
    [4,'O2','families','Map of all encryption','Bản đồ các loại mã hóa'],
    [5,'F2','probability','Probability and randomness','Xác suất và tính ngẫu nhiên'],
    [6,'S1','blockciphers','Block ciphers and AES','Mã khối và AES'],
    [6,'S2','modes','Modes and stream ciphers','Chế độ và mã dòng'],
    [6,'S3','hashes','Hashes and birthdays','Hàm băm và cận sinh nhật'],
    [6,'S4','macs','MACs and AEAD','MAC và AEAD'],
    [6,'S5','passwords','Passwords and KDFs','Mật khẩu và KDF'],
    [7,'P1','keyexchange','Diffie–Hellman, discrete log','Diffie–Hellman, lôgarit rời rạc'],
    [7,'P2','rsa','RSA','RSA'],
    [7,'P3','signatures','Signatures','Chữ ký số'],
    [7,'P4','curves','Elliptic curves','Đường cong elliptic'],
    [7,'P5','hybrid','Hybrid encryption','Mã hóa lai'],
    [8,'M1','registers','Registers and hardware','Thanh ghi và phần cứng'],
    [8,'M3','wire','TLS records','Bản ghi TLS'],
    [8,'M2','sidechannels','Side channels, key storage','Kênh kề, lưu trữ khóa'],
    [9,'X1','certificate','Certificates, X.509, DER','Chứng chỉ, X.509, DER'],
    [9,'X2','chains','Chains and trust stores','Chuỗi và kho tin cậy'],
    [9,'X3','certtypes','Types, also beyond X.509','Các loại, cả ngoài X.509'],
    [9,'X4','issuing','Issuing and revoking','Cấp và thu hồi'],
    [9,'X5','tls','TLS and mTLS','TLS và mTLS'],
    [9,'X6','proxy','Two TLS connections','Hai kết nối TLS'],
    [9,'X8','installing','Installation','Cài đặt'],
    [9,'X7','renewal','Renewal','Gia hạn'],
    [10,'T1','method','Method and error dictionary','Phương pháp và từ điển lỗi'],
    [10,'T3','commands','Commands and platforms','Lệnh và nền tảng'],
    [10,'T4','clinic','Certificate clinic','Thực tập chẩn đoán'],
    [10,'T2','ownca','Run your own CA','Tự lập một CA'],
    [11,'W1','sharing','Secret sharing','Chia sẻ bí mật'],
    [11,'W2','homomorphic','Homomorphic encryption','Mã hóa đồng cấu'],
    [11,'W3','zeroknowledge','Zero-knowledge proofs','Chứng minh không tiết lộ'],
    [12,'Q0','vectors','Vectors and amplitudes','Vectơ và biên độ'],
    [12,'Q1','qubits','Qubits and interference','Qubit và giao thoa'],
    [12,'Q2','period','Period finding and Shor','Tìm chu kỳ và Shor'],
    [12,'Q3','grover','Grover','Grover'],
    [12,'Q4','threat','Migration timing','Thời điểm chuyển đổi'],
    [13,'L1','lattices','Lattices and LWE','Lưới và LWE'],
    [13,'L2','mlkem','ML-KEM','ML-KEM'],
    [13,'L3','hashsignatures','Hash signatures','Chữ ký từ hàm băm'],
    [13,'L4','mldsa','ML-DSA','ML-DSA'],

    [14,'Z1','december','December 2026','Tháng 12/2026'],
    [14,'Z2','pqcerts','Post-quantum certificates','Chứng chỉ hậu lượng tử'],
    [14,'Z3','migration','Migration and choices','Chuyển đổi và lựa chọn'],
    [14,'Z4','capstone','Final diagnosis','Chẩn đoán tổng kết']
  ],
  stages:[[1,2],[1,3],[2,3],[2,4],[4,5],[2,6],[3,6],[5,6],[3,7],[6,7],[6,8],[7,8],[7,9],[8,9],[9,10],[7,11],[7,12],[12,13],[5,12],[13,14],[10,14]],
  edges:'C2-F1 F1-O3 O3-O2 O3-X1 O1-C1 N1-N2 N2-N3 N2-N4 N3-N5 N2-G1 N2-G2 N2-C1 C1-C2 C1-C3 F1-C3 F1-F2 C2-S1 C3-S2 G2-S1 S1-S2 F2-S3 S3-S4 S2-S4 S3-S5 F2-S5 N3-P1 G1-P1 N3-P2 N4-P2 N5-P2 P1-P4 G2-P4 S3-P3 P2-P3 P1-P5 S4-P5 N2-M1 F1-M1 M1-M2 S4-M3 M3-X5 P3-X1 F1-X1 X1-X2 X2-X3 X2-X4 X2-X5 P5-X5 X5-T1 X4-T1 X5-X6 X4-X7 X6-X8 X8-X7 X6-T1 T1-T3 T3-T4 T4-T2 T3-Z4 X7-Z4 C3-W1 P2-W2 P3-W3 F2-Q0 Q0-Q1 Q0-L1 Q1-Q2 N3-Q2 P2-Q2 Q1-Q3 F2-Q3 Q2-Q4 Q3-Q4 Q4-Z3 L1-L2 P5-L2 S3-L3 W3-L4 L1-L4 P4-Z1 X2-Z1 L3-Z2 L4-Z2 X4-Z2 L2-Z3 Z1-Z3 Z2-Z3'.split(' ').map(e=>e.split('-'))
}
const topicLabel=n=>state.lang==='vi'?n[4]:n[3]
const stageStarts=()=>[...new Set(course.map(l=>l.part))].map(part=>course.find(l=>l.part===part))
const quoted=t=>'"'+t.replace(/"/g,"'")+'"'
function stageSource(){
  return '%%{init:{"flowchart":{"wrappingWidth":270,"nodeSpacing":36,"rankSpacing":34}}}%%\nflowchart TD\n'+stageStarts().map((l,i)=>
    '  S'+(i+1)+'['+quoted(L(l).part+'<br/>'+topicMap.nodes.filter(n=>n[0]===i+1).map(topicLabel).join(' · '))+']').join('\n')+'\n'+
    topicMap.stages.map(([x,y])=>'  S'+x+' --> S'+y).join('\n')
}
function topicSource(){
  // The number in front of each topic is its stage.
  return '%%{init:{"flowchart":{"wrappingWidth":130,"nodeSpacing":16,"rankSpacing":36}}}%%\nflowchart TD\n'+topicMap.nodes.map(n=>'  '+n[1]+'['+quoted(n[0]+' · '+topicLabel(n))+']').join('\n')+'\n'+
    topicMap.edges.map(([x,y])=>'  '+x+' --> '+y).join('\n')
}
// Draws a map at its natural size (the box scrolls), then links each node to a lecture.
async function drawMap(box,source,links){
  if(!box||!window.mermaid||box.querySelector('svg')) return
  await fontReady()
  if(box.querySelector('svg')) return
  box.textContent=source
  try {await mermaid.run({nodes:[box]})} catch {box.textContent='';return}
  const svg=box.querySelector('svg')
  svg.style.maxWidth='none'
  svg.style.width=svg.viewBox.baseVal.width+'px'
  svg.style.height=svg.viewBox.baseVal.height+'px'
  for(const [id,lecture] of links){
    const g=box.querySelector('g.node[id*="-'+id+'-"]')
    if(!g) continue
    const open=()=>{$('dialog').close();location.hash=lecture}
    g.setAttribute('role','link')
    g.setAttribute('tabindex','0')
    g.onclick=open
    g.onkeydown=e=>{if(e.key==='Enter')open()}
  }
}
function drawMaps(){
  const details=$('#alltopics')
  if(!details) return
  details.ontoggle=()=>{if(details.open)drawMap($('#topicmap'),topicSource(),topicMap.nodes.map(n=>[n[1],n[2]]))}
  return drawMap($('#stagemap'),stageSource(),stageStarts().map((l,i)=>['S'+(i+1),l.id]))
}
function roadmap(){
  const parts=[...new Set(course.map(l=>l.part))]
  return routeSection()+'<h3>'+bilingual('Explore by topic','Khám phá theo chủ đề')+'</h3><div class="routes">'+directories.map(toPage).join('')+'</div>'+(window.mermaid?'<h3>'+tr('Topic map')+'</h3><p><small>'+tr('Arrows point from a topic to the topics that use it. Select a box to open its first lecture.')+'</small></p><div class="topicmap" id="stagemap"></div><details id="alltopics"><summary>'+tr('Show how individual topics depend on each other')+'</summary><div class="topicmap" id="topicmap"></div></details><h3>'+tr('Stages')+'</h3>':'')+'<div class="table"><table class="roadmap"><thead><tr><th></th><th>'+tr('Stage')+'</th><th>'+tr('What it builds')+'</th><th>'+tr('Progress')+'</th></tr></thead><tbody>'+
    parts.map(part=>{
      const ls=course.filter(l=>l.part===part), done=ls.filter(l=>state.done.includes(l.id)).length
      const first=L(ls[0]), [n,...name]=first.part.split('. ')
      return '<tr><td>'+esc(n)+'</td><td><a href="#'+ls[0].id+'">'+esc(name.join('. '))+'</a><small> · '+ls.length+' '+tr('lectures')+'</small></td><td>'+esc(first.goal)+'</td><td><progress max="'+ls.length+'" value="'+done+'"></progress> <small>'+done+'/'+ls.length+'</small></td></tr>'
    }).join('')+'</tbody></table></div><p><small>'+tr('Labels')+': '+[['established','Established'],['proof','Proved here'],['model','Standard'],['claim','Current'],['research','Open question']].map(([k,t])=>'<span class="badge '+k+'">'+tr(t)+'</span>').join(' ')+'</small></p>'
}
function refresh(){
  sidebar()
  $('#pathnav').innerHTML=pathNav()
  if(!current.dir)$('[data-action="done"]').textContent=tr(state.done.includes(current.id)?'✓ Completed · Undo':'Mark as complete')
}
window.addEventListener('scroll',()=>{
  updatePosition()
  clearTimeout(scrollTimer)
  scrollTimer=setTimeout(record,180)
})
function record(){state.positions[current.id]=scrollY;save()}
window.addEventListener('pagehide',record)
history.scrollRestoration='manual'
window.addEventListener('hashchange', openLecture)
function modal(title,html,wide=false) {
  $('dialog').classList?.toggle('wide',wide)
  $('dialog strong').textContent=tr(title)
  $('#modal').innerHTML=html
  $('dialog').showModal()
}
function list(items){
  return items.map(l=>'<a class="match" href="#'+l.id+'"><small>'+esc(L(l).part)+' · '+entryLabel(l)+'</small>'+titleHTML(L(l).title)+'</a>').join('')||'<p>'+tr('No lectures found.')+'</p>'
}
function normal(s) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replace(/[^a-z0-9]+/g,' ').trim()
}
function terms(query) {
  const stop=new Set('what when is how why do a an the about does for me to of this are please i explain can you in la gi'.split(' '))
  return [...new Set(normal(query).split(' ').filter(s=>s&&!stop.has(s)))]
}
function search(q) {
  const words=terms(q)
  const result=readings.map(l=>{
    const title=normal((l.title+' '+(l.tr?.vi.title||l.vi)).replace(/\\mathbb\{(\w)\}/g,'$1'))
    const body=normal(l.body+' '+(l.tr?.vi.body||''))
    const score=matchEntry(l,q)+words.reduce((n,w)=>n+(title.includes(w)?4:body.includes(w)?1:0),0)
    return {l,score}
  }).filter(x=>!words.length||x.score).sort((a,b)=>b.score-a.score).map(x=>x.l)
  $('#matches').innerHTML=list(result)
}
function respond(html) {
  const box=$('#response')
  box.innerHTML='<button class="dismiss" data-action="dismiss" title="'+tr('Dismiss')+'">×</button>'+html
  box.hidden=false
  box.scrollTop=0
}
function study(query){
  const words=terms(query)
  const tool=normal(query)
  if(!words.length || tool==='help') return respond('<strong>'+tr('Study this lecture')+'</strong><p>'+tr('Find a passage by topic, such as “nonce” or “intermediate certificate”. This guide uses local text matching.')+'</p><button data-action="hint">'+tr('Show a hint')+'</button><button data-action="review">'+tr('What should I review?')+'</button>')
  if(tool==='hint') {
    const checks=all('.practice')
    if(!checks.length)return respond('<strong>'+tr('Study this lecture')+'</strong>'+list(current.dir?readings.filter(l=>l.kind===current.kind).slice(0,4):[byId.get(current.lesson)||current]))
    const check=checks.find(s=>s.getBoundingClientRect().bottom>80)||checks.at(-1)
    return respond('<strong>'+check.querySelector('p').innerHTML+'</strong><p>'+check.querySelector('details p').innerHTML+'</p>')
  }
  if(tool==='review') {
    const prep=current.lesson?[byId.get(current.lesson)]:preparationFor(current)
    const earlier=activePath().lessons.slice(0,Math.max(0,activePath().lessons.indexOf(current))).filter(l=>!state.done.includes(l.id))
    const items=prep.length?prep:earlier.slice(-2)
    return respond('<strong>'+tr(items.length?'Review first':'Review this lesson')+'</strong>'+list(items.length?items:[current]))
  }
  const direct=resources.find(l=>matchEntry(l,query)===100)||resources.find(l=>matchEntry(l,query)===45&&compactName(query).length>=4)
  if(direct)return respond('<strong>'+entryLabel(direct)+'</strong>'+list([direct,byId.get(direct.lesson)])+prose(L(direct).body.split('\n\n')[0]))
  const candidates=[]
  for(const l of readings) {
    let heading=''
    for(const s of L(l).body.split('\n\n')) {
      if(s.startsWith('### ')) {heading=s.slice(4).trim(); continue}
      if(!/^[\p{L}*>]/u.test(s)) continue
      const text=normal(s).split(' ')
      const score=words.filter(w=>text.includes(w)||text.includes(w+'s')).length
      const definition=words.some(w=>normal(s).includes(w+' is ')||normal(s).includes(w+' of '))?2:0
      if(score) candidates.push({s,l,heading,score:score*10+definition+(l===current?1:0)+words.filter(w=>normal(l.title).includes(w)).length})
    }
  }
  candidates.sort((a,b)=>b.score-a.score)
  const hits=candidates.filter((x,i)=>candidates.findIndex(y=>y.l===x.l)===i).slice(0,3)
  respond(hits.map(({s,l,heading})=>'<a class="citation" href="#'+l.id+'" data-section="'+esc(heading)+'">'+entryLabel(l)+' · '+titleHTML(L(l).title)+'</a>'+prose(s)).join('')||'<p>'+tr('No matching passage. Try “prime”, “certificate” or “lattice”.')+'</p>')
}
function jump(h) { h?.scrollIntoView({block:'start'}) }
document.addEventListener('click',async e=>{
  const anchor=e.target.closest('a[href^="#"]')
  if(anchor?.dataset.preview){
    e.preventDefault()
    const p=paths.find(p=>p.id===anchor.dataset.preview)
    all('[data-preview]').forEach(a=>a.setAttribute('aria-current',a===anchor))
    $('#routepreview').innerHTML=previewPath(p)
    return
  }
  if(anchor) {
    $('dialog').close()
    $('#response').hidden=true
    document.body.classList.remove('menu')
    focusExperiment=anchor.dataset.experiment||''
    if(anchor.dataset.path){
      state.path=anchor.dataset.path
      save()
      if(anchor.hash==='#'+current.id) openLecture()
    }
    if(anchor.hash==='#'+current.id) {e.preventDefault();scrollTo(0,0)}
    else record()
    const section=anchor.dataset.section
    if(section!==undefined) {
      const go=()=>section?jump(all('main h2').find(h=>h.dataset.section===section)):scrollTo(0,0)
      if(anchor.hash==='#'+current.id) go()
      else window.addEventListener('hashchange',go,{once:true})
    }
    return
  }
  if(e.target===$('#shade')) document.body.classList.remove('menu')
  const btn=e.target.closest('button')
  if(!btn) return
  if(btn.dataset.heading!==undefined) jump(all('main h2')[btn.dataset.heading])
  const action=btn.dataset.action
  if(['bookmark','done'].includes(action)){
    const k=action==='bookmark'?'saved':'done'
    state[k]=state[k].includes(current.id)?state[k].filter(x=>x!==current.id):[...state[k],current.id]
    save(); refresh()
  }
  if(action==='toggle') document.body.classList.toggle(small.matches?'menu':'collapsed')
  if(action==='close') $('dialog').close()
  if(action==='dismiss') $('#response').hidden=true
  if(action==='search') {
    modal('Search lectures','<input type="search" placeholder="'+tr('Search titles and text…')+'" aria-label="'+tr('Search lectures')+'"><div id="matches"></div>')
    const field=$('dialog input')
    field.oninput=()=>search(field.value)
    field.focus();search('')
  }
  if(action==='map') {modal('Course map',roadmap(),true);$('#modal').scrollTop=0;drawMaps()}
  if(action==='saved') modal('Saved lectures',list(readings.filter(l=>state.saved.includes(l.id))))
  if(action==='note') {
    modal(tr('Notes')+' · '+plainTitle(L(current).title),'<textarea rows="10" aria-label="'+tr('Notes')+'" placeholder="'+tr('Write a question or your own proof…')+'"></textarea><small>'+tr('Saved automatically in this browser.')+'</small>')
    const field=$('textarea')
    field.value=state.notes[current.id]||''
    field.oninput=()=>{state.notes[current.id]=field.value;save();sidebar()}
    field.focus()
  }
  if(action==='settings') {
    modal('Reading settings','<label>'+tr('Language')+'<select><option value="en">English</option><option value="vi">Tiếng Việt</option></select></label><label>'+tr('Theme')+'<select><option value="auto">'+tr('System')+'</option><option value="light">'+tr('Light')+'</option><option value="dark">'+tr('Dark')+'</option></select></label><label>'+tr('Font')+'<select><option value="serif">'+tr('Book serif')+'</option><option value="sans">'+tr('Chat sans')+'</option></select></label><label>'+tr('Text size')+'<input type="range" min="11" max="20"></label><small>'+tr('Shown in Anthropic Serif or Anthropic Sans if they are installed on this device, otherwise in Source Serif 4 or Inter.')+'</small><br><small>'+(md?'KaTeX, markdown-it and Mermaid':'Portable rendering · MathML and SVG')+'</small>')
    const [lang,theme,font,size]=all('dialog select,dialog input')
    lang.value=state.lang;theme.value=state.theme;font.value=state.font;size.value=state.size
    for(const el of [theme,font,size]) el.oninput=()=>{const redraw=el!==size;Object.assign(state,{theme:theme.value,font:font.value,size:size.value}); save(); appearance(); if(redraw) rerenderDiagrams()}
    lang.oninput=()=>{setLanguage(lang.value);$('dialog').close()}
  }
  if(action==='theme') {state.theme=isDark()?'light':'dark';save();appearance();rerenderDiagrams()}
  if(action==='lang') setLanguage(state.lang==='vi'?'en':'vi')
  if(['help','review','hint'].includes(action)) study(action)
  if(action==='latex') {
    try {await navigator.clipboard.writeText(btn.dataset.tex);notify(tr('LaTeX copied'))}
    catch {modal('LaTeX source','<textarea readonly rows="4" aria-label="LaTeX source"></textarea>');$('textarea').value=btn.dataset.tex;$('textarea').select()}
  }
  if(action==='copy') {
    const code=btn.closest('.code').querySelector('code')
    try {await navigator.clipboard.writeText(code.textContent); notify(tr('Code copied'))}
    catch {window.getSelection().selectAllChildren(code);notify('Code selected. Use Ctrl+C or ⌘C to copy.')}
  }
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target
  const value=form.querySelector('input').value.trim()
  if(form.id==='ask') {study(value);form.reset();return}
  // Exact counts stay exact. Accept decimal commas for Vietnamese fractions.
  const ok=form.dataset.answer.split('|').some(raw=>{
    const a=raw.trim().toLowerCase()
    if(value.toLowerCase()===a)return true
    const x=state.lang==='vi'&&a.includes('.')?value.replace(',','.'):value
    return /^-?\d+(?:\.\d+)?$/.test(a)&&/^-?\d+(?:\.\d+)?$/.test(x)&&Number(x)===Number(a)
  })
  form.nextElementSibling.textContent=tr(ok?'Correct. Can you explain why?':'Try again. Open the hint for one step.')
  form.nextElementSibling.className=ok?'correct':'retry'
})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('.find').click()}
  if(e.key==='Escape'&&!$('dialog').open){$('#response').hidden=true;document.body.classList.remove('menu')}
})
function setLanguage(lang){
  record()
  state.lang=lang
  save()
  appearance()
  openLecture()
}
function drawDiagrams(){
  return fontReady().then(()=>mermaid.run({nodes:all('.mermaid')})).catch(()=>notify('Check diagram syntax'))
}
// Diagrams carry their colours and font, so a new theme or font redraws them from their source.
function rerenderDiagrams(){
  if(!window.mermaid) return
  all('.mermaid').forEach(el=>{el.removeAttribute('data-processed');el.innerHTML=esc(el.nextElementSibling?.querySelector('code')?.textContent||'')})
  return drawDiagrams()
}
systemLight.onchange=()=>{if(state.theme==='auto'){appearance();rerenderDiagrams()}}
appearance()
openLecture()
