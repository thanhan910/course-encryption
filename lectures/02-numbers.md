# 2. Numbers and primes | Divisibility, primes and arithmetic on a clock

## What is a prime? | primes | Số nguyên tố là gì | Proved here

Public-key cryptography rests on a few facts about whole numbers. All of them start with primes.

:::definition Divisor and prime
An integer $b$ **divides** $a$, written $b\mid a$, if $a=bk$ for some integer $k$. A **prime** is an integer greater than 1 whose only positive divisors are 1 and itself. An integer greater than 1 that is not prime is **composite**.

So 2, 3, 5, 7, 11 and 13 are prime. The number 91 looks prime but equals $7\cdot13$. The number 1 is not prime by definition, because otherwise factorizations would never be unique.

### Finding primes with a sieve

Write the numbers up to 100. Cross out the multiples of 2, then of 3, 5 and 7. What is left is prime.

```lab
sieve
```

Four primes are enough. If $n=ab$ with $1<a\le b$, then $a^2\le ab=n$, so $a\le\sqrt n$. A composite number up to 100 therefore has a divisor of at most 10, and hence a prime divisor of at most 10.

```python
def primes_up_to(n):
    is_prime = [False, False] + [True] * (n - 1)
    for p in range(2, int(n ** 0.5) + 1):
        if is_prime[p]:
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
    return [i for i, ok in enumerate(is_prime) if ok]

print(len(primes_up_to(100)))  # 25
print(primes_up_to(30))  # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

### There is no last prime

:::theorem Euclid, about 300 BC
There are infinitely many primes.

:::proof
Take any finite list of primes $p_1,\dots,p_k$ and let $N=p_1p_2\cdots p_k+1$. Dividing $N$ by any $p_i$ leaves remainder 1, so no prime in the list divides $N$. But $N>1$ has some prime divisor: its smallest divisor above 1 must be prime. That prime is missing from the list. So no finite list is complete.

### How common are they?

Near a large number $x$, about one integer in $\ln x$ is prime. This is the **prime number theorem**. A 1024-bit number has $\ln x\approx 1024\cdot0.693\approx710$, so about one in 710 is prime, or one in 355 odd numbers. A computer that needs a 1024-bit prime can simply try random odd numbers. There are so many of them that two honest computers never pick the same one.

:::check
What is the smallest prime divisor of 221?
Try 2, 3, 5, 7, 11 and 13 in turn. You can stop at the square root, which is below 15.
$221=13\cdot17$, so the answer is 13.
13

:::exercise
In Euclid's proof, is $N$ itself always prime?
Test the primes 2, 3, 5, 7, 11, 13.
No. $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$. The proof only says that the prime divisors of $N$ are new.

## Euclid's algorithm | euclid | Thuật toán Euclid | Proved here

Finding the factors of a large number is hard. Finding the largest factor that two numbers **share** is easy, even when both have thousands of digits. That contrast makes RSA possible.

:::definition Greatest common divisor
$\gcd(a,b)$ is the largest integer that divides both $a$ and $b$. If $\gcd(a,b)=1$, the numbers are **coprime**.

### The idea

:::theorem One step of Euclid
If $a=qb+r$, then $\gcd(a,b)=\gcd(b,r)$.

:::proof
If $d$ divides $a$ and $b$, it divides $r=a-qb$. If $d$ divides $b$ and $r$, it divides $a=qb+r$. The pairs $(a,b)$ and $(b,r)$ have exactly the same common divisors, so they have the same largest one.

Replace $(a,b)$ by $(b,r)$ until the remainder is zero. After two steps the first number has at least halved, so a 2048-bit input needs at most about 4096 steps.

```lab
euclid
```

### Bézout's identity

Running the steps backwards writes the gcd as a combination of the inputs.

:::theorem Bézout
There are integers $x$ and $y$ with $ax+by=\gcd(a,b)$.

:::proof
In the algorithm every remainder is $r=a'-qb'$, where $a'$ and $b'$ are the two previous values. The starting values $a$ and $b$ are combinations of $a$ and $b$. If $a'$ and $b'$ are combinations, so is $a'-qb'$. Hence every remainder is, including the last nonzero one, which is the gcd.

```python
def egcd(a, b):
    x0, y0, x1, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0

print(egcd(252, 198))  # (18, 4, -5)
```

The numbers $x$ and $y$ look like a side product. In [modular inverses](#inverses) they become the private key of RSA.

:::warning A real attack
In 2012 researchers collected millions of public RSA keys from the internet and computed gcds between them. Some devices with poor randomness had generated keys that shared a prime. The gcd revealed that prime at once and broke both keys, although neither could have been factored directly.

:::check
Compute $\gcd(1071,462)$.
1071 = 2·462 + 147. Continue with 462 and 147.
$462=3\cdot147+21$ and $147=7\cdot21$, so the gcd is 21.
21

:::exercise
Two RSA public keys are $n_1=2491$ and $n_2=3127$. Show that both are broken.
Compute the gcd of the two numbers.
$3127-2491=636$, $2491=3\cdot636+583$, $636=583+53$, $583=11\cdot53$. The gcd is 53, so $2491=47\cdot53$ and $3127=53\cdot59$.

## Unique factorization | factorization | Phân tích duy nhất ra thừa số nguyên tố | Proved here

Primes are the atoms of multiplication: every whole number is built from them in exactly one way. This lecture proves it and then asks how hard it is to take a number apart.

:::theorem Fundamental theorem of arithmetic
Every integer greater than 1 is a product of primes, and the product is unique up to the order of the factors.

### Why a factorization exists

If $n$ is prime, it is its own factorization. Otherwise $n=ab$ with smaller factors, and we factor those. The numbers shrink, so the process stops.

### Why it is unique

:::theorem Euclid's lemma
If a prime $p$ divides $ab$, then $p$ divides $a$ or $b$.

:::proof
Suppose $p\nmid a$. Then $\gcd(p,a)=1$, since the only positive divisors of $p$ are 1 and $p$. By [Bézout](#euclid), $px+ay=1$. Multiply by $b$ to get $pbx+aby=b$. Here $p$ divides both terms on the left, so $p\mid b$.

Now suppose $p_1\cdots p_r=q_1\cdots q_s$. The prime $p_1$ divides the right side, so by the lemma it divides some $q_j$ and must equal it. Cancel both and repeat. The two lists contain the same primes.

### Easy one way, hard the other

Multiplying two 1024-bit primes takes a computer about a microsecond. Recovering them from the product is a problem that nobody has solved for that size. A function like this, easy to compute and apparently hard to invert, is the raw material of public-key cryptography.

| Operation on 2048-bit numbers | Rough cost |
|---|---|
| Multiply | microseconds |
| gcd | tens of microseconds |
| Test whether a number is prime | milliseconds |
| Find a prime | a fraction of a second |
| Factor a product of two random primes | not feasible with known classical methods |

Note the odd pair in the middle. We can be sure that a number is composite without knowing any factor. The [primality](#primality) lecture shows how.

:::check
How many positive divisors does $72=2^3\cdot3^2$ have?
A divisor uses 0 to 3 twos and 0 to 2 threes.
There are 4 choices for the twos and 3 for the threes, so $4\cdot3=12$ divisors.
12

:::exercise
In the even numbers 2, 4, 6, 8, … call a number "even-prime" if it is not a product of two even numbers. Show that factorization into even-primes is not unique.
Look at 36.
$36=2\cdot18=6\cdot6$. The numbers 2, 6 and 18 are each twice an odd number, so none is a product of two even numbers. Two different factorizations exist, so uniqueness is a real theorem and not obvious.

## Arithmetic on a clock | modular | Số học đồng dư | Established

Four hours after ten o'clock it is two o'clock. Clock arithmetic keeps numbers inside a fixed range, which suits computers, and it scrambles their order, which suits cryptography.

:::definition Congruence
Let $n\ge1$. We write $a\equiv b\pmod n$ if $n$ divides $a-b$. The **residue** $a\bmod n$ is the unique number in $0,1,\dots,n-1$ congruent to $a$. The set of residues is written $\mathbb{Z}/n$ or $\mathbb{Z}_n$.

```lab
clock
```

### Reduce whenever you like

:::theorem Compatibility
If $a\equiv a'$ and $b\equiv b'\pmod n$, then $a+b\equiv a'+b'$ and $ab\equiv a'b'\pmod n$.

:::proof
Write $a=a'+ns$ and $b=b'+nt$. Then $a+b=a'+b'+n(s+t)$ and $ab=a'b'+n(a't+b's+nst)$. Both differ from the primed versions by a multiple of $n$.

This saves enormous work. To find $123\cdot456\bmod10$, multiply $3\cdot6=18$ and keep 8. You never need the full product. A cryptographic computation with 2048-bit numbers stays at 2048 bits because it reduces after every multiplication.

### Modular arithmetic in the machine

Every processor already does it. An 8-bit register computes modulo $2^8=256$, so $200+100$ gives 44. A 64-bit register computes modulo $2^{64}$. ChaCha20 and SHA-256 use this built-in reduction modulo $2^{32}$ for speed.

```python
print((200 + 100) % 256)  # 44
print(-7 % 12)  # 5
print(pow(123, 456, 10))  # 1
```

Beware of negative numbers. In Python `-7 % 12` is 5. In C, Java and JavaScript it is `-7`, and forgetting this has caused real bugs in cryptographic code.

:::check
What is $17\cdot23\bmod 10$?
Reduce both factors first.
$7\cdot3=21\equiv1\pmod{10}$.
1

:::exercise
An ISBN-10 check digit makes $10d_1+9d_2+\dots+2d_9+d_{10}\equiv0\pmod{11}$. Why does this catch every single-digit mistake?
A mistake changes the sum by a weight times a digit difference.
The change is $w\cdot\delta$ with $1\le w\le10$ and $1\le\lvert\delta\rvert\le10$. Since 11 is prime and divides neither factor, it does not divide the product. The sum is no longer 0 modulo 11.

## Dividing on a clock | inverses | Nghịch đảo theo modulo | Proved here

On a clock you can add, subtract and multiply. Division needs care. Dividing by $a$ means multiplying by a number that undoes $a$, and such a number does not always exist.

:::definition Inverse
An **inverse** of $a$ modulo $n$ is a number $x$ with $ax\equiv1\pmod n$. If it exists, it is unique modulo $n$ and is written $a^{-1}$. A residue with an inverse is called a **unit**.

Modulo 7 the inverse of 3 is 5, because $3\cdot5=15\equiv1$. Modulo 10 the number 4 has no inverse: every multiple of 4 is even, and no even number is $1$ modulo 10.

:::theorem When an inverse exists
$a$ has an inverse modulo $n$ exactly when $\gcd(a,n)=1$.

:::proof
If $\gcd(a,n)=1$, [Bézout](#euclid) gives $ax+ny=1$, so $ax\equiv1\pmod n$. Conversely, if $ax=1+nk$, any common divisor of $a$ and $n$ divides $ax-nk=1$, so it is 1.

The proof is also the method. Run the extended Euclidean algorithm and read off $x$. Even for numbers with 600 digits this takes microseconds.

```python
print(pow(3, -1, 7))  # 5
print(pow(17, -1, 3120))  # 2753
```

The second line creates an RSA private key. You will meet the numbers 17, 3120 and 2753 again in [the RSA lecture](#rsa).

### Prime moduli are the best clocks

If $p$ is prime, every residue from 1 to $p-1$ is coprime to $p$. So every nonzero number can be divided by. A number system with this property is a [field](#fields), and most public-key schemes are built over one.

### Counting the units

:::definition Euler's totient
$\varphi(n)$ is the number of residues in $1,\dots,n$ that are coprime to $n$. For a prime $\varphi(p)=p-1$. For two different primes $\varphi(pq)=(p-1)(q-1)$.

The second formula follows by counting. Among the $pq$ residues, $q$ are multiples of $p$ and $p$ are multiples of $q$, with $0$ counted twice. That leaves $pq-p-q+1=(p-1)(q-1)$.

:::check
What is the inverse of 7 modulo 26?
Look for a multiple of 26 that is one less than a multiple of 7.
$7\cdot15=105=4\cdot26+1$, so the inverse is 15.
15

:::exercise
Compute $\varphi(77)$. What would an attacker learn about $n=77$ from knowing $\varphi(n)$?
Use $pq=n$ and $(p-1)(q-1)=\varphi(n)$ to find $p+q$.
$\varphi(77)=6\cdot10=60$. Since $\varphi(n)=n-(p+q)+1$, the attacker gets $p+q=18$. With $pq=77$ the primes are the roots of $x^2-18x+77=0$, namely 7 and 11. Knowing $\varphi(n)$ is as good as knowing the factors.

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
