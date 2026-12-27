// Small, readable implementations used only by the labs. They are not constant time and must not protect real data.
const mod=(a,m)=>((a%m)+m)%m
function egcd(a,b){
  // Returns rows [a, b, q, r] and Bezout coefficients x, y with ax+by=g.
  const rows=[]
  let [r0,r1,x0,x1,y0,y1]=[a,b,1,0,0,1]
  while(r1){
    const q=Math.floor(r0/r1)
    rows.push([r0,r1,q,r0-q*r1]);
    [r0,r1]=[r1,r0-q*r1];[x0,x1]=[x1,x0-q*x1];[y0,y1]=[y1,y0-q*y1]
  }
  return {g:r0,x:x0,y:y0,rows}
}
function inverseMod(a,m){
  const {g,x}=egcd(mod(a,m),m)
  return g===1?mod(x,m):null
}
function powMod(b,e,m){
  let r=1n, x=BigInt(b)%BigInt(m), k=BigInt(e)
  const M=BigInt(m)
  while(k){if(k&1n) r=r*x%M; x=x*x%M; k>>=1n}
  return Number(r%M)
}
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true}
const orderMod=(a,n)=>{if(egcd(mod(a,n),n).g!==1)return null;let x=mod(a,n),k=1;while(x!==1%n){x=x*a%n;k++}return k}
// One Miller-Rabin round: returns the sequence a^d, a^2d, ... and the verdict.
function millerRabin(n,a){
  let d=n-1,s=0
  while(d%2===0){d/=2;s++}
  const chain=[powMod(a,d,n)]
  for(let i=1;i<s;i++) chain.push(chain.at(-1)**2%n)
  return {d,s,chain,passes:chain[0]===1||chain.includes(n-1)}
}
const utf8=s=>{
  const out=[]
  for(const ch of s){
    const c=ch.codePointAt(0)
    if(c<128) out.push(c)
    else if(c<2048) out.push(192|c>>6,128|c&63)
    else if(c<65536) out.push(224|c>>12,128|c>>6&63,128|c&63)
    else out.push(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63)
  }
  return out
}
const hex=bytes=>[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('')
const alphabet64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
function base64(bytes){
  let out=''
  for(let i=0;i<bytes.length;i+=3){
    const n=bytes[i]<<16|(bytes[i+1]||0)<<8|(bytes[i+2]||0)
    out+=alphabet64[n>>18]+alphabet64[n>>12&63]+(i+1<bytes.length?alphabet64[n>>6&63]:'=')+(i+2<bytes.length?alphabet64[n&63]:'=')
  }
  return out
}
function unbase64(text){
  const out=[]
  let n=0,bits=0
  for(const ch of text.replace(/=+$/,'')){
    n=(n<<6|alphabet64.indexOf(ch))&0xffffff;bits+=6
    if(bits>=8){bits-=8;out.push(n>>bits&255)}
  }
  return out
}
// SHA-256 (FIPS 180-4). The constants are the fractional parts of cube and square roots of primes.
const firstPrimes=Array.from({length:312},(_,n)=>n).filter(isPrime)
const fraction=x=>Math.floor((x-Math.floor(x))*2**32)|0
const shaK=firstPrimes.slice(0,64).map(p=>fraction(Math.cbrt(p)))
function sha256(bytes){
  let h=firstPrimes.slice(0,8).map(p=>fraction(Math.sqrt(p)))
  const m=[...bytes,128]
  while(m.length%64!==56) m.push(0)
  const bits=bytes.length*8
  for(let i=7;i>=0;i--) m.push(Math.floor(bits/2**(8*i))&255)
  const rot=(x,n)=>x>>>n|x<<32-n
  for(let o=0;o<m.length;o+=64){
    const w=Array.from({length:16},(_,i)=>m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3])
    for(let i=16;i<64;i++) w[i]=w[i-16]+(rot(w[i-15],7)^rot(w[i-15],18)^w[i-15]>>>3)+w[i-7]+(rot(w[i-2],17)^rot(w[i-2],19)^w[i-2]>>>10)|0
    let [a,b,c,d,e,f,g,z]=h
    for(let i=0;i<64;i++){
      const t1=z+(rot(e,6)^rot(e,11)^rot(e,25))+(e&f^~e&g)+shaK[i]+w[i]|0
      const t2=(rot(a,2)^rot(a,13)^rot(a,22))+(a&b^a&c^b&c)|0;
      [z,g,f,e,d,c,b,a]=[g,f,e,d+t1|0,c,b,a,t1+t2|0]
    }
    h=h.map((x,i)=>x+[a,b,c,d,e,f,g,z][i]|0)
  }
  return h.flatMap(x=>[x>>>24,x>>>16&255,x>>>8&255,x&255])
}
function hmac(key,message){
  const k=[...(key.length>64?sha256(key):key)]
  while(k.length<64) k.push(0)
  return sha256([...k.map(b=>b^0x5c),...sha256([...k.map(b=>b^0x36),...message])])
}
// GF(2^8) with the AES polynomial x^8+x^4+x^3+x+1, and AES-128 (FIPS 197).
function gfMul(a,b){
  let p=0
  while(b){if(b&1)p^=a;a=a<<1^(a&128?0x11b:0);b>>=1}
  return p
}
const sbox=Array.from({length:256},(_,x)=>{
  let inv=0
  for(let y=1;y<256&&x;y++) if(gfMul(x,y)===1){inv=y;break}
  let s=0x63
  for(let i=0;i<5;i++) s^=(inv<<i|inv>>8-i)&255
  return s
})
function aesKeys(key){
  const w=[0,1,2,3].map(i=>key.slice(4*i,4*i+4))
  for(let i=4,r=1;i<44;i++){
    let t=[...w[i-1]]
    if(i%4===0){t=[...t.slice(1),t[0]].map(b=>sbox[b]);t[0]^=r;r=gfMul(r,2)}
    w.push(w[i-4].map((b,j)=>b^t[j]))
  }
  return Array.from({length:11},(_,r)=>w.slice(4*r,4*r+4).flat())
}
// Returns the state after round 0 (key addition) up to round 10. The last one is the ciphertext.
function aesStates(block,key){
  const keys=aesKeys(key), add=(s,k)=>s.map((b,i)=>b^k[i]), states=[add(block,keys[0])]
  for(let r=1;r<=10;r++){
    let s=states.at(-1).map(b=>sbox[b])
    s=s.map((_,i)=>s[(i+4*(i%4))%16])
    if(r<10) s=s.map((_,i)=>{const c=i-i%4,j=i%4;return gfMul(s[c+j],2)^gfMul(s[c+(j+1)%4],3)^s[c+(j+2)%4]^s[c+(j+3)%4]})
    states.push(add(s,keys[r]))
  }
  return states
}
const popcount=bytes=>bytes.reduce((n,b)=>n+b.toString(2).replaceAll('0','').length,0)
// Classical ciphers work on the letters A-Z and leave everything else in place.
const letters=s=>s.toUpperCase().replace(/[^A-Z]/g,'')
const shiftText=(s,k)=>s.toUpperCase().replace(/[A-Z]/g,c=>String.fromCharCode(65+mod(c.charCodeAt(0)-65+k,26)))
function vigenere(text,key,sign=1){
  const k=letters(key)||'A'
  let i=0
  return text.toUpperCase().replace(/[A-Z]/g,c=>shiftText(c,sign*(k.charCodeAt(i++%k.length)-65)))
}
const english=[8.2,1.5,2.8,4.3,12.7,2.2,2.0,6.1,7.0,0.15,0.77,4.0,2.4,6.7,7.5,1.9,0.095,6.0,6.3,9.1,2.8,0.98,2.4,0.15,2.0,0.074]
function guessShift(text){
  const s=letters(text)
  const score=k=>english.reduce((sum,p,i)=>{const e=p*s.length/100,n=[...s].filter(c=>mod(c.charCodeAt(0)-65-k,26)===i).length;return sum+(n-e)**2/e},0)
  return Array.from({length:26},(_,k)=>k).reduce((best,k)=>score(k)<score(best)?k:best,0)
}
// Enigma I with rotors I, II, III (left to right), reflector B, ring settings A and an empty plugboard.
function enigma(text,start){
  const wires=['EKMFLGDQVZNTOWYHXUSPAIBRCJ','AJDKSIRUXBLHWTMCQGZNPYFVOE','BDFHJLCPRTXVZNYEIWGAKMUSQO'], notch=[16,4,21], reflector='YRUHQSLDPXNGOKMIEBFZCWVJAT'
  const at=[...start], num=c=>c.charCodeAt(0)-65
  return [...letters(text)].map(ch=>{
    if(at[1]===notch[1]){at[0]=mod(at[0]+1,26);at[1]=mod(at[1]+1,26)}
    else if(at[2]===notch[2]) at[1]=mod(at[1]+1,26)
    at[2]=mod(at[2]+1,26)
    let c=num(ch)
    for(const r of [2,1,0]) c=mod(num(wires[r][mod(c+at[r],26)])-at[r],26)
    c=num(reflector[c])
    for(const r of [0,1,2]) c=mod(wires[r].indexOf(String.fromCharCode(65+mod(c+at[r],26)))-at[r],26)
    return String.fromCharCode(65+c)
  }).join('')
}
// Points on y^2 = x^3 + ax + b over F_p. The point at infinity is null.
function curveAdd(P,Q,a,p){
  if(!P) return Q
  if(!Q) return P
  if(P[0]===Q[0]&&mod(P[1]+Q[1],p)===0) return null
  const slope=P[0]===Q[0]?(3*P[0]*P[0]+a)*inverseMod(2*P[1],p):(Q[1]-P[1])*inverseMod(Q[0]-P[0],p)
  const s=mod(slope,p), x=mod(s*s-P[0]-Q[0],p)
  return [x,mod(s*(P[0]-x)-P[1],p)]
}
function curveMul(k,P,a,p){let R=null;for(let i=0;i<k;i++)R=curveAdd(R,P,a,p);return R}
// Strength in bits of an L-bit RSA modulus against the number field sieve, as calibrated in the FIPS 140 implementation guidance.
const nfsBits=L=>(1.923*Math.cbrt(L*Math.LN2*Math.log(L*Math.LN2)**2)-4.69)/Math.LN2
// DER: a flat list of tag-length-value elements in the order they appear.
const derTags={1:'BOOLEAN',2:'INTEGER',3:'BIT STRING',4:'OCTET STRING',5:'NULL',6:'OBJECT IDENTIFIER',12:'UTF8String',19:'PrintableString',22:'IA5String',23:'UTCTime',24:'GeneralizedTime',48:'SEQUENCE',49:'SET',160:'[0] version',163:'[3] extensions'}
const oidNames={'2.5.4.6':'countryName','2.5.4.10':'organizationName','2.5.4.3':'commonName','1.2.840.10045.4.3.3':'ecdsa-with-SHA384','1.2.840.10045.2.1':'id-ecPublicKey','1.3.132.0.34':'secp384r1 (P-384)','2.5.29.14':'subjectKeyIdentifier','2.5.29.35':'authorityKeyIdentifier','2.5.29.17':'subjectAltName','2.5.29.19':'basicConstraints','2.5.29.15':'keyUsage','2.5.29.37':'extKeyUsage'}
function decodeOid(b){
  const parts=[Math.min(2,Math.floor(b[0]/40)),b[0]-40*Math.min(2,Math.floor(b[0]/40))]
  let n=0
  for(const x of b.slice(1)){n=n*128+(x&127);if(x<128){parts.push(n);n=0}}
  return parts.join('.')
}
function derElements(bytes,from=0,to=bytes.length,depth=0){
  const out=[]
  while(from<to){
    const tag=bytes[from]
    let length=bytes[from+1],head=2
    if(length>128){const n=length-128;length=0;for(let i=0;i<n;i++)length=length*256+bytes[from+2+i];head+=n}
    const body=bytes.slice(from+head,from+head+length)
    out.push({offset:from,tag,head,length,body,depth})
    if(tag&32) out.push(...derElements(bytes,from+head,from+head+length,depth+1))
    from+=head+length
  }
  return out
}
function derValue({tag,body}){
  if(tag===6){const oid=decodeOid(body);return oid+(oidNames[oid]?' = '+oidNames[oid]:'')}
  if([12,19,22,23].includes(tag)) return '“'+String.fromCharCode(...body)+'”'
  if(tag===1) return body[0]?'TRUE':'FALSE'
  if(tag&32) return 'contains the next elements'
  return hex(body.slice(0,20))+(body.length>20?'…':'')
}
// Host name matching as in RFC 9525: a wildcard stands for exactly one whole left-most label.
function hostMatches(pattern,host){
  const p=pattern.trim().toLowerCase(), h=host.trim().toLowerCase()
  if(!p.startsWith('*.')) return p===h
  return h.includes('.')&&h.slice(h.indexOf('.'))===p.slice(1)&&h.indexOf('.')>0
}
// Paillier encryption with n = 11 * 13. The product of ciphertexts decrypts to the sum of messages.
const paillier={n:143,lambda:60}
const paillierEncrypt=(m,r)=>powMod(paillier.n+1,m,paillier.n**2)*powMod(r,paillier.n,paillier.n**2)%paillier.n**2
const paillierDecrypt=c=>(powMod(c,paillier.lambda,paillier.n**2)-1)/paillier.n*inverseMod(paillier.lambda,paillier.n)%paillier.n
// Toy LWE encryption with fixed public randomness, so the lab is repeatable.
const toyLwe={q:97,s:[23,61,5,88],A:[[12,45,90,3],[71,8,33,56],[29,94,17,62],[80,51,4,39],[6,77,68,21]],noise:[1,-1,1,1,-1]}
function lweDecrypt(bit,level){
  const {q,s,A,noise}=toyLwe
  const b=A.map((row,i)=>mod(row.reduce((t,x,j)=>t+x*s[j],0)+noise[i]*level,q)), use=[0,2,3]
  const u=s.map((_,j)=>mod(use.reduce((t,i)=>t+A[i][j],0),q))
  const v=mod(use.reduce((t,i)=>t+b[i],0)+bit*Math.floor(q/2),q)
  const seen=mod(v-u.reduce((t,x,j)=>t+x*s[j],0),q)
  return {b,u,v,seen,bit:+(seen>q/4&&seen<3*q/4)}
}
