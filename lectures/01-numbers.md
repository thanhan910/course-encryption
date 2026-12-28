# 1. Primes and remainders | From equal groups to divisibility, clocks and inverses

## What is a prime? | primes | Số nguyên tố là gì | Proved here

Arrange 12 tiles into equal rows. You can make $3\times4$ or $2\times6$. Add one tile. With 13 tiles, only a single row or a single column uses every tile. This difference is the starting point for **prime numbers**.

```lab
tiles
```

Set the total to 15. Try three columns, then four. The second arrangement has three tiles left over. That leftover count is the **remainder**. A divisor leaves zero.

### Read the notation

| Symbol | Read it as | Example |
|---|---|---|
| $a\cdot b$ | Multiply two integers | $3\cdot4=12$ |
| $b\mid a$ | The number on the left divides the one on the right | $3\mid12$ |
| $b\nmid a$ | There is a nonzero remainder | $3\nmid13$ |
| $p^2$ | Multiply the number by itself | $5^2=25$ |

You will use remainders to [wrap around an alphabet](#caesar), then see [bytes](#bits) wrap around inside a computer. For the practical route straight to [certificates](#certificate), open **Course map**.

:::definition Divisor and prime
An integer $b$ **divides** $a$, written $b\mid a$, if $a=bk$ for some integer $k$. A **prime** is an integer greater than 1 whose only positive divisors are 1 and itself. An integer greater than 1 that is not prime is **composite**.

So 2, 3, 5, 7, 11 and 13 are prime. The number 91 looks prime but equals $7\cdot13$. The number 1 is not prime by definition, because otherwise factorizations would never be unique.

### Finding primes with a sieve

Start at 2 and end at 100. Keep 2 and cross out every larger multiple of 2. Repeat with 3, 5 and 7, keeping each prime itself. Move the slider all the way to the right to see what remains.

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

### Optional · How common are primes?

The **prime number theorem** gives an estimate for large $x$. The proportion of primes among the integers up to $x$ approaches $1/\ln x$ in relative terms. Here $\ln$ means the natural logarithm. Treat this as an estimate for a large collection. It cannot predict whether your next number is prime.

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

You have 18 blue tiles and 12 orange ones. You want identical bags with no leftovers. Can you make three bags? Six? The largest possible count is the greatest common divisor. Before reading the proof, check that six bags can each hold three blue and two orange tiles.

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

Four hours after ten it is two. On a twelve-hour clock, $14=1\cdot12+2$. Ignore the complete turn and keep the remainder. The same rule lets us wrap around a 26-letter alphabet.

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

To find $123\cdot456\bmod10$, multiply $3\cdot6=18$ and keep 8. A product can take more space than either input. Reducing it modulo a 2048-bit number brings the result back to at most 2048 bits.

### Modular arithmetic in the machine

An unsigned 8-bit value has $2^8=256$ possible states, numbered 0 to 255. Keep only the low eight bits of $200+100$ and you get $300-256=44$. Python integers can grow, so we explicitly take a remainder using `%`. You will see the carry in the [register lab](#registers).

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
