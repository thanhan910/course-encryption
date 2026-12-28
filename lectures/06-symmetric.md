# 6. Symmetric cryptography | One shared key: block ciphers, streams, hashes and authentication

## Block ciphers and Feistel networks | blockciphers | Mã khối và mạng Feistel | Established

A **block cipher** takes a fixed number of bits, usually 128, and a key, and returns the same number of scrambled bits. Everything you encrypt on a disk or send over the web passes through one, or through its cousin the [stream cipher](#streams).

:::definition Block cipher
A block cipher with key length $k$ and block length $n$ is a function $E:\{0,1\}^k\times\{0,1\}^n\to\{0,1\}^n$ such that for each key $K$, the map $E_K$ is a permutation of the $n$-bit blocks.

The goal is that $E_K$ with a random key cannot be told apart from a randomly chosen permutation. There are $2^{128}!$ permutations of 128-bit blocks, and a 128-bit key selects $2^{128}$ of them, so the resemblance can never be perfect. It only has to fool every feasible test.

### Feistel's trick

How do you build something invertible from parts that are not? Split the block into halves $L$ and $R$, and in each round compute

$$L_{i+1}=R_i,\qquad R_{i+1}=L_i\oplus F(R_i,K_i).$$

:::theorem
A Feistel round can be inverted for any function $F$.

:::proof
Given $L_{i+1}$ and $R_{i+1}$, first recover $R_i=L_{i+1}$. Then $L_i=R_{i+1}\oplus F(L_{i+1},K_i)$, since XORing the same value twice cancels it. We only ever compute $F$ forwards.

```lab
feistel
```

### DES and its retirement

The Data Encryption Standard of 1977 is a Feistel cipher with 16 rounds, 64-bit blocks and a 56-bit key. Its design has held up well. Its key has not: a machine built for the purpose [searched all keys](#complexity) in 1998. **Triple DES** runs it three times with different keys. It is slow, and its 64-bit block is too small: after about $2^{32}$ blocks, some 34 gigabytes, repeated blocks start to leak information. NIST disallowed it for encryption after 2023.

| Cipher | Block | Key | Status |
|---|---|---|---|
| DES | 64 | 56 | Broken by brute force |
| 3DES | 64 | 112 or 168 | Retired |
| AES | 128 | 128, 192, 256 | Standard |
| Camellia, ARIA, SM4 | 128 | 128 and more | National standards, sound |
| Twofish, Serpent | 128 | up to 256 | AES finalists, sound, rarely used |

:::check
How many different keys does DES have, as a power of two? Give the exponent.
Look at the key length.
A 56-bit key has $2^{56}$ values.
56

:::exercise
What goes wrong with a Feistel cipher that has only one round?
Look at the left half of the output.
The left half of the output is $R_0$, which is half of the plaintext, unchanged. Even two rounds can be told apart from a random permutation with two chosen plaintexts. Designers add rounds until no known method reaches the end, plus a margin.

## Inside AES | aes | Bên trong AES | Standard

The Advanced Encryption Standard protects most of the world's data. It was chosen in 2000 after an open competition, and its designers are Joan Daemen and Vincent Rijmen. After 25 years of attacks, the best known method against full AES-128 needs about $2^{126}$ steps, barely better than trying all keys.

### The state and the rounds

Sixteen bytes fill a $4\times4$ square, column by column. AES-128 applies 10 rounds, AES-192 applies 12 and AES-256 applies 14.

```mermaid
flowchart TD
  P["Plaintext block"] --> A0["Add round key 0"]
  A0 --> S["SubBytes: replace each byte"]
  S --> R["ShiftRows: rotate row i by i places"]
  R --> M["MixColumns: mix the four bytes of each column"]
  M --> K["AddRoundKey: XOR with the round key"]
  K -->|"repeat"| S
  K --> C["Ciphertext, after a last round without MixColumns"]
```

| Step | Mathematics | Purpose |
|---|---|---|
| SubBytes | [Inverse in $\mathbb{F}_{2^8}$](#fields), then an affine map | Confusion. The only nonlinear step |
| ShiftRows | A permutation of positions | Moves bytes to other columns |
| MixColumns | Multiplication by a fixed matrix over $\mathbb{F}_{2^8}$ | Diffusion inside a column |
| AddRoundKey | XOR | Brings in the key |

For one column the third step reads

$$\begin{bmatrix}b_0\\b_1\\b_2\\b_3\end{bmatrix}=\begin{bmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{bmatrix}\begin{bmatrix}a_0\\a_1\\a_2\\a_3\end{bmatrix}.$$

These are the classical ideas again: substitution, then [transposition](#transposition), repeated.

### Watch one bit spread

The lab runs real AES-128 on two inputs that differ in one bit.

```lab
aes
```

After one round a single byte has spread to a column. After two rounds it has reached all 16 bytes. This is called the **avalanche effect**.

### Why the S-box matters

Without SubBytes every step would be linear, so the ciphertext would satisfy $c=Am\oplus b$ for a matrix $A$ and a vector $b$ that depend only on the key. An attacker with 129 known pairs could solve for them by elimination. Inversion in the field is as far from linear as a map on bytes can be.

### 128 or 256?

AES-128 is safe against all known classical attacks. AES-256 is about 40% slower and leaves a margin against [Grover's quantum search](#grover) and against attacks on many keys at once. Choosing 256 is the simple answer when you must decide today.

:::check
How many rounds does AES-256 use?
It is the largest of the three counts.
14 rounds.
14

:::exercise
Why does the last round leave out MixColumns?
Suppose the attacker wants to undo it.
MixColumns has no key in it. In the last round it could be moved behind the key addition by transforming the round key, so an attacker could simply undo it. It would add cost and no security. Leaving it out also makes decryption look more like encryption.

## Modes of operation | modes | Chế độ hoạt động | Standard

A block cipher handles 16 bytes. A mode says how to handle a photo. Choosing the wrong one can leave the picture visible, even though every block is encrypted with perfect AES.

### ECB: the wrong way

Electronic codebook mode encrypts each block separately: $c_i=E_K(m_i)$. Equal blocks give equal ciphertext.

```lab
ecb
```

This fails the [indistinguishability game](#models) immediately. If you find ECB in a system, treat it as a bug.

### CBC and CTR

| Mode | Encryption | Notes |
|---|---|---|
| CBC | $c_i=E_K(m_i\oplus c_{i-1})$, with random $c_0$ | Needs padding. Encryption is sequential |
| CTR | $c_i=m_i\oplus E_K(\text{nonce}\,\|\,i)$ | Turns the block cipher into a stream cipher. Parallel |
| XTS | Masks each block by its disk position | For disks. No protection against changes |
| GCM | CTR plus an authentication tag | The usual choice, see [authenticated encryption](#aead) |

CTR never uses the decryption direction of the cipher, and each block can be computed on its own, which suits modern processors.

### Padding and the oracle

CBC needs the message length to be a multiple of 16, so short messages are padded. PKCS#7 padding appends $n$ bytes of value $n$. If a server tells you whether the padding was correct, you can change the previous ciphertext block byte by byte and learn the plaintext, with at most 256 questions per byte. This **padding oracle** broke many real systems between 2002 and 2014, including a version of TLS.

:::warning
None of ECB, CBC, CTR and XTS detects changes. An attacker can flip chosen bits in CTR just as with the [one-time pad](#onetimepad). Use an authenticated mode unless a standard forces you to do otherwise.

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

key = bytes(16)
two_blocks = b"YELLOW SUBMARINE" * 2
enc = Cipher(algorithms.AES(key), modes.ECB()).encryptor()
c = enc.update(two_blocks) + enc.finalize()
print(c[:16] == c[16:])  # True
enc = Cipher(algorithms.AES(key), modes.CTR(bytes(16))).encryptor()
c = enc.update(two_blocks) + enc.finalize()
print(c[:16] == c[16:])  # False
```

:::check
PKCS#7 pads a 45-byte message for 16-byte blocks. How many bytes does it add?
The next multiple of 16 after 45 is 48.
Three bytes, each with value 3.
3

:::exercise
A 32-byte message already fills two blocks. Why must PKCS#7 still add 16 bytes?
How would the receiver know whether the last byte is padding?
If nothing were added, a message that happens to end in the byte 01 would lose it on decryption. Always adding between 1 and 16 bytes keeps the rule reversible.

## Stream ciphers and nonces | streams | Mã dòng và nonce | Standard

A stream cipher stretches a short key into a long keystream and XORs it with the message. It is a practical imitation of the [one-time pad](#onetimepad).

$$c=m\oplus G(K,\text{nonce})$$

:::definition Nonce
A **nonce** is a number used once. The same key may protect many messages if each has a different nonce, because each nonce produces a different keystream. A nonce does not have to be secret.

### ChaCha20

ChaCha20, designed by Daniel Bernstein, fills a $4\times4$ square with 32-bit words: four constants, a 256-bit key, a counter and a nonce. It then applies 20 rounds built from three operations that every processor has.

```python
def rotl(x, n):
    return ((x << n) | (x >> (32 - n))) & 0xffffffff

def quarter_round(a, b, c, d):
    a = (a + b) & 0xffffffff; d = rotl(d ^ a, 16)
    c = (c + d) & 0xffffffff; b = rotl(b ^ c, 12)
    a = (a + b) & 0xffffffff; d = rotl(d ^ a, 8)
    c = (c + d) & 0xffffffff; b = rotl(b ^ c, 7)
    return a, b, c, d

out = quarter_round(0x11111111, 0x01020304, 0x9b8d6f43, 0x01234567)
print([f"{x:08x}" for x in out])  # ['ea2a92f4', 'cb1cf8ce', '4581472e', '5881c4bb']
```

Those numbers are the test vector from RFC 8439. Addition is nonlinear in terms of bits, rotation spreads, and XOR mixes. There are no tables, so there are no [cache timing leaks](#sidechannels). On devices without AES hardware, ChaCha20 is faster than AES.

### The cardinal sin

Two messages with the same key and nonce share a keystream, so $c_1\oplus c_2=m_1\oplus m_2$. WEP, the first Wi-Fi encryption, had a nonce of 24 bits. On a busy network it repeated within hours, and together with weaknesses in RC4 this made it possible to recover the key within minutes.

| Way to pick a nonce | Safe when |
|---|---|
| Counter | The counter can never go back, for example after restoring a backup |
| Random 96 bits | Fewer than about $2^{32}$ messages per key |
| Random 192 bits (XChaCha20) | Practically always |

### Old names to recognise

RC4 is broken and has been banned from TLS since 2015. A5/1, once used in mobile phones, can be broken in real time. Salsa20 is the sound predecessor of ChaCha20.

:::check
A 24-bit nonce allows how many different values?
Compute $2^{24}$.
$2^{24}=16777216$. A busy access point sends that many packets in hours.
16777216

:::exercise
A programmer uses the current time in seconds as a nonce. When does that fail?
Think of two messages in the same second, and of clocks.
Two messages in one second share a nonce. So do messages from two servers with the same key, and messages sent after the clock is set back. A counter stored with the key, or a long random nonce, avoids this.

## Hash functions | hashes | Hàm băm | Standard

A hash function turns any input into a short fingerprint. It has no key and it is not encryption. It is the most widely used tool in this course: signatures, certificates, passwords, Git and blockchains all depend on it.

:::definition Cryptographic hash function
A function $H$ from strings of any length to $n$ bits such that these tasks are infeasible. **Preimage:** given $y$, find $x$ with $H(x)=y$. **Second preimage:** given $x$, find $x'\ne x$ with $H(x')=H(x)$. **Collision:** find any $x\ne x'$ with $H(x)=H(x')$.

Collisions must exist, since there are more inputs than outputs. The claim is only that nobody can find one.

```lab
sha
```

### How SHA-256 works

SHA-256 pads the message and cuts it into 64-byte blocks. A **compression function** mixes each block into a 256-bit state, using 64 rounds of additions, rotations and bitwise choices modulo $2^{32}$. The final state is the hash.

```mermaid
flowchart LR
  IV["Fixed start value"] --> F1["Compress"] --> F2["Compress"] --> F3["Compress"] --> H["Hash"]
  B1["Block 1"] --> F1
  B2["Block 2"] --> F2
  B3["Last block, padding and length"] --> F3
```

Because the hash **is** the final state, anyone can continue the chain from $H(m)$ without knowing $m$. This **length extension** makes $H(K\|m)$ a bad authentication code. The [MAC lecture](#macs) uses a safe construction. SHA-3 works differently, as a **sponge**, and does not have this property.

### Which one to use

| Hash | Output bits | Status |
|---|---|---|
| MD5 | 128 | Broken. Collisions in seconds |
| SHA-1 | 160 | Broken. First public collision in 2017 |
| SHA-256, SHA-384, SHA-512 | 256 to 512 | Fine |
| SHA3-256, SHAKE | 256, any | Fine, a different design |
| BLAKE2, BLAKE3 | 256 and more | Fine, fast in software |

In 2008 researchers used an MD5 collision to create a fake certificate authority that browsers accepted. The Flame malware of 2012 used another to forge a Microsoft code-signing certificate.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest()[:16])  # ba7816bf8f01cfea
print(hashlib.sha256(b"abd").hexdigest()[:16])  # a52d159f262b2c6d
```

:::check
How many hex characters does a SHA-256 hash have?
Each hex character is 4 bits.
$256/4=64$.
64

:::exercise
A website publishes a program and its SHA-256 hash on the same page. What does checking the hash protect against, and what not?
Who can change the page?
It detects damage during the download and a tampered mirror. It does not help if an attacker controls the page itself, since they would replace both. For that you need a [signature](#signatures) whose key you trust from elsewhere.

## The birthday bound | birthday | Cận sinh nhật | Proved here

In a room of 23 people, two probably share a birthday. The same mathematics halves the strength of every hash function.

```lab
birthday
```

### The calculation

Put $q$ random items into $N$ boxes. The probability that all boxes differ is

$$\prod_{i=0}^{q-1}\left(1-\frac{i}{N}\right)\le\prod_{i=0}^{q-1}e^{-i/N}=e^{-q(q-1)/(2N)}.$$

The inequality uses $1-x\le e^{-x}$. So a collision has probability at least $1-e^{-q(q-1)/(2N)}$, which passes one half when $q\approx1.18\sqrt N$.

:::theorem Birthday bound
A hash with $n$ output bits yields a collision after about $2^{n/2}$ random tries.

The reason is that $q$ items form about $q^2/2$ **pairs**, and each pair is a chance.

### What it decides

| Quantity | Bits | Trouble after about |
|---|---|---|
| MD5 output | 128 | $2^{64}$, and much sooner because of its flaws |
| SHA-256 output | 256 | $2^{128}$ |
| Random 96-bit nonces | 96 | $2^{48}$. Keep below $2^{32}$ for a tiny risk |
| 64-bit cipher block (3DES) | 64 | $2^{32}$ blocks |
| Random identifiers (UUID version 4) | 122 | $2^{61}$ |

This explains why hash outputs are twice as long as symmetric keys of the same strength: SHA-256 goes with AES-128. It also explains why [256-bit elliptic curves](#dlog) offer at most 128 bits.

```python
import hashlib

def short_hash(i, bits):
    return int.from_bytes(hashlib.sha256(str(i).encode()).digest(), "big") >> (256 - bits)

seen, i = {}, 0
while (h := short_hash(i, 32)) not in seen:
    seen[h] = i
    i += 1
print(short_hash(seen[h], 32) == short_hash(i, 32), i < 400000)  # True True
```

The hash was cut to 32 bits, so there are 4 billion values, and yet a collision appears after some hundred thousand tries.

:::check
How many bits of collision resistance does a 384-bit hash offer?
Halve the output length.
$384/2=192$.
192

:::exercise
Why does the birthday bound not help an attacker who wants a second document with the same hash as one that you already signed?
In that case one side of the pair is fixed.
The attacker must hit one specific value, so each try succeeds with probability $2^{-n}$ and about $2^n$ tries are needed. The birthday effect applies only when the attacker may choose **both** documents. That is a real danger if they prepare the document that you sign.

## Message authentication codes | macs | Mã xác thực thông điệp | Standard

A hash detects accidents. A **MAC** detects attackers, because computing it requires a secret key.

:::definition MAC
A function $t=\mathrm{MAC}_K(m)$ such that an attacker who has seen tags for messages of their choice still cannot produce a valid tag for any new message.

```lab
mac
```

### HMAC

The obvious idea $H(K\|m)$ fails for SHA-256 because of [length extension](#hashes). HMAC hashes twice:

$$\mathrm{HMAC}_K(m)=H\big((K\oplus\text{opad})\,\|\,H((K\oplus\text{ipad})\,\|\,m)\big).$$

The outer hash hides the inner state. HMAC stays secure even with hash functions whose collision resistance is broken, though there is no reason to choose those today.

### Compare in constant time

An ordinary comparison stops at the first wrong byte. By measuring the time, an attacker can guess a tag byte by byte. Use the function your library provides.

```python
import hashlib, hmac

key = b"shared secret"
tag = hmac.new(key, b"amount=100", hashlib.sha256).digest()
bad = hmac.new(key, b"amount=900", hashlib.sha256).digest()
print(hmac.compare_digest(tag, tag), hmac.compare_digest(tag, bad))  # True False
```

### MAC or signature?

| | MAC | Digital signature |
|---|---|---|
| Key | Shared by both sides | Private key signs, public key verifies |
| Who can create one | Either side | Only the signer |
| Proves origin to a third party | No | Yes |
| Speed | Gigabytes per second | Thousands per second |

A MAC does not stop an attacker from sending an old, valid message again. Protocols add a counter or a timestamp against such **replay**.

:::check
An attacker guesses a random 32-bit tag. On average, one guess in how many succeeds?
Count the possible tags.
$2^{32}=4294967296$. Serious tags have 96 to 256 bits.
4294967296

:::exercise
Bob shows a judge a message with a valid MAC and says that Alice wrote it. What does the judge answer?
Who knows the key?
Bob knows the key too, so he could have computed the tag himself. The MAC convinces only Bob. For the judge, Alice would have had to use a [digital signature](#signatures).

## Authenticated encryption | aead | Mã hóa có xác thực | Standard

Encryption hides, a MAC detects changes, and combining them by hand has gone wrong again and again. Modern systems use one tool that does both.

:::definition AEAD
**Authenticated encryption with associated data** takes a key, a nonce, a plaintext and optional **associated data** that stays readable but is protected. It returns a ciphertext and a tag. Decryption returns the plaintext or an error, and nothing else.

Associated data is useful for headers. A router must read a packet's address, but nobody should be able to change it unnoticed.

### The order matters

| Order | Used by | Verdict |
|---|---|---|
| Encrypt, then MAC the ciphertext | IPsec | Sound. Forgeries are rejected before decryption |
| MAC the plaintext, then encrypt | TLS up to 1.2 | Led to padding oracles such as Lucky 13 |
| Encrypt, and MAC the plaintext | Original SSH | The tag can leak information about the plaintext |

### The ones to use

| Scheme | Built from | Use it when |
|---|---|---|
| AES-256-GCM | CTR mode plus a polynomial MAC over $\mathbb{F}_{2^{128}}$ | The processor has AES instructions |
| ChaCha20-Poly1305 | ChaCha20 plus a polynomial MAC modulo $2^{130}-5$ | It does not, or as an alternative |
| AES-GCM-SIV | Nonce derived in part from the message | Nonces might repeat |
| Ascon-AEAD128 | A small sponge | Tiny devices. NIST standard since 2025 |

```python
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
import os

key, nonce = AESGCM.generate_key(256), os.urandom(12)
box = AESGCM(key).encrypt(nonce, b"meet at noon", b"to: Bob")
print(AESGCM(key).decrypt(nonce, box, b"to: Bob"))  # b'meet at noon'
try:
    AESGCM(key).decrypt(nonce, box, b"to: Eve")
except InvalidTag:
    print("rejected")
# rejected
```

:::warning GCM and repeated nonces
The GCM tag is $t=f(H)\oplus s$, where $f$ is a polynomial given by the ciphertext, $H$ is a secret derived from the key and $s$ depends on the nonce. Two messages with the same nonce let the attacker cancel $s$ and solve a polynomial equation for $H$. After that they can forge any message under this key.

:::check
A GCM message has 1,000 bytes of plaintext and the usual 16-byte tag. How many bytes are the ciphertext and tag together?
CTR mode needs no padding.
$1000+16=1016$ bytes. The 12-byte nonce is sent in addition.
1016

:::exercise
A program decrypts a large file, writes it to disk as it goes, and checks the tag at the end. What is wrong?
What has already happened if the tag turns out wrong?
Unverified and possibly manipulated data has been written and perhaps used. Either hold the output back until the tag is checked, or split the file into chunks with their own tags, numbered so that they cannot be reordered or cut off.

## Can a valid message arrive twice? | replay | Một thông điệp hợp lệ có thể đến hai lần không? | Established

A warehouse receives a signed order to ship five monitors. The reply gets lost. The sender retries. Both copies pass every cryptographic check. How many monitors should leave?

### Three checks at three layers

| Layer | Question | Evidence |
|---|---|---|
| Protected message | Did the protected bytes change? | A valid [AEAD](#aead) tag under the agreed key |
| Session | Have I accepted this record already? | An authenticated sequence number and receiver state |
| Application | Have I already handled this order? | A durable order ID and the stored result |

A **nonce** is an input to encryption. For AES-GCM, each new encryption under one key needs a unique nonce. Replaying an existing record involves no new encryption. Checking its tag again can still succeed. [RFC 5116](https://www.rfc-editor.org/rfc/rfc5116.html) describes the protection the AEAD interface provides.

### Work through the receiver log

Assume a reliable, ordered channel that expects sequence 8. Each row below has a valid tag. The sequence and order ID are authenticated.

| Sequence | Order | Decision | Next expected |
|---|---|---|---|
| 8 | A17 | Accept and record shipment | 9 |
| 8 | A17 | Reject old record | 9 |
| 9 | A17 | Accept record, return saved receipt | 10 |
| 10 | A18 | Accept and record new shipment | 11 |

The third row is a fresh record carrying the same business request. Store the operation and its result together so a crash cannot leave a completed shipment with no record. Scope the ID to the authenticated customer and reject reuse with different contents.

### Carry the distinction into TLS

[TLS](#tls) normally handles record ordering. A client can still retry over a new connection. TLS 1.3 early data also has special replay risks. Keep state-changing operations out of early data unless the application explicitly handles them safely.

:::check
Each distinct order ships five monitors. How many leave after all four rows?
Count the unique orders that caused a shipment.
Two orders give $2\cdot5=10$ monitors.
10

:::exercise
A service stores order IDs only in memory. It restarts just after processing A17. What can go wrong?
Which of the three checks survives the restart?
The retry can be genuine and arrive in a fresh session. Without a durable receipt the service can ship A17 twice. Save the order and its result atomically and return that result on a matching retry.

## Passwords and key derivation | passwords | Mật khẩu và dẫn xuất khóa | Standard

People choose short, guessable secrets. Ciphers need long random keys. A **key derivation function** connects the two, and the right one depends on what you start with.

### Two different jobs

| You have | Use | Why |
|---|---|---|
| A strong secret, such as the output of [Diffie–Hellman](#keyexchange) | HKDF | Fast. Cleans up the secret and splits it into several keys |
| A password | Argon2id, scrypt, bcrypt, PBKDF2 | Deliberately slow |

### Storing passwords

Never store the password. Never store a plain hash either: an attacker with a graphics card tests tens of billions of SHA-256 values per second.

1. Give every user a random **salt**, stored next to the hash. Equal passwords then have different hashes, and an attacker must attack each user separately. Tables prepared in advance become useless.
2. Use a **slow, memory-hungry** function. Memory is expensive in graphics cards, so this narrows the attacker's advantage.

```lab
password
```

```python
import hashlib, os
salt = os.urandom(16)
stored = hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1)
print(hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # True
print(hashlib.scrypt(b"Correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # False
```

### How much does slowness buy?

If one guess costs $2^s$ hash operations, a password with $H$ bits of entropy costs $2^{H+s-1}$ operations on average. A slow function with $s=20$ is like adding 20 bits, or about three random characters. It cannot rescue the password `123456`.

### HKDF

HKDF first **extracts** a uniform key from the input with HMAC, then **expands** it into as many keys as needed, each bound to a label. TLS 1.3 uses it to derive separate keys for each direction and each phase, so that a leak of one does not expose the others.

:::check
A slow hash costs as much as $2^{16}$ fast hashes. How many bits does it add to the attacker's work?
Compare $2^{H}$ with $2^{H+s}$.
16 bits.
16

:::exercise
A company adds the same secret string to every password before hashing, instead of using a salt per user. What is still wrong?
Look at two users with the same password.
They have the same hash, so the attacker sees who shares passwords and can attack all users at once if the string leaks. Such a string, called a pepper, is a useful addition when kept outside the database, but it does not replace the salt.
