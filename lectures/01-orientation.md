# 1. Orientation | Read bytes, identify keys and decide which claims to trust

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

## Which key do you trust? | trust | Bạn tin khóa nào? | Established

You download an update, its SHA-256 digest and a signature. They all agree. Before installing it, ask where you got the **verification key**.

### Three pieces of evidence

| Evidence | What you can conclude | What you still need |
|---|---|---|
| A [hash](#hashes) matches | The bytes agree with the expected digest, barring a collision | A trustworthy copy of that digest |
| A [signature](#signatures) verifies | The signed bytes validate under this public key | A reason to associate that key with the publisher |
| A [certificate](#certificate) validates | A trusted issuer bound the key to an identity for a purpose | Check that identity and purpose against what you intended |

A publisher keeps its **private signing key** secret. Every customer can hold the **public verification key**. If $n=500$ customers verify the same release, the publisher can use one signing key and distribute 500 copies of one public key. No customer needs the signing secret.

### Follow the decision

Your previous installation already contains the publisher’s verification key. Your updater checks the signature against that key, the product name and the signed version. A mirror serves an old, correctly signed release. The signature passes, yet accepting the older version could undo a fix. Compare the signed version with a minimum version stored on the device.

### Connect this to HTTPS

For a website, the browser starts with a hostname and a store of trusted issuers. The issuer signs the certificate. During a full certificate-based [TLS handshake](#tls) the server signs fresh handshake data with its own key. A temporary key exchange and a key derivation function supply separate traffic keys. The server certificate can be public throughout.

:::check
How many of the 500 customers need a copy of the publisher’s private signing key to verify a download?
Which half of the pair verifies?
Zero. The customers all use the public half.
0|zero

:::exercise
A mirror supplies a file, a matching hash and an unfamiliar signing key. What evidence would let you proceed?
Identify something you trusted before contacting the mirror.
Verify the release using a key already trusted by your updater or a key authenticated independently by the publisher. Also verify the intended product and version. A second download from the same mirror gives no independent evidence.

## A map of every kind of encryption | families | Bản đồ các loại mã hóa | Established

This lecture is a reference table. Many names in it are new, and you are not expected to know them yet. Return here whenever you want to see where a lecture fits.

### Two questions sort almost everything

First: do both sides use the **same key**? If yes, the scheme is **symmetric**. If there is a public key and a private key, it is **asymmetric**, also called public-key. Second: does it **survive a quantum computer**? Symmetric schemes with long keys do. Today's common public-key schemes do not, because of [Shor's algorithm](#shor).

```mermaid
flowchart TD
  R["Cryptographic tools"] --> S["Same key: symmetric"]
  R --> P["Key pair: asymmetric"]
  R --> N["No key: hashes"]
  S --> S1["Encryption: AES, ChaCha20"]
  S --> S2["Authentication: HMAC, GMAC"]
  P --> P1["Classical: RSA, Diffie-Hellman, elliptic curves"]
  P --> P2["Post-quantum: ML-KEM, ML-DSA, SLH-DSA"]
```

### The table

| Kind | What it does | Examples | Typical use |
|---|---|---|---|
| Classical ciphers | Move or replace letters | Caesar, Vigenère, Enigma | History and teaching only |
| One-time pad | Perfect secrecy with a key as long as the message | XOR with random bytes | Rare diplomatic use |
| Block cipher | Scrambles a fixed block | AES, 3DES (retired) | Building block for modes |
| Stream cipher | Produces a keystream to XOR | ChaCha20, RC4 (broken) | Phones, VPNs, TLS |
| Authenticated encryption | Hides and detects changes | AES-GCM, ChaCha20-Poly1305 | Nearly all new systems |
| Disk encryption | Encrypts sectors without extra space | AES-XTS | BitLocker, FileVault, LUKS |
| Format-preserving | Output looks like the input format | FF1 | Card numbers in old databases |
| Public-key encryption, KEM | Anyone can send to the key owner | RSA-OAEP, ECIES, ML-KEM | Delivering a symmetric key |
| Key agreement | Two parties derive a shared key | X25519, ECDH, DH | TLS, SSH, Signal, WireGuard |
| Digital signature | Checks a message against a public key | RSA-PSS, ECDSA, Ed25519, ML-DSA | Certificates, software updates |
| Homomorphic | Compute on encrypted data | Paillier, BFV, CKKS, TFHE | Private statistics, private lookups |
| Identity or attribute based | A name or a policy is the key | Boneh–Franklin, CP-ABE | Specialised access control |

**Hashing** and **encoding** are often mixed up with encryption. A hash such as SHA-256 has no key and cannot be reversed. An encoding such as Base64 has no key and anyone can reverse it. Neither one encrypts.

### Why real systems mix them

Symmetric encryption handles gigabytes per second, but both sides need the same key first. Public-key methods solve that first step, but they are slow and handle only small inputs. A web connection therefore uses key agreement to create a key, a signature to prove identity, and authenticated encryption for the data. The [hybrid encryption](#hybrid) and [TLS](#tls) lectures put the parts together.

With $n$ people who all want private pairwise channels, symmetric keys alone need $\frac{n(n-1)}{2}$ separate secrets. Key pairs need only $n$.

:::check
How many symmetric keys do 20 people need if every pair shares its own key?
Use the formula with n = 20.
$20\cdot19/2=190$ keys, against 20 key pairs.
190

:::exercise
Someone stores passwords "encrypted with Base64". Explain the problem in one sentence.
Does Base64 use a key?
Base64 is an encoding without a key, so anybody who sees the stored text can turn it back into the password at once.
