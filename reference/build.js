import { readFileSync } from 'node:fs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r','').trim()
const nist='https://csrc.nist.gov/pubs/'
const standards={
  AES:['FIPS 197',nist+'fips/197/final'],DES:['FIPS 46-3',nist+'fips/46-3/final'],
  TDEA:['SP 800-67 Rev. 2',nist+'sp/800/67/r2/final'],
  EC:['SP 800-186',nist+'sp/800/186/final'],DSS:['FIPS 186-5',nist+'fips/186-5/final'],
  SEC:['SEC 2','https://www.secg.org/sec2-v2.pdf'],
  SHA:['FIPS 180-4',nist+'fips/180-4/upd1/final'],SHA3:['FIPS 202',nist+'fips/202/final'],
  SHA1:['NIST · SHA-1','https://www.nist.gov/news-events/news/2022/12/nist-transitioning-away-sha-1-all-applications'],
  B3:['BLAKE3','https://github.com/BLAKE3-team/BLAKE3-specs'],
  OWASP:['OWASP','https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
  BR:['CA/Browser Forum · BR','https://cabforum.org/working-groups/server/baseline-requirements/requirements/'],
  EV:['CA/Browser Forum · EV','https://cabforum.org/working-groups/server/extended-validation/guidelines/'],
  SSH:['OpenSSH','https://man.openbsd.org/ssh-keygen']
}
function source(key){
  if(/^\d+$/.test(key))return ['RFC '+key,'https://www.rfc-editor.org/rfc/rfc'+key+'.html']
  if(/^38[A-F]$/.test(key))return ['SP 800-'+key,nist+'sp/800/38/'+key[2].toLowerCase()+'/final']
  if(/^20[345]F$/.test(key))return ['FIPS '+key.slice(0,3),nist+'fips/'+key.slice(0,3)+'/final']
  if(!standards[key])throw Error('Unknown reference '+key)
  return standards[key]
}

// A guide adds a longer worked example to an entry, or a standalone practical.
export function library(){
  const guides=new Map(),entries=[],practicals=[]
  for(const section of read('guides.md').split(/^## /m).slice(1)){
    const [header,...rest]=section.trim().split('\n')
    const [id,title,vi,lesson]=header.split('|')
    const body=rest.join('\n').trim().split(/\n---\n/).map(s=>s.trim())
    if(body.length!==2||!body.every(Boolean)||guides.has(id)) throw Error(header)
    if(id.startsWith('lab-')){
      practicals.push({id,title,vi,lesson,kind:'labs',part:'Practical labs',body:body[0],
        tr:{vi:{part:'Thực hành',title:vi,body:body[1]}}})
    }else guides.set(id,body)
  }
  let group
  for(const row of read('catalog.txt').split('\n')){
    if(row.startsWith('# ')){group=row.slice(2).split('|');continue}
    if(!row)continue
    const cols=row.split('|')
    if(cols.length!==8||!group||cols.some((s,i)=>i!==1&&!s))throw Error(row)
    const [names,aliases,spec,lesson,en,vi,ex,vex]=cols
    const [title,alt=title]=names==='S/MIME'?[names]:names.split('/')
    const id='ref-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    const [label,url]=source(spec)
    function version(i){
      const detail=guides.get(id)?.[i]
      const body=[i?vi:en,i?'### Ví dụ thực tế':'### In practice',i?vex:ex,detail,
        (i?'Tài liệu':'Source')+' · ['+label+']('+url+')'].filter(Boolean).join('\n\n')
      return {part:group[i],title:i?alt:title,body}
    }
    entries.push({id,aliases,spec:label,lesson,kind:'library',vi:alt,...version(0),tr:{vi:version(1)}})
    guides.delete(id)
  }
  if(guides.size)throw Error('Unused guide '+[...guides.keys()])
  return entries.concat(practicals)
}
