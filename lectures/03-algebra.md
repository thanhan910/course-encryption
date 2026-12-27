# 3. Algebra for cryptography | Groups and finite fields, the settings for modern ciphers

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
Any value XORed with itself is the same.
Every coefficient is $1+1=0$ or $0+0=0$ modulo 2, so the sum is 0. Each byte is its own negative.
0

:::exercise
Compute $\texttt{80}\cdot\texttt{02}$ in the AES field.
Shift left, then reduce once.
$\texttt{80}$ is $x^7$. Times $x$ gives $x^8$, which is congruent to $x^4+x^3+x+1$. That is $00011011_2=\texttt{1b}$.
