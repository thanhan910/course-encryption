# 5. Bits, computers and attackers | What machines store, how much work an attack takes, and what "secure" means

## Bits, bytes, hex and Base64 | bits | Bit, byte, hệ 16 và Base64 | Established

Modern ciphers do not see letters. They see bits. Certificates, keys and hashes will reach you as long strings of hexadecimal or Base64, so it pays to read them comfortably.

### From text to bits

A **bit** is 0 or 1. A **byte** is 8 bits, a number from 0 to 255. Text becomes bytes through an agreed table, today nearly always **UTF-8**. The letter A is 65, or $01000001_2$.

```lab
bits
```

### Two ways to print bytes

| Notation | Bits per character | Looks like | Where you see it |
|---|---|---|---|
| Hexadecimal | 4 | `48 c3 a9 21` | Fingerprints, serial numbers |
| Base64 | 6 | `SMOpIQ==` | PEM files, email attachments |

**Hexadecimal** uses the digits 0–9 and a–f, two per byte. **Base64** groups 3 bytes into 24 bits and writes them as 4 characters from A–Z, a–z, 0–9, + and /. One or two `=` signs fill the last group. Base64 therefore grows data by a third.

```python
import base64
data = "Hé!".encode("utf-8")
print(data.hex())  # 48c3a921
print(base64.b64encode(data).decode())  # SMOpIQ==
print(int("ff", 16), bin(202))  # 255 0b11001010
```

A certificate file that starts with `MII` always does so for a reason: it begins with the bytes `30 82`, which open a long ASN.1 structure. The [DER lecture](#der) reads it byte by byte.

### XOR, the workhorse

| $a$ | $b$ | $a\oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

XOR is addition modulo 2 in each position. Applying the same value twice restores the original. If one input is a uniformly random bit, the output is uniformly random too, whatever the other input is. That is why ciphers mix in keys with XOR.

:::check
Which decimal number is the byte 2f?
Two hex digits: the first counts sixteens.
$2\cdot16+15=47$.
47

:::exercise
A 32-byte key is written in hex and in Base64. How long is each string?
Hex uses 2 characters per byte. Base64 uses 4 characters for each started group of 3 bytes.
Hex gives 64 characters. For Base64, 32 bytes form 11 groups, so 44 characters, the last being one `=` sign.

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
