# 2. From letters to bits | What encryption must achieve, how early ciphers worked and failed, and how text becomes bytes

## What cryptography is for | start | Mật mã học dùng để làm gì | Established

Let us return to the café. Alice buys a book from Bob's online shop, `shop.example.com`. Her phone sends the order over the café's Wi-Fi. This one purchase will stay with us for the whole course, so take a moment to look at it closely.

### Who is on the way?

Between Alice's phone and Bob's computer, the order passes through equipment that belongs to neither of them: the café's Wi-Fi box, the internet provider, and several others. Any of them could be run by someone curious or dishonest. We call this person **Eve**, and we assume the worst: Eve sees everything that passes and can change it.

```mermaid
flowchart TD
  A["Alice's phone"] --> E["Café Wi-Fi, controlled by Eve"] --> I["The internet"] --> B["Bob's shop"]
```

Without protection, four different things can go wrong.

| What goes wrong | What we need | Name of the goal |
|---|---|---|
| Eve reads the card number and spends Alice's money | Only Bob can read the order | **Confidentiality** |
| Eve changes "1 book" to "9 books" | Bob notices any change | **Integrity** |
| Eve answers in Bob's place, with a copy of his shop | Alice can check that it is really Bob | **Authentication** |
| Alice later claims "I never ordered that" | A record that points to the person who signed | **Non-repudiation** |

These four goals are separate. That is easy to miss. Hiding the order does not stop Eve from changing it, as you will see at the end of this stage with a cipher that is perfectly secret and still lets her turn 100 into 900. And a perfectly protected connection is worthless if the other end is Eve and not Bob. Each goal needs its own tool, and the rest of the course builds these tools one by one.

### Five words we need

- The **plaintext** is the message as Alice wrote it.
- **Encryption** turns it into something unreadable, the **ciphertext**.
- **Decryption** turns the ciphertext back into the plaintext.
- The recipe for doing this is the **cipher**, also called the algorithm.
- The **key** is a secret value that the recipe uses. With another key, the same recipe gives a different ciphertext.

Think of a combination lock on a suitcase. The lock's construction is the cipher. The combination is the key. Millions of suitcases have the same lock, and each owner has a different combination.

Books shorten this to $c=E_k(m)$: the ciphertext $c$ is what you get when you encrypt the message $m$ with the key $k$. Decryption is $m=D_k(c)$.

### Only the key is secret

It is tempting to keep the recipe secret as well. That turns out to be a bad plan.

:::note Kerckhoffs's principle
A system should stay secure even if the enemy knows everything about it except the key.

The rule dates from 1883, and experience supports it. A recipe is built into every phone and every program, so sooner or later someone takes one apart. Then every user is exposed at once, and inventing a new recipe takes years. A key is different: if it leaks, you replace it in a second. There is also a benefit in publishing the recipe. Thousands of experts can look for mistakes, and the recipes that survive for decades deserve trust. This is why the course can show you every detail of the ciphers that protect banks.

### Where we are going

```mermaid
flowchart TD
  A["Primes and clock arithmetic"] --> B["Keys that can be public"]
  C["Old ciphers: what goes wrong"] --> D["Modern encryption"]
  B --> F["Certificates: is it really Bob?"]
  F --> E["The padlock: all parts together"]
  D --> E
  E --> G["Finding out why a connection fails"]
  G --> H["Quantum computers break some of it"]
  H --> J["The replacements, and what to do"]
```

The next lessons go back to ciphers made with pencil and paper. Nobody should use them today. But each one fails for a reason that is easy to see, and every modern cipher is designed to avoid exactly these failures.

If you came for one particular thing, open **Course map** and choose a shorter route. If a website is failing right now, go straight to the [method for certificate errors](#method).

:::check
Bob receives an encrypted order. On the way, Eve changed a few characters without being able to read them, and nobody noticed. Which of the four goals failed?
Eve did not learn anything. Which goal is about changes?
Integrity. The order was still confidential, because Eve could not read it.
integrity

:::exercise
A salesperson says: "Our product is very secure, because our encryption method is a company secret." What do you answer?
Who has been able to check the method? What happens on the day it leaks?
This is a warning sign. No outside expert has been able to test it, and if someone takes the product apart, all customers are exposed together. Ask which published cipher it uses and how the keys are protected.

## The Caesar cipher | caesar | Mật mã Caesar | Established

Imagine you must send a note through someone you do not trust, and all you have is a pencil. Julius Caesar had this problem with his messengers. According to the Roman writer Suetonius, he replaced each letter by the one three places further in the alphabet. So A became D, B became E, and so on.

### Encrypt one word by hand

Take CAB and a shift of 3. C becomes F, A becomes D, B becomes E, so the note says FDE. The receiver moves each letter three places back.

What about the word ZOO? After Z the alphabet ends, so we continue at A: Z becomes C. This is the [clock](#modular) from the last stage, now with 26 positions. Give each letter a number, A = 0 up to Z = 25. Then Z is 25, and $25+3=28$, which is 2 on the clock, the letter C.

In symbols, for a letter $x$ and a shift $k$:

$$E_k(x)=x+k\bmod26,\qquad D_k(y)=y-k\bmod26$$

The first formula says "add the shift and wrap around". The second says "subtract it again".

```lab
caesar
```

Type your own name and move the slider. The *recipe*, "shift every letter", stays the same all the time. The *key* is the number on the slider. That is the difference between a cipher and a key from the last lesson.

### Eve opens the note

Eve intercepts `DWWDFN DW GDZQ`. By Kerckhoffs's principle, she knows that it is a shift cipher. She does not know the shift. But there are only 25 shifts that do anything. So she tries them all:

```python
def caesar(text, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) if c.isalpha() else c
                   for c in text.upper())

print(caesar("ATTACK AT DAWN", 3))  # DWWDFN DW GDZQ
for k in (1, 2, 3):
    print(caesar("DWWDFN DW GDZQ", -k))
# CVVCEM CV FCYP
# BUUBDL BU EBXO
# ATTACK AT DAWN
```

The first two results are nonsense. The third is English, so the key was 3, and Eve now reads every note written with it. In the code, `ord` turns a letter into its number in the computer, where A is 65, and `chr` turns it back.

Trying every key is called a **brute-force attack**. No cipher can prevent it. A cipher can only have so many keys that trying them all would take too long. With 25 keys, it takes a minute.

### Does it help to add a multiplication?

In [Dividing on a clock](#inverses) we encrypted by multiplying. We can do both: multiply by $a$, then add $b$. The number $a$ must be coprime to 26, or decryption is impossible. That leaves 12 choices for $a$ and 26 for $b$, so $12\cdot26=312$ keys. That is better than 25, and still nothing for a computer. We need vastly more keys. The next lesson gets them in one step.

:::check
A note was encrypted with shift 19. Bob wants to decrypt it by shifting *forward* again. By how many places?
Both shifts together must make one full turn of 26.
$26-19=7$.
7

:::exercise
Alice wants more security, so she encrypts twice: first with shift 5, then with shift 9. How much harder is this for Eve?
Follow one letter, for example A, through both steps.
It is not harder at all. A moves to F and then to O, which is a single shift by $5+9=14$. Eve finds it in the same 25 attempts. Doing a weak thing twice is not automatically stronger.

## Substitution and letter frequencies | frequency | Thay thế và tần suất chữ cái | Established

The Caesar cipher failed because it has too few keys. So let us have more. We do not have to shift the alphabet. We can shuffle it completely: A becomes Q, B becomes E, C becomes X, in any order we like. Alice and Bob each keep a copy of the shuffled alphabet, and that is their key.

### An enormous number of keys

How many shuffled alphabets are there? A can become any of 26 letters. B can become any of the 25 that are left, C any of 24, and so on. Together:

$$\begin{gathered}26\cdot25\cdot24\cdots2\cdot1\\=403291461126605635584000000\end{gathered}$$

This is about $2^{88}$, which means 2 multiplied by itself 88 times. A computer that tried a billion keys each second would need more than ten billion years. Eve cannot use brute force.

And yet people were breaking this cipher more than a thousand years ago, with a pencil.

### What the cipher forgets to hide

Look at an ordinary English page and count the letters. E is by far the most common, about 12.7% of all letters. T follows with about 9.1%. Z is below 0.1%.

Now encrypt the page. If E becomes K, then *every* E becomes K. So K now makes up about 12.7% of the page. The letters have new names, but the counts are the same. Eve counts, finds that K is the most common, and guesses that K means E.

```lab
frequency
```

The bars show how often each letter appears in the ciphertext. The orange bar is the tallest. This lab uses a simple shift, so guessing one letter is enough. Move the slider for the secret shift: the whole picture slides sideways, but its shape never changes. Eve recognises the shape.

For a fully shuffled alphabet, she needs a few more steps:

1. Guess E and T from the tallest bars.
2. Look for a common three-letter word of the form T?E. It is probably THE, which gives H.
3. A one-letter word is almost always A or I.
4. Fill in what you know and guess the gaps, as in a crossword.

A few hundred letters are usually enough. The scholar al-Kindi described this method in Baghdad in the 9th century.

```python
from collections import Counter

text = "WKLV LV D VKRUW PHVVDJH WKDW KLGHV YHUB OLWWOH"
print(Counter(text.replace(" ", "")).most_common(3))  # [('W', 6), ('V', 6), ('H', 5)]
```

This text is so short that E, hidden as H, comes only third. Counting gives good guesses, and they become reliable with more text.

### The lesson for every later cipher

Eve never searched through the keys. She walked around them, using a **pattern** that survived encryption. So a huge number of keys is necessary, but it is not enough. The ciphertext must also show no trace of the patterns in the message.

In 1949 Claude Shannon named two properties that a good cipher needs. **Confusion** means that the link between key and ciphertext is too tangled to follow. **Diffusion** means that each letter of the message influences many places in the ciphertext, so that counting becomes useless. Our shuffled alphabet has no diffusion at all: one letter in, one letter out. When we reach [AES](#aes), the cipher in your phone, you will see both properties built in deliberately.

:::check
About how many times do you expect the letter E in 1,000 letters of English?
Use the percentage above.
12.7% of 1,000 is 127.
127

:::exercise
To defeat counting, Alice invents 13 different signs for E, 9 for T, and only one for Z, and picks among them at random. Now all signs are about equally common. Is Eve helpless?
The single counts are flat. Is there anything else in a text that repeats?
Her job is harder, but not hopeless. Neighbours still show patterns. For example, the sign for Q is followed only by the few signs for U. With a long text, pairs and repeated words give the cipher away.

## The Vigenère cipher | vigenere | Mật mã Vigenère | Established

Counting letters works because E always turns into the same letter. So the obvious repair is to make E turn into *different* letters at different places. That is the idea of the Vigenère cipher. It was called "the unbreakable cipher" for about three centuries.

### Several shifts in turn

Choose a keyword, say LEMON. Each of its letters stands for a shift: L is letter number 11, so shift by 11; E is 4, M is 12, O is 14, N is 13. Shift the first letter of the message by 11, the second by 4, the third by 12, and so on. When the keyword is used up, start again.

| Message | A | T | T | A | C | K | A | T |
|---|---|---|---|---|---|---|---|---|
| Keyword | L | E | M | O | N | L | E | M |
| Ciphertext | L | X | F | O | P | V | E | F |

Look at the three letters T. They became X, F and F again. The letters A became L, O and E. Counting single letters no longer shows E or T.

If $m$ is the length of the keyword, this is the formula. The index $i\bmod m$ means "start again when the keyword is used up".

$$c_i=x_i+k_{i\bmod m}\bmod 26$$

```lab
vigenere
```

Change the keyword to A. Nothing is encrypted, because A stands for shift 0. Change it to a single letter such as D, and you have the Caesar cipher again. A longer keyword gives more different shifts.

### The crack: the keyword repeats

The weakness is in the words "start again". Here is a message in which THE occurs three times, encrypted with KEY:

```python
def encrypt(text, key):
    return "".join(chr((ord(c) + ord(key[i % len(key)]) - 130) % 26 + 65)
                   for i, c in enumerate(text))

c = encrypt("THECATANDTHEDOGANDTHEBIRD", "KEY")
print(c)  # DLCMERKRBDLCNSEKRBDLCLMPN
print([i for i in range(len(c)) if c.startswith("DLC", i)])  # [0, 9, 18]
```

`DLC` appears three times, at places 0, 9 and 18. Each time, THE happened to meet the keyword at the same position, so it was encrypted in the same way. Eve now reasons like this:

1. **Find the keyword's length.** The repeats are 9 and 18 places apart. The keyword must fit a whole number of times into both distances. So its length divides $\gcd(9,18)=9$, and it is 3 or 9. This is [Euclid's algorithm](#euclid) at work.
2. **Sort the letters into piles.** If the length is 3, then letters 1, 4, 7, 10 and so on were all shifted by the *same* amount. So were letters 2, 5, 8, and letters 3, 6, 9.
3. **Break each pile separately.** Each pile is just a Caesar cipher, and [counting letters](#frequency) solves it.

Friedrich Kasiski published this method in 1863, and the unbreakable cipher was finished.

### What would repair it?

The trouble comes from the repetition. A longer keyword repeats less often. So take it to the extreme: a key as long as the whole message, which never repeats. The last lesson of this stage follows that thought and reaches a cipher that really cannot be broken.

:::check
Eve finds the same group of letters again after 24, 36 and 60 places. What is the longest keyword that explains all three distances?
The length must divide all three numbers.
$\gcd(24,36,60)=12$.
12

:::exercise
Eve tricks Alice into encrypting the message AAAAAAAA with her secret keyword LEMON. What does Eve see?
A is letter number 0. What does adding 0 do?
She sees LEMONLEM, which is the keyword itself. When an attacker can choose what gets encrypted, this is called a chosen-plaintext attack. It is realistic: on the web, attackers often influence part of what a browser sends. Modern ciphers must survive it.

## Transposition | transposition | Mật mã hoán vị | Established

All ciphers so far *replaced* letters. There is a second idea: keep every letter, but move it to another place. The Greeks are said to have done this by winding a strip of leather around a stick and writing along the stick. Unwound, the strip showed the letters in a strange order. Only someone with a stick of the same thickness could read it.

### On paper

You do not need a stick. Write the message in rows of a fixed length and then read it column by column. Take WE ARE DISCOVERED with 5 letters in a row:

| 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| W | E | A | R | E |
| D | I | S | C | O |
| V | E | R | E | D |

Reading down gives WDV EIE ASR RCE EOD. The key is the row length, 5. Bob knows it, so he writes the ciphertext back into columns and reads along the rows.

```lab
columns
```

Change the number of letters per turn and watch the result change, while the letters themselves stay the same. The lab fills the last row with X if necessary.

In Python, `text[j::n]` means "start at letter j and take every n-th letter", which is exactly one column.

```python
def scramble(text, n):
    return "".join(text[j::n] for j in range(n))

message = "WEAREDISCOVERED"
c = scramble(message, 5)
print(c)  # WDVEIEASRRCEEOD
print(scramble(c, 3) == message)  # True
```

The last line decrypts. The table had $15/5=3$ rows, so writing the ciphertext in rows of 3 and reading down puts every letter back.

### How Eve recognises it

She counts letters, as always. This time E is really the most common letter and T the second, just as in normal English. Nothing was replaced, so the letters must have been moved. Then she tries row lengths, 2, 3, 4 and so on, until words appear. There are only a few to try.

### Two weak ideas make a strong one

Replacing letters hides *which* letter it is, but leaves patterns in place. Moving letters breaks up the patterns, but leaves the letters visible. Each one covers the other's weakness. What if you do both, and then both again, and again?

This is precisely how modern encryption works. [AES](#aes), the cipher used by nearly every website, replaces bytes and then moves and mixes them, ten times in a row. After ten rounds nobody can find a trace of the original. You now know its two ingredients.

:::check
A message of 30 letters is written in rows of 6. How many rows are there?
Divide.
$30/6=5$. Bob decrypts by writing the ciphertext in rows of 5 and reading down the columns.
5

:::exercise
Eve intercepts a long unreadable English text. She counts 13% E and 9% T. Which kind of cipher was used, and how does she know?
Compare these counts with ordinary English.
The counts are exactly those of ordinary English, so no letter was replaced. The letters were moved, which means a transposition. After a substitution, the 13% would belong to some other letter.

## Enigma and machine ciphers | enigma | Enigma và máy mã hóa | Established

The Vigenère cipher failed because its keyword repeats after a few letters. A person cannot handle a keyword with thousands of letters by hand. A machine can. In the 1920s, German engineers built one that changed the whole alphabet after every key press. They called it Enigma, and breaking it changed the course of the Second World War.

### A new alphabet for every letter

Enigma looks like a typewriter with lamps. You press A and a lamp lights up, say B. You press A again, and now D lights up.

Inside, electricity passes through three wheels called **rotors**. Each rotor has 26 contacts on both sides, connected by crossed wires, so it acts as one shuffled alphabet. A **reflector** at the end sends the current back through the rotors on a different path to the lamps.

```mermaid
flowchart TD
  K["You press A"] --> R3["Right rotor"] --> R2["Middle rotor"] --> R1["Left rotor"] --> U["Reflector"]
  U --> Q["Back through the three rotors"] --> L["Lamp B lights up"]
```

The important part is the movement. Before each letter, the right rotor turns by one step. From time to time it also moves its neighbour, like the wheels of a mileage counter. So every letter goes through a different shuffled alphabet, and the sequence only repeats after $26\cdot25\cdot26=16900$ letters. No message was that long.

```lab
enigma
```

The first line shows what you type, the second which lamps light up. All those A's become different letters. The third line types the result into a machine with the *same* starting position, and the message comes back. The key is the starting position of the rotors, together with some other settings.

Real machines also had a plugboard, a panel of cables that swapped pairs of letters. The lab leaves it out. With it, there were about $1.6\cdot10^{20}$ possible settings, roughly $2^{67}$. Nobody could try them all.

### How it was broken anyway

The codebreakers did what al-Kindi had done. They looked for something that the machine failed to hide.

- **A flaw in the design.** Because of the reflector, a letter can never become itself. Look at the lab: no A ever lights the lamp A. That small fact helps to rule out wrong guesses.
- **Predictable messages.** Weather reports arrived every morning and contained the word WETTER, German for weather. A guessed piece of plaintext is called a **crib**.
- **Lazy operators.** Some chose starting positions such as AAA.
- **Mathematics and machines.** Marian Rejewski and his colleagues in Poland worked out the wiring of the rotors in 1932. During the war, Alan Turing and Gordon Welchman designed a machine, the Bombe, that tested settings quickly.

Here is how the first two work together. Eve guesses that WETTER is hidden somewhere in the ciphertext, and slides the word along:

| Ciphertext | Q | W | E | T | Z | R |
|---|---|---|---|---|---|---|
| Guess | W | E | T | T | E | R |

At the fourth place, T would have become T. Enigma cannot do that, so the word is not at this position. She moves on to the next one, without computing anything.

### Why this still matters

Nobody ever tried all $2^{67}$ settings. The machine was beaten through a small design flaw, predictable messages and human habits. Modern systems fail in the same way. The mathematics usually holds, and the attackers come in through a mistake in the software, poor random numbers, or a person.

:::check
How many starting positions do three rotors have, if each can stand on any of 26 letters?
Each rotor can be chosen independently.
$26\cdot26\cdot26=17576$.
17576

:::exercise
Eve places the crib REGEN, German for rain, under the ciphertext part RTAKO. Can this be the right position?
Compare the letters one above the other. What can Enigma never do?
No. The first letter would turn R into R, and a letter never becomes itself. She can rule out this position at once.

## Bits, bytes, hex and Base64 | bits | Bit, byte, hệ 16 và Base64 | Established

The ciphers so far worked on 26 letters. But Alice's order contains digits, spaces and perhaps a Vietnamese address, and a photo has no letters at all. A computer solves this by turning *everything* into numbers first. From now on, our ciphers work on those numbers. This lesson shows what they look like, so that later you can read a key or a certificate without being frightened by it.

### Bits and bytes

A computer is built from switches that are either off or on. We write them as 0 and 1, and each one is a **bit**. Eight bits together are a **byte**.

To read a byte, use the same idea as with ordinary decimal numbers. In 253, the places stand for hundreds, tens and ones. In a byte, the places stand for 128, 64, 32, 16, 8, 4, 2 and 1. Add up the places that hold a 1:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

This is $64+1=65$. The largest byte is eight ones, which adds up to 255. So a byte is simply a number from 0 to 255.

### From letters to numbers

Everyone has agreed on a table that gives each character a number. The table in use today is called **UTF-8**. In it, A is 65, B is 66, and the exclamation mark is 33. Characters outside plain English need more than one byte: é takes two, and many emoji take four.

```lab
bits
```

Type your name, then a letter with an accent, then an emoji. Watch the column with the bytes. A cipher will only ever see that column.

### Writing bytes in a shorter way

Long rows of 0 and 1 are hard to read, so people use two shorter spellings.

**Hexadecimal**, or hex, takes four bits at a time. Four bits can form 16 patterns, so we need 16 digits: 0 to 9, and then a, b, c, d, e, f for the values 10 to 15. Two hex digits make one byte. For example, `41` means $4\cdot16+1=65$, the letter A. And `ff` means $15\cdot16+15=255$.

**Base64** takes six bits at a time, which gives 64 patterns, written with the characters A–Z, a–z, 0–9, + and /. Three bytes are 24 bits and become four characters. If the data does not fill the last group, one or two `=` signs are added. Base64 exists because some systems, such as email, were built to carry only text.

The same four bytes, "Hé!", in both spellings:

| Spelling | Result | Where you will see it |
|---|---|---|
| Hex | `48 c3 a9 21` | Fingerprints and serial numbers |
| Base64 | `SMOpIQ==` | Certificate and key files |

```python
import base64
data = "Hé!".encode("utf-8")
print(data.hex())  # 48c3a921
print(base64.b64encode(data).decode())  # SMOpIQ==
print(int("41", 16), int("ff", 16))  # 65 255
```

:::warning Base64 does not protect anything
It looks like a secret code, but there is no key. Anyone can turn it back. Hex and Base64 are only ways of *writing* data.

### Mixing two bytes: XOR

We need one operation that will appear in nearly every modern cipher. With letters, we encrypted by adding a shift and wrapping around at 26. With bits, we do the same on the smallest possible clock, with only the positions 0 and 1. There $1+1=2$ wraps around to 0.

This addition is called **XOR** and written $\oplus$. The result is 1 when the two bits are different and 0 when they are equal.

| First bit | Second bit | XOR |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

For longer rows, go bit by bit: $1010\oplus0110=1100$. Now do it again with the same second number: $1100\oplus0110=1010$. We are back at the start. **XOR with the same value twice changes nothing.** So if 0110 is the key, the first XOR encrypts and the second decrypts. The next lesson turns this into a cipher.

:::check
Which decimal number is the byte 2f in hex? Remember that f is 15.
The first digit counts sixteens.
$2\cdot16+15=47$.
47

:::exercise
A key has 32 bytes. How many characters does it have when written in hex, and how many in Base64?
Hex needs 2 characters for each byte. Base64 needs 4 characters for each group of 3 bytes, and a group that is not full still takes 4.
Hex takes $2\cdot32=64$ characters. For Base64, 32 bytes make 10 full groups and one group of 2 bytes, so 11 groups and $4\cdot11=44$ characters. The last one is a single `=` sign.

## The one-time pad | onetimepad | Sổ khóa dùng một lần | Proved here

The Vigenère cipher broke because its key repeats. We asked what happens when the key is as long as the message, completely random, and never used again. The answer is remarkable. This cipher cannot be broken, not even by someone with unlimited time and unlimited computers. In this lesson you will see why, and also why hardly anybody uses it.

### How it works

Alice and Bob meet once and each take a copy of the same long list of random bits. This list is the **pad**. Later, Alice encrypts by XOR with the next unused piece of the pad, and Bob does the same to decrypt:

| Step | Bits |
|---|---|
| Message | 1101 |
| Pad | 0110 |
| Ciphertext, message ⊕ pad | 1011 |
| Decrypted, ciphertext ⊕ pad | 1101 |

Then both destroy the piece they used. In symbols, $c=m\oplus k$ and $m=c\oplus k$.

### Why trying every key does not help

Suppose Eve sees the ciphertext of a three-letter answer. She has a computer that can try every possible pad. What does she get?

With one pad, the text decrypts to YES. With another, it becomes NOT. With others, WHY, CAT, or XQZ. *Every* three-letter text appears exactly once, because for every text there is exactly one pad that produces it. All pads are equally likely. So nothing tells her which result is the real one. With the Caesar cipher, only one attempt made sense. Here, all sensible answers show up, and she knows no more than before.

:::definition Perfect secrecy
A cipher has **perfect secrecy** if seeing the ciphertext does not make any message more likely or less likely than it was before.

:::theorem Shannon, 1949
The one-time pad has perfect secrecy.

:::proof
Take any message $m$ and any ciphertext $c$ with $n$ bits. Exactly one pad turns $m$ into $c$, namely $k=m\oplus c$. A random pad has that value with probability $2^{-n}$, meaning one chance in $2^n$. This number is the same for every message $m$. So the ciphertext that Eve sees would have appeared equally often whatever Alice wrote, and it gives no hint about which message it was.

### The price

Shannon also proved that there is no cheaper way: perfect secrecy always needs a key at least as long as the message. To send one gigabyte, Alice must first hand Bob one gigabyte of random bits in secret. But if she can hand him a gigabyte in secret, she could have handed him the message.

Alice has never even met Bob, whose shop she found five minutes ago. So for the café the one-time pad is useless. Most of modern cryptography is the search for something almost as good, with a key of only 16 or 32 bytes.

### What happens if you use it twice

"One-time" is not a suggestion. Suppose Alice is lazy and encrypts two messages with the same pad. Eve computes the XOR of the two ciphertexts. The pad appears twice in that sum, and the same thing twice cancels out:

$$c_1\oplus c_2=(m_1\oplus k)\oplus(m_2\oplus k)=m_1\oplus m_2$$

The key is gone. Eve now has the two messages mixed with each other, and this can be untangled by guessing common words.

```lab
otp
```

Compare the last two rows of the lab. With the same pad, they are equal, so Eve can compute the mix of the messages without knowing the pad. Now choose "a fresh pad": the rows have nothing in common.

In the 1940s, Soviet services reused some of their pads. American codebreakers noticed and managed to read parts of thousands of messages. Today's programs still make the same mistake, under the name "nonce reuse", which you will meet in [Stream ciphers](#streams).

### Perfectly secret, and still not safe

One more surprise. Eve cannot read the message, but suppose she *knows* its layout: the bank's payment orders always say `PAY`, a space, and the amount. She wants to change 100 into 900. The digit 1 is the fifth character. She flips exactly those bits that distinguish `1` from `9` and leaves the rest alone.

```python
key = bytes.fromhex("8f1d3a77c2e94b06d15e")
c = bytes(m ^ k for m, k in zip(b"PAY 100 US", key))
forged = bytearray(c)
forged[4] ^= ord("1") ^ ord("9")  # counting starts at 0, so 4 is the fifth byte
print(bytes(x ^ k for x, k in zip(forged, key)))  # b'PAY 900 US'
```

The bank decrypts and reads 900. Eve never learned the key and never read the message. The cipher did its job perfectly, which was to keep a secret. Noticing changes is a different job, called integrity in the [first lesson of this stage](#start), and it needs a different tool, the [message authentication code](#macs).

### What to remember

- A random key, as long as the message and used once, gives perfect secrecy.
- Delivering such a key is the problem. Reusing it destroys everything.
- Secrecy does not protect against changes.

:::check
The ciphertext is 1011 and the pad is 0110. What is the message?
XOR the two, bit by bit.
$1011\oplus0110=1101$.
1101

:::exercise
A program creates the pad with a formula that starts from a secret number with 32 bits. The pad looks random and is as long as the message. Is this still a one-time pad?
How many different pads can the program produce?
No. There are only $2^{32}$, about four billion, starting numbers, so there are only that many pads. Eve can try all of them, and most give nonsense, so the right one stands out. What we have is a [stream cipher](#streams) with a key that is far too short. A real pad needs true randomness for every bit.
