# 1. Primes and remainders | Why a lock can be made of numbers, and the arithmetic behind it

## What is a prime? | primes | Số nguyên tố là gì | Proved here

Alice is in a café, buying a book from Bob's online shop. Her card number travels through the café's Wi-Fi, which belongs to somebody else. The browser shows a padlock, so the number is protected. This course explains what that padlock really is.

One famous kind of padlock is made of nothing but numbers. Before any theory, try it yourself.

### A puzzle that is easy in one direction

First, multiply $47\cdot53$. With pen and paper this takes a minute, and the answer is 2491.

Now the reverse. The number 3127 is also a product of two whole numbers, both larger than 1. Which two? You have to try 2, then 3, then 5, and so on, until something divides it. It takes dozens of attempts to arrive at $53\cdot59$.

Going forward took one step. Going back took a search. With numbers of 600 digits, a computer still goes forward in an instant, but nobody knows a practical way back. That difference is what makes a lock: closing it is easy for everyone, and opening it is hard unless you know the secret numbers.

The numbers used in this lock are **primes**. So our first question is what a prime is.

### Which numbers can be split?

Splitting a number into two factors is the same as arranging that many tiles in a full rectangle. Take 12 tiles. They fill 3 rows of 4, or 2 rows of 6. Take 13 tiles, and no rectangle works except one long line.

```lab
tiles
```

Set the tiles to 12 and move the columns from 1 to 10. Blue rows are full, and orange tiles are left over. With 2, 3, 4 and 6 columns nothing is left. Now set the tiles to 13 and move the columns again. Something is left over every time, except with 1 column.

The tiles show three ideas that the whole course uses:

- The number left over is the **remainder**. With 15 tiles in 4 columns you get 3 full rows and 3 extra tiles, so $15=3\cdot4+3$.
- When nothing is left over, we say that the number of columns **divides** the number of tiles. So 4 divides 12, and 4 does not divide 13.
- A number like 13, which only makes one long line, is a **prime**.

:::definition Prime and composite
A **prime** is a whole number greater than 1 that is divisible only by 1 and by itself. A whole number greater than 1 that can be split into smaller factors is **composite**.

The first primes are 2, 3, 5, 7, 11 and 13. Be careful with numbers that merely look prime: 91 looks like one, but $91=7\cdot13$. The number 1 is neither prime nor composite. It is left out on purpose, and [Unique factorization](#factorization) shows why.

### Two short symbols

Mathematicians write "divides" as a vertical bar. You will meet it in many lessons, so here is how to read it.

| Written | Read aloud | True because |
|---|---|---|
| $3\mid12$ | "3 divides 12" | $12=4\cdot3$, nothing left over |
| $3\nmid13$ | "3 does not divide 13" | $13=4\cdot3+1$, one left over |

### How to find all small primes

To test one number, you could try every possible divisor. To find many primes, there is a neater way that is more than 2,000 years old, the **sieve of Eratosthenes**. Write down the numbers from 2 to 100.

1. The first number, 2, is prime. Cross out all its larger multiples: 4, 6, 8, and so on. They are divisible by 2, so they are not prime.
2. The next number that is still there is 3. Cross out its larger multiples.
3. Do the same with 5, and then with 7.

```lab
sieve
```

Move the slider one step at a time and watch the multiples disappear. After 7 you can stop: every number still standing is prime.

Why is it enough to go up to 7? Suppose a number up to 100 can be split into two factors. If both factors were larger than 10, their product would be larger than $10\cdot10=100$. So at least one factor is 10 or less, and then 2, 3, 5 or 7 divides the number. We have already crossed it out.

The same argument works for any number: **if a number has a divisor, it has one no larger than its square root.** To test 221, you only need to try primes below 15, because $15\cdot15=225$ is already too big.

This program does the same crossing out.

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

### Will we run out of primes?

Every new lock needs two new primes. If there were only a few large ones, an attacker could simply list them all. Fortunately they never run out. Euclid proved this around 300 BC.

:::theorem Euclid
There are infinitely many primes.

:::proof
Imagine somebody hands you a list and claims it contains every prime. Say the list is 2, 3 and 5. Multiply them all and add 1: $2\cdot3\cdot5+1=31$. Dividing 31 by 2, by 3 or by 5 always leaves the remainder 1, because of the 1 we added. So no prime on the list divides 31. But 31 must be divisible by some prime, possibly itself, and that prime is missing from the list. The same trick works on any list, however long. So no list of primes is ever complete.

### What to remember

A prime cannot be split into smaller factors. Multiplying two primes is easy, and finding them again from the product is hard when they are large. The next lesson looks at one situation where the lock fails: when two locks share a prime.

:::check
What is the smallest prime that divides 221?
Try 2, 3, 5, 7, 11 and 13 in turn. You can stop there, because $15\cdot15$ is larger than 221.
The first five leave a remainder. Then $221=13\cdot17$, so the answer is 13.
13

:::exercise
In the proof, we multiplied some primes and added 1. For 2, 3 and 5 the result 31 is itself prime. Is the result always prime?
Try the list 2, 3, 5, 7, 11, 13. A calculator helps.
No. $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$. The result was not prime, but its factors 59 and 509 are primes that were missing from the list. That is all the proof needs.

## Euclid's algorithm | euclid | Thuật toán Euclid | Proved here

In the last lesson, 3127 was a lock: easy to make from two primes, tedious to take apart. Now suppose you have two locks, 2491 and 3127. Both are hard to open. But a careless machine used the same prime in both. Can you use that?

You can, and surprisingly quickly. You do not need to split either number. You only need to find what they have in **common**. This lesson shows a fast way to do that.

### Common divisors, by hand

Start with small numbers: 18 and 12.

- The divisors of 18 are 1, 2, 3, 6, 9, 18.
- The divisors of 12 are 1, 2, 3, 4, 6, 12.
- Both lists contain 1, 2, 3 and 6. The largest is 6.

:::definition Greatest common divisor
The **greatest common divisor** of $a$ and $b$, written $\gcd(a,b)$, is the largest whole number that divides both. So $\gcd(18,12)=6$. When $\gcd(a,b)=1$, the two numbers share no factor except 1, and we call them **coprime**. For example, 8 and 9 are coprime.

Listing all divisors works for 18 and 12. For 2491 and 3127 it would mean splitting both numbers, which is exactly the hard job we want to avoid.

### The shortcut: subtract

Think of two ropes, 18 m and 12 m long. You want to cut both into equal pieces with nothing left, and the pieces should be as long as possible.

A piece length that fits 18 and also fits 12 must fit the difference, $18-12=6$. And a length that fits 12 and 6 also fits $12+6=18$. So the pairs 18, 12 and 12, 6 have exactly the same common pieces, and we may work with the smaller pair instead. Now 6 fits into 12 twice with nothing left. So the answer is 6.

Subtracting many times in a row is the same as dividing and keeping the remainder. That gives **Euclid's algorithm**: replace the larger number by the remainder, again and again, until the remainder is 0. The last remainder before 0 is the answer.

For 252 and 198:

$$252=1\cdot198+54$$
$$198=3\cdot54+36$$
$$54=1\cdot36+18$$
$$36=2\cdot18+0$$

The last remainder that is not 0 is 18, so $\gcd(252,198)=18$. In each line, the second number and the remainder move one place to the left and become the numbers of the next line.

```lab
euclid
```

Each row of the table is one of these lines: divide $a$ by $b$, get the quotient $q$ and the remainder $r$. Start with 252 and 198 and compare with the lines above. Then try two numbers of your own. Ignore the word "Bézout" below the table for a moment.

### Opening the two locks

Now use it on 3127 and 2491.

$$3127=1\cdot2491+636$$
$$2491=3\cdot636+583$$
$$636=1\cdot583+53$$
$$583=11\cdot53+0$$

The common factor is 53. Four short divisions have opened both locks: $2491=47\cdot53$ and $3127=53\cdot59$.

:::warning This really happened
In 2012, researchers collected millions of public keys from the internet. Many of these keys are numbers of exactly this kind, a product of two large secret primes. Some routers and other small devices had chosen their primes badly, so that two devices sometimes shared one. The researchers computed greatest common divisors and opened thousands of keys, although not one of them could be split directly.

How fast is it for large numbers? After every two steps, the numbers have shrunk to less than half. Even for numbers with 600 digits, a few thousand steps are enough, and a computer finishes in well under a millisecond.

### Running it backwards

The algorithm gives one more thing that we will need soon. The answer, 18, can always be built from the two starting numbers. Take the lines above for 252 and 198, start from the one that produced 18 and work upwards:

- The third line says $18=54-36$.
- The second line says $36=198-3\cdot54$. Put that in: $18=54-(198-3\cdot54)=4\cdot54-198$.
- The first line says $54=252-198$. Put that in: $18=4\cdot(252-198)-198=4\cdot252-5\cdot198$.

Check it: $4\cdot252=1008$ and $5\cdot198=990$, and the difference is 18.

:::theorem Bézout's identity
For any whole numbers $a$ and $b$ there are whole numbers $x$ and $y$, possibly negative, with $ax+by=\gcd(a,b)$.

:::proof
Every remainder in the algorithm is one earlier number minus a multiple of another. So we can always replace a remainder by earlier numbers, as we just did, until only $a$ and $b$ are left. The last remainder is the gcd, so the gcd can be written with $a$ and $b$ alone.

This looks like a curiosity now. In [Dividing on a clock](#inverses) it turns out to be the way to *undo* a multiplication, which is how a secret message gets decrypted.

The program keeps track of $x$ and $y$ while it goes down, so it does not have to walk back up.

```python
def egcd(a, b):
    x0, y0, x1, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0

print(egcd(252, 198))  # (18, 4, -5)
print(egcd(3127, 2491)[0])  # 53
```

### What to remember

Splitting a large number is slow. Finding the common factor of two large numbers is fast. So a lock is only safe if nobody else uses one of its primes.

:::check
Compute $\gcd(1071,462)$.
The first line is 1071 = 2·462 + 147. Continue with 462 and 147.
$462=3\cdot147+21$ and $147=7\cdot21+0$. The last remainder before 0 is 21.
21

:::exercise
Two devices use the locks 77 and 91. Show, without trying to split them, that they share a prime, and open both.
Run Euclid's algorithm on 91 and 77.
$91=1\cdot77+14$, then $77=5\cdot14+7$, then $14=2\cdot7+0$. The gcd is 7. Dividing gives $77=7\cdot11$ and $91=7\cdot13$.

## Unique factorization | factorization | Phân tích duy nhất ra thừa số nguyên tố | Proved here

We have been treating a product of two primes as a lock, with the two primes as its secret. That only makes sense if there is just *one* pair of primes that fits. Could 2491 perhaps be $47\cdot53$ and also the product of two completely different primes? Then the lock would have a second key that Alice does not know about.

This lesson shows that it cannot happen.

### Splitting until nothing splits

Take 60 and split it in any way you like, until only primes are left.

```mermaid
flowchart TD
  A["60"] --> B["6"]
  A --> C["10"]
  B --> D["2"]
  B --> E["3"]
  C --> F["2"]
  C --> G["5"]
  H["60"] --> I["4"]
  H --> J["15"]
  I --> K["2"]
  I --> L["2"]
  J --> M["3"]
  J --> N["5"]
```

One person starts with $6\cdot10$, another with $4\cdot15$. The paths differ, but both end with the same primes: 2, 2, 3 and 5. So $60=2^2\cdot3\cdot5$, where $2^2$ means $2\cdot2$.

:::theorem Fundamental theorem of arithmetic
Every whole number greater than 1 is a product of primes, and there is only one such product, apart from the order of the factors.

This is why 1 is not called a prime. Otherwise $6=2\cdot3=1\cdot2\cdot3=1\cdot1\cdot2\cdot3$ would all count as different, and "only one" would be false.

### Why there is only one way

The reason is a special property of primes. Compare a prime with a composite number:

- 6 divides $4\cdot9=36$, although 6 divides neither 4 nor 9. The 2 inside 6 comes from the 4, and the 3 comes from the 9.
- A prime cannot be pulled apart like that. If 7 divides a product, it must divide one of the two numbers entirely.

:::theorem Euclid's lemma
If a prime $p$ divides a product $ab$, then $p$ divides $a$ or $p$ divides $b$.

:::proof
Suppose $p$ does not divide $a$. The only divisors of $p$ are 1 and $p$, so $\gcd(p,a)=1$. [Bézout's identity](#euclid) then gives whole numbers with $px+ay=1$. Multiply everything by $b$: $pbx+aby=b$. The first term contains $p$. The second contains $ab$, which $p$ divides. So $p$ divides their sum, which is $b$.

Now suppose 2491 were $47\cdot53$ and also $q\cdot r$ with two other primes. Then 47 divides $q\cdot r$, so by the lemma it divides $q$ or $r$. But a prime is divisible only by 1 and itself, so $q$ or $r$ *is* 47. Cancel 47 on both sides, and what remains must be 53. The second pair was the same pair all along. For longer products, cancel one prime after another in the same way.

### How one-sided is the lock?

There is one key, then. How long does it take to find it? Here is what a normal computer needs for numbers of 2048 bits, about 617 digits, which is a common size for real keys.

| Task | Rough time |
|---|---|
| Multiply two such numbers | about a millionth of a second |
| Find their greatest common divisor | less than a thousandth of a second |
| Decide whether a number is prime | a few thousandths of a second |
| Find a new prime of half that size | a fraction of a second |
| Split a product of two secret primes | not possible with any known method on today's computers |

Look at the third row again. A computer can tell that a number is composite *without* being able to say what its factors are. That sounds impossible, and the lesson on [testing for primes](#primality) shows how it works.

### What to remember

Every number is built from primes in exactly one way. So a product of two primes has exactly one pair of secret factors, and whoever wants to open the lock has to find that pair.

:::check
How many positive divisors does $72=2^3\cdot3^2$ have?
Every divisor uses between zero and three 2s, and between zero and two 3s.
There are 4 choices for the number of 2s and 3 choices for the number of 3s. That makes $4\cdot3=12$ divisors.
12

:::exercise
Is uniqueness obvious? Imagine a world with only the even numbers 2, 4, 6, 8, and so on. Call a number "unsplittable" there if it is not a product of two even numbers. Find two different ways to write 36 as a product of unsplittable numbers.
Which of 2, 6 and 18 are products of two even numbers?
$36=2\cdot18$ and $36=6\cdot6$. A product of two even numbers is divisible by 4, and 2, 6 and 18 are not, so all three are unsplittable. In that world 36 has two different factorizations. Uniqueness is a real fact about our numbers, and it needed a proof.

## Arithmetic on a clock | modular | Số học đồng dư | Established

So far, our numbers could grow without limit. A cipher cannot work that way. An alphabet has 26 letters, so after Z we have to start again at A. A computer stores a number in a fixed amount of space, so after the largest value it also starts again. We need arithmetic that **wraps around**, and you already know it from the clock.

### You already do this

It is 10 o'clock. In four hours it will be 2 o'clock, and not 14 o'clock. You computed $10+4=14$, removed one full turn of 12, and kept 2.

Weekdays work the same way with 7. If today is Wednesday, which day is it in 100 days? Every 7 days it is Wednesday again. Since $100=14\cdot7+2$, the 14 full weeks change nothing. Only the remainder 2 counts, and the answer is Friday.

In both cases we threw away full turns and kept the remainder.

```lab
clock
```

The blue hand shows where you start, and the orange hand where you arrive. Set the clock to 12 hours, start at 10 and add 4. Then set it to 7 "hours" and add 100 days in smaller portions: adding 30 moves the hand by only 2, because $30=4\cdot7+2$.

### How to write it

:::definition Remainder and congruence
$a\bmod n$ is the remainder when $a$ is divided by $n$. It is always one of $0,1,\dots,n-1$. For example, $14\bmod12=2$. Two numbers that land on the same place of the clock are called **congruent**, written $14\equiv2\pmod{12}$. Read this as "14 and 2 are the same, modulo 12". The number $n$ is called the **modulus**.

Two numbers are congruent exactly when they differ by full turns, in other words when $n$ divides their difference. 14 and 2 differ by 12. 27 and 3 differ by 24, two full turns, so $27\equiv3\pmod{12}$.

### You may throw away full turns early

Here is the rule that makes everything later possible.

:::theorem Reduce whenever you like
In a calculation with additions and multiplications, you may replace any number by its remainder modulo $n$ at any time. The final remainder does not change.

For example, what is the last digit of $123\cdot456$? The last digit is the remainder modulo 10. So use 3 and 6 instead: $3\cdot6=18$, and the last digit is 8. The full product, 56088, agrees.

:::proof
Replacing a number removes full turns, so write $a=a'+ns$ and $b=b'+nt$, where $s$ and $t$ count the turns. The sum is $a+b=a'+b'+n(s+t)$. The product is $ab=a'b'+n(a't+b's+nst)$. In both cases the extra part is a multiple of $n$, which means full turns, and those do not change the remainder.

Real encryption multiplies 600-digit numbers thousands of times. Without this rule, the results would soon be too long for any computer. With it, we reduce after every multiplication, and the numbers never get longer than the modulus.

### The same thing inside a computer

A computer often stores a number in 8 switches, each on or off. That gives $2^8=256$ patterns, for the values 0 to 255. If you compute $200+100$ in such a space, there is no room for 300. The machine wraps around after 255 and keeps $300-256=44$. It is a clock with 256 hours.

In Python, `%` gives the remainder.

```python
print((200 + 100) % 256)  # 44
print(100 % 7)  # 2
print(-7 % 12)  # 5
```

The last line is a clock turned backwards: 7 hours before 12 o'clock is 5 o'clock. Beware that in C, Java and JavaScript the same expression gives `-7`. Programs for encryption have contained real mistakes because of this difference.

### What to remember

"Modulo $n$" means: count on a clock with $n$ positions, and keep only where the hand ends. You can add and multiply on such a clock. The next lesson asks whether you can also *divide*, because that is what undoing an encryption needs.

:::check
What is $17\cdot23\bmod 10$?
Replace both numbers by their last digit before you multiply.
$7\cdot3=21$, and $21\bmod10=1$.
1

:::exercise
Old books carry a 10-digit number, the ISBN. Its last digit is chosen so that $10d_1+9d_2+8d_3+\dots+2d_9+d_{10}$ is divisible by 11. A cashier types one digit wrong. Why does the computer always notice?
By how much does the sum change when a digit with weight $w$ is wrong by $\delta$?
The sum changes by $w\cdot\delta$. The weight is between 1 and 10, and the size of the error is between 1 and 10 as well. Since 11 is prime, it could divide $w\cdot\delta$ only if it divided $w$ or $\delta$, and both are too small for that. So the new sum is not divisible by 11, and the mistake shows.

## Dividing on a clock | inverses | Phép chia trên đồng hồ | Proved here

A cipher is useful only if the receiver can undo it. If encryption adds 3, decryption subtracts 3. But what if encryption *multiplies* by 3? This lesson is about undoing a multiplication on a clock. It sounds like a small question, and it is the one that every private RSA key answers.

### A cipher that multiplies

Number the letters A = 0, B = 1, C = 2, up to Z = 25. To encrypt, multiply the number by 3 on a clock with 26 positions.

| Letter | Number | Times 3 | Modulo 26 | Becomes |
|---|---|---|---|---|
| B | 1 | 3 | 3 | D |
| O | 14 | 42 | 16 | Q |
| K | 10 | 30 | 4 | E |

BOOK turns into DQQE. Now Bob receives Q, which is 16. How does he get back to 14? Dividing 16 by 3 gives 5.33, and there is no letter number 5.33.

Here is the trick: **multiply by 9**. $16\cdot9=144=5\cdot26+14$. The hand lands on 14, which is O. It works for every letter, because $3\cdot9=27$, and 27 is 1 on this clock. Multiplying by 3 and then by 9 is the same as multiplying by 1, so it changes nothing.

:::definition Inverse
The **inverse** of $a$ modulo $n$ is the number $x$ with $ax\equiv1\pmod n$. Multiplying by $x$ undoes multiplying by $a$. It is written $a^{-1}$. So $3^{-1}=9$ modulo 26. This is what "dividing by 3" means on a clock.

### Sometimes it cannot be undone

Try the same cipher with 13 instead of 3. A = 0 becomes 0. C = 2 becomes 26, which is also 0. Both letters turn into A, and Bob cannot know which one was meant. No trick can repair that, so 13 has no inverse modulo 26.

The trouble is that 13 and 26 share the factor 13. The number 3 shares no factor with 26, and there it worked. That is the whole rule.

:::theorem When a multiplication can be undone
$a$ has an inverse modulo $n$ exactly when $\gcd(a,n)=1$.

:::proof
If $\gcd(a,n)=1$, [Bézout's identity](#euclid) gives whole numbers with $ax+ny=1$. On a clock with $n$ positions, $ny$ is a number of full turns, so it disappears. What remains is $ax\equiv1$, and $x$ is the inverse. In the other direction, suppose $a$ and $n$ share a factor $d$ larger than 1. Then every multiple of $a$, reduced modulo $n$, is still divisible by $d$. So it can never be 1.

### How to find the inverse

For small numbers you can try. For large ones, the proof is also a recipe: run Euclid's algorithm and then walk back up. Find the inverse of 7 modulo 26.

$$26=3\cdot7+5$$
$$7=1\cdot5+2$$
$$5=2\cdot2+1$$

Now walk back from the last line:

- $1=5-2\cdot2$
- $1=5-2\cdot(7-5)=3\cdot5-2\cdot7$
- $1=3\cdot(26-3\cdot7)-2\cdot7=3\cdot26-11\cdot7$

On the clock, $3\cdot26$ disappears, so $-11\cdot7\equiv1$. The inverse is $-11$, which is the same place as $26-11=15$. Check: $7\cdot15=105=4\cdot26+1$.

In Python, `pow(a, -1, n)` does this for you, even with 600-digit numbers.

```python
print(pow(3, -1, 26))  # 9
print(pow(7, -1, 26))  # 15
print([16 * 9 % 26, 4 * 9 % 26])  # [14, 10]
```

### How many numbers can be undone?

If the modulus is a prime, say 7, then every number from 1 to 6 is coprime to it. So everything except 0 has an inverse. That makes prime clocks the most convenient ones, and we will meet them often.

If the modulus is a product of two primes, some numbers fail. Take 15, which is $3\cdot5$. The multiples of 3 and of 5 have no inverse: 0, 3, 5, 6, 9, 10 and 12. Eight numbers are left: 1, 2, 4, 7, 8, 11, 13 and 14.

:::definition Euler's phi
$\varphi(n)$, read "phi of n", counts how many of the numbers $1,\dots,n$ are coprime to $n$. For a prime, $\varphi(p)=p-1$. For a product of two different primes, $\varphi(pq)=(p-1)(q-1)$.

Our example fits: $\varphi(15)=2\cdot4=8$. For the general formula, start with all $pq$ numbers. Remove the $q$ multiples of $p$ and the $p$ multiples of $q$. The number $pq$ itself was removed twice, so add 1 back: $pq-q-p+1=(p-1)(q-1)$.

Notice something about this formula. If you know the primes 3 and 5, you get 8 at once. If you only know a 600-digit product, you cannot use the formula without first finding the primes. Knowing $\varphi(n)$ is a privilege of the person who made the lock. That is exactly the secret on which [RSA](#rsa) is built.

### What to remember

On a clock, dividing means multiplying by an inverse. An inverse exists when the number shares no factor with the modulus, and Euclid's algorithm finds it. You now have the tools for the first real ciphers, which are the subject of the next stage.

:::check
Bob uses the multiplying cipher with 5 instead of 3. By which number must he multiply to decrypt? The modulus is 26.
Look for a multiple of 5 that is one more than a multiple of 26. The first candidates are 27, 53, 79 and 105.
$5\cdot21=105=4\cdot26+1$, so he multiplies by 21.
21

:::exercise
An attacker sees the lock $n=77$ and somehow learns that $\varphi(77)=60$. Show that this is enough to find the two primes.
Use $\varphi(n)=(p-1)(q-1)=pq-(p+q)+1$. You know $pq$ and $\varphi(n)$.
$60=77-(p+q)+1$, so $p+q=18$. Two numbers with sum 18 and product 77 are 7 and 11. Learning $\varphi(n)$ is as good as learning the primes, so it must stay secret too.
