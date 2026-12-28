# 2. From letters to bits | Why we encrypt, how early ciphers worked and how text becomes bytes

## What cryptography is for | start | Mật mã học dùng để làm gì | Established

You send a message across a network that belongs to other people. They can read it, change it, replay it, or pretend to be you. Cryptography is the set of mathematical tools that keeps the message useful anyway. This lecture names the goals. Each later lecture builds one tool that serves them.

### Four goals

| Goal | Question it answers | Main tool | Where in the course |
|---|---|---|---|
| **Confidentiality** | Who can read this? | Encryption | [Block ciphers](#blockciphers), [RSA](#rsa) |
| **Integrity** | Was it changed? | Trusted digest, MAC or signature | [Hashes](#hashes), [MACs](#macs) |
| **Authentication** | Who am I talking to? | Signatures and certificates | [Signatures](#signatures), [Certificates](#certificate) |
| **Non-repudiation** | What evidence supports attribution? | Signatures, key custody and audit records | [Signatures](#signatures) |

Encryption alone can leave changes undetected. Compare [the one-time pad](#onetimepad) with [authenticated encryption](#aead), which protects both secrecy and integrity. Even a genuine message may be old. [Replay protection](#replay) handles that separate question.

:::definition The basic vocabulary
**Plaintext** $m$ is the original data. **Ciphertext** $c$ is its encrypted form. A **key** selects how an algorithm operates. With a shared secret key $k$, decrypting an honestly encrypted message restores the input, $D_k(E_k(m))=m$. Read the inner operation first. Public-key systems give the two sides different keys.

### The key is the only secret

:::note Kerckhoffs's principle
A system should stay secure even if everything about it except the key is public.

This is a design rule from 1883, not a mathematical theorem, and the whole field follows it. Algorithms leak: software gets disassembled, devices get stolen, employees leave. A key can be replaced in a second. An algorithm cannot. Public algorithms are also examined by thousands of people, and the weak ones are found and dropped. That is why this course can show you exactly how AES works without weakening anything.

### How the course is organised

```mermaid
flowchart TD
  A["Primes and modular arithmetic"] --> B["Public-key cryptography"]
  C["Classical ciphers"] --> D["Symmetric encryption"]
  D --> E["TLS and secure channels"]
  B --> E
  B --> F["Certificates"]
  F --> E
  F --> G["Troubleshooting"]
  B --> H["Shor's algorithm"]
  H --> I["Post-quantum cryptography"]
  I --> J["What to do now"]
  F --> J
```

Use **Course map** to choose a route. For a first pass, read [bytes](#bits) and [keys and trust](#trust). Keep the [family table](#families) as a reference. If a site is failing right now, start with [six diagnostic questions](#method).

:::check
A file arrives encrypted, but an attacker flipped some bits on the way and nobody noticed. Which of the four goals failed?
Encryption hides content. Ask which goal is about changes.
Integrity failed. Confidentiality may still be intact, since the attacker never read the file.
integrity

:::exercise
A vendor says its product is secure because its encryption algorithm is a trade secret. What do you answer?
Apply Kerckhoffs's principle, and think about who has examined the algorithm.
The secrecy of the algorithm is a warning sign. It will leak, for example through reverse engineering, and until then no independent expert has tested it. Ask which published algorithm, mode and key length the product uses.

## The Caesar cipher | caesar | Mật mã Caesar | Established

Julius Caesar is reported to have shifted each letter of his private letters by three. It is the simplest cipher, and it already shows the difference between an algorithm and a key.

### The rule

Number the letters A = 0 to Z = 25. With key $k$, encryption and decryption are

$$E_k(x)=x+k\bmod26,\qquad D_k(y)=y-k\bmod26.$$

This is [clock arithmetic](#modular) on a clock with 26 hours.

```lab
caesar
```

### Breaking it by trying everything

There are 25 useful keys. An attacker tries all of them and reads the one line that makes sense. This is a **brute-force attack**, and a cipher can only resist it by having too many keys to try.

```python
def caesar(text, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) if c.isalpha() else c
                   for c in text.upper())

print(caesar("ATTACK AT DAWN", 3))  # DWWDFN DW GDZQ
for k in (1, 2, 3):
    print(caesar("DWWDFN DW GDZQ", -k))
# CVVCEM CV FCYP
# BUUBDL BU EBXO
# ATTACK AT DAWN
```

### The affine cipher

One can also multiply: $E(x)=ax+b\bmod26$. To decrypt, you need $a^{-1}$ modulo 26, so $a$ must be [coprime](#inverses) to 26. That leaves 12 choices for $a$ and 26 for $b$, or 312 keys. This is still a trivial search.

:::check
A message was encrypted with shift 19. Which positive shift decrypts it?
The two shifts add to 26.
$26-19=7$.
7

:::exercise
Encrypting twice, first with shift 5 and then with shift 9, does not double the security. Why?
Combine the two formulas.
$x+5+9=x+14$, which is a single Caesar shift by 14. The shifts form a group, so combining two of them never leaves the set of 26 keys.

## Substitution and letter frequencies | frequency | Thay thế và tần suất chữ cái | Established

Replace each letter by another according to a scrambled alphabet. The number of keys is now enormous, and yet the cipher has been easy to break for over a thousand years. A large key space is necessary, but it is not enough.

### Counting the keys

A scrambled alphabet is an ordering of 26 letters, so there are

$$26!=403291461126605635584000000\approx2^{88}$$

keys. Trying them all is out of reach for almost anyone.

### The leak

Every E becomes the same symbol. In English, E makes up about 12.7% of the letters, T about 9.1% and Z less than 0.1%. The substitution changes the names of the letters but not their counts. The scholar al-Kindi described this attack in Baghdad in the 9th century.

```lab
frequency
```

The lab uses a shift, so one matching letter would be enough. For a general substitution you continue with pairs. TH, HE and IN are common in English, Q is followed by U, and a single-letter word is A or I. A few hundred letters of ciphertext usually suffice.

```python
from collections import Counter

text = "WKLV LV D VKRUW PHVVDJH WKDW KLGHV YHUB OLWWOH"
print(Counter(text.replace(" ", "")).most_common(3))  # [('W', 6), ('V', 6), ('H', 5)]
```

### The lesson for modern ciphers

A cipher must hide **patterns**, not just individual symbols. Claude Shannon named two requirements in 1949. **Confusion** means that the relation between key and ciphertext is complicated. **Diffusion** means that changing one input symbol affects many output symbols. Substitution has confusion and no diffusion. [AES](#aes) alternates both.

:::check
About how many times do you expect the letter E in 1,000 letters of English text?
Use the percentage above.
12.7% of 1,000 is 127.
127

:::exercise
Spies sometimes used several symbols for E and only one for Z, so that all symbols were equally common. Does that defeat the attack?
Single counts become flat. What about pairs?
It makes the attack harder, but pairs and repeated words still show patterns. The symbols for E are followed by the same letters with the same frequencies, for example. With enough text this cipher, called homophonic, also breaks.

## The Vigenère cipher | vigenere | Mật mã Vigenère | Established

If one shift is weak, use several in turn. For three centuries this was called the unbreakable cipher.

### The rule

Choose a keyword such as LEMON, which stands for the shifts 11, 4, 12, 14, 13. Apply them in turn and start again after five letters. With key letters $k_0,\dots,k_{m-1}$,

$$c_i=x_i+k_{i\bmod m}\bmod 26.$$

```lab
vigenere
```

The same plaintext letter now becomes different ciphertext letters, so simple counting shows a flat picture.

### How it falls

The weakness is that the key repeats.

1. **Find the key length $m$.** If the same word is encrypted at two places whose distance is a multiple of $m$, the ciphertext repeats too. The distances between repeats are therefore often multiples of $m$, and their [gcd](#euclid) suggests it. Friedrich Kasiski published this in 1863.
2. **Split the text.** Letters 0, $m$, $2m$, … were all shifted by the same amount. So were letters 1, $m+1$, …
3. **Solve $m$ Caesar ciphers** with [letter frequencies](#frequency).

```python
def encrypt(text, key):
    return "".join(chr((ord(c) + ord(key[i % len(key)]) - 130) % 26 + 65)
                   for i, c in enumerate(text))

c = encrypt("THECATANDTHEDOGANDTHEBIRD", "KEY")
print(c)  # DLCMERKRBDLCNSEKRBDLCLMPN
print([i for i in range(len(c)) if c.startswith("DLC", i)])  # [0, 9, 18]
```

The word THE appears at distances 9 and 18, both multiples of the key length 3.

### What would fix it?

Repeats appear because the key is shorter than the message. Making it as long as the message, random, and never reusing it leads to the [one-time pad](#onetimepad), which cannot be broken at all.

:::check
A repeated group of letters appears at distances 24, 36 and 60. What is the largest key length that explains all of them?
Use the gcd.
$\gcd(24,36,60)=12$. The true length is probably 12 or one of its divisors.
12

:::exercise
Encrypt the message AAAAAAAA with the keyword LEMON. What does an attacker see, and what modern attack does it resemble?
A is the number 0.
The ciphertext is LEMONLEM, so the key appears in the open. Feeding chosen input to a cipher to learn about its key is called a chosen-plaintext attack. Modern ciphers must resist it.

## Transposition | transposition | Mật mã hoán vị | Established

The other classical idea leaves the letters alone and changes their order. Spartan messengers are said to have wound a strip of leather around a rod, the **scytale**, and written across the turns. Off the rod, the letters were scrambled.

### Rows and columns

Write the message into rows of $n$ letters and read down the columns. The key is $n$, or an order in which to read the columns.

```lab
columns
```

Position $i$ in row $r$ and column $s$ has $i=rn+s$. It moves to $sR+r$, where $R$ is the number of rows. That is a permutation of positions, and decryption applies the inverse permutation.

```python
def scramble(text, n):
    return "".join(text[j::n] for j in range(n))

message = "WEAREDISCOVEREDFLEEATONCE"[:24]
c = scramble(message, 6)
print(c)  # WIREESEAACDTROFOEVLNDEEC
print(scramble(c, 4) == message)  # True
```

### Breaking it

The letter counts are those of ordinary English, so the attacker knows at once that letters were moved and not replaced. Then they try row lengths and look for common pairs such as TH next to each other.

### Combining both ideas

Substitution hides which letter it is. Transposition spreads it around. Each one alone is weak, but alternating them many times is strong. German field ciphers of the First World War combined them once. AES does so in ten rounds, using a computer's patience: its SubBytes step substitutes and its ShiftRows and MixColumns steps spread.

:::check
A 30-letter message is written into rows of 6. How many rows are there?
Divide.
$30/6=5$ rows. Writing the ciphertext in rows of 5 and reading down the columns decrypts it.
5

:::exercise
A ciphertext contains 13% E and 9% T. Which family of ciphers do you suspect, and why?
Compare with ordinary English.
The counts match plain English, so the letters were probably only moved. That points to a transposition. A substitution would show the same percentages attached to other letters.

## Enigma and machine ciphers | enigma | Enigma và máy mã hóa | Established

By the 1920s, motors and wires could apply a new substitution to each letter. The German Enigma did this with rotating wheels. Breaking it helped to start the computer age.

### How it works

Pressing a key sends current through three rotors, a reflector and back through the rotors to a lamp. Each rotor is a fixed substitution. Before every letter the right rotor turns one step, and at certain positions it takes its neighbour along. So each letter passes through a different overall substitution, repeating only after $26\cdot25\cdot26=16900$ letters.

```mermaid
flowchart LR
  K["Key pressed"] --> P["Plugboard"] --> R3["Right rotor"] --> R2["Middle rotor"] --> R1["Left rotor"] --> U["Reflector"]
  U --> Q1["Back through the rotors"] --> P2["Plugboard"] --> L["Lamp lights"]
```

```lab
enigma
```

The simulation uses rotors I, II and III with reflector B and an empty plugboard. Typing AAAAA from position AAA lights BDZGO, as on the real machine.

### The size of the key

With three rotors chosen from five, their starting positions and a plugboard with ten cables, there were about $1.6\cdot10^{20}\approx2^{67}$ settings. Trying them all was impossible then and is expensive even now.

### Why it fell anyway

- **A structural flaw.** Because of the reflector, no letter ever encrypts to itself. Codebreakers slid a guessed phrase along the ciphertext and discarded each position where a letter matched.
- **Predictable text.** Weather reports began with the same words each day. A guessed plaintext is called a **crib**.
- **Operator habits.** Some chose keys such as AAA or repeated the message key.
- **Mathematics and machines.** Marian Rejewski and his Polish colleagues recovered the rotor wiring in 1932 with permutation theory. Alan Turing and Gordon Welchman's Bombe later tested settings by machine.

The attack never searched the full key space. It went around it. Modern failures look the same: the cipher holds, and the implementation, the randomness or the people do not.

:::check
How many starting positions do three rotors with 26 letters each have?
Each rotor is independent.
$26^3=17576$.
17576

:::exercise
A crib WETTER is placed under the ciphertext part QWETZR. Can this position be right?
Compare letter by letter: W–Q, E–W, T–E, T–T.
No. The fourth letter would encrypt T to T, which an Enigma cannot do. The position is excluded without any computation.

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

The Base64 body of many certificates starts with `MII`. The initial bytes `30 82` indicate a sequence with two length bytes. The [DER lecture](#der) shows how to read it.

### XOR, the workhorse

| $a$ | $b$ | $a\oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

XOR gives 1 when the bits differ. Work column by column, with no carry. For example, $1010\oplus0110=1100$. Applying 0110 again gives 1010. Each column adds and keeps the remainder after division by two.

:::check
Which decimal number is the byte 2f?
Two hex digits: the first counts sixteens.
$2\cdot16+15=47$.
47

:::exercise
A 32-byte key is written in hex and in Base64. How long is each string?
Hex uses 2 characters per byte. Base64 uses 4 characters for each started group of 3 bytes.
Hex gives 64 characters. For Base64, 32 bytes form 11 groups, so 44 characters, the last being one `=` sign.

## The one-time pad | onetimepad | Sổ khóa dùng một lần | Proved here

One cipher is provably unbreakable. Its price is so high that most of modern cryptography is an attempt to avoid paying it.

### The scheme

Choose a random key $k$ as long as the message, use it once and destroy it. On bits,

$$c=m\oplus k,\qquad m=c\oplus k.$$

Here $\oplus$ is XOR: 0 if two bits agree and 1 if they differ. Decryption works because $k\oplus k=0$.

:::definition Perfect secrecy
A cipher has **perfect secrecy** if seeing the ciphertext does not change the probability of any message: $\Pr[M=m\mid C=c]=\Pr[M=m]$.

:::theorem Shannon, 1949
The one-time pad has perfect secrecy.

:::proof
Let messages have $n$ bits. For any $m$ and $c$ exactly one key gives $c$, namely $k=m\oplus c$. So $\Pr[C=c\mid M=m]=2^{-n}$ for every $m$. Averaging over the messages gives $\Pr[C=c]=2^{-n}$ too. By Bayes' rule $\Pr[M=m\mid C=c]=\frac{2^{-n}\Pr[M=m]}{2^{-n}}=\Pr[M=m]$.

The attacker can try every key, and gets every possible message, with no hint which is right. No computer, quantum or otherwise, changes that.

### The price

Shannon also proved that perfect secrecy needs at least as many keys as messages. To send a gigabyte you must first share a gigabyte of key in secret.

### Never reuse the pad

If two messages use the same key, then $c_1\oplus c_2=m_1\oplus m_2$. The key is gone.

```lab
otp
```

Soviet agents reused pads in the 1940s, and the American Venona project read thousands of their messages. The same mistake returns today as **nonce reuse** in [stream ciphers](#streams).

### Secrecy is not integrity

An attacker who knows that the fifth byte of the message is `1` can turn it into `9` without knowing the key.

```python
key = bytes.fromhex("8f1d3a77c2e94b06d15e")
c = bytes(m ^ k for m, k in zip(b"PAY 100 US", key))
forged = bytearray(c)
forged[4] ^= ord("1") ^ ord("9")
print(bytes(x ^ k for x, k in zip(forged, key)))  # b'PAY 900 US'
```

Perfect secrecy did not help at all. Integrity needs its own tool, the [MAC](#macs).

:::check
The ciphertext bits are 1011 and the key bits are 0110. What is the message?
XOR bit by bit.
$1011\oplus0110=1101$.
1101

:::exercise
Someone generates the pad with a program that starts from a 32-bit number. Is this still a one-time pad?
Count the possible keys.
No. There are only $2^{32}$ possible pads. An attacker tries all of them in minutes and recognises the one that yields sensible text. The proof needs a truly random key as long as the message. What you have instead is a stream cipher with a very short key.
