// The two directories and their entries live outside the numbered course.
const directories=['library','labs'].map((id,i)=>({
  id,dir:true,kind:id,part:'Cryptography and certificates',title:i?'Practical labs':'Reference library',body:'',
  tr:{vi:{part:'Mật mã học và chứng chỉ',title:i?'Thực hành':'Thư viện tra cứu',body:''}}
}))
const readings=course.concat(resources)
const pages=new Map(readings.concat(directories).map(l=>[l.id,l]))
const referenceItems=resources.filter(l=>l.kind==='library')
const labItems=resources.filter(l=>l.kind==='labs')
const compactName=s=>normal(s).replaceAll(' ','')
const dirFilters={library:{q:'',group:''},labs:{q:'',group:''}}
const entryLabel=l=>l.kind?L(pages.get(l.kind)).title:number(course.indexOf(l))
const toPage=l=>'<a href="#'+l.id+'">'+titleHTML(L(l).title)+'</a>'
function matchEntry(l,q){
  if(!q.trim())return 0
  const key=compactName(q),title=[l.title,l.tr?.vi?.title||l.vi||''].map(compactName)
  if(!key)return 0
  if(title.includes(key))return 100
  if(title.some(s=>s.startsWith(key)))return 60
  if([l.aliases,l.spec].some(a=>a&&compactName(a).includes(key)))return 45
  if(title.some(s=>s.includes(key)))return 30
  return 0
}
// Focus the practical shelf on operations, formats and interoperability.
const practicalExperiments=new Set('pointbytes tlsflights digestwidth aeswidth localtrust bits readers sampling aes sha mac carry recordsize san der chain credential lifetime proxy clinic sizes merkle'.split(' '))
function experimentIndex(){
  return readings.flatMap(l=>[...l.body.matchAll(/```lab\n(\w+)/g)].filter(([,id])=>practicalExperiments.has(id)).map(([,id])=>({
    id:l.id,lab:id,title:labs[id][0],part:'Interactive',spec:l.title,
    tr:{vi:{title:labWords[labs[id][0]]||labText(labs[id][0]),part:'Tương tác'}}
  })))
}
function directoryPage(dir){
  const v=bilingual, isLib=dir.id==='library', filter=dirFilters[dir.id]
  const entries=isLib?referenceItems:labItems.concat(experimentIndex().filter((x,i,a)=>a.findIndex(y=>y.lab===x.lab)===i))
  const groups=[...new Set(entries.map(l=>l.part))]
  const intro=isLib?v('Look up a name, alias or standard. Each entry includes a practical example, a source and a path back to the course.',
    'Tra tên, tên khác hoặc tiêu chuẩn. Mỗi mục có ví dụ, nguồn và đường dẫn về bài học.'):
    v('Work through a case or jump directly to an experiment. Lab examples use disposable files and fictional hostnames.',
    'Thực hành theo tình huống hoặc mở thẳng thí nghiệm. Ví dụ dùng tệp thử nghiệm và tên máy giả định.')
  const picks=isLib?['ref-p-256','ref-sha-1','ref-sha-256','ref-aes-256','ref-tls-1-3','ref-self-signed-certificate']:['lab-handshake','lab-self','lab-azure']
  const quick='<div class="routes">'+picks.map(id=>toPage(pages.get(id))).join('')+'</div>'
  $('main').innerHTML='<h1>'+L(dir).title+'</h1><p>'+intro+'</p>'+quick+'<div class="directory-tools"><input id="lookup" type="search" aria-label="'+L(dir).title+'" placeholder="'+
    (isLib?'P-256, SHA256, TLS 1.2, RFC 5280…':v('Find a lab…','Tìm bài thực hành…'))+'"><select aria-label="'+v('Category','Nhóm')+'" id="category"><option value="">'+v('All categories','Mọi nhóm')+'</option>'+
    groups.map(g=>'<option value="'+esc(g)+'">'+esc(L(entries.find(l=>l.part===g)).part)+'</option>').join('')+'</select></div><small role="status" id="resultcount"></small><div id="directory"></div><footer><section id="pathnav"></section></footer>'
  const field=$('#lookup'),select=$('#category')
  field.value=filter.q;select.value=filter.group
  const update=()=>{
    filter.q=field.value;filter.group=select.value
    const q=compactName(filter.q)
    const found=entries.filter(l=>(!filter.group||l.part===filter.group)&&(!q||matchEntry(l,filter.q)||
      compactName(l.part+' '+l.tr.vi.part+' '+(l.body||'')+' '+(l.tr.vi.body||'')).includes(q)))
    found.sort((a,b)=>matchEntry(b,filter.q)-matchEntry(a,filter.q))
    $('#resultcount').textContent=found.length+' / '+entries.length
    const rows=items=>items.map(l=>'<a class="match catalog-row" href="#'+l.id+'" '+(l.lab?'data-experiment="'+l.lab+'"':'')+'><span>'+esc(L(l).title)+'</span><small>'+
      esc(l.lab?L(pages.get(l.id)).title:l.spec||L(byId.get(l.lesson)).title)+'</small></a>').join('')
    $('#directory').innerHTML=!found.length?'<p>'+tr('No lectures found.')+'</p>':q?rows(found):
      [...new Set(found.map(l=>l.part))].map(g=>'<h2>'+esc(L(found.find(l=>l.part===g)).part)+'</h2>'+rows(found.filter(l=>l.part===g))).join('')
    marginLinks()
  }
  field.oninput=select.onchange=update
  update()
}
function marginLinks(){
  $('#margin').innerHTML='<strong>'+tr('On this page')+'</strong>'+all('main h2').map((h,i)=>'<button data-heading="'+i+'">'+h.innerHTML+'</button>').join('')
}
function relatedLinks(l){
  const v=bilingual
  const related=l.kind?[byId.get(l.lesson)]:resources.filter(r=>r.lesson===l.id)
  if(!related.length)return ''
  const links=related.map(toPage).join(' · ')
  if(!l.kind)return '<details class="related"><summary>'+v('Reference and labs','Tra cứu và thực hành')+' ('+related.length+')</summary><p>'+links+'</p></details>'
  const siblings=resources.filter(r=>r.part===l.part&&r!==l)
  const practice=labItems.filter(r=>r.lesson===l.lesson&&l.kind==='library')
  const practical=practice.length?'<p>'+tr('Practical labs')+' · '+practice.map(toPage).join(' · ')+'</p>':''
  return '<p>'+v('Course lecture','Bài học')+' · '+links+'</p>'+practical+
    '<div class="routes">'+toPage(pages.get(l.kind))+'</div>'+
    (siblings.length?'<details class="related"><summary>'+v('More in this section','Các mục cùng nhóm')+'</summary><p>'+siblings.map(toPage).join(' · ')+'</p></details>':'')
}
let focusExperiment=''
// Parameters stay language-independent. Translated labels are applied at mount time.
Object.assign(labWords,{
  'Read a P-256 point':'Đọc một điểm P-256','Encoding':'Biểu diễn','Uncompressed':'Không nén','Compressed':'Nén',
  'Compare full handshakes':'So sánh bắt tay đầy đủ','Protocol':'Giao thức','Round trip (ms)':'Khứ hồi (ms)',
  'Hash output lengths':'Độ dài giá trị băm','Digest':'Hàm băm',
  'AES key expansion':'Mở rộng khóa AES','Key bits':'Số bit khóa',
  'Which trust decision fails?':'Bước kiểm tra tin cậy nào sai?','Presented by':'Bên cấp','Local CA':'CA nội bộ',
  'Self-signed leaf':'Đầu cuối tự ký','Local trust':'Tin cậy cục bộ','CA root':'Gốc CA','None installed':'Chưa cài',
  'DNS name':'Tên DNS','api.example.test':'api.example.test','old.example.test':'old.example.test'
})
Object.assign(labs,{
  pointbytes:['Read a P-256 point',[{select:'Encoding',options:['Uncompressed','Compressed'],value:'Uncompressed'}],mode=>{
    // Public base point specified by NIST SP 800-186.
    const x='6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'
    const y='4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'
    const full=mode==='Uncompressed',v=labCopy
    const bars=full?['04','x · 32 B','y · 32 B']:['03','x · 32 B']
    const picture=svg(320,48,bars.join(' + '),bars.map((label,i)=>{
      const start=i===0?2:i===1?38:180,w=i?138:32
      return '<rect x="'+start+'" y="6" width="'+w+'" height="34" rx="4" fill="var(--'+['orange','blue','green'][i]+')" opacity=".22"/>'+text(start+w/2,27,label)
    }).join(''))
    return [picture+lines([['x',x],['y',y],[v('Encoded point','Điểm đã biểu diễn'),full?'04'+x+y:'03'+x]]),
      full?'1 + 32 + 32 = 65 B':v('The y coordinate is odd, so the prefix is 03.','Tọa độ y lẻ nên tiền tố là 03.')+' 1 + 32 = 33 B']
  }],
  tlsflights:['Compare full handshakes',[{select:'Protocol',options:['TLS 1.0','TLS 1.1','TLS 1.2','TLS 1.3'],value:'TLS 1.3'},['Round trip (ms)',5,250,40,5]],(version,ms)=>{
    const v=labCopy,modern=version==='TLS 1.3'
    const labels=modern?['ClientHello + key_share','ServerHello … Finished','Finished + HTTP']:
      ['ClientHello','ServerHello … ServerHelloDone','ClientKeyExchange … Finished','ChangeCipherSpec + Finished','HTTP']
    const height=49+labels.length*35
    const diagram=svg(320,height,labels.join(' · '),
      text(25,14,v('Client','Khách'))+text(295,14,v('Server','Chủ'))+
      '<path d="M25 22V'+(height-8)+' M295 22V'+(height-8)+'" stroke="currentColor" opacity=".35"/>'+
      labels.map((s,i)=>{
        const y=47+i*35,dir=i%2?-1:1,end=dir===1?295:25
        return text(160,y-7,s)+'<path d="M'+(320-end)+' '+y+'H'+end+'m'+(-dir*8)+' -4l'+dir*8+' 4l'+(-dir*8)+' 4" stroke="var(--'+(dir===1?'blue':'orange')+')" fill="none" stroke-width="1.6"/>'
      }).join(''))
    return [diagram,version+' · '+(modern?1:2)+' RTT = '+(modern?ms:2*ms)+' ms · '+v('until request, excluding TCP','đến khi gửi yêu cầu, chưa tính TCP')+
      (['TLS 1.0','TLS 1.1'].includes(version)?v(' · historical only',' · chỉ để học lịch sử'):'')]
  }],
  digestwidth:['Hash output lengths',[{select:'Digest',options:['SHA-1','SHA-224','SHA-256','SHA-384','SHA-512','SHA3-256'],value:'SHA-256'}],name=>{
    const bits=name==='SHA-1'?160:Number(name.split('-')[1]),n=bits/8
    return [cells(Array.from({length:64},(_,i)=>i<n?'ff':'·'),8,(_,i)=>i<n?'near':'out'),
      bits+' bit = '+n+' B = '+2*n+labCopy(' hex digits. Each ff marks one byte of space.',' chữ số hệ 16. Mỗi ff đánh dấu chỗ cho một byte.')]
  }],
  aeswidth:['AES key expansion',[{select:'Key bits',options:['128','192','256'],value:'256'}],k=>{
    const rounds=Number(k)/32+6,v=labCopy
    return [table([v('Quantity','Đại lượng'),v('Value','Giá trị')],[
      [v('Key','Khóa'),k/8+' B'],[v('Block','Khối'),'16 B'],[v('Rounds','Số vòng'),rounds],
      [v('Round keys','Khóa vòng'),rounds+1],[v('Expanded schedule','Lịch khóa mở rộng'),16*(rounds+1)+' B']]),
      v('One initial key plus one per round.','Một khóa ban đầu và một khóa mỗi vòng.')+' '+(rounds+1)+' × 16 = '+16*(rounds+1)+' B']
  }],
  localtrust:['Which trust decision fails?',[
    {select:'Presented by',options:['Local CA','Self-signed leaf'],value:'Local CA'},
    {select:'Local trust',options:['CA root','None installed'],value:'CA root'},
    {select:'DNS name',options:['api.example.test','old.example.test'],value:'api.example.test'}],(issuer,trust,name)=>{
    const v=labCopy,valid=issuer==='Local CA'&&trust==='CA root',match=name==='api.example.test'
    return [table([v('Check','Kiểm tra'),v('Result','Kết quả')],[
      [v('Path to trusted CA','Đường đến CA tin cậy'),valid?'✓':'✗'],['SAN · '+name,match?'✓':'✗']]),
      !valid?v('No approved path. Confirm the intended issuer with the service owner.','Thiếu đường tin cậy. Xác nhận bên cấp dự kiến với chủ dịch vụ.'):
      !match?v('The requested name differs from the SAN.','Tên yêu cầu khác SAN.'):v('Both checks pass under the stated assumptions.','Cả hai bước đều đạt theo giả định.')]
  }]
})
