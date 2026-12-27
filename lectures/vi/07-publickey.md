# 7. Mật mã khóa công khai | Thỏa thuận bí mật ở nơi công khai, RSA, chữ ký và đường cong elliptic

## Trao đổi khóa Diffie–Hellman | keyexchange | Diffie–Hellman key exchange | Established

Hai người chưa từng gặp nhau có thể thống nhất một bí mật trong khi mọi người đều nghe. Trước năm 1976, hầu như ai cũng nghĩ điều này là không thể.

### Giao thức

Mọi người đều biết một số nguyên tố $p$ và một [phần tử sinh](#fermat) $g$.

```mermaid
sequenceDiagram
  participant A as Alice
  participant B as Bob
  Note over A: chọn bí mật a
  Note over B: chọn bí mật b
  A->>B: A = g^a mod p
  B->>A: B = g^b mod p
  Note over A: tính B^a
  Note over B: tính A^b
```

Cả hai nhận cùng một giá trị, vì lũy thừa lấy theo thứ tự nào cũng được:

$$B^a=(g^b)^a=g^{ab}=(g^a)^b=A^b\pmod p.$$

```lab
dh
```

### Người nghe lén thấy gì

Kẻ nghe lén biết $g$, $p$, $g^a$ và $g^b$ và muốn có $g^{ab}$. Cách duy nhất đã biết là tìm $a$ hoặc $b$, tức [bài toán logarit rời rạc](#dlog).

### Điều nó không đem lại

:::warning Kẻ đứng giữa
Diffie–Hellman không nói gì về việc bạn đã thỏa thuận khóa **với ai**. Một kẻ tấn công chủ động, Mallory, có thể trả lời Alice thay cho Bob và trả lời Bob thay cho Alice. Mỗi người có chung một khóa với Mallory, kẻ giải mã, đọc rồi mã hóa lại mọi thứ.

Cách khắc phục là ký các giá trị trao đổi. Khi đó người nhận cần biết khóa công khai nào là của ai, và đó chính là câu hỏi mà [chứng chỉ](#certificate) trả lời.

### Bí mật chuyển tiếp

Nếu hai bên chọn bí mật **mới** cho mỗi phiên và xóa chúng sau đó, việc trao đổi gọi là **tạm thời** (ephemeral). Người đã ghi lại lưu lượng rồi năm sau đánh cắp khóa dài hạn của máy chủ vẫn không đọc được. Đó là **bí mật chuyển tiếp** (forward secrecy), và TLS 1.3 bắt buộc điều này mỗi khi dùng chứng chỉ.

```python
import secrets
p = 2**521 - 1  # prime, fine for a demonstration
g = 3
a, b = secrets.randbelow(p - 2) + 1, secrets.randbelow(p - 2) + 1
print(pow(pow(g, a, p), b, p) == pow(pow(g, b, p), a, p))  # True
```

:::check
Với $p=23$, $g=5$, Alice chọn $a=4$ và Bob chọn $b=3$. Bí mật chung là gì?
Tính $5^{12}\bmod23$.
$5^4\equiv4$ và $4^3=64\equiv18\pmod{23}$.
18

:::exercise
Ba người muốn có một bí mật chung. Có mở rộng được ý tưởng này không?
Nhắm đến $g^{abc}$.
Được. Họ chuyền các giá trị theo vòng tròn. Ở vòng một, mỗi người gửi $g$ lũy thừa bí mật của mình; ở vòng hai, mỗi người lũy thừa giá trị nhận được với bí mật của mình rồi chuyền tiếp; sau đó mỗi người lũy thừa thêm một lần nữa. Tất cả đều có $g^{abc}$, còn người nghe lén chỉ thấy các lũy thừa với một hoặc hai bí mật.

## Lôgarit rời rạc | dlog | The discrete logarithm | Established

Cho $g$ và $g^x$, hãy tìm $x$. Độ an toàn của Diffie–Hellman, DSA và đường cong elliptic phụ thuộc vào việc này khó đến đâu, và câu trả lời phụ thuộc vào nhóm.

```lab
dlog
```

Với số thực, $2^x$ là một đường cong trơn và bạn có thể tiến dần đến $x$. Theo modulo một số nguyên tố thì không có khái niệm “gần hơn”.

### Một phương pháp cho mọi nhóm

:::theorem Bước nhỏ, bước lớn
Trong một nhóm cấp $n$, có thể tìm logarit rời rạc bằng khoảng $2\sqrt n$ phép toán và một bảng $\sqrt n$ mục.

:::proof
Đặt $m=\lceil\sqrt n\rceil$ và viết $x=im+j$ với $0\le i,j<m$. Khi đó $g^j=h\,(g^{-m})^i$. Lưu mọi $g^j$ trong một bảng. Sau đó tính $h,\,hg^{-m},\,hg^{-2m},\dots$ cho đến khi một giá trị xuất hiện trong bảng. Hai chỉ số cho ra $x$.

```python
from math import isqrt

def dlog(g, h, p):
    m = isqrt(p) + 1
    table = {pow(g, j, p): j for j in range(m)}
    step = pow(g, -m, p)
    for i in range(m):
        if h in table:
            return i * m + table[h]
        h = h * step % p

print(dlog(5, pow(5, 123456, 1000003), 1000003) % 1000002)  # 123456
```

Vậy một nhóm cấp $2^{256}$ cho tối đa 128 bit an toàn. Phương pháp Pollard rho cần cùng thời gian và gần như không cần bộ nhớ.

### Phương pháp tốt hơn cho các nhóm đặc biệt

| Nhóm | Tấn công cổ điển tốt nhất đã công bố | Kích thước cho khoảng 128 bit |
|---|---|---|
| Thặng dư khác không modulo $p$ | Sàng trường số, như với [phân tích thừa số](#factoring) | $p$ có 3072 bit |
| Đường cong elliptic được chọn tốt | Tổng quát, khoảng $\sqrt n$ | Đường cong 256 bit |

Bảng này là lý do đường cong elliptic chiếm ưu thế: chưa biết lối tắt nào cho chúng, nên khóa có thể ngắn hơn mười hai lần.

:::claim Đang được xem xét
Ngày 2 tháng 12 năm 2026, NSA thúc giục chuyển đổi nhanh hơn khỏi các hệ khóa công khai hiện nay, và ngày 5 tháng 12, Anthropic và OpenAI cho biết các nhà nghiên cứu của họ đã độc lập tìm ra điểm yếu trong một số mật mã đang được triển khai. Họ không nêu tên. Một số bài báo cho rằng đó là đường cong elliptic 256 bit, và chưa nguồn chính thức nào xác nhận điều đó. Các trình duyệt sẽ ngừng chấp nhận khóa P-256 ở nhà cung cấp chứng chỉ vào tháng 3 năm 2027. Bài [Tháng 12/2026](#december) tổng hợp những gì đã biết.

:::check
Một nhóm có khoảng $10^{12}$ phần tử. Phương pháp bước nhỏ, bước lớn cần khoảng bao nhiêu mục trong bảng?
Lấy căn bậc hai.
$\sqrt{10^{12}}=10^6$.
1000000|10^6|1.000.000

:::exercise
Cấp của nhóm là $2\cdot3\cdot5\cdot7\cdot11\cdot13=30030$. Vì sao logarit rời rạc ở đây dễ hơn nhiều so với con số $\sqrt{30030}\approx173$ bước?
Nghĩ đến [định lý thặng dư Trung Hoa](#crt).
Lũy thừa với $30030/q$ đưa bài toán vào một nhóm con cấp $q$, cho biết $x$ modulo $q$ sau tối đa $q$ bước. Sáu đáp án nhỏ ghép lại thành $x$. Đó là phương pháp Pohlig–Hellman, và vì thế các nhóm dùng thật có cấp là số nguyên tố lớn.

## RSA | rsa | RSA | Proved here

Năm 1977, Ron Rivest, Adi Shamir và Leonard Adleman tìm ra cách công bố khóa mã hóa mà không công bố khóa giải mã. Toàn bộ toán học cần thiết đã có ở chặng 2.

### Tạo khóa

1. Chọn hai [số nguyên tố](#primality) lớn ngẫu nhiên $p$ và $q$ và đặt $n=pq$.
2. Tính $\varphi(n)=(p-1)(q-1)$.
3. Chọn $e$ nguyên tố cùng nhau với $\varphi(n)$, thường là 65537.
4. Tính $d=e^{-1}\bmod\varphi(n)$ bằng [Euclid](#inverses).

**Khóa công khai** là $(n,e)$. **Khóa riêng** là $d$, cùng với $p$ và $q$. Khi đó

$$c=m^e\bmod n,\qquad m=c^d\bmod n.$$

```lab
rsa
```

### Vì sao giải mã được

:::theorem
$(m^e)^d\equiv m\pmod n$ với mọi $m$.

:::proof
Vì $ed\equiv1\pmod{\varphi(n)}$, ta viết được $ed=1+k(p-1)(q-1)$. Xét modulo $p$. Nếu $p\nmid m$, [Fermat](#fermat) cho $m^{ed}=m\cdot(m^{p-1})^{k(q-1)}\equiv m$. Nếu $p\mid m$, cả hai vế đều bằng 0. Điều tương tự đúng modulo $q$. Theo [định lý thặng dư Trung Hoa](#crt), hai vế bằng nhau modulo $pq$.

### Ví dụ trong sách giáo khoa

```python
p, q, e = 61, 53, 17
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
c = pow(65, e, n)
print(n, phi, d, c, pow(c, d, n))  # 3233 3120 2753 2790 65
```

### Độ an toàn đến từ đâu

Ai phân tích được $n$ thì tính được $\varphi(n)$ và $d$. Ngược lại, biết $d$ thì phân tích được $n$. Chưa rõ liệu có thể lấy căn bậc $e$ modulo $n$ mà không phân tích thừa số hay không. Chưa ai biết cách nào tốt hơn.

| Kích thước khóa | Độ mạnh ước tính | Sử dụng |
|---|---|---|
| 1024 | 80 bit | Không dùng |
| 2048 | 112 bit | Mức tối thiểu hiện nay |
| 3072 | 128 bit | Khuyên dùng cho khóa mới |
| 4096 | khoảng 150 bit | Chứng chỉ gốc sống lâu |

Tất cả đều sụp đổ trước một [máy tính lượng tử](#shor) lớn.

:::check
Cho $p=5$, $q=11$ và $e=3$. $d$ bằng bao nhiêu?
$\varphi=40$. Tìm $d$ với $3d\equiv1\pmod{40}$.
$3\cdot27=81=2\cdot40+1$, nên $d=27$.
27

:::exercise
Hai nhân viên nhận khóa có cùng $n$ nhưng khác $e$. Vì sao đó là thảm họa?
Người biết một cặp $(e,d)$ làm được gì?
Ai biết một cặp $e$ và $d$ khớp nhau đều phân tích được $n$. Vậy mỗi nhân viên tính được khóa riêng của người kia. Mỗi khóa cần có các số nguyên tố riêng.

## RSA trong thực tế | rsa-practice | RSA in practice | Standard

Công thức $m^e\bmod n$ gọi là **RSA sách giáo khoa**, và không ai nên dùng nó nguyên như vậy. Bài này cho thấy nó hỏng ra sao và người ta làm gì để thay thế.

### Bốn cách phá RSA sách giáo khoa

- **Đoán rồi so.** Nó là [tất định](#models). Hãy tự mã hóa “CÓ” và “KHÔNG” rồi so sánh.
- **Thông điệp nhỏ.** Với $e=3$ và $m^3<n$ không có phép rút gọn nào xảy ra, và căn bậc ba thông thường của $c$ chính là $m$.
- **Phép nhân.** $E(m_1)E(m_2)=E(m_1m_2)$. Kẻ tấn công có thể biến một bản mã thành một bản mã có liên quan.
- **Phát cho nhiều người.** Cùng một $m$ gửi cho ba người với $e=3$ cho $m^3$ theo ba modulo. [Định lý thặng dư Trung Hoa](#crt) ghép chúng thành chính $m^3$.

```python
def cube_root(n):
    lo, hi = 0, 1 << (n.bit_length() // 3 + 2)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid ** 3 <= n else (lo, mid - 1)
    return lo

n = (2**521 - 1) * (2**607 - 1)
m = int.from_bytes(b"PIN 4719", "big")
c = pow(m, 3, n)
print(cube_root(c).to_bytes(8, "big"))  # b'PIN 4719'
```

### Phần đệm

Phần đệm trộn vào sự ngẫu nhiên và một cấu trúc cố định, để mọi bản mã đều khác nhau và bản mã bị sửa sẽ bị phát hiện.

| Mục đích | Nên dùng | Nên tránh |
|---|---|---|
| Mã hóa | OAEP | PKCS#1 v1.5 |
| Chữ ký | PSS | PKCS#1 v1.5 vẫn phổ biến trong chứng chỉ và ở đó thì chấp nhận được |

Mã hóa PKCS#1 v1.5 bắt đầu bằng các byte `00 02`. Năm 1998, Daniel Bleichenbacher chỉ ra rằng một máy chủ báo cho biết thông điệp giải mã có bắt đầu như vậy hay không chính là đang trả lời các câu hỏi về bản rõ. Khoảng một triệu câu hỏi như thế giải mã được một thông điệp đã ghi lại. Các biến thể của cuộc tấn công này tiếp tục xuất hiện hơn hai mươi năm, năm 2017 dưới cái tên ROBOT.

### Giới hạn

RSA-2048 với OAEP và SHA-256 chở được tối đa 190 byte. Nó cũng chậm. Vì vậy RSA chỉ mã hóa một khóa đối xứng, còn [AEAD](#aead) xử lý dữ liệu. TLS 1.3 bỏ hẳn mã hóa RSA, vì nó không có [bí mật chuyển tiếp](#keyexchange). RSA vẫn sống trong chữ ký.

```python
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes

key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
oaep = padding.OAEP(padding.MGF1(hashes.SHA256()), hashes.SHA256(), None)
c1 = key.public_key().encrypt(b"hello", oaep)
c2 = key.public_key().encrypt(b"hello", oaep)
print(c1 == c2, key.decrypt(c1, oaep), len(c1))  # False b'hello' 256
```

:::check
Mỗi bản mã hoặc chữ ký RSA-3072 dài bao nhiêu byte?
Nó là một số modulo $n$.
$3072/8=384$ byte.
384

:::exercise
RSA sách giáo khoa: bạn thấy $c=m^e\bmod n$ và được yêu cầu chủ khóa giải mã bất cứ thứ gì trừ $c$. Làm sao có được $m$?
Dùng phép nhân.
Chọn $r$ và xin giải mã $c\cdot r^e\bmod n$. Câu trả lời là $m\cdot r\bmod n$. Nhân với $r^{-1}$. Đây là tấn công bản mã chọn trước, và OAEP ngăn được nó vì bản mã đã sửa không còn phần đệm hợp lệ.

## Chữ ký số | signatures | Digital signatures | Standard

Chữ ký có mục đích ngược với mã hóa khóa công khai: khóa **riêng** tạo ra nó và **mọi người** đều kiểm tra được. Không có chữ ký thì không có chứng chỉ, không có cập nhật phần mềm an toàn và không có tiền mã hóa.

:::definition Hệ chữ ký
Ba thuật toán: sinh khóa, $\sigma=\mathrm{Sign}_{sk}(m)$ và $\mathrm{Verify}_{pk}(m,\sigma)\in\{\text{có},\text{không}\}$. Hệ là an toàn nếu kẻ tấn công được xem chữ ký trên các thông điệp do mình chọn vẫn không ký được thông điệp mới nào.

### Băm trước, ký sau

Chữ ký làm việc trên các số ngắn, nên người ta ký $H(m)$. Điều này làm cho hàm băm trở thành một phần của độ an toàn: ai tìm được hai tài liệu có cùng giá trị băm thì có hai tài liệu cùng chữ ký. Các vụ [giả mạo bằng MD5](#hashes) hoạt động như vậy.

### Các hệ chính

| Hệ | Dựa trên | Kích thước chữ ký | Nhận xét |
|---|---|---|---|
| RSA-PSS, RSA PKCS#1 v1.5 | Phân tích thừa số | 256 byte với khóa 2048 bit | Kiểm tra nhanh |
| ECDSA | [Đường cong elliptic](#curves) | khoảng 64 đến 96 byte | Mỗi lần cần một số bí mật mới |
| Ed25519 | Đường cong elliptic | 64 byte | Suy số đó ra từ thông điệp |
| ML-DSA | [Lưới](#mldsa) | từ 2.420 byte | Hậu lượng tử |
| SLH-DSA | [Hàm băm](#hashsignatures) | từ 7.856 byte | Hậu lượng tử, thận trọng |

### Nonce không được phép lặp lại

DSA và ECDSA dùng một số ngẫu nhiên bí mật $k$ cho mỗi chữ ký. Với khóa riêng $x$, giá trị băm $z$ của thông điệp và cấp nhóm $n$, chữ ký là $(r,s)$, trong đó $r$ chỉ phụ thuộc vào $k$ và

$$s=k^{-1}(z+rx)\bmod n.$$

:::theorem
Hai chữ ký có cùng $k$ làm lộ khóa riêng.

:::proof
Cả hai có cùng $r$. Trừ $s_1k=z_1+rx$ và $s_2k=z_2+rx$ cho nhau được $k=(z_1-z_2)(s_1-s_2)^{-1}$. Sau đó $x=(s_1k-z_1)r^{-1}$. Tất cả tính theo modulo $n$ và mọi giá trị còn lại đều công khai.

```python
n, x, k, r = 7919, 1234, 555, 42  # toy values, n is prime
z1, z2 = 1000, 2000
s1 = pow(k, -1, n) * (z1 + r * x) % n
s2 = pow(k, -1, n) * (z2 + r * x) % n
k2 = (z1 - z2) * pow(s1 - s2, -1, n) % n
print(k2, (s1 * k2 - z1) * pow(r, -1, n) % n)  # 555 1234
```

Khóa ký của PlayStation 3 đã bị tìm ra như thế. Ngay cả một độ lệch nhỏ của $k$ qua nhiều chữ ký cũng đủ. Ed25519 và ECDSA tất định tránh vấn đề này bằng cách tính $k$ là giá trị băm của khóa và thông điệp.

:::check
Ai kiểm tra được một chữ ký Ed25519: chỉ người ký, chỉ người nhận, hay mọi người?
Việc kiểm tra cần khóa nào?
Mọi người có khóa công khai.
mọi người|moi nguoi|tất cả|ai cũng được|everyone|anyone

:::exercise
Ký có phải là “mã hóa bằng khóa riêng” không?
Thử nói như vậy với Ed25519.
Với RSA sách giáo khoa, các công thức tình cờ trông giống nhau, và cụm từ này ra đời từ đó. Với ECDSA, Ed25519 và ML-DSA thì hoàn toàn không có mã hóa, và ngay cả RSA cũng dùng phần đệm khác nhau cho hai việc. Nên nói rằng chữ ký là bằng chứng cho thấy người ký biết khóa riêng và đã chấp thuận thông điệp này.

## Đường cong elliptic | curves | Elliptic curves | Established

Đường cong elliptic là một tập điểm có thể cộng với nhau. Giống như lũy thừa trong Diffie–Hellman, phép cộng lặp dễ thực hiện và khó đảo ngược.

:::definition Đường cong elliptic
Các nghiệm $(x,y)$ của $y^2=x^3+ax+b$ với $4a^3+27b^2\ne0$, cộng thêm một điểm $O$, gọi là **điểm ở vô cực**.

### Cộng các điểm

Vẽ đường thẳng qua $P$ và $Q$. Nó cắt đường cong tại điểm thứ ba. Lấy đối xứng điểm đó qua trục hoành và gọi là $P+Q$. Nếu $P=Q$, dùng tiếp tuyến.

```lab
curvereal
```

Với hệ số góc $s=\dfrac{y_Q-y_P}{x_Q-x_P}$, hoặc $s=\dfrac{3x_P^2+a}{2y_P}$ khi nhân đôi điểm,

$$x_{P+Q}=s^2-x_P-x_Q,\qquad y_{P+Q}=s(x_P-x_{P+Q})-y_P.$$

:::theorem
Với phép cộng này, các điểm tạo thành một [nhóm](#groups) abel có phần tử đơn vị $O$. Nghịch đảo của $(x,y)$ là $(x,-y)$.

Mọi thứ đều dễ kiểm tra, trừ tính kết hợp. Ta lấy phần đó từ tài liệu.

### Cùng công thức đó theo modulo một số nguyên tố

Máy tính cần các số hữu hạn chính xác, nên ta lấy $x$ và $y$ trong $\mathbb{F}_p$ và hiểu phép chia là nhân với [nghịch đảo](#inverses). Hình vẽ biến thành một đám chấm rải rác, nhưng các công thức vẫn đúng.

```lab
curve
```

Đường cong này là $y^2=x^3+2x+2$ trên $\mathbb{F}_{17}$. Nó có 18 điểm và $O$, tổng cộng 19 phần tử. Đó là số nguyên tố, nên mọi điểm khác $O$ đều là phần tử sinh.

```python
def add(P, Q, a, p):
    if P is None: return Q
    if Q is None: return P
    if P[0] == Q[0] and (P[1] + Q[1]) % p == 0: return None
    if P == Q: s = (3 * P[0] ** 2 + a) * pow(2 * P[1], -1, p)
    else: s = (Q[1] - P[1]) * pow(Q[0] - P[0], -1, p)
    x = (s * s - P[0] - Q[0]) % p
    return x, (s * (P[0] - x) - P[1]) % p

def mul(k, P, a, p):
    R = None
    while k:
        if k & 1: R = add(R, P, a, p)
        P, k = add(P, P, a, p), k >> 1
    return R

print(mul(2, (5, 1), 2, 17), mul(10, (5, 1), 2, 17), mul(19, (5, 1), 2, 17))  # (6, 3) (7, 11) None
```

Ở đây `mul` là [bình phương và nhân](#powers) với phép cộng thay cho phép nhân. Một $k$ 256 bit chỉ cần khoảng 256 phép nhân đôi.

:::check
Trên đường cong ở trên, $18G$ là điểm nào khi $19G=O$? Viết điểm dưới dạng x,y.
$18G=-G$ và $G=(5,1)$.
$-G=(5,-1)=(5,16)$ modulo 17.
5,16|(5,16)|(5, 16)|5, 16

:::exercise
Vì sao định nghĩa loại trừ $4a^3+27b^2=0$?
Xét $y^2=x^3$ tại gốc tọa độ.
Khi đó đường cong có một điểm nhọn hoặc tự cắt. Tại điểm như vậy không có tiếp tuyến, nên phép nhân đôi thất bại. Tệ hơn, các điểm còn lại cư xử như phép cộng hoặc phép nhân thông thường, nơi logarit rời rạc dễ hoặc dễ hơn. Một đường cong như vậy sẽ không an toàn.

## Các đường cong đang dùng | curve-crypto | Curves in use | Current

Thay các lũy thừa $g^a$ bằng các bội $aG$, Diffie–Hellman trở thành **ECDH**: Alice gửi $aG$, Bob gửi $bG$, và cả hai tính $abG$. Chữ ký cũng chuyển sang theo cách đó.

### Những cái tên bạn sẽ gặp

| Đường cong | Kích thước trường | Dùng cho | Ghi chú |
|---|---|---|---|
| P-256 (secp256r1, prime256v1) | 256 | TLS, chứng chỉ, passkey | Một đường cong với ba tên. Đang bị loại khỏi các nhà cung cấp chứng chỉ |
| P-384 (secp384r1) | 384 | Chứng chỉ, hệ thống chính phủ | Có trong danh sách CNSA 1.0 của NSA |
| P-521 | 521 | Hiếm | Đúng là 521, không phải 512 |
| X25519 / Ed25519 | 255 | TLS, SSH, Signal, WireGuard | X để trao đổi khóa, Ed để ký |
| X448 / Ed448 | 448 | Hiếm | Dự phòng lớn hơn |
| secp256k1 | 256 | Bitcoin, Ethereum | Không dùng trong chứng chỉ web |
| brainpoolP256r1 và các đường khác | 256 đến 512 | Giấy tờ tùy thân châu Âu | |

### So sánh các kích thước

$$\text{RSA-3072}\ \approx\ \text{đường cong 256 bit}\ \approx\ \text{AES-128}\qquad\text{(tấn công cổ điển, ước tính trong sách)}$$

### Những cái bẫy

- **Điểm không hợp lệ.** Nếu không kiểm tra điểm nhận được có nằm trên đường cong không, kẻ tấn công có thể gửi một điểm từ đường cong yếu và lấy khóa của bạn từng mảnh một. X25519 được thiết kế để phần lớn lỗi như vậy không gây hại.
- **Bộ sinh bị cài cắm.** Bộ sinh ngẫu nhiên Dual_EC_DRBG dùng hai điểm trên đường cong mà quan hệ giữa chúng là bí mật. Ai biết quan hệ đó đoán được mọi đầu ra. Nó là tiêu chuẩn NIST từ 2006 đến 2014.

:::claim Tình trạng của các đường cong 256 bit
Sách giáo khoa đến năm 2026 xếp đường cong 256 bit ở mức 128 bit an toàn. Tháng 12 năm 2026, Chrome, Edge, Firefox và Apple thông báo rằng từ ngày 15 tháng 3 năm 2027 họ sẽ từ chối các chuỗi chứng chỉ công khai có khóa P-256 ở **nhà cung cấp chứng chỉ**. Khóa máy chủ của bạn vẫn được phép là P-256, nhưng tất cả đều khuyên nên chuyển đi. Với khóa ký mới dùng lâu dài, hãy chọn P-384 hoặc RSA-3072, và ưu tiên [các hệ hậu lượng tử](#choose) ở nơi phần mềm của bạn hỗ trợ. Để trao đổi khóa, dùng hệ lai X25519MLKEM768. Chi tiết và nguồn nằm trong bài [Tháng 12/2026](#december).

```bash
openssl ecparam -name secp384r1 -genkey -noout -out key.pem
openssl pkey -in key.pem -noout -text | head -1
```

:::check
Kích thước trường của đường cong secp384r1 là bao nhiêu bit?
Tên của nó đã nói rõ.
384 bit. Nó chính là đường cong P-384.
384

:::exercise
Một đồng nghiệp nói P-521 là lỗi gõ nhầm của P-512. Bạn trả lời thế nào?
Nhìn vào số nguyên tố.
Số nguyên tố là $2^{521}-1$, một số nguyên tố Mersenne, giúp rút gọn nhanh. Không có số nguyên tố nào tiện lợi như vậy ở đúng 512 bit.

## Mã hóa lai | hybrid | Hybrid encryption | Established

Các phương pháp khóa công khai chậm và chỉ nhận đầu vào nhỏ. Các phương pháp đối xứng thì nhanh nhưng cần khóa chung. Hệ thống thực tế dùng loại thứ nhất để chuyển khóa cho loại thứ hai.

:::definition KEM và DEM
Một **cơ chế đóng gói khóa** (KEM) có phép $\mathrm{Encaps}(pk)\to(c,K)$ tạo ra một khóa ngẫu nhiên $K$ và bản mã $c$ của nó, và phép $\mathrm{Decaps}(sk,c)\to K$. Sau đó khóa $K$ mã hóa dữ liệu bằng một [AEAD](#aead), gọi là **cơ chế đóng gói dữ liệu**.

```mermaid
flowchart LR
  PK["Khóa công khai của người nhận"] --> E["Đóng gói"]
  E --> C1["Khóa đã đóng gói"]
  E --> K["Khóa đối xứng mới"]
  K --> D["Mã hóa AEAD"]
  M["Tệp lớn"] --> D --> C2["Tệp đã mã hóa"]
  C1 --> S["Gửi cả hai"]
  C2 --> S
```

### Một KEM từ Diffie–Hellman

Khóa công khai của người nhận là $B=bG$. Người gửi chọn một $r$ mới, gửi $rG$ và suy ra $K$ từ $rB$. Người nhận tính $b(rG)$, chính là cùng một điểm. Đây là cốt lõi của ECIES và HPKE. [ML-KEM](#mlkem) có cùng giao diện nhưng bên trong là lưới.

```python
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

def derive(shared, info):
    return HKDF(hashes.SHA256(), 32, None, info).derive(shared)

bob = X25519PrivateKey.generate()
eph = X25519PrivateKey.generate()  # new for every message
info = eph.public_key().public_bytes_raw() + bob.public_key().public_bytes_raw()
box = ChaCha20Poly1305(derive(eph.exchange(bob.public_key()), info)).encrypt(bytes(12), b"big file", None)
print(ChaCha20Poly1305(derive(bob.exchange(eph.public_key()), info)).decrypt(bytes(12), box, None))  # b'big file'
```

Nonce cố định chỉ chấp nhận được ở đây vì mỗi thông điệp có khóa riêng.

### Hai nghĩa của từ “lai”

Từ này còn dùng cho việc ghép một phép trao đổi khóa cổ điển với một phép hậu lượng tử, như X25519 với ML-KEM. Ở đó mục đích không phải là tốc độ. Phiên vẫn an toàn chừng nào **một trong hai** hệ còn đứng vững. Cả hai nghĩa có thể cùng áp dụng cho một kết nối.

### Bạn gặp nó ở đâu

Email mã hóa (S/MIME và OpenPGP), bản sao lưu mã hóa, dịch vụ khóa đám mây (“mã hóa phong bì”) và TLS đều theo khuôn mẫu này.

:::check
Bạn mã hóa một tệp 4 GB cho 3 người nhận. Bạn mã hóa 4 GB đó bao nhiêu lần?
Mỗi người nhận chỉ cần khóa của tệp.
Một lần. Khóa của tệp được đóng gói ba lần.
1|một|một lần|once

:::exercise
Mã hóa phong bì trong dịch vụ đám mây có lợi gì khi phải thay khóa chủ?
Khóa chủ đã mã hóa cái gì?
Chỉ các khóa dữ liệu nhỏ. Bạn mã hóa lại chúng bằng khóa chủ mới và giữ nguyên hàng terabyte dữ liệu. Bản thân các khóa dữ liệu không đổi, nên nếu một khóa trong số đó đã lộ thì vẫn phải mã hóa lại dữ liệu.
