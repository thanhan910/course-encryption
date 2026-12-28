# 12. Quantum computing | Qubits, interference, and the algorithms of Shor and Grover

## Reading vectors and amplitudes | vectors | Đọc vectơ và biên độ | Established

A probability table lists the chances of different outcomes. A quantum state keeps an extra piece of information that affects what happens when alternatives combine. Start with two entries.

### A pair of coordinates

Let $e_0=(1,0)$ and $e_1=(0,1)$. Any pair $(a,b)$ equals $a e_0+b e_1$. You can recover the two coefficients just by reading the entries. This is a **basis**. In quantum notation the same basis vectors are written $\lvert0\rangle$ and $\lvert1\rangle$.

### A matrix acting on a vector

Read one row at a time. Multiply matching entries and add. The first row picks the second entry, the second row picks the first.

$$\begin{pmatrix}0&1\\1&0\end{pmatrix}\begin{pmatrix}3/5\\4/5\end{pmatrix}=\begin{pmatrix}4/5\\3/5\end{pmatrix}.$$

### From amplitudes to probabilities

For real amplitudes, square each entry. Our input gives $9/25$ and $16/25$, which sum to one. For a complex amplitude $z=a+bi$ with $i^2=-1$, use $|z|^2=a^2+b^2$. For example $|3i/5|^2=9/25$.

The vectors $(3/5,4/5)$ and $(3/5,-4/5)$ give the same probabilities when measured in this basis. Yet adding their two entries gives $7/5$ in one case and $-1/5$ in the other. These sums are intermediate arithmetic, not probabilities. The next lessons show how [interference](#interference) makes the relative sign observable.

:::check
After the swap above, what is the probability of outcome 0 as a decimal?
Read the first entry of the output and square it.
$(4/5)^2=16/25=0.64$.
0.64

:::exercise
Could the pair $(1,1)$ directly describe a normalised state? Give a pair with the same ratio that could.
The squared magnitudes must add to one.
The sum is two. Divide both entries by $\sqrt{2}$ so each contributes one half.

## Qubits | qubits | Qubit | Established

A quantum computer is not a faster ordinary computer, and it does not "try all answers at once" in a useful way. It follows different rules, and for a few problems these rules allow shortcuts. To see why RSA is one of them, you need only vectors with two entries.

:::definition Qubit
The state of a **qubit** is a vector $\alpha\lvert0\rangle+\beta\lvert1\rangle$ with complex numbers $\alpha,\beta$, called **amplitudes**, and $|\alpha|^2+|\beta|^2=1$. Measuring gives 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$. Afterwards the qubit is in the state that was measured.

```lab
qubit
```

A probability cannot be negative, but an amplitude can. This is the whole difference: amplitudes can **cancel**.

### Several qubits

Two qubits have four amplitudes, for 00, 01, 10 and 11. In general

$$\lvert\psi\rangle=\sum_{x=0}^{2^n-1}\alpha_x\lvert x\rangle.$$

For 300 qubits there are more amplitudes than atoms in the visible universe. But a measurement returns only **one** $x$, with $n$ bits. You cannot read out the amplitudes. An algorithm must arrange that the right answers have large amplitudes when you measure.

States such as $\frac{1}{\sqrt2}(\lvert00\rangle+\lvert11\rangle)$ cannot be described one qubit at a time. They are called **entangled**.

### Gates

A calculation step multiplies the vector by a **unitary** matrix, which keeps the total length at 1. The most important one is the Hadamard gate

$$H=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix},\qquad H\lvert0\rangle=\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}.$$

Applied to $n$ qubits in state 0, it creates all $2^n$ inputs with equal amplitudes.

### Why real machines struggle

The slightest contact with the environment disturbs the state. Today's gates fail about once in 100 to 10,000 operations, whereas Shor's algorithm for RSA-2048 needs billions of them. **Error correction** combines hundreds or thousands of **physical** qubits into one reliable **logical** qubit. When you read a headline about qubits, ask which kind is meant.

:::check
A qubit has amplitude 0.6 for 0. What is the probability of measuring 1?
Square and subtract from 1.
$1-0.36=0.64$.
0.64

:::exercise
Someone says: "With 50 qubits I can store $2^{50}$ numbers and read them back later." Where is the error?
What does a measurement return?
Reading returns a single 50-bit value and destroys the state. By a theorem of Holevo, $n$ qubits deliver at most $n$ bits of information that can be read.

## Interference | interference | Giao thoa | Proved here

This lecture shows the smallest useful quantum trick. Every quantum algorithm in this stage is a larger version of it.

### Two coin flips that cancel

Start with $\lvert0\rangle$ and apply $H$. Measuring now would give 0 or 1 with probability one half each, like a fair coin. Instead, apply $H$ again:

$$H\,\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}=\frac{(\lvert0\rangle+\lvert1\rangle)+(\lvert0\rangle-\lvert1\rangle)}{2}=\lvert0\rangle.$$

The two paths to $\lvert1\rangle$ have amplitudes $+\frac12$ and $-\frac12$ and cancel. The two paths to $\lvert0\rangle$ add up. Flipping an ordinary coin twice never brings you back to certainty.

### One question instead of two

Let $f$ map one bit to one bit. Is $f(0)=f(1)$? Classically you must compute $f$ twice. David Deutsch showed that one quantum evaluation is enough.

:::theorem Deutsch's algorithm
Prepare $\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}$, multiply the amplitude of $\lvert x\rangle$ by $(-1)^{f(x)}$, and apply $H$. The result is 0 if $f(0)=f(1)$ and 1 otherwise.

:::proof
After the second step the state is $\frac{1}{\sqrt2}\big((-1)^{f(0)}\lvert0\rangle+(-1)^{f(1)}\lvert1\rangle\big)$. After $H$, the amplitude of $\lvert0\rangle$ is $\frac12\big((-1)^{f(0)}+(-1)^{f(1)}\big)$. It is $\pm1$ when the values are equal and $0$ when they differ.

```python
def deutsch(f):
    a = [(-1) ** f(0) / 2 ** 0.5, (-1) ** f(1) / 2 ** 0.5]
    b = [(a[0] + a[1]) / 2 ** 0.5, (a[0] - a[1]) / 2 ** 0.5]
    return round(abs(b[1]) ** 2)

print([deutsch(f) for f in (lambda x: 0, lambda x: 1, lambda x: x, lambda x: 1 - x)])  # [0, 0, 1, 1]
```

### What this teaches

We did not learn $f(0)$ or $f(1)$. We learned a **common property** of all values. Quantum computers are strong where a problem has a hidden pattern that makes wrong answers cancel. Without a pattern they help only a little. Factoring has such a pattern, the [period](#period). AES, as far as anyone knows, has none.

:::check
What is $H$ applied twice, as a matrix: the identity, or $H$?
Look at the calculation above.
$H^2=I$, the identity.
identity|I|the identity

:::exercise
After the first $H$ someone measures the qubit and then applies the second $H$. What are the final probabilities, and why?
The measurement leaves $\lvert0\rangle$ or $\lvert1\rangle$.
Each of them turns into an even mixture, so the result is 0 or 1 with probability one half. The measurement destroyed the relation between the two paths, and nothing cancels any more. This is the reason why stray contact with the environment ruins a calculation.

## Finding a period | period | Tìm chu kỳ | Established

The powers $a^0,a^1,a^2,\dots$ modulo $N$ repeat with some period $r$, the [order](#fermat) of $a$. Finding $r$ for a 2048-bit $N$ is hopeless classically. A quantum computer hears it, as an ear hears the pitch of a tone.

### The steps

1. Create an even superposition of all $x$ from 0 to $Q-1$, with $Q=2^t$.
2. Compute $a^x\bmod N$ into a second register. This uses [square and multiply](#powers) and is the most expensive part.
3. Measure the second register. What remains in the first are only the $x$ with the same value: $x_0,\ x_0+r,\ x_0+2r,\dots$
4. We cannot read $r$ directly, because the offset $x_0$ is random each time. So apply the **quantum Fourier transform**

$$\lvert x\rangle\mapsto\frac{1}{\sqrt Q}\sum_{k=0}^{Q-1}e^{2\pi i\,xk/Q}\lvert k\rangle.$$

5. Measure $k$.

### Why the peaks appear

The amplitude of $k$ is a sum of arrows $e^{2\pi i\,jrk/Q}$ for $j=0,1,2,\dots$ If $rk/Q$ is close to an integer, all arrows point the same way and add up. Otherwise they go round in a circle and cancel. The random offset $x_0$ only turns all arrows together and does not change the probability.

```lab
period
```

### From the measurement to $r$

The result satisfies $\frac kQ\approx\frac jr$ for some integer $j$. The **continued fraction** of $k/Q$, which is [Euclid's algorithm](#euclid) again, gives the simple fraction $j/r$. This needs $Q$ to be larger than about $N^2$. If $j$ and $r$ share a factor, you get only a divisor of $r$ and repeat the run.

```python
from fractions import Fraction

def period_from(k, Q, N):
    return Fraction(k, Q).limit_denominator(N - 1).denominator

print(period_from(427, 512, 21))  # 6
print([pow(2, x, 21) for x in range(7)])  # [1, 2, 4, 8, 16, 11, 1]
```

The measured value 427 out of 512 is close to $\frac56$, so $r=6$.

### Cost

The Fourier transform on $t$ qubits takes at most about $t^2/2$ gates, although it acts on $2^t$ amplitudes. The whole search takes a number of steps polynomial in the length of $N$.

:::check
With $Q=64$ and period $r=8$, at what distance from each other are the peaks?
They lie at multiples of $Q/r$.
$64/8=8$.
8

:::exercise
Why does the offset $x_0$ not disturb the final probabilities?
Factor it out of the sum.
$\sum_je^{2\pi i(x_0+jr)k/Q}=e^{2\pi ix_0k/Q}\sum_je^{2\pi ijrk/Q}$. The factor in front has absolute value 1, so it disappears when the amplitude is squared.

## Shor's algorithm | shor | Thuật toán Shor | Proved here

In 1994 Peter Shor turned period finding into a method for factoring and for discrete logarithms. That threatens RSA, Diffie–Hellman and elliptic curves at the same time. Only one step needs a quantum computer.

### From period to factors

Let $N$ be odd with at least two different prime factors. Choose a random $a$ and find its order $r$. If $r$ is even,

$$a^r-1=(a^{r/2}-1)(a^{r/2}+1)\equiv0\pmod N.$$

:::theorem
If $r$ is even and $a^{r/2}\not\equiv-1\pmod N$, then $\gcd(a^{r/2}-1,N)$ is a proper factor of $N$.

:::proof
Let $h=a^{r/2}$. Then $N$ divides $(h-1)(h+1)$. It does not divide $h-1$, since otherwise the order would be at most $r/2$. By assumption it does not divide $h+1$ either. If $\gcd(h-1,N)$ were 1, $N$ would have to divide $h+1$. If it were $N$, then $N$ would divide $h-1$. So it lies strictly between.

This is the unexpected [square root of 1](#crt) from the Chinese remainder theorem. For a random $a$ the conditions hold with probability at least one half.

```lab
shor
```

```mermaid
flowchart TD
  A["Choose a random a"] --> B{"gcd(a, N) = 1?"}
  B -->|no| F["Factor found by luck"]
  B -->|yes| Q["Quantum computer: find the order r"]
  Q --> C{"r even and a^(r/2) not -1?"}
  C -->|no| A
  C -->|yes| G["gcd(a^(r/2) - 1, N) is a factor"]
```

```python
from math import gcd

def order(a, n):  # the quantum part, done slowly here
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

def shor(n, a):
    if gcd(a, n) > 1:
        return gcd(a, n)
    r = order(a, n)
    h = pow(a, r // 2, n)
    return None if r % 2 or h == n - 1 else gcd(h - 1, n)

print(shor(21, 2), shor(3233, 3), shor(33, 2))  # 7 61 None
```

### Discrete logarithms

Given $h=g^x$, look at $F(u,v)=g^uh^v=g^{u+xv}$. It does not change when $(u,v)$ is replaced by $(u+x,v-1)$. So the secret $x$ is a period in two dimensions, and the same method finds it. This works in **every** group, including elliptic curves. Shorter keys make the attack cheaper, so curves fall **before** RSA.

### What it takes

:::claim Estimates for a break, published in 2025 and 2026
RSA-2048: fewer than one million physical qubits for less than a week (Gidney, May 2025), or fewer than 100,000 qubits for about a month with a different error-correction code that needs more connections between qubits (Pinnacle, February 2026). A 256-bit curve: fewer than 500,000 qubits for minutes (Google, March 2026). In 2019 the estimate for RSA-2048 was 20 million. No machine of this kind has been built.

The largest number ever factored by an honest run of Shor's algorithm is tiny. Do not take comfort from this. The estimates fell by a factor of about 200 in seven years without any new hardware.

:::check
Let $N=15$ and $a=7$, with order 4. Which factor does $\gcd(a^{2}-1,15)$ give?
$49\bmod15=4$.
$\gcd(3,15)=3$, and $\gcd(5,15)=5$ is the other.
3

:::exercise
Does it help to use RSA with 16,384-bit keys against quantum computers?
How does the cost of Shor's algorithm grow, and how does the cost for honest users grow?
Hardly. Shor's cost grows roughly like the cube of the key length, and so does yours. The attacker's effort rises by a constant factor over your own, whereas good cryptography makes it rise exponentially.

## Grover's search | grover | Tìm kiếm Grover | Established

What about AES and SHA-256? They have no known period to find. The best general quantum attack is Lov Grover's search of 1996. It is a real speedup, and much less dramatic than Shor's.

### Turning towards the answer

Among $N$ keys, one is right. Start with equal amplitudes $1/\sqrt N$. Each round does two things: it flips the sign of the right key, and then it reflects all amplitudes about their mean. Both are reflections, and two reflections make a rotation. The state turns by an angle $2\theta$ towards the answer, where $\sin\theta=1/\sqrt N$. After $k$ rounds

$$\Pr[\text{success}]=\sin^2\big((2k+1)\theta\big).$$

```lab
grover
```

The maximum is near $k\approx\frac\pi4\sqrt N$. Unlike a classical search, you must stop at the right moment, because the rotation carries on past the answer.

### What it means for key lengths

Searching $2^{128}$ keys takes about $2^{64}$ rounds. That sounds alarming, but it is not practical:

- The rounds must run **one after another**. With $M$ machines the time falls only by $\sqrt M$.
- Each round is a complete AES calculation on error-corrected qubits. At one microsecond per round, far faster than expected, $2^{64}$ rounds take 580,000 years.

NIST therefore continues to regard AES-128 as acceptable. AES-256 leaves $2^{128}$ rounds and ends the discussion.

It is proved that no quantum algorithm can do better for an unstructured search. To break AES faster, someone would have to find a structure in AES itself.

| Primitive | Best classical attack | Best general quantum attack | What to do |
|---|---|---|---|
| AES-128 | $2^{126}$ | about $2^{64}$ sequential rounds | Fine. Choose 256 for new designs |
| AES-256 | $2^{254}$ | about $2^{128}$ | Fine |
| SHA-256, preimage | $2^{256}$ | about $2^{128}$ | Fine |
| RSA, curves | see [dlog](#dlog) and [factoring](#factoring) | polynomial, by Shor | Replace |

```python
import math
for n in (128, 256):
    print(n, round(math.log2(math.pi / 4 * 2 ** (n / 2)), 1))
# 128 63.7
# 256 127.7
print(round(2 ** 64 * 1e-6 / 31557600))  # 584542
```

:::check
An unstructured search over $2^{40}$ possibilities takes about how many Grover rounds, as a power of two? Give the rounded exponent.
Take the square root.
$\frac\pi4\cdot2^{20}$, so about $2^{20}$.
20

:::exercise
Why does it not help to stop Grover's search halfway, measure, and carry on if the result was wrong?
What does the measurement do to the state?
It destroys the superposition, and you start again from the beginning. After half the rounds the angle is about 45 degrees, so the success probability is one half, and you need two attempts on average. That gains nothing in total.

## What is threatened, and when? | threat | Điều gì bị đe dọa, và khi nào | Current

There is no quantum computer today that can break real keys. For some data it is nevertheless already too late.

### Harvest now, decrypt later

An attacker can record encrypted traffic today and decrypt it in ten years. So key exchange is urgent as soon as the **data** must stay secret for a long time. Signatures are different. A forged signature in 2036 does not change a connection made in 2026. But signature keys that are built into devices and valid for 15 years are also urgent.

### Mosca's inequality

:::theorem Mosca's rule of thumb
Let $x$ be the number of years your data must stay secret, $y$ the years your migration takes, and $z$ the years until a machine can break your keys. If $x+y>z$, you have a problem.

```lab
mosca
```

You know $x$ and can estimate $y$. Nobody knows $z$. Large organisations have needed more than ten years for simpler changes, such as leaving SHA-1.

### What breaks

| Used in | Broken by Shor | Replacement |
|---|---|---|
| TLS, SSH, VPN key exchange | RSA, DH, ECDH, X25519 | [ML-KEM](#mlkem), combined with X25519 |
| Certificates, code signing | RSA, ECDSA, Ed25519 | [ML-DSA](#mldsa), [SLH-DSA](#hashsignatures) |
| Data encryption | No. AES, ChaCha20 | Keep, prefer 256 bits |
| Hashes, HMAC, passwords | No | Keep |
| Bitcoin, Ethereum | Signatures on secp256k1 | New signature types needed |

:::claim Deadlines as of December 2026
NIST's report IR 8547, final since 27 October 2026, deprecates RSA and elliptic curves after 2030 and disallows them after 2035. On 3 December NIST announced a faster schedule without naming dates. In the US, new national security systems must support the CNSA 2.0 algorithms from 1 January 2027. The EU asks its members to protect high-risk systems by the end of 2030. Cloudflare plans to finish its own migration in 2027.

### And ordinary attacks?

The quantum computer is not the only risk. All schemes rest on unproven assumptions, and better **classical** methods can turn up as well. The [December 2026](#december) lecture shows how seriously this is being taken right now.

:::check
Medical data must stay secret for 25 years and the migration takes 6. How far in the future must the quantum computer be, at least, for you to be safe?
Add.
31 years.
31

:::exercise
Order these by urgency: the key exchange of a hospital's VPN, the certificate of a shop website, the firmware signature of a satellite with a life of 15 years.
Ask for each: what happens if the scheme falls in 10 years?
First the VPN, because recorded patient data can be read later, and the change to hybrid key exchange is easy today. The satellite is just as urgent, because its verification key can hardly be replaced after launch. The website certificate comes last: it lives for months and will be replaced many times before then.
