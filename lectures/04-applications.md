# 4. Choosing cryptographic tools | Which keys, which data and who can read it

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

## A map of encryption and related tools | families | Bản đồ mã hóa và các công cụ liên quan | Established

This lecture is a reference table. Many names in it are new, and you are not expected to know them yet. Return here whenever you want to see where a lecture fits.

### Two questions sort almost everything

Ask who holds each key and what the operation produces. **Symmetric** encryption uses a shared secret. **Public-key** tools use a public and a private key. A signature produces evidence, a key exchange produces a shared secret and encryption produces ciphertext. A **post-quantum** algorithm can run on an ordinary computer. The label describes the threat it was designed to withstand. [Shor’s algorithm](#shor) explains why the distinction matters.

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
| One-time pad | Perfect secrecy with a uniform, independent, single-use key as long as the message | XOR with random bytes | Rare diplomatic use |
| Block cipher | Scrambles a fixed block | AES, 3DES (retired) | Building block for modes |
| Stream cipher | Produces a keystream to XOR | ChaCha20, RC4 (broken) | Phones, VPNs, TLS |
| Authenticated encryption | Hides and detects changes | AES-GCM, ChaCha20-Poly1305 | Nearly all new systems |
| Disk encryption | Encrypts sectors without extra space | AES-XTS | BitLocker, FileVault, LUKS |
| Format-preserving | Output looks like the input format | FF1 | Card numbers in old databases |
| Public-key encryption | Encrypt a short chosen message to a public key | RSA-OAEP | Legacy key transport |
| Key encapsulation (KEM) | Generate a shared secret and a capsule for a recipient | ML-KEM | Establish keys for a channel |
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

## Who can read an encrypted file? | boundaries | Ai đọc được tệp đã mã hóa? | Established

Two colleagues exchange a report through a relay service. Both see a padlock. Can an administrator of the relay read the report? Mark every place where the original bytes appear before you answer.

### Follow the same report

The devices are unlocked. The relay forwards the message unchanged. In the disk-only case the network carries plain text. In the other two cases both connections use **TLS**, a protocol that protects data between the ends of a connection.

```lab
readers
```

With two TLS connections the relay is an endpoint twice. It can see the report between them. With **end-to-end encryption** the sender encrypts the report for the recipient before uploading it. The relay handles an encrypted object even while processing the upload. This assumes the sender has authenticated the recipient's key and that only the two devices control the content keys.

### Choose by what must stay private

| Requirement | Starting point | Check separately |
|---|---|---|
| Protect a powered-off laptop | Full-disk encryption | Recovery key custody |
| Protect each network connection | [TLS](#tls) with peer verification | Which service terminates TLS |
| Keep a storage provider from reading a backup | Client-side [envelope encryption](#envelope) | Who can unwrap the file key |
| Deliver a message to several recipients | [Hybrid encryption](#hybrid) with a protected key copy per recipient | How recipients verify the sender |
| Verify an update anyone may read | [Digital signature](#signatures) | The trusted publisher key |

If three relays each terminate TLS, there are $3+1=4$ protected connections. All three relays can read an ordinary upload. Drawing the endpoints tells you more than counting padlocks.

:::check
How many TLS connections does a path with two terminating relays need to protect every hop?
Count the gaps between sender, two relays and recipient.
There are three gaps, so three connections.
3|three

:::exercise
The relay must route a report without reading it. Does the recipient's address also disappear?
Distinguish routing details from the body.
The relay can still see the destination needed for delivery. Time and approximate size may also be visible. The body has separate protection.
