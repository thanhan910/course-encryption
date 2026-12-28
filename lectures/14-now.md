# 14. What to do now | December 2026, post-quantum certificates, migration, and a decision table

## December 2026: what changed | december | Tháng 12/2026: điều gì đã thay đổi | Current

A browser policy changes. Your inventory says “ECDSA, 256 bits”. Should you replace the leaf certificate, the chain or both? Start with what the policy actually covers.

### Read the scope first

In its [December announcement](https://blog.google/security/keeping-https-connections-safe-in-chrome/), Google says Chrome intends to stop trusting ECDSA P-256 **CA keys** from 15 March 2027 in chains leading to roots in the Chrome Root Store. Check the announcement again before acting. Other trust programs publish their own policies, including [Microsoft](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md) and [Apple](https://github.com/apple/apple-root-program/blob/main/policy.md).

| Evidence | Decision under this specific Chrome policy |
|---|---|
| Only the leaf uses P-256 | Outside the CA restriction. Google still recommends migrating the leaf key |
| An intermediate or root in the public path uses P-256 | Arrange a replacement path with the CA or hosting provider and test it before the deadline |
| A managed device uses a locally installed private root | Check organisational policy separately. This announcement targets Chrome Root Store paths |

### Read the key on the right certificate

A key size alone does not identify a curve. The signature algorithm describes how the **issuer** signed. Inspect the subject public key on each certificate in the path actually built by the target browser, including the trust anchor. A server’s list can omit the root or differ from that path. Export a single CA certificate as PEM and inspect it locally.

```bash
openssl x509 -in issuer.pem -noout -subject -issuer -text
```

Find **Subject Public Key Info**. For an EC key, look for the named curve. OpenSSL may print `prime256v1` or `NIST CURVE: P-256`. Record the role, curve, issuer and SHA-256 certificate fingerprint. Compare the new chain after [renewal](#renewal).

### Put the dates on separate lines

The [CA/Browser Forum TLS requirements, section 6.3.2](https://cabforum.org/working-groups/server/baseline-requirements/requirements/) also change a different limit on 15 March 2027. The maximum lifetime of newly issued publicly trusted TLS subscriber certificates drops from 200 to 100 days, then to 47 days on 15 March 2029. These are ceilings. With a 90-day certificate renewed after two thirds of its lifetime, your interval is $90\cdot2/3=60$ days.

:::check
Only the leaf uses P-256. Does this CA-key restriction alone require Chrome to reject the path? Answer yes or no.
Which certificate holds the key?
No. Check the intermediate and root keys separately. All ordinary validation checks still apply.
no

:::exercise
Your provider reissues the leaf with a P-384 key but retains a P-256 intermediate. Is the change sufficient?
Compare the old and new issuer paths.
No. The affected CA key remains. Ask for a different chain and confirm the path in the intended clients. Keep separate records for the browser policy deadline and the renewal schedule.

## Post-quantum certificates | pqcerts | Chứng chỉ hậu lượng tử | Current

A client can negotiate hybrid key exchange while using a classical certificate. Track these capabilities separately. Certificate size is one reason the timelines differ.

### The problem

A typical TLS handshake carries about 5 signatures and 2 public keys. With ECDSA P-256 that is under 1 KB. With ML-DSA-44 it is

$$5\cdot2420+2\cdot1312=14724\ \text{bytes}.$$

### Two ways forward

| | X.509 with ML-DSA | Merkle Tree Certificates (MTC) |
|---|---|---|
| Idea | Same structure, new algorithm (RFC 9881) | The CA signs the root of a tree with very many certificates. The server sends a proof |
| Size in the handshake | Many kilobytes | Under 1 KB for the proof, if the browser already knows the tree head |
| Transparency | Separate logs | Built in: what is not in the tree is not valid |
| Where | Private PKI, devices, code | The public web |

The [Merkle tree](#hashsignatures) saves the bytes. One signature covers millions of certificates. A proof for $2^{22}$ certificates needs 22 hashes of 32 bytes, so 704 bytes.

```mermaid
flowchart TD
  CA["CA signs one tree head"] --> T["Tree with millions of certificates"]
  T -->|"proof: about 22 hashes"| S["Server"]
  CA -->|"tree heads, delivered in the background"| B["Browser"]
  S -->|"certificate and proof"| B
```

:::claim Status in December 2026
[RFC 9881](https://www.rfc-editor.org/rfc/rfc9881.html) specifies ML-DSA in X.509. A published format alone gives no assurance of trust in a browser. Test issuance, client support, trust policy and handshake size separately. Treat Merkle Tree Certificates as a design to evaluate against the specific client’s rollout plan.

### What you can do today

- **Automate renewal.** Test whether the CA, ACME client, key store and relying clients all support the intended profile. A successful renewal alone tells you little about the algorithm in use.
- **Experiment in private.** Set up a test CA with ML-DSA using OpenSSL 3.5 and measure what breaks: old devices, hardware modules, fields with a fixed length.
- **Plan root replacement.** Test delivery of a new trust anchor before retiring an old one. Include devices that rarely connect.

:::check
A Merkle proof for $2^{20}$ certificates with 32-byte hashes has how many bytes?
20 hashes.
$20\cdot32=640$.
640

:::exercise
Why is it acceptable that server certificates become post-quantum later than the key exchange?
Compare the attacks.
Recorded traffic can be decrypted later, so the key exchange must be ready before the quantum computer exists. A certificate is checked at the moment of the connection. Forging it helps only once a machine actually exists. But "later" must still be before that day, and changing roots and devices takes years.

## A migration plan | migration | Kế hoạch chuyển đổi | Current

This plan works for a company and, in a shortened form, for a private server. It starts with what brings the most protection for the least effort.

### The order

```mermaid
flowchart TD
  A["1. Inventory: where is which cryptography?"] --> B["2. Update: TLS 1.3, current libraries"]
  B --> C["3. Hybrid key exchange everywhere"]
  C --> D["4. Automate certificates"]
  D --> E["5. Long-lived signatures: firmware, roots, archives"]
  E --> F["6. Certificates and the rest, as standards arrive"]
```

**1. Inventory.** You cannot replace what you do not know. For each system note: algorithm, key length, where the key lives, who is responsible, how long the data must stay secret. A machine-readable list is called a **CBOM**.

**2. Update.** OpenSSL 3.5 and later include ML-KEM, ML-DSA and SLH-DSA. OpenSSH 10 uses hybrid key exchange by default.

**3. Hybrid key exchange.** Pilot this example only with a compatible nginx and TLS library. Confirm the negotiated group at both ends. A classical fallback keeps older clients connected but offers them no hybrid protection.

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

**4. Automate.** Rehearse [renewal](#renewal) well before the scheduled 47-day public TLS limit in March 2029.

**5. Long-lived signatures.** Plan a way to update verification keys throughout the device lifetime. Stateful schemes such as LMS and XMSS require strict signing-state management across backups and failover.

**6. The rest.** Ask suppliers for dates, in writing.

### Prioritise with numbers

Use Mosca's rule and compute $x+y-z$ for each system, with a cautious estimate for $z$. Start with the largest values.

```python
systems = {"patient VPN": (25, 3), "web shop": (1, 1), "archive": (30, 5), "chat": (5, 2)}
z = 8  # cautious guess for the year of a break, counted from now
late = sorted(((x + y - z, name) for name, (x, y) in systems.items()), reverse=True)
print(late)  # [(27, 'archive'), (20, 'patient VPN'), (-1, 'chat'), (-6, 'web shop')]
```

### Crypto agility

The most important result is not a particular algorithm. It is the ability to change it within weeks. Algorithms belong in configuration and not in program code. Data formats need a field for the algorithm. Exercise the change once a year, like a fire drill.

### For your own devices

- Keep browser, phone and messenger up to date. Most of the protection arrives that way.
- Check the supported TLS and SSH versions on both sides. Test hybrid groups in staging and confirm what each connection negotiates. Manage renewal separately.
- Do not buy "quantum-proof" products that name no standard.

:::warning
For a planned migration, measure client use and test compatibility before retiring a supported option. Follow emergency guidance for compromised keys or withdrawn algorithms.

:::check
With Mosca's rule: $x=10$, $y=4$ and $z=9$. How many years late are you?
Compute $x+y-z$.
$10+4-9=5$.
5

:::exercise
Your manager wants to start with "the certificates on the website", because they are the most visible. What do you propose instead?
Which attack is already possible today?
Inventory both TLS hops and pilot hybrid key establishment for connections carrying long-lived secrets. In parallel, identify affected CA paths under the applicable trust program and test replacement certificates with the actual clients.

## Pilot a post-quantum migration | rollout | Thử nghiệm chuyển đổi hậu lượng tử | Established

A team enables a hybrid key exchange at its reverse proxy and announces “our site is post-quantum”. What evidence would justify a more precise statement?

### Separate the jobs

A future quantum computer capable of running [Shor’s algorithm](#shor) at sufficient scale would affect commonly used public-key methods for both key establishment and signatures. The controls for those two jobs live in different places. A post-quantum key encapsulation mechanism such as [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) establishes secret material. [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) signs data. The record cipher still protects the application bytes.

### Read a pilot report

| Observation | Browser to proxy | Proxy to origin |
|---|---|---|
| Negotiated TLS group | X25519MLKEM768 | X25519 |
| Server handshake signature | ECDSA | ECDSA |
| Certificate chain signatures | Classical | Classical |
| Record cipher | AES-128-GCM | AES-128-GCM |

Only the first connection negotiated hybrid key establishment. Neither connection demonstrated post-quantum authentication. The same request traverses both. Record a separate owner and test result for each [TLS connection](#proxy).

### Decide whether to expand

In staging, check the actual negotiated group, certificate verification and latency on every supported client class. Compare failures with a baseline. Out of 500 eligible successful handshakes, 480 used the hybrid group. That gives $480/500=96\%$ adoption among successes. Separately, 12 attempts failed, so the failure fraction is $12/512$. Investigate those failures before expanding. Agree on stop criteria and a tested rollback that preserves certificate verification.

:::check
How many successful handshakes used a different group?
Subtract the hybrid count from all successes.
500 minus 480 gives 20.
20

:::exercise
The dashboard says 100 percent of successful browser connections negotiated a hybrid group. What is still unknown?
Ask what the denominator leaves out.
It omits failed attempts and the origin connection. It also says nothing about handshake signatures, chain signatures or the protection of stored copies.

## Which cryptography should I use? | choose | Tôi nên dùng mật mã nào? | Current

This is the cheat sheet of the course. Every line points to the lecture with the reasons.

### By task

| Task | Use | Avoid | Why |
|---|---|---|---|
| Encrypt data | AES-256-GCM, ChaCha20-Poly1305 | ECB, CBC without MAC, RC4, 3DES | [AEAD](#aead) |
| Encrypt a disk | AES-256-XTS (BitLocker, FileVault, LUKS) | Home-made | [Special](#specialised) |
| Send files to someone | `age`, OpenPGP, S/MIME | ZIP with a password | [Hybrid](#hybrid) |
| Website | TLS 1.3, certificate by ACME | TLS 1.0 and 1.1 | [TLS](#tls) |
| Key exchange | X25519MLKEM768, or SecP384r1MLKEM1024 | RSA key transport, DH with 1024 bits | [ML-KEM](#mlkem) |
| Server key | ECDSA P-384, RSA-3072 | RSA-1024, new long-lived P-256 keys | [Curves](#curve-crypto) |
| SSH login key | Ed25519 or RSA-3072 today, post-quantum when supported | DSA, RSA-1024 | [Signatures](#signatures) |
| Long-lived signature | SLH-DSA, LMS, ML-DSA-87 | Anything with SHA-1 | [Hash signatures](#hashsignatures) |
| Fingerprint of a file | SHA-256, SHA-384, BLAKE3 | MD5, SHA-1 | [Hashes](#hashes) |
| Authenticate a message | HMAC-SHA-256 | $H(K\|m)$ | [MAC](#macs) |
| Store passwords | Argon2id, scrypt, bcrypt | Any fast hash | [Passwords](#passwords) |
| Random numbers | The operating system's generator | `random()`, the clock | [Randomness](#randomness) |

### Rules that outlast algorithms

1. **Do not invent anything.** Use a well-known library at its highest level, such as libsodium or Tink.
2. **Encryption without authentication is a bug.**
3. **Never use a nonce twice** with the same key.
4. **Keys never belong in source code.**
5. **Automate certificates** and monitor their expiry.
6. **Design for replacement.**

### Key lengths at a glance

| Security | Symmetric | RSA | Curve (textbook estimate) | Hash |
|---|---|---|---|---|
| 112 bits | – | 2048 | 224 | 224 |
| 128 bits | 128 | 3072 | 256 | 256 |
| 192 bits | 192 | 7680 | 384 | 384 |
| 256 bits | 256 | 15360 | 512 | 512 |

For a curve the rule is $\text{security}\approx\frac12\log_2 n$, for a hash with $n$ output bits it is $\frac n2$. RSA follows the [number field sieve](#factoring). Read the curve column with the reservations of the [December lecture](#december).

:::check
Which hash length matches 192-bit security?
Collision resistance is half the output length.
$2\cdot192=384$, so SHA-384.
384|SHA-384

:::exercise
A design says: "Data is encrypted with RSA-4096 in ECB mode, with the key derived from the password by SHA-256." List the problems.
Go through the table line by line.
RSA is not meant for bulk data, and ECB is a block cipher mode that shows patterns. There is no authentication. SHA-256 is far too fast for passwords, and no salt is mentioned. RSA keys cannot be derived this way in any standard. Better: Argon2id with a salt produces a 256-bit key, and AES-256-GCM encrypts with a fresh nonce.

## Capstone: a complete diagnosis | capstone | Tổng kết: một ca chẩn đoán hoàn chỉnh | Established

This last lecture uses the whole course on one case. Try to answer each question before you read on.

### The case

On Monday at 9 a.m. the shop `shop.example.com` stops working for some customers. Chrome users see nothing unusual. The app and a partner's script report certificate errors. On Friday a colleague renewed the certificate by hand.

### Step 1: look at the symptoms

Browsers work, scripts and apps do not. In [the table of symptoms](#method) this points to a missing intermediate. It is a hypothesis and needs evidence.

### Step 2: ask the server

```text
Certificate chain
 0 s:CN = shop.example.com
   i:CN = Example Intermediate R4
   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256
Verify return code: 21 (unable to verify the first certificate)
```

Only the leaf appears. Compare its issuer with the CA bundle and [chain](#chains) built on a working client. Here the issuer is an intermediate missing from the server response. The browser may have cached it or retrieved it. The error alone cannot distinguish these explanations.

### Step 3: understand and fix

The colleague replaced the bundle with the leaf alone. Prepare a candidate in a staging directory. Use the [installation checks](#installing) before deploying.

```bash
cat server.crt inter.crt > fullchain.candidate.pem
```

### Step 4: check

Activate the verified bundle on one node, test the nginx configuration, then reload. Confirm the expected fingerprint, name and path on a new connection. Keep a known-good rollback set. Repeat for every node using the [renewal checklist](#renewal).

### Step 5: prevent it

```mermaid
flowchart LR
  A["ACME renews"] --> B["Script installs the full chain"] --> C["Reload"] --> D["Test from outside"] --> E["Alarm if anything fails"]
```

Assume 12 independent monthly renewals and a $5\%$ chance of a mistake each time. Using the [complement rule](#probability), the chance of at least one mistake is $1-0.95^{12}\approx46\%$.

### Step 6: look further

While you are there: is there a P-256 key in a CA of the chain? Does the server offer X25519MLKEM768? Is the private key readable only by the server? Each question is a lecture of this course.

### Where you stand

You began with the question which numbers have divisors. From there came clocks, powers and one-way functions, then RSA, curves and signatures. Certificates tie signatures to names, TLS uses all of it in a few milliseconds, and Shor's algorithm shows why the foundations are now being replaced. When something fails, you can take the tower apart level by level.

:::check
In the case above, which file did the server have to send in addition to its own certificate?
Look at the issuer of number 0.
The intermediate certificate.
intermediate|the intermediate|intermediate certificate|the intermediate certificate|inter.crt

:::exercise
Explain to someone without technical knowledge, in five sentences, what happens when they open their bank's website.
Use the words name, key, stamp and secret.
Your browser asks for the bank by name and receives a public key with a stamp from an office that your device trusts. It checks the stamp, the name and the date. The server proves with a fresh signature that it has the private counterpart of this key. At the same moment both sides agree on a new secret that nobody else on the line can compute. From then on everything is locked with this secret, and any change on the way is noticed.
