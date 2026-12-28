# 8. Inside the machine | How processors run cryptography, how it leaks and where keys live

## How 300 fits into two bytes | registers | Cách lưu 300 trong hai byte | Established

A **register** is a small storage location inside a processor. Its arithmetic logic unit (ALU) reads operands and writes a result. Imagine a machine with eight-bit unsigned registers. Its largest stored value is $2^8-1=255$. What happens to 200 + 100?

### One carry, two places

Start with the rightmost column. Adding two binary ones gives zero in that column and carries one to the next. A carry beyond the left edge of the byte has weight 256. On our machine, the ALU writes the low byte and sets a carry flag. A later instruction can use that flag when adding the next pair of bytes.

```lab
carry
```

Try 255 + 0 and then 255 + 1. For any two bytes the sum is $256h+l$, with $h$ either 0 or 1 and $0\le l<256$. This is exactly the quotient and remainder from [clock arithmetic](#modular).

### Memory has an order

For 300 the high byte is 1 and the low byte is 44. In hex they are `01` and `2c`. **Big-endian** places the high byte at the first address. **Little-endian** puts the low byte there. The processor and a file format can use different conventions.

```python
n = 200 + 100
print(divmod(n, 256))  # (1, 44)
data = n.to_bytes(2, "big")
print(data.hex())  # 012c
print(int.from_bytes(data, "little"))  # 11265
```

The bytes survived unchanged. The decoder assigned the weight 256 to the wrong byte. Read the [integer conversion documentation](https://docs.python.org/3/library/stdtypes.html#int.to_bytes) before choosing an order.

:::check
What low byte in decimal remains after 250 + 20?
Remove one unit of 256.
270 minus 256 leaves 14.
14

:::exercise
Decode the two bytes `02 01` as an unsigned integer in each order.
Which byte has weight 256?
Big-endian gives 513. Little-endian gives 258. Neither interpretation changes the stored bytes.

## Big numbers in small registers | bignumbers | Số lớn trong thanh ghi nhỏ | Established

A processor multiplies 64-bit numbers. RSA needs numbers with 2048 bits. This lecture shows what happens in between.

### Limbs

A large number is stored as a list of 64-bit digits called **limbs**, just as you write a number in decimal digits. RSA-2048 needs 32 limbs, a 384-bit curve 6 and a 256-bit curve 4:

$$a=\sum_{i=0}^{31}a_i\,2^{64i},\qquad 0\le a_i<2^{64}.$$

School multiplication combines every limb of one number with every limb of the other. For RSA-2048 that is $32^2=1024$ machine multiplications, each producing a 128-bit result. Karatsuba's trick replaces 4 half-size products by 3:

$$(a_1x+a_0)(b_1x+b_0)=a_1b_1x^2+\big[(a_1+a_0)(b_1+b_0)-a_1b_1-a_0b_0\big]x+a_0b_0.$$

### Avoiding division

Reducing modulo $n$ needs a division, the slowest arithmetic instruction. **Montgomery multiplication** avoids it. It stores $a$ as $aR\bmod n$ with $R=2^{2048}$. Then reduction needs only division by $R$, which is a shift.

```python
def montgomery_reduce(t, n, bits):
    r = 1 << bits
    n_inv = pow(-n, -1, r)
    m = (t * n_inv) % r  # keeps the low bits
    u = (t + m * n) >> bits  # exact: the low bits are zero
    return u - n if u >= n else u

n, bits = 3233, 12
a, b = 1000, 2000
am, bm = (a << bits) % n, (b << bits) % n
product = montgomery_reduce(am * bm, n, bits)
print(montgomery_reduce(product, n, bits), a * b % n)  # 2006 2006
```

### Adding it up

| Operation | Rough count for RSA-2048 |
|---|---|
| Verify with $e=65537$ | 17 multiplications modulo $n$ |
| Sign without tricks | about 2,500 multiplications modulo $n$ |
| Sign with the [remainder trick](#crt) | about a quarter of that work |

That is why an RSA server spends far more effort signing than its visitors do verifying. Curves need shorter numbers and are faster at signing.

Primes for curves are chosen for easy reduction. With $p=2^{255}-19$ we have $2^{255}\equiv19\pmod p$. So the upper half of a product is multiplied by 19 and added to the lower half.

:::check
How many 64-bit limbs does a 4096-bit number need?
Divide.
$4096/64=64$.
64

:::exercise
Estimate how many times slower one school multiplication of 4096-bit numbers is than one of 2048-bit numbers.
Count limb products.
$64^2/32^2=4$ times. The exponent also doubles, so a full private operation is about 8 times slower.

## Cryptography in silicon | hardware | Mật mã trong phần cứng | Established

Your processor probably encrypts several gigabytes per second per core. It can do so because AES is built in as an instruction.

### Special instructions

| Task | x86 | ARM |
|---|---|---|
| One AES round | `AESENC` (AES-NI, since 2010) | `AESE`, `AESMC` |
| Polynomial multiplication for GCM | `PCLMULQDQ` | `PMULL` |
| SHA-256 rounds | `SHA256RNDS2` | `SHA256H` |
| Randomness | `RDRAND`, `RDSEED` | `RNDR` |

A round that takes dozens of instructions in ordinary code becomes one. The instruction has a delay of a few clock cycles, but a new one can start in almost every cycle. In [CTR mode](#modes) the blocks are independent, so the processor works on many at once. In CBC encryption each block waits for the one before, and this parallelism is lost.

### Estimate the speed

Suppose a core runs at 4 GHz and can start one AES round per cycle. AES-128 needs 10 rounds for 16 bytes, so

$$4\cdot10^9\cdot\frac{16}{10}\approx6.4\cdot10^9\ \text{bytes per second}.$$

You can measure your own machine:

```bash
openssl speed -evp aes-256-gcm
openssl speed -evp chacha20-poly1305
openssl speed rsa2048 rsa4096 ecdsap384 ed25519
lscpu | grep -o -w -E 'aes|sha_ni|pclmulqdq|vaes' | sort -u   # Linux
```

### From wire to disk

```mermaid
flowchart LR
  N["Network card"] --> K["Kernel"] --> T["TLS library, AES in the CPU"] --> A["Application"]
  A --> F["File system"] --> X["XTS layer, AES in CPU or controller"] --> D["Disk"]
```

Data is encrypted on the wire and again on the disk, but it is readable in memory in between. **Memory encryption** (AMD SEV, Intel TDX) encrypts RAM as well, so that a cloud operator cannot simply read a guest's memory. This is called confidential computing.

### Post-quantum in hardware

[ML-KEM](#mlkem) and ML-DSA spend most of their time on hashing with SHA-3 and on multiplying short polynomials with small coefficients. Vector instructions such as AVX2 handle 16 coefficients at a time. As a result, ML-KEM is about as fast as X25519. Its cost is size, not time.

:::check
AES-256 has 14 rounds instead of 10. By what factor does the number of round instructions rise?
Divide.
$14/10=1.4$.
1.4

:::exercise
A backup job encrypts with AES-256-CBC on a 32-core machine and uses only one core. Why, and what would you change?
Look at how CBC links blocks.
Each CBC block needs the previous ciphertext block, so one stream cannot be split. Switch to AES-GCM or split the file into independently encrypted chunks. Both use all cores, and GCM also detects changes.

## From text to a TLS record | wire | Từ văn bản đến bản ghi TLS | Established

Type `café` using the single character `é`. A program holds four Unicode code points. A network connection carries bytes. [UTF-8](https://www.rfc-editor.org/rfc/rfc3629) represents the final character with two bytes, so the program hands five bytes to the TLS library.

```python
message = "café"
data = message.encode("utf-8")
print(len(message), len(data))  # 4 5
print(data.hex(" "))  # 63 61 66 c3 a9
```

### What the library adds

Assume the handshake has finished. Use one TLS 1.3 application record with AES-128-GCM, a 16-byte authentication tag and no extra protocol around the message. A **record** is a unit that TLS protects together.

1. Append a one-byte content type to the message. Add any chosen zero padding.
2. Encrypt and authenticate this inner plaintext. The outer header is visible and authenticated as additional data.
3. Send the five-byte outer header followed by the encrypted bytes and tag. The header's length field counts only what follows it.

```lab
recordsize
```

For $n$ content bytes and $p$ padding bytes, the total is $5+n+1+p+16$. With no padding our five bytes occupy 27 bytes. This count excludes TCP, IP and link headers. A TCP stream can carry multiple records in one segment or split one record across segments.

### At the receiver

The library buffers the record and verifies it before releasing application data. It removes padding and the inner type, then the application decodes the bytes. The TLS library need not know the language of the text. See [RFC 8446, section 5](https://www.rfc-editor.org/rfc/rfc8446#section-5).

:::check
How many total bytes does the example record use with eight bytes of padding?
Add eight to the original total.
The 27 bytes grow to 35.
35

:::exercise
What changes if the sender splits the five bytes across two nonempty unpadded records?
Count the fixed cost twice.
The total becomes 49 bytes. The application may need to buffer a partial UTF-8 character across reads.

## Side channels | sidechannels | Kênh kề | Established

The mathematics can be perfect while the machine whispers the key. A **side channel** is any physical effect that depends on secret data: time, power, radiation, sound, or the state of a cache.

### Timing

```lab
timing
```

Set the comparison to stop at the first difference and find the PIN one digit at a time. If a secret has $\ell$ symbols from an alphabet of size $q$, the attack needs about $q\ell$ tries instead of $q^\ell$. In 2003 David Brumley and Dan Boneh extracted an RSA key from a web server by measuring response times over a network.

### The main channels

| Channel | Example |
|---|---|
| Time | Early exit in comparisons, branches on key bits in [square and multiply](#powers) |
| Cache | Table lookups in AES. Which cache line was used reveals the index |
| Power, radiation | Smart cards. Statistics over many traces reveal key bytes |
| Speculation | Spectre and Meltdown read memory across process borders (2018) |
| Faults | A disturbed RSA calculation [reveals a factor](#crt) |

### Constant-time programming

Three rules cover most cases:

1. No branch depends on a secret.
2. No memory address depends on a secret.
3. No instruction with variable duration, such as division, gets secret input.

```python
def select(bit, a, b):
    """Return a if bit is 1 and b if bit is 0, without branching."""
    mask = -bit  # 0 or ...1111
    return (a & mask) | (b & ~mask)

print(select(1, 1234, 9999), select(0, 1234, 9999))  # 1234 9999
```

Python itself is not constant-time. Real code is written in C or assembly and checked with special tools, because compilers can turn a careful mask back into a branch. In 2024 the KyberSlash problem showed that a single division instruction in several ML-KEM implementations leaked secret data.

:::warning
This is the strongest reason for the rule "do not write your own cryptography". A home-made version that gives correct results can still give away its key.

:::check
A PIN has 6 digits, and the comparison leaks after each digit. How many guesses are enough in the worst case?
Ten per digit.
$6\cdot10=60$, instead of a million.
60

:::exercise
Someone adds a random delay to hide timing differences. Does that solve the problem?
What does averaging do?
No. The random part averages out over many measurements while the difference stays. With noise $\sigma$ and difference $\delta$, about $(\sigma/\delta)^2$ measurements suffice. Only code whose duration does not depend on the secret fixes the cause.

## Where keys live | keystorage | Khóa nằm ở đâu | Established

A 256-bit key takes 32 bytes. Whoever copies those bytes becomes you. The best place for a key is one from which it cannot be copied.

### From weak to strong

| Place | Who can take the key | Typical use |
|---|---|---|
| Source code, Git | Everyone who sees the repository, forever | Never |
| File with strict permissions | Administrators, malware with their rights, backups | Web servers |
| Encrypted file with a passphrase | Whoever learns the passphrase | Personal keys |
| Secrets manager, cloud KMS | Those with access rights. Use is logged | Applications |
| TPM, Secure Enclave, Android StrongBox | Nobody. The device can still misuse it while compromised | Laptops, phones, passkeys |
| Smart card, security key | Nobody without the device and its PIN | People, code signing |
| Hardware security module (HSM) | Nobody. It erases itself when opened | Certificate authorities, banks |

Hardware keeps the key inside and offers only operations: "sign this", "decrypt that". An attacker who takes over the computer can use the key for a while but cannot carry it away.

### The life of a key

```mermaid
flowchart LR
  G["Generate"] --> D["Distribute"] --> U["Use"] --> R["Rotate"] --> U
  U --> V["Revoke if leaked"] --> X["Destroy"]
  R --> X
```

- **One key, one purpose.** Do not sign and decrypt with the same key.
- **Rotate.** A key that is replaced every 90 days limits the damage of an unnoticed theft. If an attacker obtains a key at a random moment, they can use it for 45 days on average.
- **Plan for loss.** If the only key to a backup is gone, so is the backup. [Secret sharing](#sharing) lets, say, 3 of 5 people restore it.

### Protecting a key file

```bash
chmod 600 server.key                              # only the owner may read it
openssl pkey -in server.key -aes256 -out enc.key  # adds a passphrase
git log --all --full-history -- '*.key' '*.pem'   # was one ever committed?
```

:::warning
If a private key was ever pushed to a repository, sent by email or pasted into a chat, treat it as leaked. Deleting the file does not help. Create a new key and [revoke](#revocation) the old certificate.

:::check
A shared key is known to $n=5$ servers. If each server is compromised with probability 0.01 per year, what is the approximate chance in percent that the key leaks within a year?
For small probabilities, add them.
$1-0.99^5\approx0.049$, so about 4.9%, or roughly 5%.
5|4.9

:::exercise
A TPM guarantees that the key cannot be copied. The laptop is infected with malware. What can the malware do, and what changes once it is removed?
Distinguish using from having.
While it is active, it can ask the TPM to sign or decrypt on its behalf. After it is removed, the attacker has no copy of the key and can do nothing further. With a key in a file, the attacker could go on impersonating you.

## One backup, two kinds of keys | envelope | Một bản sao lưu, hai loại khóa | Established

A backup service must rotate a key for 1,000 large files. Will it need to download and encrypt every file again? The answer depends on **which key changed**.

### Write a file

1. Use a fresh, randomly generated **data encryption key** (DEK) for the file. A supported authenticated encryption library protects the contents. Follow its rules for nonces and large files.
2. A key management service (KMS) protects the DEK under a **key encryption key** (KEK). This operation is called wrapping. The KEK stays inside the service.
3. Store the wrapped DEK, the KEK reference, the encrypted file and the metadata needed for authenticated decryption. Bind the file identity to the protected data. Keep plaintext keys out of logs.

```mermaid
flowchart TD
  A["File and DEK"] --> B["Encrypted file"]
  C["DEK and KMS key"] --> D["Wrapped DEK"]
  B --> E["Backup bundle"]
  D --> E
```

To restore, an authorised service unwraps the DEK and verifies the file as it decrypts. A storage account with permission to read the bundle alone cannot perform this restore. Check who can also request unwrapping.

### Routine rotation or incident?

For routine KEK rotation, a provider may offer a rewrap operation. With one DEK per file, $1000$ files require $1000$ new wrappers if all must move to the new KEK. The file ciphertext can stay unchanged when its authenticated metadata permits this. Changing the default KEK version may only affect future writes.

If a DEK was exposed, rewrapping that same DEK leaves the exposure in place. Follow the incident plan, generate a fresh DEK and re-encrypt affected data. Copies already obtained remain a separate risk. See [envelope encryption](https://cloud.google.com/kms/docs/envelope-encryption).

:::check
A restore process can download the bundle but cannot use the KEK. How many of its ten files can it recover without other keys?
Which operation comes first?
It cannot unwrap any DEK, so zero files.
0|zero

:::exercise
What should happen before retiring the old KEK version?
Think about older backup generations.
Inventory every reference including retained snapshots. Test restores using the new version, and retain the old one securely for any backups that still require it.
