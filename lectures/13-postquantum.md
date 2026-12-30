# 13. Post-quantum cryptography | New puzzles that no known quantum method solves quickly, and the locks built from them

## Lattices | lattices | Lưới | Established

[Shor's algorithm](#shor) listens for a beat. If we want locks that withstand a quantum computer, we need a puzzle without a beat. The most successful one so far looks quite harmless: a pattern of dots.

### A town with two allowed steps

Imagine a town with a grid of street lamps. You are at lamp $(0,0)$. A strange rule applies: you may only walk in two fixed steps, as often as you like, forwards or backwards.

Say the steps are $(2,0)$, two to the right, and $(1,1)$, diagonally. Which lamps can you reach? $(3,1)$ for example: one step of each. But never $(1,0)$, however you try.

:::definition Lattice
All the points that you reach from the origin with whole numbers of the given steps. The steps are called a **basis**. In symbols, all $z_1b_1+z_2b_2$ with whole numbers $z_1$ and $z_2$.

### The same dots, good and bad steps

A lattice can be described in many ways. Take the steps $(1,0)$ and $(0,1)$: one to the right, one up. With them, you reach all lamps.

Now take $(3,2)$ and $(4,3)$. You reach all lamps with these as well! For example $3\cdot(3,2)-2\cdot(4,3)=(1,0)$. The dots are the same. But just try to walk to the lamp next door with these steps. You take three long steps in one direction and two back in almost the opposite one.

Good steps are short and stand at right angles. Bad ones are long and point nearly the same way.

### The puzzle

I drop a coin somewhere between the lamps. **Which lamp is closest?**

With good steps that is easy: so and so many to the right, so and so many up, rounded. With bad steps, rounding goes wrong. A small error is multiplied by a long step.

```lab
lattice
```

The red cross is the coin. The green ring shows the answer with good steps, the orange one the answer with bad steps. Set the skew to 0 and then increase it. Then move the target.

In this picture you can see the solution with your own eyes, because it is flat. Now imagine not 2 directions, but 500. Nobody can draw that any more, and all known methods take an unimaginably long time. Quantum computers know no trick here either.

### That makes a lock

Bob keeps the **good** steps to himself. That is his private key. He publishes the **bad** steps for the same lattice. That is his public key. Everybody can place dots, but only he can find the nearest one quickly.

This is the idea. Today's methods implement it a little differently, as the [next lesson](#lwe) shows.

### Tidying up bad steps

In two dimensions, you can make good steps out of bad ones: subtract the shorter from the longer as often as it fits, and repeat. That is [Euclid's algorithm](#euclid) with arrows.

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

There are versions for many dimensions, too, called LLL and BKZ. With 500 dimensions, they only find *moderately* good steps, or they run practically for ever. How long BKZ would need is the measure of the security of these methods.

:::check
The steps are $(2,0)$ and $(1,1)$. Can you reach the lamp $(1,0)$? Answer yes or no.
To be at height 0, you must not use the diagonal step at all in the end.
No. Then only steps of two to the right remain, and they never lead to 1.
no

:::exercise
Show that you also get to $(0,1)$ with the steps $(3,2)$ and $(4,3)$.
Try 3 of one kind and 4 of the other, one of them backwards.
$3\cdot(4,3)-4\cdot(3,2)=(12-12,\ 9-8)=(0,1)$. So you can walk one up and, as shown above, one to the right. With these two you get everywhere. Both pairs of steps describe the same lattice.

## Learning with errors | lwe | Học với sai số | Established

At school, you solved equations such as $3x+2y=16$ and $x+4y=22$. Two equations, two unknowns, solved in two minutes. A computer does it with a thousand unknowns in a second.

Now a small nuisance: someone has added a tiny error to every result, sometimes $+1$, sometimes $-1$, sometimes nothing. You do not know where. Suddenly the task is almost impossible. When solving, you add and subtract equations again and again, and the errors add up until everything is just noise.

This little nuisance carries most of post-quantum cryptography.

:::definition Learning with errors (LWE)
There is a secret list of numbers $s$. You see many random lists $a$, and for each the value $b=a\cdot s+e$ on a clock $q$, where $e$ is a small random error. Find $s$.

### Encrypting a bit, by hand

Oded Regev turned this into encryption in 2005. We take the clock 97. To keep it short, Bob's secret is a single number, $s=5$. (In reality it is a list of hundreds. A single number could be guessed.)

**Bob's public key.** He picks random numbers $a$, multiplies by 5, and adds a small error:

| $a$ | $5a$ on the clock 97 | Error | $b$ (public) |
|---|---|---|---|
| 20 | 3 | +1 | 4 |
| 33 | 68 | −1 | 67 |
| 50 | 56 | +1 | 57 |

He publishes the pairs $(20,4)$, $(33,67)$, $(50,57)$.

**Alice encrypts a 1.** She randomly chooses some of the pairs, say the first and the third, and adds them up: $20+50=70$ and $4+57=61$. For a 1, she also adds half the clock, 48, to the second number: $61+48=109$, which leaves 12. She sends $(70,\,12)$. For a 0, she would have sent $(70,\,61)$.

**Bob decrypts.** He computes the second number minus 5 times the first: $12-350=-338$. On the clock 97 that is **50**. What does it mean? If there were no errors, exactly 48 would remain for a 1, and exactly 0 for a 0. 50 is close to 48. So it was a 1.

With $(70,61)$ he would have got $61-350=-289$, that is, 2 on the clock. Close to 0, so a 0.

The errors have annoyed Bob only a little, because he knows $s$. For Eve they are the wall.

```lab
lwe
```

The upper half of the circle is read as 0, the lower half as 1. Increase the noise, and watch the arrow move away. At some point it tips into the wrong half. So the errors must be large enough to stop Eve and small enough for Bob to read. The limit is at a quarter of the clock, $q/4$.

The same with a secret of 16 numbers and a whole message:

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

### What does this have to do with lattices?

All values of $a\cdot s$ without errors form a [lattice](#lattices). The errors push the point a little away from it. Finding $s$ means finding the nearest dot. It is the coin between the lamps, in hundreds of dimensions. Regev even proved: whoever can solve such random tasks can also solve the hardest cases of a lattice puzzle. RSA has nothing comparable.

### Making it smaller

A table with hundreds of rows and columns is large, hundreds of kilobytes. So in practice, the table is built from a few rows with a regular pattern. That makes keys of about one kilobyte. The price: the pattern is something that an attacker might be able to use some day.

:::claim New results, November 2026
Anthropic published a quantum algorithm for certain tasks with this kind of pattern. A review group of 21 experts calls the effort for the sizes in use "galactic", much greater than for the attacks known before. NIST and the British NCSC continue to recommend ML-KEM and ML-DSA. The result does not concern LWE without a pattern.

:::check
On the clock $q=97$, how large may the sum of the errors be at most, as a whole number, so that it stays below $q/4$?
$97/4=24.25$.
At most 24.
24

:::exercise
Bob receives $(83,\,27)$. His secret is still 5. Which bit did Alice send?
$5\cdot83=415$.
$27-415=-388$, and $-388+4\cdot97=0$. That is close to 0, so the bit is 0. (She chose the second and third pair: $33+50=83$ and $67+57=124$, which leaves 27. The errors $-1$ and $+1$ cancelled each other.)

## ML-KEM: the new key exchange | mlkem | ML-KEM: trao đổi khóa mới | Standard

You very probably already use post-quantum cryptography, without having noticed. If your browser is up to date and the website large, there is a good chance that the connection starts with **ML-KEM**. It is the new method for agreeing on a key. During the competition it was called Kyber. Since August 2024 it has been an American standard, FIPS 203.

### You know the inside already

It is [encryption with errors](#lwe) from the last lesson, just larger. Bob's public key consists of numbers with small errors. Alice does not encrypt a message with it but 256 random bits. Both make the AES key from these. In the language of the [hybrid lesson](#hybrid): Alice *encapsulates* a key, Bob *decapsulates* it.

```mermaid
sequenceDiagram
  participant A as Alice
  participant B as Bob
  B->>A: public key
  A->>A: picks 256 random bits, encrypts them
  A->>B: capsule
  B->>B: decrypts the 256 bits
  Note over A,B: both now have the same key
```

There is one difference in how it is calculated. The clock is $q=3329$. Instead of single numbers, it uses packets of 256 numbers that are multiplied together in one go. That is why it is as fast as X25519.

### A trap that is closed

Eve could send Bob slightly altered capsules and watch whether his computer complains. From many such answers, she could work out the secret. It is the same idea as the [padding oracle](#modes). So Bob encrypts the result *again* and compares it with what he received. If anything differs, he does not report an error. He simply continues with a random key. Eve learns nothing.

### The price: larger packets

| Bytes | Public key | Capsule |
|---|---|---|
| X25519, for comparison | 32 | 32 |
| ML-KEM-512 | 800 | 768 |
| ML-KEM-768 | 1,184 | 1,088 |
| ML-KEM-1024 | 1,568 | 1,568 |

The number in the name indicates the size. 768 is the usual choice.

```lab
sizes
```

Switch the lab from key exchange to signatures. You will see that the real problem lies there.

### Belt and braces

ML-KEM is young. What if someone finds a weakness next year? For this reason, people do not rely on it alone. They do **both** at once, X25519 and ML-KEM, and mix the two secrets:

$$\text{key}=\text{HKDF}(\text{ML-KEM secret}\ \|\ \text{X25519 secret})$$

Eve would have to break both. In the browser, this mixture is called **X25519MLKEM768**. [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html) describes it for TLS.

You can see it for yourself in Chrome: open the developer tools with F12, then Privacy and security (formerly Security). It shows the key exchange used.

### Try it on your own server

If you still have the folder from the [CA lesson](#ownca) and OpenSSL 3.5 or newer, start the server from step 4 again. In the second window:

```bash
openssl s_client -connect 127.0.0.1:8443 -servername localhost -tls1_3 \
  -CAfile root.crt -verify_hostname localhost -verify_return_error \
  -groups X25519MLKEM768 -brief </dev/null
```

`-groups` insists on the new mixture. If a connection is made with `Verification: OK`, you have just carried out a post-quantum key exchange. The certificate is still signed with an elliptic curve as before. The two are independent of each other, and for good reason: the [key exchange is more urgent](#threat).

:::check
How many bytes does Alice's browser send with X25519MLKEM768, counting only the two public keys?
Look in the table and add.
$1184+32=1216$ bytes.
1216

:::exercise
"A quantum computer breaks X25519 anyway. Then we can leave it out." What do you answer?
Which two different dangers are there?
Today there is no quantum computer, but there is the possibility that somebody finds an error in the young ML-KEM or in a program for it. X25519 protects against that. Later, when there is a quantum computer, ML-KEM protects. Together they cover both, and it costs only 64 bytes more in total.

## Signatures from hashes | hashsignatures | Chữ ký từ hàm băm | Proved here

Lattices are a new idea. Is there a signature that needs nothing new at all, only something that everyone has trusted for decades? Yes. A [hash function](#hashes) is enough. The idea is so simple that you could carry it out with envelopes.

### Two sealed envelopes

Bob wants to tell Alice tomorrow whether a meeting takes place: yes or no. She should be certain that the answer comes from him.

Today he thinks up two secret random numbers, one for "yes" and one for "no". He publishes the *fingerprints* of both. Tomorrow, for "yes", he reveals the "yes" number. Alice calculates its fingerprint and compares. It fits, so the message is from Bob. Nobody else could have known this number, because [nobody can calculate backwards from a fingerprint](#hashes).

That was a signature for one bit. For a whole message, Bob takes its fingerprint, 256 bits, and prepares a pair for each bit. Leslie Lamport described this in 1979.

```python
import hashlib, secrets
H = lambda x: hashlib.sha256(x).digest()
bits = lambda m: [H(m)[i // 8] >> (i % 8) & 1 for i in range(256)]

private = [[secrets.token_bytes(32), secrets.token_bytes(32)] for _ in range(256)]
public = [[H(a), H(b)] for a, b in private]

def sign(m): return [pair[b] for pair, b in zip(private, bits(m))]
def verify(m, sig): return all(H(x) == pair[b] for x, pair, b in zip(sig, public, bits(m)))

sig = sign(b"hello")
print(verify(b"hello", sig), verify(b"hullo", sig), len(sig) * 32)  # True False 8192
```

:::warning Only once!
If Bob signs a second message with the same key, he reveals *both* numbers wherever the bits differ. Eve can then combine them as she likes and sign messages of her own.

### Many signatures, one key: the hash tree

A key for a single signature is impractical. Ralph Merkle had the solution. Bob prepares, say, 8 one-time keys. He takes their fingerprints and hashes them together in pairs: 8 become 4, 4 become 2, 2 become 1. The one at the top is called the **root**. Only this he publishes, 32 bytes.

```lab
merkle
```

How does Alice know that key number 5 belongs to it? Bob gives her the three blue neighbours. She hashes key 5 together with the first neighbour, the result with the second, and that with the third. If the root comes out at the top, it is right. Now set the data to "altered" and see how everything above it changes.

For 8 leaves, 3 neighbours are enough. For a million, 20 are, because $2^{20}\approx10^6$.

:::theorem
With $2^h$ leaves, a proof needs only $h$ hashes. Whoever gets a wrong leaf accepted has found two inputs with the same hash.

:::proof
Compare the calculation for the right leaf with that for the wrong one. At the top, both give the same root. At the bottom, they start differently. Somewhere on the way up, different inputs must have become the same output. That is exactly a collision of the hash function, and nobody can find one.

You meet the same trees in the [logs for certificates](#revocation), in Git and in digital currencies.

### The finished methods

| Name | Catch | Signature |
|---|---|---|
| LMS, XMSS | Must remember which keys have been used | 1 to 5 kilobytes |
| **SLH-DSA** | Nothing to remember, but large and slow | 7,856 to 49,856 bytes |

With LMS, a restored backup is dangerous. The counter jumps back, and a one-time key is used twice. SLH-DSA (formerly SPHINCS+) avoids this with a gigantic number of keys from which it picks at random.

Because it relies only on hashes, SLH-DSA is regarded as the most cautious choice. It is well suited when signing is rare and the signature must last for a long time, for example for the software of a satellite.

:::check
A hash tree has 1,024 leaves. How many neighbours does a proof need?
$1024=2^{10}$.
Ten, one for each level.
10

:::exercise
Lamport's public key consists of $2\cdot256=512$ fingerprints of 32 bytes, 16 kilobytes. Bob wants to publish only 32 bytes. How?
What do you do with something long that should become short?
He hashes all 512 and publishes only that one hash. In return, for each bit the signature must contain the revealed number *and* the fingerprint of the one not revealed. Then Alice has all 512 again and can recalculate the hash. The public key is short, and the signature becomes twice as long.

## ML-DSA: the new signature | mldsa | ML-DSA: chữ ký mới | Standard

For everyday use, signatures from hashes are too large. **ML-DSA** is meant to be the general replacement for ECDSA and RSA. It used to be called Dilithium and has been a standard since August 2024 (FIPS 204). It combines two ideas you know: [Peggy's proof](#zeroknowledge) and the [equations with errors](#lwe).

### Peggy again

Remember: Peggy knew a secret $x$. She picked a random $r$, received a challenge $c$, and answered with $s=r+c\cdot x$. The random number covered the secret. If the challenge comes from a [hash of the message](#zeroknowledge), it is a signature.

ML-DSA does the same, only with lists of *small* numbers in place of powers on a clock:

$$z=y+c\cdot s$$

Here $s$ is the secret, $y$ a fresh random mask, $c$ the challenge, and $z$ the answer. Anyone can check with the public key whether $z$ fits. And $z$ must be *small*. Without the secret, nobody finds a small answer that fits. That is a lattice puzzle.

### The leak in the mask

There is a new problem here, because small numbers do not wrap around on the clock. An example shows it.

The secret is a number from 0 to 3. The mask is a random number from 1 to 10. We publish the sum. If the sum is 13, everyone knows: the secret is 3, because $10+3$ is the only way. If it is 1, the secret is 0.

But in the range from 4 to 10, *every* secret is possible, and each with the same probability. For 7, for example: $7+0$, $6+1$, $5+2$, $4+3$.

So the rule is: **if the sum is outside this range, throw it away and start again.** Only sums that reveal nothing are published. ML-DSA does exactly that. On average, it needs 4 to 5 attempts for each signature. You do not notice this, as it all takes less than a thousandth of a second.

### Now it gets big

| Bytes | Public key | Signature |
|---|---|---|
| Ed25519, for comparison | 32 | 64 |
| ML-DSA-44 | 1,312 | 2,420 |
| ML-DSA-65 | 1,952 | 3,309 |
| ML-DSA-87 | 2,592 | 4,627 |

One signature of 2,420 bytes does no harm. But a [TLS connection](#tls) carries several: one on each certificate, two receipts from the [logs](#revocation), and the signature of the conversation. Together, that is easily more than 10 kilobytes before the first word of the page arrives. That is why the changeover for certificates [takes longer](#pqcerts) than for the key exchange.

### Make one yourself

With OpenSSL 3.5 or newer, in an empty folder:

```bash
umask 077
openssl genpkey -algorithm ML-DSA-65 -out pq.key
openssl req -x509 -new -key pq.key -days 90 -subj "/CN=pq.example.test" -out pq.crt
openssl x509 -in pq.crt -noout -text | head -20
openssl verify -check_ss_sig -CAfile pq.crt pq.crt
```

This is a real certificate with a post-quantum signature. Look at the output of the fourth line: subject, issuer, dates, everything is as [you know it](#xfields). Only the algorithm is new. Browsers do not accept such certificates yet. Delete the files afterwards.

### The little sister

**FN-DSA**, also known as Falcon, has signatures of only about 666 bytes. In return, signing is tricky to program without [giving something away](#sidechannels). As of December 2026, its standard has not been published yet.

:::check
How many bytes do a public key and a signature with ML-DSA-44 have together?
Look in the table.
$1312+2420=3732$ bytes.
3732

:::exercise
In the example with the mask from 1 to 10 and the secret from 0 to 3, the sum is 2. Why must it not be published?
Which secrets are possible with 2?
$2+0$, $1+1$, and that is all. So the secret is 0 or 1, and not 2 or 3. That is half of it given away. After many signatures, Eve would know everything.

## Codes, isogenies and the rest | otherpqc | Mã sửa lỗi, đồng nguồn và phần còn lại | Current

ML-KEM and ML-DSA are both based on lattices. If someone finds a weakness in lattices, both fall. So people keep other ideas in reserve. This lesson shows the most important ones, and also how quickly a promising idea can come to an end.

### Mistakes on purpose

On a bad telephone line, you say "B for Bravo". You transmit more than necessary, so that the other person can repair errors. Computers do the same with **error-correcting codes**. The simplest: send every bit three times. If 101 arrives, a 1 was probably meant.

Good codes can repair many errors, but only if you know how they are built. In 1978, Robert McEliece made a lock out of this:

- Bob takes a code that can be repaired easily, and disguises it so that it looks random. The disguised version is public.
- Alice encodes her message with it and adds *errors on purpose*.

$$\text{ciphertext}=\text{encoded message}+\text{errors}$$

Bob knows the structure and repairs. Eve sees a random code with errors, and nobody can repair that efficiently.

After more than 45 years, nobody has found a fundamentally better attack. The disadvantage: a public key has 260 kilobytes to over one megabyte. For websites that is too much, for an archive it does not matter. A more compact relative, **HQC**, was chosen by NIST in 2025 as a reserve for ML-KEM. Its standard is still being written.

### Five families at a glance

| Family | The puzzle | Examples |
|---|---|---|
| [Lattices](#lattices) | Find the nearest dot | ML-KEM, ML-DSA, FN-DSA |
| Codes | Repair an unknown code | McEliece, HQC |
| [Hashes](#hashsignatures) | Calculate a hash backwards | SLH-DSA, LMS (signatures only) |
| Quadratic equations | Solve many at once | UOV, MAYO |
| Isogenies | Find a path between two curves | SQIsign |

### How an idea dies

**SIKE** used paths between elliptic curves. Its keys were tiny, experts had studied it for ten years, and it had reached the fourth round of the competition. In the summer of 2022, Wouter Castryck and Thomas Decru found that a theorem from 1997 was all it took. A single, ordinary processor core opened a key in about an hour.

**Rainbow**, a finalist among the signatures, fell in the same year: one weekend on a laptop.

**HAWK**, a lattice signature, was withdrawn in July 2026 after an attack that a language model had helped to find.

No quantum computer was involved in any of these cases. From this you can learn three things:

1. **New needs time.** Trust comes from years of failed attacks.
2. **Use old and new together.** That is why there is [X25519MLKEM768](#mlkem) and not just ML-KEM.
3. **Be able to change.** A program in which the method is firmly built in is a trap. More on this under [migration](#migration).

### If you want to be extra careful

**FrodoKEM** uses [LWE](#lwe) without the regular pattern that makes ML-KEM small. So it would survive if somebody found a way to exploit the pattern. It costs 10 to 20 kilobytes for each key and capsule. The German security agency BSI recommends it as a cautious choice.

:::check
Bob sends every bit three times. `110` arrives, with at most one error. Which bit did he mean?
Which one appears more often?
The 1. The right one was `111`, and the last bit was wrong.
1

:::exercise
You encrypt an archive that must stay secret for 30 years. The public key is stored only once, so its size does not matter. Which methods would you combine?
Look for something old and well-tested, and do not rely on one family.
McEliece fits well: a large key, but a short ciphertext and 45 years of experience. Combined with ML-KEM-1024, two completely different puzzles would have to fall. The archive itself is encrypted with AES-256.
