# 3. Đại số cho mật mã học | Nhóm và trường hữu hạn, bối cảnh của các hệ mã hiện đại

## Nhóm | groups | Groups | Established

Diffie–Hellman hoạt động với các số theo modulo một số nguyên tố. Nó cũng hoạt động với các điểm trên một đường cong. Hai thứ trông khác nhau nhưng tuân theo cùng các quy tắc, và **nhóm** là tên gọi của những quy tắc đó. Học một lần, bạn có thể thay bối cảnh này bằng bối cảnh kia.

:::definition Nhóm
**Nhóm** là một tập $G$ với một phép toán $*$ sao cho: kết quả $a*b$ thuộc $G$; $(a*b)*c=a*(b*c)$; có phần tử đơn vị $e$ với $a*e=e*a=a$; và mỗi $a$ có nghịch đảo $a'$ với $a*a'=e$. Nếu ngoài ra $a*b=b*a$, nhóm được gọi là **abel** (giao hoán).

| Nhóm | Phép toán | Phần tử đơn vị | Dùng trong |
|---|---|---|---|
| $\mathbb{Z}/n$ | cộng | 0 | Mật mã Caesar, sổ khóa dùng một lần |
| $(\mathbb{Z}/p)^*$, các thặng dư khác không | nhân | 1 | Diffie–Hellman, DSA |
| $(\mathbb{Z}/pq)^*$, các phần tử khả nghịch | nhân | 1 | RSA |
| Các điểm của một đường cong elliptic | cộng điểm | điểm ở vô cực | X25519, ECDSA |

### Nhóm cyclic

Nếu các tích lặp $g,g^2,g^3,\dots$ đi qua cả nhóm, nhóm đó là **cyclic** với **phần tử sinh** $g$. Số phần tử là **cấp** của nhóm.

:::theorem Lagrange
Trong một nhóm hữu hạn, cấp của mọi phần tử chia hết cấp của nhóm.

Với $(\mathbb{Z}/p)^*$, định lý nói rằng cấp của $a$ chia hết $p-1$, điều mà [định lý Fermat](#fermat) đã cho ta.

### Vì sao cấp nguyên tố quan trọng

Giả sử một nhóm có cấp $2q$ và bạn công bố $h=g^x$. Ai cũng tính được $h^q$. Nó bằng 1 khi $x$ chẵn và khác 1 khi $x$ lẻ. Một bit bí mật của bạn đã lộ. Nói chung, mỗi thừa số nhỏ của cấp nhóm làm lộ $x$ theo modulo thừa số đó. Vì vậy người làm mật mã dùng một nhóm con có cấp **nguyên tố** lớn, nơi không có thừa số nhỏ để khai thác.

```python
p, g = 23, 5  # order 22 = 2 * 11
for x in (6, 15):
    h = pow(g, x, p)
    print(x, "even" if pow(h, 11, p) == 1 else "odd")
# 6 even
# 15 odd
```

:::check
Cấp của 2 trong nhóm nhân modulo 7 là bao nhiêu?
Tính 2, 4, 8.
$2^3=8\equiv1\pmod7$, và cả 2 lẫn 4 đều khác 1, nên cấp là 3. Nó chia hết 6.
3

:::exercise
Tập thặng dư $\{0,1,2,3,4,5\}$ có phải là nhóm với phép nhân modulo 6 không?
Tìm các nghịch đảo.
Không. Số 0 không có nghịch đảo, và 2, 3, 4 cũng vậy vì chúng có ước chung với 6. Các phần tử khả nghịch $\{1,5\}$ tạo thành một nhóm.

## Trường hữu hạn và byte | fields | Finite fields and bytes | Established

**Trường** là một hệ số mà trong đó bạn có thể cộng, trừ, nhân, và chia cho mọi thứ trừ số không. Các phân số tạo thành một trường. Mật mã học cần những trường có hữu hạn phần tử, và một trường trong số đó có đúng 256 phần tử: mỗi byte một phần tử.

### Trường nguyên tố

Với số nguyên tố $p$, các thặng dư modulo $p$ tạo thành trường $\mathbb{F}_p$, vì mọi thặng dư khác không đều có [nghịch đảo](#inverses). Các đường cong elliptic như P-384 dùng một trường $\mathbb{F}_p$ với số nguyên tố 384 bit.

### Sao không dùng byte modulo 256?

Modulo 256, số 2 không có nghịch đảo, nên các thặng dư này không phải là trường. Có một cách nhân byte khác hoạt động được.

### Thử với ba bit trước

Xét dãy [bit](#bits) 101. Các vị trí tương ứng với $x^2,x,1$ nên dãy này biểu diễn $x^2+1$. Tương tự, 011 biểu diễn $x+1$. Tổng là $x^2+x$ vì $1+1=0$. Viết bằng bit ta được 110.

Thử nhân $(x+1)^2=x^2+2x+1=x^2+1$. Nhân tiếp với $x$ thì kết quả $x^3+x$ không còn vừa ba bit nữa. Chọn đa thức bất khả quy $x^3+x+1$ làm môđun. Trừ đi đa thức này một lần, ta được số dư $1$, tức 001. Phép chia đa thức giúp kết quả luôn vừa ba bit. Ví dụ tiếp theo dùng tám vị trí thay cho ba.

:::definition Trường $\mathbb{F}_{2^8}$
Đọc một byte như một đa thức có hệ số 0 và 1. Byte $\texttt{57}_{16}=01010111_2$ là $x^6+x^4+x^2+x+1$. Cộng hệ số theo modulo 2, tức là XOR. Nhân như đa thức rồi lấy phần dư theo modulo $x^8+x^4+x^3+x+1$.

Đa thức modulo không phân tích được thành thừa số, nên nó đóng vai trò của một số nguyên tố. Do đó mọi byte khác không đều có nghịch đảo, theo cùng lập luận Bézout như trước.

```lab
gf
```

Các giá trị ban đầu là ví dụ trong tiêu chuẩn AES: $\texttt{57}\cdot\texttt{83}=\texttt{c1}$.

### Trong mã nguồn

Nhân với $x$ là dịch byte sang trái. Nếu một bit tràn ra ngoài, XOR với `0x11b`. Mọi tích là tổng của các phép dịch như vậy.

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

[AES](#aes) dùng phép nghịch đảo trong trường này cho S-box và phép nhân để trộn các cột. GCM, phương pháp xác thực phổ biến nhất trên web, dùng một trường họ hàng lớn hơn với $2^{128}$ phần tử. Các bộ xử lý hiện đại có một lệnh riêng cho nó.

:::check
Trong $\mathbb{F}_{2^8}$, phép cộng là XOR. $\texttt{57}+\texttt{57}$ là số nào?
So sánh hai bit giống nhau ở từng vị trí.
Mỗi hệ số là $1+1=0$ hoặc $0+0=0$ theo modulo 2, nên tổng bằng 0. Mỗi byte là số đối của chính nó.
0

:::exercise
Tính $\texttt{80}\cdot\texttt{02}$ trong trường AES.
Dịch trái, rồi rút gọn một lần.
$\texttt{80}$ là $x^7$. Nhân với $x$ được $x^8$, đồng dư với $x^4+x^3+x+1$. Đó là $00011011_2=\texttt{1b}$.
