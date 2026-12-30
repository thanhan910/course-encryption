# 3. Powers, groups and fields | The mathematics of a lock that everyone can close and only one person can open

## Fast powers | powers | Lũy thừa nhanh | Established

All ciphers of the last stage have the same difficulty. Alice and Bob need a shared secret *before* they can talk. Alice, sitting in the café, has never met Bob. She needs something like an open padlock: Bob hands out padlocks to everyone, anyone can snap one shut, and only Bob has the key that opens it.

This stage builds such a padlock from numbers. The tool is raising a number to a power on a clock. Let us first see that it works, then learn to do it fast. The next lesson explains why it works.

### A padlock you can try by hand

Bob announces two numbers to the whole world: 3 and 33. The rule for sending him a secret number is: multiply it by itself three times, and keep the remainder modulo 33.

Alice wants to send 4. She computes $4^3=4\cdot4\cdot4=64$. On a clock with 33 positions, 64 is $64-33=31$. She sends 31.

Bob knows a third number, 7, which he tells nobody. He computes $31^7$ modulo 33 and gets 4 again.

```python
print(4 ** 3 % 33)  # 31
print(31 ** 7 % 33)  # 4
print([m ** 3 % 33 for m in range(2, 10)])  # [8, 27, 31, 26, 18, 13, 17, 3]
print([c ** 7 % 33 for c in [8, 27, 31, 26, 18, 13, 17, 3]])  # [2, 3, 4, 5, 6, 7, 8, 9]
```

In the code, `**` means "to the power of". The last two lines lock the numbers 2 to 9 and open them again. The number 3 closes the lock, the number 7 opens it, and they are different. Everybody may know the 3.

With such small numbers Eve can find the 7 by trying. The real thing has the same form with numbers of more than 600 digits. It is called [RSA](#rsa), and it is the goal of this stage.

### A problem of size

With real sizes, Bob's exponent, the 7, becomes a number with about 600 digits. Multiplying one step at a time is out of the question: a computer that had been counting since the beginning of the universe would not even have reached a number with 30 digits. Is there a shortcut?

### Squaring instead of multiplying

To compute $7^{13}$, you could do 12 multiplications. Try this instead, on a clock with 101 positions. Start with 7 and square again and again:

- $7^2=49$
- $7^4=49^2=2401$, which is 78 on this clock
- $7^8=78^2=6084$, which is 24

Each step doubles the exponent. Now write 13 as a sum of these exponents: $13=8+4+1$. So

$$7^{13}=7^8\cdot7^4\cdot7^1$$

and we only need $24\cdot78\cdot7$, reduced modulo 101, which is 75. That was three squarings and two multiplications instead of twelve.

How do you find the sum $8+4+1$? You write 13 in [binary](#bits): 1101. Every 1 says "this power is needed", and every 0 says "skip it".

```lab
powmod
```

Set the base to 7, the exponent to 13 and the modulus to 101. Each row squares the number from the row before. When the bit of the exponent is 1, the result so far is multiplied. Then move the exponent to 255 and compare the number of steps in the text below the table with 254.

Doubling reaches huge exponents quickly. An exponent with 2048 bits, about 617 digits, needs only 2047 squarings and at most as many multiplications. A phone does this in a few thousandths of a second.

```python
def power(b, e, m):
    result = 1
    while e:
        if e & 1:             # is the last binary digit 1?
            result = result * b % m
        b = b * b % m         # square
        e >>= 1               # drop the last binary digit
    return result

print(power(7, 13, 101))  # 75
print(power(7, 77, 101) == pow(7, 77, 101))  # True
```

Python's own `pow(b, e, m)` does exactly this.

### A small leak

Look at the loop again. When the bit is 1, it does an extra multiplication. When the bit is 0, it does not. If the exponent is Bob's secret and Eve can measure how long each round takes, or how much electricity it uses, she can read his secret bit by bit. This has really been done to bank cards. Good programs therefore do the same work for both bits. The lesson on [side channels](#sidechannels) returns to this.

:::check
What is $2^{10}\bmod 1000$?
Square step by step: 2, 4, 16, 256 are the powers 1, 2, 4 and 8. And 10 = 8 + 2.
$2^{10}=256\cdot4=1024$, and the remainder is 24.
24

:::exercise
Most real padlocks of this kind use the public exponent 65537 instead of 3. In binary it is 1 followed by fifteen zeros and another 1. Why is that a convenient number?
Count the squarings and the extra multiplications.
$65537=2^{16}+1$. It needs 16 squarings and only one extra multiplication, so closing the lock is very fast. It is also large enough to avoid some attacks that are possible with 3.

## Fermat, Euler and orders | fermat | Định lý Fermat, Euler và cấp | Proved here

In the last lesson, Bob locked with 3 and opened with 7, modulo 33. Raising to the third power and then to the seventh brought every number back. Why? This lesson answers that. The reason is that powers on a clock move in circles.

### Powers go round

Take the powers of 2 on a clock with 7 positions. Each number is twice the one before, reduced modulo 7:

| Exponent | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Power of 2 | 2 | 4 | 1 | 2 | 4 | 1 | 2 |

After three steps we reach 1, and from there everything repeats. Now the powers of 3:

| Exponent | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Power of 3 | 3 | 2 | 6 | 4 | 5 | 1 | 3 |

This circle has length 6 and visits every number from 1 to 6.

:::definition Order and generator
The **order** of $a$ modulo $n$ is the length of the circle: the smallest exponent $r\ge1$ with $a^r\equiv1\pmod n$. On the clock with 7 positions, 2 has order 3 and 3 has order 6. A number whose powers visit every number except 0 is a **generator**.

```lab
cycle
```

Choose the prime 7 (position 2 of the first slider) and compare with the tables. Then try larger primes and different values of $g$. Two things are worth noticing. The circle always comes back to 1. And its length always divides the prime minus 1: for 7, the lengths are 1, 2, 3 or 6.

### The rule behind it

:::theorem Fermat's little theorem
If $p$ is prime and $a$ is not a multiple of $p$, then $a^{p-1}\equiv1\pmod p$.

So on a clock with 7 positions, the sixth power of any number except 0 is 1. The tables agree. Here is the reason, first with numbers. Multiply each of 1, 2, 3, 4, 5, 6 by 3, modulo 7. You get 3, 6, 2, 5, 1, 4. These are the same six numbers in another order.

:::proof
Multiplying $1,2,\dots,p-1$ by $a$ only shuffles them. Two results can never be equal, because multiplying by $a$ [can be undone](#inverses). So the product of all results equals the product of the original numbers. The first product contains $a$ exactly $p-1$ times: $a^{p-1}\cdot(1\cdot2\cdots(p-1))\equiv1\cdot2\cdots(p-1)$. The product $1\cdot2\cdots(p-1)$ appears on both sides. Undo it, and $a^{p-1}\equiv1$ remains.

What if the modulus is not prime? Then we use only the numbers that can be undone, and there are $\varphi(n)$ of them. The same shuffling argument gives:

:::theorem Euler's theorem
If $\gcd(a,n)=1$, then $a^{\varphi(n)}\equiv1\pmod n$.

### Why Bob's lock opens

Now we can explain 3 and 7. The modulus is $33=3\cdot11$, so $\varphi(33)=2\cdot10=20$. Euler says that every 20 steps, the powers are back at 1. Exponents therefore live on a clock of their own, with 20 positions.

Locking and then opening means raising to the power $3\cdot7=21$. On the clock with 20 positions, 21 is the same as 1. So

$$m^{21}=m^{20}\cdot m\equiv1\cdot m=m\pmod{33}$$

and the message comes back. The 7 is simply the [inverse](#inverses) of 3 modulo 20.

This also shows what keeps the lock safe. To find the 7, you need the number 20. To find 20, you need the primes 3 and 11. Bob knows them because he chose them. Eve sees only 33. With a real modulus of 617 digits, she cannot split it.

(Euler's theorem needs a message that shares no factor with 33. In fact the lock works for all numbers from 0 to 32. The lesson on [RSA](#rsa) shows why.)

### A useful habit

You can now simplify huge powers in your head. What is $3^{100}$ modulo 7? Exponents repeat every 6 steps, and $100=16\cdot6+4$. So the answer is $3^4=81$, which is 4 modulo 7.

```python
def order(a, n):
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

print([order(g, 7) for g in range(1, 7)])  # [1, 3, 6, 3, 6, 2]
print(pow(3, 100, 7))  # 4
```

This program finds the length of the circle by walking around it. For a 617-digit modulus the walk would never end. If somebody could find the length quickly, all such locks would be open. That is exactly what a quantum computer could do, and we will see it in [Shor's algorithm](#shor).

:::check
What is $2^{100}\bmod 11$?
11 is prime, so exponents repeat every 10 steps.
$100=10\cdot10+0$, so $2^{100}=(2^{10})^{10}\equiv1^{10}=1$.
1

:::exercise
Fermat's theorem says something about primes. Use it to show that 15 is not a prime, without naming a factor.
If 15 were prime, what would $2^{14}\bmod15$ be?
It would be 1. But $2^4=16\equiv1$, so $2^{14}=2^{12}\cdot2^2\equiv4$. That is not 1, so 15 is not prime. We have proved it without mentioning 3 or 5. The lesson on [testing for primes](#primality) turns this into a method.

## The Chinese remainder theorem | crt | Định lý thặng dư Trung Hoa | Proved here

Bob's secret exponent has 617 digits, and he must use it for every customer. Is there a way to make the work smaller? There is an old puzzle that helps. A Chinese book from around the 4th century asks a question like this: a number of things leaves remainder 2 when counted in threes, and remainder 3 when counted in fives. How many things are there?

### Solving the puzzle

List the numbers with remainder 3 modulo 5: 3, 8, 13. Which of them has remainder 2 modulo 3? Try each: 3 gives 0, **8 gives 2**, 13 gives 1. So the answer is 8.

Are there others? The pattern repeats every $3\cdot5=15$ numbers, so 23 and 38 also work. But between 0 and 14 there is only one.

```lab
crt
```

The table holds the numbers 0 to 14. The row is the remainder modulo 3, and the column is the remainder modulo 5. Every number sits in its own cell, and no cell is empty. So a pair of small remainders and a number from 0 to 14 are two ways of writing the same thing. If you know one, you know the other.

:::theorem Chinese remainder theorem
If $m$ and $n$ share no factor, then every pair of remainders, one modulo $m$ and one modulo $n$, belongs to exactly one number from 0 to $mn-1$.

:::proof
Suppose two numbers had the same two remainders. Then their difference would be divisible by $m$ and by $n$. Because $m$ and $n$ share no factor, it would be divisible by $mn$. But two numbers from 0 to $mn-1$ are less than $mn$ apart, so they must be equal. Hence $mn$ numbers go into $mn$ cells with never two in the same cell, and no cell can stay empty.

### Finding the number without a list

For large numbers we cannot make a list. We use two helper numbers instead. For 3 and 5 they are 10 and 6:

- 10 has remainder 1 modulo 3 and 0 modulo 5.
- 6 has remainder 0 modulo 3 and 1 modulo 5.

To get remainder 2 modulo 3 and 3 modulo 5, take $2\cdot10+3\cdot6=38$. Reduce modulo 15, and the answer is 8 again. Inverses give the helpers for any $m$ and $n$, as the program shows.

```python
def crt(r, m, s, n):
    helper_m = n * pow(n, -1, m)  # 1 modulo m, 0 modulo n
    helper_n = m * pow(m, -1, n)  # 0 modulo m, 1 modulo n
    return (r * helper_m + s * helper_n) % (m * n)

print(crt(2, 3, 3, 5))  # 8
```

### What Bob gains

Bob must compute $c^d$ modulo $n=pq$. He knows $p$ and $q$. So he computes once modulo $p$ and once modulo $q$, and puts the two answers together. The numbers are now half as long. Multiplying numbers of half the length takes about a quarter of the time, and the exponents become half as long too. In total he needs about a quarter of the time. Almost every RSA program does this.

### What Eve gains if Bob makes a mistake

Suppose Bob's computer makes an error in just one half, for example because of a damaged memory chip. The answer he publishes is right modulo $p$ and wrong modulo $q$. Eve knows what the right answer should satisfy. The difference between right and wrong is then divisible by $p$ but not by $q$. She computes the [greatest common divisor](#euclid) of this difference with $n$, and out comes $p$. One faulty answer opens the lock for ever. That is why careful programs check each result before they send it.

:::check
Which number from 0 to 76 has remainder 2 modulo 7 and remainder 3 modulo 11?
List the numbers with remainder 3 modulo 11: 3, 14, 25, 36, 47, 58, 69. Reduce each of them modulo 7.
$58=8\cdot7+2$, so the answer is 58.
58

:::exercise
On a clock with a prime number of positions, only 1 and $-1$ have the square 1. Show that on the clock with 15 positions, there are four such numbers.
Look modulo 3 and modulo 5 separately. In each case the possibilities are 1 and $-1$.
There are four combinations of $\pm1$ modulo 3 and $\pm1$ modulo 5. They belong to the numbers 1, 14, 4 and 11, and indeed $4^2=16\equiv1$ and $11^2=121\equiv1$. The strange ones, 4 and 11, are dangerous: $\gcd(4-1,15)=3$ reveals a factor. [Shor's algorithm](#shor) hunts for exactly such numbers.

## Testing for primes | primality | Kiểm tra tính nguyên tố | Established

To make his padlock, Bob needs two secret primes with about 300 digits each. How does he find them? He picks a random number and asks: is it prime? He cannot try all divisors, since there are far too many. We need a way to recognise a prime without looking for factors.

The idea: primes behave in special ways. If a number does not behave like a prime, it is not one.

### First attempt: Fermat's test

[Fermat's theorem](#fermat) says: if $n$ is prime, then $a^{n-1}\equiv1\pmod n$ for every $a$ from 1 to $n-1$. So take a number, compute this power, and see whether 1 comes out.

- For $n=15$ and $a=2$: $2^{14}\equiv4$. Not 1, so 15 is certainly not prime.
- For $n=13$ and $a=2$: $2^{12}=4096=315\cdot13+1$, so the result is 1. 13 behaves like a prime.

If the result is not 1, we are sure. If it is 1, we are not. Some composite numbers cheat. The worst is 561, which is $3\cdot11\cdot17$. It gives 1 for *every* base that shares no factor with it. We need a sharper question.

### Second attempt: look at the square roots of 1

Here is another special behaviour. On a clock with a prime number of positions, only 1 and $-1$ have the square 1. (On the clock, $-1$ means $n-1$.) If $x^2\equiv1$ modulo a prime $p$, then $p$ divides $x^2-1=(x-1)(x+1)$, so by [Euclid's lemma](#factorization) it divides one of the two factors, and $x$ is 1 or $-1$. On a composite clock there can be others. For example, $4^2=16\equiv1$ modulo 15.

So when we compute $a^{n-1}$, let us get there by squaring and watch what happens just before a 1 appears. For $n=13$, we have $n-1=12=4\cdot3$. Start with $2^3$ and square twice:

| Power | Value modulo 13 | |
|---|---|---|
| $2^3$ | 8 | |
| $2^6$ | $64\equiv12$ | this is $-1$ |
| $2^{12}$ | $144\equiv1$ | arrived at 1 |

The value before the 1 is $-1$, as it must be for a prime. Now the cheater, $n=561$, where $560=16\cdot35$:

| Power | Value modulo 561 |
|---|---|
| $2^{35}$ | 263 |
| $2^{70}$ | 166 |
| $2^{140}$ | 67 |
| $2^{280}$ | 1 |

The value before the 1 is 67, which is neither 1 nor $-1$. A prime could never do this. So 561 is exposed as composite. This is the **Miller–Rabin test**.

```lab
millerrabin
```

The lab starts with 561 and base 2, as in our table. Change the base and see that 561 is caught again. Then set $n$ to 2047, which is $23\cdot89$. With base 2 it slips through. With base 3 it is caught. Finally, try a real prime such as 101 with any base.

### How sure can we be?

:::theorem Rabin, 1980
If $n$ is odd and composite, at most a quarter of all bases let it pass.

We use this fact without proving it. It means: pick a random base, and a composite number slips through with a chance of at most $\frac14$. Pick two, and the chance is at most $\frac1{16}$. After 40 random bases it is at most $\frac1{4^{40}}$, about one in a trillion trillion. A computer error is far more likely than that.

```python
import random

def is_probable_prime(n, rounds=40):
    if n < 4:
        return n in (2, 3)
    if n % 2 == 0:
        return False
    d, s = n - 1, 0
    while d % 2 == 0:             # write n - 1 as d times a power of 2
        d, s = d // 2, s + 1
    for _ in range(rounds):
        x = pow(random.randrange(2, n - 1), d, n)
        if x in (1, n - 1):
            continue              # this base has no objection
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break             # reached -1, as a prime should
        else:
            return False          # certainly composite
    return True

print(is_probable_prime(561), is_probable_prime(2 ** 127 - 1))  # False True
```

### So how does Bob make his padlock?

He picks a random odd number with 300 digits and tests it. If it fails, he picks another. Among odd numbers of that size, about one in 350 is prime. So after a few hundred attempts he has one, and this takes a fraction of a second. He does it twice, multiplies the two primes, and publishes the product.

:::check
The test starts by writing $n-1$ as an odd number times a power of 2. For $n=2021$, how often can you halve 2020 before it becomes odd?
2020, 1010, ...
$2020=4\cdot505$, so twice.
2

:::exercise
A programmer finds random primes inconvenient and uses the first prime after $10^{300}$ and the first prime after $2\cdot10^{300}$. Both are prime and huge. Why is this lock worthless?
What would Eve try first?
Eve can guess such a choice and divide the public number by every "round" candidate. A prime is only secret if it was picked at random from an enormous number of possibilities. Size alone does not help.

## How hard is factoring? | factoring | Phân tích thừa số khó đến mức nào | Established

Everything about Bob's lock rests on one assumption: nobody can split $n$ into its two primes. How far can Eve get if she really tries? This lesson takes her side and goes from the simplest attack to the best one known. In the end you will know why real keys have 2048 bits or more.

### Attack 1: try every divisor

Divide by 2, 3, 5, 7, and so on. For 3127, this took about 16 primes. In the worst case, Eve must go up to the square root. For a number with 617 digits, that is a number with 309 digits. Hopeless, unless one factor is small.

### Attack 2: hope that the primes are close together

Suppose Bob was lazy and chose two neighbouring primes. Take $n=5959$. Its square root is about 77.2. If the two primes lie close together, both lie near 77, one below and one above.

Fermat noticed that you can write $n$ as a difference of two squares, $a^2-b^2$, and that this equals $(a-b)(a+b)$. Here $a$ is the middle between the primes and $b$ the distance from it. So try values of $a$ just above the root, and check whether $a^2-n$ is a square:

- $78^2-5959=125$, not a square.
- $79^2-5959=282$, not a square.
- $80^2-5959=441=21^2$. Found it.

So $n=(80-21)(80+21)=59\cdot101$. Three attempts were enough. That is why Bob must choose his two primes independently and at random.

### Attack 3: wait for a coincidence

There is a clever method, **Pollard's rho**, that finds a factor $p$ after about $\sqrt p$ steps instead of $p$. It produces a sequence of numbers modulo $n$. Secretly, this is also a sequence modulo $p$, where there are fewer places, so soon two of them coincide. A greatest common divisor then reveals $p$. The program shows it. It is good for factors up to about 25 digits.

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
print(close_primes(5959))  # (59, 101)
```

### Attack 4: the best known method

For large numbers without any weakness, the champion is the **general number field sieve**. It collects many small hints about $n$ and combines them into two different numbers with the same square. That reveals a factor, just as 4 and 1 did for 15 in the [lesson on remainders](#crt). The details need a book of their own. What matters to us is how the effort grows with the length of $n$.

```lab
nfs
```

The vertical axis compares the effort with trying keys: a value of 110 means "as much work as trying $2^{110}$ keys". Move the slider. Going from 1024 to 2048 bits adds a lot. But the curve becomes flatter, so each further bit helps less. An RSA key must be far longer than the key of an ordinary cipher to be equally strong.

If you like formulas, the effort is roughly this, where $\ln$ is the natural logarithm. You can safely skip it.

$$\exp\!\left(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right)$$

### What has actually been done

| Year | Size of the number that was split | Digits |
|---|---|---|
| 2009 | 768 bits | 232 |
| 2020 | 829 bits | 250 |
| September 2026 | 896 bits | 270 |

The last one took about ten days on up to 2,048 graphics processors. Numbers of 1024 bits are now within reach of large organisations, so such keys must no longer be used. For 2048 bits, no public method comes anywhere near.

:::warning This is experience, not proof
Nobody has ever proved that splitting numbers is hard. We only know that many clever people have tried for decades. And one exception is already known: a large quantum computer could do it easily. [Shor's algorithm](#shor) explains how.

:::check
Eve uses attack 2 on $n=8051$. The root is about 89.7, so she starts with $a=90$. What is $a^2-n$, and is it a square? Enter the smaller of the two factors.
$90^2=8100$. The factors are $a-b$ and $a+b$.
$8100-8051=49=7^2$, so $b=7$ and the factors are 83 and 97.
83

:::exercise
Going from 2048 to 4096 bits raises the strength from about 110 to about 150. Why does not everyone use 4096 bits?
Think about Bob's own work. Multiplying numbers of double length takes about four times as long, and his secret exponent is twice as long too.
Bob needs twice as many multiplications, each about four times as expensive, so opening the lock takes about eight times as long. A busy shop feels that on every connection. If more strength is needed, there are better options, such as [elliptic curves](#curves).

## Groups | groups | Nhóm | Established

By now we have seen the same pattern several times. Adding hours on a clock, shifting letters, adding bits with XOR, multiplying modulo a prime: each time we combine two things of the same kind, get another one, and can undo it. Mathematicians gave this pattern a name. It is worth learning, because later we will replace the numbers by *points on a curve*, and everything will still work. The only reason it works is that the pattern is the same.

### Four questions

Take the numbers 1 to 6 with multiplication modulo 7, and ask four questions:

1. **Do we stay inside?** Multiply any two of them, and the result is again one of 1 to 6. Yes.
2. **Does the grouping matter?** $(2\cdot3)\cdot4$ and $2\cdot(3\cdot4)$ give the same. It does not matter.
3. **Is there an element that does nothing?** Yes, 1.
4. **Can every step be undone?** Yes, each number has an inverse. For example, 3 is undone by 5, because $3\cdot5=15\equiv1$.

:::definition Group
A **group** is a set of things together with an operation that combines two of them, such that all four answers are good: the result is always in the set, grouping does not matter, one element does nothing (the **identity**), and every element has an **inverse** that undoes it.

You already know several groups.

| Things | Operation | Element that does nothing |
|---|---|---|
| Hours on a clock | Add | 0 |
| Rows of bits | XOR | All zeros |
| 1 to $p-1$, with $p$ prime | Multiply modulo $p$ | 1 |
| Numbers coprime to $n$ | Multiply modulo $n$ | 1 |

And here is something that is *not* a group: the numbers 0 to 5 with multiplication modulo 6. The numbers 0, 2, 3 and 4 cannot be undone, because they share a factor with 6.

### One element can produce all the others

In the [lesson on circles](#fermat), the powers of 3 modulo 7 visited 3, 2, 6, 4, 5, 1, which is the whole group. So the group is one big circle, and 3 is a **generator** of it. The powers of 2 visited only 2, 4, 1. That is a smaller group inside the large one, a **subgroup**.

The number of elements in a group is called its **order**. The large group has order 6, and the subgroup has order 3. It is no accident that 3 divides 6:

:::theorem Lagrange
In a finite group, the size of every subgroup divides the size of the whole group. In particular, the length of the circle that any element runs through divides the size of the group.

### Why small circles are dangerous

This has a practical consequence. Later, Alice will choose a secret number $x$ and publish $g^x$. Suppose the clock has 23 positions and $g=5$, whose circle has length 22. Since $22=2\cdot11$, there is a small circle of length 2 inside. Eve raises the public value to the power 11, which pushes it into that small circle. There are only two possible results. If she gets 1, then $x$ was even. Otherwise it was odd.

```python
p, g = 23, 5
for x in (6, 15):
    public = pow(g, x, p)
    print(x, "even" if pow(public, 11, p) == 1 else "odd")
# 6 even
# 15 odd
```

Eve has learned one bit of the secret, and every further small factor would tell her more. The cure is to work in a group whose size is a large *prime*. A prime has no small factors, so there are no small circles. When you read that a system uses "a subgroup of prime order", this is the reason.

:::check
How long is the circle of 2 on the clock with 7 positions under multiplication?
Go 2, 4, 8, and reduce.
$2^3=8\equiv1$, so the length is 3. It divides 6, as Lagrange says.
3

:::exercise
Is the set $\{0,1,2,3,4,5\}$ a group if we use *addition* modulo 6 instead of multiplication?
Go through the four questions.
Yes. Sums stay inside after wrapping around, grouping does not matter, 0 does nothing, and every number can be undone. For example, 2 is undone by 4, because $2+4=6\equiv0$. Whether something is a group depends on the operation as well as on the set.

## Finite fields and bytes | fields | Trường hữu hạn và byte | Established

The ciphers in your phone work on bytes, the numbers 0 to 255. To scramble bytes well, they want to add them, multiply them, and undo both. Adding is easy. Multiplying causes a problem, and this lesson solves it. It is the last piece of mathematics that we need for [AES](#aes). If you are in a hurry, read the first section and come back when AES mentions "multiplying bytes".

### The problem with 256

The obvious idea is to multiply modulo 256. But 2 shares a factor with 256, so [it cannot be undone](#inverses). In fact 128 times any even number is 0. Half of all bytes would be useless as multipliers.

If 256 were a prime, all would be well, since on a prime clock everything except 0 has an inverse. Such a perfect number system has a name:

:::definition Field
A **field** is a number system in which you can add, subtract, multiply, and divide by everything except 0. The fractions form a field. The numbers modulo a prime $p$ form a field with $p$ elements, written $\mathbb{F}_p$.

256 is not prime. But there *is* a field with 256 elements. It uses a different way to multiply.

### Multiply the way you did at school, without carrying

Let us try with three bits first, so the numbers are 0 to 7. Multiply 011 by 011 as in school, but add the columns with [XOR](#bits), so that nothing is ever carried:

```text
      0 1 1
    × 0 1 1
    -------
      0 1 1
    0 1 1
    -------
    0 1 0 1
```

In the middle column, $1+1$ gives 0. The result is 101. Good, it has three bits.

Now multiply 101 by 010. The result is 1010, which has four bits, one too many. On a clock, we would now subtract the modulus. Here we do the same with a fixed pattern of four bits, 1011: $1010\oplus1011=0001$. The answer fits again, and it is 001.

So $101\cdot010=001$. In other words, 101 and 010 undo each other. With this pattern, every number except 0 has an inverse, and we have a field with 8 elements.

The pattern 1011 plays the role of a prime: it cannot be written as a product of two smaller patterns. Most books write bit patterns as polynomials, so that 1011 becomes $x^3+x+1$, where the 1's mark which powers of $x$ are present. It is the same thing in another notation.

### The field for bytes

For bytes, we need a pattern with nine bits. AES uses 100011011, or $x^8+x^4+x^3+x+1$. The field is written $\mathbb{F}_{2^8}$ or GF(2⁸).

```lab
gf
```

The three columns show the same byte in hex, in bits and as a polynomial. The lab starts with the example from the AES standard: `57` times `83` is `c1`. Set $b$ to 1, and nothing changes. Set $b$ to 2, and the bits move one place to the left. If a bit would fall out on the left, the pattern is subtracted.

That is also how a program does it: shift, and XOR with the pattern (`11b` in hex) when necessary.

```python
def gf_mul(a, b):
    product = 0
    while b:
        if b & 1:
            product ^= a      # add this shifted copy
        a <<= 1               # shift left
        if a & 0x100:         # a ninth bit appeared
            a ^= 0x11b        # subtract the pattern
        b >>= 1
    return product

print(hex(gf_mul(0x57, 0x83)))  # 0xc1
print(next(y for y in range(256) if gf_mul(0x53, y) == 1) == 0xca)  # True
```

The last line searches for the inverse of `53` and finds `ca`. Every byte except 0 has exactly one.

### Where you will meet this

AES uses these inverses to replace bytes and this multiplication to mix them. The same trick with 128 bits instead of 8 protects nearly every web page against changes, in a method called GCM. Processors even have a special instruction for it.

:::check
In this field, adding is XOR. What do you get when you add `57` to itself? Answer with a number.
Every bit is added to an equal bit.
$1\oplus1=0$ and $0\oplus0=0$, so the sum is $0$. Every byte is its own negative.
0

:::exercise
Multiply `80` by `02` in the AES field.
`80` is 10000000 in bits. Multiplying by 2 shifts it to the left, and a ninth bit appears.
The shift gives 100000000. XOR with 100011011 leaves $00011011$, which is `1b` in hex.
