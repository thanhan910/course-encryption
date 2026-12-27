# 1. Orientation | What cryptography does, and a map of every kind

## What cryptography is for | start | Mật mã học dùng để làm gì | Established

You send a message across a network that belongs to other people. They can read it, change it, replay it, or pretend to be you. Cryptography is the set of mathematical tools that keeps the message useful anyway. This lecture names the goals. Each later lecture builds one tool that serves them.

### Four goals

| Goal | Question it answers | Main tool | Where in the course |
|---|---|---|---|
| **Confidentiality** | Who can read this? | Encryption | [Block ciphers](#blockciphers), [RSA](#rsa) |
| **Integrity** | Was it changed? | Hashes and authentication codes | [Hashes](#hashes), [MACs](#macs) |
| **Authentication** | Who am I talking to? | Signatures and certificates | [Signatures](#signatures), [Certificates](#certificate) |
| **Non-repudiation** | Can the signer deny it later? | Signatures only | [Signatures](#signatures) |

Encryption provides only the first goal. A common mistake is to encrypt data and assume that it is also protected against changes. In many systems it is not, and [the one-time pad lecture](#onetimepad) shows how easily an attacker can edit a message they cannot read.

:::definition The basic vocabulary
**Plaintext** is the readable message $m$. **Ciphertext** is the scrambled message $c$. A **key** $k$ is a short secret that controls the scrambling. Encryption and decryption are functions with $D_k(E_k(m))=m$. A **cipher** is a pair of such functions.

### The key is the only secret

:::theorem Kerckhoffs's principle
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

If certificates are your urgent problem, open the **Course map** and follow the short route. It skips most of the mathematics and you can come back later.

:::check
A file arrives encrypted, but an attacker flipped some bits on the way and nobody noticed. Which of the four goals failed?
Encryption hides content. Ask which goal is about changes.
Integrity failed. Confidentiality may still be intact, since the attacker never read the file.
integrity

:::exercise
A vendor says its product is secure because its encryption algorithm is a trade secret. What do you answer?
Apply Kerckhoffs's principle, and think about who has examined the algorithm.
The secrecy of the algorithm is a warning sign. It will leak, for example through reverse engineering, and until then no independent expert has tested it. Ask which published algorithm, mode and key length the product uses.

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
| Digital signature | Proves who signed | RSA-PSS, ECDSA, Ed25519, ML-DSA | Certificates, software updates |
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
