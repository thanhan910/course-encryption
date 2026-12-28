// Each experiment owns its inputs. Reopening the lesson resets them.
// labs: id -> [title, parameters, draw]. A parameter is [name, min, max, value, step], {text, value} or {select, options, value}.
// draw returns [HTML for the stage, plain text for the result line]. Escape anything the reader typed.
const group=n=>n.toLocaleString(uiLang==='vi'?'vi':'en')
const table=(head,rows)=>'<div class="table"><table class="steps"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const compare=items=>'<div class="compare">'+items.map(([label,value])=>'<div>'+label+'<b>'+value+'</b></div>').join('')+'</div>'
const cells=(values,cols,kind=()=>'')=>'<div class="cells" style="--cols:'+cols+'">'+values.map((v,i)=>'<span class="'+kind(v,i)+'">'+v+'</span>').join('')+'</div>'
const wrap=(label,value,cls='')=>'<div class="line"><small>'+label+'</small><code class="'+cls+'">'+value+'</code></div>'
const lines=items=>'<div class="lines">'+items.map(x=>wrap(...x)).join('')+'</div>'
const letter=n=>String.fromCharCode(65+n)
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
const svg=(w,h,label,body)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>'
const text=(x,y,s,anchor='middle',extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="11" fill="currentColor" '+extra+'>'+s+'</text>'
const show=n=>n.toFixed(4)
// Largest times are shown as powers of ten, small ones in ordinary units.
function duration(log10s){
  if(log10s<-3) return 'under a millisecond'
  const units=[['second',1],['minute',60],['hour',3600],['day',86400],['year',31557600]]
  if(log10s>Math.log10(31557600*1e6)) return '10^'+Math.round(log10s-Math.log10(31557600))+' years'
  const s=10**log10s, [name,size]=units.filter(u=>s>=u[1]).at(-1)||units[0], v=s/size
  return (v<10?+v.toFixed(2):group(Math.round(v)))+' '+name+(v===1?'':'s')
}
function graphLab(label,f,x,lo,hi,top,unit='',digits=3) {
  const X=v=>22+278*(v-lo)/(hi-lo), Y=v=>143-116*v/top
  const points=Array.from({length:181},(_,i)=>{const v=lo+(hi-lo)*i/180;return X(v)+','+Y(f(v))}).join(' ')
  const dotX=X(x), dotY=Y(f(x))
  return svg(320,174,label,'<path d="M22 27H300 M22 85H300" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 4"/>'+
    '<path d="M22 22V143H300" stroke="currentColor" opacity=".4" fill="none"/>'+
    '<polyline points="'+points+'" fill="none" stroke="var(--blue)" stroke-width="2"/>'+
    '<path d="M'+dotX+' 143V'+dotY+'" stroke="var(--orange)" stroke-dasharray="4 3"/>'+
    '<circle cx="'+dotX+'" cy="'+dotY+'" r="4" fill="var(--orange)"/>'+
    '<g fill="currentColor" font-size="12"><text x="22" y="164">'+lo+unit+'</text><text x="300" y="164" text-anchor="end">'+hi+unit+'</text>'+
    '<text x="'+(dotX>230?dotX-7:dotX+7)+'" text-anchor="'+(dotX>230?'end':'start')+'" y="'+Math.max(14,dotY-9)+'">'+f(x).toFixed(digits)+'</text></g>')
}
function bars(label,values,names,active=()=>false,top=Math.max(...values)){
  const w=300/values.length
  return svg(320,170,label,'<path d="M10 140H310" stroke="currentColor" opacity=".4"/>'+values.map((v,i)=>{
    const h=118*v/(top||1)
    return '<rect x="'+(10+i*w+w*.12)+'" y="'+(140-h)+'" width="'+w*.76+'" height="'+h+'" fill="var(--'+(active(i)?'orange':'blue')+')"/>'+(names[i]!==''?text(10+(i+.5)*w,155,names[i]):'')
  }).join(''))
}
const tamperedText=(a,b)=>a===b?'identical':'different'
const primesFor=[5,7,11,13,17,19,23]
const certificate=unbase64('MIICXTCCAeOgAwIBAgIUZ0yTqIGwMnUpU/SVuuFXeddg4RswCgYIKoZIzj0EAwMwPjELMAkGA1UEBhMCQVUxFDASBgNVBAoMC0V4YW1wbGUgTGFiMRkwFwYDVQQDDBB3d3cuZXhhbXBsZS50ZXN0MB4XDTI2MTIyNzAyNTUxMloXDTI3MDMyNzAyNTUxMlowPjELMAkGA1UEBhMCQVUxFDASBgNVBAoMC0V4YW1wbGUgTGFiMRkwFwYDVQQDDBB3d3cuZXhhbXBsZS50ZXN0MHYwEAYHKoZIzj0CAQYFK4EEACIDYgAEPlPTOwZDmxicygO107NbRWuDF7QfyzjG1fJ2BEuT/MOHxYtWOMrpBJHrepNmUNCPschbIADYmdq+2pAAMfmxOmWx2tfC9iLjAGA87+T85LVPhBAk3YOl50gPKnOwntQgo4GhMIGeMB0GA1UdDgQWBBTIYDyqR1wzQyPZ+4e0QpJ/vhtGBDAfBgNVHSMEGDAWgBTIYDyqR1wzQyPZ+4e0QpJ/vhtGBDApBgNVHREEIjAgghB3d3cuZXhhbXBsZS50ZXN0ggxleGFtcGxlLnRlc3QwDAYDVR0TAQH/BAIwADAOBgNVHQ8BAf8EBAMCB4AwEwYDVR0lBAwwCgYIKwYBBQUHAwEwCgYIKoZIzj0EAwMDaAAwZQIwUqA3RcFs3GLeZQiW9Aks+1B93iVHsblgwqMNWZHbY/6mUV6OP9Yye9vOnqago5qhAjEAjWFJ7+ctIi3ZA6CJuD5Ux8VE5zXDDGN42Gb5wA5f3xgFsesw+EqxsschaqltT6+I')
const certificateElements=derElements(certificate)
// Broken chains for the troubleshooting lab: which boxes are drawn and what clients report.
const chainCases={
  'Everything is correct':[['ok','ok','ok'],'The padlock appears','Verify return code: 0 (ok)','Nothing to fix. Watch the expiry date.'],
  'The certificate has expired':[['bad','ok','ok'],'NET::ERR_CERT_DATE_INVALID','10 (certificate has expired)','Renew, install the new file, reload the server, then find out why automatic renewal did not run.'],
  'The name does not match':[['bad','ok','ok'],'NET::ERR_CERT_COMMON_NAME_INVALID','62 (hostname mismatch), if you pass -verify_hostname','Issue a certificate whose SAN list holds the exact name, or fix the server block that picked the wrong certificate.'],
  'The intermediate is not sent':[['ok','missing','ok'],'Often works, because browsers can fetch or remember it','21 (unable to verify the first certificate)','Serve the full chain: your certificate first, then each intermediate.'],
  'The root is not in the trust store':[['ok','ok','missing'],'NET::ERR_CERT_AUTHORITY_INVALID','19 (self-signed certificate in certificate chain) or 20 (unable to get local issuer certificate)','For a private CA, install its root on the client. For a public site, use a publicly trusted CA.'],
  'The certificate is self-signed':[['bad','none','none'],'NET::ERR_CERT_AUTHORITY_INVALID','18 (self-signed certificate)','Get a certificate from a CA the client trusts, or add this exact certificate on a test machine.'],
  'The certificate was revoked':[['bad','ok','ok'],'NET::ERR_CERT_REVOKED, when the browser has the revocation data','0 (ok) unless you ask for a CRL check, then 23 (certificate revoked)','Create a new key, get a new certificate, and find out who revoked the old one and why.'],
  'The issuing CA uses a P-256 key':[['ok','bad','ok'],'Accepted today. From 15 March 2027 the major browsers reject public chains like this','0 (ok). OpenSSL has no such rule','Reissue from a CA whose intermediates and roots use P-384 or RSA.']
}
const algorithmSizes={
  'Key exchange: public key + reply (bytes)':[['X25519',64],['RSA-2048',512],['ML-KEM-512',1568],['ML-KEM-768',2272],['X25519 + ML-KEM-768',2336],['ML-KEM-1024',3136]],
  'Signature: public key + signature (bytes)':[['Ed25519',96],['ECDSA P-384',193],['RSA-2048',512],['ML-DSA-44',3732],['ML-DSA-65',5261],['ML-DSA-87',7219],['SLH-DSA-128s',7888],['SLH-DSA-128f',17120]]
}
const labCopy=(en,vi)=>uiLang==='vi'?vi:en
const labs = {
  tiles:['Arrange equal rows',[['Tiles',1,36,12],['Columns',1,10,3]],(n,c)=>{
    const q=Math.floor(n/c),r=n%c,rows=Math.ceil(n/c)
    const size=Math.min(26,180/rows)
    const eq=n+' = '+q+' × '+c+' + '+r
    const blocks=Array.from({length:c*rows},(_,i)=>{
      const colour=i>=n?'faint':i>=n-r?'orange':'blue'
      return '<rect x="'+(160-c*size/2+i%c*size)+'" y="'+(4+Math.floor(i/c)*size)+'" width="'+(size-1.5)+'" height="'+(size-1.5)+'" rx="1.5" fill="'+(i>=n?'none':'var(--'+colour+')')+'" stroke="var(--'+colour+')" stroke-width=".6"/>'
    }).join('')
    return [svg(320,rows*size+33,eq,blocks+text(160,rows*size+24,eq)),r?
      labCopy('Orange tiles left over','Số ô màu cam còn dư')+' · '+r:
      labCopy('Every row is full. The column count is a divisor.','Mỗi hàng đều đầy. Số cột là một ước số.')]
  }],
  readers:['Who can read the report?',[{select:'Protection',options:['Disk only','TLS on both hops','End to end'],value:'TLS on both hops'}],mode=>{
    const v=labCopy,network=mode==='Disk only',middle=mode!=='End to end'
    const names=[v('Sender','Bên gửi'),v('Network','Đường truyền'),v('Relay','Trạm chuyển'),v('Network','Đường truyền'),v('Recipient','Bên nhận')]
    return [table([v('Location','Vị trí'),v('Report body','Nội dung')],names.map((n,i)=>[n,[true,network,middle,network,true][i]?v('Readable','Đọc được'):v('Encrypted','Đã mã hóa')])),
      network?v('Disk encryption stops at the unlocked device.','Mã hóa ổ đĩa chỉ bảo vệ khi ổ còn khóa.'):middle?v('The relay ends one TLS connection and starts another.','Trạm chuyển kết thúc một kết nối TLS rồi mở kết nối khác.'):v('Only the two endpoints hold the content keys. Routing information is still visible.','Chỉ hai đầu giữ khóa nội dung. Thông tin định tuyến vẫn lộ.')]
  }],
  carry:['Follow the carry',[['A',0,255,200],['B',0,255,100]],(a,b)=>{
    const n=a+b,lo=n%256,hi=Math.floor(n/256),v=labCopy
    const bin=x=>x.toString(2).padStart(8,'0'),hex=x=>x.toString(16).padStart(2,'0')
    return [table([v('Value','Giá trị'),v('Binary','Nhị phân'),v('Decimal','Thập phân')],
      [['A',bin(a),a],['B',bin(b),b],[v('Carry','Nhớ'),hi,hi],[v('Low byte','Byte thấp'),bin(lo),lo]]),
      n+' = '+hi+' × 256 + '+lo+' · Big-endian '+hex(hi)+' '+hex(lo)+' · Little-endian '+hex(lo)+' '+hex(hi)]
  }],
  recordsize:['Count TLS bytes',[['Content length',1,16384,5],['Padding',0,128,0]],(n,p)=>{
    const v=labCopy,body=n+1+p+16
    return [table([v('Part','Thành phần'),'B'],[[v('Outer header','Tiêu đề ngoài'),5],[v('Content','Nội dung'),n],[v('Inner type','Loại bên trong'),1],[v('Padding','Đệm'),p],[v('Tag','Thẻ xác thực'),16]]),
      v('Outer length field','Trường độ dài bên ngoài')+' = '+body+' B · '+v('Total','Tổng')+' = '+(body+5)+' B']
  }],
  credential:['Identify the object',[{select:'Sample',options:['A','B','C','D','E','F'],value:'A'},
    {select:'Your answer',options:['Choose','X.509','CSR','OpenSSH','OpenPGP','PKCS #12','Private key'],value:'Choose'}],(sample,guess)=>{
    const v=labCopy
    const [label,answer,note]={
      A:['-----BEGIN CERTIFICATE-----','X.509',v('Inspect the subject, issuer and extensions.','Xem chủ thể, bên cấp và phần mở rộng.')],
      B:['ssh-ed25519-cert-v01@openssh.com …','OpenSSH',v('Inspect principals and signing CA.','Kiểm tra danh tính được phép và CA ký.')],
      C:['-----BEGIN CERTIFICATE REQUEST-----','CSR',v('This is an application for a certificate.','Đây là yêu cầu cấp chứng chỉ.')],
      D:['-----BEGIN PGP PUBLIC KEY BLOCK-----','OpenPGP',v('Check the fingerprint through a trusted channel.','Đối chiếu dấu vân tay qua kênh đáng tin cậy.')],
      E:['PFX → AuthenticatedSafe → pkcs8ShroudedKeyBag','PKCS #12',v('This container includes a protected private key. Keep it private.','Gói này chứa khóa riêng được bảo vệ. Hãy giữ bí mật.')],
      F:['-----BEGIN PRIVATE KEY-----','Private key',v('Keep the file private. It is not a certificate.','Giữ bí mật tệp này. Đây là khóa riêng.')]
    }[sample]
    return [wrap(sample,label),guess==='Choose'?v('Read the label or parsed structure.','Đọc nhãn hoặc cấu trúc đã phân tích.'):guess===answer?v('Correct. ','Đúng. ')+note:v('Try again. Look at the entire label.','Thử lại. Đọc kỹ toàn bộ nhãn.')]
  }],
  clinic:['Diagnose a connection',[{select:'Case number',options:['1','2','3','4'],value:'1'},
    {select:'Diagnosis',options:['Choose','Name mismatch','Expired leaf','Missing intermediate','Untrusted root'],value:'Choose'}],(id,guess)=>{
    const v=labCopy
    const [answer,fix]={
      1:['Missing intermediate',v('Serve the issuing intermediate on this listener. Retest with an empty intermediate cache.','Cấu hình điểm cuối gửi chứng chỉ trung gian. Thử lại sau khi làm trống bộ nhớ đệm trung gian.')],
      2:['Name mismatch',v('Check the virtual host binding and deploy a certificate covering the requested name.','Kiểm tra liên kết máy chủ ảo và dùng chứng chỉ có tên được yêu cầu.')],
      3:['Untrusted root',v('Check the intended CA with the owner and the approved trust policy for this client.','Xác minh CA dự kiến với chủ dịch vụ và chính sách tin cậy cho máy khách này.')],
      4:['Expired leaf',v('Renew and deploy the leaf. Recheck the serial and dates on every listener.','Gia hạn và cài lại chứng chỉ đầu cuối. Kiểm tra số sê-ri và thời hạn tại từng điểm cuối.')]
    }[id]
    const rows=[['DNS','api.example.test'],['SAN',id==='2'?'app.example.test':'api.example.test'],
      ['notAfter',id==='4'?'2026-05-31':'2026-09-01'],[v('Sent','Đã gửi'),id==='1'?'L':'L, I'],[v('Trusted roots','Gốc tin cậy'),id==='3'?'Z':'R']]
    return [table([v('Evidence','Dữ kiện'),v('Observed','Quan sát')],rows),guess==='Choose'?v('Client date 2026-06-15 UTC. Expected path L → I → R.','Ngày máy khách 2026-06-15 UTC. Chuỗi dự kiến L → I → R.'):guess===answer?v('Correct. ','Đúng. ')+fix:v('Try again. Compare the name, date, sent chain and local roots.','Thử lại. Đối chiếu tên, ngày, chuỗi được gửi và gốc tin cậy cục bộ.')]
  }],
  sampling:['Find a stale server',[['Requests',1,24,4],{select:'Routing',options:['Independent','Sticky'],value:'Independent'}],(n,mode)=>{
    const miss=mode==='Sticky' ? 0.75 : .75**n
    const pct=x=>(x*100).toFixed(1)+'%'
    return [compare([['Fault seen',pct(1-miss)],['Fault missed',pct(miss)]]),
      mode==='Sticky'?'One server handles every request.':'Each request independently chooses one of four servers.']
  }],
  proxy:['Trace two TLS connections',[
    {select:'Edge certificate',options:['shop.example.test','old.example.test'],value:'shop.example.test'},
    {select:'Origin certificate',options:['app.internal.test','shop.example.test'],value:'shop.example.test'},
    {select:'Private root at edge',options:['Trusted','Missing'],value:'Trusted'}
  ],(edge,origin,root)=>{
    const first=edge==='shop.example.test', name=origin==='app.internal.test', trust=root==='Trusted'
    return [table(['TLS','Expected name','Result'],[
      ['A','shop.example.test',first?'OK':'Wrong name'],
      ['B','app.internal.test',!first?'Skipped':!trust?'Unknown issuer':!name?'Wrong name':'OK']
    ]),!first?'The browser stops before sending HTTP.':!trust?'The proxy needs the approved origin trust anchor.':!name?'The origin identity does not match.':'Both connections passed. The application can now handle the request.']
  }],
  sieve:['Sieve of Eratosthenes',[['Primes used',0,4,2]],k=>{
    const used=[2,3,5,7].slice(0,k), by=n=>used.find(p=>n%p===0&&n!==p)
    const values=Array.from({length:100},(_,i)=>i+1), left=values.filter(n=>n>1&&!by(n))
    return [cells(values,10,n=>n===1||by(n)?'out':used.includes(n)?'active':'near'),
      (k?'Crossed out the multiples of '+used.join(', ')+'. ':'Nothing is crossed out except 1. ')+left.length+' numbers remain. '+(k===4?'All of them are prime, because every composite number up to 100 has a prime factor of at most 10.':'Some of them may still be composite.')]
  }],
  euclid:['Run Euclid’s algorithm',[['a',1,300,252],['b',1,300,198]],(a,b)=>{
    const {g,x,y,rows}=egcd(a,b)
    return [table(['a','b','q','r'],rows),'gcd('+a+', '+b+') = '+g+'. Bézout: '+a+'·('+x+') + '+b+'·('+y+') = '+(a*x+b*y)+'.']
  }],
  clock:['Add on a clock',[['Hours on the clock n',3,24,12],['Start a',0,23,9],['Add b',0,30,5]],(n,a,b)=>{
    const s=a%n, r=(a+b)%n, at=(i,d)=>[160+d*Math.sin(2*Math.PI*i/n),110-d*Math.cos(2*Math.PI*i/n)]
    const [x0,y0]=at(s,78),[x1,y1]=at(r,78)
    return [svg(320,220,'Clock with '+n+' positions','<circle cx="160" cy="110" r="78" fill="none" stroke="currentColor" opacity=".3"/>'+
      Array.from({length:n},(_,i)=>{const [x,y]=at(i,96);return text(x,y+4,i,'middle',i===r?'font-weight="600"':'')}).join('')+
      '<path d="M160 110L'+x0+' '+y0+'" stroke="var(--blue)" stroke-width="3"/><path d="M160 110L'+x1+' '+y1+'" stroke="var(--orange)" stroke-width="3"/><circle cx="'+x1+'" cy="'+y1+'" r="4" fill="var(--orange)"/>'),
      a+' + '+b+' = '+(a+b)+' = '+Math.floor((a+b)/n)+'·'+n+' + '+r+', so '+a+' + '+b+' ≡ '+r+' (mod '+n+').']
  }],
  powmod:['Square and multiply',[['Base b',2,50,7],['Exponent e',1,255,77],['Modulus m',2,200,101]],(b,e,m)=>{
    let r=1%m,x=b%m
    const bits=e.toString(2), rows=[...bits].reverse().map((bit,i)=>{
      if(bit==='1') r=r*x%m
      const row=[i,bit,x,r];x=x*x%m;return row
    })
    return [table(['i','bit of e','b^(2^i) mod m','product so far'],rows),
      e+' = '+bits+' in binary. '+b+'^'+e+' mod '+m+' = '+r+' after '+(bits.length-1)+' squarings and '+(popcount([e])-1)+' further multiplications, instead of '+plural(e-1,'multiplication')+'.']
  }],
  cycle:['Walk through the powers of g',[['Prime (index: 5, 7, 11, 13, 17, 19, 23)',1,7,4],['g',2,22,2]],(i,g)=>{
    const p=primesFor[i-1], a=g%p
    if(a<1) return ['<div class="readout">g ≡ 0 (mod '+p+')</div>','Zero is not invertible, so its powers never return to 1. Choose another g.']
    const at=v=>[160+82*Math.sin(2*Math.PI*v/p),110-82*Math.cos(2*Math.PI*v/p)]
    const path=[1];while(path.length===1||path.at(-1)!==1)path.push(path.at(-1)*a%p)
    const n=path.length-1
    return [svg(320,220,'Powers of '+a+' modulo '+p,'<polyline fill="none" stroke="var(--blue)" stroke-width="1.6" points="'+path.map(v=>at(v).join(',')).join(' ')+'"/>'+
      Array.from({length:p-1},(_,k)=>k+1).map(v=>{const [x,y]=at(v),on=path.includes(v);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+(on?'var(--orange)':'var(--faint)')+'"/>'+text(160+(x-160)*1.2,114+(y-110)*1.2,v)}).join('')),
      'Powers of '+a+' mod '+p+': '+path.join(', ')+'. The order is '+n+(n===p-1?', so '+a+' is a generator: it reaches every nonzero residue.':', which divides '+(p-1)+'. '+a+' reaches '+n+' of the '+(p-1)+' nonzero residues.')]
  }],
  crt:['Glue residues mod 3 and mod 5',[['x mod 3',0,2,2],['x mod 5',0,4,3]],(r,s)=>{
    const at=(i,j)=>[...Array(15).keys()].find(n=>n%3===i&&n%5===j), x=at(r,s)
    return ['<div class="readout">rows: x mod 3 · columns: x mod 5</div>'+cells([0,1,2].flatMap(i=>[0,1,2,3,4].map(j=>at(i,j))),5,(v,k)=>v===x?'active':Math.floor(k/5)===r||k%5===s?'near':''),
      'The unique x in 0…14 with x ≡ '+r+' (mod 3) and x ≡ '+s+' (mod 5) is '+x+'. Every cell holds a different number.']
  }],
  millerrabin:['Test a number for primality',[['Odd number n',5,2101,561,2],['Base a',2,20,2]],(n,a)=>{
    if(a%n===0||a%n===n-1||a%n===1) return ['<div class="readout">a ≡ '+(a%n)+' (mod '+n+')</div>','This base says nothing about n. Choose another.']
    const {d,s,chain,passes}=millerRabin(n,a%n)
    return [table(['power','value mod n'],chain.map((v,i)=>[a+'^'+d*2**i,v===n-1?v+' = −1':v])),
      n+' − 1 = 2^'+s+' · '+d+'. '+(passes?(isPrime(n)?n+' passes, and it is prime.':n+' passes although it is composite, so '+a+' is a “liar” for it. Try another base.'):'Neither the first value is 1 nor does −1 appear, so '+n+' is certainly composite. No factor was needed.')]
  }],
  nfs:['How strong is an RSA key?',[['Modulus length in bits',512,8192,2048,256]],L=>{
    const bits=nfsBits(L)
    return [graphLab('Estimated strength of RSA in bits',nfsBits,L,512,8192,210,'',0),'RSA-'+L+' resists the best known classical factoring method about as well as a '+Math.round(bits)+'-bit symmetric key. This is an estimate, not a proof.']
  }],
  gf:['Multiply two bytes in GF(2⁸)',[['a',0,255,87],['b',0,255,131]],(a,b)=>{
    const poly=n=>n?[7,6,5,4,3,2,1,0].filter(i=>n>>i&1).map(i=>i>1?'x^'+i:i?'x':'1').join(' + '):'0', c=gfMul(a,b)
    return [table(['','hex','binary','polynomial'],[['a',a],['b',b],['a·b',c]].map(([n,v])=>[n,hex([v]),v.toString(2).padStart(8,'0'),poly(v)])),
      'The polynomial product is reduced modulo x^8 + x^4 + x^3 + x + 1 (hex 11b). '+(a&&b?'The result is never 0 when both factors are nonzero.':'Zero times anything is 0.')]
  }],
  caesar:['Shift the alphabet',[{text:'Message',value:'Attack at dawn'},['Shift',0,25,3]],(s,k)=>[
    lines([['alphabet','ABCDEFGHIJKLMNOPQRSTUVWXYZ'],['becomes',shiftText('ABCDEFGHIJKLMNOPQRSTUVWXYZ',k)],['ciphertext',esc(shiftText(s,k))]]),
    'Shift by '+k+' to encrypt and by '+mod(-k,26)+' to decrypt. '+(k===13?'With 13, the same operation does both (ROT13).':k?'An attacker needs at most 25 guesses.':'A shift of 0 hides nothing.')]],
  frequency:['Let the letter counts betray the shift',[{text:'Message',value:'The most frequent letters in an English message remain the most frequent after a shift'},['Secret shift',0,25,7]],(s,k)=>{
    const c=shiftText(s,k), only=letters(c)
    if(only.length<2) return ['<div class="readout">Type a longer message.</div>','Frequency analysis needs letters to count.']
    const counts=Array.from({length:26},(_,i)=>[...only].filter(x=>x===letter(i)).length), guess=guessShift(c), top=counts.indexOf(Math.max(...counts))
    return [lines([['ciphertext',esc(c)]])+bars('Letter counts in the ciphertext',counts,counts.map((_,i)=>letter(i)),i=>i===top),
      'Most frequent letter: '+letter(top)+'. The best match with English gives shift '+guess+': “'+shiftText(c,-guess).slice(0,60)+(c.length>60?'…':'')+'”. '+(guess===k?'The key is recovered.':'The text is too short or unusual, so the guess is wrong.')]
  }],
  vigenere:['Repeat a keyword',[{text:'Message',value:'Defend the east wall of the castle'},{text:'Keyword',value:'LEMON'}],(s,k)=>{
    const key=letters(k)||'A', c=vigenere(s,key)
    let i=0
    return [lines([['message',esc(s.toUpperCase())],['key',esc(s.toUpperCase().replace(/[A-Z]/g,()=>key[i++%key.length]))],['ciphertext',esc(c)]]),
      'The keyword gives '+plural(new Set(key).size,'different shift')+', repeating every '+plural(key.length,'letter')+'. Decrypting: “'+vigenere(c,key,-1)+'”.']
  }],
  columns:['Wrap a message around a rod',[{text:'Message',value:'WE ARE DISCOVERED FLEE AT ONCE'},['Letters per turn',2,10,6]],(s,n)=>{
    const m=[...letters(s)]
    while(m.length%n) m.push('X')
    const c=Array.from({length:n},(_,j)=>m.filter((_,i)=>i%n===j).join('')).join('')
    return [cells(m,n)+lines([['read down the columns',c]]),'The letters are the same, only their order changed. Letter counts still look like English, which tells an attacker that this is a transposition.']
  }],
  enigma:['Type on an Enigma machine',[{text:'Message',value:'AAAAAAAAAA'},{select:'Left rotor',options:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],value:'A'},{select:'Middle rotor',options:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],value:'A'},{select:'Right rotor',options:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],value:'A'}],(s,a,b,c)=>{
    const start=[a,b,c].map(x=>x.charCodeAt(0)-65), out=enigma(s,start)
    return [lines([['typed',letters(s)||'–'],['lamps',out||'–'],['typed again from '+a+b+c,enigma(out,start)||'–']]),'The same setting decrypts. No letter ever lights up as itself, a flaw that codebreakers used.']
  }],
  otp:['Reuse a one-time pad',[{text:'Message 1',value:'MEET AT NOON'},{text:'Message 2',value:'SEND MONEY X'},{select:'Pad for message 2',options:['the same pad','a fresh pad'],value:'the same pad'}],(a,b,mode)=>{
    const x=utf8(a),y=utf8(b),n=Math.min(x.length,y.length)
    if(!n) return ['<div class="readout">Type two messages.</div>','Both messages need at least one character.']
    const pad=s=>Array.from({length:Math.ceil(n/32)},(_,i)=>sha256(utf8(s+i))).flat().slice(0,n)
    const p1=pad('first'),p2=mode==='the same pad'?p1:pad('second'), c1=p1.map((k,i)=>k^x[i]),c2=p2.map((k,i)=>k^y[i])
    return [lines([['ciphertext 1',hex(c1)],['ciphertext 2',hex(c2)],['ciphertext 1 ⊕ 2',hex(c1.map((v,i)=>v^c2[i]))],['message 1 ⊕ 2',hex(x.slice(0,n).map((v,i)=>v^y[i]))]]),
      mode==='the same pad'?'The last two rows agree: the pad cancelled out. Every 00 marks a place where both messages have the same character.':'The last two rows are unrelated. With a fresh pad, the ciphertexts reveal nothing except the length.']
  }],
  bits:['See text as numbers',[{text:'Text',value:'Hé!'}],s=>{
    const chars=[...s].slice(0,8), b=utf8(chars.join(''))
    if(!b.length) return ['<div class="readout">Type something.</div>','An empty text has no bytes.']
    return [table(['character','UTF-8 bytes','binary','hex'],chars.map(c=>{const u=utf8(c);return [esc(c),u.join(' '),u.map(v=>v.toString(2).padStart(8,'0')).join(' '),hex(u)]}))+lines([['Base64',base64(b)]]),
      plural(chars.length,'character')+', '+plural(b.length,'byte')+', '+8*b.length+' bits. Base64 writes 6 bits per character, so 3 bytes become 4 characters.']
  }],
  keyspace:['Try every key',[['Key length in bits',8,256,56,8],['Guesses per second: 10^',6,24,12]],(n,g)=>{
    const t=n*Math.log10(2)-g-Math.log10(2)
    return [compare([['Number of keys','2^'+n],['Average time',duration(t)]]),'On average the right key turns up halfway through, after 2^'+(n-1)+' guesses. Each extra bit doubles the time.']
  }],
  feistel:['Run a toy Feistel cipher backwards',[['Left half',0,15,9],['Right half',0,15,4],['Key',0,15,11],['Rounds',1,6,4]],(L,R,k,n)=>{
    const F=(x,i)=>(x*x+k+i*5)%16, rows=[[0,L,R]]
    let l=L,r=R
    for(let i=1;i<=n;i++){[l,r]=[r,l^F(r,i)];rows.push([i,l,r])}
    const end=[l,r]
    for(let i=n;i>=1;i--)[l,r]=[r^F(l,i),l]
    return [table(['round','left','right'],rows),'Encrypts to ('+end+'). Running the rounds in reverse order gives ('+l+','+r+') again, although F(x) = x² + k + 5i mod 16 cannot itself be inverted.']
  }],
  aes:['Flip one bit in AES-128',[['Bit to flip',0,127,0],['Rounds completed',0,10,2]],(bit,r)=>{
    const key=Array.from({length:16},(_,i)=>i), a=Array.from({length:16},(_,i)=>17*i), b=[...a]
    b[bit>>3]^=128>>(bit&7)
    const x=aesStates(a,key)[r], y=aesStates(b,key)[r], d=x.map((v,i)=>v^y[i])
    const view=s=>cells([0,1,2,3].flatMap(row=>[0,1,2,3].map(c=>hex([s[4*c+row]]))),4,(_,i)=>d[4*(i%4)+(i>>2)]?'active':'')
    return ['<div class="figure">'+view(x)+'original input</div><div class="figure">'+view(y)+'one bit flipped</div>',
      'After '+plural(r,'round')+', '+plural(d.filter(Boolean).length,'byte')+' and '+popcount(d)+' of 128 bits differ. '+(r<2?'The change is still local.':r===2?'Two rounds spread one byte over the whole state.':'About half the bits differ, as for unrelated blocks.')]
  }],
  ecb:['Encrypt a picture',[{select:'Mode',options:['No encryption','ECB','CTR'],value:'ECB'}],mode=>{
    const art=['................','....########....','...#........#...','..#..........#..','..#..##..##..#..','..#..##..##..#..','..#..........#..','..#..#....#..#..','..#...####...#..','...#........#...','....########....','................'], key=Array.from({length:16},(_,i)=>i*7+1)
    const px=[...art.join('')].map((c,i)=>{
      if(mode==='No encryption') return c==='#'?0.9:0.08
      const block=Array(16).fill(c==='#'?1:0), out=mode==='ECB'?aesStates(block,key)[10]:aesStates([...Array(15).fill(0),i],key)[10].map((v,j)=>v^block[j])
      return out[0]/255
    })
    return ['<div class="heat" style="--cols:16">'+px.map(v=>'<span style="background:color-mix(in srgb,var(--blue) '+Math.round(v*100)+'%,var(--raised))"></span>').join('')+'</div>',
      mode==='ECB'?'Each pixel is one AES block. Equal blocks give equal ciphertext, so the drawing survives encryption.':mode==='CTR'?'The same key and the same picture, but every block is masked with a different counter value. The drawing is gone.':'The picture before encryption. Each pixel stands for one 16-byte block.']
  }],
  sha:['Hash two messages',[{text:'First message',value:'Pay Bob 100 dollars'},{text:'Second message',value:'Pay Bob 900 dollars'}],(a,b)=>{
    const x=sha256(utf8(a)),y=sha256(utf8(b)),n=popcount(x.map((v,i)=>v^y[i]))
    return [lines([['SHA-256 of the first',hex(x)],['SHA-256 of the second',hex(y)]]),n?n+' of 256 output bits differ ('+Math.round(n/2.56)+'%). Around half is what unrelated random outputs would give.':'The messages are identical, so the hashes are too.']
  }],
  birthday:['How soon do two birthdays collide?',[['People in the room',2,80,23]],n=>{
    const f=k=>{let q=1;for(let i=0;i<Math.round(k);i++)q*=1-i/365;return 1-q}
    return [graphLab('Probability of a shared birthday',f,n,2,80,1),n+' people form '+n*(n-1)/2+' pairs. The probability that two share a birthday is '+(100*f(n)).toFixed(1)+'%.']
  }],
  mac:['Tamper with a message',[{text:'Sent',value:'Pay Bob 100 dollars'},{text:'Received',value:'Pay Eve 100 dollars'},{text:'Shared key',value:'correct horse'}],(a,b,k)=>{
    const s=hmac(utf8(k),utf8(a)),t=hmac(utf8(k),utf8(b)),same=hex(s)===hex(t)
    return [lines([['tag that was sent',hex(s)],['tag the receiver computes',hex(t),same?'good':'bad']]),same?'The tags match, so the receiver accepts the message.':'The tags differ, so the receiver rejects the message. Without the key, nobody can compute a valid tag for the new text.']
  }],
  password:['Guess a password',[['Length',4,24,8],{select:'Characters',options:['digits (10)','lower case (26)','letters and digits (62)','all printable (94)'],value:'letters and digits (62)'},{select:'Stored with',options:['SHA-256, one graphics card','bcrypt, cost 12, one graphics card','Argon2id, 64 MiB, one graphics card'],value:'SHA-256, one graphics card'}],(n,set,how)=>{
    const size=Number(set.match(/\((\d+)\)/)[1]), rate={S:10,b:3,A:3}[how[0]], bits=n*Math.log2(size)
    return [compare([['Entropy',bits.toFixed(1)+' bits'],['Average time',duration(bits*Math.log10(2)-Math.log10(2)-rate)]]),'Assumes a random password and about 10^'+rate+' guesses per second, an order-of-magnitude figure. Passwords that people invent fall much sooner.']
  }],
  dh:['Agree on a secret in public',[['Alice’s secret a',1,21,6],['Bob’s secret b',1,21,15]],(a,b)=>{
    const p=23,g=5,A=powMod(g,a,p),B=powMod(g,b,p)
    return [table(['who','computes','result'],[['Alice sends','5^'+a+' mod 23',A],['Bob sends','5^'+b+' mod 23',B],['Alice','B^a = '+B+'^'+a+' mod 23',powMod(B,a,p)],['Bob','A^b = '+A+'^'+b+' mod 23',powMod(A,b,p)]]),
      'Both hold 5^(ab) = '+powMod(g,a*b,p)+'. An eavesdropper sees 23, 5, '+A+' and '+B+'. With a 23-element clock they can try every exponent. With a 2048-bit prime they cannot.']
  }],
  dlog:['Find the exponent',[['x',0,100,42]],x=>{
    const p=101,g=2,pts=Array.from({length:101},(_,i)=>[i,powMod(g,i,p)]), y=powMod(g,x,p)
    return [svg(320,200,'Values of 2^x mod 101','<path d="M20 10V180H310" fill="none" stroke="currentColor" opacity=".4"/>'+pts.map(([i,v])=>'<circle cx="'+(20+2.85*i)+'" cy="'+(180-1.65*v)+'" r="'+(i===x?5:1.8)+'" fill="var(--'+(i===x?'orange':'blue')+')"/>').join('')+text(165,196,'x')),
      '2^'+x+' mod 101 = '+y+'. Going from x to the value is quick. Going back means searching a cloud with no visible trend.']
  }],
  rsa:['Build a small RSA key',[{select:'p',options:[5,7,11,13,17],value:5},{select:'q',options:[19,23,29,31],value:23},['Message m',0,94,42]],(ps,qs,m)=>{
    const p=+ps,q=+qs,n=p*q,phi=(p-1)*(q-1),e=[3,5,7,11,13,17].find(x=>egcd(x,phi).g===1),d=inverseMod(e,phi),c=powMod(m,e,n)
    return [table(['step','value'],[['n = p·q',n],['φ = (p−1)(q−1)',phi],['public exponent e',e],['private exponent d',d],['e·d mod φ',e*d%phi],['c = m^e mod n',c],['c^d mod n',powMod(c,d,n)]]),
      'Public key ('+n+', '+e+'), private key '+d+'. Message '+m+' encrypts to '+c+' and decrypts to '+powMod(c,d,n)+'.'+(m<2?' Notice that 0 and 1 never change: textbook RSA needs padding.':'')]
  }],
  curvereal:['Add two points on a curve',[['x of P',-1.7,2.4,-1,0.1],['x of Q',-1.7,2.4,0.5,0.1]],(x1,x2)=>{
    const f=x=>x*x*x-2*x+2, X=x=>150+42*x, Y=y=>125-22*y, y1=Math.sqrt(Math.max(0,f(x1))), y2=Math.sqrt(Math.max(0,f(x2)))
    const s=Math.abs(x1-x2)<1e-9?(3*x1*x1-2)/(2*y1):(y2-y1)/(x2-x1), x3=s*s-x1-x2, y3=s*(x3-x1)+y1
    const branch=sign=>{const pts=[];for(let x=-1.7692;x<=4;x+=0.02)pts.push(X(x).toFixed(1)+','+Y(sign*Math.sqrt(Math.max(0,f(x)))).toFixed(1));return '<polyline points="'+pts.join(' ')+'" fill="none" stroke="var(--blue)" stroke-width="2"/>'}
    const dot=(x,y,n,c)=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4" fill="var(--'+c+')"/>'+text(X(x)+8,Y(y)-7,n,'start')
    return [svg(320,250,'Curve y^2 = x^3 - 2x + 2','<path d="M0 125H320M150 0V250" stroke="currentColor" opacity=".2"/>'+branch(1)+branch(-1)+
      '<path d="M'+X(-4)+' '+Y(y1+s*(-4-x1))+'L'+X(5)+' '+Y(y1+s*(5-x1))+'" stroke="currentColor" opacity=".5"/><path d="M'+X(x3)+' '+Y(y3)+'V'+Y(-y3)+'" stroke="var(--orange)" stroke-dasharray="4 3"/>'+dot(x1,y1,'P','purple')+dot(x2,y2,x1===x2?'':'Q','purple')+dot(x3,-y3,'P+Q','orange')),
      'The line'+(x1===x2?' is tangent at P = Q and':' through P and Q')+' meets the curve again at x = '+x3.toFixed(2)+'. Its mirror image is P + Q = ('+x3.toFixed(2)+', '+(-y3).toFixed(2)+')'+(Math.abs(x3)>4?', outside this picture.':'.')]
  }],
  curve:['Multiply a point on a finite curve',[['k',1,19,2]],k=>{
    const p=17,a=2,G=[5,1],R=curveMul(k,G,a,p), pts=[]
    for(let x=0;x<p;x++)for(let y=0;y<p;y++)if((y*y-x*x*x-2*x-2)%p===0||mod(y*y-x*x*x-2*x-2,p)===0)pts.push([x,y])
    const X=x=>40+15*x,Y=y=>262-15*y
    return [svg(320,280,'Points of y^2 = x^3 + 2x + 2 modulo 17','<path d="M40 14V262H290" fill="none" stroke="currentColor" opacity=".4"/>'+pts.map(([x,y])=>{const on=R&&R[0]===x&&R[1]===y,g=x===5&&y===1;return '<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(on?6:3.5)+'" fill="var(--'+(on?'orange':g?'purple':'blue')+')"/>'}).join('')+text(X(5),Y(1)+16,'G')+text(X(16),276,'16')+text(28,Y(16)+4,'16')),
      k+'·G = '+(R?'('+R+')':'the point at infinity')+' for G = (5, 1). '+(k===19?'After 19 steps the walk is back at the identity, so G has order 19.':'The points jump around without a pattern you could follow backwards.')]
  }],
  shamir:['Split a secret in two shares',[['Secret',0,20,13],['Random slope',-4,4,2],['Attacker’s guess',0,20,6]],(s,a,g)=>{
    const X=x=>40+62*x,Y=y=>200-4.6*(y+16)/1, y1=s+a,y2=s+2*a, m=y1-g
    return [svg(320,220,'Two lines through one share','<path d="M40 8V212M20 '+Y(0)+'H310" stroke="currentColor" opacity=".3"/><path d="M'+X(0)+' '+Y(s)+'L'+X(4)+' '+Y(s+4*a)+'" stroke="var(--blue)" stroke-width="2"/><path d="M'+X(0)+' '+Y(g)+'L'+X(4)+' '+Y(g+4*m)+'" stroke="var(--orange)" stroke-dasharray="4 4"/>'+
      '<circle cx="'+X(0)+'" cy="'+Y(s)+'" r="4" fill="var(--blue)"/><circle cx="'+X(1)+'" cy="'+Y(y1)+'" r="5" fill="var(--purple)"/><circle cx="'+X(2)+'" cy="'+Y(y2)+'" r="5" fill="var(--purple)"/>'+text(X(1)+9,Y(y1)-8,'share 1','start')+text(X(2)+9,Y(y2)-8,'share 2','start')),
      'Shares: (1, '+y1+') and (2, '+y2+'). Together they fix the line and the secret '+s+'. Share 1 alone also fits the dashed line with secret '+g+', and any other secret.']
  }],
  paillier:['Add numbers without decrypting them',[['First number',0,70,20],['Second number',0,70,31]],(a,b)=>{
    const x=paillierEncrypt(a,7),y=paillierEncrypt(b,17),z=x*y%paillier.n**2
    return [table(['','value'],[['Enc('+a+')',x],['Enc('+b+')',y],['product mod 143²',z],['decrypted product',paillierDecrypt(z)]]),'Whoever multiplied the ciphertexts never saw '+a+' or '+b+', yet the result decrypts to their sum '+(a+b)+'.']
  }],
  timing:['Read a PIN from the clock',[{text:'Guess (secret is 4 digits)',value:'1234'},{select:'Comparison',options:['stops at the first difference','always checks everything'],value:'stops at the first difference'}],(g,how)=>{
    const secret='4719', digits=[...g.replace(/\D/g,'').padEnd(4,'0').slice(0,4)]
    let same=0;while(same<4&&digits[same]===secret[same])same++
    const t=how[0]==='s'?Math.min(4,same+1):4
    return [cells(digits,4,(_,i)=>i<t?'near':'')+compare([['Time taken',t+' steps']]),how[0]==='s'?(same===4?'Found. An attacker needs about 10 guesses per digit, 40 in total, instead of 10,000.':'The highlighted digits were compared. The time reveals that the first '+plural(same,'digit')+(same===1?' is':' are')+' right. Change one digit at a time.'):'The time is the same for every guess, so it reveals nothing.']
  }],
  der:['Walk through a real certificate',[['Element',1,certificateElements.length,1]],i=>{
    const e=certificateElements[i-1], first=certificate.slice(e.offset,e.offset+e.head), rest=certificate.slice(e.offset+e.head,e.offset+e.head+e.length)
    return [lines([['tag and length',hex(first).replace(/../g,'$& ')],['content',hex(rest.slice(0,48)).replace(/../g,'$& ')+(rest.length>48?'…':'')||'–'],['meaning',esc(derValue(e))]]),
      'Byte '+e.offset+', depth '+e.depth+': tag '+hex([e.tag])+' = '+(derTags[e.tag]||'context tag')+', '+plural(e.length,'byte')+' of content. The whole certificate has '+certificate.length+' bytes.']
  }],
  san:['Does this certificate cover this name?',[{text:'Names in the certificate',value:'example.com, *.example.com'},{text:'Name in the address bar',value:'api.eu.example.com'}],(names,host)=>{
    const list=names.split(',').map(s=>s.trim()).filter(Boolean)
    if(!list.length) return ['<div class="readout">No names</div>','A certificate without subject alternative names matches nothing.']
    const hit=list.filter(n=>hostMatches(n,host))
    return [table(['SAN entry','matches?'],list.map(n=>[esc(n),hit.includes(n)?'yes':'no'])),hit.length?'The browser accepts the name because of '+hit[0]+'.':'No entry matches, so the browser shows a name error. A wildcard covers exactly one label: *.example.com covers api.example.com, but neither example.com nor api.eu.example.com.']
  }],
  lifetime:['Count the renewals',[['Certificates you run',1,500,40],{select:'Longest lifetime',options:['398 days (until March 2026)','200 days (from March 2026)','100 days (from March 2027)','47 days (from March 2029)'],value:'100 days (from March 2027)'},['Minutes per manual renewal',5,120,30,5]],(n,life,min)=>{
    const days=parseInt(life), each=365/(days*2/3), total=n*each
    return [compare([['Renewals a year',group(Math.round(total))],['Hours by hand',group(Math.round(total*min/60))]]),'Renewing after two thirds of '+days+' days means '+each.toFixed(1)+' renewals per certificate per year.']
  }],
  chain:['Break a certificate chain',[{select:'What is wrong?',options:Object.keys(chainCases),value:'The intermediate is not sent'}],c=>{
    const [state,browser,openssl,fix]=chainCases[c], names=['www.example.com','Intermediate CA','Root CA'], notes=['sent by the server','sent by the server','in the trust store']
    const color={ok:'green',bad:'red',missing:'amber'}
    return [svg(320,210,c,state.map((s,i)=>{
      if(s==='none') return ''
      const y=8+68*(2-i)
      return '<rect x="50" y="'+y+'" width="220" height="42" rx="6" fill="'+(s==='missing'?'none':'var(--raised)')+'" stroke="var(--'+color[s]+')" stroke-width="1.6" '+(s==='missing'?'stroke-dasharray="5 4"':'')+'/>'+text(160,y+18,names[i])+text(160,y+33,s==='missing'?'missing: should be '+notes[i]:notes[i],'middle','opacity=".65"')+(i&&state[i]!=='none'?'<path d="M160 '+(y+42)+'v26" stroke="currentColor" opacity=".5"/>'+text(168,y+59,'signs','start','opacity=".65"'):'')
    }).join(''))+lines([['Chrome',esc(browser)],['openssl s_client',esc(openssl)]]),'Fix: '+fix]
  }],
  qubit:['Turn a qubit',[['Angle θ (degrees)',0,180,60]],t=>{
    const r=t*Math.PI/360,a=Math.cos(r),b=Math.sin(r)
    return [bars('Probabilities of the outcomes',[a*a,b*b],['0','1'],i=>i===1,1),'State = '+a.toFixed(3)+'|0⟩ + '+b.toFixed(3)+'|1⟩. Measuring gives 0 with probability '+(100*a*a).toFixed(1)+'% and 1 with probability '+(100*b*b).toFixed(1)+'%.']
  }],
  period:['Hear the period in the peaks',[['Period r',2,12,4],['Register size: 2^',5,7,6]],(r,t)=>{
    const Q=2**t, n=Math.ceil(Q/r), prob=Array.from({length:Q},(_,k)=>{
      let re=0,im=0
      for(let j=0;j<n;j++){const w=2*Math.PI*j*r*k/Q;re+=Math.cos(w);im+=Math.sin(w)}
      return (re*re+im*im)/(n*Q)
    })
    const top=prob.map((v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]).slice(0,r).map(x=>x[1]).sort((a,b)=>a-b)
    return [bars('Measurement probabilities after the quantum Fourier transform',prob,prob.map((_,k)=>k%(Q/8)===0?k:''),k=>top.includes(k)),'Peaks near multiples of '+Q+'/'+r+' = '+(+(Q/r).toFixed(2))+': '+top.join(', ')+'. One measurement returns one of them at random, and its fraction k/'+Q+' reveals r.']
  }],
  shor:['Factor with an order',[{select:'N',options:[15,21,33,35,39,51,55,77,91],value:21},['a',2,50,2]],(Ns,a0)=>{
    const N=+Ns,a=a0%N,g=egcd(a,N).g
    if(a<2) return ['<div class="readout">a ≡ '+a+' (mod '+N+')</div>','Choose another a.']
    if(g>1) return [compare([['gcd(a, N)',g]]),'Lucky: '+a+' already shares the factor '+g+' with '+N+'.']
    const r=orderMod(a,N), powers=Array.from({length:r+1},(_,i)=>powMod(a,i,N))
    if(r%2) return [lines([['powers of a',powers.join(', ')]]),'The order is r = '+r+', which is odd. Try another a.']
    const h=powMod(a,r/2,N)
    if(h===N-1) return [lines([['powers of a',powers.join(', ')]]),'The order is r = '+r+', but a^(r/2) ≡ −1 (mod '+N+'). This a gives only trivial factors. Try another.']
    const x=egcd(h-1,N).g,y=egcd(h+1,N).g
    return [lines([['powers of a',powers.join(', ')]])+compare([['order r',r],['a^(r/2)',h],['factors',x+' × '+y]]),'gcd('+h+' − 1, '+N+') = '+x+' and gcd('+h+' + 1, '+N+') = '+y+'. Only finding r needs a quantum computer. The rest is Euclid.']
  }],
  grover:['Amplify the right key',[['Key bits n',2,10,6],['Iterations k',0,30,3]],(n,k)=>{
    const N=2**n,t=Math.asin(1/Math.sqrt(N)),f=x=>Math.sin((2*x+1)*t)**2, best=Math.max(1,Math.floor(Math.PI/(4*t)))
    return [graphLab('Success probability by iteration',f,k,0,30,1),'Among '+N+' keys, '+plural(k,'iteration')+' give the right one with probability '+(100*f(k)).toFixed(1)+'%. The first peak is near k = '+best+', about (π/4)·√'+N+'. More iterations overshoot.']
  }],
  mosca:['Are you already late?',[['Years the data must stay secret',0,30,10],['Years your migration takes',1,15,5],['Years until a quantum computer can break it',1,30,9]],(x,y,z)=>{
    const s=290/Math.max(x+y,z,1), bar=(from,len,top,c,label)=>'<rect x="'+(15+from*s)+'" y="'+top+'" width="'+Math.max(0,len*s-2)+'" height="24" rx="3" fill="var(--'+c+')" opacity=".75"/>'+text(15+from*s,top-5,label,'start')
    return [svg(320,120,'Timeline','<g>'+bar(0,y,22,'blue','migration: '+y)+(x?bar(y,x,22,'purple','secrecy: '+x):'')+bar(0,z,78,'orange','quantum computer: '+z)+'</g>'),x+y>z?'Late by '+plural(x+y-z,'year')+'. Traffic recorded before you finish can be read while it still matters.':'On time, with '+plural(z-x-y,'year')+' to spare. The third number is a guess, so leave a margin.']
  }],
  lattice:['Find the nearest lattice point',[['Skew of the basis',0,6,3],['Target x',-3,3,1.4,0.1],['Target y',-2,2,0.7,0.1]],(k,tx,ty)=>{
    // Lattice of integer points scaled by (1, 1). The good basis is (1,0),(0,1); the bad one is (1,0)+k(...) with the same span.
    const b1=[k+1,k],b2=[k+2,k+1], det=b1[0]*b2[1]-b1[1]*b2[0]
    const c1=Math.round((tx*b2[1]-ty*b2[0])/det),c2=Math.round((b1[0]*ty-b1[1]*tx)/det), bad=[c1*b1[0]+c2*b2[0],c1*b1[1]+c2*b2[1]], good=[Math.round(tx),Math.round(ty)]
    const X=x=>160+26*x,Y=y=>110-26*y, dist=p=>Math.hypot(p[0]-tx,p[1]-ty)
    let dots=''
    for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)dots+='<circle cx="'+X(i)+'" cy="'+Y(j)+'" r="2" fill="currentColor" opacity=".5"/>'
    const arrow=(v,c)=>'<path d="M'+X(0)+' '+Y(0)+'L'+X(v[0])+' '+Y(v[1])+'" stroke="var(--'+c+')" stroke-width="2"/>', ring=(p,c)=>'<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="7" fill="none" stroke="var(--'+c+')" stroke-width="2"/>'
    const fine=Math.abs(dist(bad)-dist(good))<1e-9
    return [svg(320,220,'Integer lattice with a skewed basis',dots+arrow(b1,'purple')+arrow(b2,'purple')+ring(good,'green')+ring(bad,'orange')+'<path d="M'+(X(tx)-4)+' '+(Y(ty)-4)+'l8 8m0 -8l-8 8" stroke="var(--red)" stroke-width="2"/>'),
      'Both bases (1,0),(0,1) and ('+b1+'),('+b2+') generate the same dots. Rounding with the first finds a nearest point ('+good+') at distance '+dist(good).toFixed(2)+'. Rounding with the skewed one gives ('+bad+') at distance '+dist(bad).toFixed(2)+(fine?'. Here both succeed.':'. The bad basis fails.')]
  }],
  lwe:['Hide a bit in noise',[['Bit',0,1,1],['Noise size e',0,40,3]],(bit,e)=>{
    const r=lweDecrypt(bit,e),q=toyLwe.q,at=(v,d)=>[160+d*Math.sin(2*Math.PI*v/q),105-d*Math.cos(2*Math.PI*v/q)],[x,y]=at(r.seen,78)
    const tick=(v,s)=>{const [a,b]=at(v,95);return text(a,b+4,s)}
    return [svg(320,215,'Circle of residues modulo 97','<circle cx="160" cy="105" r="78" fill="none" stroke="currentColor" opacity=".3"/><path d="M'+at(q/4,78)+'L'+at(3*q/4,78)+'" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/>'+tick(0,'0')+tick(48,'48')+text(160,60,'reads as 0')+text(160,155,'reads as 1')+'<path d="M160 105L'+x+' '+y+'" stroke="var(--orange)" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="var(--orange)"/>'),
      'Ciphertext: u = ('+r.u+'), v = '+r.v+'. With the secret s, v − u·s ≡ '+r.seen+' (mod 97), which reads as '+r.bit+'. '+(r.bit===bit?(e?'The noise hid the bit but did not destroy it.':'Without noise it decrypts, but anyone could solve for s by elimination.'):'The noise is too large, so decryption fails.')]
  }],
  merkle:['Prove that a leaf belongs to a tree',[['Leaf',0,7,5],{select:'The data is',options:['genuine','altered'],value:'genuine'}],(i,how)=>{
    const h=x=>sha256(x),leaves=Array.from({length:8},(_,k)=>h(utf8('certificate '+k))),levels=[leaves]
    while(levels.at(-1).length>1){const l=levels.at(-1);levels.push(Array.from({length:l.length/2},(_,k)=>h([...l[2*k],...l[2*k+1]])))}
    let node=how==='genuine'?leaves[i]:h(utf8('forged '+i)),at=i
    const need=new Set(),path=new Set(['0,'+i])
    for(let d=0;d<3;d++){const sib=at^1;need.add(d+','+sib);node=at&1?h([...levels[d][sib],...node]):h([...node,...levels[d][sib]]);at>>=1;path.add((d+1)+','+at)}
    const good=hex(node)===hex(levels[3][0])
    const pos=(d,k)=>[20+(k+.5)*(280/2**(3-d)),170-48*d]
    return [svg(320,200,'Merkle tree with eight leaves',levels.map((l,d)=>l.map((v,k)=>{
      const [x,y]=pos(d,k),id=d+','+k,c=path.has(id)?'orange':need.has(id)?'blue':'faint',up=d<3?pos(d+1,k>>1):null
      return (up?'<path d="M'+x+' '+(y-8)+'L'+up[0]+' '+(up[1]+8)+'" stroke="currentColor" opacity=".3"/>':'')+'<rect x="'+(x-15)+'" y="'+(y-8)+'" width="30" height="16" rx="3" fill="var(--bg)" stroke="var(--'+c+')" stroke-width="1.5"/>'+text(x,y+4,hex(v.slice(0,2)),'middle','style="font-size:9px"')
    }).join('')).join('')),'The proof for leaf '+i+' is the 3 blue hashes. Hashing upward gives '+hex(node.slice(0,4))+'…, and the signed root is '+hex(levels[3][0].slice(0,4))+'…. '+(good?'They match: the leaf is in the tree.':'They differ: the altered leaf is rejected.')]
  }],
  sizes:['Compare sizes on the wire',[{select:'Compare',options:Object.keys(algorithmSizes),value:Object.keys(algorithmSizes)[0]}],what=>{
    const rows=algorithmSizes[what],top=Math.max(...rows.map(r=>r[1]))
    return [svg(320,rows.length*24+8,what,rows.map(([n,v],i)=>text(118,18+24*i,n,'end')+'<rect x="124" y="'+(8+24*i)+'" width="'+Math.max(1,140*v/top)+'" height="13" fill="var(--'+(/^(ML|SLH|X25519 \+)/.test(n)?'blue':'orange')+')"/>'+text(130+140*v/top,18+24*i,group(v),'start')).join('')),
      'Orange: classical. Blue: contains a post-quantum scheme. The largest entry is '+Math.round(top/rows[0][1])+' times the size of '+rows[0][0]+'.']
  }]
}
function control(p){
  if(p.text!==undefined) return '<label>'+labText(p.text)+'<input type="text" maxlength="90" spellcheck="false" autocomplete="off" value="'+esc(p.value)+'"></label>'
  if(p.select) return '<label>'+labText(p.select)+'<select>'+p.options.map(o=>'<option value="'+esc(o)+'"'+(o===p.value?' selected':'')+'>'+esc(labText(String(o)))+'</option>').join('')+'</select></label>'
  const [name,min,max,value,step=1]=p
  return '<label>'+labText(name)+'<input type="range" min="'+min+'" max="'+max+'" value="'+value+'" step="'+step+'"><output></output></label>'
}
function mountLab(el) {
  const [title,parameters,draw] = labs[el.dataset.lab]
  el.innerHTML='<header><strong data-kind="'+tr('Interactive')+'">'+labText(title)+'</strong><button>'+tr('Reset')+'</button></header><div class="stage"></div><div class="controls">'+parameters.map(control).join('')+'</div><div class="result" aria-live="polite"></div>'
  const stage=el.querySelector('.stage'), result=el.querySelector('.result'), inputs=[...el.querySelectorAll('.controls input,.controls select')]
  const update=()=>{
    const [visual,message]=draw(...inputs.map(input=>{
      if(input.type!=='range') return input.value
      input.nextElementSibling.textContent=input.value
      return Number(input.value)
    }))
    stage.innerHTML=labHtml(visual)
    result.textContent=labText(message)
  }
  el.oninput=update
  el.querySelector('header button').onclick=()=>{
    inputs.forEach((input,i)=>{input.value=Array.isArray(parameters[i])?parameters[i][3]:parameters[i].value})
    update()
  }
  update()
}
