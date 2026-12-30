# 8. Inside the machine | What the processor does with all these numbers, how it can give secrets away and where keys live

## How 300 fits into two bytes | registers | Cách lưu 300 trong hai byte | Established

So far we have calculated on paper or let Python do it. From now on, we open the machine. First question: Python prints `300` without any trouble. But memory consists of [bytes](#bits), and a byte only goes up to 255. Where does 300 go?

### Running out of room

A processor calculates in **registers**. A register is a storage place inside the processor, like a line on a notepad with a fixed number of boxes. Imagine an old processor whose registers have 8 boxes, for 8 bits. We tell it to add 200 and 100.

You know the same situation from a car's odometer with three digits. After 999 comes 000, and the 1 at the front has no room. Here the boxes run out at 255. The processor keeps what fits, $300-256=44$, and remembers that something went over. This one remembered bit is called the **carry**.

So the answer consists of two parts:

$$300=1\cdot256+44$$

The carry goes into a second byte. There, 1 means "one 256", just as the 3 in 300 means "three hundreds". Two bytes together reach up to $255\cdot256+255=65535$.

```lab
carry
```

Set A to 255 and B to 0, then raise B to 1. In binary you see all eight ones turn into zeros and a carry fall out on the left. It is addition as you learned it at school, only with two digits instead of ten.

### Which byte comes first?

In memory, the two bytes, 1 and 44, lie next to each other. In which order? You write 300 with the largest part first. Many file formats and all the classic internet rules do the same: `01 2c` in hex. Most processors store the *small* part first: `2c 01`.

- **Big-endian**: the big end first, `01 2c`.
- **Little-endian**: the little end first, `2c 01`.

The strange names come from *Gulliver's Travels*, where two peoples go to war over which end of an egg to open. Neither is better. But both sides have to do the same, otherwise this happens:

```python
n = 200 + 100
print(divmod(n, 256))  # (1, 44)
data = n.to_bytes(2, "big")
print(data.hex())  # 012c
print(int.from_bytes(data, "little"))  # 11265
```

The bytes are intact. But the reader took 44 for the number of 256s and got $44\cdot256+1=11265$. If you ever see a wildly wrong number come out of a file or a network connection, think of this.

:::check
The 8-bit processor adds 250 and 20. Which number stays in the register?
The sum is 270. What remains after taking away 256?
$270-256=14$, and a carry of 1.
14

:::exercise
A file contains the two bytes `02 01`. Which number is that, read big-endian and read little-endian?
Which byte counts the 256s?
Big-endian: $2\cdot256+1=513$. Little-endian: $1\cdot256+2=258$. The file is the same both times. Only the reading differs, which is why every format must say which one it means.

## Big numbers in small registers | bignumbers | Số lớn trong thanh ghi nhỏ | Established

Today's registers have 64 bits. They hold numbers with up to 19 digits. But [RSA](#rsa) needs numbers with 617 digits. How does a processor calculate with numbers that do not fit into it?

You already know the answer. You cannot do $4738\cdot2951$ in your head either. You split the numbers into digits, multiply digit by digit, and add everything up.

### Digits for giants

The computer does the same with very large "digits". Each one is 64 bits, a whole register. Such a digit is called a **limb**. RSA-2048 needs $2048/64=32$ limbs. A 256-bit curve needs only 4.

School multiplication takes each digit of the first number times each digit of the second. For RSA-2048 that is $32\cdot32=1024$ small multiplications, for the curve only $4\cdot4=16$. Here you see in plain numbers why [short keys](#curves) are attractive.

### Saving one multiplication in four

Take $23\cdot45$. School does four products: $2\cdot4$, $2\cdot5$, $3\cdot4$ and $3\cdot5$. In 1960 Anatoly Karatsuba, a 23-year-old student, found that three are enough:

- Tens: $2\cdot4=8$.
- Ones: $3\cdot5=15$.
- Digit sums: $(2+3)\cdot(4+5)=45$. Take away the other two: $45-8-15=22$. That is exactly the middle part, $2\cdot5+3\cdot4$.

Put together: $8\cdot100+22\cdot10+15=1035$. For two-digit numbers it is not worth it. For numbers with thousands of digits, where each "digit" is itself a large number, it saves a great deal.

### Remainders without dividing

After every multiplication on a clock you need the remainder. That means dividing, and dividing is the slowest basic operation in a processor. In 1985 Peter Montgomery found a way around it.

Here it is in the decimal system. We are on the clock 7 and have the number 26. Dividing by 10 is easy for us if the last digit is 0. So we *make* it 0: we add a multiple of 7, which changes nothing on the clock 7. $26+14=40$. Now drop the zero: 4.

So 4 is the result of "26 divided by 10" on the clock 7. We did not divide by 7 once. The factor 10 that is now missing is dealt with by multiplying all numbers by 10 at the beginning. The computer uses a power of 2 instead of 10, and dropping zeros is then just shifting bits.

```python
def montgomery_reduce(t, n, bits):
    r = 1 << bits
    n_inv = pow(-n, -1, r)
    m = (t * n_inv) % r  # which multiple of n makes the last bits zero?
    u = (t + m * n) >> bits  # add it and drop the zeros
    return u - n if u >= n else u

n, bits = 3233, 12
a, b = 1000, 2000
am, bm = (a << bits) % n, (b << bits) % n  # the extra factor at the start
product = montgomery_reduce(am * bm, n, bits)
print(montgomery_reduce(product, n, bits), a * b % n)  # 2006 2006
```

### What this costs in practice

With [square and multiply](#powers), one can count roughly what a server has to do for RSA-2048:

- **Checking** a signature with $e=65537$ takes 17 multiplications on the clock $n$. That is so few because 65537 is binary `10000000000000001`.
- **Signing** takes about 2,500, because the secret exponent is long and mixed.
- With the [remainder trick](#crt), signing takes only about a quarter of the time.

So an RSA server works much harder than its visitors. Curves are much faster at signing. Their clocks are also chosen to be convenient. For the clock $p=2^{255}-19$, the number $2^{255}$ is equal to 19. So everything above bit 255 is simply multiplied by 19 and added at the bottom. X25519 got its name from this number.

:::check
How many limbs of 64 bits does a number with 4096 bits need?
Divide.
$4096/64=64$.
64

:::exercise
How much longer does one school multiplication take with 4096 bits than with 2048 bits? And how much longer does a whole signature take?
Count the small multiplications. The exponent gets longer, too.
One multiplication: $64^2/32^2=4$ times. The exponent has twice as many bits, so there are twice as many multiplications. Together that is about 8 times. This is why nobody uses RSA with 16,000 bits "just to be safe".

## Cryptography in silicon | hardware | Mật mã trong phần cứng | Established

You watch a film in high resolution over an encrypted connection. Your phone decrypts every byte, and it does not even get warm. How is that possible, with [ten rounds of AES](#aes) for every 16 bytes?

### One round, one instruction

In ordinary code, one AES round takes dozens of steps: look up each byte in the table, move it, mix it. Because AES is needed everywhere, processor makers built it in directly. Since about 2010, most processors have an instruction that means "do one complete AES round". The four steps then happen at once, in wiring made for the purpose.

| Task | Intel and AMD | ARM (phones) |
|---|---|---|
| An AES round | `AESENC` | `AESE`, `AESMC` |
| The tag in GCM | `PCLMULQDQ` | `PMULL` |
| SHA-256 | `SHA256RNDS2` | `SHA256H` |
| Randomness | `RDRAND` | `RNDR` |

You do not have to remember these names. But if you see `aes` in a list of processor features, you know what it is for.

### Working like an assembly line

It gets better. A round takes a few clock ticks, but the processor does not wait. Like in a car factory, the next block moves in while the first is still at the second station. So one round can start in almost every tick.

Let us estimate. A processor core ticks 4 billion times per second. One round starts per tick. A block of 16 bytes needs 10 rounds. So:

$$4\cdot10^9\cdot\frac{16}{10}=6.4\cdot10^9\text{ bytes per second}$$

That is 6.4 gigabytes per second on a single core. A high-resolution film needs perhaps 3 *mega*bytes per second. No wonder the phone stays cool.

### Why the mode matters

The assembly line works only if the next block is ready to go in. In [counter mode](#modes), it is: the numbers 1, 2, 3 can be encrypted independently. In chaining mode, CBC, each block needs the finished ciphertext of the one before. The line stands almost empty, and encryption is several times slower on the same processor.

If you like, measure your own computer:

```bash
openssl speed -evp aes-256-gcm
openssl speed -evp chacha20-poly1305
openssl speed rsa2048 ecdsap384 ed25519
```

The first two lines show bytes per second, the third signatures per second. You will see that signing is much slower than encrypting. That is why there is [hybrid encryption](#hybrid).

### Where the data is readable

Let us follow a file you download and save:

```mermaid
flowchart TD
  N["Network: encrypted"] --> T["Memory: readable"]
  T --> D["Disk: encrypted"]
```

In memory, it is in the clear, because the programs have to work with it. If your server stands in someone else's data centre, that may be a concern. Newer processors can encrypt the memory as well (AMD SEV, Intel TDX). Then the operator of the data centre cannot simply read along. This is called **confidential computing**.

### And the new methods?

[ML-KEM](#mlkem), the key exchange for the age of quantum computers, mainly multiplies many small numbers. Modern processors do 16 of those at once. So it is about as fast as X25519. Its disadvantage is larger messages, not time.

:::check
AES-256 has 14 rounds, AES-128 has 10. How many times as many round instructions does it need?
Divide.
$14/10=1.4$.
1.4

:::exercise
A backup is encrypted with AES-256 in CBC mode. The computer has 32 cores, but only one is busy. Why? What would you change?
What does each block wait for in CBC?
Each block needs the ciphertext of the previous one, so the work cannot be shared out. Better: split the file into large pieces and encrypt each with AES-GCM. Then all cores can work, and changes are noticed as well.

## From text to a TLS record | wire | Từ văn bản đến bản ghi TLS | Established

Alice types the word `café` into a chat on Bob's website and presses Enter. What exactly leaves her computer? In this lesson we count every byte. Later, when you look at a real connection with a diagnostic tool, the numbers will make sense.

### Four characters, five bytes

First, the word becomes [bytes](#bits). The letters c, a and f take one byte each. The é takes two.

```python
message = "café"
data = message.encode("utf-8")
print(len(message), len(data))  # 4 5
print(data.hex(" "))  # 63 61 66 c3 a9
```

### Packing it for the journey

The browser and the server already share a key. (How they got it is described in the lesson on [TLS](#tls).) Now the browser packs the five bytes. TLS, the protocol behind the padlock, calls such a package a **record**.

1. **Add a note.** One byte says what is inside: ordinary data, or a warning, for example. It is encrypted as well, so Eve does not see it.
2. **Encrypt** with [AES-GCM](#aead). That adds the 16-byte tag, which reveals any change.
3. **Put an address label on it.** Five readable bytes at the front say "this is a TLS record, and so many bytes follow". The receiver needs the length to know where the record ends.

Altogether:

$$5\text{ label}+5\text{ text}+1\text{ note}+16\text{ tag}=27\text{ bytes}$$

```lab
recordsize
```

Set the content length to 5 and compare. Then drag it to 16,384, the maximum. The packaging always costs 22 bytes. For one short word that is a lot. For a photo it is nothing.

### What Eve still sees

Eve cannot read the word. But she sees the length. If a page asks "yes or no?", the answer already gives itself away: "yes" makes 3 bytes, "no" makes 2. This is what the **padding** in the lab is for. The sender adds zeros so that all answers have the same length. The receiver removes them.

Raise the padding to 1 and set the content length to 2. The total is the same as with content length 3 and no padding. Eve can no longer tell them apart.

### At the other end

Bob's server reads the label, waits for the complete record, checks the tag, and only then hands the five bytes to the website. The website turns them back into `café`. The network does not promise to deliver a record in one piece. It may arrive in two halves, or two records at once. That is the reason why the length is on the label. The precise rules are in [RFC 8446, section 5](https://www.rfc-editor.org/rfc/rfc8446#section-5).

:::check
How many bytes does the record with `café` have if 8 bytes of padding are added?
Without padding there were 27.
$27+8=35$.
35

:::exercise
The browser sends the five bytes in two records, first 4 bytes and then 1. How many bytes is that in total? And what does the website have to watch out for?
Each record has its own packaging. Look at the last two bytes of the word.
$5+2\cdot22=49$ bytes. The é consists of two bytes, `c3 a9`, and they are now in different records. If the website turned each record into text immediately, both halves would be invalid. It has to wait until the character is complete.

## Side channels | sidechannels | Kênh kề | Established

A safe-cracker in a film puts an ear to the door and turns the dial. They do not calculate anything. They *listen*, because the lock clicks differently when a number is right.

Computers click, too. The formulas of RSA and AES may be perfect. But they run on a machine that needs time, uses power and gets warm. If any of that depends on the secret, it can be measured. This is called a **side channel**.

### Cracking a PIN with a stopwatch

A program checks a 4-digit PIN in the obvious way: compare the first digit, then the second, and stop as soon as one is wrong. That is sensible and quick. But it means that the more digits are right, the longer it takes.

```lab
timing
```

Try it. Leave the comparison on "stops at the first difference". Change only the first digit until the time goes up. Then you have the first digit. Go on with the second.

Trying all PINs would take up to 10,000 attempts. This way, at most 10 per digit are enough, 40 in total. Then switch to "always checks everything": the time is always the same, and the trick no longer works.

That is not just a game. In 2003, David Brumley and Dan Boneh measured the answering times of a web server over the network and worked out its private RSA key.

### What else gives things away

| Trace | What happens |
|---|---|
| Time | [Square and multiply](#powers) multiplies only when a bit is 1. More ones take longer |
| Memory speed | A recently used table entry comes back faster. This shows which one AES looked up |
| Power use | A chip card draws a little more power for some bytes. After many measurements, the key is visible |
| Guessing ahead | Processors start work early on suspicion. In 2018, Spectre and Meltdown used the traces to read other programs' memory |
| Mistakes | Disturb a chip card during an RSA calculation, and the wrong result can [reveal a prime](#crt) |

### Code that always takes the same time

The way out: write programs so that their course does not depend on the secret. There are three rules.

1. No "if" that depends on a secret.
2. No memory address that depends on a secret.
3. No instruction that takes a different time for different numbers, such as division.

How do you choose between two values without "if"? With a mask of bits:

```python
def select(bit, a, b):
    """Return a if bit is 1 and b if bit is 0, without an if."""
    mask = -bit  # all zeros, or all ones
    return (a & mask) | (b & ~mask)

print(select(1, 1234, 9999), select(0, 1234, 9999))  # 1234 9999
```

If the bit is 1, the mask consists of ones and lets `a` through. If it is 0, it lets `b` through. The computer does the same work in both cases.

Even specialists slip up here. In 2024 it was found that several programs for the brand-new method [ML-KEM](#mlkem) contained a single division with a secret number. That was enough to leak the key. The problem was named KyberSlash.

:::warning Do not write your own cryptography for real use
This is the strongest reason. A home-made program can calculate everything correctly, pass every test, and still give away its key. For learning, go ahead. For real data, use an established library.

:::check
A PIN has 6 digits, and the program stops at the first wrong one. How many attempts are enough in the worst case?
Ten attempts per digit.
$6\cdot10=60$ instead of a million.
60

:::exercise
A programmer keeps the bad comparison but adds a random pause after it. Is the problem solved?
What happens if you measure 10,000 times and take the average?
No. The random pauses average out over many measurements, and the small difference remains. Eve needs more attempts, nothing else. If the noise is $\sigma$ and the difference $\delta$, then roughly $(\sigma/\delta)^2$ measurements are enough. Only code that always takes the same time removes the cause.

## Where keys live | keystorage | Khóa nằm ở đâu | Established

A 256-bit key has 32 bytes. That is less than this sentence. Whoever copies those 32 bytes from Bob's server *is* Bob from then on, as far as every computer in the world is concerned. All the mathematics so far rests on nobody doing that. So where should Bob put his private key?

### Four places, from bad to good

**In the program code.** That is where beginners put it, because it is convenient. The code goes to colleagues, into backups, and perhaps into a public repository. There, automatic programs search for keys and find them within minutes. Never do it.

**In a file that only the server may read.** This is what most websites do. It is acceptable. But anyone who gains full control of the computer can copy the file, and nobody notices.

**With a key service.** Large companies run a service that keeps all keys and hands them out or uses them only for those with permission. Every use is written down. Then you can at least see afterwards what happened.

**In a chip that never gives it away.** The key is created inside the chip and never leaves it. The computer can only ask: "please sign this." You own several such chips. Your bank card has one, your phone keeps the keys for [passkeys](#families) in one, and most laptops contain one called a **TPM**. The large version for banks and certificate authorities is called an **HSM**, a hardware security module. It erases everything when someone opens it.

### Having and using are different

What does the chip change if a burglar takes over the computer? They can still tell the chip to sign things, as long as they are inside. But once they have been thrown out, it is over. They do not have the key. If it was in a file, they can go on pretending to be Bob from home for as long as the key is valid.

### A key has a life

```mermaid
flowchart TD
  G["Create"] --> U["Use"]
  U --> R["Replace regularly"]
  R --> U
  U --> V["Stolen? Declare it invalid"]
  R --> X["Destroy the old one"]
  V --> X
```

**Replace it regularly.** If a key is replaced every 90 days, a theft that nobody notices is useful for 45 days on average, not for ever.

**One key for one job.** If a key signs and decrypts, a mistake in one job endangers the other.

**Think about loss.** If the only key to a backup is gone, the backup is gone. You can [split a key](#sharing) so that any three out of five people can restore it together.

### Three commands for a key file

```bash
chmod 600 server.key
openssl pkey -in server.key -aes256 -out enc.key
git log --all --full-history -- '*.key' '*.pem'
```

The first allows only the owner to read the file. The second makes a copy that is protected by a password. The third checks whether a key was ever put into a Git repository.

:::warning Deleting is not enough
If a private key was ever in a repository, an e-mail or a chat, consider it stolen. Copies are in places you do not know. Make a new key and have the old certificate [revoked](#revocation).

:::check
Five servers use the same private key. The risk that one server is broken into within a year is 1% each. Roughly how likely is it that the key gets out, in percent?
For small probabilities, adding them is close enough.
About 5%. Exactly: $1-0.99^5\approx0.049$.
5|4.9

:::exercise
A laptop keeps its key in a TPM. It catches malware. What can the malware do now, and what can it do after it has been removed?
Distinguish between using the key and having it.
While it is running, it can have the TPM sign or decrypt anything. After that, it has nothing. Things it had signed in the meantime remain signed, though, and what it had decrypted is known. So the key should still be replaced.

## One backup, two kinds of keys | envelope | Một bản sao lưu, hai loại khóa | Established

Bob keeps backups of 1,000 large files in the cloud, all encrypted. His security rules say: replace the key every year. Does he have to download, decrypt and re-encrypt terabytes of data every January?

If he used one key for everything, yes. With two layers of keys, it takes a few seconds.

### Keys in an envelope

Think of a building with 1,000 rooms. Each room has its own key. All these keys are in a cabinet, and the cabinet has one main key. If the main key must be replaced, you change the lock on the cabinet. The 1,000 rooms stay as they are.

For Bob's files, that means:

1. For each file, his program makes up a new random key, the **data key**. With it, it encrypts the file.
2. The data key itself is encrypted with the **main key**. This is called **wrapping**.
3. The encrypted file and the wrapped data key are stored next to each other.

```mermaid
flowchart TD
  M["Main key, stays in the key service"] --> W["Wraps the data key"]
  D["Data key, new for each file"] --> W
  D --> F["Encrypts the file"]
  W --> S["Stored together in the cloud"]
  F --> S
```

The main key never leaves the [key service](#keystorage). To open a file, Bob's program sends the wrapped data key there. The service checks whether the program has permission, unwraps it and sends it back. This arrangement is called **envelope encryption**. All large cloud providers work this way.

It has a second advantage. Whoever steals the cloud storage has the encrypted files and the wrapped keys. Without the key service, that is useless.

### Two kinds of "replace the key"

**The yearly change.** The main key is replaced as a precaution. The service unwraps the 1,000 data keys and wraps them with the new main key. That is $1000\cdot32$ bytes, 32 kilobytes. The terabytes stay untouched.

**A data key was stolen.** Now a new envelope does not help. The thief already has what was *inside*. The file belonging to this key must be encrypted again with a new data key. And if the thief also has a copy of the old encrypted file, they can read that for ever.

So always ask first: *which* key is affected, and *why* is it being changed?

In the documentation of cloud services, you will find the abbreviations DEK (data encryption key) for the data key, KEK (key encryption key) for the main key, and KMS for the key service. Google has a good [description](https://cloud.google.com/kms/docs/envelope-encryption).

:::check
A thief copies ten encrypted files with their wrapped data keys, but has no access to the key service. How many files can they read?
What do they have to open first?
None. They cannot unwrap a single data key.
0|zero|none

:::exercise
Bob has replaced the main key and wants to delete the old one. What must he check first?
Think of the backups from last year.
Whether any data key is still wrapped with the old main key. That includes old copies he may have forgotten. If he deletes the old main key too early, those files are lost for ever. A good test is to restore a few old backups before deleting it.
