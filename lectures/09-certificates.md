# 9. Certificates | What a certificate is, what is inside, who vouches for it, and how to get, install and renew one

## What is a certificate? | certificate | Chứng chỉ là gì | Established

Alice opens Bob's shop in her browser. Bob's server sends its public key. Alice's browser could now [agree on a secret](#keyexchange) and encrypt everything perfectly. There is only one problem, and we have met it again and again: is this Bob's key, or Eve's?

A public key is just a long number. It does not say whose it is. Somebody has to tell Alice, somebody she already trusts.

### How you solve this in daily life

At the airport, an officer wants to know who you are. You could say it, but anyone could. So you show a passport. The officer has never seen you before. But they know the state that issued it, and they can check that the passport is genuine.

A certificate is a passport for a public key.

| Passport | Certificate |
|---|---|
| Your photo | A public key |
| Your name | A name, such as `shop.example.com` |
| Valid until | Valid until |
| Issued by a state | Issued by a **certificate authority** (CA) |
| Hologram against forgery | [Digital signature](#signatures) of the CA |

:::definition Certificate
A **certificate** is a signed statement: "This public key belongs to this name." A certificate authority signs it. Anyone who knows the authority's public key can check it.

In symbols, where $\|$ means "followed by":

$$\begin{gathered}\text{certificate}=\\\text{statement}\ \|\ \text{signature on the statement}\end{gathered}$$

If Eve changes a single letter, the signature no longer fits. And she cannot make a new signature, because she lacks the private key of the authority.

### Copying does not help

A certificate is public. Bob's server gives it to every visitor. Can Eve simply copy it and show it herself?

At the airport, a stolen passport fails because of the photo: the face does not match. With certificates, the *private key* takes the place of the face. Alice's browser says: "Sign this fresh message for me." Only Bob's server can do that. Eve has the certificate but not the private key that goes with it.

So the browser asks three questions:

```mermaid
flowchart TD
  A["Bob's server shows a certificate"] --> B{"Signed by an authority I trust?"}
  B -->|yes| C{"For this name, and still valid?"}
  C -->|yes| D{"Can the server sign with the matching private key?"}
  D -->|yes| E["This really is shop.example.com"]
  B -->|no| X["Warning"]
  C -->|no| X
  D -->|no| X
```

All three must be answered with yes. Almost every certificate error you will ever see is a "no" to one of them.

### What a certificate does not promise

**It does not say that Bob is honest.** It says that you are talking to the owner of `shop.example.com`. A fraudster can register the name `my-bank-login.example` and get a perfectly valid certificate for it. That is why you must read the name in the address bar.

**It does not encrypt anything.** It only proves who is there. The encryption keys come from the [key exchange](#keyexchange). How both work together is shown in the lesson on [TLS](#tls).

### Have a look

Click the symbol to the left of the address of any website, and then on the information about the connection. Your browser will show you the certificate: the name, the authority, the dates. In the next lesson we go through the fields.

:::check
Is Bob's private key inside his certificate? Answer yes or no.
Who gets to see the certificate?
No. Every visitor receives the certificate. The private key stays on Bob's server.
no

:::exercise
Eve copies the certificate of your bank and installs it on her own server. She also manages to redirect you there. Which of the three questions protects you?
Go through them one by one.
The third. The certificate is genuine, and the name fits. But the browser asks for a fresh signature, and without the bank's private key, Eve cannot produce one. The connection is broken off.

## The fields of an X.509 certificate | xfields | Các trường của chứng chỉ X.509 | Standard

A passport looks alike everywhere, so that any officer in the world can read it. The same is true of certificates for websites. The agreed form is called **X.509**. It dates from 1988, from the world of telephone companies, and that explains some of its odd corners.

### What is written in it

This is what Bob's certificate might contain:

| Field | Example | What it says |
|---|---|---|
| Subject | `CN = shop.example.com` | Whose key it is |
| Issuer | `CN = Example CA` | Who signed |
| Not Before, Not After | 1 March to 29 May | When it is valid, in world time (UTC) |
| Public key | P-384, a long number | What it is all about |
| Serial number | `67:4c:93:…` | A number by which the CA finds it again |
| Extensions | several | The fine print, see below |
| Signature | a long number | Covers everything above |

With this command you can see it for any certificate file:

```bash
openssl x509 -in server.crt -noout -text
```

### The fine print

In 1988, nobody thought of websites. Later, important things had to be added, and they went into **extensions**. Four of them decide whether a certificate works:

**Subject Alternative Name (SAN): for which names?** This is the list the browser really looks at. It ignores the name in the Subject field. If the address is not in the SAN list, there is an error, whatever else the certificate says.

**Basic Constraints: may it sign others?** For Bob it says `CA:FALSE`. Without this line, Bob could use his certificate to issue one for `google.com`. Early versions of Internet Explorer and of the iPhone forgot to check it, and exactly that was possible.

**Key Usage and Extended Key Usage: for what purpose?** `serverAuth` means "to identify a website", `clientAuth` "to identify a visitor", `codeSigning` "to sign programs".

**Authority Information Access and CRL Distribution Points: where to ask?** These are web addresses where one can find the issuer's certificate and learn whether this certificate has been [declared invalid](#revocation).

An extension can be marked "critical". That means: if you do not understand this, you must reject the certificate.

### Names with a star

Bob also has `mail.example.com` and `blog.example.com`. He can list all the names. Or he uses a **wildcard**: `*.example.com`. The star stands for exactly one part of the name, at the very front.

```lab
san
```

Test these addresses one after another: `api.example.com`, `example.com`, `api.eu.example.com`. Why does the last one fail? Because the star would have to stand for two parts, `api` and `eu`. Now remove `example.com` from the list of names and test it again.

### The fingerprint is not inside

Certificate viewers also show a **fingerprint**. That is the [hash](#hashes) of the whole certificate, calculated by the viewer. With SHA-256, it has $256/8=32$ bytes. It is useful for checking whether two certificates are the same one.

:::check
Is `example.com` covered by `*.example.com`? Answer yes or no.
The star stands for exactly one part. Is there one here?
No. That is why most certificates contain both names.
no

:::exercise
A certificate has the right name and the right date, and a trusted CA signed it. Under Extended Key Usage, it only says `clientAuth`. Somebody installs it on a website. What happens?
What is the certificate allowed to be used for?
The browser refuses. It requires `serverAuth`. The certificate is like a driving licence at a passport check: genuine, but not meant for this.

## ASN.1 and DER, byte by byte | der | ASN.1 và DER, từng byte một | Standard

A signature covers exact bytes. If the CA's program writes the date in one way and Alice's browser reads and rewrites it slightly differently, the signature no longer fits, although both mean the same. So there has to be exactly **one** way of turning a certificate into bytes. You will understand it after a few minutes, and then you can read a certificate with the naked eye.

### Boxes with labels

The rule is called **DER**. Everything is packed into boxes, and each box has three parts:

1. A **tag**: one byte that says what is inside.
2. A **length**: how many bytes the content has.
3. The **content** itself.

Take the bytes `02 01 05`. The tag `02` means whole number. The length `01` means one byte follows. The content is `05`. So this box says: the number 5.

A second box: `0c 02 68 69`. The tag `0c` means text. Length 2. The content is `68 69`, and in [UTF-8](#bits) that is "hi".

Boxes can contain boxes. The tag `30` means "a sequence of things". Let us pack both boxes into one:

`30 07 02 01 05 0c 02 68 69`

The 7 is the length of everything inside, $3+4$ bytes. A whole certificate is one big box with boxes in boxes.

| Tag | Content |
|---|---|
| `02` | A whole number |
| `03`, `04` | Raw bits or bytes |
| `06` | The identifier of a thing, see below |
| `0c`, `13` | Text |
| `17` | A point in time |
| `30`, `31` | A box with further boxes |

### Long contents

One byte for the length is not enough for more than 127. Then the first byte says how many length bytes follow. `82` means "the next two bytes are the length". A certificate may start with `30 82 02 5d`: a sequence whose length is $\texttt{025d}$ in hex, $2\cdot256+93=605$ bytes.

By the way, the bytes `30 82` turn into the letters `MII` or `MIH` or similar in [Base64](#bits). That is why nearly all certificate files begin with `MI`.

### Walk through a real one

This is a genuine certificate, made for this course. Go through it with the slider.

```lab
der
```

Element 1 is the big outer box. Look for these: the serial number (a whole number), the name `www.example.test` (text), and two points in time. The text "2.5.4.3 = commonName" announces that a name follows.

### Numbers for things

What is that 2.5.4.3? Every algorithm and every kind of field has a worldwide number, an **object identifier** or OID. It works like an address: first the country, then the city, then the street. So nobody has to argue about spelling or language.

In bytes, 2.5.4.3 is written `55 04 03`. The first two numbers share a byte: $2\cdot40+5=85$, and that is 55 in hex. Numbers over 127 take several bytes. The program shows how:

```python
def oid(content):
    parts, n = [content[0] // 40, content[0] % 40], 0
    for byte in content[1:]:
        n = n * 128 + (byte & 127)
        if byte < 128:  # the last byte of this number
            parts.append(n)
            n = 0
    return ".".join(map(str, parts))

print(oid(bytes.fromhex("550403")))  # 2.5.4.3
print(oid(bytes.fromhex("2a8648ce3d040303")))  # 1.2.840.10045.4.3.3
```

The second one means "ECDSA with SHA-384". For your own files, OpenSSL lists all the boxes:

```bash
openssl asn1parse -in server.crt -i
```

You will also read the term **ASN.1**. That is the language for the blueprint: "a certificate consists of these three boxes in this order". DER is the rule for turning it into bytes.

:::check
A box starts with `04 20`. How many bytes of content follow? Give the answer in decimal.
`20` is hexadecimal.
$2\cdot16=32$ bytes. That could be a 256-bit key.
32

:::exercise
Suppose a program is generous and also accepts the length 5 written as `82 00 05`. What could go wrong?
Think of two programs that read the same bytes, or of the same certificate written in two ways.
There would then be several byte forms of the same certificate, each with a different fingerprint. A block list by fingerprint could be evaded. It gets worse when two programs read different contents out of the same bytes. In 2014, sloppy reading of such lengths allowed forged RSA signatures. That is why DER permits exactly one form.

## File formats | formats | Định dạng tệp | Standard

Bob has bought a certificate and receives an e-mail with attachments: `shop.crt`, `shop.p7b`, `ca-bundle.pem`. His web server asks for a `.pfx`. Half of all trouble with certificates looks like this. The good news: there are only a handful of formats, and they mostly contain the same thing in different wrapping.

### The two basic forms

**DER** is the pure form, the boxes from the [last lesson](#der). To the eye, it is unreadable binary data.

**PEM** is the same in text form: the DER bytes in [Base64](#bits), between two marker lines. That way, a certificate can be copied and pasted.

```text
-----BEGIN CERTIFICATE-----
MIICXTCCAeOgAwIBAgIUZ0yTqIGwMnUpU/SVuuFXeddg4RswCgYIKoZIzj0EAwMw
...
-----END CERTIFICATE-----
```

A PEM file can contain several things one after the other. The first line of each block tells you what it is:

| After `BEGIN` it says | It is | Secret? |
|---|---|---|
| `CERTIFICATE` | A certificate | No |
| `CERTIFICATE REQUEST` | An [application](#issuing) for one | No |
| `PUBLIC KEY` | Just a public key | No |
| `PRIVATE KEY` | A private key | **Yes** |
| `ENCRYPTED PRIVATE KEY` | A private key with a password | **Yes** |
| `RSA PRIVATE KEY`, `EC PRIVATE KEY` | Private keys, older form | **Yes** |
| `OPENSSH PRIVATE KEY` | A private key for SSH | **Yes** |

If you see the word PRIVATE, do not send the file to anyone.

### The packages

Sometimes you want to move several things in one file.

- **PKCS#12**, also called **PFX** (`.p12`, `.pfx`): certificate, private key and intermediates in one file, protected by a password. Windows likes it.
- **PKCS#7** (`.p7b`): only certificates, *never* a private key.
- **JKS** (`.jks`): an old package used only by Java. New Java versions use PKCS#12.

### The file ending is not reliable

`.crt` and `.cer` can be PEM or DER. Open the file in a text editor. If you see `-----BEGIN`, it is PEM. If you see gibberish, it is probably DER or PKCS#12.

Who wants what?

| Program | Wants |
|---|---|
| nginx, Apache, HAProxy, Kubernetes | PEM |
| Windows, IIS, Azure | PFX |
| Java, Tomcat | PKCS#12 or JKS |

### Converting

OpenSSL turns everything into everything. You do not need to learn these lines by heart. Come back when you need one.

```bash
# DER to PEM, and back
openssl x509 -inform DER -in a.cer -out a.pem
openssl x509 -in a.pem -outform DER -out a.der

# PEM files into one PFX for Windows
openssl pkcs12 -export -in server.crt -inkey server.key -certfile inter.crt -out site.pfx

# Unpack a PFX, or a P7B
openssl pkcs12 -in site.pfx -out all.pem
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem
```

If an old Windows version refuses the PFX, add `-legacy` to the third command. New OpenSSL versions use an encryption that old Windows versions do not know.

:::check
A DER certificate has 1,200 bytes. Base64 turns every 3 bytes into 4 characters. How many characters is that, without marker lines and line breaks?
How many groups of three are there?
400 groups with 4 characters each. $400\cdot4=1600$.
1600

:::exercise
A colleague sends you `site.p7b` and writes: "The private key is in there." How do you know that this is wrong? What do you ask for?
What can a P7B contain?
Only certificates. The private key is still on the computer where the application was created. You could ask for a PFX, with the password sent separately. Better: create a new key on the new server and have a new certificate issued for it. Then no private key has to travel at all.

## Chains and trust stores | chains | Chuỗi và kho tin cậy | Standard

A certificate is a passport for a key, and an authority signs it. But how does Alice's browser know that authority? It needs the authority's public key. And where does it get *that*?

The question cannot go on for ever. Somewhere there has to be a start that you simply trust.

### The list in your device

The start is already on your phone. The maker put a list of about 150 authorities on it, each with its public key. This list is called the **trust store**. Its entries are called **root certificates**.

Who gets onto the list? The authorities have to follow strict rules and be audited every year. Anyone who breaks the rules is removed, and that has happened to large companies.

### Why there is a step in between

A root key is terribly valuable. Whoever steals it can issue certificates for the whole world, and to replace it, all devices in the world would have to be updated. So it lies in a vault, on a computer without a network connection.

For daily work, the root signs a second certificate, an **intermediate**. Its key does the routine work. If it is stolen, it is declared invalid and the root signs a new one. Bob's certificate at the end is called the **leaf**.

```mermaid
flowchart TD
  R["Root: on your device, key in a vault"] -->|signs| I["Intermediate: sent by Bob's server"]
  I -->|signs| L["shop.example.com: sent by Bob's server"]
```

:::definition Certificate chain
A chain leads from the leaf through one or more intermediates to a root. Every certificate is checked with the public key of the next one above. The root is not checked. It is trusted because it is in the trust store.

### Climbing the chain

Alice's browser starts at the bottom:

1. The leaf says "issued by Intermediate X". Bob's server has sent X along. Does X's public key fit the signature on the leaf? Yes.
2. X says "issued by Root Y". Is Y in my trust store? Yes. Does Y's public key fit the signature on X? Yes.
3. At every step: is it valid today? Is the intermediate allowed to sign, with `CA:TRUE`? Has it been declared invalid?

With $n$ intermediates, that is $n+1$ signatures to check.

### The most common mistake of all

Bob's server must send the leaf **and the intermediate**. If the intermediate is missing, there is a hole in the chain. The root does not need to be sent: Alice either has it or does not trust it anyway.

```lab
chain
```

Go through all the cases. Pay special attention to "The intermediate is not sent". Many browsers know common intermediates or fetch the missing one. Then the website works in the browser, and an app or a program on a server fails. Bob says "It works for me!" and is wrong.

### Not every program uses the same list

| Trust store | Used by |
|---|---|
| Windows, Apple | Most programs on these systems |
| Chrome Root Store | Chrome |
| Mozilla | Firefox and most Linux systems |
| Java `cacerts` | Java programs |
| `certifi` | Many Python programs |

If your company has its own authority and its root is installed in Windows, then Java and Python still know nothing about it. This explains a large part of all cases of "works in the browser, fails in the program".

There can also be two valid ways up. If a root is new and old devices do not know it yet, an old root signs its key as well. This is called a **cross-certificate**. Then different devices take different ways, and one of them can be broken while the other works.

:::check
A chain consists of a leaf, two intermediates and a root. How many certificates should Bob's server send?
Which one does Alice already have?
The leaf and both intermediates, so 3.
3

:::exercise
A root certificate is signed with its own key. What does this signature prove?
Could you make such a certificate for the name "Best Root CA of the World"?
Almost nothing. Anyone can create a certificate with any name and sign it themselves. The signature only shows that the maker had the private key. A root is trusted because it is on the list in your device, and for no other reason.

## Types of certificates | certtypes | Các loại chứng chỉ | Standard

"What type of certificate do I need?" Ask three people and you will get three answers: "a wildcard", "an EV", "a client certificate". All three can be right, because they answer different questions. It is like asking what type of car it is: red, electric, or a van?

Here are the questions, one by one.

### Question 1: Where in the chain?

Root, intermediate or leaf. We have [just seen that](#chains). When people say "I need a certificate", they mean a leaf.

### Question 2: What for?

| Type | Belongs to | Used for |
|---|---|---|
| TLS server | A website | The padlock in the browser |
| TLS client | A person, device or program | Logging in without a password |
| Code signing | A software company | Programs, apps, drivers |
| E-mail (S/MIME) | An e-mail address | Signed and encrypted mail |
| Document signing | A person or company | Signed PDF files |
| Time stamping | A time service | Proof of when something was signed |

The purpose is written in the certificate, in [Extended Key Usage](#xfields). You cannot use one for another.

### Question 3: How carefully was the owner checked?

- **DV**, domain validation: a program checks that you control the domain. It takes seconds and is often free.
- **OV**, organisation validation: a person also checks that the company exists.
- **EV**, extended validation: more documents, more checks, more money.

And now the important part: **the encryption is exactly the same for all three.** The difference is only what is written in the certificate about the owner. Browsers used to show the company name in green for EV. They stopped in 2019, because hardly anyone noticed it. For almost every website, DV is the right choice.

### Question 4: How many names?

One name, a list of names, or a wildcard such as `*.example.com`. The wildcard is convenient, but often the same private key then lies on many servers. If one is broken into, all are affected. If each of $n$ servers is broken into with a small probability $p$, the key gets out with a probability of about $n\cdot p$.

### Question 5: Who is supposed to trust it?

- **Public**: issued by a CA that is in every browser. For everything that strangers visit.
- **Private**: issued by your own CA. Only devices on which you have installed its root trust it. For company servers with names such as `db.internal`, this is the only way, because public CAs may not issue for such names.
- **Self-signed**: signed with its own key, without a CA. For a test on your own computer. Every visitor gets a warning.

### Question 6: Which kind of key?

RSA or an [elliptic curve](#curve-crypto) today, soon also [ML-DSA](#pqcerts) against quantum computers. The key inside and the signature on it may be of different kinds.

### The questions put together

Bob's shop: a leaf, for a TLS server, DV, for two names, public, with a curve key. That is one certificate, and all the terms fit at once.

:::check
Which protects best against eavesdropping: DV, OV, EV, or are they the same?
What was checked more carefully, the encryption or the owner?
They are the same. Only the check of the owner differs.
same|the same

:::exercise
A salesperson tells Bob: "With our EV certificate for 400 dollars, your customers' data is better encrypted than with the free one." What does Bob answer?
Where does the encryption come from?
From the key exchange and AES, and that has nothing to do with the type of certificate. EV documents that somebody checked Bob's company papers. Customers hardly see that. If it matters to a business partner, it can be worth the money. It does not make the encryption better.

## Certificates that are not X.509 | beyondx | Chứng chỉ không theo X.509 | Standard

Do all certificates have the X.509 format? **No.** All certificates for websites do. But the idea, "someone signs the statement that this key belongs to this name", also exists in other forms. You carry some of them in your pocket.

| Format | Who signs | Where |
|---|---|---|
| X.509 | A CA | Web, e-mail, programs, VPN |
| OpenPGP | Any user | Encrypted e-mail, Linux software |
| SSH certificates | Your own SSH CA | Logging in to servers |
| CVC | States | Readers for passports |
| EMV | Card company, then bank | The chip on your bank card |
| IEEE 1609.2 | Vehicle authorities | Cars that warn each other |
| Merkle tree certificates | A CA, for many at once | Planned for the [web after quantum computers](#pqcerts) |

Two of them are worth a closer look, because they show different answers to the question "whom do I trust?"

### OpenPGP: friends instead of authorities

There is no authority here. Alice meets Bob, compares his key with him, and signs it. Carol does not know Bob, but she knows Alice and trusts her judgement. So Carol accepts Bob's key. This is called the **web of trust**.

It is a beautiful idea: no central power. In practice, it demands a lot of its users, and most people never managed it.

### SSH certificates: an authority of your own

Bob now has 50 employees and 200 servers. To log in with [SSH](#families), the usual way is to store each employee's public key on each server. That makes $50\cdot200=10000$ entries. If somebody leaves, 200 lists have to be changed.

With certificates, it is easier. Bob creates one SSH CA. Each server gets a single line: "trust whatever this CA has signed". Every morning, employees receive a certificate that is valid for 8 hours. If someone leaves, they simply get no new one.

You can try this in an empty folder. Nothing on your system changes:

```bash
umask 077
ssh-keygen -t ed25519 -f ssh_ca
ssh-keygen -t ed25519 -f alice
ssh-keygen -s ssh_ca -I alice -n alice -V +8h alice.pub
ssh-keygen -L -f alice-cert.pub
```

Line 2 makes the CA, line 3 Alice's key. Line 4 signs Alice's key for the user name `alice`, for 8 hours. Line 5 shows the finished certificate. OpenSSL cannot read it, because it is not X.509.

### What do I have in front of me?

Somebody hands you a file. Is it a certificate, an application, a private key? Practise with these six samples:

```lab
credential
```

Read the label in full, not only the first word. `CERTIFICATE REQUEST` is not a certificate.

### Things that look similar but are something else

- A **passkey** is just a key pair for one website. It needs no certificate, because the website itself remembers your public key when you register.
- A **JSON Web Token** (JWT) is a signed statement such as "this user is logged in until 3 p.m." Usually there is no key in it.

:::check
Bob has 50 employees and 200 servers. With an SSH CA, how many trust entries does he need in total, one per server?
Each server only needs to know the CA.
200 instead of 10,000.
200

:::exercise
An employee is dismissed at noon. How long can they still log in with their 8-hour SSH certificate from this morning? What if Bob cannot wait that long?
When does the certificate run out?
Until the 8 hours are over. For the usual case that is good enough. In an emergency, Bob distributes a list with the serial number of this certificate to all servers. SSH calls it a key revocation list.

## Getting a certificate: CSR and ACME | issuing | Xin chứng chỉ: CSR và ACME | Current

Bob wants a certificate for `shop.example.com`. He goes to an authority and says: "This name belongs to me." Eve could say that, too. How does the authority check it, without knowing Bob, and within seconds?

### Prove that you control the name

The authority sets Bob a small task: "Put a file with the content `x7Kq…` at `shop.example.com/.well-known/…`." Then it looks. If the file is there, the applicant controls the website. Eve cannot do this, because she has no access to Bob's server.

```mermaid
sequenceDiagram
  participant B as Bob
  participant C as Authority
  B->>B: makes a key pair
  B->>C: application with public key and name
  C->>B: "Put this file on your website"
  B->>B: puts it there
  C->>C: looks from several places in the world
  C->>B: signed certificate and intermediate
```

It looks from several places so that Eve cannot deceive it by manipulating one single network route.

### The application

The application is called a **CSR**, certificate signing request. It contains the name and the **public** key, signed with the private key. The private key stays with Bob. If a provider offers to "create the key for you", then the provider has it, too.

By hand, it looks like this:

```bash
umask 077
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:secp384r1 \
  -keyout server.key -out server.csr -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com"
openssl req -in server.csr -noout -text -verify
```

The first command makes a private key and an application. The second shows what is in the application, so that you can check the names before sending it.

### Letting a program do it

Since 2015, nobody has to do that by hand any more. The free authority Let's Encrypt introduced a protocol called **ACME**. A program on Bob's server makes the key, sends the application, solves the task, installs the certificate and repeats everything in time before it expires.

```bash
sudo certbot --nginx -d shop.example.com --key-type ecdsa --elliptic-curve secp384r1
sudo certbot renew --dry-run
```

The second line only rehearses the renewal. Do that on the first day, not when it is urgent.

There are three kinds of tasks:

| Task | Bob shows | Suitable for |
|---|---|---|
| HTTP-01 | A file on the website | A normal web server |
| DNS-01 | An entry in the DNS | Wildcards, servers without internet access |
| TLS-ALPN-01 | A special answer on port 443 | Special cases |

With a **CAA** entry in the DNS, Bob can also state which authorities are allowed to issue certificates for his domain at all. All others must refuse.

### Ever shorter lifetimes

:::claim Maximum lifetime of public website certificates
Decided by authorities and browser makers in April 2025: **200 days** since 15 March 2026, **100 days** from 15 March 2027, **47 days** from 15 March 2029. Let's Encrypt itself goes further: from 90 days today to 64 days on 10 February 2027 and 45 days on 16 February 2028.

Why? A stolen key is then useful for a shorter time, and wrong information disappears sooner. The price: anyone who still does it by hand will be busy.

```lab
lifetime
```

Set the number of certificates to what you have at work or at home, and compare 398 days with 47. With renewal after two thirds of the time, 47 days means $365/(47\cdot\tfrac23)\approx11.6$ renewals a year for each certificate. That can only be done by a program.

For your own private CA, these limits do not apply.

:::check
A certificate is valid for 90 days and is renewed after two thirds of that time. On which day?
$\frac23\cdot90$.
On day 60. That leaves 30 days to notice if something goes wrong.
60

:::exercise
Bob has an internal server `wiki.corp.example.com` that cannot be reached from the internet. Can it still get a public certificate? And what will strangers learn from it?
Which of the three tasks does not need the server to be reachable?
Yes, with DNS-01: only the public DNS needs an entry. But all public certificates appear in [public logs](#revocation), so anyone can find the name `wiki.corp.example.com`. If that bothers Bob, he takes a wildcard or a private CA.

## Revocation and transparency | revocation | Thu hồi và minh bạch | Current

Bob's certificate is valid until the end of May. In March, his server is broken into, and the private key is stolen. The certificate does not know about it. It goes on saying "valid". What now?

If you lose your bank card, you call the bank and have it blocked. For certificates, this is called **revocation**. Bob tells the CA, and the CA declares the certificate invalid. The hard part comes afterwards: how does Alice's browser learn about it?

### Three attempts

**A list.** The CA publishes a signed list with the serial numbers of all revoked certificates, a **CRL**. That works, but the lists became huge. Nobody wants to download megabytes before opening a page.

**Asking each time.** The browser asks the CA: "Is number 4711 still good?" This is called **OCSP**. But then the CA learns which websites Alice visits. And what if the CA does not answer? If the browser gives up, half the web fails with every breakdown at the CA. If it carries on, Eve only needs to block the question. In fact, browsers carried on, so the check was worth little.

**Lists prepared by the browser maker.** Today, Chrome and Firefox collect the lists of all CAs, compress them heavily and send them to the browsers in advance. Then nobody has to be asked.

:::claim Where things stand
OCSP is disappearing from the public web. Let's Encrypt has not supported it since 2025 and only publishes lists. The main trend is short lifetimes: a certificate that is valid for a few days hardly ever needs to be revoked.

How much does a short lifetime help? If a key is stolen at some point and nobody notices, Eve can use it for *half* the lifetime on average. With 398 days, that was 199 days. With 47 days, it is about 24.

### A certificate that nobody ordered

Now the other way round. In 2011, attackers broke into the Dutch CA DigiNotar and had it issue a certificate for `google.com`. It was genuinely signed. With it, internet users in Iran were spied on. Google knew nothing about it. How could it have?

The answer is a public register, **Certificate Transparency**. Every public certificate has to be entered in logs that anyone in the world can search. Browsers accept only certificates with a receipt from these logs, called an **SCT**.

```mermaid
flowchart TD
  C["CA wants to issue a certificate"] --> L["Enters it in public logs"]
  L --> S["Logs return a receipt"]
  S --> B["Browser accepts only with receipts"]
  L --> M["Bob searches the logs for his name"]
```

The logs are built as [hash trees](#hashsignatures), so nobody can secretly remove an entry.

This gives Bob a new possibility. He can be notified whenever anyone obtains a certificate for his domain. Try it yourself: search for a domain you know at [crt.sh](https://crt.sh). You will probably be surprised how many there are.

### Revoke it yourself

```bash
sudo certbot revoke --cert-name shop.example.com --reason keycompromise
```

After that, make a **new** key. A new certificate for the stolen key would be pointless.

:::check
A certificate is valid for 200 days. The key is stolen at a random time, and nobody notices. For how many days can Eve use it on average?
Half the lifetime.
$200/2=100$ days.
100

:::exercise
Bob gets a message: "New certificate for login.example.com." He did not order it. What does he do?
There are harmless explanations, too. Whom would he ask first, and what does he check if nobody knows?
First he looks at who issued it and asks colleagues and providers. Cloud services often order certificates by themselves. If nobody knows about it, someone probably controls his DNS or a server, because otherwise they could not have [solved the task](#issuing). He secures these first, then has the certificate revoked and sets a CAA entry.

## Certificates in action: TLS | tls | Chứng chỉ trong thực tế: TLS | Standard

Now everything comes together. Alice types `https://shop.example.com` and presses Enter. In less than a tenth of a second, her browser and Bob's server, who have never met, establish a secure connection. The protocol for this is called **TLS**. You already know every one of its tools.

### The conversation in plain words

**Alice's browser:** "Hello. I want to go to `shop.example.com`. I know these ciphers. Here is my half of a [key exchange](#keyexchange)."

**Bob's server:** "Hello. We'll take AES-256-GCM. Here is my half."

At this moment, both can calculate the shared secret. From here on, everything is encrypted. But the browser does not know yet *whom* it shares the secret with.

**Bob's server:** "This is my [certificate](#certificate), and here is the intermediate."

**Bob's server:** "And here is my [signature](#signatures) on everything we have said to each other so far."

The browser checks: does the chain lead to a root I trust? Is the name right, is the date right? Does the signature fit the public key in the certificate? If so, the secret really is shared with Bob.

**Both:** "Finished. Here is a [check value](#macs) of our entire conversation."

**Alice's browser:** "Then please give me the page `/`."

```mermaid
sequenceDiagram
  participant C as Browser
  participant S as Server
  C->>S: ClientHello: name, ciphers, key half
  S->>C: ServerHello: chosen cipher, key half
  Note over C,S: from here on everything is encrypted
  S->>C: Certificate and intermediate
  S->>C: Signature over the conversation
  S->>C: Finished
  C->>S: Finished
  C->>S: First request
```

### Why the signature covers the whole conversation

Eve could have recorded an earlier signature of Bob's and play it back. That does not help: the conversation contains fresh random values, so an old signature does not fit.

Eve could also remove the good ciphers from the first message, so that both agree on a bad one. Then Alice and Bob would have seen different conversations. The signature would not fit, and the connection would break off.

And in the middle, as in the [key exchange without a signature](#keyexchange)? Eve would have to sign her own key half as Bob. She cannot.

### Who does what

| Tool | Its job |
|---|---|
| Key exchange | Creates the secret. New every time, so old recordings stay safe |
| Certificate | Says whose public key this is |
| Signature | Proves that the server has the private key, right now |
| [Key derivation](#passwords) | Makes one key per direction out of the secret |
| [AEAD](#aead) | Encrypts the data and notices changes |

Many people think that the certificate encrypts the data. You now know better: it is only there to identify.

### Many websites on one computer

Hundreds of websites often share a single server. That is why the browser gives the name in its very first message. This is called **SNI**, server name indication. The server uses it to choose the right certificate. If it is missing or wrong, the server shows the wrong one, a [popular source of errors](#errors).

### The versions

| Version | Assessment |
|---|---|
| SSL 2 and 3, TLS 1.0 and 1.1 | Outdated, switched off |
| TLS 1.2 | Fine when configured well |
| TLS 1.3 | Use this. The bad options no longer exist |

The old name SSL is still in use, "SSL certificate" for example. TLS is what is meant.

You can watch the conversation yourself:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null
curl -v https://example.com -o /dev/null
```

The exact rules are in [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html).

### How long does it take?

What costs time is the way. If a message to the server and back takes $t$, TLS 1.3 needs one such trip before the request can go out, TLS 1.2 two. Between Sydney and London, with $t$ at about a quarter of a second, you notice that.

:::check
How many round trips does TLS 1.3 need before the browser can send its first request?
The browser sends its request along with its "Finished".
One. TLS 1.2 needs two.
1|one

:::exercise
Eve records Alice's connection today. Next month she steals Bob's private key. What can she do with it?
What was the private key used for in the conversation?
She cannot read the recording. The private key only signed. The secret came from the key exchange, and those temporary numbers have been deleted. But from now on, she can pretend to be Bob until the certificate expires or is revoked. (With a large quantum computer she could also break the key exchange later. That is why there are [new methods](#mlkem).)

## One request, two TLS connections | proxy | Một yêu cầu, hai kết nối TLS | Established

Bob's shop has grown. Between Alice and the actual shop program there is now a second computer that accepts all visitors and passes on their requests. Such a computer is called a **reverse proxy**. Many companies rent one from providers such as Cloudflare.

One day, Alice sees a proper padlock and a perfect certificate, but the page says "502 Bad Gateway". The certificate is fine, and there is still a certificate error. How can that be?

### There are two connections

TLS protects the way between two computers. Here there are two ways:

```mermaid
flowchart TD
  B["Alice's browser"] -->|"A: shop.example.test"| P["Proxy"]
  P -->|"B: app.internal.test"| O["The shop program"]
```

The proxy decrypts Alice's request, looks at it, and sends it on through a *new* TLS connection. On the second way, the proxy plays the role of the browser. It checks the certificate of the shop program, just as Alice's browser checked its own.

| | Connection A | Connection B |
|---|---|---|
| Who checks? | Alice's browser | The proxy |
| Which name is expected? | `shop.example.test` | `app.internal.test` |
| Which roots are trusted? | Those in the browser | Those Bob entered in the proxy |

If B fails, Alice cannot see why. Her browser only knows A, and A is fine. (The names end in `.test` here because the lab uses them. This ending is reserved for tests.)

### Break it in different ways

```lab
proxy
```

Three tasks:

1. Make both connections work.
2. Remove the private root. Now B fails, because the proxy does not know the authority.
3. Choose the wrong certificate for the proxy. Now A fails, and B is not even attempted. Alice sees a browser warning instead of a 502.

That already gives you a rule: **a warning from the browser means connection A. A 502 behind a proper padlock can mean connection B.**

### Where to look

For A, look in the browser. For B, look in the log of the proxy. It says something like "certificate verify failed" with the reason. The 502 itself does not tell the reason. It could also be that the shop program has simply crashed.

And one more thing to be aware of: the proxy sees everything in readable form. Whoever runs it can read along. If it is a rented one, that is a matter of trust, as in the lesson on [who can read what](#boundaries).

:::check
Alice's request passes through one proxy. How many separate TLS connections are involved?
Count the ways.
$1+1=2$.
2|two

:::exercise
The shop program shows a certificate for `shop.example.test`. The proxy expects `app.internal.test`. A colleague suggests: "Let's add the private root to the proxy." Does that help?
Is it a problem with the authority or with the name?
No. The root answers the question "who signed?" Here the *name* is wrong. Either the shop program needs a certificate with the name `app.internal.test`, or the proxy is set up to expect the wrong name. Simply switching off the check would be the worst solution: then the proxy would also accept Eve.

## Mutual TLS, email, code and more | mutual | mTLS, thư điện tử, mã nguồn và hơn thế | Standard

So far, certificates have identified websites. The same idea works wherever someone has to prove who they are. You meet these uses at work, usually when something has expired.

### When the visitor also shows a passport

On a normal website, only the server identifies itself. Alice then logs in with a password. But when Bob's shop talks to the bank's computer, there is no human to type a password. So Bob's program shows a certificate as well. Both sides check each other. This is **mutual TLS**, or mTLS.

This is how the bank might set it up in nginx:

```nginx
server {
    listen 443 ssl;
    ssl_certificate         /etc/ssl/fullchain.pem;   # who we are
    ssl_certificate_key     /etc/ssl/server.key;
    ssl_client_certificate  /etc/ssl/clients-ca.pem;  # whose visitors we accept
    ssl_verify_client       on;
}
```

And this is how Bob's program calls it:

```bash
curl --cert client.crt --key client.key https://api.example.com/
```

For client certificates, you use your **own private CA**. Only your own partners are supposed to get in, not everybody who has some certificate. Public authorities are withdrawing from this field anyway.

### Programs that outlive their certificate

Alice downloads Bob's app. Windows shows "Verified publisher: Bob's Shop". Behind it is a **code signing** certificate.

Here is a puzzle. Bob signs the app in 2026, and his certificate expires in 2027. Should the app stop installing in 2028? No, because the signature was made while the certificate was valid. But how does Windows know *when* it was made? Bob could write down any date.

That is why Bob has a **time stamp** added by an independent service, which signs "I saw this signature on 5 May 2026". Then the rule is:

$$\text{Not Before}\le\text{time stamp}\le\text{Not After}$$

If the time stamp is missing, the signature dies with the certificate. It is a popular mistake that only shows a year later.

### E-mail: two keys, two rules

With **S/MIME**, Alice can sign and encrypt e-mail. If she loses her *signing* key, she makes a new one, and that is all. If she loses her *decryption* key, she can never read her old mail again.

So companies keep a copy of decryption keys. Of signing keys, they must **not** keep a copy, because whoever has it could sign in Alice's name.

### Where else certificates are hidden

| Where | What for | What goes wrong |
|---|---|---|
| Company Wi-Fi | Laptop and network identify each other | Users click away the warning |
| VPN | Gateway and user | The user's certificate has expired |
| Between mail servers | Encrypted transport | The certificate is often not checked at all |
| Single sign-on (SAML) | Signs "Alice is logged in" | Expires unnoticed, and nobody can log in |
| Machines, cameras, cars | Identity from the factory | Nobody thought of renewal |

If "suddenly nobody can log in any more", think of the fourth line.

:::check
With mutual TLS, how many sides show a certificate?
The word "mutual" says it.
Two.
2|two

:::exercise
The bank enters the list of all public authorities as `ssl_client_certificate`. "Then at least it is certain that all certificates are genuine." What is wrong with that?
Who can get a certificate from a public authority?
Anyone. Eve could obtain a genuine certificate for her own name, and the bank would let her in. Genuine does not mean invited. Only the bank's own CA for its partners belongs in there. And afterwards, the program should still look at *which* partner is calling.

## Installing certificates | installing | Cài đặt chứng chỉ | Standard

Bob has three files: `server.crt` (his certificate), `inter.crt` (the intermediate) and `server.key` (his private key). Now they have to go onto the server. In this lesson we go through it step by step, with the checks that save you a call at three in the morning.

### Step 1: Do the files belong together?

The certificate contains a public key. The private key has a matching public key. Both must be the same. Compare their fingerprints:

```bash
openssl x509 -in server.crt -noout -pubkey | openssl sha256
openssl pkey -in server.key -pubout | openssl sha256
```

Do both lines show the same? Good. If not, the server will refuse to start later, with a message like `key values mismatch`.

### Step 2: Build the chain

The server has to [send the intermediate, too](#chains). For that, put both certificates into one file, **Bob's own first**:

```bash
cat server.crt inter.crt > fullchain.pem
openssl verify -CAfile root.crt -untrusted inter.crt server.crt
```

The second line checks whether the chain leads to the root. It should answer `server.crt: OK`.

### Step 3: Tell the server

For nginx:

```nginx
server {
    listen 443 ssl;
    server_name shop.example.com;
    ssl_certificate     /etc/ssl/fullchain.pem;
    ssl_certificate_key /etc/ssl/server.key;
}
```

It is `fullchain.pem`, not `server.crt`. That is the place where the most common mistake of all happens.

### Step 4: Reload

The server read the files when it started. If you replace them, it does not notice. You have to tell it:

```bash
nginx -t && systemctl reload nginx
```

`nginx -t` first checks the settings for errors. "I replaced the file, but the old certificate is still showing!" is almost always a forgotten step 4.

| Server | Where it goes | Then |
|---|---|---|
| Apache | `SSLCertificateFile` | `systemctl reload apache2` |
| IIS | Import the PFX, choose it in the binding | Works at once |
| Tomcat | PKCS#12 file in `server.xml` | Restart |
| Kubernetes | A secret of type `tls` | Depends on the system |

### Step 5: Check from outside

Look at it from another computer, as a visitor sees it:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null
```

At the end, it must say `Verify return code: 0 (ok)`. The next stage explains everything else it shows.

### The other side: trusting a private CA

If your company has its own CA, every device needs its root:

| System | How |
|---|---|
| Debian, Ubuntu | Copy to `/usr/local/share/ca-certificates/`, then `update-ca-certificates` |
| Fedora, Red Hat | Copy to `/etc/pki/ca-trust/source/anchors/`, then `update-ca-trust` |
| Windows | `certutil -addstore Root root.crt` |
| macOS | Keychain Access, "Always Trust" |
| Java | `keytool -importcert -cacerts -alias lab -file root.crt` |
| Python `requests` | `REQUESTS_CA_BUNDLE=/path/bundle.pem` |
| Node.js | `NODE_EXTRA_CA_CERTS=/path/root.crt` |

:::warning A root is a master key
Whoever owns a root on your device can pretend to be **any** website to you, including your bank. Never install one because a website or an e-mail asks you to.

### Keep an eye on the date

```bash
openssl x509 -in server.crt -noout -enddate
openssl x509 -in server.crt -noout -checkend 604800 && echo "good for 7 more days"
```

The 604,800 is the number of seconds in a week: $7\cdot24\cdot3600$.

:::check
Bob puts two certificates into `fullchain.pem`. Which one comes first: root, intermediate or leaf?
The server introduces itself first.
The leaf, `server.crt`. After it comes the intermediate.
leaf

:::exercise
nginx reports `key values mismatch`. Bob finds three different `.key` files on the server. How does he find the right one? And what if none fits?
Step 1.
He calculates the fingerprint of the public key for each of the three files and compares it with that of the certificate. If none fits, the right key is lost or on another computer. Then it is quickest to make a new key, a new application and a new certificate.

## Renewal, key rotation and recovery | renewal | Gia hạn, thay khóa và khôi phục | Established

Friday evening. The CA's e-mail says: "Your certificate has been renewed successfully." On Monday, the shop is down: "Certificate expired." Both were true. How can that happen?

### Renewed is not installed

Think of a new passport. The office has printed it, and it is lying in a drawer. At the airport, you show the old one.

With certificates, there are three separate steps, and each can fail on its own:

```mermaid
flowchart TD
  A["1. Issued: the CA has signed a new certificate"] --> B["2. Installed: it is on every server and loaded"]
  B --> C["3. Seen: a visitor really receives it"]
```

The CA only knows about step 1. Only a look from outside tells you about step 3. So a good alarm does not ask "did the renewal program run?" but "which date does a visitor see?"

### Which one am I looking at?

After a change, you want to know whether you see the old or the new certificate. Compare the [fingerprints](#xfields). There are two, and they say different things:

- The fingerprint of the **certificate** changes with every renewal.
- The fingerprint of the **public key** changes only if the key is new.

If the first has changed and the second has not, you have a new certificate for the old key. For a normal renewal, that is allowed. After a break-in it would be a disaster, because Eve has the old key.

### A calm way to change

1. **Prepare.** Check the new files as in [the last lesson](#installing), before touching anything.
2. **One server first.** Change one and look at it from outside: name, date, chain, fingerprint.
3. **Is something wrong? Stop.** Put the old certificate back, if it is still valid and the key was not stolen.
4. **Then the others.** All of them, including the forgotten one in the corner.
5. **Look again** from outside at each one.

If the key was stolen, the order is different: a *new* key at once, a new certificate, install everywhere, then have the old one [revoked](#revocation).

### How much time do you have?

A 90-day certificate is renewed on day 60. Suppose the renewal fails. It takes 2 days until someone notices, and 7 days until it is repaired, because the person responsible is on holiday. Then there is still this much time left:

$$90-60-2-7=21\text{ days}$$

That is comfortable. Now calculate it with a lifetime of 47 days and renewal on day 31: $47-31-2-7=7$ days. That is tight. Shorter lifetimes demand quicker alarms.

:::check
Same delays, 90-day certificate, but Bob does not renew until day 75. How many days are left?
$90-75-2-7$.
6 days.
6

:::exercise
Bob has four servers behind one address. Three show the new certificate, one the old. Bob tests three times from home, always sees the new one, and closes the ticket. What does he overlook, and what does he do better?
Each visitor lands on a random one of the four.
He was lucky. With three attempts, he misses the old server with a probability of $(3/4)^3\approx42\%$. Instead of testing by chance, he should ask each of the four servers directly, by its own IP address. The lesson on [method](#method) shows how.
