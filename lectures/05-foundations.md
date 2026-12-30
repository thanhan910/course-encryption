# 5. Probability and security | How to calculate with chance, how much work is too much, and what "secure" really means

## Probability before formulas | probability | Xác suất trước khi dùng công thức | Established

Cryptography is full of statements such as "Eve succeeds with a chance of one in a billion". To judge them, you need a little probability. Four ideas are enough, and one example teaches them all.

Bob's shop has become popular. Four identical computers now answer the customers, and a distributor sends each request to one of them at random. Last night Bob replaced an expired certificate on three of the computers. He forgot the fourth. He opens his website, and it works. Is everything fine?

### Idea 1: count the equal cases

Call the computers A, B, C and D. D is the forgotten one. All four are equally likely. Three of the four cases work, so Bob sees a working page with probability $\frac34$. He sees the error with probability $\frac14$.

A **probability** is just this share: the number of cases we mean, divided by the number of all equally likely cases. It lies between 0 (never) and 1 (always), and $\frac34$ is the same as 75%.

### Idea 2: the opposite

Either Bob meets D or he does not. The two chances together make 1. So if you know one, subtract it from 1 to get the other: $1-\frac34=\frac14$. This sounds trivial, but often the opposite is much easier to count.

### Idea 3: several tries multiply

Bob reloads the page once more. What is the chance that the error stays hidden *both* times? Write down all pairs:

| First request | Pairs that work both times |
|---|---|
| A | AA, AB, AC |
| B | BA, BB, BC |
| C | CA, CB, CC |
| D | none |

There are $4\cdot4=16$ possible pairs, and 9 of them hide the error. That is $\frac9{16}=\frac34\cdot\frac34$. When one try does not influence the next, the chances multiply. We then call the tries **independent**.

Now combine this with idea 2. The chance of seeing the error *at least once* in $n$ requests is 1 minus the chance of missing it every time:

$$1-\left(\frac34\right)^n$$

After 4 requests this is about 68%. After 10 requests it is about 94%.

```lab
sampling
```

Move the slider and watch how the chance of missing the fault shrinks. Then switch the routing to "Sticky". Many distributors keep sending the same visitor to the same computer. Now Bob's requests are *not* independent: he always lands on the same machine, and reloading a hundred times tells him nothing new. The formula was right, but its assumption was not. In cryptography, too, most false calculations fail in this way.

### Idea 4: when the first result matters

Bob now does it properly and checks two *different* computers. The first one works. What is the chance that the second also works? Three computers are left, and two of them are fine, so it is $\frac23$ and no longer $\frac34$. The chance that both work is $\frac34\cdot\frac23=\frac12$. Such a chance, which depends on what has already happened, is called a **conditional probability**. We will need it for the [birthday problem](#birthday).

:::check
Bob makes two independent requests. In how many of the 16 possible pairs does he see the faulty computer D at least once?
Use the opposite. How many pairs avoid D?
9 pairs avoid D, so $16-9=7$ pairs contain it.
7

:::exercise
Eve guesses a PIN with 4 digits. She has three attempts, all different. What is her chance of success?
How many PINs are there, and how many of them does she cover?
There are 10,000 PINs, all equally likely if the PIN was chosen at random, and she covers 3 of them. The chance is $\frac3{10000}$, or 0.03%. If people choose their PIN themselves, the assumption "all equally likely" is false, and 1234 is a very good guess.

## How much work is too much? | complexity | Bao nhiêu phép tính là quá nhiều | Established

We said that no cipher can prevent Eve from trying every key. We can only make sure that it takes too long. But how long is too long? Computers get faster every year. This lesson shows why we can still be calm.

### One more bit doubles everything

A key with 1 bit has 2 possible values. With 2 bits there are 4, with 3 bits 8. Every extra bit doubles the number, so a key with $n$ bits has $2^n$ values.

Doubling is treacherous. A key of 128 bits does not take *twice* as long to search as one of 64 bits. It takes $2^{64}$ times as long, and that is 18 billion billion times.

```lab
keyspace
```

Start with 56 bits and $10^{12}$ guesses per second, a trillion. The key falls within hours. Now go to 128 bits. Then give Eve a million times more speed, $10^{18}$. It hardly matters. The number of years is still beyond imagination.

To get a feeling for the sizes:

| Work | Who can do it |
|---|---|
| $2^{40}$ | Your laptop, in minutes |
| $2^{56}$ | One special machine in 1998, in 56 hours. This was the key length of DES, the standard cipher of that time |
| $2^{80}$ | The largest organisations, with great effort |
| $2^{112}$ | Nobody today. The lower limit that official rules still accept, and only for a few more years |
| $2^{128}$ | Nobody in the foreseeable future. The usual goal |
| $2^{256}$ | Nobody ever by trying. Chosen as protection against surprises |

:::definition Bits of security
A system has **$n$ bits of security** if the best known attack needs about $2^n$ steps.

### The key can be longer than the security

Notice the words "best known attack". Trying every key is only one attack. If there is a cleverer one, the security is lower than the key length suggests.

- An RSA key has 2048 bits. But Eve does not try keys. She tries to [split the number](#factoring), and that costs about $2^{110}$ steps. So it has roughly 110 bits of security, not 2048.
- For a shuffled alphabet, there are $2^{88}$ keys. But [counting letters](#frequency) breaks it with a pencil.

So never compare key lengths of different kinds of systems directly. Compare their bits of security.

### Is it certain?

Computer scientists distinguish problems whose cost grows gently with the size of the input from those whose cost explodes. If you double the length of two numbers, multiplying them takes about four times as long. That is gentle. If you double the length of a key, trying all keys takes the *square* of the previous number of steps. That is an explosion.

A good lock is gentle for Alice and Bob and explosive for Eve. Do such locks really exist? It may surprise you that nobody has proved it. We know locks for which all experts have failed to find a gentle attack, some for fifty years. Except for the [one-time pad](#onetimepad), all of practical cryptography rests on this kind of experience.

```python
import math
print(round(math.log2(26 ** 8), 1))  # 37.6
print(round(math.log2(94 ** 12), 1))  # 78.7
```

This little calculation turns passwords into bits. Eight random small letters are worth 37.6 bits, which a laptop can search. Twelve random characters from the whole keyboard are worth 78.7 bits.

:::check
A machine searches all 40-bit keys in one hour. How many hours does it need for all 50-bit keys?
That is ten more bits, so ten doublings.
$2^{10}=1024$ hours, about 43 days.
1024

:::exercise
Imagine a computer as large as the Earth that checks $10^{30}$ keys per second. Roughly how many years does it need to search half of all 256-bit keys? Use $2^{255}\approx5.8\cdot10^{76}$, and take a year as about $3\cdot10^7$ seconds.
Divide the number of keys by the speed, then by the number of seconds in a year.
$5.8\cdot10^{76}/10^{30}=5.8\cdot10^{46}$ seconds, which is about $2\cdot10^{39}$ years. The universe is about $1.4\cdot10^{10}$ years old. An attacker who wants a 256-bit key will not try keys. He will look for a mistake, or steal the key.

## Randomness | randomness | Tính ngẫu nhiên | Established

Bob needs a secret key. He could think of a number. That would be a mistake: people choose birthdays, patterns and lucky numbers, and Eve tries those first. A key must be *random*, which means that nobody can predict it better than by blind guessing. Computers are built to be predictable, so where does the randomness come from?

### Measuring surprise

A fair coin shows heads or tails with equal chance. One toss gives us 1 bit that Eve cannot predict. Now take a bent coin that shows heads 90% of the time. A toss still produces one symbol, but Eve simply says "heads" and is right nine times out of ten. Such a toss is worth much less.

:::definition Entropy
**Entropy** measures, in bits, how unpredictable something is. For Eve's guessing, what counts is the most likely value: if it has probability $p$, the **min-entropy** is $-\log_2p$ bits. ($\log_2$ asks "2 to the power of what?")

For the fair coin, $p=\frac12$ and the min-entropy is 1 bit. For the bent coin, $p=0.9$ gives only 0.15 bits. For a key of 128 bits in which every value is equally likely, it is 128 bits.

So the *length* of a key says nothing if the way it was made is predictable. A key of 256 bits that was computed from today's date is worth almost nothing.

### Where a computer finds randomness

It collects small physical accidents: the exact moment at which a key is pressed or a network packet arrives, measured in billionths of a second, or electrical noise inside the processor. The operating system mixes all of this into a pool.

```mermaid
flowchart TD
  A["Physical noise: timing, heat, electrical noise"] --> B["The operating system collects and mixes it"]
  B --> C["A cryptographic generator stretches it"]
  C --> D["Keys and other random values"]
```

The noise gives a few hundred bits. A **cryptographic generator** stretches them into as much output as you like. Its promise: even someone who has seen a million outputs cannot predict the next one.

### Two kinds of generators

Most programming languages offer two kinds of random numbers, and mixing them up is a classic mistake. One kind is made for games and simulations. Its numbers look random, but they follow a simple formula. The other kind is made for secrets.

| Language | For secrets | Never for secrets |
|---|---|---|
| Python | `secrets.token_bytes(32)` | `random.random()` |
| JavaScript | `crypto.getRandomValues(…)` | `Math.random()` |
| Java | `SecureRandom` | `java.util.Random` |
| Linux shell | `openssl rand -hex 32` | `echo $RANDOM` |

The program shows the difference. The game generator starts from a number called the **seed**. The same seed gives the same "random" numbers, every time.

```python
import random, secrets
random.seed(2026)
first = random.randrange(10 ** 6)
random.seed(2026)
print(first == random.randrange(10 ** 6))  # True
print(len(secrets.token_bytes(32)))  # 32
```

### When it went wrong

- **Debian Linux, 2006 to 2008.** Someone removed two lines of code that looked useless. They were the ones that collected the noise. For almost two years, every key made on these systems came from a list of about 32,768 possible keys. Attackers could simply try the list.
- **PlayStation 3, 2010.** For each signature, a fresh random number is needed. Sony always used the same one. From two signatures, hobbyists computed the company's secret signing key. The lesson on [signatures](#signatures) shows the calculation.
- **Small devices, 2012.** Routers created their keys seconds after being switched on for the first time, before any noise had been collected. Some ended up with the same primes, and [a greatest common divisor](#euclid) opened them.

In none of these cases was the cipher itself broken.

:::check
A PIN has 4 random digits. How many bits is it worth, with one decimal? Your calculator needs $\log_2 10000$, which is $\log 10000/\log2$.
There are 10,000 equally likely values.
$4/0.30103\approx13.3$ bits.
13.3|13.29|13.288|13,3

:::exercise
A program uses the current time in milliseconds as the seed and produces a key of 256 bits. Eve knows on which day the key was made. How many keys must she try?
How many milliseconds does a day have?
$24\cdot60\cdot60\cdot1000=86400000$, about $2^{26}$. So the key is worth about 26 bits, and a laptop finds it in seconds or minutes. The 256 bits are only decoration.

## What does "secure" mean? | models | "An toàn" nghĩa là gì | Established

"Our system is secure" is an empty sentence as long as nobody says *against whom*. Is Eve only listening? Can she send messages herself? Can she watch how Bob's computer reacts? This lesson shows how cryptographers turn "secure" into something that can be checked. You will be able to read their claims, and you will discover why encrypting the same message twice must never give the same result.

### How much can Eve do?

We have already met attackers of different strength.

| What Eve can do | Usual name | Example from the course |
|---|---|---|
| Only see ciphertexts | Ciphertext-only | Counting letters in a [shuffled alphabet](#frequency) |
| She also knows some of the messages | Known plaintext | The word WETTER in [Enigma](#enigma) messages |
| She can have messages of her choice encrypted | Chosen plaintext, **CPA** | Feeding AAAA to [Vigenère](#vigenere) reveals the keyword |
| She can also send ciphertexts of her choice and watch the reaction | Chosen ciphertext, **CCA** | A server that answers "wrong format" |

The lower rows are not exotic. A website can make your browser send requests of its choice, and every server reacts somehow to nonsense. A modern cipher must survive the last row.

### Security as a game

"Eve learns nothing" is hard to test. So cryptographers replaced it with a game.

1. Eve writes down two messages of equal length, for example YES and NOT.
2. A referee tosses a coin, encrypts one of the two with a secret key, and gives Eve the result.
3. Eve must say which one it was. Before answering, she may ask the referee to encrypt any other messages she likes.

If she can only guess, she wins half the time. If she wins noticeably more often, the ciphertext told her something, and the cipher has failed.

:::definition Indistinguishable encryption
A cipher is **IND-CPA secure** if no realistic attacker wins this game with a probability noticeably above $\frac12$. The name stands for "indistinguishable under chosen-plaintext attack".

The beauty of this game is that it covers everything. If Eve could recover the key, or one letter, or just the first bit, she could use it to win.

### Same message, same ciphertext: always a failure

Suppose a cipher always turns YES into the same ciphertext. Then Eve wins every time:

:::proof
In step 3, Eve asks the referee to encrypt YES. She compares the answer with the ciphertext from step 2. If the two are equal, the referee had encrypted YES. If not, it was the other message.

This is not a trick that only works in games. Suppose a hospital encrypts the diagnosis of each patient and equal diagnoses give equal ciphertexts. An observer can then see which patients have the same illness, without any key.

The cure: mix something new into every encryption, so that YES looks different each time. This extra value is called a **nonce**, a "number used once", or an **initialisation vector**. You will find one in every modern cipher from now on, and this is the reason.

### What a proof of security says

Experts often write "this scheme is provably secure". It usually means: *if* someone could win the game against this scheme, *then* they could also solve a famous hard problem, for example splitting large numbers. Since nobody can solve the hard problem, nobody can win the game.

```mermaid
flowchart TD
  A["Suppose Eve can break the scheme"] --> R["Then use her method as a tool"] --> B["It would solve a famous hard problem"] --> C["Nobody can do that, so Eve cannot exist"]
```

That is valuable. But the proof speaks only about the game. It says nothing about a stolen laptop, a programming mistake, or [a computer that takes longer for some keys than for others](#sidechannels). Most real break-ins happen outside the game.

:::check
Eve plays the game 1,000 times against a good cipher. About how often do you expect her to win?
A good cipher leaves her with nothing better than guessing.
About half the time, so about 500.
500

:::exercise
In an online vote, every ballot, YES or NO, is encrypted with the same public key, and the encryption adds nothing random. An observer records all encrypted ballots. How can the observer read them?
The public key is public. What can the observer compute?
The observer encrypts YES and NO with the public key and compares the two results with the recorded ballots. Every ballot is revealed, and no private key was needed. This is the attack from the proof. Adding fresh random data to every ballot prevents it.
