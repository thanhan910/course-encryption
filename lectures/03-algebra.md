# 3. Powers, groups and fields | From repeated multiplication to the arithmetic of bytes

## Fast powers | powers | Lũy thừa nhanh | Established

RSA and Diffie–Hellman both compute $b^e\bmod m$ with an exponent of hundreds of digits. Multiplying by $b$ again and again would outlast the universe. Squaring makes it quick.

### Square and multiply

Write the exponent in binary. Since $13=8+4+1$, we have $b^{13}=b^8\cdot b^4\cdot b$. Each of $b^2,b^4,b^8$ is the square of the one before. Reduce modulo $m$ after each step so the numbers stay small.

```lab
powmod
```

An exponent with $k$ bits needs $k-1$ squarings and at most $k-1$ further multiplications. For a 2048-bit exponent that is at most about 4100 multiplications instead of $2^{2048}$.

```python
def power(b, e, m):
    result = 1
    while e:
        if e & 1:
            result = result * b % m
        b = b * b % m
        e >>= 1
    return result

print(power(7, 77, 101) == pow(7, 77, 101))  # True
print(power(3, 200, 13))  # 9
```

### The one-way street

Computing $y=g^x\bmod p$ is fast. Going from $y$ back to $x$ is the **discrete logarithm problem**, and no fast classical method is known for well-chosen large primes. The [discrete logarithm](#dlog) lecture looks at the best attacks.

### A leak in the loop

The loop multiplies only when the current exponent bit is 1. If the exponent is a private key, the time or the power consumption of each round reveals the key bits. This is not theoretical: such attacks have read keys from smart cards. Real libraries do the same work for every bit. See [side channels](#sidechannels).

:::check
What is $2^{10}\bmod 1000$?
$2^{10}=1024$.
$1024\bmod1000=24$.
24

:::exercise
RSA public exponents are usually 65537. Why is that value convenient?
Write it in binary.
$65537=2^{16}+1$ is prime and has only two 1-bits. Raising to it takes 16 squarings and one multiplication, so encryption and signature checks are fast. Being prime makes it likely to be coprime to $\varphi(n)$.

## Fermat, Euler and orders | fermat | Định lý Fermat, Euler và cấp | Proved here

Take powers of a number on a clock and they eventually repeat. The length of the cycle is the most important number in public-key cryptography: RSA works because of it, and Shor's quantum algorithm breaks RSA by finding it.

:::theorem Fermat's little theorem
If $p$ is prime and $p\nmid a$, then $a^{p-1}\equiv1\pmod p$.

:::proof
Multiply every residue in $1,2,\dots,p-1$ by $a$. Two results never agree, since $ax\equiv ay$ gives $x\equiv y$ after multiplying by $a^{-1}$. None is 0. So the products are the same residues in another order, and $a^{p-1}(1\cdot2\cdots(p-1))\equiv1\cdot2\cdots(p-1)\pmod p$. Cancel the invertible factor $1\cdot2\cdots(p-1)$.

:::theorem Euler's theorem
If $\gcd(a,n)=1$, then $a^{\varphi(n)}\equiv1\pmod n$.

The proof is the same, using only the $\varphi(n)$ units. A useful consequence: exponents may be reduced modulo $\varphi(n)$. If $e\equiv f\pmod{\varphi(n)}$, then $a^e\equiv a^f\pmod n$ for every unit $a$.

### Order and generators

:::definition Order
The **order** of a unit $a$ modulo $n$ is the smallest $r\ge1$ with $a^r\equiv1\pmod n$. If the order modulo a prime $p$ equals $p-1$, then $a$ is a **generator**: its powers reach every nonzero residue.

```lab
cycle
```

Try several values of $g$ for the same prime. The order always divides $p-1$. Suppose $a^m\equiv1$ and write $m=qr+s$ with $0\le s<r$. Then $a^s\equiv1$, and since $r$ was the smallest, $s=0$. So $r\mid m$, and in particular $r\mid p-1$.

```python
def order(a, n):
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

print([order(g, 13) for g in range(1, 13)])  # [1, 12, 3, 6, 4, 12, 12, 4, 3, 6, 12, 2]
print(pow(2, 100, 101))  # 1
```

Finding an order this way takes up to $n$ steps, which is hopeless for large $n$. A quantum computer has a shortcut, explained in [period finding](#period).

:::check
What is $3^{100}\bmod 7$?
By Fermat, exponents can be reduced modulo 6.
$100=16\cdot6+4$, so the value is $3^4=81\equiv4\pmod7$.
4

:::exercise
Use Fermat's theorem to show that 15 is not prime without naming a factor.
Compute $2^{14}\bmod 15$.
$2^4=16\equiv1$, so $2^{14}=2^{12}\cdot2^2\equiv4\not\equiv1\pmod{15}$. A prime would give 1. So 15 is composite, and we never mentioned 3 or 5.

## The Chinese remainder theorem | crt | Định lý thặng dư Trung Hoa | Proved here

If you know a number modulo 3 and modulo 5, you know it modulo 15. This splits one large computation into two small ones, and RSA implementations use it to run about four times faster.

:::theorem Chinese remainder theorem
Let $\gcd(m,n)=1$. For any $r$ and $s$ there is exactly one $x$ modulo $mn$ with $x\equiv r\pmod m$ and $x\equiv s\pmod n$.

:::proof
By [Bézout](#euclid), $mu+nv=1$. Put $x=rnv+smu$. Modulo $m$ we have $nv\equiv1$ and $mu\equiv0$, so $x\equiv r$. Likewise $x\equiv s\pmod n$. If $x$ and $x'$ both work, then $m$ and $n$ divide $x-x'$, and being coprime, so does $mn$.

```lab
crt
```

### Use one: faster RSA

RSA decryption computes $c^d\bmod pq$. The owner of the key knows $p$ and $q$, so they compute modulo $p$ and modulo $q$ separately and glue the results. Halving the length of the numbers makes each multiplication about four times cheaper and halves the exponent. Two such computations take about a quarter of the time.

### Use two: an attack

If the machine makes a calculation error in only one half, the final signature is right modulo $p$ and wrong modulo $q$. Then the difference between the result and the correct value is a multiple of $p$ but not of $q$, and a gcd reveals $p$. One faulty signature can leak the private key. Careful implementations check each signature before sending it.

```python
def crt(r, m, s, n):
    return (r * n * pow(n, -1, m) + s * m * pow(m, -1, n)) % (m * n)

print(crt(2, 3, 3, 5))  # 8
```

:::check
Which number from 0 to 76 is $2$ modulo 7 and $3$ modulo 11?
List 3, 14, 25, 36, 47, 58, 69 and reduce each modulo 7.
$58=8\cdot7+2$ and $58=5\cdot11+3$, so the answer is 58.
58

:::exercise
Show that $x^2\equiv1\pmod{15}$ has four solutions.
Solve modulo 3 and modulo 5 first.
Modulo each prime the solutions are $\pm1$. The four sign combinations give $1$, $14$, $4$ and $11$ modulo 15. The unexpected roots 4 and 11 reveal the factors: $\gcd(4-1,15)=3$. This idea returns in [Shor's algorithm](#shor).

## Testing for primes | primality | Kiểm tra tính nguyên tố | Established

To create an RSA key, a computer must find primes with 300 or more digits. It cannot try to factor candidates. It uses a test that asks each candidate to behave like a prime.

### Fermat's test and its gap

If $a^{n-1}\not\equiv1\pmod n$ for some $a$ not divisible by $n$, then $n$ is composite. The converse fails. The number $561=3\cdot11\cdot17$ satisfies $a^{560}\equiv1$ for every $a$ coprime to it. Such numbers are called **Carmichael numbers**.

### Miller and Rabin's repair

Modulo a prime, the only square roots of 1 are $1$ and $-1$: if $p\mid(x-1)(x+1)$, then $p$ divides one factor. Write $n-1=2^sd$ with $d$ odd and look at the chain $a^d,a^{2d},a^{4d},\dots$ If $n$ is prime, the chain ends at 1, and the value just before the first 1 must be $-1$, unless the chain starts with 1.

```lab
millerrabin
```

Set $n=561$ and the test catches it with base 2. Then try $n=2047=23\cdot89$ with base 2, which passes, and base 3, which does not.

:::theorem Rabin's bound
If $n$ is odd and composite, at most one quarter of the bases in $1,\dots,n-1$ let it pass.

We use this without proof. With 40 random bases, a composite number slips through with probability at most $4^{-40}=2^{-80}$. For randomly chosen candidates the real chance is far smaller.

```python
import random

def is_probable_prime(n, rounds=40):
    if n < 4:
        return n in (2, 3)
    if n % 2 == 0:
        return False
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    for _ in range(rounds):
        x = pow(random.randrange(2, n - 1), d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True

print(is_probable_prime(561), is_probable_prime(2 ** 127 - 1))  # False True
```

Use random bases. If a program tests only fixed, known bases, an attacker can construct a composite number that passes, and this has been done against real libraries.

:::check
$n-1=2^s d$ with $d$ odd. What is $s$ for $n=2021$?
Divide 2020 by 2 as often as possible.
$2020=4\cdot505$, so $s=2$.
2

:::exercise
Why must a key generator use primes that are random, and not just large?
Think of an attacker who has a list of known primes.
An attacker can divide the public modulus by every prime that someone might pick, such as record primes or primes near round numbers. Security needs so many possible choices that the list cannot be searched.

## How hard is factoring? | factoring | Phân tích thừa số khó đến mức nào | Established

RSA is as strong as the best factoring algorithm is weak. This lecture walks from the obvious method to the best known one.

### Three methods

| Method | Work for an $n$ with factor $p$ | Good for |
|---|---|---|
| Trial division | about $p$ steps, at most $\sqrt n$ | Small factors |
| Pollard's rho | about $\sqrt p$ steps | Factors up to about 20 digits |
| General number field sieve | depends only on the size of $n$ | The largest records |

**Fermat's method** deserves a mention because it punishes bad keys. If $p$ and $q$ are close, then $n=a^2-b^2$ with $a$ just above $\sqrt n$, and a few tries find it.

```python
from math import gcd, isqrt

def rho(n):
    x = y = 2
    d = 1
    while d == 1:
        x = (x * x + 1) % n
        y = (y * y + 1) % n
        y = (y * y + 1) % n
        d = gcd(abs(x - y), n)
    return d

def close_primes(n):
    a = isqrt(n) + 1
    while isqrt(a * a - n) ** 2 != a * a - n:
        a += 1
    b = isqrt(a * a - n)
    return a - b, a + b

print(rho(8051))  # 97
print(close_primes(10007 * 10037))  # (10007, 10037)
```

### The number field sieve

For large $n$ its running time is roughly

$$\exp\!\left(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right).$$

This grows faster than any polynomial in the number of digits and slower than an exponential. So RSA keys must grow much faster than symmetric keys to gain the same strength.

```lab
nfs
```

### The records

RSA-768 fell in 2009, RSA-240 (795 bits) in 2019 and RSA-250 (829 bits) in 2020. In September 2026 an 896-bit challenge number was factored in about ten days on up to 2,048 graphics processors. The method was still the number field sieve. Keys of 1024 bits are now within reach of large organisations. No public result threatens 2048 bits on classical computers.

:::warning Hardness is a belief
Nobody has proved that factoring is hard. We rely on decades of failed attempts. A large quantum computer would make it easy, as [Shor's algorithm](#shor) explains.

:::check
Fermat's method on $n=5959$ starts with $a=78$, since $\sqrt{5959}\approx77.2$. It succeeds at $a=80$ with $80^2-5959=441=21^2$. What is the smaller factor?
The factors are $a-b$ and $a+b$.
$80-21=59$ and $80+21=101$, and $59\cdot101=5959$.
59

:::exercise
Doubling an RSA key from 2048 to 4096 bits raises its estimated strength from about 110 to 150 bits. What does the private operation cost in exchange?
Schoolbook multiplication of numbers twice as long costs four times as much. The exponent is also longer.
Each multiplication costs about 4 times as much and there are twice as many of them, so the private operation is about 8 times slower. This is why few servers use 4096-bit keys for every connection.

## Groups | groups | Nhóm | Established

Diffie–Hellman works with numbers modulo a prime. It also works with points on a curve. The two look different but obey the same rules, and a **group** is the name for those rules. Learn them once and you can replace one setting by another.

:::definition Group
A **group** is a set $G$ with an operation $*$ such that: the result of $a*b$ is in $G$; $(a*b)*c=a*(b*c)$; there is an identity $e$ with $a*e=e*a=a$; and every $a$ has an inverse $a'$ with $a*a'=e$. If also $a*b=b*a$, the group is **abelian**.

| Group | Operation | Identity | Used in |
|---|---|---|---|
| $\mathbb{Z}/n$ | addition | 0 | Caesar cipher, one-time pad |
| $(\mathbb{Z}/p)^*$, the nonzero residues | multiplication | 1 | Diffie–Hellman, DSA |
| $(\mathbb{Z}/pq)^*$, the units | multiplication | 1 | RSA |
| Points of an elliptic curve | point addition | point at infinity | X25519, ECDSA |

### Cyclic groups

If the repeated products $g,g^2,g^3,\dots$ reach the whole group, it is **cyclic** with **generator** $g$. The number of elements is the **order** of the group.

:::theorem Lagrange
In a finite group, the order of every element divides the order of the group.

For $(\mathbb{Z}/p)^*$ this says that the order of $a$ divides $p-1$, which [Fermat's theorem](#fermat) already gave us.

### Why prime order matters

Suppose a group has order $2q$ and you publish $h=g^x$. Anyone can compute $h^q$. It is 1 when $x$ is even and not 1 when $x$ is odd. One bit of your secret has leaked. In general every small factor of the group order leaks $x$ modulo that factor. Cryptographers therefore work in a subgroup of large **prime** order, where there are no small factors to exploit.

```python
p, g = 23, 5  # order 22 = 2 * 11
for x in (6, 15):
    h = pow(g, x, p)
    print(x, "even" if pow(h, 11, p) == 1 else "odd")
# 6 even
# 15 odd
```

:::check
What is the order of 2 in the multiplicative group modulo 7?
Compute 2, 4, 8.
$2^3=8\equiv1\pmod7$, and neither 2 nor 4 is 1, so the order is 3. It divides 6.
3

:::exercise
Is the set of residues $\{0,1,2,3,4,5\}$ a group under multiplication modulo 6?
Look for inverses.
No. Zero has no inverse, and neither do 2, 3 and 4, since they share a factor with 6. The units $\{1,5\}$ form a group.

## Finite fields and bytes | fields | Trường hữu hạn và byte | Established

A **field** is a number system in which you can add, subtract, multiply, and divide by anything except zero. The fractions form a field. For cryptography we need fields with finitely many elements, and one of them has exactly 256 elements: one for each byte.

### Prime fields

For a prime $p$ the residues modulo $p$ form a field $\mathbb{F}_p$, because every nonzero residue has an [inverse](#inverses). Elliptic curves such as P-384 use a field $\mathbb{F}_p$ with a 384-bit prime.

### Why not use bytes modulo 256?

Modulo 256 the number 2 has no inverse, so these residues are not a field. There is another way to multiply bytes that works.

### Try three bits first

Take the [bits](#bits) 101. The positions stand for $x^2,x,1$, so this is $x^2+1$. Likewise 011 means $x+1$. Adding the two gives $x^2+x$ because $1+1=0$. In bits that is 110.

For multiplication, try $(x+1)^2=x^2+2x+1=x^2+1$. Now multiply by $x$. The result $x^3+x$ no longer fits in three bits. Choose the irreducible polynomial $x^3+x+1$ as modulus. Subtract it once and the remainder is $1$, or 001. We used polynomial division so that every answer fits. The next example uses eight positions instead of three.

:::definition The field $\mathbb{F}_{2^8}$
Read a byte as a polynomial with coefficients 0 and 1. The byte $\texttt{57}_{16}=01010111_2$ is $x^6+x^4+x^2+x+1$. Add coefficients modulo 2, which is XOR. Multiply as polynomials and take the remainder modulo $x^8+x^4+x^3+x+1$.

The modulus polynomial cannot be factored, so it plays the role of a prime. Every nonzero byte therefore has an inverse, by the same Bézout argument as before.

```lab
gf
```

The starting values are the example in the AES standard: $\texttt{57}\cdot\texttt{83}=\texttt{c1}$.

### In code

Multiplying by $x$ shifts the byte left. If a bit falls out, XOR with `0x11b`. Any product is a sum of such shifts.

```python
def gf_mul(a, b):
    product = 0
    while b:
        if b & 1:
            product ^= a
        a <<= 1
        if a & 0x100:
            a ^= 0x11b
        b >>= 1
    return product

print(hex(gf_mul(0x57, 0x83)))  # 0xc1
print(next(y for y in range(256) if gf_mul(0x53, y) == 1) == 0xca)  # True
```

[AES](#aes) uses inversion in this field for its S-box and multiplication for mixing columns. GCM, the most common authentication method on the web, uses a larger relative with $2^{128}$ elements. Modern processors have an instruction for it.

:::check
In $\mathbb{F}_{2^8}$, addition is XOR. What is $\texttt{57}+\texttt{57}$ as a number?
Compare the two matching bits in each position.
Every coefficient is $1+1=0$ or $0+0=0$ modulo 2, so the sum is 0. Each byte is its own negative.
0

:::exercise
Compute $\texttt{80}\cdot\texttt{02}$ in the AES field.
Shift left, then reduce once.
$\texttt{80}$ is $x^7$. Times $x$ gives $x^8$, which is congruent to $x^4+x^3+x+1$. That is $00011011_2=\texttt{1b}$.
