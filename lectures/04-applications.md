# 4. Choosing cryptographic tools | Whose key is it, which tool does which job, and who can still read the data

## Which key do you trust? | trust | Bạn tin khóa nào? | Established

In the last stage, Bob gave everyone an open padlock made of numbers. Alice can lock her card number with it, and only Bob can unlock it. It seems that our problem in the café is solved. But there is a gap, and finding it is the most important step in the whole course.

### Eve hands out a padlock too

How did Alice get Bob's padlock? It came over the café's Wi-Fi. And Eve controls that Wi-Fi.

```mermaid
sequenceDiagram
  participant A as Alice
  participant E as Eve
  participant B as Bob
  B->>E: Here is my padlock
  E->>A: Here is Bob's padlock (really Eve's)
  A->>E: Card number, locked with Eve's padlock
  Note over E: Opens it and reads it
  E->>B: Card number, locked with Bob's padlock
```

Eve keeps Bob's padlock and sends Alice her own. Alice locks her card number, and Eve opens it. Then Eve locks it again with Bob's real padlock and passes it on. The order arrives, the book is shipped, and nobody notices anything.

The mathematics did not fail. Nobody had to split Bob's number $n=p\cdot q$ into its primes. Alice simply used **the wrong person's key**. This is called a **man-in-the-middle attack**.

So a key by itself proves nothing. The question is always: *how do I know whose key this is?*

### Two halves with two names

From now on, we use the usual words. The open padlock, which everyone may have, is the **public key**. The secret that opens it is the **private key**. The two belong together and are called a **key pair**.

The pair can also be used the other way round. Bob uses his private key to put a mark on a document. Everyone can check that mark with his public key, but nobody else can produce it. This is a **digital signature**. It does not hide the document. It shows that the owner of the private key approved exactly this text. How it works comes in [Digital signatures](#signatures).

### Three things that Alice could check

Suppose Bob offers an app for his shop. Alice downloads it from a copy server run by a stranger. What could convince her that the app is really Bob's?

| What she checks | What it tells her | What is still missing |
|---|---|---|
| A **fingerprint** of the file, a short number computed from its content (a [hash](#hashes)) | The file is the one that the fingerprint describes | Did the fingerprint come from Bob, or from the stranger too? |
| A **signature** on the file | The owner of a certain private key approved it | Is that key Bob's? |
| A **certificate**, a document in which someone she already trusts states "this key belongs to Bob" | The key is Bob's, if the statement is true | Does she have a reason to trust that someone? |

Read the last column from top to bottom. Every check moves the question one step further, until it ends at something Alice trusted *before* she met Eve. There is no way around this. If everything she has came through Eve, then no amount of checking helps.

### Where the first trust comes from

In practice there are two answers.

- **You already have the key.** An app that is installed on Alice's phone contains the public key of its maker. Every update must carry a signature that fits that key. A stranger's update is refused, whichever server it came from.
- **Someone you trust vouches for it.** Alice's browser came with a list of about 150 organisations that check who owns a website. One of them signs a certificate for `shop.example.com`. The browser checks this signature with a key that is already on the phone. Eve can intercept everything in the café, but she cannot make one of these organisations sign *her* key as Bob's.

The second answer is what the padlock symbol in the browser stands for. The stage on [certificates](#certificate) is entirely about it.

:::check
Bob signs one app, and 500 customers download it. How many of them need Bob's private key in order to check the signature?
Which half of the key pair creates a signature, and which half checks it?
None. All 500 use the same public key. Bob never gives the private key to anyone.
0|zero|none

:::exercise
A copy server offers a file, a fingerprint that matches the file, and a public key you have never seen, with a valid signature. How much does this prove about the file?
Who could have made all three things?
Nothing about its origin. A dishonest server can prepare a bad file, compute its fingerprint, create a new key pair and sign the file. Everything matches. You need one thing that did not come from this server, for example the maker's key from an app you installed earlier.

## A map of encryption and related tools | families | Bản đồ mã hóa và các công cụ liên quan | Established

You now know what the problems are: hiding, noticing changes, and knowing who is on the other side. In the coming stages we meet the tools one by one. This lesson is the map. Do not try to memorise it. Read the first two sections, look at the table once, and come back whenever you wonder where something belongs.

### Who has the key?

The first question sorts almost everything.

- **Both sides have the same key.** This is called **symmetric** encryption. It works like a door for which Alice and Bob each have a copy of the key. All the old ciphers were of this kind. The modern ones are extremely fast. The difficulty is getting the same key to both sides.
- **There is a public key and a private key.** This is called **asymmetric** or **public-key** cryptography. It solves the difficulty of the first kind, because public keys need no hiding. But it is slow, and it handles only small pieces of data.
- **There is no key at all.** A **hash** computes a short fingerprint of any data. Everyone can compute it, and nobody can go backwards.

```mermaid
flowchart TD
  R["Who has the key?"] --> S["Both sides, the same one: symmetric"]
  R --> P["One public, one private: public-key"]
  R --> N["Nobody, there is no key: hash"]
  S --> S1["Hide data: AES, ChaCha20"]
  S --> S2["Notice changes: HMAC"]
  P --> P1["Agree on a shared key: X25519, ML-KEM"]
  P --> P2["Sign: RSA, ECDSA, Ed25519, ML-DSA"]
```

### Why one connection uses all of them

When Alice's phone connects to Bob's shop, it uses a tool from every branch:

1. A public-key method creates a fresh shared key, although the two have never met.
2. A signature and a certificate show that the other side is really Bob.
3. With the shared key, a fast symmetric cipher protects the order, the photos, and everything else.
4. A hash is used inside several of these steps.

This division of work is called [hybrid encryption](#hybrid), and the complete connection is called [TLS](#tls).

How bad is the key problem without public keys? If 20 people want to talk in pairs, and every pair needs its own secret, then each of the 20 needs a secret with 19 others. Counting each pair once gives $\frac{20\cdot19}{2}=190$ secrets, all to be delivered safely. With key pairs, 20 are enough.

### The reference table

The names in the middle column are only for recognition. You will learn the important ones.

| Kind of tool | Examples | What people use it for |
|---|---|---|
| Classical ciphers | Caesar, Vigenère, Enigma | Learning. Not safe today |
| One-time pad | Truly random bits, used once | Rare, very secret messages |
| Block cipher | AES, 3DES (retired) | A building block for the next rows |
| Stream cipher | ChaCha20, RC4 (broken) | A building block, often on phones |
| Authenticated encryption | AES-GCM, ChaCha20-Poly1305 | Hides data *and* notices changes. The normal choice |
| Disk encryption | AES-XTS | Protecting a stolen laptop |
| Format-preserving encryption | FF1 | Encrypted card numbers that still look like card numbers |
| Public-key encryption | RSA-OAEP | Sending a small secret to someone |
| Key agreement | Diffie–Hellman, X25519 | Two strangers create a shared key |
| Key encapsulation (KEM) | ML-KEM | The same goal, safe against quantum computers |
| Digital signature | RSA, ECDSA, Ed25519, ML-DSA | Certificates, software updates, contracts |
| Homomorphic encryption | Paillier, CKKS | Calculating with data that stays encrypted |
| Identity-based or attribute-based | Boneh–Franklin | A name or a rule takes the place of a key |

You will also meet the word **post-quantum**. It describes methods that should withstand a future [quantum computer](#shor). They run on ordinary computers and phones, today.

:::warning Two things that are not encryption
**Base64** only [writes data differently](#bits). Anyone can read it. A **hash** cannot be turned back at all, so it cannot carry a message. If someone says "encrypted with Base64" or "encrypted with SHA-256", something is wrong.

:::check
In a class of 10 people, every pair wants its own secret key. How many keys are needed?
Each of 10 people has 9 partners. That counts every pair twice.
$\frac{10\cdot9}{2}=45$.
45

:::exercise
A program stores passwords "encrypted with Base64". Explain to the programmer in one or two sentences why this is a problem.
What does an attacker need in order to undo Base64?
Base64 has no key, so whoever sees the stored text can turn it back into the passwords at once. Passwords need a special slow hash, which is the subject of [a later lesson](#passwords).

## Who can read an encrypted file? | boundaries | Ai đọc được tệp đã mã hóa? | Established

Alice sends a contract to her colleague Bob through a chat service. The app says "encrypted". Can the people who run the chat service read the contract?

The honest answer is: it depends on *where* the encryption begins and ends. The word "encrypted" alone does not say that. This lesson gives you a way to find out.

### Follow the contract on its way

The contract visits five places: Alice's phone, the network, the server of the chat service, the network again, and Bob's phone. At each place, ask one question: **is the contract readable here, or scrambled?**

```lab
readers
```

Go through the three settings.

**Disk only.** The phones encrypt their storage. That protects a phone that is lost while switched off. But when Alice uses the phone, it is unlocked, and the contract leaves it as plain text. Everyone on the way can read it.

**TLS on both hops.** TLS is the protection behind the browser's padlock. It protects *one connection between two machines*. There are two connections here: from Alice to the server, and from the server to Bob. Eve in the café sees only scrambled data. But the server is the end of the first connection and the start of the second. In between, the contract lies open on it. The people who run it can read it, and so can anyone who breaks in.

**End to end.** Alice's phone locks the contract with *Bob's* key before it leaves the phone. The server passes on something that it cannot open. Only the two phones can read the contract.

So a padlock is not enough information. Ask where the ends are. If $n$ servers lie on the way and TLS protects each connection, there are $n+1$ protected connections, and still $n$ places where the contract lies open.

### What remains visible

Even with end-to-end encryption, the server must know where to deliver the message. It sees that Alice wrote to Bob, when, how often, and roughly how much. This information *about* a message is called **metadata**. It can reveal a lot.

And end-to-end encryption still depends on the question from the [first lesson of this stage](#trust). If the server gives Alice a false key for "Bob", it can read along. That is why some messengers let two people compare a security number when they meet.

### Choosing by what must stay private

| What you want | What helps | Ask as well |
|---|---|---|
| A stolen laptop reveals nothing | Disk encryption | Who has the recovery key? |
| Nobody on the network can read along | [TLS](#tls) | At which machine does TLS end? |
| The cloud provider cannot read my backup | Encrypt before uploading, see [envelope encryption](#envelope) | What if I lose the key? |
| Only the receiver can read my message | End-to-end encryption | Do I have the right key of the receiver? |
| Everyone may read it, but nobody may change it | A [signature](#signatures) | Where does the public key come from? |

:::check
A message passes through 2 servers on its way from Alice to Bob. TLS protects every connection. On how many machines, not counting the two phones, does the message lie open?
Each server is the end of one connection and the start of the next.
On both servers, so 2.
2|two

:::exercise
A cloud storage company advertises: "All your files are encrypted on our disks." Alice wants to be sure that the company's staff cannot read her tax documents. Is that sentence enough?
Who has the key to those disks?
No. The company encrypts the disks and holds the key, so its systems can read every file. That protects against someone stealing a disk, not against the company itself. Alice should encrypt the documents on her own computer before she uploads them, and keep the key.
