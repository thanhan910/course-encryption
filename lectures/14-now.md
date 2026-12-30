# 14. What to do now | The news of December 2026, a plan in the right order, and one last case that needs the whole course

## December 2026: what changed | december | Tháng 12/2026: điều gì đã thay đổi | Current

At the beginning of December 2026, cryptography was suddenly in the general news. If you read the headlines, you could believe that every lock on the internet was open. This lesson sorts it: what is known, what is not known, and what you yourself should check.

### What is known

| Date | What happened |
|---|---|
| 2 December | The American agency NSA urges a much faster change to [post-quantum methods](#mlkem) |
| 3 December | NIST announces that the old methods are to be retired sooner than planned, without giving dates yet |
| 5 December | [OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography/) say that their researchers separately found weaknesses in some of the cryptography that protects the internet |
| December | [Google](https://blog.google/security/keeping-https-connections-safe-in-chrome/) says that Chrome intends to stop trusting certain P-256 keys from 15 March 2027 |

### What is not known

**Which methods are affected.** The two companies do not name them, and they do not publish how the attack works. That is usual: first people change the locks, then the weakness is described. They do say that NIST's new post-quantum standards do not share these weaknesses.

Many press reports suspect [elliptic curves](#curve-crypto) with 256 bits. That is a guess, drawn from which methods the authorities no longer recommend. Nobody official has confirmed it. American authorities also wrote that there is no immediate, widespread danger.

So don't panic, but do plan. The advice was the same before the news, only the time has become shorter.

### What Chrome is actually changing

Suppose Bob reads: "Chrome stops trusting P-256." His shop's key is a P-256 key. Will his shop go dark in March?

Not because of that. Remember the [chain](#chains): the root signs the intermediate, the intermediate signs Bob's certificate. Chrome's change is about the keys of the **certificate authorities**, so the upper two.

```mermaid
flowchart TD
  R["Root<br/>P-256 key? affected"] --> I["Intermediate<br/>P-256 key? affected"]
  I --> L["Bob's certificate<br/>P-256 key? not affected by this rule"]
```

| Where is the P-256 key? | What should Bob do? |
|---|---|
| Only in his own certificate | No deadline from this rule. Google still advises changing it at the next renewal |
| In the intermediate or the root | Get a certificate with a different chain before 15 March 2027 |
| In a [private CA](#ownca) of his company | Not blocked by this rule. Plan the change all the same |

Other companies have their own lists and rules, for example [Microsoft](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md) and [Apple](https://github.com/apple/apple-root-program/blob/main/policy.md).

### Check it yourself

On a computer, click the icon to the left of the address in Chrome, then "Connection is secure", then "Certificate is valid". The [certificate](#certificate) opens. Under "Details" you see the whole chain. Select the *issuer's* certificate, not your own, and export it as a file `issuer.pem`. Then:

```bash
openssl x509 -in issuer.pem -noout -subject -issuer -text
```

Look for the line **Subject Public Key Info**. Below it is the kind of key. `prime256v1` and `NIST CURVE: P-256` are two names for the same curve.

:::warning Two similar lines
`Signature Algorithm` says how the authority *above* signed this certificate. It says nothing about the key *inside*. For this question, only `Subject Public Key Info` counts.

### A second date on the same day

On 15 March 2027, something else changes that is easily confused with it. New public website certificates may then live for at most 100 days, instead of 200 until now. From 15 March 2029 it will be 47 days. This is in the [rules of the CA/Browser Forum](https://cabforum.org/working-groups/server/baseline-requirements/requirements/).

What does that mean for Bob? If his certificate lives for 90 days and he renews after two thirds, he renews every

$$90\cdot\frac23=60\ \text{days}.$$

Nobody does that reliably by hand. This is why [automatic renewal](#renewal) is no longer a luxury.

:::check
Only Bob's own certificate has a P-256 key. The intermediate and the root have RSA keys. Does Chrome's new rule alone make his shop unreachable? Answer yes or no.
Whose keys is the rule about?
No. It concerns the keys of the certificate authorities. Bob should still change his key when he next renews.
no

:::exercise
Bob asks for a new certificate and this time uses a P-384 key. He is relieved. But the intermediate that signed it still has a P-256 key. Is the matter settled?
Draw the chain and mark the keys.
No. Bob changed the bottom key, which was not the problem. The affected key is in the intermediate, and it does not belong to Bob. He has to ask the CA for a certificate from a different chain, or change to another CA.

## Post-quantum certificates | pqcerts | Chứng chỉ hậu lượng tử | Current

The [key exchange](#mlkem) is already protected against quantum computers in many browsers. Certificates are not. Why is that taking so much longer? The answer is surprisingly practical: they would become too heavy.

### Count along

Alice opens Bob's shop. What does the server send her, before the first picture appears? Go through the [TLS conversation](#tls) and count only signatures and public keys:

- Bob's certificate: one key and one signature.
- The intermediate certificate: one key and one signature.
- Two [log receipts](#revocation): two signatures.
- The proof that Bob really has the private key: one signature.

That makes 5 signatures and 2 keys. With elliptic curves, each of these is about 64 bytes, so together less than half a kilobyte. With the smallest version of [ML-DSA](#mldsa), a signature is 2,420 bytes and a key 1,312:

$$5\cdot2420+2\cdot1312=14724\ \text{bytes}$$

That is about thirty times as much, on every new connection. At the start of a connection, a server may send only about 14 kilobytes. Then it must wait for an answer. On a phone with poor reception, Alice feels this waiting.

### Way one: just swap the method

You take the [certificate as you know it](#xfields) and put an ML-DSA key and an ML-DSA signature in it. [RFC 9881](https://www.rfc-editor.org/rfc/rfc9881.html) describes how. You [made one yourself](#mldsa) with OpenSSL.

It is large, but often that doesn't matter: inside a company, between machines in a factory, or for signed software. A megabyte-sized update doesn't notice a few kilobytes.

### Way two: one signature for millions

For the public web, people have thought of something more clever. Imagine a teacher who has to stamp 1,000 school reports. Instead, she writes down the fingerprints of all the reports, combines them in a [hash tree](#hashsignatures), and stamps only the top value. Whoever has a report shows the way from it to the top.

This is how a **Merkle tree certificate** works. The CA puts millions of certificates in one tree and signs only the top. The browser fetches these tops in the background, long before Alice opens a page. Then the server only needs to send the way up.

```mermaid
flowchart TD
  CA["CA signs the top of the tree"] --> B["Browser: already knows the top"]
  CA --> S["Bob's server: gets its way up"]
  S -->|"certificate and way up"| B
```

How long is this way? In a tree with $2^{22}$ leaves, about 4 million, there are 22 neighbours of 32 bytes each:

$$22\cdot32=704\ \text{bytes}$$

One large signature has become less than one kilobyte.

:::claim Where things stand, December 2026
Trials are running. Google writes that Chrome will support Merkle tree certificates and that the first authorities are to offer them early in 2027. Until then, no website needs to do anything for this. A normal certificate with ML-DSA is not accepted by browsers.

### What Bob can already do

1. **Renew automatically.** Whoever changes certificates every two months without effort can also change the method without effort.
2. **Practise.** With your [own CA](#ownca) and ML-DSA, you see what breaks: an old device, a database field that is too short.
3. **Think of the roots.** Devices that rarely go online need the new root *before* the old one is switched off.

:::check
A hash tree has $2^{20}$ certificates. Each hash value is 32 bytes long. How many bytes is the way to the top?
One neighbour per level, so 20.
$20\cdot32=640$ bytes.
640

:::exercise
Why is it acceptable that the certificates come later than the key exchange?
What can Eve do with a recording from today, once she has a quantum computer?
She can decrypt a recording if the key exchange was old. So that must be protected *before* the quantum computer comes. With a certificate, there is nothing to catch up on: Alice checks it now, at the moment of the connection. A forgery ten years later doesn't change today. But "later" must not become "too late", because exchanging roots and devices takes years.

## A migration plan | migration | Kế hoạch chuyển đổi | Current

You want to move house. You don't begin by carrying the first box out of the door. First you go through the rooms and see what there is. Changing the cryptography of a company, or of your own small server, is the same.

### The order

```mermaid
flowchart TD
  A["1. Make a list"] --> B["2. Update everything"]
  B --> C["3. Change the key exchange"]
  C --> D["4. Automate certificates"]
  D --> E["5. Long-lived signatures"]
  E --> F["6. The rest"]
```

Why this order? At the top is what protects most for the least work.

**1. Make a list.** Which programs encrypt or sign something? For each one, write down: method, key length, where the key is, who is responsible, how long the data must stay secret. In companies, a list like this in a form that machines can read is called a **CBOM**, a parts list for cryptography.

**2. Update everything.** New versions often bring the new methods along. OpenSSL has had ML-KEM, ML-DSA and SLH-DSA since version 3.5. OpenSSH has used a mixed key exchange by itself since version 10.

**3. Change the key exchange.** This stops Eve's [collecting for later](#threat). For the web server nginx, it is two lines:

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

The second line is a wish list. First comes the mix of old and new. If a visitor's browser doesn't know it, they take the next one. So nobody is locked out, but such a visitor doesn't have the new protection either. It needs an nginx that was built with OpenSSL 3.5 or later. Try it on a test server first.

**4. Automate certificates.** Best done well before the [47 days](#december) of March 2029.

**5. Long-lived signatures.** The car, the satellite, the electricity meter: how do they get a new key when the old one is no longer good? Whoever builds such devices must plan the way today.

**6. The rest.** Much is in programs you have bought. Ask the makers for a date, in writing.

### What first? Calculate

In step 1, perhaps 200 systems came together. You can't do them all at once. [Mosca's rule](#threat) helps: $x$ years the data must stay secret, plus $y$ years for the change, minus $z$ years until the quantum computer. The larger the result, the more urgent.

Take a hospital archive. The files must stay secret for 30 years, the change takes 5, and we carefully assume 8 years until the quantum computer: $30+5-8=27$. Late by 27 years! A web shop with $x=1$ and $y=1$: $1+1-8=-6$. There is still time.

```python
systems = {"patient VPN": (25, 3), "web shop": (1, 1), "archive": (30, 5), "chat": (5, 2)}
z = 8  # a cautious guess: years until a quantum computer
late = sorted(((x + y - z, name) for name, (x, y) in systems.items()), reverse=True)
print(late)  # [(27, 'archive'), (20, 'patient VPN'), (-1, 'chat'), (-6, 'web shop')]
```

### More important than any method

[SIKE](#otherpqc) looked good for ten years and fell in an hour. This can happen again. So the best result of a move is not "we now have ML-KEM", but "**we can change within a few weeks**". This is called *crypto agility*. In practice: the method is in a settings file and not deep in the program. And once a year you practise the change, like a fire drill.

### And at home?

- Keep your browser, phone and messenger up to date. Most of the protection comes with the updates, without you doing anything.
- If you have a server of your own: steps 2, 3 and 4.
- Don't buy anything that is called "quantum-safe" but doesn't say which standard it uses.

:::check
Data must stay secret for 10 years, the change takes 4 years, the quantum computer comes in 9 years. By how many years are you late?
$x+y-z$.
$10+4-9=5$.
5

:::exercise
The boss says: "We'll begin with the certificates of our website. That's what everyone sees." What do you suggest instead?
Which attack can already begin today?
Eve can record today and read later. Only the key exchange helps against that. So first change the key exchange, where secrets with a long life travel. For the certificates, it is enough for now to check whether a [P-256 key of a CA](#december) is in the chain and to automate renewal.

## Pilot a post-quantum migration | rollout | Thử nghiệm chuyển đổi hậu lượng tử | Established

Bob has entered the two lines from the [last lesson](#migration). He proudly writes on his page: "Our shop is now quantum-safe!" Is that true? In this lesson you learn to check such a sentence.

### There are two connections

Like many shops, Bob's has a server at the front that receives the visitors, the [proxy](#proxy). Behind it is the actual shop. So Alice's order travels twice:

```mermaid
flowchart TD
  A["Alice's browser"] -->|"connection 1"| P["Proxy"]
  P -->|"connection 2"| S["Shop server"]
```

Bob changed connection 1. He looks at what is really being used on both:

| Job | Connection 1 | Connection 2 |
|---|---|---|
| Agree on a key | X25519MLKEM768 | X25519 |
| Prove who you are | ECDSA | ECDSA |
| Lock the data | AES-128-GCM | AES-128-GCM |

Read it line by line.

- **Agree on a key:** the first connection is protected against later decryption. The second is not. If Eve sits between the proxy and the shop, for example in a rented data centre, she can still collect.
- **Prove who you are:** still old on both. As you know from [post-quantum certificates](#pqcerts), that can't yet be done otherwise on the public web, and it is not urgent today.
- **Lock the data:** fine. [Grover](#grover) is not a practical danger for AES.

An honest sentence would be: "The connection between your browser and our front server uses a key exchange that is also protected against quantum computers." Less catchy, but true.

:::note
The new methods divide the work: [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) agrees on keys, [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) signs. Whoever has one doesn't automatically have the other.

### Small first, then for everyone

Bob doesn't switch it on for everyone at once. He begins with a small part of the visitors and counts for a day:

- 500 connections succeeded. 480 of them used the new mix.
- 12 connections failed.

The share of the new mix among the successful ones is

$$\frac{480}{500}=96\%.$$

That sounds great. But the 12 failures are not in this number at all! Altogether there were 512 attempts, and $12/512$, a good 2 percent, saw an error message. Is that a lot? Bob can only say if he knows how many failed *before*. If it was also 12, the change isn't to blame. If it was 0, he has just locked customers out. The cause is often an old device in between that can't cope with the larger first packet.

### Before you begin

Write down two things while everybody is still calm:

1. **When do we stop?** For example: as soon as more than 1 percent more connections fail than before.
2. **How do we go back?** Try the way back once. It must never consist of switching off the certificate check.

:::check
500 connections succeeded, 480 of them with the new mix. How many succeeded without it?
Subtract.
$500-480=20$. Their browsers don't know the mix and took the next method on the wish list.
20

:::exercise
A screen in the office shows: "100% of successful connections use the new key exchange." What do you still not know?
What does the word "successful" leave out? And how many connections does an order travel over?
How many attempts failed. If all the old devices were locked out, 100% of the rest is easily reached. You also don't know anything about the second connection behind the proxy, about the signatures, or about whether the orders are then stored encrypted.

## Which cryptography should I use? | choose | Tôi nên dùng mật mã nào? | Current

Now you know a great many methods. In everyday life, you usually have just one question: "I want to do *this*. What do I take?" Here is the answer on one page. Each task leads back to the lesson that gives the reasons.

### By task

| I want to … | Take | Rather not |
|---|---|---|
| [encrypt data](#aead) | AES-256-GCM, ChaCha20-Poly1305 | ECB, RC4, 3DES |
| [encrypt a disk](#specialised) | BitLocker, FileVault, LUKS | something home-made |
| [send someone a file](#hybrid) | `age`, OpenPGP, S/MIME | an old ZIP with a password |
| [run a website](#tls) | TLS 1.3, automatic certificate | TLS 1.0 and 1.1 |
| [agree on a key](#mlkem) | X25519MLKEM768 | RSA for sending keys |
| [have a server key](#curve-crypto) | ECDSA P-384, RSA-3072 | RSA-1024, new P-256 keys |
| [log in with SSH](#signatures) | Ed25519, RSA-3072 | DSA, RSA-1024 |
| [sign for decades](#hashsignatures) | SLH-DSA, LMS, ML-DSA-87 | anything with SHA-1 |
| [compare files](#hashes) | SHA-256, SHA-384 | MD5, SHA-1 |
| [protect a message from changes](#macs) | HMAC-SHA-256 | a hash with the key in front |
| [store passwords](#passwords) | Argon2id, scrypt, bcrypt | SHA-256 and any other fast hash |
| [get random numbers](#randomness) | the operating system | `random()`, the clock |

This is the state of December 2026. "Rather not" doesn't always mean "broken". For P-256 and Ed25519, look now and then at [what is new](#december).

### Six rules that live longer than any table

1. **Don't invent anything yourself.** Take a well-known library that asks you as few questions as possible, for example libsodium or Tink.
2. **Always lock and seal.** Encryption without protection against changes is a mistake. [Modes](#modes) showed why.
3. **Never use a nonce twice** with the same key.
4. **Keys don't belong in the program text.** It is copied, sent and published.
5. **Automate certificates** and have yourself warned before they expire.
6. **Plan so that you can change.**

### How long must a key be?

The security of a method is measured by how many attempts the best known attack needs. "128 bits" means about $2^{128}$ attempts. Different locks need keys of different lengths for that:

| Security | RSA | Curve or hash |
|---|---|---|
| 112 bits | 2048 | 224 |
| 128 bits | 3072 | 256 |
| 192 bits | 7680 | 384 |
| 256 bits | 15360 | 512 |

With AES it is simple: AES-128 has 128 bits of security, AES-256 has 256.

Why does a hash need twice as many? Because of the [birthday surprise](#birthday). Two equal values among $n$-bit fingerprints already turn up after about $2^{n/2}$ attempts, so there remains

$$\text{security}=\frac n2.$$

With curves there is a similar shortcut. And RSA needs so much more because [factoring](#factoring) is far quicker than trying everything.

:::warning
This table is about ordinary computers and publicly known attacks. Against [Shor](#shor), neither RSA nor curves help, no matter how long the key is.

:::check
You want 192 bits of security against two files with the same fingerprint. How many bits long must the hash be?
Twice as long.
$2\cdot192=384$, so SHA-384.
384|SHA-384

:::exercise
In a plan you read: "The data are encrypted with RSA-4096 in ECB mode. We make the key from the password with SHA-256." What is wrong here?
Go through it word by word. There are at least four mistakes.
First, RSA is not made for large amounts of data, only for small things like a key. Second, ECB reveals patterns. Third, SHA-256 is much too fast for passwords, so Eve can try billions of them per second, and a salt is missing too. Fourth, nothing protects the data from changes. Besides, an RSA key consists of primes and doesn't simply come out of a hash. Better: Argon2id with a salt makes a 256-bit key from the password, and AES-256-GCM encrypts with a new nonce each time.

## Capstone: a complete diagnosis | capstone | Tổng kết: một ca chẩn đoán hoàn chỉnh | Established

One last case. You have everything you need. After each question, stop for a moment and answer it yourself before you read on.

### Monday, 9 a.m.

Bob calls. "The shop is broken! Or not. I can open it in Chrome. But customers with our app see a certificate error, and so does the program of our delivery company."

You ask: "Did anything change?" Bob thinks. "On Friday a colleague renewed the certificate. By hand."

**What do you suspect?**

Browsers work, programs don't. You know this pattern from the [method](#method). Often an [intermediate certificate](#chains) is missing. Browsers can frequently get it for themselves or still have it from earlier. Programs usually can't. But so far this is only a suspicion.

### Ask the server

You call `openssl s_client`, as in [the lesson on commands](#commands), and see:

```text
Certificate chain
 0 s:CN = shop.example.com
   i:CN = Example Intermediate R4
   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256
Verify return code: 21 (unable to verify the first certificate)
```

**What do you see?**

`s` is the subject, `i` is the issuer. Number 0 is Bob's certificate. It was signed by "Example Intermediate R4". Then there ought to be a number 1, namely exactly this intermediate. There is none. The program doesn't know who R4 is and can't get to a root. The suspicion is confirmed.

### Repair it

On Friday, the colleague installed only the new certificate and forgot the intermediate. The two belong in one file, Bob's own first:

```bash
cat server.crt inter.crt > fullchain.candidate.pem
```

"Candidate" is in the name on purpose. First test it as in [Installing](#installing), then put it in the place of the old file, then have the server read it again. Keep the old file in case something goes wrong.

### Check whether it worked

**How do you check?** Not with Chrome! It worked before, so it proves nothing. Ask again with `openssl s_client`. Now there should be a number 1 and `Verify return code: 0 (ok)`. Then have the app try it. And if Bob has several servers, ask each one.

### So that it doesn't happen again

Bob says: "My colleague will be more careful next time." Work it out for him. Even a careful person makes a mistake in one of 20 cases, so 5%. With one renewal a month, the chance that *all twelve* go well is $0.95^{12}\approx0.54$. So the chance of at least one failure in the year, by the [detour over the opposite](#probability), is

$$1-0.95^{12}\approx46\%.$$

Almost a coin toss. It is not the colleague who needs to be better but the procedure:

```mermaid
flowchart TD
  A["Renews itself"] --> B["Installs the whole chain"]
  B --> C["Server reads it again"]
  C --> D["Test from outside, without a browser"]
  D --> E["Message if something is wrong"]
```

### While you're there

Three more looks, one minute each: is there a [P-256 key in a CA](#december) of the chain? Does the server offer [X25519MLKEM768](#mlkem)? Who may read the file with the [private key](#installing)?

### Where you now stand

You began with 13 tiles that refuse to form a rectangle. That gave you the primes. On clocks, you found calculations that are easy forwards and hopeless backwards. From them came locks that anyone can close and only one person can open, and signatures that anyone can check and only one person can make.

Then came the question of whose key this actually is, and with it certificates. TLS puts everything together in a fraction of a second, every time you open a page. And you know why the foundation is being replaced at the moment, while the house is lived in.

The next time a padlock is missing somewhere, you won't see a riddle but a chain that you can follow link by link.

:::check
What was missing from the server's answer in this case?
Look at who signed number 0.
The intermediate certificate, here "Example Intermediate R4".
intermediate|the intermediate|intermediate certificate|the intermediate certificate|inter.crt|Example Intermediate R4

:::exercise
Your grandmother asks what actually happens when she opens her bank's page. Explain it to her in five sentences.
Use the words name, key, stamp and secret.
For example: "Your phone calls the bank by its name and gets a lock from it, together with a stamp from an office that your phone trusts. It checks whether the stamp is genuine, whether the name is right and whether it is still valid. Then the bank proves that it really has the key to this lock. At the same time, the two agree on a secret that nobody who is listening can work out. From then on, everything is locked with this secret, and if anyone changes something on the way, your phone notices." If you can say this in your own words, you have understood the course.
