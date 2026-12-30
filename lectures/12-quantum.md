# 12. Quantum computing | Why a new kind of computer would open RSA, and how that works without any magic

## Reading vectors and amplitudes | vectors | Đọc vectơ và biên độ | Established

Put on noise-cancelling headphones in an aeroplane. The engine roars, the headphones play a second sound on top, and suddenly it is quiet. Two sounds together make *less* than one of them alone. How can that be? The second sound is the first one turned upside down. Where one pushes, the other pulls, and they cancel.

With probabilities, this never happens. If something can happen in two ways, it becomes more likely, never less. A quantum computer calculates with something that behaves like sound, not like probability. That is its entire secret. In this lesson we learn to calculate with it. You need nothing but school arithmetic.

### Numbers that may be negative

An ordinary coin under a cup is heads with probability $\frac12$ and tails with probability $\frac12$. We write both numbers under each other: $(\frac12,\frac12)$. Such a list is called a **vector**.

In the quantum world, the list contains different numbers, called **amplitudes**. For example $(0.6,\,0.8)$. They are not yet probabilities. You get those by *squaring*:

- $0.6^2=0.36$, so 36% for the first result.
- $0.8^2=0.64$, so 64% for the second.

Together that is 100%, as it must be.

Why this detour? Because an amplitude can be **negative**. $(0.6,\,-0.8)$ also gives 36% and 64%, since $(-0.8)^2=0.64$. When you measure, you do not notice any difference. But when two ways come together, the amplitudes are *added*, and $0.8+(-0.8)=0$. That is the headphone effect.

:::definition Amplitude
A number for each possible result. It may be negative. Its square is the probability of the result. All squares together make 1.

### A step of calculation as a table

A step in a quantum computer mixes the amplitudes with each other. Which goes where is written in a table of numbers, a **matrix**. It is read line by line.

$$\begin{pmatrix}0&1\\1&0\end{pmatrix}\begin{pmatrix}0.6\\0.8\end{pmatrix}=\begin{pmatrix}0.8\\0.6\end{pmatrix}$$

The first line says: "take 0 times the upper number and 1 times the lower". That is $0\cdot0.6+1\cdot0.8=0.8$. The second line says the opposite, so 0.6. This matrix swaps the two numbers.

That is all you need for this stage: write two numbers under each other, multiply line by line, and add.

(In general, amplitudes are arrows in a plane, called complex numbers. Then they can point not only forwards and backwards but in any direction. We only need that for one picture, in the lesson on [periods](#period).)

:::check
The amplitudes are $(0.6,\,0.8)$. After the swap, how likely is the first result? As a decimal.
After the swap, 0.8 is at the top.
$0.8^2=0.64$.
0.64

:::exercise
Can $(1,\,1)$ be a pair of amplitudes? If not, which pair with two equal numbers would be right?
What do the squares add up to?
No, $1+1=2$, that would be 200%. Each square must be $\frac12$. So both numbers are $\frac{1}{\sqrt2}\approx0.707$. We will meet this number often now.

## Qubits | qubits | Qubit | Established

"A quantum computer tries all the answers at once." You read this sentence everywhere. If it were true, a quantum computer could solve everything. In reality, it helps with only a few tasks. Why that is becomes clear when we look closely at its smallest part.

### A bit that has not decided yet

An ordinary bit is 0 or 1. A **qubit** has two amplitudes, one for 0 and one for 1. Physicists write

$$\alpha\,\lvert0\rangle+\beta\,\lvert1\rangle.$$

The strange brackets only mean "the state 0" and "the state 1". So $0.6\,\lvert0\rangle+0.8\,\lvert1\rangle$ is the pair $(0.6,\,0.8)$ from the last lesson, just written differently.

If you look, that is, **measure**, you get 0 with probability $\alpha^2$ or 1 with probability $\beta^2$. After that, the qubit *is* what you saw. The amplitudes are gone. Looking again gives the same once more.

```lab
qubit
```

Turn the angle. At 0 degrees the result is certainly 0, at 180 degrees certainly 1. In between, it is chance. At 90 degrees, both are equally likely.

### Several qubits: here is the power, and the catch

Two qubits have four possible results: 00, 01, 10, 11. So there are four amplitudes. Three qubits have eight. With $n$ qubits there are $2^n$. With 300 qubits, there are more amplitudes than atoms in the visible universe, and every step of calculation changes *all of them at once*.

That is the power. Now the catch: if you measure, you get **one single result** with 300 bits. By chance. The gigantic list is lost, and you never saw it.

So "trying all answers at once" is useless if you then draw one at random. You could have guessed right away. The art lies in making the wrong answers cancel *before* measuring, as in the headphones. This works only if the task has a suitable pattern. That is why quantum computers help so rarely, and so enormously where they do.

### Why nobody has a big one yet

A qubit can be an atom, a particle of light or a tiny cold circuit. The slightest disturbance, a little warmth for example, works like a measurement and destroys the amplitudes. Today's machines make a mistake about every 100 to 10,000 steps. To open an RSA key, billions of steps would be needed.

The way out is **error correction**. Many bad qubits together make one good one. So when you read a headline, always ask: which ones do they mean?

- **Physical** qubits: the real, error-prone ones.
- **Logical** qubits: good ones, each made of hundreds or thousands of physical ones.

:::check
A qubit has the amplitude 0.6 for the 0. How likely is it that you measure a 1? As a decimal.
Both probabilities together make 1.
$1-0.36=0.64$.
0.64

:::exercise
Somebody says: "With 50 qubits I can store $2^{50}$ numbers. That is a million gigabytes!" What is the mistake?
How would they get the numbers out again?
The amplitudes are there, but nobody can read them. Measuring gives 50 bits, and then everything is gone. So 50 qubits hand over at most 50 bits of information.

## Interference | interference | Giao thoa | Proved here

Now we build the headphone effect with a single qubit. It is the smallest useful trick of a quantum computer. All the others, including the one that opens RSA, are enlargements of it.

### A coin that finds its way back

Flip a coin: heads or tails, 50 to 50. Flip it again: still 50 to 50. However often you flip, it never becomes certain again.

There is a quantum step that looks like a coin flip. It is called the **Hadamard step**, $H$ for short:

- From 0 it makes the amplitudes $(\frac{1}{\sqrt2},\ \frac{1}{\sqrt2})$.
- From 1 it makes $(\frac{1}{\sqrt2},\,-\frac{1}{\sqrt2})$. Notice the minus.

If you measure afterwards, it is 50 to 50 in both cases, like a coin. But now do *not* measure, and apply $H$ a second time. We start with 0 and follow every way:

| Way | Amplitude |
|---|---|
| 0 → 0 → **0** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 1 → **0** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 0 → **1** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 1 → **1** | $\frac{1}{\sqrt2}\cdot(-\frac{1}{\sqrt2})=-\frac12$ |

Two ways lead to 0: $\frac12+\frac12=1$. Two ways lead to 1: $\frac12-\frac12=0$. They cancel. The result is **certainly 0**.

After two flips, the coin is back where it was. An ordinary coin can never do that. This effect is called **interference**: ways that reinforce or cancel each other.

### What it is good for: two questions in one

You have a sealed box. You put in a 0 or a 1, and a 0 or a 1 comes out. You want to know only one thing: does the box give the *same* answer to both, or different ones?

Normally you have to ask twice, once with 0 and once with 1. In 1985, David Deutsch showed that a quantum computer needs to ask only once.

1. Make $(\frac{1}{\sqrt2},\frac{1}{\sqrt2})$ with $H$.
2. Ask the box in such a way that it turns the *sign* of the amplitude wherever its answer is 1.
3. Apply $H$ again and measure.

If both answers are the same, both signs were turned or neither was. The ways to 1 cancel as before, and you measure 0. If the answers differ, exactly one sign was turned. Now the ways to *0* cancel, and you measure 1. In both cases the result is certain.

:::theorem Deutsch's trick
One question is enough to find out whether $f(0)=f(1)$.

:::proof
After step 2 the amplitudes are $\frac{1}{\sqrt2}(-1)^{f(0)}$ and $\frac{1}{\sqrt2}(-1)^{f(1)}$. After $H$, the amplitude of 0 is $\frac12\big((-1)^{f(0)}+(-1)^{f(1)}\big)$. That is $\pm1$ if both are equal, and 0 if they differ.

The same with a program that simply calculates with the amplitudes:

```python
def deutsch(f):
    a = [(-1) ** f(0) / 2 ** 0.5, (-1) ** f(1) / 2 ** 0.5]
    b = [(a[0] + a[1]) / 2 ** 0.5, (a[0] - a[1]) / 2 ** 0.5]
    return round(abs(b[1]) ** 2)

print([deutsch(f) for f in (lambda x: 0, lambda x: 1)])  # [0, 0]
print([deutsch(f) for f in (lambda x: x, lambda x: 1 - x)])  # [1, 1]
```

### What we learn from it

We did not learn what the box answers to 0, nor what it answers to 1. We learned only something about **both together**: a pattern. This is how it always is. A quantum computer does not find single answers in a flash. It finds patterns that run through all the answers.

Breaking RSA can be turned into such a search for a pattern. For AES, nobody has found one so far.

:::check
You start with 0, apply $H$ twice, and measure. How likely is the result 0, in percent?
Look at the table of the four ways.
100%.
100

:::exercise
Now somebody looks between the two $H$ steps, that is, measures. After that, the second $H$ is applied as planned. How likely is the 0 at the end? Why?
After looking, only one of the two ways remains.
50%. The measurement leaves behind either a 0 or a 1, and $H$ makes a coin flip out of each. There is no second way any more that could cancel anything. This is exactly why disturbances from outside are so harmful: they "look".

## Finding a period | period | Tìm chu kỳ | Established

A song is playing in the next room. Through the wall, you hear only the beat: boom, boom, boom. You do not know when it started. Yet you know at once how fast it is. The *distance* between the beats is a pattern that does not depend on the beginning.

Exactly this is the pattern that opens RSA.

### The beat in the powers

In stage 3, we saw that [powers on a clock repeat](#fermat). Take the clock 21 and the powers of 2:

$$1,\ 2,\ 4,\ 8,\ 16,\ 11,\ \mathbf{1},\ 2,\ 4,\ 8,\ 16,\ 11,\ \mathbf{1},\dots$$

After 6 steps it starts again. This 6 is the **period** $r$. Whoever knows the period can split 21 into its primes. How this works is shown in the [next lesson](#shor). Here we only ask how to find it.

For 21 you simply calculate until the 1 comes again. For an RSA number with 617 digits, the period is itself hundreds of digits long. No ordinary computer gets that far.

### Step 1: all exponents at once

The quantum computer makes a list of amplitudes for all exponents $x$ from 0 up to a large number $Q$, all equal. In a second register it calculates $2^x$ on the clock 21, for all $x$ in one go.

Then the second register is measured. Say an 8 comes out. Then only those exponents remain for which $2^x$ is 8:

$$3,\ 9,\ 15,\ 21,\ 27,\dots$$

There is the beat: distance 6. If we could read this list, we would be finished. But we can only measure *one* number from it, for example 15. That says nothing, because we do not know the start. Each time a different start comes out.

### Step 2: make the distance audible

Now comes the headphone effect on a large scale. The **quantum Fourier transform** asks every possible frequency: "Do you fit this beat?" You can imagine it with arrows.

For each frequency $k$, there is an arrow that turns a little further with each step. At every remaining exponent, we note its direction. Then we put all the arrows together.

- **The frequency fits the beat.** From beat to beat, the arrow makes whole turns, so it always points in the same direction. All the arrows together make one very long arrow.
- **The frequency does not fit.** The arrows point in all directions. Together they go round in a circle and cancel.

If you now measure, you will almost certainly get a frequency that fits. And the start? It only turns *all* arrows by the same angle. That changes nothing about the length. So the unknown beginning no longer matters.

```lab
period
```

The high bars are the fitting frequencies. They lie at multiples of $Q/r$. Change the period and watch the distance between the bars: a short period makes a large distance.

### Step 3: from the measured value to the period

Suppose $Q=512$, and we measure 427. The fitting frequencies are multiples of $512/r$. So $\frac{427}{512}$ must be close to a simple fraction with $r$ at the bottom. $427/512=0.834$, and $\frac56=0.833$. So $r=6$. The computer finds the simple fraction with a relative of [Euclid's algorithm](#euclid):

```python
from fractions import Fraction

def period_from(k, Q, N):
    return Fraction(k, Q).limit_denominator(N - 1).denominator

print(period_from(427, 512, 21))  # 6
print([pow(2, x, 21) for x in range(7)])  # [1, 2, 4, 8, 16, 11, 1]
```

Sometimes you are unlucky. If you measure 256, you get $\frac12$ and think the period is 2. A quick check shows that this is wrong, and you simply repeat the run.

:::check
In the lab, $Q=64$ and the period is 8. How far apart are the high bars?
They lie at multiples of $Q/r$.
$64/8=8$.
8

:::exercise
A friend asks: "Why the complicated Fourier step? After step 1, measure one exponent, repeat the run, measure another one, and take the difference." What goes wrong?
What is different in the second run?
In the second run, the second register gives a different value, for example 11 instead of 8. Then the start is different, too, and the difference is not a multiple of the period. Getting the same value twice is just as unlikely as guessing the period. The Fourier step makes the start irrelevant, and that is what it is for.

## Shor's algorithm | shor | Thuật toán Shor | Proved here

Remember Bob's padlock from stage 3: public 3 and 33, secret 7. Its security rests on Eve not being able to split 33. In 1994, Peter Shor showed how to do it with a period. We now do it, by hand, and open Bob's padlock.

### Opening the padlock

Eve picks some number, for example 5. She looks at its powers on the clock 33:

$$5,\ 25,\ 26,\ 31,\ 23,\ 16,\ 14,\ 4,\ 20,\ \mathbf{1}$$

After 10 steps the 1 comes. The period is $r=10$. (For real numbers, the quantum computer does this one step. Everything else is done by an ordinary one.)

Now she looks at the *middle*, at half the period: $5^5$ leaves 23. This 23 is special. Squared, it gives $5^{10}$, and that is 1. So

$$23^2-1\text{ is a multiple of }33.$$

From school you know $h^2-1=(h-1)(h+1)$. So $22\cdot24$ is a multiple of 33. But neither 22 nor 24 is. So the 33 must have been *divided up*: one part of it is in the 22, the other in the 24. The [greatest common divisor](#euclid) gets it out:

- $\gcd(22,33)=11$
- $\gcd(24,33)=3$

There are the primes. Now Eve calculates $\varphi=20$ and $d=7$, [just as Bob did](#rsa). The padlock is open.

:::theorem
Let $r$ be the period of $a$ on the clock $N$. If $r$ is even and $h=a^{r/2}$ is not $-1$ on the clock, then $\gcd(h-1,N)$ is a real factor of $N$.

:::proof
$N$ divides $h^2-1=(h-1)(h+1)$. It does not divide $h-1$, because otherwise the 1 would already have come after half the period. It does not divide $h+1$ by assumption. If $\gcd(h-1,N)$ were 1, all of $N$ would have to be in $h+1$. If it were $N$, then $N$ would divide $h-1$. Neither is possible, so it lies in between.

### Sometimes you need a second attempt

With 2 instead of 5, Eve would have been unlucky: $2^5=32$, and on the clock 33 that is $-1$. Then she takes another number. At least every second attempt works.

```lab
shor
```

Choose $N=33$ and try 5, then 2. After that, go through other numbers.

```mermaid
flowchart TD
  A["Pick a number a"] --> Q["Quantum computer: find the period r"]
  Q --> C{"r even, and h not -1?"}
  C -->|no| A
  C -->|yes| G["gcd(h - 1, N) is a factor"]
```

The complete program, only that here the period is found by simply counting:

```python
from math import gcd

def period(a, n):  # the quantum computer would do this part
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

def shor(n, a):
    if gcd(a, n) > 1:
        return gcd(a, n)
    r = period(a, n)
    h = pow(a, r // 2, n)
    return None if r % 2 or h == n - 1 else gcd(h - 1, n)

print(shor(33, 5), shor(33, 2), shor(3233, 3))  # 11 None 61
```

The 3233 is the key from the [RSA lesson](#rsa).

### Diffie–Hellman and curves fall as well

A [discrete logarithm](#dlog) can also be written as a hidden period, only in two directions at once. So the same method finds it, on a clock as well as on an [elliptic curve](#curves). Because curves use shorter numbers, they would even fall *earlier* than RSA. This one algorithm therefore affects nearly all of today's public-key cryptography.

### How big would the machine have to be?

:::claim Estimates from 2025 and 2026
For RSA-2048: fewer than one million physical qubits and less than a week (Gidney, May 2025). Another design needs fewer than 100,000 qubits but about a month (Pinnacle, February 2026). For a curve with 256 bits: fewer than 500,000 qubits and a few minutes (Google, March 2026). Such a machine has not been built yet.

In 2019, the estimate for RSA-2048 was still 20 million qubits. It has fallen by a factor of 200 in seven years, and only because people thought about it more. Real quantum computers have so far split only tiny numbers. That is comforting, but not a guarantee.

:::check
$N=15$, $a=7$. The powers are 7, 4, 13, 1, so the period is 4. In the middle is $h=4$. Which factor does $\gcd(h-1,\,15)$ give?
$\gcd(3,15)$.
3, and $\gcd(5,15)=5$ is the other one.
3

:::exercise
"Then we'll simply take RSA with 16,000 bits!" Does that help?
What does a longer key cost the attacker, and what does it cost Bob?
Hardly. With good cryptography, a slightly longer key makes the attack hopelessly more expensive. With Shor, the effort of the attack grows at about the same rate as the effort Bob himself has. Eight times the length makes both about 500 times slower. Bob's website would be unusable, and Eve would just wait a bit longer.

## Grover's search | grover | Tìm kiếm Grover | Established

Shor opens RSA and curves. What about AES and SHA-256? There, nobody knows a beat to listen for. What remains is searching: try all the keys. In 1996, Lov Grover showed that a quantum computer also searches faster. But the effect is much smaller, as we will see.

### Four boxes, one try

There is a prize in one of four boxes. Normally, you open two or three on average. The quantum computer needs *one* step. Calculate along.

We start with four equal amplitudes. Each is $\frac12$, because $\frac14+\frac14+\frac14+\frac14=1$. The prize is in box 3.

**1. Turn the sign at the prize.** A test "is it in here?" is run on all of them at once and turns the sign where the answer is yes:

$$\tfrac12,\ \ \tfrac12,\ -\tfrac12,\ \ \tfrac12$$

If we measured now, we would have gained nothing: each box still has $\frac14$.

**2. Reflect at the average.** The average of the four numbers is $\frac{1}{4}$. Now every number is moved to the other side of the average, just as far away. The $\frac12$ lies $\frac14$ above it, so it goes to 0. The $-\frac12$ lies $\frac34$ below it, so it goes to $\frac14+\frac34=1$:

$$0,\ \ 0,\ \ 1,\ \ 0$$

Measure: box 3, with certainty.

### With more boxes: a little louder every round

With a million boxes, one round is not enough. Each round makes the right amplitude a bit larger and all the others a bit smaller. How many rounds are needed? About

$$\frac{\pi}{4}\sqrt N.$$

For a million that is about 785 instead of half a million attempts.

```lab
grover
```

Set the key bits to 2 and the iterations to 1: that is our example with the four boxes, 100%. Then choose 6 bits and slowly increase the iterations. After the peak it goes *down* again. You have to stop at the right moment. That is different from an ordinary search.

### Is AES in danger?

Under the square root, $2^{128}$ becomes $2^{64}$. At first that sounds bad, because $2^{64}$ [can be managed](#complexity) by ordinary computers. But there are two catches:

- **The rounds must run one after another.** With ordinary searching, a thousand computers are a thousand times as fast. Here they are only $\sqrt{1000}\approx32$ times as fast.
- **Each round is slow.** It contains a complete AES calculation on error-corrected qubits. Even with an optimistic millionth of a second per round, it takes more than half a million years:

```python
print(round(2 ** 64 * 1e-6 / 31557600))  # 584542
```

So AES-128 remains usable, and AES-256 is beyond any doubt. It has been proved that no quantum computer can search faster in general than Grover.

| Method | Affected by | What to do |
|---|---|---|
| AES-128 | Grover, only in theory | Fine. For new things take 256 |
| AES-256, SHA-256 | Practically nothing | Keep |
| RSA, Diffie–Hellman, curves | Shor, completely | Replace |

If you remember only one table from this stage, let it be this one.

:::check
You search among $2^{40}$ possibilities with Grover. The number of rounds is about 2 to the power of what?
Halve the exponent. The factor $\frac\pi4$ hardly matters.
About $2^{20}$, a million.
20

:::exercise
An idea to save time: stop halfway, measure, and carry on if it was wrong. Why does that not work?
What does measuring do to the amplitudes?
It destroys them. If the result is wrong, you start again from the beginning. There is no "carry on". After half the rounds, the chance is about 50%, so you need two attempts on average. In total, you have gained nothing.

## What is threatened, and when? | threat | Điều gì bị đe dọa, và khi nào | Current

There is no quantum computer today that could open a real key. So can we wait? For some things, yes. For others, it is already too late. The difference lies in a simple question: *for how long* does it have to stay secret?

### Record now, open later

Eve stores the encrypted traffic of a hospital today. She cannot read it. She puts the disk in a cupboard. In ten or fifteen years she buys time on a quantum computer, calculates the keys and reads the medical records. Many of the patients are still alive.

That is why **key exchange** is urgent *now*, although the machine does not exist yet.

**Signatures** are more relaxed. If Eve can forge a signature in 2036, that does not change the fact that Alice's connection in 2026 was genuine. You cannot go back into the past and deceive someone. There is an exception, though: keys that cannot be changed, for example in a satellite or a car that is to run for 15 years.

### A simple calculation

Michele Mosca has put it into one line:

:::theorem Mosca's rule of thumb
Let $x$ be the years your data must stay secret, $y$ the years you need for the change, and $z$ the years until there is a quantum computer. If $x+y>z$, you are already late.

```lab
mosca
```

You know $x$. You can estimate $y$, and people usually guess too low: large companies took more than ten years to get rid of the outdated SHA-1. Nobody knows $z$. Play with it and see how much depends on it.

### What has to be replaced

| Where | Today | Afterwards |
|---|---|---|
| Key exchange in web, VPN, SSH | X25519, ECDH, RSA | [ML-KEM](#mlkem) together with X25519 |
| Certificates, signed programs | RSA, ECDSA, Ed25519 | [ML-DSA](#mldsa) or [SLH-DSA](#hashsignatures) |
| Encryption of data | AES, ChaCha20 | Stays |
| Passwords, hashes | Argon2id, SHA-256 | Stays |

So by no means everything has to be thrown away. It concerns the *public-key* part.

:::claim Deadlines as of December 2026
The American standards body NIST wants to discourage RSA and elliptic curves after 2030 and no longer allow them after 2035 (IR 8547, final since October 2026). On 3 December 2026, it announced a faster schedule, without dates so far. For new national security systems in the USA, the new methods are compulsory from 1 January 2027. The EU asks its members to protect particularly important systems by the end of 2030.

### Do not forget the ordinary attacks

A quantum computer is not the only thing that can happen. No one has proved that RSA or curves cannot be broken with an ordinary computer and a good idea. The lesson on [December 2026](#december) shows how seriously this is being taken at the moment.

:::check
Medical data must stay secret for 25 years. The hospital needs 6 years for the change. How many years away must the quantum computer be at least for everything to be all right?
$x+y$.
$25+6=31$ years.
31

:::exercise
Put these in order, the most urgent first: (a) the certificate of an online shop, (b) the VPN of a hospital, (c) the key with which a satellite checks its updates. It will fly for 15 years.
What happens to each if the method falls in ten years?
First (b): everything recorded today will then be readable, and changing the key exchange is easy. Just as urgent is (c): after the launch, nobody can get at the key any more, and in ten years anyone could send the satellite false updates. Last comes (a): the certificate lives for a few months and will be replaced many times before then.
