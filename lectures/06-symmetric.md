# 6. Encryption with a shared key | How your phone hides data, notices changes and handles passwords

## Block ciphers and Feistel networks | blockciphers | Mã khối và mạng Feistel | Established

Suppose Alice and Bob already share a short secret key. How they got it is the subject of the next stage. Now they want to use it for everything: orders, photos, video calls. The [one-time pad](#onetimepad) needs a key as long as the message, so it is out. We need a machine that takes a *short* key and scrambles *any amount* of data.

The most important machine of this kind is the **block cipher**. In this lesson you will see what it does and learn a surprisingly simple way to build one.

### A dictionary too large to write down

A block cipher works on pieces of fixed size, called **blocks**. For most modern ciphers a block is 16 bytes, or 128 bits. You put in a block and the key, and you get out another block of 16 bytes that looks like noise. With the same key, you can go back.

Think of a dictionary. Every possible block has an entry, and the entry says which block replaces it. Each key is a different dictionary. The old [shuffled alphabet](#frequency) was such a dictionary with 26 entries, and it failed because Eve could count letters. This one has $2^{128}$ entries. A block of 16 letters hardly ever repeats, so counting no longer works.

Nobody could store that dictionary. So the cipher must *compute* each entry from the key, quickly, and in a way that looks completely arbitrary to anyone without the key.

:::definition Block cipher
A **block cipher** turns a block and a key into another block of the same size. For every fixed key, no two blocks give the same result, so the step can always be undone with the key.

### The problem: scramble thoroughly, but reversibly

To confuse Eve, we would like to use a wild, tangled function in the middle. But if a function is wild enough, it can usually not be undone. For example, take the function "square the number, add 3, keep the remainder modulo 16". It turns 4 into $16+3=19$, which is 3. It also turns 12 into $144+3=147$, which is 3 as well. From the result 3, nobody can tell whether it was 4 or 12.

In the early 1970s Horst Feistel, who worked at IBM, found a trick to use such functions anyway.

### Feistel's trick, by hand

Cut the block into a left half and a right half. Let the halves be 9 and 4. Our wild function $F$ is the one above.

1. Compute $F$ of the *right* half: $F(4)=3$.
2. XOR the result into the *left* half: $9\oplus3=10$. (In bits: $1001\oplus0011=1010$.)
3. Swap the halves. The new block is 4 and 10.

Now go back. We see 4 and 10, and we know the old right half was 4, because it was only moved. So we can compute $F(4)=3$ again, *in the forward direction*. Then $10\oplus3=9$, since [XOR with the same value twice](#bits) cancels. We have 9 and 4 again.

We never had to undo $F$. That is the whole trick. In a real cipher, $F$ also uses the key, and the step is repeated in many **rounds**, because after one round half of the block is still unchanged.

$$L_{\text{new}}=R,\qquad R_{\text{new}}=L\oplus F(R,\text{key})$$

```lab
feistel
```

The lab does this for up to six rounds with a function that mixes in the key. The text below the table shows that running the rounds backwards restores the start. Change the key by 1 and watch how the last row changes.

### From DES to AES

**DES**, the American standard of 1977, was built this way, with 16 rounds. Its design has survived all these years. But its key has only 56 bits, and in 1998 a [special machine tried them all](#complexity). As a stopgap, people ran DES three times with different keys. This **3DES** is slow, and its blocks of 8 bytes are too small for today's amounts of data. It has been retired.

Its successor is **AES**, with blocks of 16 bytes and keys of 16, 24 or 32 bytes. It is the subject of the next lesson. You may also meet Camellia, ARIA and SM4. They are standards from Japan, South Korea and China, and are considered sound.

:::check
Use the same function, "square, add 3, remainder modulo 16". The halves are 5 and 2. What is $F(2)$?
Compute $2\cdot2+3$.
$4+3=7$. The new halves would be 2 and $5\oplus7=2$.
7

:::exercise
Why is a Feistel cipher with a single round useless?
Look at the two halves after one round. Which of them has changed?
The new left half is simply the old right half. So half of the message is still there in plain sight. Only after several rounds does every part depend on every other part and on the key.

## Inside AES | aes | Bên trong AES | Standard

AES is probably the most used cipher in the world. Your phone uses it for its storage, your browser for most websites, and your messenger for your chats. It was chosen in the year 2000 after an open competition, in which experts from all over the world attacked each other's proposals. The winners were two Belgians, Joan Daemen and Vincent Rijmen.

It has no secret ingredients. It uses the two ideas from the pencil-and-paper days, [replacing](#frequency) and [moving](#transposition), and repeats them until nothing recognisable is left.

### The block as a square

Write the 16 bytes of a block into a square with 4 rows and 4 columns. AES then goes through 10 rounds. (With longer keys it does 12 or 14.) Each round has four steps:

```mermaid
flowchart TD
  P["Block of 16 bytes"] --> A0["XOR with the key"]
  A0 --> S["1. Replace every byte"]
  S --> R["2. Shift the rows"]
  R --> M["3. Mix every column"]
  M --> K["4. XOR with the round key"]
  K -->|"next round"| S
  K --> C["Ciphertext, after 10 rounds"]
```

1. **Replace every byte** (SubBytes). A fixed table with 256 entries says which byte replaces which. The table is public. It is built from [inverses in the field of bytes](#fields), which makes it as irregular as possible.
2. **Shift the rows** (ShiftRows). The first row stays. The second moves one place to the left, the third two places, the fourth three. Bytes from one column end up in four different columns.
3. **Mix every column** (MixColumns). The four bytes of a column are combined, so that each new byte depends on all four old ones.
4. **Mix in the key** (AddRoundKey). From the main key, a separate **round key** is computed for every round, and it is XORed into the square. Without this step, everybody could undo the cipher.

The last round leaves out step 3, because without a following round it would add nothing.

### Watch one bit spread

What do these steps achieve together? Take two messages that differ in a single bit, encrypt both, and compare.

```lab
aes
```

Highlighted cells are different. Set the rounds to 0: one byte differs. After round 1, that byte has been replaced and mixed into its column, so 4 bytes differ. In round 2 the rows are shifted, so these 4 bytes land in four different columns, and each column is mixed again. Now all 16 differ. The remaining rounds make sure that no trace of this order can be found.

This is the **diffusion** that the shuffled alphabet lacked. A small program confirms it with a real AES library:

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

def aes(block):
    e = Cipher(algorithms.AES(bytes(16)), modes.ECB()).encryptor()
    return e.update(block) + e.finalize()

a = aes(b"PAY 100 DOLLARS.")
b = aes(b"PAY 900 DOLLARS.")
print(sum(bin(x ^ y).count("1") for x, y in zip(a, b)))  # 59
```

One changed letter, and 59 of the 128 output bits are different. About half, as if the two results had nothing to do with each other.

### Why the table is so important

Steps 2, 3 and 4 alone would be worthless, however often you repeat them. They are all "linear", which means that every output bit is just an XOR of certain input bits and key bits. Such a system is a set of simple equations, and Eve could solve them as in school. The irregular table in step 1 destroys these equations. So replacing alone is weak, mixing alone is weak, and together they are strong.

If you want to see step 3 as a formula, here it is for one column. The multiplication is the one for [bytes](#fields). You can skip it without losing anything.

$$\begin{bmatrix}b_0\\b_1\\b_2\\b_3\end{bmatrix}=\begin{bmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{bmatrix}\begin{bmatrix}a_0\\a_1\\a_2\\a_3\end{bmatrix}$$

### How safe is it?

After 25 years of attacks by the best people in the field, the fastest known way to break AES-128 is hardly better than trying all $2^{128}$ keys. Which key length should you take? AES-128 is safe today. AES-256 is somewhat slower, and gives extra room in case large [quantum computers](#grover) arrive. If you have no reason to save time, take 256.

:::check
How many bytes differ after round 1 if two messages differ in one byte at the start?
The changed byte is mixed into its column.
All 4 bytes of one column.
4

:::exercise
Imagine AES without the ShiftRows step. What would happen to the four columns, and why would that be bad?
Which step would then connect one column with another?
None. Each column would stay on its own for all ten rounds, so the cipher would really be four separate ciphers with blocks of only 4 bytes. Eve could attack each of them alone, for example by collecting a dictionary with $2^{32}$ entries.

## Modes of operation | modes | Chế độ hoạt động | Standard

AES scrambles 16 bytes. Alice's photo has 3 million. The obvious idea is to cut the photo into blocks and encrypt one after another. This idea is so natural that programmers still fall for it, and it is a disaster. Let us see why, and what to do instead.

### The obvious idea leaves the picture visible

```lab
ecb
```

First choose "No encryption" and look at the picture. Then choose ECB. Every single block is encrypted with perfect AES, and yet you can still see the face.

The reason is the dictionary from the [first lesson of this stage](#blockciphers). The same block always gives the same result. All blocks of the background were equal, so their ciphertexts are equal too. The colours have changed, and the shapes have not. It is the shuffled alphabet all over again, only with bigger letters.

This simple method is called **ECB**, for "electronic codebook". Never use it. If you find it in a program, you have found a mistake.

What we need is a rule that makes equal blocks look different. Such a rule is called a **mode of operation**.

### Counter mode: make a pad

Here is an elegant rule. Do not encrypt the photo at all. Encrypt the numbers 1, 2, 3, 4, and so on:

1. Encrypt the number 1 with AES. The result is 16 bytes that look random. XOR them with the first block of the photo.
2. Encrypt the number 2, and XOR the result with the second block.
3. Continue to the end.

The encrypted numbers play the part of a [one-time pad](#onetimepad). They never repeat, because the numbers never repeat. Bob has the same key, so he can compute the same pad and XOR it away. This is **counter mode**, or CTR. Go back to the lab and choose CTR: the face is gone.

One detail is vital. If Alice sends a second photo and starts at 1 again, she uses the same pad twice, and we know what that means. So every message gets its own number that is used only once, the **nonce**, and AES encrypts "nonce and counter" together. The nonce is sent along openly. In symbols, with $\|$ for "written one after the other":

$$c_i=m_i\oplus E_k(\text{nonce}\,\|\,i)$$

### Chaining: the older solution

An older rule is **CBC**, "cipher block chaining". Before a block is encrypted, it is XORed with the *previous ciphertext* block. So equal blocks meet different neighbours and come out different. The very first block is XORed with a random value.

CBC needs full blocks. If the message ends in the middle of a block, the rest is filled up. The usual rule, called PKCS#7: if 3 bytes are missing, add three bytes with the value 3.

This filling led to a famous attack. Some servers answered "bad padding" when the end did not look right. By changing the ciphertext a little and watching the answer, an attacker could find out the message byte by byte, with at most 256 questions for each byte. It is called a **padding oracle**, because the server answers like an oracle. Websites were vulnerable to variants of it for more than ten years.

### Which one is used where?

| Mode | Idea | Where you meet it |
|---|---|---|
| ECB | Each block on its own | Only in mistakes |
| CBC | Chain the blocks | Older systems |
| CTR | Encrypt a counter, use it as a pad | Inside GCM |
| XTS | Mix in the position on the disk | Disk encryption |
| GCM | CTR, plus a check against changes | Almost every website |

:::warning Hiding is not protecting
ECB, CBC, CTR and XTS do not notice when somebody changes the ciphertext. With CTR, Eve can even flip chosen bits, just as she turned [100 into 900](#onetimepad). GCM closes this gap. We will build up to it in the next lessons.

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

The message consists of the same 16 letters twice. With ECB, the two halves of the ciphertext are equal. With CTR, they are not.

:::check
A message has 45 bytes, and blocks have 16 bytes. How many bytes does PKCS#7 add?
What is the next multiple of 16 after 45?
48, so 3 bytes are added, each with the value 3.
3

:::exercise
If a message fills its last block exactly, PKCS#7 still adds a whole block of 16 bytes with the value 16. That looks wasteful. Why is it necessary?
Imagine a message whose last byte happens to be 1. What would Bob do after decrypting?
Bob would think that the 1 is filling and remove it. He must be able to rely on a rule that always holds: the last byte says how many bytes to remove. So there must always be at least one byte of filling.

## Stream ciphers and nonces | streams | Mã dòng và nonce | Standard

Counter mode turned a block cipher into a machine that produces a pad. One can also build such a machine directly, without blocks and dictionaries. That is a **stream cipher**: a short key goes in, and an endless stream of random-looking bytes comes out. XOR it with the message, and you are done. Your phone uses one of these whenever AES would be too slow.

### A pad from a machine

$$c=m\oplus\text{stream}(\text{key},\text{nonce})$$

This is the [one-time pad](#onetimepad) with one difference. The pad is not truly random. It is calculated from a key of 32 bytes. So perfect secrecy is gone: someone with unlimited time could try all keys. But with $2^{256}$ keys, nobody has that time. We give up perfection and get a key that fits on a postage stamp.

Bob needs the same key and the same nonce to produce the same stream. The nonce may be public. It has only one duty: for a given key, it must **never be used twice**.

### ChaCha20

The stream cipher that you are most likely using is **ChaCha20**, designed by Daniel Bernstein. It fills a square of 16 numbers with the key, the nonce and a counter. Then it stirs the square for 20 rounds. The stirring uses only three things that every processor does extremely fast: add, rotate the bits, and XOR.

Here is one stirring step, the "quarter round", for four numbers. You do not have to follow every line. Just notice how simple it is.

```python
def rotl(x, n):               # rotate the 32 bits of x to the left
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

The output matches the example in the official document, RFC 8439. Each operation has its job. Adding mixes neighbouring bits through the carries. Rotating moves bits to distant places. XOR combines the results. No single one is strong, but 20 rounds of them are.

AES is faster on processors with special AES instructions, which includes most computers today. On simple devices without them, ChaCha20 wins.

### The one unforgivable mistake

What if two messages use the same key and the same nonce? Then they get the same stream, and as with the pad, $c_1\oplus c_2=m_1\oplus m_2$. Eve gets both messages mixed together and can untangle them.

This was the fate of **WEP**, the first encryption for Wi-Fi. Its nonce had 24 bits, so there were about 17 million of them. A busy café reaches that number within hours, and then the nonces repeat. Together with other weaknesses, this allowed attackers to find the Wi-Fi password in minutes.

How do you choose a nonce that never repeats?

| Method | When it is safe |
|---|---|
| Count: 1, 2, 3, … | As long as the counter is never reset, for example by restoring an old backup |
| Random, 96 bits | For up to about four billion messages with one key |
| Random, 192 bits (XChaCha20) | Practically always |

Some old stream ciphers appear in documentation. **RC4** was once everywhere. It is broken, and web connections may not use it any more. **A5/1** protected early mobile phone calls and can be broken while you listen. **Salsa20** is the older sister of ChaCha20 and is still sound.

:::check
A device sends 100 packets each second and gives each packet a new 24-bit nonce. There are $2^{24}=16777216$ nonces. After how many whole hours, roughly, have they all been used?
Divide by 100, then by 3600.
$16777216/100\approx167772$ seconds, and that is about 46.6 hours.
46|47|46.6

:::exercise
A programmer uses the current time, in whole seconds, as the nonce. Name two situations in which this goes wrong.
When can two messages have the same time?
Two messages sent within the same second get the same nonce. And if the clock is set back, old times come round again. The same happens with two servers that share a key. A counter that is saved together with the key avoids all of this.

## Hash functions | hashes | Hàm băm | Standard

Alice has downloaded a file of 2 gigabytes. Is it exactly the file that Bob published? She could ask Bob to read all the bytes to her over the phone. It would be nicer if every file had a short **fingerprint**, so that they only need to compare a few characters. The machine that computes such fingerprints is the **hash function**.

It is not encryption. There is no key, and nobody can turn the fingerprint back into the file. But you will find it inside almost everything that follows: signatures, certificates, passwords.

### What a good fingerprint must do

The best-known hash function is **SHA-256**. Whatever you put in, a single letter or a film, it returns 256 bits, written as 64 hex characters.

```lab
sha
```

The two messages differ in one character, and the results have nothing in common. About half of the 256 bits change. Make the two messages equal, and the results are equal as well. The same input always gives the same fingerprint.

There are infinitely many files and only $2^{256}$ fingerprints. So some files must share a fingerprint. The point is that nobody can *find* two such files. A good hash function promises three things:

:::definition What nobody can do with a cryptographic hash function
**Go backwards:** given only a fingerprint, find a file that has it. **Imitate a given file:** given one file, find a different file with the same fingerprint. **Find a collision:** find any two different files with the same fingerprint.

The third promise is the hardest to keep, because the attacker may choose both files. That is usually where a hash function breaks first.

### How it digests a long file

SHA-256 works like someone who reads a book and keeps a small notebook with 256 bits. The notebook starts with fixed values. For each piece of 64 bytes, it is stirred together with the piece, in 64 rounds. What stands in the notebook at the end is the fingerprint.

```mermaid
flowchart TD
  IV["Notebook with fixed start values"] --> F1["Stir in block 1"]
  F1 --> F2["Stir in block 2"]
  F2 --> F3["Stir in the last block and the length"]
  F3 --> H["The notebook is the fingerprint"]
```

The stirring uses adding, rotating and XOR, much like ChaCha20. In addition, it is built so that you cannot go back a step without knowing the piece.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest()[:16])  # ba7816bf8f01cfea
print(hashlib.sha256(b"abd").hexdigest()[:16])  # a52d159f262b2c6d
```

### Which ones can you trust?

| Name | Length in bits | Verdict |
|---|---|---|
| MD5 | 128 | Broken. Two files with the same fingerprint can be made in seconds |
| SHA-1 | 160 | Broken. First published collision in 2017 |
| SHA-256, SHA-384, SHA-512 | 256 to 512 | Good. The normal choice |
| SHA3-256 | 256 | Good. Built in a completely different way, as a reserve |
| BLAKE2, BLAKE3 | 256 or more | Good and very fast |

The broken ones did real harm. In 2008, researchers prepared two certificates with the same MD5 fingerprint. One was harmless, and an official organisation signed it. The signature then also fitted the other, which made them a certificate authority. We will understand what that means in the lesson on [certificates](#certificate).

### What a fingerprint does not tell you

Bob's website shows a program and, next to it, its fingerprint. Alice compares, and it matches. What does she know? The download was not damaged. But if Eve can change the website, she replaces the program *and* the fingerprint. A fingerprint is only as trustworthy as the place where you read it. To solve this, Bob must *sign* the fingerprint, as the lesson on [signatures](#signatures) shows.

:::check
How many hex characters does a SHA-512 fingerprint have?
One hex character stands for 4 bits.
$512/4=128$.
128

:::exercise
A teacher wants to prove next week that she wrote the exam questions today, without showing them now. How can a hash help? She writes the questions in a file.
What could she publish today?
She publishes the fingerprint of the file. It reveals nothing useful, since nobody can go backwards. Next week she shows the file, and everyone can compute the fingerprint and compare. She could not have changed the questions in the meantime, because she would need another file with the same fingerprint. (If the questions were easy to guess, students could test guesses. Adding a long random line to the file prevents that.)

## The birthday bound | birthday | Cận sinh nhật | Proved here

A fingerprint with 128 bits sounds safe, since there are $2^{128}$ of them. Yet experts say that for some purposes it gives only 64 bits of security, and that a hash should be twice as long as you would think. Why? The answer comes from a party game.

### The party

23 people are in a room. How likely is it that two of them have the same birthday? Most people guess about 6%, because $23/365$ is about 0.06. The real answer is just over 50%.

The guess answers a different question: how likely is it that somebody shares *my* birthday? But here any two people may match each other. So we must count **pairs**. The first person can be paired with 22 others, the second with 21 more, and so on. Altogether there are $\frac{23\cdot22}{2}=253$ pairs, and each of them has a chance of 1 in 365.

```lab
birthday
```

Move the slider to 23, then to 40 and 60. The curve climbs surprisingly fast.

For the exact number, use the [opposite event](#probability): all birthdays are different. The second person must avoid 1 day, the third must avoid 2 days, and so on:

$$\frac{364}{365}\cdot\frac{363}{365}\cdot\frac{362}{365}\cdots\frac{343}{365}\approx0.493$$

So the chance of at least one match is about $1-0.493=0.507$.

### The rule

With twice as many people, there are about four times as many pairs. So the number of pairs grows with the *square* of the number of people. Matches become likely when the number of pairs is about as large as the number of days. That happens when the number of people is about the *square root* of the number of days. The square root of 365 is about 19, and indeed 23 is close.

:::theorem Birthday bound
If each item gets one of $N$ values at random, expect the first coincidence after about $\sqrt N$ items. For a hash with $n$ bits, that is about $2^{n/2}$ files.

:::proof
Among $q$ items there are about $q^2/2$ pairs. Each pair coincides with probability $1/N$. So the expected number of coincidences is about $q^2/(2N)$. It reaches 1 when $q=\sqrt{2N}$, and one half when $q=\sqrt N$. For $N=2^n$, the square root is $2^{n/2}$.

### What it means for hashes

Half the exponent is a drastic difference. $2^{128}$ steps are impossible, and $2^{64}$ steps are expensive but possible.

| What | Bits | A coincidence is expected after about |
|---|---|---|
| MD5 fingerprint | 128 | $2^{64}$ files, too few |
| SHA-256 fingerprint | 256 | $2^{128}$ files, fine |
| Random 96-bit nonces | 96 | $2^{48}$ messages. Stop at $2^{32}$ to be safe |
| Blocks of 3DES | 64 | $2^{32}$ blocks, about 34 gigabytes, too few |

That is why a 256-bit hash goes together with a 128-bit cipher key: both cost an attacker about $2^{128}$ steps.

### Try it

This program cuts SHA-256 down to 32 bits, so there are about 4 billion different fingerprints. Then it computes fingerprints of 0, 1, 2, … until one appears a second time.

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

It does not need billions of tries. Fewer than 400,000 are enough, because $\sqrt{2^{32}}=65536$ is the scale that matters.

### When the rule does not apply

Suppose Alice has signed a contract, and Eve wants *another* contract with the same fingerprint. Now one side is fixed. This is the question "who shares *my* birthday?", and it takes $2^n$ attempts, not $2^{n/2}$. The birthday rule helps Eve only if she can prepare both documents, for example if she writes the contract that Alice will sign.

:::check
After about how many files do you expect a collision for a hash with 384 bits? Give the exponent of 2.
Halve the number of bits.
$2^{192}$.
192

:::exercise
A website gives each user a random ID with 32 bits. The developer says: "There are four billion IDs, and we only have 200,000 users. There will be no duplicates." Is that right?
How many pairs are there? Compare with $2^{32}\approx4.3\cdot10^9$.
No. $200000^2/2=2\cdot10^{10}$ pairs, which is more than four billion. So you should expect several duplicates. With 122 random bits, as in the common UUID, you would need about $2^{61}$ users.

## Message authentication codes | macs | Mã xác thực thông điệp | Standard

At the end of stage 2, Eve changed "PAY 100" into "PAY 900" without being able to read the message. Now we can stop her. We have [hash functions](#hashes), which notice every change. We only have to use them in the right way.

### Why a plain fingerprint is not enough

First idea: Alice sends the order together with its fingerprint. Bob computes the fingerprint again and compares.

This finds accidents, such as a disturbed radio signal. It does not stop Eve. She changes the order, computes the new fingerprint herself, and sends both. Everyone can compute a hash, so Eve can too.

We need a fingerprint that only Alice and Bob can compute. So let the **shared key** take part in the calculation.

:::definition Message authentication code
A **MAC** is a short value, also called a **tag**, computed from a message *and* a secret key. Whoever has the key can compute and check it. Without the key, nobody can produce the right tag for a new message, even after seeing many messages with their tags.

```lab
mac
```

Alice sent "Pay Bob 100 dollars" with a tag. On the way, Eve changed "Bob" to "Eve". Bob computes the tag of what he received, and it does not fit. Make the two texts equal, and the tags agree. Then change the key: all tags change. Eve does not know the key, so she cannot compute the tag that Bob expects.

### How to mix in the key

The natural idea is to hash the key followed by the message. For SHA-256, this has a subtle flaw. Remember the [notebook](#hashes): the fingerprint *is* the final state of the notebook. So Eve can take the tag, put it into a notebook of her own, and *continue reading*. She gets a valid tag for "Pay Bob 100 dollars … and 900 to Eve" without knowing the key. This is called **length extension**.

The standard solution is **HMAC**. It hashes twice. The inner hash reads the key and the message. The outer hash reads the key and the inner result. Eve never sees the inner notebook, so she cannot continue it.

$$\text{tag}=H\big(\text{key}_2\,\|\,H(\text{key}_1\,\|\,\text{message})\big)$$

Here $\text{key}_1$ and $\text{key}_2$ are both made from the shared key, and $\|$ means "followed by". Every programming language has HMAC ready to use:

```python
import hashlib, hmac

key = b"shared secret"
tag = hmac.new(key, b"amount=100", hashlib.sha256).digest()
bad = hmac.new(key, b"amount=900", hashlib.sha256).digest()
print(hmac.compare_digest(tag, tag), hmac.compare_digest(tag, bad))  # True False
```

### Compare carefully

Why does the program use `compare_digest` and not simply `==`? An ordinary comparison stops at the first byte that differs. If the first byte is right, it takes a tiny bit longer. By measuring this, Eve can guess the first byte, then the second, and so on. `compare_digest` always looks at all bytes. The lesson on [side channels](#sidechannels) lets you try this attack.

### What a MAC cannot do

A MAC convinces *Bob*. Can he use it to convince a judge that Alice really placed the order? No. Bob has the same key, so he could have computed the tag himself. For evidence towards others, we need something that only Alice can make: a [digital signature](#signatures).

| | MAC | Digital signature |
|---|---|---|
| Key | Both have the same one | Private to sign, public to check |
| Who can make it | Alice and Bob | Only Alice |
| Proof towards others | No | Yes |
| Speed | Extremely fast | Much slower |

And if Eve records a valid message and sends it a second time, the tag still fits. How to deal with that comes in the lesson on [repeated messages](#replay).

:::check
Eve does not know the key and guesses a tag at random. The tag has 32 bits. One guess in how many is right on average?
How many different tags are there?
$2^{32}=4294967296$. Real tags have 128 or 256 bits.
4294967296|2^32

:::exercise
Alice and Bob use an unencrypted channel but add an HMAC to every message. Which of the four goals from the [beginning](#start) do they reach, and which not?
Go through reading, changing, pretending, and denying.
Integrity is reached, and Bob knows the message comes from someone with the key, so between the two of them it is authentic. Confidentiality is not reached: Eve reads everything. Non-repudiation is not reached either, since Bob could have made the tag himself.

## Authenticated encryption | aead | Mã hóa có xác thực | Standard

We now have two tools. A cipher hides a message but does not notice changes. A MAC notices changes but hides nothing. Alice's order needs both. Can we simply use one after the other?

In principle yes, but it matters in which order, and many programmers have got it wrong. So today both are packed into one tool, and it is the one you should use. If you remember only one lesson from this stage, let it be this one.

### The order matters

There are two natural ways to combine them.

- **Tag first, then encrypt everything.** Bob must decrypt before he can check. So his computer has to handle data that Eve may have changed, and the way it reacts can give away secrets. The [padding oracle](#modes) exploited exactly this.
- **Encrypt first, then tag the ciphertext.** Bob checks the tag first. If it is wrong, he throws the message away without decrypting anything.

The second way is the sound one. Old versions of the protocol behind the browser's padlock chose the first, and it caused trouble for years.

:::definition Authenticated encryption
An **AEAD** cipher takes a key, a nonce and a message, and returns the ciphertext with a tag. Decryption returns either the original message or an error, never anything in between. In addition, it can protect **associated data**, which stays readable but cannot be changed unnoticed.

Why would you want to protect something without hiding it? Think of a parcel. The address must be readable, or nobody can deliver it. But if Eve could stick another address on it, that would be bad. The letters "AD" in AEAD stand for such an address label.

### Using it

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

The message "meet at noon" is hidden. The label "to: Bob" is not, but it is protected: with "to: Eve", decryption fails. You need only three things: a random key, a fresh nonce for every message, and this one function.

### The names you will see

| Name | Built from | Typical use |
|---|---|---|
| **AES-256-GCM** | AES in counter mode, plus a very fast tag | Most websites |
| **ChaCha20-Poly1305** | ChaCha20, plus a fast tag | Phones, WireGuard |
| AES-GCM-SIV | GCM that forgives a repeated nonce | When nonces are hard to control |
| Ascon | One small, compact design | Tiny devices such as sensors |

Now you can read a line like `TLS_AES_256_GCM_SHA384`, which you may see in a browser's connection details: the data is protected by AES with a 256-bit key in the mode GCM, and the hash function is SHA-384.

:::warning GCM never forgives a repeated nonce
With counter mode alone, repeating a nonce reveals a mix of two messages. With GCM it is worse. From two such messages, Eve can also calculate the secret behind the tags, and then she can forge messages. Take a new nonce for every message, always.

:::check
A message has 1,000 bytes. AES-GCM needs no filling and adds a tag of 16 bytes. How many bytes do ciphertext and tag have together?
Counter mode keeps the length.
$1000+16=1016$. The nonce, 12 more bytes, is sent as well.
1016

:::exercise
A program decrypts a film of 4 gigabytes and shows it while it is still decrypting. The tag is checked at the very end. What is wrong, and how could it be done better?
What has already happened if the tag turns out to be wrong?
The viewer has already seen data that Eve may have changed. Better: cut the film into small pieces, each with its own tag, and show a piece only after checking it. The pieces must be numbered, or Eve could swap or remove some of them.

## Can a valid message arrive twice? | replay | Một thông điệp hợp lệ có thể đến hai lần không? | Established

Alice orders five monitors from Bob, and this time everything is perfect: encrypted, with a valid tag. Eve cannot read or change the message. So she does something simpler. She records it and sends it again. And again. Every copy has a valid tag, because every copy is genuine. Will Bob send 15 monitors?

This is called a **replay attack**. No amount of encryption prevents it. Bob has to remember what he has already seen.

### It also happens without Eve

Bob's confirmation gets lost on the way. Alice's phone waits, gives up, and sends the order again. That is normal behaviour on the internet. Again Bob receives the same order twice, and this time nobody is evil. So every shop has to solve this problem.

### Two different counters

There are two questions, and they need two different answers.

**"Have I already received this packet?"** Alice numbers her packets 1, 2, 3, and so on, and the number is protected by the tag. Bob keeps the number that he expects next. A packet with an old number is thrown away. This number is called a **sequence number**. It stops Eve's copies.

**"Have I already carried out this order?"** When Alice's phone repeats the order, it creates a *new* packet with a *new* number. The first check does not stop it. So the order itself needs an ID, chosen once by Alice's phone. Bob writes down every ID he has handled, together with the answer he gave. If the ID comes again, he does not send monitors again. He repeats the old answer.

Here is Bob's list after four packets, all with valid tags. He starts by expecting number 8.

| Packet number | Order | What Bob does |
|---|---|---|
| 8 | A17 | New. Sends the monitors and notes "A17 done" |
| 8 | A17 | Old number. Throws the packet away |
| 9 | A17 | New number, but A17 is done. Sends the old confirmation again |
| 10 | A18 | New number and new order. Sends the monitors |

The second line may have been Eve. The third was Alice's phone, which had not received the confirmation. Both are handled correctly.

### Do not confuse this with the nonce

The [nonce](#streams) also must not repeat, so it is easy to mix them up. The nonce is a rule for the *sender*: never encrypt two messages with the same nonce, or secrets leak. A replay is a problem of the *receiver*. Eve encrypts nothing. She sends an old packet with its old nonce, and it decrypts perfectly.

In a browser connection, [TLS](#tls) takes care of the packet numbers. The order ID is up to the shop. TLS cannot know whether two orders for five monitors are a mistake or a wish.

:::check
Every order is for 5 monitors. How many monitors has Bob sent after the four packets in the table?
Which lines led to a shipment?
Lines 1 and 4, so $2\cdot5=10$.
10

:::exercise
Bob's program keeps the list of finished orders only in memory. It crashes and restarts right after shipping A17. Alice's phone repeats A17. What happens, and how can Bob prevent it?
What does the program know after the restart?
The list is empty, so A17 looks new and is shipped twice. The list must be on disk, and "shipped" must be saved in the same step as the shipment is ordered. Otherwise a crash between the two steps leaves them in disagreement.

## Passwords and key derivation | passwords | Mật khẩu và dẫn xuất khóa | Standard

Alice has an account at Bob's shop, with a password. So Bob must be able to check passwords. What should he store? This lesson follows him through three attempts. It also answers a related question: how does a password become a key for AES?

### Attempt 1: store the passwords

A thief who copies Bob's database has everyone's password at once. And since many people use the same password in several places, their email accounts fall too. This has happened to large companies.

### Attempt 2: store a hash

Bob stores only the [SHA-256 fingerprint](#hashes) of each password. When Alice logs in, he computes the fingerprint of what she typed and compares. Nobody can turn a fingerprint back, so the thief learns nothing. Or does he?

The thief does not go backwards. He goes *forwards*: he computes the fingerprints of millions of likely passwords and looks for matches. A single graphics card tries about ten billion passwords *per second*, because SHA-256 was built to be fast. Every password of eight random letters and digits falls within a few hours.

There is a second problem. If two users have the same password, they have the same fingerprint. The thief sees it at a glance, and one calculation serves for all users.

### Attempt 3: a salt and a slow hash

Two changes repair this.

1. **A salt.** For each user, Bob generates a random value and hashes it together with the password. The salt is not secret and is stored next to the result. Now equal passwords look different, and the thief must start from zero for every single user.
2. **A slow hash.** Bob uses a function that is deliberately expensive, for example one tenth of a second per attempt, and that needs a lot of memory. Alice does not notice a tenth of a second when she logs in. The thief, who needs billions of attempts, notices it very much. The need for memory takes away the advantage of graphics cards.

```lab
password
```

Start with 8 letters and digits. Compare SHA-256 with bcrypt and Argon2id: hours turn into thousands of years. Then choose "digits" with length 4 and see that a bad password falls anyway. The slow hash buys time. It cannot rescue `1234`.

The recommended functions are **Argon2id**, **scrypt** and **bcrypt**. Python has scrypt built in:

```python
import hashlib, os
salt = os.urandom(16)
stored = hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1)
print(hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # True
print(hashlib.scrypt(b"Correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # False
```

The number `n` sets how much time and memory each attempt costs.

### From a secret to a key

The same functions turn a password into a key for encryption, for example when you protect a ZIP file or a laptop. This is called **key derivation**.

But sometimes the starting secret is already strong. In the next stage, Alice and Bob will create a shared secret with hundreds of random bits. Nobody can guess it, so slowness would be a waste. Here one uses a *fast* function, **HKDF**. It makes several independent keys from one secret: one for the direction from Alice to Bob, one for the other direction, and so on. If one of them leaks, the others stay safe.

| You start with | Use | Speed |
|---|---|---|
| A password that a person chose | Argon2id, scrypt, bcrypt | Slow on purpose |
| A strong random secret | HKDF | Fast |

### How much does the slowness help?

If one attempt costs as much as $2^{16}$ simple hashes, the thief needs $2^{16}$ times longer. In the language of [bits of security](#complexity), that adds 16 bits. It is as if every password were about three random characters longer.

:::check
A slow hash costs as much as $2^{20}$ fast ones. How many bits does it add to the thief's work?
Compare the exponents.
20 bits.
20

:::exercise
A company does not use salts. Instead, it adds the same secret word to every password before hashing. What is still wrong?
Look at two users with the same password.
They still get the same hash, so the thief sees who shares a password. If the secret word leaks, he can attack all users at once. Such a word, called a **pepper**, is a good addition if it is kept outside the database. It does not replace the salt.
