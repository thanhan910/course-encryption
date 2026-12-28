// IDs are stable across editions and changes in lecture numbering.
const byId=new Map(course.map(l=>[l.id,l]))
const bilingual=(en,vi)=>state.lang==='vi'?vi:en
function pathOf(id,en,vi,goal,goalVi,ids){
  return {id, title:()=>bilingual(en,vi), goal:()=>bilingual(goal,goalVi),
    lessons:ids?ids.split(' ').map(key=>byId.get(key)):course}
}
const paths=[
  pathOf('full','Full course','Toàn bộ khóa học',
    'Start from first principles. Work through every stage in order.','Bắt đầu từ kiến thức cơ bản và học lần lượt từng chặng.'),
  pathOf('cert','Certificates and TLS','Chứng chỉ và TLS',
    'From a first public key to issuing, installing and renewing a certificate. No algebra needed.',
    'Từ khóa công khai đầu tiên đến cấp, cài đặt và gia hạn chứng chỉ. Không cần biết đại số.',
    'start bits trust hashes keystorage certificate xfields formats chains certtypes beyondx issuing revocation tls proxy mutual installing renewal method errors commands clinic ownca capstone'),
  pathOf('fix','Fix a certificate error','Xử lý lỗi chứng chỉ',
    'Already know what a certificate is? Start with symptoms and finish with a diagnosis.',
    'Đã biết chứng chỉ là gì? Bắt đầu từ triệu chứng và tự chẩn đoán một ca thực tế.',
    'method xfields chains errors commands proxy platforms installing renewal clinic capstone'),
  pathOf('modern','Modern encryption','Mã hóa hiện đại',
    'Follow a message from bytes to authenticated delivery. Decide what to store and what to verify.',
    'Theo dõi thông điệp từ byte đến khi xác thực. Quyết định cần lưu gì và kiểm tra gì.',
    'start bits trust families boundaries probability randomness blockciphers modes streams hashes macs aead replay passwords keystorage envelope'),
  pathOf('machine','Inside the computer','Bên trong máy tính',
    'Trace a number through registers, a message through TLS and a file through key storage.',
    'Theo dõi một số qua thanh ghi, một thông điệp qua TLS và một tệp qua hệ thống lưu khóa.',
    'bits modular registers bignumbers blockciphers hardware trust probability randomness hashes macs streams aead wire keystorage envelope'),
  pathOf('history','Classical ciphers','Mật mã cổ điển',
    'Learn clock arithmetic and follow the shift from letters to bits.',
    'Học số học đồng dư rồi theo dõi quá trình chuyển từ chữ cái sang bit.',
    'modular start caesar frequency vigenere transposition enigma bits onetimepad'),
  pathOf('quantum','Quantum foundations','Cơ sở lượng tử',
    'Read amplitudes, predict measurements and distinguish quantum computing from post-quantum deployment.',
    'Đọc biên độ, dự đoán kết quả đo và phân biệt điện toán lượng tử với triển khai mật mã hậu lượng tử.',
    'bits probability vectors qubits interference threat'),
  pathOf('migration','Post-quantum migration','Chuyển đổi hậu lượng tử',
    'For TLS operators. Separate key exchange from signing, then plan a staged rollout.',
    'Dành cho người vận hành TLS. Phân biệt trao đổi khóa với ký số rồi lập kế hoạch triển khai từng bước.',
    'trust certificate chains tls proxy threat mlkem hashsignatures mldsa december pqcerts migration rollout choose')
]
const activePath=()=>paths.find(p=>p.id===state.path)||paths[0]
const onRoute=l=>activePath().id!=='full'&&activePath().lessons.includes(l)
const unfinished=p=>p.lessons.find(l=>!state.done.includes(l.id))
const pathResume=p=>p.lessons.find(l=>l.id===state.pathLast?.[p.id]&&!state.done.includes(l.id))||unfinished(p)
function pathBadge(){
  const p=activePath(), at=p.lessons.indexOf(current)
  if(p.id==='full') return current===course[0]?'<button class="badge route" data-action="map">'+tr('Choose a route')+' →</button>':''
  return '<button class="badge route" data-action="map">'+p.title()+' · '+(at<0?tr('Extra reading'):(at+1)+'/'+p.lessons.length)+'</button>'
}
function pathNav(){
  const p=activePath(), at=p.lessons.indexOf(current)
  if(current.kind){
    const back=byId.get(state.lastLecture)||pathResume(p)||course[0]
    return '<div class="resume"><a href="#'+back.id+'">← '+tr('Return to')+' '+titleHTML(L(back).title)+'</a></div>'
  }
  const link=(l,label)=>'<a href="#'+l.id+'">'+label+'</a>'
  if(at<0){
    const back=pathResume(p)||p.lessons.at(-1)
    return '<div class="resume">'+link(back,'← '+tr('Return to')+' '+p.title())+'</div>'
  }
  const prev=p.lessons[at-1], next=p.lessons[at+1], gap=unfinished(p)
  const end=gap&&gap!==current?link(gap,tr('First unfinished')+' · '+titleHTML(L(gap).title)+' →'):
    '<button data-action="map">'+tr('Course map')+' →</button>'
  return '<div class="pathnav">'+(prev?link(prev,tr('← Previous')):'<span></span>')+
    (next?link(next,titleHTML(L(next).title)+' →'):end)+'</div>'
}
function routeSection(){
  return '<h3>'+tr('Choose a route')+'</h3><p>'+bilingual('Select a route to preview it. Start or open a lecture to follow that route. Your progress is shared.',
    'Chọn lộ trình để xem trước. Bấm Bắt đầu hoặc mở một bài để theo lộ trình đó. Tiến độ được dùng chung.')+'</p>'+
    '<div class="routes">'+paths.map(p=>'<a href="#'+p.lessons[0].id+'" data-preview="'+p.id+'" aria-controls="routepreview" aria-current="'+(p===activePath())+'">'+p.title()+'</a>').join('')+'</div>'+
    '<section id="routepreview" aria-live="polite">'+previewPath(activePath())+'</section>'
}
function previewPath(p){
  const done=p.lessons.filter(l=>state.done.includes(l.id)).length
  const next=pathResume(p), start=next||p.lessons[0]
  const jump=(l,label)=>'<a data-path="'+p.id+'" href="#'+l.id+'">'+label+'</a>'
  const action=!next?tr('Review'):done||next!==p.lessons[0]?tr('Continue'):tr('Start')
  return '<h3>'+p.title()+'</h3><p>'+p.goal()+'</p><div class="routes">'+jump(start,action+' → '+titleHTML(L(start).title))+
    '<span><progress aria-label="'+p.title()+'" max="'+p.lessons.length+'" value="'+done+'"></progress>'+done+'/'+p.lessons.length+'</span></div>'+
    '<details class="routelist"><summary>'+tr('Lectures')+' ('+p.lessons.length+')</summary>'+
    p.lessons.map((l,i)=>jump(l,'<small>'+(i+1)+(state.done.includes(l.id)?' ✓':'')+'</small> '+titleHTML(L(l).title))).join('<br>')+'</details>'
}
// Recommended preparation, independent of the physical order in the book.
const preparation={
  boundaries:'trust families',registers:'bits modular',bignumbers:'registers',hardware:'blockciphers registers',
  wire:'bits aead',envelope:'keystorage aead',beyondx:'certificate formats',clinic:'commands errors',rollout:'migration',
  trust:'start bits',families:'trust', euclid:'primes',factorization:'primes euclid',modular:'primes',
  inverses:'modular euclid',powers:'modular',fermat:'powers inverses',crt:'inverses',primality:'fermat',
  groups:'modular inverses',fields:'bits inverses',caesar:'modular',onetimepad:'bits',randomness:'probability',
  models:'trust probability',blockciphers:'bits',aes:'blockciphers fields',modes:'blockciphers',streams:'bits randomness',
  hashes:'bits trust',birthday:'probability hashes',macs:'hashes',aead:'streams macs',replay:'aead',passwords:'macs randomness',
  keyexchange:'groups powers',rsa:'fermat crt',signatures:'trust hashes',curves:'fields groups',
  hybrid:'trust aead passwords',keystorage:'trust',certificate:'trust',xfields:'certificate',der:'bits xfields',
  formats:'bits certificate',chains:'certificate xfields',certtypes:'xfields chains',issuing:'chains formats',revocation:'issuing',
  tls:'trust chains',proxy:'tls xfields',mutual:'tls chains',installing:'chains formats',renewal:'issuing installing',
  method:'xfields chains',commands:'method tls',platforms:'method',errors:'chains method',ownca:'issuing commands',
  sharing:'fields',vectors:'probability',qubits:'vectors probability',interference:'qubits',lattices:'vectors',
  threat:'trust',mlkem:'trust',hashsignatures:'hashes',mldsa:'trust',pqcerts:'chains mldsa hashsignatures',
  december:'chains',migration:'threat pqcerts',capstone:'method commands renewal'
}
const preparationFor=l=>(preparation[l.id]?.split(' ')||[]).map(id=>byId.get(id))
function preparationLinks(){
  const ls=preparationFor(current)
  if(!ls.length)return ''
  return '<details class="prep"><summary>'+tr('Review first')+' · '+ls.map(l=>esc(L(l).title)).join(' / ')+'</summary>'+list(ls)+'</details>'
}
