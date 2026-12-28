# 13. Post-quantum cryptography | New hard problems that resist quantum computers, and the schemes built on them

## Lattices | lattices | Lưới | Established

Shor's algorithm finds periods. To escape it, we need hard problems without a period that a quantum computer can use. The most successful ones come from grids of points in many dimensions.

:::definition Lattice
Given linearly independent vectors $b_1,\dots,b_n$, the **lattice** they generate is the set of all combinations $z_1b_1+\dots+z_nb_n$ with **integers** $z_i$. The vectors are a **basis**.

One lattice has infinitely many bases. Some consist of short, nearly perpendicular vectors. Others consist of long vectors that point in almost the same direction. All of them describe the same points.

### The hard problems

| Problem | Task |
|---|---|
| **Shortest vector** (SVP) | Find the shortest nonzero lattice vector |
| **Closest vector** (CVP) | Given a point, find the nearest lattice point |

In the plane both are easy. In 500 or more dimensions the best known methods need exponential time, on quantum computers as well.

```lab
lattice
```

With a good basis, rounding the coordinates finds the nearest point. With a skewed basis, the same method goes astray. This suggests a trapdoor: the **good basis is the private key**, and a bad basis for the same lattice is the public key.

### Making a bad basis better

In two dimensions Gauss knew a method that resembles Euclid's algorithm: keep subtracting the shorter vector from the longer one.

```python
def reduce(u, v):
    dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
    while True:
        if dot(u, u) > dot(v, v):
            u, v = v, u
        m = round(dot(u, v) / dot(u, u))
        if m == 0:
            return u, v
        v = (v[0] - m * u[0], v[1] - m * u[1])

print(reduce((101, 100), (203, 201)))  # ((1, 0), (0, 1))
```

For many dimensions there is LLL, which is fast but finds only moderately short vectors, and BKZ, which finds shorter ones the longer it runs. The strength of a lattice scheme is estimated by how long BKZ would need. These methods have also broken many careless schemes, including RSA with partly known primes and ECDSA with biased nonces.

:::check
The vectors $(2,0)$ and $(1,1)$ generate a lattice. Does it contain the point $(1,0)$? Answer yes or no.
Combine: $(2a+b,\,b)$.
For $(1,0)$ we need $b=0$ and $2a=1$, which has no integer solution.
no

:::exercise
Show that $(3,2)$ and $(4,3)$ generate all integer points of the plane.
Write $(1,0)$ and $(0,1)$ as combinations.
$3(3,2)-2(4,3)=(1,0)$ and $3(4,3)-4(3,2)=(0,1)$. The determinant is $3\cdot3-2\cdot4=1$. An integer matrix with determinant $\pm1$ has an integer inverse, so both bases generate the same lattice.

## Learning with errors | lwe | Học với sai số | Established

Systems of linear equations are easy to solve. Add a small error to each equation, and as far as anyone knows they become hard, even for quantum computers. This one idea carries most of post-quantum cryptography.

:::definition Learning with errors (LWE)
Let $s$ be a secret vector modulo $q$. Given are a random matrix $A$ and $b=As+e\bmod q$ with small random errors $e$. Find $s$.

Without $e$, Gaussian elimination solves the problem at once. With $e$, elimination adds up the errors of many equations until they cover everything.

### Encrypting a bit

This is Oded Regev's scheme of 2005. The public key is $(A,b)$, and the private key is $s$. To encrypt a bit $m$, add up a random selection of the equations and add $m\cdot\lfloor q/2\rfloor$ to the right-hand side:

$$u=\sum_{i\in S}A_i,\qquad v=\sum_{i\in S}b_i+m\left\lfloor\tfrac q2\right\rfloor.$$

The receiver computes $v-u\cdot s=\sum_{i\in S}e_i+m\lfloor q/2\rfloor$. If the result is near 0, the bit was 0. If it is near $q/2$, it was 1.

```lab
lwe
```

Increase the noise until decryption fails. The errors must be large enough to stop elimination and small enough for the sum to stay below $q/4$. That balance decides all parameters.

```python
import random
random.seed(1)
q, n, rows = 3329, 16, 64
s = [random.randrange(q) for _ in range(n)]
A = [[random.randrange(q) for _ in range(n)] for _ in range(rows)]
b = [(sum(x * y for x, y in zip(r, s)) + random.randint(-2, 2)) % q for r in A]

def encrypt(m):
    S = [i for i in range(rows) if random.random() < 0.5]
    return [sum(A[i][j] for i in S) % q for j in range(n)], (sum(b[i] for i in S) + m * (q // 2)) % q

def decrypt(u, v):
    d = (v - sum(x * y for x, y in zip(u, s))) % q
    return int(q // 4 < d < 3 * q // 4)

message = [1, 0, 1, 1, 0, 0, 1, 0]
print([decrypt(*encrypt(m)) for m in message] == message)  # True
```

### Why we believe in it

Regev proved a [reduction](#models): whoever solves random instances of LWE can solve lattice problems in the **worst case**, with a quantum computer. That is a stronger foundation than RSA has.

### Making it small

A random matrix with $n\approx600$ needs hundreds of kilobytes. **Ring-LWE** and **Module-LWE** replace numbers by polynomials modulo $x^{256}+1$, so that one polynomial determines a whole block of the matrix. Keys shrink to about one kilobyte, and multiplication becomes fast. The price is additional **structure** that an attacker might exploit.

:::claim New results, November 2026
Anthropic published a quantum algorithm for certain module-lattice problems with quasi-polynomial running time. A review group of 21 cryptographers calls its cost for the standardised sizes "galactic", far above that of the best attacks known before. NIST and the British NCSC continue to recommend ML-KEM and ML-DSA. The result matters for the long term: it concerns the structured variants and not plain LWE.

:::check
In the lab $q=97$. What is the largest whole-number total error that is still below $q/4$?
$97/4=24.25$.
24
24

:::exercise
Why can the attacker not simply guess the error vector $e$?
Count the possibilities for 512 equations with errors between −2 and 2.
There are $5^{512}\approx2^{1189}$ error vectors. More clever methods exist, such as searching for a short vector in a suitable lattice, and they determine the actual security, but simple guessing is out of the question.

## ML-KEM: the new key exchange | mlkem | ML-KEM: trao đổi khóa mới | Standard

ML-KEM is the first post-quantum scheme that you already use, probably without noticing. It was called Kyber during the competition and has been the NIST standard FIPS 203 since August 2024.

### The idea

ML-KEM is [LWE encryption](#lwe) with polynomials modulo $x^{256}+1$ and $q=3329$. Let $\mathbf A$ be a $k\times k$ matrix of polynomials and let bold letters stand for vectors with small coefficients.

| Step | Calculation |
|---|---|
| Key generation | $\mathbf t=\mathbf A\mathbf s+\mathbf e$. Public: $\mathbf A,\mathbf t$. Private: $\mathbf s$ |
| Encapsulate | $\mathbf u=\mathbf A^{T}\mathbf r+\mathbf e_1$ and $v=\mathbf t^{T}\mathbf r+e_2+\lceil q/2\rfloor m$ |
| Decapsulate | $v-\mathbf s^{T}\mathbf u=\lceil q/2\rfloor m+(\text{small})$ |

The last line holds because $\mathbf t^T\mathbf r-\mathbf s^T\mathbf A^T\mathbf r=\mathbf e^T\mathbf r$, and only products of small numbers remain. Each coefficient of $m$ carries one bit, so one ciphertext transports 256 bits. The shared key is derived from them by hashing.

To resist [chosen-ciphertext attacks](#models), the receiver encrypts the recovered $m$ again and compares. If the result differs, they return a random-looking key and no error message. This is the **Fujisaki–Okamoto transform**.

### Sizes

| | Public key | Ciphertext | Security comparable to |
|---|---|---|---|
| ML-KEM-512 | 800 | 768 | AES-128 |
| ML-KEM-768 | 1,184 | 1,088 | AES-192 |
| ML-KEM-1024 | 1,568 | 1,568 | AES-256 |
| X25519 for comparison | 32 | 32 | Broken by Shor |

```lab
sizes
```

### In practice: hybrid

```mermaid
flowchart LR
  X["X25519 secret"] --> K["Key derivation"]
  M["ML-KEM-768 secret"] --> K
  K --> S["Session key"]
```

**X25519MLKEM768** combines classical and post-quantum key agreement. [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html) specifies the TLS groups. The certificate can still use a classical signature.

### Verify a local negotiation

With OpenSSL 3.5 or later, restart the loopback server in [the CA lab](#ownca) at step 4. From another terminal in the same directory, require the hybrid group.

```bash
openssl s_client -connect 127.0.0.1:8443 -servername localhost -tls1_3 \
  -CAfile root.crt -verify_hostname localhost -verify_return_error \
  -groups X25519MLKEM768 -brief </dev/null
```

Check the negotiated group and `Verification: OK`. In this example the peer certificate is still signed with ECDSA. A successful hybrid exchange says nothing about whether a client accepts an ML-DSA certificate. Stop the server and clean up the lab.

For OpenSSH, `ssh -Q kex` lists capabilities of the local program. It cannot tell you which group a particular connection negotiated.

:::check
How many bytes does X25519MLKEM768 send from client to server, counting only the two public keys?
Add 32 to the ML-KEM-768 public key.
$1184+32=1216$.
1216

:::exercise
Why is it sensible to combine ML-KEM with X25519 when X25519 will be broken by quantum computers anyway?
Think of the opposite risk.
ML-KEM is young. If a classical weakness or an implementation bug turns up, X25519 still protects against today's attackers. If the quantum computer arrives, ML-KEM protects. The additional cost of 64 bytes and a few microseconds is small.

## Signatures from hashes | hashsignatures | Chữ ký từ hàm băm | Proved here

If you trust SHA-256, you can build signatures from it and need no other assumption. This is the most conservative kind of post-quantum cryptography, and its idea fits in ten lines.

### Lamport's one-time signature

To sign **one bit**, choose two random numbers $x_0,x_1$ and publish $y_0=H(x_0)$ and $y_1=H(x_1)$. To sign the bit $b$, reveal $x_b$. Everybody can check $H(x_b)=y_b$. Nobody can sign the other bit, because that would require inverting $H$.

For a 256-bit hash of a message, use 256 pairs.

```python
import hashlib, secrets
H = lambda x: hashlib.sha256(x).digest()
bits = lambda m: [H(m)[i // 8] >> (i % 8) & 1 for i in range(256)]

sk = [[secrets.token_bytes(32), secrets.token_bytes(32)] for _ in range(256)]
pk = [[H(a), H(b)] for a, b in sk]

def sign(m): return [pair[b] for pair, b in zip(sk, bits(m))]
def verify(m, sig): return all(H(x) == pair[b] for x, pair, b in zip(sig, pk, bits(m)))

sig = sign(b"hello")
print(verify(b"hello", sig), verify(b"hullo", sig), len(sig) * 32)  # True False 8192
```

:::warning One time means one time
Two signatures reveal both numbers wherever the hashes differ, which is in about half of the positions. An attacker can then combine them into signatures for other messages.

### Merkle trees

How do you get from one signature to many? Create $2^h$ one-time keys and hash them together in pairs up to a single root. The root is the public key.

```lab
merkle
```

:::theorem
A proof that a leaf belongs to a tree with $2^h$ leaves needs $h$ hashes. Whoever proves a wrong leaf has found a collision of $H$.

:::proof
From the leaf, compute upwards with the $h$ sibling nodes. If a different leaf leads to the same root, compare both computations from the top down. At the root the outputs agree. At some level the outputs still agree and the inputs differ for the first time. That is a collision.

For a million leaves, 20 hashes are enough. Git, [Certificate Transparency](#revocation) and blockchains use the same trees.

### The standards

| Scheme | State | Signature | Use |
|---|---|---|---|
| **LMS, XMSS** (SP 800-208) | Must remember which keys were used | 1 to 5 KB | Firmware, HSMs |
| **SLH-DSA** (FIPS 205, was SPHINCS+) | None. Chooses among so many keys that repetition does no harm | 7,856 to 49,856 bytes | General, when size does not matter |

With LMS, restoring a backup is dangerous: the counter jumps back and a one-time key is used twice.

:::check
A Merkle tree has 1,024 leaves. How many hashes does a membership proof contain?
$1024=2^{10}$.
10
10

:::exercise
Lamport's public key for 256 bits has 512 hashes of 32 bytes. How do you reduce it to 32 bytes?
Publish something that commits to all of them.
Publish only the hash of all 512 values. The signature must then contain, for each position, the revealed number **and** the hash of the unrevealed one, so that the verifier can recompute the total hash. The public key shrinks and the signature doubles to 16 KB.

## ML-DSA: the new signature | mldsa | ML-DSA: chữ ký mới | Standard

ML-DSA is the general-purpose post-quantum signature, FIPS 204, formerly called Dilithium. It is a [Schnorr proof](#zeroknowledge) with lattices.

### The idea

The private key consists of vectors $\mathbf s_1,\mathbf s_2$ with small entries. The public key is $\mathbf A$ and $\mathbf t=\mathbf A\mathbf s_1+\mathbf s_2$. To sign:

1. Choose a random, moderately small $\mathbf y$ and compute $\mathbf w=\mathbf A\mathbf y$, rounded.
2. The challenge is $c=H(\mathbf w,\text{message})$, as in the Fiat–Shamir transform.
3. The answer is $\mathbf z=\mathbf y+c\,\mathbf s_1$.
4. If $\mathbf z$ is too large in any position, **discard everything and start again**.

The verifier checks that $\mathbf z$ is small and that $\mathbf A\mathbf z-c\,\mathbf t$ gives the same rounded $\mathbf w$. That works because

$$\mathbf A\mathbf z-c\,\mathbf t=\mathbf A\mathbf y-c\,\mathbf s_2\approx\mathbf A\mathbf y.$$

### Why start again?

Without step 4, $\mathbf z$ would be slightly shifted towards $c\,\mathbf s_1$, and thousands of signatures would gradually reveal the key. **Rejection sampling** keeps only answers whose distribution does not depend on the key. A signature takes about 4 to 5 attempts on average and still finishes in a fraction of a millisecond.

### Sizes

| | Public key | Signature | Security comparable to |
|---|---|---|---|
| ML-DSA-44 | 1,312 | 2,420 | SHA-256 collision |
| ML-DSA-65 | 1,952 | 3,309 | AES-192 |
| ML-DSA-87 | 2,592 | 4,627 | AES-256 |
| Ed25519 for comparison | 32 | 64 | Broken by Shor |

A TLS connection usually transports several signatures: one in each certificate, two from the logs and one for the handshake. With ML-DSA-44 that quickly adds more than 10 kilobytes. This is the main reason why [post-quantum certificates](#pqcerts) take longer than the key exchange.

In an empty private directory, create a disposable self-signed certificate. The last command explicitly trusts this file and checks the self-signature. This proves local compatibility only. Remove the test files afterwards.

```bash
# OpenSSL 3.5 or later
umask 077
openssl genpkey -algorithm ML-DSA-65 -out pq.key
openssl req -x509 -new -key pq.key -days 90 -subj "/CN=pq.example.test" -out pq.crt
openssl x509 -in pq.crt -noout -text | head -20
openssl verify -check_ss_sig -CAfile pq.crt pq.crt
```

### The third in the group: FN-DSA

FN-DSA (Falcon) has signatures of only about 666 bytes. It needs precise floating-point arithmetic when signing, which is hard to do without [side channels](#sidechannels). Its standard, FIPS 206, had not been published as a public draft in December 2026.

:::check
How many bytes do an ML-DSA-44 public key and one signature take together?
Add the two numbers from the table.
$1312+2420=3732$.
3732

:::exercise
A connection carries 5 signatures and 2 public keys. Compare Ed25519 and ML-DSA-44.
Multiply and add.
Ed25519: $5\cdot64+2\cdot32=384$ bytes. ML-DSA-44: $5\cdot2420+2\cdot1312=14724$ bytes. That is about 38 times as much and no longer fits into the first burst that TCP sends, which costs an additional round trip on some connections.

## Codes, isogenies and the rest | otherpqc | Mã sửa lỗi, đồng nguồn và phần còn lại | Current

It would be unwise to bet everything on lattices. This lecture shows the alternatives, and also how promising schemes fail.

### Five families

| Family | Hard problem | Examples | Character |
|---|---|---|---|
| Lattices | [LWE](#lwe), short vectors | ML-KEM, ML-DSA, FN-DSA, FrodoKEM | Fast, moderate sizes |
| Codes | Decoding a random linear code | Classic McEliece, HQC | Old and trusted. Large keys |
| Hashes | Inverting a hash | SLH-DSA, LMS, XMSS | Only signatures. Most conservative |
| Multivariate | Systems of quadratic equations | UOV, MAYO | Tiny signatures, large keys, several breaks |
| Isogenies | Paths between elliptic curves | SQIsign | Very small, slow. SIKE is broken |

### Codes

An error-correcting code adds redundancy so that a receiver can repair transmission errors. In a random linear code, repairing is hard. Robert McEliece hid a repairable code behind a random-looking one in 1978. The sender adds errors on purpose:

$$c=mG+e.$$

Only the owner knows the hidden structure and can remove $e$. After more than 45 years nobody has found a fundamentally better attack. The ciphertext has about 100 to 200 bytes, but a public key has between 260 KB and 1.3 MB. **HQC** has keys of a few kilobytes. NIST selected it in March 2025 as a second KEM next to ML-KEM, and its standard is still being written.

### Lessons from failures

- **SIKE** reached the fourth round of the NIST competition. In 2022 Wouter Castryck and Thomas Decru broke it with a mathematical theorem from 1997, in about an hour on a single processor core.
- **Rainbow**, a finalist, fell in the same year in a weekend on a laptop.
- **HAWK**, a lattice signature in the third round for additional signatures, was withdrawn in July 2026 after an attack that a language model had helped to find.

None of these attacks used a quantum computer. New schemes must survive years of examination, and that is why migrations combine old and new, and why software must be able to change its algorithms quickly.

### FrodoKEM

FrodoKEM uses plain LWE without polynomial structure. Public key and ciphertext have about 10 to 20 KB each. The German BSI recommends it as a conservative choice. The [2026 results](#lwe) on structured lattices make it more interesting.

:::check
Which family offers signatures but no key exchange?
Look at the table.
The hash-based family.
hashes|hash|hash-based

:::exercise
Your backup system encrypts archives for 30 years. Public key size does not matter, since the key is stored once. Which KEM would you consider, and with what combination?
Look for old, well-studied schemes, and hedge.
Classic McEliece is a good fit: large key, small ciphertext, long history. Combine it with ML-KEM-1024 or X25519, so that both must fall. Encrypt the data itself with AES-256.
