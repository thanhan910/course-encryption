# 7. Public-key cryptography | How two strangers get a shared secret, and how anyone can check who wrote a message

## Diffie–Hellman key exchange | keyexchange | Trao đổi khóa Diffie–Hellman | Established

All of the last stage started with the same sentence: "Alice and Bob already share a secret key." But how? Alice has just found Bob's shop. She is sitting in the café, and everything she sends passes through Eve's Wi-Fi. If she sends Bob a key, Eve has it too.

For thousands of years, people believed there was no way around this: you had to meet, or send a courier. In 1976 Whitfield Diffie and Martin Hellman showed that it can be done in public, with Eve listening to every word.

### The idea with paint

Imagine that mixing paint is easy and separating it again is impossible.

1. Alice and Bob agree aloud on a common colour, yellow. Eve hears it.
2. Alice secretly picks red and mixes it with yellow. Bob secretly picks blue and mixes it with yellow.
3. They send each other the *mixtures*. Eve sees both.
4. Alice adds her red to Bob's mixture. Bob adds his blue to Alice's.

Both now have yellow, red and blue, the same brown. Eve has two mixtures. If she pours them together, she gets a colour with twice as much yellow, which is not the same.

We need a kind of mixing for numbers: easy to do, hard to undo. We know one. [Powers on a clock](#powers) are quick to compute, and the results jump around without a pattern.

### The same thing with numbers

Alice and Bob agree in public on the clock 23 and the starting number 5.

- Alice secretly picks 4. She computes $5^4=625$, and $625\bmod23=4$. She sends **4**.
- Bob secretly picks 3. He computes $5^3=125$, and $125\bmod23=10$. He sends **10**.
- Alice raises what she received to *her* secret: $10^4=10000$, and $10000\bmod23=18$.
- Bob raises what he received to *his* secret: $4^3=64$, and $64\bmod23=18$.

Both have **18**, and 18 was never sent.

Why do they agree? Bob's number is $5^3$, and Alice raises it to the 4th power. That is $5^{3\cdot4}$. Alice's number is $5^4$, and Bob raises it to the 3rd power. That is $5^{4\cdot3}$. Both are $5^{12}$. With letters, where $g$ is the starting number and $a$ and $b$ are the secrets:

$$(g^b)^a=g^{ab}=(g^a)^b$$

```lab
dh
```

Try your own secrets. Whatever you choose, the last two rows are equal.

### What does Eve know?

She has seen 23, 5, 4 and 10. To get the secret she needs Alice's exponent: which power of 5 leaves 4? With 23 she simply tries them all. In reality the clock has more than 600 digits, and no known method finds the exponent in a reasonable time. The next lesson looks at this problem closely.

:::definition Diffie–Hellman key exchange
Everyone knows a prime $p$ and a number $g$. Alice sends $g^a\bmod p$ and Bob sends $g^b\bmod p$. Each raises what they received to their own secret. The shared secret is $g^{ab}\bmod p$. From it, a [key derivation](#passwords) makes the keys for AES.

The same with numbers of real size:

```python
import secrets
p = 2**521 - 1  # prime, fine for a demonstration
g = 3
a, b = secrets.randbelow(p - 2) + 1, secrets.randbelow(p - 2) + 1
print(pow(pow(g, a, p), b, p) == pow(pow(g, b, p), a, p))  # True
```

### What it does not do

Alice now shares a secret with *somebody*. Is it Bob? Eve controls the Wi-Fi. She can answer Alice herself, pretending to be Bob, and at the same time talk to Bob, pretending to be Alice.

```mermaid
flowchart TD
  A["Alice"] <-->|"secret 1"| E["Eve"]
  E <-->|"secret 2"| B["Bob"]
```

Alice and Eve share one secret, Eve and Bob another. Eve decrypts each message, reads it, encrypts it again and passes it on. Nobody notices. This is the **person in the middle**, the same trick as [swapping the padlock](#trust).

The key exchange protects against Eve listening. It does not protect against Eve taking part. For that, Bob must *sign* the number he sends, and Alice must know his signature. That is where [signatures](#signatures) and [certificates](#certificate) come in.

### Throw the secrets away

Suppose Eve records everything today and breaks into Bob's computer next year. Can she then read the old recordings? Not if Alice and Bob picked new secrets for this one conversation and deleted them afterwards. There is nothing left to steal. This property is called **forward secrecy**. Your browser does this for every connection.

:::check
Clock 23, start 5. Alice's secret is 2 and Bob's is 3. Which secret do they share?
Bob sends 10, as above. Alice squares it.
$10^2=100$ and $100\bmod23=8$. Check: Alice sends 2, and $2^3=8$.
8

:::exercise
Alice, Bob and Carol want one secret for all three. Can the idea be extended?
Aim for $g^{abc}$. Which values may travel in public?
Yes. Each sends $g$ raised to their own secret to the next person. Each raises what arrives to their own secret and passes it on. Each raises what arrives once more. All three now have $g^{abc}$. Eve saw only powers with one or two of the three secrets.

## The discrete logarithm | dlog | Lôgarit rời rạc | Established

Eve has seen that Alice sent 18, on the clock 23 with start 5. If she finds the exponent, she has the secret. So everything depends on one question: how hard is it to find $x$ when $5^x\bmod23=18$?

This is called the **discrete logarithm** problem. A logarithm asks for the exponent. "Discrete" means that we are on a clock and not on a smooth curve.

### Why you cannot home in on it

With ordinary numbers, the question is easy. Which power of 2 gives 1000? $2^9=512$ is too small, $2^{10}=1024$ is a bit too large, so $x$ is just below 10. Too small and too large tell you where to go.

On a clock, there is no such help:

```lab
dlog
```

Each dot is one power of 2 on the clock 101. Move $x$ by 1 and watch the orange dot jump. Being at height 20 tells you nothing about how close you are to height 21.

### Meeting in the middle

Must Eve try all exponents then? No, there is a clever saving that works on any clock. Let us find the $x$ with $5^x\bmod23=18$. It is one of 22 possibilities.

**Small steps.** Eve writes down the first five powers of 5:

| Exponent | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Power | 1 | 5 | 2 | 10 | 4 |

**Giant steps.** Now she starts at 18 and goes back five exponents at a time. Going back five means dividing by $5^5\bmod23=20$. [Dividing by 20 is multiplying by 15](#inverses), because $20\cdot15=300=13\cdot23+1$.

- 18 is not in the table. Back five: $18\cdot15=270$, which leaves 17.
- 17 is not in the table. Back five: $17\cdot15=255$, which leaves 2.
- 2 is in the table, at exponent 2.

So after two giant steps back she stands at exponent 2. The original exponent was $2\cdot5+2=12$. She has found it with 5 small and 2 giant steps instead of up to 22 attempts.

:::theorem Small steps, giant steps
On a clock where the powers take $n$ different values, the exponent can be found in about $2\sqrt n$ steps, with a table of $\sqrt n$ entries.

:::proof
Let $m$ be $\sqrt n$, rounded up. Every exponent from 0 to $n-1$ can be written as $i\cdot m+j$, with $i$ and $j$ smaller than $m$. The table contains all $j$. Going back $i$ giant steps from the target lands on the power with exponent $j$, which is in the table. So at most $m$ entries and $m$ giant steps are needed.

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

print(dlog(5, 18, 23))  # 12
print(dlog(5, pow(5, 123456, 1000003), 1000003))  # 123456
```

The square root is a big help, but not big enough. With $2^{256}$ possibilities, $2^{128}$ steps remain, and [that is out of reach](#complexity). A key with 256 bits therefore gives at most 128 bits of security here.

### The clock matters

For the powers modulo a prime, there are even better attacks. They are related to the methods for [splitting a number into primes](#factoring). To stop them, the prime needs about 3072 bits, more than 900 digits.

This led to a new question in the 1980s. The key exchange needs only something that can be combined and has no shortcut back. Does it have to be a clock? There is another structure, made of points on a curve, for which nobody had found a better public attack than the square root. There, 256 bits are enough. We will get to know these [elliptic curves](#curves) soon.

:::claim Under review
In December 2026 there were announcements that weaknesses had been found in some widely used cryptography. The details were not published. Press reports point to 256-bit elliptic curves, and no official source has confirmed that. [December 2026](#december) collects what is known.

:::check
A clock has about $10^{12}$ different powers. How many entries does the table of small steps need, roughly?
Take the square root.
$\sqrt{10^{12}}=10^6$, a million.
1000000|10^6

:::exercise
Suppose the powers on some clock repeat after $30030=2\cdot3\cdot5\cdot7\cdot11\cdot13$ steps. Why is that a poor choice for Alice, even compared with other clocks of this size?
The [Chinese remainder theorem](#crt) rebuilds a number from its remainders.
Eve can find the remainder of $x$ modulo 2, modulo 3, modulo 5 and so on separately. Each is a tiny search with at most 13 attempts. Then she puts the remainders together. So the difficulty depends only on the largest prime factor. Real systems therefore choose a number of steps with a very large prime factor.

## RSA | rsa | RSA | Proved here

In stage 3, Bob had an odd padlock. He told everyone the numbers 3 and 33. Anyone could lock a message with them, and only Bob could open it, with a secret 7. Now we have everything we need to build such a padlock ourselves.

It is called **RSA**, after Ron Rivest, Adi Shamir and Leonard Adleman, who published it in 1977. For decades, it protected most of the internet.

### Building the padlock

Bob does this once, on his own computer.

1. He picks two primes: 3 and 11.
2. He multiplies them: $n=3\cdot11=33$. This is the clock.
3. He computes $\varphi=(3-1)\cdot(11-1)=20$. Powers on the clock 33 [repeat after 20 steps](#fermat).
4. He picks a public exponent that shares no factor with 20: $e=3$.
5. He looks for the matching secret exponent $d$. It must satisfy $3\cdot d\equiv1$ on the clock 20. Since $3\cdot7=21$, it is $d=7$. For large numbers, [Euclid's algorithm](#inverses) finds it.

Bob publishes $n=33$ and $e=3$. That is the **public key**. He keeps $d=7$. That is the **private key**. The primes stay secret as well.

$$\text{lock: }c=m^e\bmod n$$

$$\text{open: }m=c^d\bmod n$$

```lab
rsa
```

Try the lab with other primes. Follow the table from top to bottom: each line is one of the steps above. The row "e·d mod φ" must always show 1.

### Why it opens again

Locking and then opening raises the message to the power $e\cdot d$. In our example that is $m^{21}$. The first 20 steps lead once around the circle and back to 1. One step remains, and that is $m$ itself.

:::theorem
For every message $m$ from 0 to $n-1$, opening after locking gives back $m$.

:::proof
We have $ed=1+k(p-1)(q-1)$ for some whole number $k$. Look at the clock $p$ first. If $p$ does not divide $m$, [Fermat](#fermat) says $m^{p-1}\equiv1$, so $m^{ed}=m\cdot(m^{p-1})^{k(q-1)}\equiv m$. If $p$ divides $m$, both sides are 0. The same is true on the clock $q$. By the [Chinese remainder theorem](#crt), two numbers that agree on both clocks agree on the clock $pq$.

### Where the security comes from

Eve knows 33 and 3. To find 7, she needs 20. To find 20, she needs 3 and 11. So she has to split 33 into primes. For 33 you did that in your head. For a real $n$ with 617 digits, [nobody can](#factoring).

Is there perhaps another way, without the primes? Nobody has found one, and nobody has proved that there is none. That is the honest state of things.

| Size of $n$ in bits | Compares to | Use |
|---|---|---|
| 1024 | about 80 bits | No longer |
| 2048 | about 112 bits | The minimum today |
| 3072 | about 128 bits | Good for new keys |
| 4096 | about 150 bits | For keys that live long |

A large [quantum computer](#shor) would split all of these numbers. That is the reason for the last stages of this course.

### An example with slightly larger numbers

This one appears in many textbooks. Usually one uses $e=65537$, because it is prime and quick to compute with. Here it is 17.

```python
p, q, e = 61, 53, 17
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
print(n, phi, d)  # 3233 3120 2753
c = pow(65, e, n)
print(c, pow(c, d, n))  # 2790 65
```

This simple form still has holes. The [next lesson](#rsa-practice) shows them and closes them.

:::check
Bob picks the primes 5 and 11 and $e=3$. What is $d$?
$\varphi=4\cdot10=40$. Which multiple of 3 leaves remainder 1 when divided by 40?
$3\cdot27=81=2\cdot40+1$, so $d=27$.
27

:::exercise
A company gives two employees keys with the same $n$ but different $e$ and $d$. It says this saves time. Why is it a disaster?
What does each employee know about $n$?
Whoever knows a matching pair $e$ and $d$ knows that $ed-1$ is a multiple of $\varphi$. From that, the primes can be found quickly. So each employee can compute the other's private key. Every key needs its own primes.

## RSA in practice | rsa-practice | RSA trong thực tế | Standard

Bob is proud of his padlock and uses it exactly as in the last lesson. This form is called **textbook RSA**. In this lesson Eve opens his messages in four ways without splitting $n$ once. Then we fix it.

### Four holes

**1. Guess and compare.** Alice answers a question with "yes" or "no" and locks it with Bob's public key. Eve has the public key too. She locks "yes" herself, locks "no" herself, and sees which one matches. The same input always gives the same output, and that is [never good enough](#models).

**2. Small messages.** Suppose $n=3233$, $e=3$, and the message is 10. Then $10^3=1000$, which is smaller than 3233. The clock never went round. Eve sees 1000 and takes the ordinary cube root. This works at any size as long as the message is short enough:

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

**3. Calculating with locked messages.** Take the padlock 3 and 33. Alice sends a price of 4, locked as 31. Eve wants to double it. She locks 2, which gives 8, and multiplies: $8\cdot31=248$, which leaves 17 on the clock 33. Bob opens 17 and reads 8. Eve doubled the price without ever seeing it.

$$\text{lock}(m_1)\cdot\text{lock}(m_2)\equiv\text{lock}(m_1m_2)$$

**4. The same message to three people.** With $e=3$, Eve gets $m^3$ on three different clocks. The [Chinese remainder theorem](#crt) turns that into the ordinary number $m^3$, and hole 2 does the rest.

### The repair: padding

All four holes have one cause: the message goes into the formula bare. So wrap it first. A fixed recipe adds fresh random bytes and a structure that Bob can check after opening. This is called **padding**.

- With randomness, "yes" looks different every time. Hole 1 and hole 4 are closed.
- The wrapped message always has full size. Hole 2 is closed.
- After Eve's calculation the structure is broken. Bob notices and rejects it. Hole 3 is closed.

The good recipe for encryption is called **OAEP**, the one for signatures **PSS**.

```python
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes

key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
oaep = padding.OAEP(padding.MGF1(hashes.SHA256()), hashes.SHA256(), None)
c1 = key.public_key().encrypt(b"hello", oaep)
c2 = key.public_key().encrypt(b"hello", oaep)
print(c1 == c2, key.decrypt(c1, oaep), len(c1))  # False b'hello' 256
```

### When the repair itself had a hole

An older recipe is called **PKCS#1 v1.5**. A wrapped message begins with the bytes `00 02`. In 1998, Daniel Bleichenbacher noticed that many servers answered differently when these bytes were wrong. That is a small yes-or-no answer about the secret. With about a million cleverly calculated questions, he could decrypt a recorded message.

It is the same mistake as the [padding oracle](#modes): the server says too much about what went wrong. Variants of the attack were still found twenty years later. For encryption, avoid this old recipe. For signatures, you still see it in many certificates, and there it is acceptable.

### What RSA is used for today

RSA is slow, and RSA-2048 with OAEP holds only 190 bytes. So nobody encrypts a photo with it. One encrypts an [AES key](#aead), and AES encrypts the photo.

Modern browsers no longer use RSA encryption at all. If someone steals Bob's private key, they can open every recorded message from the past. [Diffie–Hellman with throwaway secrets](#keyexchange) does not have that problem. RSA lives on in signatures.

:::check
Every RSA result is a number on the clock $n$. How many bytes long is a signature with RSA-3072?
Eight bits are one byte.
$3072/8=384$.
384

:::exercise
Bob opens any locked message for Eve, except the one she wants, $c$. With textbook RSA, how does she still get it?
Use hole 3 to disguise $c$.
She picks a number $r$, locks it and multiplies it into $c$. That looks like a different message, so Bob opens it and tells her $m\cdot r$. She [divides by $r$](#inverses) on the clock and has $m$. With OAEP, Bob would reject the disguised message, because its structure is broken.

## Digital signatures | signatures | Chữ ký số | Standard

Alice wants to install Bob's app. How does she know the file really comes from Bob? A [MAC](#macs) does not help: for that, Bob would need a shared key with every customer, and each customer could forge messages, too. We need something that **only Bob can make and everyone can check**.

On paper, that is a signature. But a paper signature can be copied from one document to another. A digital signature has to depend on the document.

### Turn the padlock round

With Bob's padlock, everyone can lock with 3, and only Bob can undo it with 7. Let him use the 7 *first*.

Say the [fingerprint](#hashes) of his app is 4. Bob computes $4^7\bmod33=16$ and publishes 16 next to the app. Alice takes 16 and computes $16^3\bmod33=4$, using the public 3. She also computes the fingerprint of the file she received. It is 4, too. They match.

What has she learned? Only somebody who knows the 7 could have produced the 16. And if Eve changes the file, its fingerprint is no longer 4.

:::definition Digital signature
The signer computes a value $\sigma$ (say "sigma") from the message and the **private key**. Anyone can check with the **public key** whether message and signature belong together. Without the private key, nobody can make a valid signature for a new message.

Signing the fingerprint instead of the whole file keeps the signature short, whatever the size of the file. It also makes the hash function part of the security: if two documents have the same fingerprint, a signature for one is valid for the other. This is how the forgery with [MD5](#hashes) worked.

### Names you will meet

| Name | Built from | Size in bytes |
|---|---|---|
| RSA | Splitting into primes | 256 and more |
| ECDSA | [Elliptic curves](#curves) | about 64 to 96 |
| Ed25519 | Elliptic curves | 64 |
| ML-DSA | [Lattices](#mldsa), safe against quantum computers | 2,420 and more |
| SLH-DSA | [Hash functions](#hashsignatures), safe against quantum computers | 7,856 and more |

### How one repeated number gave away the PlayStation 3

ECDSA needs a new secret random number $k$ for every signature. In 2010, hackers noticed that Sony always used the same one. With that, they computed Sony's private key and could sign any game they liked.

You can follow it with small numbers on the clock 23. The private key is $x$. The signature of a fingerprint $z$ consists of $r$, which depends only on $k$, and

$$s=\frac{z+r\cdot x}{k}.$$

Sony signs two messages with the same $k$. Here $r=3$ both times:

- Fingerprint 4 gets $s_1=5$, which means $5k=4+3x$.
- Fingerprint 10 gets $s_2=20$, which means $20k=10+3x$.

Subtract the first line from the second. The $3x$ disappears: $15k=6$. On the clock 23, that gives $k=5$, since $15\cdot5=75=3\cdot23+6$. Put it into the first line: $25=4+3x$, so $x=7$. The private key is out, and it only took school algebra.

:::warning
The number $k$ must be new and unpredictable every time. Ed25519 avoids the trap by computing $k$ from the private key and the message. Then different messages automatically get different values.

The same in code, with a larger clock:

```python
n, x, k, r = 7919, 1234, 555, 42  # toy values, n is prime
z1, z2 = 1000, 2000
s1 = pow(k, -1, n) * (z1 + r * x) % n
s2 = pow(k, -1, n) * (z2 + r * x) % n
k2 = (z1 - z2) * pow(s1 - s2, -1, n) % n
print(k2, (s1 * k2 - z1) * pow(r, -1, n) % n)  # 555 1234
```

### The question that remains

Alice checks the signature with Bob's public key. Where did she get it? If it came from the same website as the app, Eve could have replaced both. We keep running into this question. The answer, [certificates](#certificate), is a signature too: a third party signs the sentence "this public key belongs to Bob".

:::check
Bob signs fingerprint 2 with his 7 on the clock 33. What is the signature?
$2^7=128$.
$128-3\cdot33=29$. Check: $29^3\bmod33=2$.
29

:::exercise
You often read that "signing is encrypting with the private key". What is wrong with that?
What does encryption aim for? And do all signature methods look like RSA?
Encryption hides something. A signature hides nothing, since everyone can check it. The sentence comes from textbook RSA, where the two formulas happen to look alike. ECDSA, Ed25519 and ML-DSA contain no encryption at all. Better: a signature shows that the owner of the private key approved exactly this message.

## Elliptic curves | curves | Đường cong elliptic | Established

Diffie–Hellman needs something that is easy to do and hard to undo. On a clock, it takes numbers with 3072 bits. That is slow, especially on a small chip card. Is there a structure where shorter numbers are enough?

There is, and it comes from an unexpected corner: drawing lines through a curve.

### A game with lines

Take all points where $y^2=x^3-x+1$. For example $(1,1)$, because $1^3-1+1=1=1^2$. And $(3,5)$, because $27-3+1=25=5^2$.

Here is the rule of the game. To "add" two points $P$ and $Q$:

1. Draw the straight line through $P$ and $Q$.
2. It meets the curve at exactly one more point.
3. Mirror that point in the horizontal axis. The result is called $P+Q$.

Let us do it with $(1,1)$ and $(3,5)$. The line rises by 4 while going 2 to the right, so its slope is 2. It is $y=2x-1$. It meets the curve again at $(0,-1)$. Check: $-1=2\cdot0-1$, and $(-1)^2=1=0-0+1$. Mirrored, that is $(0,1)$. So $(1,1)+(3,5)=(0,1)$.

This has nothing to do with adding the coordinates. It is only called addition because it obeys the same rules: order does not matter, and brackets do not matter.

```lab
curvereal
```

The lab shows a similar curve. Move P and Q and follow the line. When both have the same $x$, the line just touches the curve there. That is how you add a point to itself: $P+P=2P$.

What if the line is vertical? Then there is no third point. For this case one adds an extra point $O$, "at infinity". It plays the role of zero.

### The formulas

You do not have to draw. The new point can be computed. With the slope $s=\frac{y_Q-y_P}{x_Q-x_P}$:

$$x_{\text{new}}=s^2-x_P-x_Q$$

$$y_{\text{new}}=s\,(x_P-x_{\text{new}})-y_P$$

In the example: $x=4-1-3=0$ and $y=2\cdot(1-0)-1=1$. To double a point of the curve $y^2=x^3+ax+b$, the slope is $s=\frac{3x_P^2+a}{2y_P}$.

:::definition Elliptic curve
All points $(x,y)$ with $y^2=x^3+ax+b$, together with the point $O$. The numbers $a$ and $b$ must be chosen so that the curve has no sharp corner and does not cross itself, that is $4a^3+27b^2\ne0$.

### Now on a clock

Computers dislike decimals. So we use the same formulas on the clock 17. [Dividing on a clock](#inverses) is something we can do. The smooth curve turns into scattered dots, and nobody can draw lines there any more. The formulas still work.

We take the curve $y^2=x^3+2x+2$ and the point $G=(5,1)$. Let us double it:

- Slope: $\frac{3\cdot25+2}{2}=\frac{77}{2}$. On the clock 17, 77 is 9, and dividing by 2 is multiplying by 9. That gives $81$, so $s=13$.
- $x=169-10=159$, which leaves 6.
- $y=13\cdot(5-6)-1=-14$, which leaves 3.

So $2G=(6,3)$.

```lab
curve
```

Raise $k$ one at a time and watch where $k\cdot G$ lands. It is the same picture as with the [discrete logarithm](#dlog): forwards is easy, and nobody can see from a dot which $k$ led to it. After 19 steps you are at $O$, and the walk starts again.

### Quick forwards, slow backwards

For a huge $k$, nobody adds $G$ step by step. One doubles: $G,2G,4G,8G$ and so on, and adds up the ones needed. This is the trick from [fast powers](#powers). A $k$ with 256 bits takes about 256 doublings.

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

print(mul(2, (5, 1), 2, 17))  # (6, 3)
print(mul(10, (5, 1), 2, 17))  # (7, 11)
print(mul(19, (5, 1), 2, 17))  # None
```

`None` stands for the point $O$.

Backwards, for well-chosen curves, no better method has been published than [small steps and giant steps](#dlog). That is why 256 bits do here what takes 3072 bits on a clock.

:::check
Mirroring a point turns $y$ into $-y$. The mirror image of $G=(5,1)$ is $18G$. What is its $y$ on the clock 17?
What is $-1$ on the clock 17?
$-1$ is the same as 16, so $18G=(5,16)$. Adding $G$ once more gives $O$.
16

:::exercise
Why does $18G$ have to be the mirror image of $G$?
Use $19G=O$.
$18G+G=19G=O$. So the line through $18G$ and $G$ has no third point, which means it is vertical. Two points on a vertical line have the same $x$ and opposite $y$.

## Curves in use | curve-crypto | Các đường cong đang dùng | Current

Now we put the game with points to work. After this lesson, names like P-256, X25519 or `secp384r1` in a connection or certificate will mean something to you.

### Diffie–Hellman with points

Everyone knows the curve and a starting point $G$. We take the small curve from the last lesson, where the walk returns after 19 steps.

- Alice secretly picks 2 and sends the point $2G=(6,3)$.
- Bob secretly picks 5 and sends the point $5G$.
- Alice doubles what she received: $2\cdot5G=10G$.
- Bob takes five times what he received: $5\cdot2G=10G$.

Both have $10G=(7,11)$. Eve sees $2G$ and $5G$ and would have to work out the 2 or the 5. This is **ECDH**, elliptic-curve Diffie–Hellman. Your browser very probably used it to load this page.

:::definition Keys on a curve
The **private key** is a number $k$. The **public key** is the point $k\cdot G$.

### The names

A curve is fixed by its clock and the numbers $a$ and $b$. Nobody chooses these themselves. There is a short list of tested curves:

| Name | Bits | Where you meet it |
|---|---|---|
| P-256 | 256 | Certificates, passkeys, web |
| P-384 | 384 | Certificates, governments |
| P-521 | 521 | Rarely |
| X25519, Ed25519 | 255 | Web, SSH, WireGuard, Signal |
| X448, Ed448 | 448 | Rarely |
| secp256k1 | 256 | Bitcoin, Ethereum |
| brainpool | 256 to 512 | European identity cards |

Two things often confuse people. First, some curves have several names. P-256 is also called `secp256r1` and `prime256v1`. P-384 is also called `secp384r1`. Second, X25519 and Ed25519 are close relatives with different jobs: **X** exchanges keys, **Ed** signs.

```bash
openssl ecparam -name secp384r1 -genkey -noout -out key.pem
openssl pkey -in key.pem -noout -text | head -1
```

The first command makes a private key on P-384 and writes it to a file. The second shows what kind of key the file contains.

### How much shorter?

By the usual estimate for today's computers, these three are about equally hard to break:

$$\begin{gathered}\text{RSA with 3072 bits}\\\approx\text{curve with 256 bits}\\\approx\text{AES with 128 bits}\end{gathered}$$

Against a [quantum computer](#shor) this does not help. Curves would fall as well, even a little earlier, because the numbers are smaller.

### Two stories to remember

**The wrong point.** A server receives a point and calculates with its private key. What if Eve sends a point that is not on the curve at all? Then the calculation takes place on a different, weak curve, and the answer reveals a bit about the key. After enough answers she has it all. So a program must check every point it receives. X25519 was built so that most mistakes of this kind do no harm.

**The generator with a back door.** In 2006, a [random generator](#randomness) called Dual_EC_DRBG became an American standard. It used two fixed points. Whoever knew how these two are related could predict all its output, and nobody would say where the points came from. In 2013, documents strengthened the suspicion that the NSA had planned exactly that. In 2014 the standard was withdrawn. Since then, people ask where the constants of a method come from.

:::claim P-256 is being phased out for certificate authorities
In December 2026 Google announced that Chrome intends to stop trusting P-256 keys of certificate authorities from 15 March 2027. This concerns the keys of the authorities, not automatically the key of your own website or the key exchange. [December 2026](#december) explains the background and how to check. [What to choose](#choose) gives a recommendation for each purpose.

:::check
On the small curve, the walk repeats after 19 steps. Alice's secret is 7 and Bob's is 4. They share $k\cdot G$. What is $k$, as a number below 19?
$7\cdot4=28$.
$28-19=9$, so the point is $9G$.
9

:::exercise
A colleague says: "P-521 must be a typing error. Surely they mean P-512." What do you answer?
Look at the clock this curve uses.
It is correct. The clock is $2^{521}-1$. That is a prime, and one with which a computer calculates very quickly, because it is just below a power of two. There is no equally convenient prime with exactly 512 bits.

## Hybrid encryption | hybrid | Mã hóa lai | Established

Alice wants to send Bob a film of 4 gigabytes. AES would do it in seconds, but needs a shared key. RSA needs no shared key, but holds 190 bytes and is slow. Each one has exactly what the other lacks. So use both.

### A box in a box

1. Alice makes up a random AES key, just for this film.
2. She encrypts the film with it.
3. She locks the small AES key with Bob's public key.
4. She sends both: the big encrypted film and the small locked key.

Bob opens the small key with his private key, and then the film with the small key.

```mermaid
flowchart TD
  K["New random AES key"] --> D["Encrypt the film with AES"]
  K --> E["Lock the key with Bob's public key"]
  D --> S["Send both to Bob"]
  E --> S
  S --> O["Bob opens the key, then the film"]
```

This is called **hybrid encryption**. Encrypted e-mail, encrypted backups and cloud storage work this way. Even a web connection follows the pattern.

### Three receivers, one film

If the film goes to Bob, Carol and Dan, it does not have to be encrypted three times. Alice locks only the small key three times, once for each. That adds a few hundred bytes to 4 gigabytes.

### Delivering a key as a method of its own

Step 3 is so common that it has a name.

:::definition Key encapsulation
A **KEM** has two operations. "Encapsulate" takes a public key and returns a new random key $K$ together with a capsule. "Decapsulate" takes the capsule and the private key and returns the same $K$.

Diffie–Hellman can do that too. Bob's public key is $B=b\cdot G$. Alice picks a new secret $r$, just for this message. The capsule is $r\cdot G$. Both compute the same point:

$$r\cdot B=b\cdot(r\cdot G)$$

From this point, a [key derivation](#passwords) makes the AES key. Alice needs no key of her own for this. The code does exactly that:

```python
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

def derive(shared, info):
    return HKDF(hashes.SHA256(), 32, None, info).derive(shared)

bob = X25519PrivateKey.generate()
r = X25519PrivateKey.generate()  # new for every message
info = r.public_key().public_bytes_raw() + bob.public_key().public_bytes_raw()
nonce = bytes(12)  # may be fixed only because each key is used once

box = ChaCha20Poly1305(derive(r.exchange(bob.public_key()), info)).encrypt(nonce, b"big film", None)
print(ChaCha20Poly1305(derive(bob.exchange(r.public_key()), info)).decrypt(nonce, box, None))  # b'big film'
```

It is good to know the word KEM, because the new method that resists quantum computers, [ML-KEM](#mlkem), comes in exactly this form.

### The same word, a second meaning

You will also read "hybrid" for something else: **an old and a new** key exchange at the same time, for example X25519 together with ML-KEM. The keys from both are mixed. This is not about speed but about caution. The connection stays safe as long as *one* of the two holds. If you see `X25519MLKEM768` in your browser, this is what it means.

:::check
A film of 4 gigabytes goes to 3 receivers with hybrid encryption. How many times is the film itself encrypted?
What does each receiver need separately?
Once. Only the small key is locked three times.
1|once|one

:::exercise
A cloud service encrypts every file with its own small key and locks all small keys with one main key. Now the main key has to be replaced. How much work is that? And what if one of the small keys was stolen?
What was encrypted with which key?
For a new main key, only the small keys have to be locked again. The terabytes of files stay as they are. If a small key was stolen, that does not help: its file must be encrypted again with a new key. This arrangement is called [envelope encryption](#envelope).
