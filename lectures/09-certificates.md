# 9. Certificates | What they contain, how trust is built, and every type you will meet

## What is a certificate? | certificate | Chứng chỉ là gì | Established

You receive a public key and the claim "this belongs to your bank". [Diffie–Hellman](#keyexchange) and signatures work with any key, including a criminal's. A certificate is the answer to one question: **whose key is this?**

:::definition Certificate
A **certificate** is a signed statement that binds a public key to a name. It contains the name, the public key, a period of validity and limits on use, and it is signed by an **issuer** that the reader already trusts.

In symbols, a CA with private key $sk_{CA}$ publishes

$$\text{cert}=\big(\text{name},\,pk,\,\text{dates},\,\text{limits}\big)\ \|\ \mathrm{Sign}_{sk_{CA}}\big(\text{name},\,pk,\,\text{dates},\,\text{limits}\big).$$

### An everyday comparison

| Passport | Certificate |
|---|---|
| Issued by a state | Issued by a **certificate authority** (CA) |
| Photo | Public key |
| Name | Domain name, person or company |
| Expiry date | `notAfter` |
| Hologram | The CA's digital signature |
| Your face proves that it is yours | The matching **private key** proves that it is yours |

A certificate is public. Every web server sends its own to everyone. Copying it is useless, because the holder must also sign a fresh challenge with the private key, and the private key is **not** in the certificate.

### Three separate checks

```mermaid
flowchart TD
  A["Server sends its certificate"] --> B{"Does a trusted CA vouch for it?"}
  B -->|no| X["Error"]
  B -->|yes| C{"Is it for this name, valid today, for this use?"}
  C -->|no| X
  C -->|yes| D{"Can the server sign with the matching private key?"}
  D -->|no| X
  D -->|yes| E["Identity confirmed"]
```

### What a certificate does not say

The padlock means that you are talking to the owner of the name in the address bar and that nobody in between is listening. It does not mean that the owner is honest. A criminal can obtain a perfectly valid certificate for `my-bank-login.example`.

A certificate also does not encrypt your traffic. It proves identity during the handshake, and separate keys from [Diffie–Hellman](#tls) encrypt the data.

:::check
Is the server's private key contained in its certificate? Answer yes or no.
The certificate goes to every visitor.
No. If the private key were inside, every visitor could impersonate the server.
no

:::exercise
Someone copies the certificate of your bank from the bank's website and installs it on their own server. What happens when you visit?
Which of the three checks fails?
The first two may succeed if you were redirected under the bank's name. The third fails, because the copied certificate comes without the private key and the server cannot sign the handshake.

## The fields of an X.509 certificate | xfields | Các trường của chứng chỉ X.509 | Standard

**X.509** is the format behind nearly all certificates on the internet. It comes from the telephone world of 1988. The internet's version is described in RFC 5280.

### Look at one

```bash
openssl x509 -in server.crt -noout -text
```

| Field | Example | Meaning |
|---|---|---|
| Version | 3 | Version 3 introduced extensions |
| Serial number | `67:4c:93:…` | Unique for each issuer, at least 64 random bits |
| Issuer | `CN = Example CA` | Who signed |
| Validity | Not Before, Not After | The period, in UTC |
| Subject | `CN = www.example.test` | The holder. Browsers ignore the name here |
| Public key | P-384, 384 bit | The key that is being vouched for |
| Extensions | see below | The rules |
| Signature | algorithm and value | Covers everything above |

### The extensions that matter

| Extension | What it decides |
|---|---|
| **Subject Alternative Name** (SAN) | The names it is valid for: DNS names, IP addresses, email addresses |
| **Basic Constraints** | `CA:TRUE` allows it to sign other certificates. `pathlen` limits how many CA levels may follow |
| **Key Usage** | `digitalSignature`, `keyCertSign`, `cRLSign` and so on |
| **Extended Key Usage** | `serverAuth`, `clientAuth`, `codeSigning`, `emailProtection` |
| **Authority / Subject Key Identifier** | Helps to find the issuer's certificate |
| **Authority Information Access** | Where to download the issuer's certificate |
| **CRL Distribution Points** | Where to check for [revocation](#revocation) |
| **SCT list** | Proof of entry in [public logs](#revocation) |

An extension can be marked **critical**. Software that does not understand a critical extension must reject the certificate.

### Names and wildcards

Browsers compare the address only with the SAN list. The Common Name has been ignored since 2017. A wildcard replaces exactly one label, at the far left.

```lab
san
```

:::warning Basic Constraints is a security boundary
Without checking `CA:TRUE`, any owner of an ordinary certificate could sign a certificate for `google.com`. Early versions of Internet Explorer and of iOS had this bug.

### Fingerprints

A **fingerprint** is the hash of the whole certificate. It is computed by the viewer and is not a field inside. With SHA-256 it has $256/8=32$ bytes. Two certificates for the same key have different fingerprints.

:::check
Does `*.example.com` cover `example.com`? Answer yes or no.
The star stands for exactly one label.
No. That is why CAs usually put both names in the SAN list.
no

:::exercise
A certificate has `Extended Key Usage: clientAuth` only, and somebody installs it on a web server. Name, date and chain are fine. What happens?
What must the browser find in this extension?
Browsers require `serverAuth`, so they refuse with an error about an invalid purpose. The certificate is good for logging in to a server as a client.

## ASN.1 and DER, byte by byte | der | ASN.1 và DER, từng byte một | Standard

A signature covers exact bytes. Two programs must therefore write the same certificate in exactly the same way. This is the job of ASN.1 and DER.

**ASN.1** describes the structure, like a schema: "a certificate is a sequence of three things". **DER** says how each value turns into bytes, with only one permitted way.

### Tag, length, value

Every element consists of a **tag** byte for the type, a **length**, and the **content**.

| Tag | Type |
|---|---|
| `02` | INTEGER |
| `03` | BIT STRING |
| `04` | OCTET STRING |
| `06` | OBJECT IDENTIFIER |
| `0c`, `13` | Text |
| `17` | Time |
| `30` | SEQUENCE, contains further elements |
| `31` | SET |

A length below 128 is one byte. Otherwise the first byte is 128 plus the number of length bytes. So `30 82 02 5d` opens a sequence of $\texttt{025d}_{16}=605$ bytes. In Base64 a file that starts `30 82` begins with `MI`, and that is why PEM certificates look so similar.

### Explore a real certificate

This certificate was made for the course with OpenSSL. Move the slider and read it element by element.

```lab
der
```

### Object identifiers

Algorithms and fields have worldwide numbers such as `2.5.4.3` for the common name. The first two numbers $a.b$ are packed into one byte as $40a+b$. The others are written in base 128, with the top bit set on all bytes except the last.

```python
def oid(content):
    parts, n = [content[0] // 40, content[0] % 40], 0
    for byte in content[1:]:
        n = n * 128 + (byte & 127)
        if byte < 128:
            parts.append(n)
            n = 0
    return ".".join(map(str, parts))

print(oid(bytes.fromhex("550403")))  # 2.5.4.3
print(oid(bytes.fromhex("2a8648ce3d0403" "03")))  # 1.2.840.10045.4.3.3
```

The second one means ECDSA with SHA-384. For your own files:

```bash
openssl asn1parse -in server.crt -i
```

:::check
A DER element starts with `04 20`. How many bytes of content follow?
`20` is hexadecimal.
$2\cdot16=32$ bytes, for example a 256-bit key.
32

:::exercise
Why is it dangerous if a program accepts several encodings of the same value, such as a length with extra zero bytes?
Think of two programs reading the same certificate.
They can read different things in the same bytes, or accept a changed encoding as the same certificate with a different fingerprint. Loose parsing of the padding in RSA signatures once allowed forgeries (BERserk, 2014). DER allows only one encoding to prevent this.

## File formats | formats | Định dạng tệp | Standard

Much of the trouble with certificates is trouble with files. The same certificate can appear as `.pem`, `.crt`, `.cer` or `.der`, and the ending does not tell you reliably what is inside. Look at the content.

### The containers

| Format | Looks like | Contains | Common endings |
|---|---|---|---|
| **DER** | Binary | One certificate or key | `.der`, `.cer` |
| **PEM** | Text with `-----BEGIN …-----` | The same bytes in Base64, one or several objects | `.pem`, `.crt`, `.cer`, `.key` |
| **PKCS#7** | Binary or PEM | Certificates only, never a private key | `.p7b`, `.p7c` |
| **PKCS#12** (PFX) | Binary, often password protected | Can hold certificates and private keys. Check the contents | `.p12`, `.pfx` |
| **JKS** | Binary, with password | Java's old key store. New versions use PKCS#12 | `.jks` |
| **CSR** (PKCS#10) | PEM | A request, not a certificate | `.csr`, `.req` |

PEM is DER in Base64 between two marker lines. The first line tells you what it is:

| First line | What it is |
|---|---|
| `BEGIN CERTIFICATE` | A certificate, public |
| `BEGIN CERTIFICATE REQUEST` | A CSR, public |
| `BEGIN PUBLIC KEY` | A bare public key |
| `BEGIN PRIVATE KEY` | A private key in PKCS#8. Secret |
| `BEGIN ENCRYPTED PRIVATE KEY` | The same with a passphrase |
| `BEGIN RSA PRIVATE KEY`, `BEGIN EC PRIVATE KEY` | Older formats. Secret |
| `BEGIN OPENSSH PRIVATE KEY` | An SSH key. Secret |

### Which platform wants what

| Platform | Wants |
|---|---|
| nginx, Apache, HAProxy | PEM. HAProxy wants certificate, chain and key in one file |
| Windows, IIS, Azure | PFX |
| Java, Tomcat | PKCS#12 or JKS |
| Kubernetes | PEM in a secret of type `kubernetes.io/tls` |

### Conversions

```bash
openssl x509 -inform DER -in a.cer -out a.pem                 # DER to PEM
openssl x509 -in a.pem -outform DER -out a.der                # PEM to DER
openssl pkcs12 -export -in server.crt -inkey server.key \
        -certfile inter.crt -out site.pfx                      # PEM to PFX
openssl pkcs12 -in site.pfx -out all.pem  # choose an output passphrase
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem       # PKCS#7 to PEM
```

If the third command produces a file that old Windows versions refuse, add `-legacy`. OpenSSL 3 uses newer encryption by default.

### Size arithmetic

Base64 turns $n$ bytes into $4\lceil n/3\rceil$ characters. A 1,200-byte certificate becomes 1,600 characters plus line breaks and marker lines.

:::check
You need to move a certificate together with its private key to a Windows server. Which format do you use?
Only one common Windows format carries the key.
PKCS#12, also called PFX.
PFX|PKCS#12|PKCS12|.pfx|p12

:::exercise
A colleague emails you `site.p7b` and says that the key is included. How do you know that they are wrong, and what do you ask for?
What can PKCS#7 contain?
A `.p7b` file holds only certificates. The private key is still where the CSR was created. Ask for a PFX file, sent over a safe channel with the password sent separately. Better still, create a new key on the target server and get a new certificate.

## Chains and trust stores | chains | Chuỗi và kho tin cậy | Standard

Who vouches for the CA? Another CA, and at the end a certificate that your device trusts without any further proof.

:::definition Chain of trust
A **root certificate** is signed with its own key and is trusted because it is in the device's **trust store**. An **intermediate certificate** is signed by a root or another intermediate. The **leaf** or end-entity certificate belongs to the server. Each certificate is checked with the public key of the one above it.

```mermaid
flowchart TD
  R["Root CA: in your trust store, key kept offline"] -->|signs| I["Intermediate CA: sent by the server"]
  I -->|signs| L["www.example.com: sent by the server"]
  L -->|"private key signs"| H["This connection"]
```

### Why have intermediates?

A stolen root key would be a catastrophe, since replacing a root means updating every device in the world. So the root key stays offline in a vault and signs perhaps a few intermediates a year. If an intermediate is compromised, it can be revoked.

### What the server must send

The server sends its own certificate **and the intermediates**. It does not need to send the root, because a root that comes from a stranger proves nothing. Forgetting the intermediate is the most common mistake of all.

```lab
chain
```

### Path validation

For each step from the leaf upwards, the client checks:

1. The issuer name matches the subject above, and the **signature** is correct.
2. Each leaf and intermediate is within its **validity period**. Trust anchors are inputs to validation and follow local policy.
3. Each intermediate has `CA:TRUE`, satisfies path length limits and permits `keyCertSign` if Key Usage is present.
4. **Name constraints**, usage and policies are respected.
5. None is **revoked**, as far as the client checks.
6. The path ends at a certificate in the trust store.

For a leaf with $n$ intermediates this takes $n+1$ signature checks.

### Several paths

A new root is not on old devices yet. A **cross-certificate** solves this: an older root signs the new root's key as well. So the same leaf can have two valid paths, and different devices may choose different ones. That is why "it works for me" proves little.

### Who decides which roots are trusted?

| Trust store | Used by |
|---|---|
| Windows (Microsoft) | Edge and most Windows programs |
| Apple | Safari and all apps on Apple systems |
| Chrome Root Store | Chrome on most platforms |
| Mozilla (NSS) | Firefox, and through it most Linux distributions |
| Java `cacerts` | Java programs, separate from the system |
| `certifi` | Many Python programs |

A root you installed yourself may be known to the system but not to Java or Python. This explains a large share of all "works in the browser, fails in the script" problems.

:::check
Chain: leaf, two intermediates, root. How many certificates should the server send?
The root is already on the client.
The leaf and both intermediates.
3

:::exercise
Why is a self-signed signature on a root certificate no evidence of anything?
Who could create one?
Anyone can create a certificate with any name and sign it with its own key. The signature only shows that the creator had the private key. Trust in a root comes from its place in the trust store, which was filled by the maker of the system after audits.

## Types of certificates | certtypes | Các loại chứng chỉ | Standard

"What type of certificate is this?" has several correct answers, because there are several independent ways to sort them.

### By position

Root, intermediate and leaf describe roles in a [chain](#chains). Equal subject and issuer names mean **self-issued**. A **self-signed** certificate also verifies with its own public key. Neither property grants trust. See [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html).

### By purpose

| Type | Names in it | Extended key usage | Used for |
|---|---|---|---|
| TLS server | Domain names, IP addresses | `serverAuth` | Websites, APIs, mail servers |
| TLS client | Person, device or service | `clientAuth` | [mTLS](#mutual), VPN, Wi-Fi |
| Code signing | Company | `codeSigning` | Programs, drivers |
| S/MIME | Email address | `emailProtection` | Signed and encrypted email |
| Document signing | Person or company | varies | PDF signatures, eIDAS in the EU |
| Time stamping | Service | `timeStamping` | Proves when something was signed |
| Smart card logon | User account | Microsoft-specific | Windows sign-in |

### By how carefully the identity was checked

| Level | The CA checks | Shown to visitors |
|---|---|---|
| **DV**, domain validation | Control of the domain, automatically | Padlock |
| **OV**, organisation validation | Also that the company exists | Same. Details only in the certificate |
| **EV**, extended validation | More documents and calls | Same, since browsers dropped the green bar in 2019 |

The encryption is **identical** for all three. DV certificates are free from Let's Encrypt and others.

### By the names they cover

A single-name certificate, a **multi-domain** (SAN) certificate, or a **wildcard**. A wildcard is convenient, but the same private key then sits on many servers, and if one is broken into, all are affected. If each of $n$ servers is compromised with probability $p$, a shared key leaks with probability $1-(1-p)^n\approx np$.

### By who trusts them

**Public** certificates come from a CA in the browsers' trust stores, must follow the rules of the CA/Browser Forum and appear in public logs. **Private** ones come from your own CA and are trusted only by devices on which you installed its root. For internal names such as `db.internal`, a public CA cannot issue at all.

### By algorithm

RSA, ECDSA or Ed25519 today, ML-DSA tomorrow. The algorithm of the key inside and the algorithm of the signature on it can differ: an RSA CA can certify an elliptic-curve key.

:::check
Which of DV, OV and EV encrypts most strongly? Answer DV, OV, EV or same.
Validation is about identity.
All three use the same encryption.
same

:::exercise
A salesperson claims that an EV certificate protects your shop's customers better against eavesdropping than a free DV certificate. What do you answer?
Separate secrecy from identity checks.
Protection against eavesdropping comes from TLS and the key exchange and is the same. EV documents that the company was checked. Hardly any visitor sees it, since browsers no longer highlight it.

## Certificates that are not X.509 | beyondx | Chứng chỉ không theo X.509 | Standard

**No, certificates come in several formats.** Browser HTTPS certificates use X.509. OpenSSH uses its own certificate format. An SSH user certificate can bind a key to several authorised names, called principals. Ask which program will verify the credential, what it must identify and which authority the program trusts.

| Format | Who signs | Where it is used |
|---|---|---|
| **X.509** | A CA, in a hierarchy | Web, email, code, VPN, smart cards |
| **OpenPGP** | Any user can sign any other's key | Encrypted email, Linux packages |
| **SSH certificates** | One SSH CA, no chains | Logins to many servers |
| **Card verifiable certificates** (CVC) | State or bank authorities | Passport readers, European ID cards |
| **EMV certificates** | Card scheme, then bank, then card | Payment cards with chips |
| **IEEE 1609.2** | Special vehicle authorities | Messages between cars |
| **C509** | A CA. X.509 in a compact encoding | Small devices, still being standardised |
| **Merkle Tree Certificates** | A CA signs a whole batch at once | The planned [post-quantum web](#pqcerts) |

### Identify a file before using it

A certificate, a signing request and a private key can all arrive as text. A filename alone tells you very little. Here the samples are synthetic labels or parsed structures. Try all six. Never paste real keys into a web form.

```lab
credential
```

The [PEM label](https://www.rfc-editor.org/rfc/rfc7468) suggests what to parse. A [PKCS #12 container](https://www.rfc-editor.org/rfc/rfc7292) can hold several objects. Parsing checks structure. Deciding whether to trust a credential requires a separate verification step for its intended use.

### OpenPGP: a web instead of a tree

In OpenPGP there are no official authorities. Alice signs Bob's key after meeting him. Whoever trusts Alice's judgement can then trust Bob's key. This **web of trust** needs no central power, but it asks a lot of its users. Today many people instead look up keys at a provider or compare fingerprints.

### SSH certificates

SSH host keys authenticate servers. User keys authenticate users. With $u$ users and $s$ servers, distributing individual user keys may require $u\cdot s$ entries. A server can instead trust an SSH user CA through `TrustedUserCAKeys` and check the certificate principal against its local policy.

Use a fresh private lab directory. Choose passphrases when prompted. These keys stay local. Inspect the principal and validity interval without changing any server settings.

```bash
umask 077
ssh-keygen -t ed25519 -f ssh_ca
ssh-keygen -t ed25519 -f alice
ssh-keygen -s ssh_ca -I alice -n alice -V +8h alice.pub
ssh-keygen -L -f alice-cert.pub
```

OpenSSL cannot read this file, because it is not X.509. It has its own simple binary layout with a list of names, a validity period and permissions.

### Things that resemble certificates

- A **JSON Web Token** is a signed statement about a user, usually valid for minutes. It normally binds no key.
- A **passkey** is a bare key pair registered with one website. It needs no CA, because the site remembers the public key.
- **DANE** publishes keys in signed DNS records and uses DNSSEC as its hierarchy.

:::check
With 50 users and 200 servers, how many user-key entries can classic SSH need, if everyone may log in everywhere?
Multiply.
$50\cdot200=10000$ entries, against 200 lines with an SSH CA.
10000

:::exercise
Compare how you remove a dismissed employee's access with plain SSH keys and with 8-hour SSH certificates.
What has to be changed, and where?
With plain keys you must find and delete the key on each server. With short-lived certificates you stop issuing new ones, and access ends within 8 hours everywhere. For immediate effect you also distribute a revocation list.

## Getting a certificate: CSR and ACME | issuing | Xin chứng chỉ: CSR và ACME | Current

How does a CA decide that you deserve a certificate for a domain? You prove that you control it, and today a program does this for you.

### The manual way

```mermaid
sequenceDiagram
  participant Y as You
  participant C as Certificate authority
  participant D as Your domain
  Y->>Y: create a key pair
  Y->>C: CSR with public key and names
  C->>Y: put this token under the domain
  Y->>D: publish the token
  C->>D: look for the token from several places
  C->>Y: signed certificate and intermediates
```

A **certificate signing request** (CSR) contains your public key and the names you want, signed with your private key. The private key stays with you. A CA that offers to create the key for you will also know it.

```bash
umask 077
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:secp384r1 \
  -keyout server.key -out server.csr -subj "/CN=www.example.com" \
  -addext "subjectAltName=DNS:www.example.com,DNS:example.com"
openssl req -in server.csr -noout -text -verify
```

### ACME: the automatic way

The ACME protocol (RFC 8555) automates all of this. Let's Encrypt introduced it, and most CAs now support it.

| Challenge | You prove control by | Good for |
|---|---|---|
| HTTP-01 | A file under `/.well-known/acme-challenge/` on port 80 | One web server |
| DNS-01 | A TXT record `_acme-challenge` | Wildcards, internal servers |
| TLS-ALPN-01 | A special answer on port 443 | Servers without port 80 |

```bash
sudo certbot --nginx -d example.com -d www.example.com \
     --key-type ecdsa --elliptic-curve secp384r1
sudo certbot renew --dry-run        # test the renewal now, not on the day it matters
```

A **CAA** record in DNS states which CAs may issue for a domain: `example.com. CAA 0 issue "letsencrypt.org"`.

### Lifetimes are shrinking

:::claim Maximum lifetime of public TLS certificates
The CA/Browser Forum decided in April 2025: **200 days** from 15 March 2026, **100 days** from 15 March 2027 and **47 days** from 15 March 2029. A domain check may then be reused for only 10 days. Let's Encrypt, which issues for 90 days, moves its default to 64 days on 10 February 2027 and to 45 days on 16 February 2028.

```lab
lifetime
```

With lifetime $T$ days and renewal after two thirds of it, a certificate is renewed $\frac{365}{2T/3}$ times a year. For 47 days that is almost 12 times. Doing it by hand stops being an option. Private CAs are not bound by these limits.

:::check
A 90-day certificate is renewed after two thirds of its lifetime. On which day?
$\frac23\cdot90$.
On day 60, which leaves 30 days to notice a failure.
60

:::exercise
An internal server `wiki.corp.example.com` cannot be reached from the internet. How can it still get a publicly trusted certificate, and what becomes public?
Which challenge does not need a connection to the server?
Use DNS-01: only the public DNS zone needs a TXT record. The name `wiki.corp.example.com` will then appear in public [transparency logs](#revocation). If that is a problem, use a wildcard for `*.corp.example.com` or a private CA.

## Revocation and transparency | revocation | Thu hồi và minh bạch | Current

A certificate says "valid until March". What if the key is stolen in January? And how would you notice that some CA issued a certificate for your domain to a stranger?

### Three ways to say "no longer valid"

| Method | How it works | Trouble |
|---|---|---|
| **CRL** | The CA publishes a signed list of revoked serial numbers | Lists grow large |
| **OCSP** | The client asks the CA about one certificate | Slow, tells the CA what you visit, usually ignored when it fails |
| **OCSP stapling** | The server fetches the answer and sends it along | Rarely configured well |

If a client continues when it gets no answer (**soft fail**), an attacker simply blocks the question. If it stops (**hard fail**), a broken CA server takes down websites. For this reason browsers moved to lists prepared in advance: Chrome distributes **CRLSets** and Firefox **CRLite**, a compact form of all revocations.

:::claim Current state
OCSP is disappearing from the public web. Let's Encrypt stopped putting OCSP addresses in certificates in May 2025 and publishes only CRLs. The larger trend is short lifetimes: a certificate that is valid for a week hardly needs revocation.

If a key leaks at a random time during a lifetime of $T$ days and nobody revokes it, the attacker can use it for $T/2$ days on average. Going from 398 to 47 days cuts this from 199 days to about 24.

### Certificate Transparency

In 2011 attackers broke into the Dutch CA DigiNotar and issued a certificate for google.com, which was used against users in Iran. Since then the web has added a public record.

```mermaid
flowchart LR
  CA["CA"] -->|"submits certificate"| L["Public log, append-only Merkle tree"]
  L -->|"signed timestamp, SCT"| CA
  CA --> S["Certificate containing SCTs"]
  S --> B["Browser requires SCTs"]
  L --> M["Monitors and domain owners"]
```

Every public certificate must be entered in logs that anybody can search. The logs are [Merkle trees](#hashsignatures), so they cannot quietly remove an entry. Look up your own domain at [crt.sh](https://crt.sh) and see what has been issued for it.

### Revoke yourself

```bash
sudo certbot revoke --cert-name example.com --reason keycompromise
```

:::check
A certificate lives for 200 days. A key leaks at a random moment and nobody notices. For how many days can the attacker use it on average?
Half of the lifetime.
100 days.
100

:::exercise
Your monitoring reports a new certificate for `login.yourcompany.com` that nobody ordered. What do you do?
There are harmless and harmful explanations.
Find the issuer and ask colleagues, cloud services and the CDN provider, since they often request certificates themselves. If nobody knows it, assume that someone controls your DNS or web server: check those first, have the CA revoke the certificate and set CAA records.

## Certificates in action: TLS | tls | Chứng chỉ trong thực tế: TLS | Standard

HTTPS carries HTTP over TLS. This [TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html) example is a new connection with server authentication, a suitable first key share and no client certificate. A retry adds a round trip. A resumed connection can omit the certificate exchange.

### Before the first message

Read the diagram as three questions. **What secret do we share?** Each peer sends a public key share and keeps its temporary private material. Each uses its own private material and the other share to derive the same secret in a Diffie–Hellman exchange. **Whose key is it?** The browser checks the name, issuer path and live signature. **How do we protect data?** HKDF derives separate keys for each direction. Each protected record carries a tag that the receiver verifies before using the contents.

### The handshake

```mermaid
sequenceDiagram
  participant C as Browser
  participant S as Server
  C->>S: ClientHello: random, ciphers, key share, server name (SNI)
  S->>C: ServerHello: random, chosen cipher, key share
  Note over C,S: both derive keys, everything below is encrypted
  S->>C: EncryptedExtensions
  S->>C: Certificate: leaf and intermediates
  S->>C: CertificateVerify: signature over the handshake
  S->>C: Finished: MAC over the handshake
  C->>S: Finished
  C->>S: HTTP request
```

| Tool | Its task here |
|---|---|
| [Key exchange](#keyexchange), today often X25519MLKEM768 | A fresh shared secret with forward secrecy |
| [HKDF](#passwords) | Turns it into separate keys |
| [Certificate](#certificate) | Says whose public key this is |
| [Signature](#signatures) in CertificateVerify | Proves that the server holds the private key, now |
| [AEAD](#aead) | Protects the data |

The signature covers a hash of all messages so far, including both random values. A recording of an earlier handshake is therefore useless. Someone who tampers with the first messages, for example to force weak ciphers, changes the hash and is noticed.

The browser compares the requested name against the SAN under the [service identity rules](https://www.rfc-editor.org/rfc/rfc9525.html). The CA signature authenticates the binding. CertificateVerify proves current possession of the server key. Finished confirms the transcript using a derived secret.

### SNI

Many websites share one IP address. The browser therefore names the site in the first message, the **server name indication**, and the server picks the matching certificate. Without it you may get the wrong one, which is a [frequent error](#errors). Encrypted Client Hello hides this name from observers.

### Versions

| Version | Status |
|---|---|
| SSL 2, SSL 3 | Broken, disabled everywhere |
| TLS 1.0, 1.1 | Retired by browsers in 2020 |
| TLS 1.2 (2008) | Acceptable with ECDHE and AEAD |
| TLS 1.3 (2018) | Use this. The insecure options no longer exist |

A TLS 1.2 suite such as `ECDHE-RSA-AES256-GCM-SHA384` names everything: key exchange, certificate type, cipher, hash. A TLS 1.3 suite such as `TLS_AES_256_GCM_SHA384` names only cipher and hash.

### Costs

A TLS 1.3 handshake adds one round trip to the TCP connection, TLS 1.2 adds two. With a round-trip time of $t$ the first byte of the answer arrives after about $3t$ instead of $4t$. Resumed connections can send data at once (0-RTT), but such data can be replayed, so it is only suitable for harmless requests.

```bash
openssl s_client -connect example.com:443 -servername example.com -tls1_3 </dev/null
curl -v https://example.com -o /dev/null
```

:::check
How many round trips does a full TLS 1.3 handshake need before the browser can send its request?
The client can send its request together with its Finished message.
One. TLS 1.2 needs two.
1|one

:::exercise
An attacker records your TLS 1.3 traffic today and steals the server's private key next month. What can they read?
What did the certificate key do in the handshake?
Nothing of the recording. The key only signed. The session keys came from temporary Diffie–Hellman values that were deleted. The attacker can impersonate the server from now on, until the certificate is revoked or expires. A future quantum computer is a different matter if the exchange was purely classical.

## One request, two TLS connections | proxy | Một yêu cầu, hai kết nối TLS | Established

Your browser shows a valid certificate for `shop.example.test`. The page still says the upstream connection failed. Both observations can be true. A **reverse proxy** accepts the browser connection, reads the request, then makes its own connection to an origin server.

```mermaid
flowchart LR
  B["Browser"] -->|"A · shop.example.test"| P["Reverse proxy"]
  P -->|"B · app.internal.test"| O["Origin"]
```

### Name the client on each connection

| Question | A | B |
|---|---|---|
| Who checks the certificate? | Browser | Proxy |
| Expected DNS name | shop.example.test | app.internal.test |
| Who holds the server key? | Proxy | Origin |
| Trust anchors in this example | Browser’s public roots | Private root configured at the proxy |

For this example the proxy uses the configured origin name for both SNI and verification. The HTTP Host header can be different. A browser request that traverses both connections passes through $2$ independent TLS sessions. The proxy can read the HTTP message. Its operators and logs are part of your trust boundary.

### Predict the result before changing a field

Assume fresh connections, no cache, valid dates and complete chains. The lab shows the first failed check per connection. Make B succeed. Then remove its trusted root. Finally make A fail. Which change prevents the proxy from receiving an HTTP request?

```lab
proxy
```

### Read the evidence

A browser certificate viewer only shows A. Use the proxy’s origin connection log for B. Record the expected name, presented [SAN](#xfields), [issuer path](#chains) and the specific verification error. A generic HTTP 502 alone does not identify the cause. Fix the failing connection and verify both again.

:::check
How many server certificate chains can you directly inspect in the browser for this one request?
Where does the browser connection end?
One. The proxy is the client on B.
1|one

:::exercise
The origin certificate covers only shop.example.test. The proxy expects app.internal.test. Would adding the private root fix the name error?
Separate issuer trust from service identity.
No. Verify the intended origin name first. Issue a certificate covering that name or correct the proxy configuration if it names the wrong service. Keep name and chain checks enabled.

## Mutual TLS, email, code and more | mutual | mTLS, thư điện tử, mã nguồn và hơn thế | Standard

Certificates do more than secure websites. This lecture walks through the other uses, so that you recognise them at work.

### Mutual TLS

In ordinary TLS only the server shows a certificate. In **mTLS** the client does too, and the server checks it against its own list of CAs.

```nginx
server {
    listen 443 ssl;
    ssl_certificate         /etc/ssl/fullchain.pem;   # who we are
    ssl_certificate_key     /etc/ssl/server.key;
    ssl_client_certificate  /etc/ssl/clients-ca.pem;  # whom we accept
    ssl_verify_client       on;
}
```

```bash
curl --cert client.crt --key client.key https://api.example.com/
```

Service meshes such as Istio give each service a certificate that lives for hours. Use a **private CA** for clients. Public CAs are leaving this field: Let's Encrypt removed `clientAuth` from its certificates in 2026.

### The other uses

| Use | What the certificate does | Typical trouble |
|---|---|---|
| **Wi-Fi with 802.1X** (EAP-TLS) | Device and network identify each other | Users accept any server certificate |
| **VPN** (IPsec, OpenVPN) | Identifies gateway and user | Expired client certificates |
| **Email, S/MIME** | Signs and encrypts mail for a person | Old keys are needed to read old mail |
| **Mail transport** (STARTTLS) | Encrypts between mail servers | Often not verified, unless MTA-STS or DANE is used |
| **Code signing** | Shows who published a program | Keys must be in hardware since 2023 |
| **Documents** | Legally effective signatures | The signature needs a time stamp |
| **Devices, IoT** | Identity built in at the factory | No way to renew it after ten years |
| **Single sign-on, SAML** | Signs login messages | Expires unnoticed and stops all logins |

### Why signed programs outlive their certificate

A program signed in 2025 should still install in 2030. A **time stamp** by a third party proves that the signature existed while the certificate was valid. So the rule is

$$t_{\text{notBefore}}\le t_{\text{signed}}\le t_{\text{notAfter}},$$

with the signing time in place of the current time. Without a time stamp, the signature ends with the certificate. If the key turns out to have been stolen, the CA revokes the certificate from a certain date, and everything signed later becomes invalid.

### Encryption certificates need an archive

If a signature key is lost, you create a new one. If an S/MIME **encryption** key is lost, all old mail is unreadable. Companies therefore keep a copy of encryption keys but never of signature keys, since a copy would let others sign in your name.

:::check
In mutual TLS, how many parties prove their identity with a certificate?
The word is in the name.
Two, the server and the client.
2|two

:::exercise
A company checks client certificates with `ssl_client_certificate` pointing to the bundle of all public CAs. Why is this wrong?
Who can get a certificate from a public CA?
Anyone in the world who has a client certificate from one of these CAs would be let in. The list must contain only the company's own client CA, and the application should also check which name the certificate carries.

## Installing certificates | installing | Cài đặt chứng chỉ | Standard

You have a certificate, a key and an intermediate. This lecture shows where they go, and how to check your work before your users do.

### Before you install

Three files must fit together. The certificate and the key must contain the same public key:

```bash
openssl x509 -in server.crt -noout -pubkey | openssl sha256
openssl pkey -in server.key -pubout        | openssl sha256   # must print the same hash
openssl verify -CAfile root.crt -untrusted inter.crt server.crt
```

Then build the chain file, **your certificate first**:

```bash
cat server.crt inter.crt > fullchain.pem
```

### Servers

```nginx
server {
    listen 443 ssl;
    server_name www.example.com;
    ssl_certificate     /etc/ssl/fullchain.pem;
    ssl_certificate_key /etc/ssl/server.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
}
```

| Server | Setting | Reload |
|---|---|---|
| nginx | `ssl_certificate` with the full chain | `nginx -t && systemctl reload nginx` |
| Apache | `SSLCertificateFile` with the full chain | `apachectl configtest && systemctl reload apache2` |
| IIS | Import the PFX into the machine store, then choose it in the site's binding | Takes effect at once |
| Tomcat | A PKCS#12 key store in `server.xml` | Restart |
| Kubernetes | `kubectl create secret tls web --cert=fullchain.pem --key=server.key` | Depends on the ingress controller |

A process keeps the old certificate in memory until it reloads. "I replaced the file and the old one is still served" is almost always this.

### Trusting a private root

| System | How to add a root |
|---|---|
| Debian, Ubuntu | Copy to `/usr/local/share/ca-certificates/name.crt`, run `update-ca-certificates` |
| Fedora, RHEL | Copy to `/etc/pki/ca-trust/source/anchors/`, run `update-ca-trust` |
| Windows | `certutil -addstore Root root.crt`, or group policy |
| macOS | Keychain Access, then set it to "Always Trust" |
| Java | `keytool -importcert -cacerts -alias lab -file root.crt` |
| Python `requests` | `REQUESTS_CA_BUNDLE=/path/bundle.pem` |
| Node.js | `NODE_EXTRA_CA_CERTS=/path/root.crt` |

:::warning
Adding a root gives its owner the power to impersonate **every** website to that machine. Never install one that a website or an email asks you to install. Protect the key of your own root accordingly.

### Watch the date

If renewal happens at $\frac23$ of the lifetime $T$, an alarm at $\frac14T$ remaining fires only when automation has already failed, and leaves time to react.

```bash
openssl x509 -in server.crt -noout -enddate
openssl x509 -in server.crt -noout -checkend 604800 && echo "good for 7 more days"
```

:::check
In which order do the certificates go into the chain file? Which one comes first: root, intermediate or leaf?
The server introduces itself first.
The leaf, then the intermediates. The root is normally left out.
leaf

:::exercise
nginx reports `key values mismatch`. What happened, and how do you find the right key?
Compare the public keys.
The certificate belongs to another private key, often because a new key was generated after the CSR. Compare the hash of the public key for each key file on the machine. If none fits, create a new key and CSR and have the certificate reissued.

## Renewal, key rotation and recovery | renewal | Gia hạn, thay khóa và khôi phục | Established

Your CA reports a successful renewal. Monitoring still reports three days to expiry. **Issuance** created a certificate. **Deployment** puts that certificate on every endpoint. Only an observation from the right client tells you which version it receives.

### What changed?

| Operation | What to compare |
|---|---|
| Renew a certificate | Issuer, serial number, fingerprint and validity dates change or need rechecking |
| Rotate a key | The public key changes. Its fingerprint changes even if the names stay the same |
| Change an issuer | The intermediate chain may change. Test a client with a clean trust store |
| Retire a compromised key | Replace the key, request revocation of affected certificates and investigate access |

A certificate fingerprint covers the entire certificate. A public-key fingerprint covers only the encoded public key. If the first changes and the second stays the same, you have evidence of reissuance with the existing key.

### A release with a stopping rule

1. Record the owner, hostnames, client trust stores, current fingerprint and renewal deadline. Include both sides of any [proxy](#proxy).
2. Stage the new leaf, matching private key and intermediates together. Check the [key match](#installing), SAN, dates and purpose before activation.
3. Update one instance. From a representative client verify the served chain, hostname and expected fingerprint. Send a normal application request.
4. Stop if any check fails. For routine renewal you may restore the previous set only if it is still valid, trusted and uncompromised. For key exposure use a fresh key and [revoke](#revocation) the affected certificate.
5. Complete the remaining instances. Alert on failed jobs and on the expiry observed by clients.

### Set a deadline

A 90-day certificate renews on day 60. Detection can take two days and recovery seven. The remaining margin is $90-60-2-7=21$ days. Include weekends and approval delays when you estimate recovery.

:::check
With the same delays, how many days of margin remain if the first attempt is on day 75?
Subtract the wait and both delays from 90.
$90-75-2-7=6$ days.
6

:::exercise
Three machines serve the new fingerprint. A fourth still serves the old one. Should the change be closed?
What would a customer routed to the fourth machine see?
Keep it open. Check that machine’s binding and reload result, confirm the certificate from a fresh connection and repeat the check for every advertised endpoint. Record the evidence before closing.
