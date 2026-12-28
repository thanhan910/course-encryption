# 5. Probability and security | Count outcomes, reason about chance and state what a system protects

## Probability before formulas | probability | Xác suất trước khi dùng công thức | Established

Four servers sit behind a load balancer. One still has yesterday’s expired certificate. Your first request succeeds. How much have you learned?

### Start with equally likely outcomes

Label the machines A, B, C and D. Only D is stale. If each request chooses uniformly, three of the four choices succeed. Write $P(\text{success})=3/4$. The chance of the opposite event is $1-3/4=1/4$.

### Draw twice

List the possible pairs by their first letter. There are four rows of four. Only three rows start healthy and each has three healthy endings. So nine pairs miss the problem both times.

| First choice | Second choices that still hide the fault |
|---|---|
| A | AA, AB, AC |
| B | BA, BB, BC |
| C | CA, CB, CC |
| D | None |

That gives $9/16$. We multiplied because the second choice is independent of the first. For $n$ independent requests the chance of seeing the fault **at least once** is

$$1-(3/4)^n.$$

With four requests this is about 68%. With a sticky session, all four may go to the same machine. The chance then stays at 25%. A model is only useful if its assumptions fit the experiment.

```lab
sampling
```

### When the second probability changes

Draw two distinct servers without replacement. After a healthy first draw only two healthy servers remain among three. Now the chance both are healthy is $(3/4)(2/3)=1/2$. The second factor is a **conditional probability**. In the [birthday calculation](#birthday) the number of unused possibilities changes at every draw. The symbol $\prod$ means to multiply those factors.

:::check
Two independent requests choose uniformly among four servers. How many of the 16 ordered pairs include D at least once?
Count the complement first.
Nine pairs avoid D. That leaves $16-9=7$, including DD exactly once.
7

:::exercise
Three successful requests all report server A. What should you test next?
Decide whether the requests sampled different machines.
Check the served identity and expiry on B, C and D separately. Repeating the same sticky request cannot tell you if another machine is stale.

## How much work is too much? | complexity | Bao nhiêu phép tính là quá nhiều | Established

A cipher is not "unbreakable". It is too expensive to break. This lecture turns that phrase into numbers.

:::definition Security level
A scheme has **$n$ bits of security** if the best known attack needs about $2^n$ basic operations.

### Exponents are deceptive

Each extra bit doubles the work. A 128-bit key does not take twice as long to search as a 64-bit key. It takes $2^{64}$ times as long.

```lab
keyspace
```

| Work | What it compares to |
|---|---|
| $2^{40}$ | A laptop, minutes |
| $2^{56}$ | DES. Broken in 1998 by a purpose-built machine in 56 hours |
| $2^{80}$ | Once considered safe, now within reach of very large organisations |
| $2^{112}$ | The minimum that NIST has accepted, being phased out |
| $2^{128}$ | The usual target today |
| $2^{256}$ | Leaves room for quantum search and for surprises |

### Attacks smarter than brute force

A key length is only an upper limit on security. RSA with 2048 bits has about [112 bits](#factoring) of security, because factoring is faster than trying keys. A 256-bit elliptic curve has at most about 128 bits, because collisions help the attacker.

### Polynomial and exponential

Computer scientists call a problem **easy** if its cost grows like a fixed power of the input length $n$, such as $n^3$, and **hard** if every method grows faster than any power. Cryptography needs one-way functions: easy to compute, hard to invert. If P were equal to NP, no such function could exist. Nobody has proved P ≠ NP, so all practical cryptography except the one-time pad and its relatives rests on assumptions.

```python
import math
print(round(math.log2(26 ** 8), 1))  # 37.6
print(round(math.log2(94 ** 12), 1))  # 78.7
```

:::check
A machine searches a 40-bit key space in one hour. How many hours does it need for a 50-bit key space?
Ten more bits.
$2^{10}=1024$ hours, or about 43 days.
1024

:::exercise
A computer the size of the Earth checks $10^{30}$ keys per second. Estimate the time to search half of a 256-bit key space.
$2^{255}\approx5.8\cdot10^{76}$.
About $5.8\cdot10^{46}$ seconds, or $10^{39}$ years. The universe is about $1.4\cdot10^{10}$ years old. Attacks on 256-bit keys must therefore find a flaw or steal the key.

## Randomness | randomness | Tính ngẫu nhiên | Established

Every key begins as random bits. If an attacker can predict them, the strongest cipher is worthless. Bad randomness has broken more systems than bad ciphers have.

:::definition Entropy
If a source produces value $i$ with probability $p_i$, its **entropy** is $H=-\sum_i p_i\log_2p_i$ bits. For guessing attacks the relevant measure is the **min-entropy** $-\log_2\max_ip_i$, which looks only at the most likely value.

A fair coin gives 1 bit per toss. A coin that lands heads 90% of the time gives $H\approx0.47$ and min-entropy only $0.15$.

### Where a computer finds randomness

```mermaid
flowchart LR
  A["Physical noise: timing jitter, heat, CPU instruction RDRAND"] --> B["Entropy pool in the operating system"]
  B --> C["Cryptographic generator"]
  C --> D["Keys, nonces, salts"]
```

The operating system collects noise and stretches it with a **cryptographically secure pseudorandom generator** (CSPRNG). Its output cannot be told apart from true randomness by any feasible computation, and seeing past output does not help to predict the next.

### Use the right function

| Language | Safe for keys | Not safe |
|---|---|---|
| Python | `secrets.token_bytes(32)` | `random.random()` |
| JavaScript | `crypto.getRandomValues(…)` | `Math.random()` |
| Java | `SecureRandom` | `java.util.Random` |
| Linux shell | `openssl rand -hex 32` | `echo $RANDOM` |

Ordinary generators are built for statistics. Python's `random` can be predicted completely after 624 outputs.

```python
import random, secrets
random.seed(2026)
first = random.randrange(10 ** 6)
random.seed(2026)
print(first == random.randrange(10 ** 6))  # True
print(len(secrets.token_bytes(32)))  # 32
```

### Famous failures

- **Debian, 2006–2008.** A code change removed almost all entropy from OpenSSL. Every key came from a list of about 32,768 per type and size.
- **PlayStation 3, 2010.** Sony used a constant where its signatures needed a fresh random number. That revealed the signing key, as [the signature lecture](#signatures) derives.
- **Shared primes, 2012.** Devices generated keys before collecting enough noise, and [a gcd](#euclid) broke them.

:::check
How many bits of entropy does a uniformly random 4-digit PIN have, to one decimal?
There are 10,000 equally likely values.
$\log_2 10000\approx13.3$.
13.3|13.29|13.288

:::exercise
A program seeds an ordinary generator with the current time in milliseconds and creates a "256-bit key". How strong is the key if the attacker knows the day?
Count the milliseconds in a day.
There are $86400000\approx2^{26.4}$ possible seeds, so the key has about 26 bits of security. A laptop finds it in seconds.

## What does "secure" mean? | models | "An toàn" nghĩa là gì | Established

"I cannot break it" is not a definition. Cryptographers describe security as a game between an attacker and a referee. If no efficient attacker wins noticeably more often than by guessing, the scheme is secure in that model.

### What the attacker may do

| Model | The attacker sees or controls | Real situation |
|---|---|---|
| Ciphertext only | Ciphertexts | Listening to a radio link |
| Known plaintext | Pairs of message and ciphertext | Fixed protocol headers |
| Chosen plaintext (CPA) | Can have messages encrypted | Script in a web page |
| Chosen ciphertext (CCA) | Can also have ciphertexts decrypted, or learn whether decryption failed | A server that reports errors |

### The indistinguishability game

:::definition IND-CPA
The attacker sends two messages $m_0,m_1$ of equal length. The referee flips a coin $b$ and returns the encryption of $m_b$. The attacker may request encryptions of any messages, then guesses $b$. The scheme is **IND-CPA secure** if every efficient attacker wins with probability at most $\frac12$ plus a negligible amount.

:::theorem
A deterministic encryption scheme is not IND-CPA secure.

:::proof
The attacker asks for the encryption of $m_0$, then plays the game with $m_0$ and $m_1$. If the answer equals the earlier ciphertext, $b=0$, otherwise $b=1$. The attacker always wins.

So encrypting the same message twice must give different results. Real schemes add a random or unique value, called a **nonce** or **initialisation vector**.

### Reductions

A security proof usually has the form "if someone breaks this scheme, they can also solve problem X". It moves trust from a complicated scheme to a simple assumption, such as the hardness of factoring. It says nothing about bugs, stolen keys or [timing leaks](#sidechannels), which lie outside the model.

```mermaid
flowchart LR
  A["Attacker breaks the scheme"] --> R["Reduction"] --> B["Solves a problem believed to be hard"]
```

:::check
An attacker wins the indistinguishability game with probability 1/2. How much better than guessing is that, in percentage points?
A coin flip already wins half the time.
The advantage is 0. Such an attacker learned nothing.
0

:::exercise
A website encrypts each user's vote, YES or NO, with the same public key and textbook RSA, which is deterministic. How does an observer read the votes?
The observer knows the public key.
They encrypt YES and NO themselves and compare with the recorded ciphertexts. This is the attack from the proof. Random padding prevents it.
