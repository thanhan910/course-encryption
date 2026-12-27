# 7. Public-key cryptography | Agreeing on secrets in public, RSA, signatures and elliptic curves

## Diffie–Hellman key exchange | keyexchange | Trao đổi khóa Diffie–Hellman | Established

Two people who have never met can agree on a secret while everyone listens. Until 1976 almost everyone thought this was impossible.

### The protocol

Everyone knows a prime $p$ and a [generator](#fermat) $g$.

```mermaid
sequenceDiagram
  participant A as Alice
  participant B as Bob
  Note over A: picks a secret a
  Note over B: picks a secret b
  A->>B: A = g^a mod p
  B->>A: B = g^b mod p
  Note over A: computes B^a
  Note over B: computes A^b
```

Both get the same value, because powers can be taken in either order:

$$B^a=(g^b)^a=g^{ab}=(g^a)^b=A^b\pmod p.$$

```lab
dh
```

### What the listener sees

An eavesdropper knows $g$, $p$, $g^a$ and $g^b$ and wants $g^{ab}$. The only known way is to find $a$ or $b$, which is the [discrete logarithm problem](#dlog).

### What it does not provide

:::warning The person in the middle
Diffie–Hellman says nothing about **who** you agreed on a key with. An active attacker, Mallory, can answer Alice in Bob's place and Bob in Alice's place. Each of them shares a key with Mallory, who decrypts, reads and re-encrypts everything.

The remedy is to sign the exchanged values. The listener then needs to know whose public key is whose, and that is the question that [certificates](#certificate) answer.

### Forward secrecy

If both sides pick **new** secrets for every session and delete them afterwards, the exchange is called **ephemeral**. Someone who records the traffic and steals the server's long-term key next year still cannot read it. This is **forward secrecy**, and TLS 1.3 requires it whenever a certificate is used.

```python
import secrets
p = 2**521 - 1  # prime, fine for a demonstration
g = 3
a, b = secrets.randbelow(p - 2) + 1, secrets.randbelow(p - 2) + 1
print(pow(pow(g, a, p), b, p) == pow(pow(g, b, p), a, p))  # True
```

:::check
With $p=23$, $g=5$, Alice picks $a=4$ and Bob picks $b=3$. What is the shared secret?
Compute $5^{12}\bmod23$.
$5^4\equiv4$ and $4^3=64\equiv18\pmod{23}$.
18

:::exercise
Three people want one shared secret. Can the idea be extended?
Aim for $g^{abc}$.
Yes. They pass values around in a circle. In round one each sends $g$ to their secret, in round two each raises the received value to their own secret and passes it on, and then each raises once more. All get $g^{abc}$, and a listener sees only powers with one or two of the secrets.

## The discrete logarithm | dlog | Lôgarit rời rạc | Established

Given $g$ and $g^x$, find $x$. The security of Diffie–Hellman, DSA and elliptic curves depends on how hard this is, and the answer depends on the group.

```lab
dlog
```

With real numbers, $2^x$ is a smooth curve and you could home in on $x$. Modulo a prime there is no "closer".

### A method for every group

:::theorem Baby steps, giant steps
In a group of order $n$, a discrete logarithm can be found with about $2\sqrt n$ operations and a table of $\sqrt n$ entries.

:::proof
Let $m=\lceil\sqrt n\rceil$ and write $x=im+j$ with $0\le i,j<m$. Then $g^j=h\,(g^{-m})^i$. Store all $g^j$ in a table. Then compute $h,\,hg^{-m},\,hg^{-2m},\dots$ until a value appears in the table. The two indices give $x$.

```python
from math import isqrt

def dlog(g, h, p):
    m = isqrt(p) + 1
    table = {pow(g, j, p): j for j in range(m)}
    step = pow(g, -m, p)
    for i in range(m):
        if h in table:
            return i * m + table[h]
        h = h * step % p

print(dlog(5, pow(5, 123456, 1000003), 1000003) % 1000002)  # 123456
```

So a group of order $2^{256}$ gives at most 128 bits of security. Pollard's rho method needs the same time and almost no memory.

### Better methods for special groups

| Group | Best published classical attack | Size for about 128 bits |
|---|---|---|
| Nonzero residues modulo $p$ | Number field sieve, as for [factoring](#factoring) | 3072-bit $p$ |
| Well-chosen elliptic curves | Generic, about $\sqrt n$ | 256-bit curve |

This table is why elliptic curves took over: no shortcut was known for them, so keys could be twelve times shorter.

:::claim Under review
On 2 December 2026 the NSA urged faster migration away from today's public-key schemes, and on 5 December Anthropic and OpenAI said that their researchers had separately found weaknesses in some deployed cryptography. They did not name it. Several press reports point to 256-bit elliptic curves, and no official source has confirmed that. Browsers will stop accepting P-256 keys in certificate authorities in March 2027. The lecture [December 2026](#december) collects what is known.

:::check
A group has about $10^{12}$ elements. About how many table entries does baby-step giant-step need?
Take the square root.
$\sqrt{10^{12}}=10^6$.
1000000|10^6

:::exercise
The group order is $2\cdot3\cdot5\cdot7\cdot11\cdot13=30030$. Why is a discrete logarithm here much easier than $\sqrt{30030}\approx173$ steps suggest?
Think of the [Chinese remainder theorem](#crt).
Raising to the power $30030/q$ moves the problem into a subgroup of order $q$, which reveals $x$ modulo $q$ in at most $q$ steps. The six small answers combine to $x$. This is the Pohlig–Hellman method, and it is why real groups have a large prime order.

## RSA | rsa | RSA | Proved here

In 1977 Ron Rivest, Adi Shamir and Leonard Adleman found a way to publish an encryption key without publishing the decryption key. All the mathematics you need is in stage 2.

### Making a key

1. Choose two large random [primes](#primality) $p$ and $q$ and let $n=pq$.
2. Compute $\varphi(n)=(p-1)(q-1)$.
3. Choose $e$ coprime to $\varphi(n)$, usually 65537.
4. Compute $d=e^{-1}\bmod\varphi(n)$ with [Euclid](#inverses).

The **public key** is $(n,e)$. The **private key** is $d$, together with $p$ and $q$. Then

$$c=m^e\bmod n,\qquad m=c^d\bmod n.$$

```lab
rsa
```

### Why decryption works

:::theorem
$(m^e)^d\equiv m\pmod n$ for every $m$.

:::proof
Since $ed\equiv1\pmod{\varphi(n)}$, we can write $ed=1+k(p-1)(q-1)$. Work modulo $p$. If $p\nmid m$, [Fermat](#fermat) gives $m^{ed}=m\cdot(m^{p-1})^{k(q-1)}\equiv m$. If $p\mid m$, both sides are 0. The same holds modulo $q$. By the [Chinese remainder theorem](#crt) the two sides agree modulo $pq$.

### The textbook example

```python
p, q, e = 61, 53, 17
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
c = pow(65, e, n)
print(n, phi, d, c, pow(c, d, n))  # 3233 3120 2753 2790 65
```

### Where the security comes from

Whoever factors $n$ can compute $\varphi(n)$ and $d$. Conversely, knowing $d$ makes it possible to factor $n$. It is open whether one can take $e$-th roots modulo $n$ without factoring. No better way is known.

| Key size | Estimated strength | Use |
|---|---|---|
| 1024 | 80 bits | Do not use |
| 2048 | 112 bits | Minimum today |
| 3072 | 128 bits | Recommended for new keys |
| 4096 | about 150 bits | Long-lived roots |

All of these fall to a large [quantum computer](#shor).

:::check
Let $p=5$, $q=11$ and $e=3$. What is $d$?
$\varphi=40$. Find $d$ with $3d\equiv1\pmod{40}$.
$3\cdot27=81=2\cdot40+1$, so $d=27$.
27

:::exercise
Two employees receive keys with the same $n$ but different $e$. Why is that a disaster?
What can someone do who knows a pair $(e,d)$?
Anyone who knows a matching $e$ and $d$ can factor $n$. So each employee can compute the private key of the other. Every key needs its own primes.

## RSA in practice | rsa-practice | RSA trong thực tế | Standard

The formula $m^e\bmod n$ is called **textbook RSA**, and nobody should use it as it stands. This lecture shows how it breaks and what is done instead.

### Four ways to break textbook RSA

- **Guess and compare.** It is [deterministic](#models). Encrypt "YES" and "NO" yourself and compare.
- **Small messages.** With $e=3$ and $m^3<n$ there is no reduction, and the ordinary cube root of $c$ is $m$.
- **Multiplication.** $E(m_1)E(m_2)=E(m_1m_2)$. An attacker can turn a ciphertext into a related one.
- **Broadcast.** The same $m$ sent to three people with $e=3$ gives $m^3$ modulo three numbers. The [Chinese remainder theorem](#crt) glues them into $m^3$ itself.

```python
def cube_root(n):
    lo, hi = 0, 1 << (n.bit_length() // 3 + 2)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid ** 3 <= n else (lo, mid - 1)
    return lo

n = (2**521 - 1) * (2**607 - 1)
m = int.from_bytes(b"PIN 4719", "big")
c = pow(m, 3, n)
print(cube_root(c).to_bytes(8, "big"))  # b'PIN 4719'
```

### Padding

Padding mixes in randomness and a fixed structure, so that every ciphertext differs and a manipulated one is noticed.

| Purpose | Use | Avoid |
|---|---|---|
| Encryption | OAEP | PKCS#1 v1.5 |
| Signatures | PSS | PKCS#1 v1.5 is still common in certificates and acceptable there |

PKCS#1 v1.5 encryption begins with the bytes `00 02`. In 1998 Daniel Bleichenbacher showed that a server which reports whether a decrypted message begins this way answers questions about the plaintext. About a million such questions decrypt a recorded message. Variants of this attack kept appearing for more than twenty years, in 2017 under the name ROBOT.

### Limits

RSA-2048 with OAEP and SHA-256 carries at most 190 bytes. It is also slow. So RSA encrypts only a symmetric key, and [AEAD](#aead) handles the data. TLS 1.3 dropped RSA encryption altogether, because it has no [forward secrecy](#keyexchange). RSA lives on in signatures.

```python
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes

key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
oaep = padding.OAEP(padding.MGF1(hashes.SHA256()), hashes.SHA256(), None)
c1 = key.public_key().encrypt(b"hello", oaep)
c2 = key.public_key().encrypt(b"hello", oaep)
print(c1 == c2, key.decrypt(c1, oaep), len(c1))  # False b'hello' 256
```

:::check
How many bytes long is every RSA-3072 ciphertext or signature?
It is a number modulo $n$.
$3072/8=384$ bytes.
384

:::exercise
Textbook RSA: you see $c=m^e\bmod n$ and may ask the owner to decrypt anything except $c$. How do you get $m$?
Use multiplication.
Choose $r$ and ask for the decryption of $c\cdot r^e\bmod n$. The answer is $m\cdot r\bmod n$. Multiply by $r^{-1}$. This is a chosen-ciphertext attack, and OAEP prevents it because the changed ciphertext no longer has valid padding.

## Digital signatures | signatures | Chữ ký số | Standard

A signature is the reverse of public-key encryption in purpose: the **private** key creates it and **everyone** can check it. Without signatures there would be no certificates, no safe software updates and no cryptocurrencies.

:::definition Signature scheme
Three algorithms: key generation, $\sigma=\mathrm{Sign}_{sk}(m)$ and $\mathrm{Verify}_{pk}(m,\sigma)\in\{\text{yes},\text{no}\}$. It is secure if an attacker who may see signatures on messages of their choice cannot sign any new message.

### Hash, then sign

Signatures work on short numbers, so one signs $H(m)$. This makes the hash part of the security: anyone who finds two documents with the same hash has two documents with the same signature. That is how the [MD5 forgeries](#hashes) worked.

### The main schemes

| Scheme | Based on | Signature size | Remark |
|---|---|---|---|
| RSA-PSS, RSA PKCS#1 v1.5 | Factoring | 256 bytes at 2048 bits | Fast to verify |
| ECDSA | [Elliptic curves](#curves) | about 64 to 96 bytes | Needs a fresh secret number each time |
| Ed25519 | Elliptic curves | 64 bytes | Derives that number from the message |
| ML-DSA | [Lattices](#mldsa) | 2,420 bytes and more | Post-quantum |
| SLH-DSA | [Hashes](#hashsignatures) | 7,856 bytes and more | Post-quantum, conservative |

### The nonce that must not repeat

DSA and ECDSA use a secret random number $k$ for each signature. With private key $x$, message hash $z$ and group order $n$, the signature is $(r,s)$, where $r$ depends only on $k$ and

$$s=k^{-1}(z+rx)\bmod n.$$

:::theorem
Two signatures with the same $k$ reveal the private key.

:::proof
Both have the same $r$. Subtracting $s_1k=z_1+rx$ and $s_2k=z_2+rx$ gives $k=(z_1-z_2)(s_1-s_2)^{-1}$. Then $x=(s_1k-z_1)r^{-1}$. All of it is modulo $n$ and all other values are public.

```python
n, x, k, r = 7919, 1234, 555, 42  # toy values, n is prime
z1, z2 = 1000, 2000
s1 = pow(k, -1, n) * (z1 + r * x) % n
s2 = pow(k, -1, n) * (z2 + r * x) % n
k2 = (z1 - z2) * pow(s1 - s2, -1, n) % n
print(k2, (s1 * k2 - z1) * pow(r, -1, n) % n)  # 555 1234
```

This is how the PlayStation 3 signing key was found. Even a slight bias in $k$ over many signatures is enough. Ed25519 and deterministic ECDSA avoid the problem by computing $k$ as a hash of the key and the message.

:::check
Who can verify an Ed25519 signature: only the signer, only the receiver, or everyone?
Which key does verification need?
Everyone with the public key.
everyone|anyone

:::exercise
Is signing "encrypting with the private key"?
Try to say it for Ed25519.
For textbook RSA the formulas happen to look alike, which is where the phrase comes from. For ECDSA, Ed25519 and ML-DSA there is no encryption at all, and even RSA uses different padding for the two tasks. It is better to say that a signature is a proof that the signer knows the private key and approved this message.

## Elliptic curves | curves | Đường cong elliptic | Established

An elliptic curve is a set of points that can be added. Like the powers in Diffie–Hellman, repeated addition is easy to do and hard to undo.

:::definition Elliptic curve
The solutions $(x,y)$ of $y^2=x^3+ax+b$ with $4a^3+27b^2\ne0$, plus one extra point $O$, the **point at infinity**.

### Adding points

Draw the line through $P$ and $Q$. It meets the curve in a third point. Reflect that point in the horizontal axis and call it $P+Q$. If $P=Q$, use the tangent.

```lab
curvereal
```

With slope $s=\dfrac{y_Q-y_P}{x_Q-x_P}$, or $s=\dfrac{3x_P^2+a}{2y_P}$ for doubling,

$$x_{P+Q}=s^2-x_P-x_Q,\qquad y_{P+Q}=s(x_P-x_{P+Q})-y_P.$$

:::theorem
With this addition the points form an abelian [group](#groups) with identity $O$. The inverse of $(x,y)$ is $(x,-y)$.

Everything except associativity is easy to check. We take that part from the literature.

### The same formulas modulo a prime

Computers need exact finite numbers, so take $x$ and $y$ in $\mathbb{F}_p$ and read division as multiplication by the [inverse](#inverses). The picture turns into a scatter of dots, but the formulas still work.

```lab
curve
```

This curve is $y^2=x^3+2x+2$ over $\mathbb{F}_{17}$. It has 18 points and $O$, so 19 elements in total. That is a prime, so every point other than $O$ is a generator.

```python
def add(P, Q, a, p):
    if P is None: return Q
    if Q is None: return P
    if P[0] == Q[0] and (P[1] + Q[1]) % p == 0: return None
    if P == Q: s = (3 * P[0] ** 2 + a) * pow(2 * P[1], -1, p)
    else: s = (Q[1] - P[1]) * pow(Q[0] - P[0], -1, p)
    x = (s * s - P[0] - Q[0]) % p
    return x, (s * (P[0] - x) - P[1]) % p

def mul(k, P, a, p):
    R = None
    while k:
        if k & 1: R = add(R, P, a, p)
        P, k = add(P, P, a, p), k >> 1
    return R

print(mul(2, (5, 1), 2, 17), mul(10, (5, 1), 2, 17), mul(19, (5, 1), 2, 17))  # (6, 3) (7, 11) None
```

Here `mul` is [square and multiply](#powers) with addition in place of multiplication. A 256-bit $k$ needs only about 256 doublings.

:::check
On the curve above, what is $18G$ when $19G=O$? Give the point as x,y.
$18G=-G$ and $G=(5,1)$.
$-G=(5,-1)=(5,16)$ modulo 17.
5,16|(5,16)|(5, 16)|5, 16

:::exercise
Why does the definition exclude $4a^3+27b^2=0$?
Look at $y^2=x^3$ at the origin.
Then the curve has a sharp point or crosses itself. At such a point there is no tangent, so doubling fails. Worse, the remaining points behave like ordinary addition or multiplication, where discrete logarithms are easy or easier. Such a curve would be insecure.

## Curves in use | curve-crypto | Các đường cong đang dùng | Current

Replace the powers $g^a$ by multiples $aG$ and Diffie–Hellman becomes **ECDH**: Alice sends $aG$, Bob sends $bG$, and both compute $abG$. Signatures carry over in the same way.

### Names you will meet

| Curve | Field size | Used for | Notes |
|---|---|---|---|
| P-256 (secp256r1, prime256v1) | 256 | TLS, certificates, passkeys | One curve with three names. Being withdrawn from certificate authorities |
| P-384 (secp384r1) | 384 | Certificates, government systems | On the NSA's CNSA 1.0 list |
| P-521 | 521 | Rare | Yes, 521, not 512 |
| X25519 / Ed25519 | 255 | TLS, SSH, Signal, WireGuard | X for key exchange, Ed for signatures |
| X448 / Ed448 | 448 | Rare | Larger margin |
| secp256k1 | 256 | Bitcoin, Ethereum | Not used in web certificates |
| brainpoolP256r1 and others | 256 to 512 | European identity documents | |

### How the sizes compare

$$\text{RSA-3072}\ \approx\ \text{256-bit curve}\ \approx\ \text{AES-128}\qquad\text{(classical attacks, textbook estimate)}$$

### Pitfalls

- **Invalid points.** If you do not check that a received point lies on the curve, an attacker can send a point from a weak curve and learn your key piece by piece. X25519 was designed so that most such mistakes do no harm.
- **Broken generators.** The random generator Dual_EC_DRBG used two curve points whose relation was secret. Whoever knew it could predict all output. It was a NIST standard from 2006 to 2014.

:::claim State of 256-bit curves
Textbooks up to 2026 put 256-bit curves at 128 bits of security. In December 2026 Chrome, Edge, Firefox and Apple announced that from 15 March 2027 they will reject public certificate chains with a P-256 key in a **certificate authority**. Your own server key may still be P-256, but all of them recommend moving on. For new long-lived signature keys choose P-384 or RSA-3072, and prefer [post-quantum schemes](#choose) where your software supports them. For key exchange use the hybrid X25519MLKEM768. Details and sources are in [December 2026](#december).

```bash
openssl ecparam -name secp384r1 -genkey -noout -out key.pem
openssl pkey -in key.pem -noout -text | head -1
```

:::check
What is the field size in bits of the curve secp384r1?
The name says it.
384 bits. It is the same curve as P-384.
384

:::exercise
A colleague says that P-521 is a typing error for P-512. What do you answer?
Look at the prime.
The prime is $2^{521}-1$, a Mersenne prime, which makes reduction fast. No comparably convenient prime exists at exactly 512 bits.

## Hybrid encryption | hybrid | Mã hóa lai | Established

Public-key methods are slow and limited to small inputs. Symmetric methods are fast but need a shared key. Real systems use the first to deliver a key for the second.

:::definition KEM and DEM
A **key encapsulation mechanism** (KEM) has an operation $\mathrm{Encaps}(pk)\to(c,K)$ that produces a random key $K$ and its encryption $c$, and $\mathrm{Decaps}(sk,c)\to K$. The key $K$ then encrypts the data with an [AEAD](#aead), the **data encapsulation mechanism**.

```mermaid
flowchart LR
  PK["Receiver's public key"] --> E["Encapsulate"]
  E --> C1["Encapsulated key"]
  E --> K["Fresh symmetric key"]
  K --> D["AEAD encryption"]
  M["Large file"] --> D --> C2["Encrypted file"]
  C1 --> S["Send both"]
  C2 --> S
```

### A KEM from Diffie–Hellman

The receiver's public key is $B=bG$. The sender picks a fresh $r$, sends $rG$ and derives $K$ from $rB$. The receiver computes $b(rG)$, which is the same point. This is the core of ECIES and HPKE. [ML-KEM](#mlkem) offers the same interface with lattices inside.

```python
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

def derive(shared, info):
    return HKDF(hashes.SHA256(), 32, None, info).derive(shared)

bob = X25519PrivateKey.generate()
eph = X25519PrivateKey.generate()  # new for every message
info = eph.public_key().public_bytes_raw() + bob.public_key().public_bytes_raw()
box = ChaCha20Poly1305(derive(eph.exchange(bob.public_key()), info)).encrypt(bytes(12), b"big file", None)
print(ChaCha20Poly1305(derive(bob.exchange(eph.public_key()), info)).decrypt(bytes(12), box, None))  # b'big file'
```

The fixed nonce is acceptable here only because each message has its own key.

### Two meanings of "hybrid"

The word is also used for combining a classical and a post-quantum key exchange, such as X25519 with ML-KEM. There the point is not speed. The session stays safe as long as **either** scheme holds. Both meanings can apply to one connection.

### Where you meet it

Encrypted email (S/MIME and OpenPGP), encrypted backups, cloud key services ("envelope encryption") and TLS all follow this pattern.

:::check
You encrypt one 4 GB file for 3 receivers. How many times do you encrypt the 4 GB?
Each receiver needs only the file key.
Once. The file key is encapsulated three times.
1|once

:::exercise
What does envelope encryption in a cloud service gain when the master key must be changed?
What was encrypted with the master key?
Only the small data keys were. You re-encrypt those with the new master key and leave the terabytes of data as they are. The data keys themselves stay the same, so if one of them leaked, the data must still be re-encrypted.
