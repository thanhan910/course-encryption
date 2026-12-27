# 14. What to do now | December 2026, post-quantum certificates, migration, and a decision table

## December 2026: what changed | december | Tháng 12/2026: điều gì đã thay đổi | Current

You are learning this subject in an unusual month. Within a few weeks, authorities and browser makers changed their advice on elliptic curves. This lecture separates what is confirmed from what is guessed. It was written on 27 December 2026 and will age quickly.

### What is confirmed

| Date | Event |
|---|---|
| 30 November | Anthropic publishes a quantum algorithm for certain structured lattice problems. It does not threaten the standardised sizes ([LWE](#lwe)) |
| 2 December | The White House cyber office, NSA and CISA call for a faster migration. They see no "immediate and widespread threat" |
| 3 December | Chrome announces that it will no longer trust P-256 keys in certificate authorities from 15 March 2027 |
| 3 December | NIST remains confident in its post-quantum standards and announces a faster schedule for retiring the old schemes |
| 4 December | Microsoft follows for Windows and Edge |
| 5 December | Anthropic and OpenAI state that their researchers found weaknesses in the mathematics of some deployed cryptography. They name neither the scheme nor the method |
| 10 December | Mozilla and Apple publish the same date, 15 March 2027 |
| 15 December | The German BSI advises replacing 256-bit curves with at least 384 bits wherever post-quantum schemes cannot be used soon |

### What is not confirmed

Several newspapers and researchers conclude that 256-bit elliptic curves are weaker than thought against **classical** computers. No official source has said so. Others disagree in public. Academic preprints from mid-December claim sub-exponential algorithms for elliptic curves. By their own estimates these are slower than the known methods at 256 bits, and they had not been fully checked by independent experts.

To put this in numbers: for a curve with $n\approx2^{256}$ points, the generic attack needs about $\sqrt n=2^{128}$ steps. A hypothetical method with $n^{1/3}$ steps would need $2^{85}$, which very large organisations could perhaps afford. That is an illustration and not a report about a known attack.

### What it means for your certificates

The rule concerns keys of **certificate authorities** in public chains:

| Certificate in the chain | P-256 key | From 15 March 2027 |
|---|---|---|
| Your server certificate | Allowed | Still accepted. Replacement recommended |
| Intermediate | Affected | Rejected by Chrome, Edge, Firefox, Safari |
| Root | Affected | Rejected. Windows removes such roots on 23 February |
| Your own private CA | See below | Chrome does not block private roots that you installed |

Check what your server sends:

```bash
H=example.com
openssl s_client -connect $H:443 -servername $H -showcerts </dev/null 2>/dev/null \
  | grep -E '^ *[0-9]+ s:|a:PKEY'
```

If a certificate with number 1 or higher shows `id-ecPublicKey, 256 (bit)`, ask your CA or CDN for a chain with P-384 or RSA. The root is not in the output, so look up the last issuer separately. Let's Encrypt's own chains use P-384 and RSA.

### Sources

- [Chrome: Keeping HTTPS connections safe](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- [Microsoft Trusted Root Program: announcements](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md)
- [Apple Root Program policy, section 1.7.1](https://github.com/apple/apple-root-program/blob/main/policy.md)
- [Mozilla: message to dev-security-policy](https://groups.google.com/a/mozilla.org/g/dev-security-policy/c/Hz2eddjL68c)
- [Joint statement by ONCD, NSA and CISA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- [Cryptography Incident Review Group: statement 1](https://cirg.org/statements/1/)

:::check
Your own server certificate has a P-256 key, and its intermediate and root use P-384. Will Chrome still accept it on 16 March 2027? Answer yes or no.
Which keys does the rule concern?
Yes. The rule concerns CA keys. Moving to P-384 at the next renewal is still recommended.
yes

:::exercise
A headline says "Elliptic curves broken, all passwords must be changed today". Judge it with the information above.
Separate confirmed from claimed, and ask what passwords depend on.
No official source confirms a break, and the authorities see no immediate threat. Password hashes do not use elliptic curves. Sensible steps are hybrid key exchange, checking certificate chains and preparing the migration. A hasty change of all passwords would do nothing about this problem.

## Post-quantum certificates | pqcerts | Chứng chỉ hậu lượng tử | Current

Key exchange has largely been converted. Certificates have not. The reason is size, and the answer may change what a certificate looks like.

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
Chrome chose Merkle Tree Certificates for the public web and does not plan to admit ML-DSA X.509 certificates to its new quantum-resistant root store. First public issuance is planned for the first quarter of 2027 and the root store for the third quarter. Let's Encrypt aims for 2027 as well. For private PKI, Chrome has supported ML-DSA certificates since version 150. **You cannot yet buy an ordinary post-quantum certificate that public browsers accept.**

### What you can do today

- **Automate renewal.** Whoever uses ACME will probably get the new certificates through a software update.
- **Experiment in private.** Set up a test CA with ML-DSA using OpenSSL 3.5 and measure what breaks: old devices, hardware modules, fields with a fixed length.
- **Plan roots.** A private root created today for 20 years will outlive RSA and elliptic curves. Consider a hash-based or ML-DSA root, or keep its lifetime short.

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

**3. Hybrid key exchange.** This stops "harvest now, decrypt later" and usually needs only a setting:

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

**4. Automate.** With lifetimes of 47 days this is necessary anyway.

**5. Long-lived signatures.** Devices that will be in the field for 15 years need a verification key that lasts as long. LMS, XMSS and SLH-DSA are suitable.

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
- On your server: TLS 1.3, `X25519MLKEM768`, ACME with P-384 keys, OpenSSH 10.
- Do not buy "quantum-proof" products that name no standard.

:::warning
Do not switch off old algorithms before you have measured who still uses them. Log the negotiated protocol and group for a few weeks first. Rushed changes to certificates cause more outages than attackers do.

:::check
With Mosca's rule: $x=10$, $y=4$ and $z=9$. How many years late are you?
Compute $x+y-z$.
$10+4-9=5$.
5

:::exercise
Your manager wants to start with "the certificates on the website", because they are the most visible. What do you propose instead?
Which attack is already possible today?
Start with hybrid key exchange for connections that carry long-lived secrets, since recordings made today can be decrypted later. Do the inventory at the same time. Website certificates live for months. Only check now that no CA in the chain uses P-256, since that has a fixed date.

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

Only number 0 is there, and it is not self-signed. The [chain](#chains) is incomplete. Chrome repaired it by fetching the missing certificate. The others could not.

### Step 3: understand and fix

The colleague copied `server.crt` over `fullchain.pem`. The fix is [one line](#installing):

```bash
cat server.crt inter.crt > /etc/ssl/fullchain.pem && nginx -t && systemctl reload nginx
```

### Step 4: check

Run the test again for each address behind the load balancer. Expect number 0, number 1 and return code 0, with `-verify_hostname`.

### Step 5: prevent it

```mermaid
flowchart LR
  A["ACME renews"] --> B["Script installs the full chain"] --> C["Reload"] --> D["Test from outside"] --> E["Alarm if anything fails"]
```

With lifetimes of 47 days there will be almost 12 renewals a year. If each manual renewal goes wrong with probability $5\%$, the chance of at least one failure per year is $1-0.95^{12}\approx46\%$.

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
