# 11. The wider family | Splitting secrets, computing on hidden data, proving without revealing, and special-purpose encryption

## Secret sharing and threshold keys | sharing | Chia sẻ bí mật và khóa ngưỡng | Proved here

A company does not want one person to hold the master key, nor to lose it when that person leaves. Secret sharing gives out pieces so that any 3 of 5 people can restore the key and any 2 learn nothing.

### Lines and points

Two points determine a line. One point does not.

```lab
shamir
```

:::definition Shamir's scheme
Choose a prime $p$ larger than the secret $s$. For a threshold $t$, choose random $a_1,\dots,a_{t-1}$ and set $f(x)=s+a_1x+\dots+a_{t-1}x^{t-1}\pmod p$. Person $i$ receives $(i,f(i))$.

:::theorem
Any $t$ shares determine $s$. Any $t-1$ shares are consistent with every possible secret, each in exactly one way.

:::proof
Two different polynomials of degree below $t$ over a field agree in at most $t-1$ points, since their difference has at most $t-1$ roots. So $t$ points fix $f$ and with it $s=f(0)$. Given only $t-1$ shares and any candidate $s'$, the $t$ points consisting of $(0,s')$ and the shares fix exactly one polynomial. Since the coefficients were chosen uniformly, all candidates are equally likely.

The secrecy is perfect, as with the [one-time pad](#onetimepad). No computing power helps.

```python
import secrets
P = 2**127 - 1

def split(s, t, n):
    f = [s] + [secrets.randbelow(P) for _ in range(t - 1)]
    return [(x, sum(c * pow(x, k, P) for k, c in enumerate(f)) % P) for x in range(1, n + 1)]

def join(shares):
    total = 0
    for i, (xi, yi) in enumerate(shares):
        w = 1
        for j, (xj, _) in enumerate(shares):
            if i != j:
                w = w * xj * pow(xj - xi, -1, P) % P
        total = (total + yi * w) % P
    return total

shares = split(20261227, 3, 5)
print(join(shares[:3]), join([shares[0], shares[2], shares[4]]))  # 20261227 20261227
print(join(shares[:2]) == 20261227)  # False
```

### Without ever joining the key

When the shares are joined, the full key exists in one place for a moment. **Threshold cryptography** avoids even that. The participants each compute a partial signature, and the parts combine into an ordinary signature. Some certificate authorities and many cryptocurrency custodians work this way. **Multi-party computation** extends the idea to arbitrary calculations on private inputs.

:::check
In a 3-of-5 scheme, how many people can lose their share before the secret is lost?
Three must remain.
$5-3=2$.
2

:::exercise
Someone cuts a 256-bit key into two halves and gives one to each of two people. Compare this with a real 2-of-2 sharing.
How much does one half reveal?
Whoever has one half needs only $2^{128}$ guesses instead of $2^{256}$, and with a 128-bit key it would be $2^{64}$. A real 2-of-2 sharing gives one person a random $r$ and the other $k\oplus r$. Each alone reveals nothing.

## Computing on encrypted data | homomorphic | Tính toán trên dữ liệu mã hóa | Established

Can a cloud service add up your salaries without seeing them? With homomorphic encryption it can.

:::definition Homomorphic encryption
A scheme in which an operation on ciphertexts corresponds to an operation on the plaintexts, for example $D\big(E(a)\odot E(b)\big)=a+b$.

### Partially homomorphic

Textbook RSA is multiplicative: $a^eb^e=(ab)^e$. In [encryption](#rsa-practice) that was a weakness. **Paillier's scheme** is additive. With $n=pq$ and a random $r$ coprime to $n$,

$$E(m)=(1+n)^m\,r^n\bmod n^2,\qquad E(a)E(b)=(1+n)^{a+b}(r_ar_b)^n=E(a+b).$$

```lab
paillier
```

Decryption uses $(1+n)^m\equiv1+mn\pmod{n^2}$, because all further terms of the binomial expansion contain $n^2$.

### Fully homomorphic

If a scheme allows addition **and** multiplication any number of times, any program can be written that way. Craig Gentry found the first such scheme in 2009. Today's versions build on [noisy lattices](#lwe). Every operation increases the noise, multiplication most of all. A step called **bootstrapping** decrypts the ciphertext inside the encryption and thereby refreshes it.

| Scheme | Good at |
|---|---|
| BFV, BGV | Exact integers, many at once |
| CKKS | Approximate real numbers, statistics, machine learning |
| TFHE | Single bits and small numbers, fast bootstrapping |

The cost is still high. Depending on the task, a calculation is thousands to millions of times slower than in the clear, and ciphertexts are large. It is used for narrow tasks such as private lookups and private statistics.

:::warning
A homomorphic ciphertext can be changed by design. It cannot be secure against [chosen-ciphertext attacks](#models), so integrity needs separate protection. It also does not hide which calculation is performed, unless you take care.

:::check
In Paillier's scheme, which operation on two ciphertexts adds the messages?
See the formula.
Multiplication modulo $n^2$.
multiplication|multiply|product|multiplying

:::exercise
You have $E(m)$ under Paillier and want $E(5m)$ without decrypting. How?
Multiplication by 5 is repeated addition.
Multiply the ciphertext with itself five times: $E(m)^5=E(5m)$. In general $E(m)^k=E(km)$ for a known $k$. The product of two **encrypted** numbers is not possible this way.

## Zero-knowledge proofs | zeroknowledge | Chứng minh không tiết lộ | Established

You can prove that you know a password without saying it. You can prove that you are over 18 without showing your date of birth. A zero-knowledge proof convinces the verifier that a statement is true and reveals nothing else.

:::definition
A protocol between a prover and a verifier is a **zero-knowledge proof** if it is **complete** (honest provers convince), **sound** (a false claim succeeds only with negligible probability) and **zero-knowledge** (the verifier could have produced the whole conversation alone).

### Schnorr's protocol

The prover knows $x$ with $y=g^x$ in a [group](#groups) of prime order $q$.

```mermaid
sequenceDiagram
  participant P as Prover, knows x
  participant V as Verifier, knows y
  P->>V: t = g^r for a random r
  V->>P: random challenge c
  P->>V: s = r + c·x mod q
  Note over V: accept if g^s = t·y^c
```

It works because $g^s=g^{r+cx}=t\,y^c$.

**Why it is sound.** Suppose a prover could answer two challenges $c\ne c'$ for the same $t$. Then $s-s'=(c-c')x$, so $x=(s-s')(c-c')^{-1}$. Whoever can answer more than one challenge knows $x$.

**Why nothing leaks.** Anyone can choose $s$ and $c$ first and compute $t=g^sy^{-c}$. This gives a conversation that looks exactly like a real one. Something you can make yourself teaches you nothing.

```python
import secrets
p, q, g = 2039, 1019, 4  # p = 2q + 1, g has order q
x = 777
y = pow(g, x, p)
r, c = secrets.randbelow(q), secrets.randbelow(q)
t, s = pow(g, r, p), 0
s = (r + c * x) % q
print(pow(g, s, p) == t * pow(y, c, p) % p)  # True
```

### From conversation to signature

Replace the verifier's challenge with a hash, $c=H(t\,\|\,\text{message})$. Then no conversation is needed, and the result is a **signature**. This step is called the **Fiat–Shamir transform**. Ed25519 and [ML-DSA](#mldsa) are built this way. Notice that reusing $r$ reveals $x$, the same mistake as in [ECDSA](#signatures).

### Modern uses

**SNARKs** and **STARKs** prove that a whole program ran correctly, with a proof that is short and quick to check. They are used in blockchains and in digital identity. STARKs rely only on hashes and are considered safe against quantum computers. SNARKs based on pairings are not.

:::check
A cheating prover can answer only one of $2^{k}$ challenges. What is the smallest $k$ that keeps their chance below one in a million?
Compare powers of 2 with $10^6$.
$2^{20}=1048576$, so $k=20$.
20

:::exercise
A verifier always sends the same challenge $c=7$. What can a cheater do?
Look at the argument for zero-knowledge.
They choose $s$ at random and compute $t=g^sy^{-7}$ before the start. The check succeeds although they do not know $x$. The challenge must be unpredictable.

## Special-purpose encryption | specialised | Mã hóa chuyên dụng | Established

This lecture completes the [map](#families). You will rarely build these schemes, but you may come across their names in products and standards.

### Disk encryption

A disk sector has 4,096 bytes and must still have 4,096 bytes afterwards, so there is no room for a nonce or a tag. **AES-XTS** makes each block depend on its position. An attacker who has the disk learns nothing but which sectors changed. They can replace sectors with garbage or with older versions unnoticed.

### Format-preserving encryption

An old database field accepts only 16 digits. **FF1** encrypts a 16-digit number into another 16-digit number with a [Feistel network](#blockciphers) on decimal digits. If the domain is small, it can be searched. NIST therefore requires at least one million possible values. The related FF3 was withdrawn after attacks.

### Deterministic and searchable encryption

If a database must find equal values, it can encrypt deterministically. Then equal inputs give equal outputs, and [frequencies](#frequency) leak as in Baghdad 1,100 years ago. Use it only for columns whose values are nearly all different.

### Names and policies as keys

| Kind | Public key is | Weak point |
|---|---|---|
| **Identity-based** (IBE) | An email address | A central office can compute every private key |
| **Attribute-based** (ABE) | A policy such as "doctor AND cardiology" | The same, and withdrawing rights is hard |
| **Broadcast encryption** | A list of allowed receivers | Pay TV, Blu-ray |
| **Proxy re-encryption** | Can be converted from Alice to Bob without decryption | Trust in the proxy |

### Messengers

Signal, WhatsApp and others use **end-to-end encryption**: only the devices have the keys. The **double ratchet** derives a new key for each message by

$$(K_{i+1},\,M_i)=\mathrm{KDF}(K_i)$$

and mixes in a new Diffie–Hellman value again and again. Old messages stay secret after a theft (forward secrecy), and future ones become secret again (post-compromise security). For groups there is the standard **MLS**. Signal added post-quantum methods in 2023 and 2025.

### Quantum key distribution

**QKD** sends single light particles. Eavesdropping disturbs them and is noticed. It needs special fibres or satellites, has limited range and still requires an authenticated channel, so it does not replace signatures. Several security agencies, among them the NSA and the British NCSC, recommend [post-quantum cryptography](#lattices) instead. Do not confuse the two: QKD is hardware, post-quantum cryptography is software for ordinary computers.

### Steganography

It hides that a message exists at all, for example in the lowest bits of a photo. It is not encryption. If you use it, encrypt first.

:::check
Which kind of cryptography needs special optical hardware: QKD or PQC?
One of the two is only software.
QKD.
QKD

:::exercise
A vendor sells "column encryption with search" for the column "blood type". Why is this a bad idea with deterministic encryption?
How many values are there, and how often does each occur?
There are only 8 blood types with well-known frequencies. Whoever sees the encrypted column counts the values and matches them. The encryption reveals nearly everything.
