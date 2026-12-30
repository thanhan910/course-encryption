# 11. The wider family | Splitting secrets, calculating with hidden numbers, proving without telling, and special-purpose encryption

## Secret sharing and threshold keys | sharing | Chia sẻ bí mật và khóa ngưỡng | Proved here

Bob's company has one main key. If only Bob has it and he has an accident, everything is lost. If all five managers have a copy, any one of them can misuse it. What he would like: **any three of the five together** can open the safe, but two cannot.

It sounds like a legal contract. It can be done with a ruler.

### Two points make a line

Let us start with the smaller case: two people, and both are needed.

The secret is 13. Draw a point at height 13 on the left edge, where $x=0$. Now draw *any* straight line through it, for example one that rises by 2 with every step:

- At $x=1$ it is at 15. Alice gets this point.
- At $x=2$ it is at 17. Bob gets this one.

If both put their points together, they lay a ruler against them and read off the left edge: 13.

And what does Alice know on her own? One point. Through one point you can draw a line in every direction. It could start at 13, but just as well at 6 or at 100. She knows *nothing* about the secret.

```lab
shamir
```

Move "Attacker's guess". The dashed line goes through share 1 whatever you choose. Every guess fits.

### Three out of five

For three people, we need a curve that is fixed only by three points. That is a parabola, $y=s+a_1x+a_2x^2$. The secret $s$ is again at the left edge. The numbers $a_1$ and $a_2$ are random. Each of the five managers gets one point on it. Three points fix the parabola, two do not.

:::definition Shamir's secret sharing
To need $t$ people, choose a random polynomial $f$ of degree $t-1$ with $f(0)=s$. Person number $i$ gets $f(i)$. All calculations are done [on a clock](#fields) with a large prime.

The clock is there so that nobody can guess anything from the size of the numbers. Adi Shamir, the S in RSA, published this in 1979.

:::theorem
Any $t$ shares give the secret. With $t-1$ shares, every secret is still equally possible.

:::proof
Two different polynomials of degree less than $t$ meet in at most $t-1$ points. So $t$ points leave only one polynomial. If only $t-1$ shares are known, take any candidate for the secret as an additional point at $x=0$. Together that is $t$ points, and exactly one polynomial goes through them. So there is exactly one curve for every candidate, and all were equally likely to be drawn.

That is perfect secrecy, as with the [one-time pad](#onetimepad). No computer, however fast, can help.

```python
import secrets
P = 2**127 - 1

def split(s, t, n):
    f = [s] + [secrets.randbelow(P) for _ in range(t - 1)]
    return [(x, sum(c * pow(x, k, P) for k, c in enumerate(f)) % P) for x in range(1, n + 1)]

def join(shares):
    total = 0
    for i, (xi, yi) in enumerate(shares):
        w = 1
        for j, (xj, _) in enumerate(shares):
            if i != j:
                w = w * xj * pow(xj - xi, -1, P) % P
        total = (total + yi * w) % P
    return total

shares = split(20261227, 3, 5)
print(join(shares[:3]))  # 20261227
print(join([shares[0], shares[2], shares[4]]))  # 20261227
print(join(shares[:2]) == 20261227)  # False
```

`join` finds the curve through the points and reads off its value at 0.

### Never put it together at all

One weak moment remains: when three managers join their shares, the whole key is in one place. **Threshold signatures** avoid that, too. Each of the three calculates part of a signature with their share. The parts are combined into one ordinary signature. The complete key never exists anywhere.

:::check
With "3 out of 5", how many people may lose their share without the secret being lost?
Three must be left.
$5-3=2$.
2

:::exercise
A colleague has a simpler idea: cut a 256-bit key in the middle and give each of two people one half. Why is that worse?
How much does one person know now?
Half the key. They only have to try $2^{128}$ possibilities instead of $2^{256}$. With a 128-bit key it would be just $2^{64}$, and that is feasible. Better for two people: one gets a random number $r$, the other gets key $\oplus\,r$. Then each has nothing but noise.

## Computing on encrypted data | homomorphic | Tính toán trên dữ liệu mã hóa | Established

Five colleagues want to know their average salary, but nobody wants to tell theirs. A cloud service could calculate it. But then the service would know all the salaries. Can someone calculate with numbers without seeing them?

Imagine a jeweller's glove box: a locked glass box with gloves built into it. A worker can put their hands in and work on the gold. They cannot take it out. We are looking for a glove box for numbers.

### You have already seen one

In the lesson on [holes in textbook RSA](#rsa-practice), Eve multiplied two locked numbers, and Bob opened the product. She locked 2 as 8, took Alice's locked 4, which was 31, and multiplied. The result opened to $2\cdot4=8$. There it was a weakness. Here it is exactly what we want. We only need it for *adding*.

### Paillier's trick

In 1999, Pascal Paillier found a method for adding. Its core fits on one line. Take $n=15$ and calculate on the clock $n^2=225$:

$$16^2=256\equiv31=1+2\cdot15$$

$$16^3=4096\equiv46=1+3\cdot15$$

Do you see it? The number 2 is hidden in 31, the 3 in 46. Now multiply the two hidden numbers: $31\cdot46=1426$, which leaves $76=1+5\cdot15$ on the clock 225. Inside is $2+3=5$. Somebody *multiplied* and thereby *added*, without knowing the 2 or the 3.

So far, of course, everyone can see the hidden number. So each is also multiplied by a random disguise $r^n$, which only the owner of the primes of $n$ can remove:

$$E(m)=(1+n)^m\cdot r^n\bmod n^2$$

$$E(a)\cdot E(b)=E(a+b)$$

```lab
paillier
```

Whoever multiplied the two large numbers in the lab has seen neither 20 nor 31. For the salaries, this means: everyone encrypts theirs, the service multiplies all five, and only the sum is decrypted. Divided by five, that is the average.

### Any calculation at all

If you can add *and* multiply, you can build any program from that. For a long time, nobody knew whether there was a method for both. In 2009, Craig Gentry found the first. It is called **fully homomorphic encryption**, FHE for short.

Today's methods hide the number under a little [noise](#lwe). Every calculation makes the noise louder. If it gets too loud, the number is lost. So the noise has to be reduced from time to time, and this step is expensive.

That is the catch: such calculations are thousands to millions of times slower than normal ones. Nobody runs a computer game that way. But for small, important questions it is used: "Is this password in the list of stolen passwords?" without revealing the password.

:::warning Changeable on purpose
Anyone can change such a ciphertext, that is the whole point. So it cannot protect against [manipulation](#aead). You need something in addition for that.

:::check
Two numbers are encrypted with Paillier's method. What does the service have to do with the two ciphertexts so that the numbers inside are added?
Look at the calculation with 31 and 46.
Multiply them.
multiply|multiplication|multiplying|product|multiply them

:::exercise
You have the encrypted number $E(m)$ and want the encrypted fivefold of it, $E(5m)$. You cannot decrypt. How do you do it?
Five times is adding five times.
Multiply the ciphertext by itself so that it appears five times: $E(m)^5=E(m+m+m+m+m)=E(5m)$. This only works because you know the 5. Multiplying two *encrypted* numbers is not possible with Paillier. For that you need FHE.

## Zero-knowledge proofs | zeroknowledge | Chứng minh không tiết lộ | Established

At the entrance to a bar, you have to prove that you are over 18. You show your identity card. Now the doorman also knows your name, your address and your birthday. He only needed a "yes".

Can you prove that something is true without revealing anything else? It sounds impossible. A cave shows that it works.

### The cave

A cave has a circular passage. In the middle of the circle, there is a locked door. Peggy claims to know the magic word that opens it. Victor does not believe her. She does not want to tell him the word.

```mermaid
flowchart TD
  E["Entrance, where Victor waits"] --> L["Left passage"]
  E --> R["Right passage"]
  L --> D["Locked door"]
  R --> D
```

1. Peggy goes in and picks left or right. Victor waits outside and does not see which.
2. Victor comes to the fork and calls: "Come out on the left!" or "on the right!", as he likes.
3. Peggy comes out where he wants.

If she knows the word, she always manages. If necessary, she walks through the door. If she does not know it, she must be on the right side by luck. That works in half of all cases. After 20 rounds, a cheat has a chance of $1/2^{20}$, less than one in a million. Victor is convinced.

What has he learned about the word? Nothing. He could even have staged a film of the whole thing with a friend who has no idea: agree on the sides beforehand. Something that you can produce yourself teaches you nothing.

:::definition Zero-knowledge proof
A conversation that convinces the other side that a claim is true, that a liar survives only with tiny probability, and from which the other side learns nothing but that the claim is true.

### The same with numbers

Peggy knows a private key $x$, and everyone knows the public key $y=g^x$ on a clock. She wants to show that she knows $x$. This is the method of Claus Schnorr.

Let us take the clock 23 and $g=2$. The powers of 2 repeat there after 11 steps, so exponents are calculated on the clock 11. Peggy's secret is $x=7$, so $y=2^7\bmod23=13$.

1. Peggy picks a random number, $r=5$, and sends $t=2^5\bmod23=9$.
2. Victor picks a challenge: $c=3$.
3. Peggy sends $s=r+c\cdot x=5+21=26$, which is 4 on the clock 11.
4. Victor checks whether $g^s=t\cdot y^c$. On the left, $2^4=16$. On the right, $9\cdot13^3\bmod23=16$. It is right.

$$g^s=g^{r+cx}=g^r\cdot(g^x)^c=t\cdot y^c$$

Victor sees $s=4$. But the random $r$ is mixed into it, and he does not know $r$. So $x$ stays hidden.

```python
import secrets
p, q, g = 2039, 1019, 4  # the powers of 4 repeat after q steps
x = 777
y = pow(g, x, p)
r, c = secrets.randbelow(q), secrets.randbelow(q)
t = pow(g, r, p)
s = (r + c * x) % q
print(pow(g, s, p) == t * pow(y, c, p) % p)  # True
```

### Why a liar fails

Suppose Peggy could answer two different challenges, $c$ and $c'$, for the same $t$. Then $s-s'=(c-c')\cdot x$, and anybody could work out $x$ from it. So whoever can answer more than one challenge knows $x$. A liar can prepare for one at most.

### And suddenly it is a signature

Victor's only job is to choose an unpredictable number. A [hash function](#hashes) can do that, too. Let Peggy calculate the challenge herself: $c=H(t\,\|\,\text{message})$. She cannot influence the result. Now nobody has to answer, and she can write everything down. This is a **digital signature**. Ed25519 and the new [ML-DSA](#mldsa) are built this way. The trick is called the **Fiat–Shamir transform**.

### What it is used for

Modern versions can prove that a whole program was executed correctly, and the check takes only milliseconds. You will meet the names **SNARK** and **STARK**. They are used in digital currencies and in digital identity cards: "over 18: yes", and nothing more.

:::check
In the cave, a cheat survives a round with probability $\frac12$. What is the smallest number of rounds after which their chance is less than one in a thousand?
Compare $2,4,8,16,\dots$ with 1000.
$2^{10}=1024$, so 10 rounds.
10

:::exercise
Victor is lazy and always sends the challenge $c=3$. How can a liar convince him, without knowing $x$?
The liar knows in advance what is coming. Work backwards.
They first choose $s$ at random and then calculate $t$ so that it fits: $t=g^s\cdot y^{-3}$. They send this $t$, receive the 3 as expected, and answer with $s$. The check is right. In the cave, that would be: Victor always calls "left". So the challenge must be unpredictable.

## Special-purpose encryption | specialised | Mã hóa chuyên dụng | Established

Most tasks are solved by [AES-GCM and key exchange](#hybrid). Some have a special catch, and there are special methods for them. You do not have to be able to build them. But if a product promises "format-preserving encryption", you should know what that means and what to ask.

### No room on the disk

Your laptop encrypts its disk. A disk stores data in sectors of, for example, 4,096 bytes. After encryption, the sector must have exactly 4,096 bytes again. There is no room for a [tag or nonce](#aead).

The method **AES-XTS** therefore uses the *position* as a replacement: the same data looks different in sector 5 and in sector 6. This protects well if the laptop is stolen. But without a tag, changes go unnoticed. If someone puts an old sector back, the computer does not notice.

### A field with 16 digits

An old bank system has a field for card numbers: exactly 16 digits. Encrypted bytes do not fit into it. **Format-preserving encryption** turns 16 digits into 16 *other* digits. It works like the [Feistel trick](#blockciphers), only with decimal digits.

Caution with small fields: with a 4-digit PIN there are only 10,000 possibilities, and Eve simply tries them. The standard requires at least a million.

### Searching without reading

A database should find all customers from Sydney, although the cities are encrypted. This works if the same input always gives the same output. But then Eve can count. The most frequent encrypted value is probably the largest city. That is [the attack on the scrambled alphabet](#frequency), after 1,100 years.

### An e-mail address as public key

What if you did not have to look up Bob's public key at all, because it is simply `bob@example.com`? That exists, and it is called **identity-based encryption**. The price: a central office creates all private keys and can therefore read everything. It suits a company, but not the whole world.

### Messengers: a new key for every message

Signal and WhatsApp encrypt **from end to end**: only the phones have the keys, not the company. In addition, the key changes with every message. The next key $K_{i+1}$ and the key for the message $M_i$ are calculated from the current one with a one-way function:

$$K_i\ \longrightarrow\ K_{i+1},\ M_i$$

After that, the old one is deleted. If someone steals your phone, they cannot calculate backwards and read deleted messages. In addition, a fresh [key exchange](#keyexchange) is mixed in again and again, so that a thief is shut out after some time. This is called the **double ratchet**, because, like a ratchet, it only turns in one direction.

### Quantum key distribution

**QKD** sends single particles of light through a fibre. Whoever eavesdrops changes them, and that is noticed. It sounds perfect. But it needs special equipment and lines, works only over limited distances, and does not solve the question "who is at the other end?" Security agencies in the USA and Britain therefore advise using [post-quantum cryptography](#lattices) instead. That is ordinary software for ordinary computers.

### Hiding instead of encrypting

**Steganography** hides *that* there is a message at all, for example in the last bits of the pixels of a holiday photo. That is not encryption. Whoever knows where to look reads everything. If you do it, encrypt first and then hide.

:::check
Which of the two needs special optical equipment: QKD or post-quantum cryptography?
One of them is just software.
QKD.
QKD

:::exercise
A vendor advertises: "Encrypted column with search function!" The hospital wants to use it for blood groups. What do you say?
How many blood groups are there, and how frequent is each?
There are only 8, and everyone can look up how frequent each one is. If the same input always gives the same output, you count the encrypted values and assign them. The encryption would hide almost nothing. Such a search is only suitable for columns in which nearly every value is different.
