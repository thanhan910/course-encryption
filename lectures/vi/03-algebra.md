# 3. Lũy thừa, nhóm và trường | Từ phép nhân lặp đến số học trên byte

## Lũy thừa nhanh | powers | Fast powers | Established

RSA và Diffie–Hellman đều tính $b^e\bmod m$ với số mũ có hàng trăm chữ số. Nhân với $b$ hết lần này đến lần khác sẽ lâu hơn tuổi của vũ trụ. Phép bình phương làm cho việc này nhanh.

### Bình phương và nhân

Viết số mũ ở hệ nhị phân. Vì $13=8+4+1$, ta có $b^{13}=b^8\cdot b^4\cdot b$. Mỗi số trong $b^2,b^4,b^8$ là bình phương của số đứng trước. Rút gọn theo modulo $m$ sau mỗi bước để các số luôn nhỏ.

```lab
powmod
```

Số mũ có $k$ bit cần $k-1$ phép bình phương và tối đa $k-1$ phép nhân nữa. Với số mũ 2048 bit, đó là tối đa khoảng 4100 phép nhân thay vì $2^{2048}$.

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

### Con đường một chiều

Tính $y=g^x\bmod p$ thì nhanh. Đi ngược từ $y$ về $x$ là **bài toán logarit rời rạc**, và chưa có phương pháp cổ điển nhanh nào cho các số nguyên tố lớn được chọn tốt. Bài [logarit rời rạc](#dlog) xét các cách tấn công tốt nhất.

### Rò rỉ trong vòng lặp

Vòng lặp chỉ nhân khi bit hiện tại của số mũ là 1. Nếu số mũ là khóa riêng, thời gian hoặc điện năng tiêu thụ của mỗi vòng sẽ lộ các bit của khóa. Đây không phải lý thuyết suông: những cuộc tấn công như vậy đã đọc được khóa từ thẻ thông minh. Các thư viện thực tế làm cùng một lượng công việc cho mọi bit. Xem [kênh kề](#sidechannels).

:::check
$2^{10}\bmod 1000$ bằng bao nhiêu?
$2^{10}=1024$.
$1024\bmod1000=24$.
24

:::exercise
Số mũ công khai của RSA thường là 65537. Vì sao giá trị này tiện lợi?
Viết nó ở hệ nhị phân.
$65537=2^{16}+1$ là số nguyên tố và chỉ có hai bit 1. Lũy thừa với nó cần 16 phép bình phương và một phép nhân, nên mã hóa và kiểm tra chữ ký rất nhanh. Vì là số nguyên tố, nó có nhiều khả năng nguyên tố cùng nhau với $\varphi(n)$.

## Định lý Fermat, Euler và cấp | fermat | Fermat, Euler and orders | Proved here

Lấy các lũy thừa của một số trên mặt đồng hồ, sớm muộn chúng cũng lặp lại. Độ dài của chu kỳ là con số quan trọng nhất trong mật mã khóa công khai: RSA hoạt động nhờ nó, và thuật toán lượng tử của Shor phá RSA bằng cách tìm ra nó.

:::theorem Định lý nhỏ Fermat
Nếu $p$ là số nguyên tố và $p\nmid a$, thì $a^{p-1}\equiv1\pmod p$.

:::proof
Nhân mọi thặng dư trong $1,2,\dots,p-1$ với $a$. Không có hai kết quả nào trùng nhau, vì $ax\equiv ay$ cho $x\equiv y$ sau khi nhân với $a^{-1}$. Không kết quả nào bằng 0. Vậy các tích chính là những thặng dư đó theo thứ tự khác, và $a^{p-1}(1\cdot2\cdots(p-1))\equiv1\cdot2\cdots(p-1)\pmod p$. Giản ước thừa số khả nghịch $1\cdot2\cdots(p-1)$.

:::theorem Định lý Euler
Nếu $\gcd(a,n)=1$, thì $a^{\varphi(n)}\equiv1\pmod n$.

Chứng minh tương tự, chỉ dùng $\varphi(n)$ phần tử khả nghịch. Một hệ quả hữu ích: số mũ có thể rút gọn theo modulo $\varphi(n)$. Nếu $e\equiv f\pmod{\varphi(n)}$, thì $a^e\equiv a^f\pmod n$ với mọi phần tử khả nghịch $a$.

### Cấp và phần tử sinh

:::definition Cấp
**Cấp** của phần tử khả nghịch $a$ modulo $n$ là số $r\ge1$ nhỏ nhất thỏa mãn $a^r\equiv1\pmod n$. Nếu cấp theo modulo số nguyên tố $p$ bằng $p-1$, thì $a$ là một **phần tử sinh**: các lũy thừa của nó đi qua mọi thặng dư khác không.

```lab
cycle
```

Hãy thử vài giá trị $g$ với cùng một số nguyên tố. Cấp luôn chia hết $p-1$. Giả sử $a^m\equiv1$ và viết $m=qr+s$ với $0\le s<r$. Khi đó $a^s\equiv1$, và vì $r$ là nhỏ nhất nên $s=0$. Vậy $r\mid m$, và nói riêng $r\mid p-1$.

```python
def order(a, n):
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

print([order(g, 13) for g in range(1, 13)])  # [1, 12, 3, 6, 4, 12, 12, 4, 3, 6, 12, 2]
print(pow(2, 100, 101))  # 1
```

Tìm cấp theo cách này mất tới $n$ bước, vô vọng khi $n$ lớn. Máy tính lượng tử có một lối tắt, được giải thích trong bài [tìm chu kỳ](#period).

:::check
$3^{100}\bmod 7$ bằng bao nhiêu?
Theo Fermat, số mũ có thể rút gọn theo modulo 6.
$100=16\cdot6+4$, nên giá trị là $3^4=81\equiv4\pmod7$.
4

:::exercise
Dùng định lý Fermat để chứng tỏ 15 không phải số nguyên tố mà không nêu thừa số nào.
Tính $2^{14}\bmod 15$.
$2^4=16\equiv1$, nên $2^{14}=2^{12}\cdot2^2\equiv4\not\equiv1\pmod{15}$. Một số nguyên tố sẽ cho 1. Vậy 15 là hợp số, và ta chưa hề nhắc đến 3 hay 5.

## Định lý thặng dư Trung Hoa | crt | The Chinese remainder theorem | Proved here

Nếu biết một số theo modulo 3 và modulo 5, bạn biết nó theo modulo 15. Điều này tách một phép tính lớn thành hai phép tính nhỏ, và các bản cài đặt RSA dùng nó để chạy nhanh hơn khoảng bốn lần.

:::theorem Định lý thặng dư Trung Hoa
Cho $\gcd(m,n)=1$. Với mọi $r$ và $s$ có đúng một $x$ modulo $mn$ thỏa mãn $x\equiv r\pmod m$ và $x\equiv s\pmod n$.

:::proof
Theo [Bézout](#euclid), $mu+nv=1$. Đặt $x=rnv+smu$. Theo modulo $m$ ta có $nv\equiv1$ và $mu\equiv0$, nên $x\equiv r$. Tương tự $x\equiv s\pmod n$. Nếu $x$ và $x'$ đều thỏa mãn, thì $m$ và $n$ chia hết $x-x'$, và vì chúng nguyên tố cùng nhau nên $mn$ cũng vậy.

```lab
crt
```

### Công dụng thứ nhất: RSA nhanh hơn

Giải mã RSA tính $c^d\bmod pq$. Chủ khóa biết $p$ và $q$, nên họ tính riêng theo modulo $p$ và modulo $q$ rồi ghép kết quả. Giảm nửa độ dài các số làm mỗi phép nhân rẻ đi khoảng bốn lần và làm số mũ ngắn đi một nửa. Hai phép tính như vậy mất khoảng một phần tư thời gian.

### Công dụng thứ hai: một cuộc tấn công

Nếu máy tính sai ở chỉ một nửa, chữ ký cuối cùng đúng theo modulo $p$ và sai theo modulo $q$. Khi đó hiệu giữa kết quả và giá trị đúng là bội của $p$ nhưng không là bội của $q$, và một phép gcd làm lộ $p$. Một chữ ký lỗi có thể làm lộ khóa riêng. Các bản cài đặt cẩn thận kiểm tra từng chữ ký trước khi gửi đi.

```python
def crt(r, m, s, n):
    return (r * n * pow(n, -1, m) + s * m * pow(m, -1, n)) % (m * n)

print(crt(2, 3, 3, 5))  # 8
```

:::check
Số nào từ 0 đến 76 bằng $2$ modulo 7 và $3$ modulo 11?
Liệt kê 3, 14, 25, 36, 47, 58, 69 và rút gọn từng số theo modulo 7.
$58=8\cdot7+2$ và $58=5\cdot11+3$, nên đáp án là 58.
58

:::exercise
Chứng tỏ rằng $x^2\equiv1\pmod{15}$ có bốn nghiệm.
Giải theo modulo 3 và modulo 5 trước.
Theo modulo mỗi số nguyên tố, nghiệm là $\pm1$. Bốn cách ghép dấu cho $1$, $14$, $4$ và $11$ modulo 15. Hai căn bất ngờ 4 và 11 làm lộ các thừa số: $\gcd(4-1,15)=3$. Ý tưởng này trở lại trong [thuật toán Shor](#shor).

## Kiểm tra tính nguyên tố | primality | Testing for primes | Established

Để tạo một khóa RSA, máy tính phải tìm các số nguyên tố có từ 300 chữ số trở lên. Nó không thể thử phân tích từng ứng viên. Nó dùng một phép thử đòi ứng viên cư xử như một số nguyên tố.

### Phép thử Fermat và lỗ hổng của nó

Nếu $a^{n-1}\not\equiv1\pmod n$ với một $a$ nào đó không chia hết cho $n$, thì $n$ là hợp số. Chiều ngược lại không đúng. Số $561=3\cdot11\cdot17$ thỏa mãn $a^{560}\equiv1$ với mọi $a$ nguyên tố cùng nhau với nó. Những số như vậy gọi là **số Carmichael**.

### Cách vá của Miller và Rabin

Theo modulo một số nguyên tố, các căn bậc hai của 1 chỉ có $1$ và $-1$: nếu $p\mid(x-1)(x+1)$ thì $p$ chia hết một trong hai thừa số. Viết $n-1=2^sd$ với $d$ lẻ và xét dãy $a^d,a^{2d},a^{4d},\dots$ Nếu $n$ là số nguyên tố, dãy kết thúc ở 1, và giá trị ngay trước số 1 đầu tiên phải là $-1$, trừ khi dãy bắt đầu bằng 1.

```lab
millerrabin
```

Đặt $n=561$, phép thử bắt được nó với cơ số 2. Sau đó thử $n=2047=23\cdot89$ với cơ số 2, nó lọt qua, và cơ số 3, nó không lọt.

:::theorem Cận Rabin
Nếu $n$ là hợp số lẻ, tối đa một phần tư số cơ số trong $1,\dots,n-1$ để nó lọt qua.

Ta dùng kết quả này mà không chứng minh. Với 40 cơ số ngẫu nhiên, một hợp số lọt qua với xác suất tối đa $4^{-40}=2^{-80}$. Với ứng viên được chọn ngẫu nhiên, khả năng thực tế còn nhỏ hơn nhiều.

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

Hãy dùng cơ số ngẫu nhiên. Nếu chương trình chỉ thử các cơ số cố định đã biết, kẻ tấn công có thể tạo ra một hợp số lọt qua, và việc này đã được thực hiện với các thư viện có thật.

:::check
$n-1=2^s d$ với $d$ lẻ. $s$ bằng bao nhiêu khi $n=2021$?
Chia 2020 cho 2 nhiều lần nhất có thể.
$2020=4\cdot505$, nên $s=2$.
2

:::exercise
Vì sao bộ sinh khóa phải dùng số nguyên tố ngẫu nhiên, chứ không chỉ lớn?
Nghĩ đến kẻ tấn công có một danh sách các số nguyên tố đã biết.
Kẻ tấn công có thể chia modulo công khai cho mọi số nguyên tố mà người ta có thể chọn, như các số nguyên tố kỷ lục hoặc gần số tròn. An toàn đòi hỏi số lựa chọn nhiều đến mức không thể dò hết danh sách.

## Phân tích thừa số khó đến mức nào | factoring | How hard is factoring? | Established

RSA mạnh đúng bằng mức yếu của thuật toán phân tích thừa số tốt nhất. Bài này đi từ phương pháp hiển nhiên đến phương pháp tốt nhất đã biết.

### Ba phương pháp

| Phương pháp | Công việc cho $n$ có thừa số $p$ | Phù hợp với |
|---|---|---|
| Chia thử | khoảng $p$ bước, tối đa $\sqrt n$ | Thừa số nhỏ |
| Pollard rho | khoảng $\sqrt p$ bước | Thừa số đến khoảng 20 chữ số |
| Sàng trường số tổng quát | chỉ phụ thuộc vào cỡ của $n$ | Các kỷ lục lớn nhất |

**Phương pháp Fermat** đáng nhắc đến vì nó trừng phạt các khóa tồi. Nếu $p$ và $q$ gần nhau, thì $n=a^2-b^2$ với $a$ chỉ lớn hơn $\sqrt n$ một chút, và vài lần thử là tìm ra.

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

### Sàng trường số

Với $n$ lớn, thời gian chạy của nó vào khoảng

$$\exp\!\left(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right).$$

Hàm này tăng nhanh hơn mọi đa thức theo số chữ số và chậm hơn hàm mũ. Vì vậy khóa RSA phải dài ra nhanh hơn nhiều so với khóa đối xứng để tăng cùng một mức độ mạnh.

```lab
nfs
```

### Các kỷ lục

RSA-768 bị phân tích năm 2009, RSA-240 (795 bit) năm 2019 và RSA-250 (829 bit) năm 2020. Vào tháng 9 năm 2026, một số thử thách 896 bit được phân tích trong khoảng mười ngày trên tối đa 2.048 bộ xử lý đồ họa. Phương pháp vẫn là sàng trường số. Khóa 1024 bit nay đã nằm trong tầm của các tổ chức lớn. Chưa có kết quả công khai nào đe dọa khóa 2048 bit trên máy tính cổ điển.

:::warning Độ khó là một niềm tin
Chưa ai chứng minh được rằng phân tích thừa số là khó. Ta dựa vào hàng thập kỷ nỗ lực thất bại. Một máy tính lượng tử lớn sẽ làm cho việc này trở nên dễ, như bài [thuật toán Shor](#shor) giải thích.

:::check
Phương pháp Fermat với $n=5959$ bắt đầu từ $a=78$, vì $\sqrt{5959}\approx77.2$. Nó thành công tại $a=80$ với $80^2-5959=441=21^2$. Thừa số nhỏ hơn là bao nhiêu?
Hai thừa số là $a-b$ và $a+b$.
$80-21=59$ và $80+21=101$, và $59\cdot101=5959$.
59

:::exercise
Tăng gấp đôi khóa RSA từ 2048 lên 4096 bit nâng độ mạnh ước tính từ khoảng 110 lên 150 bit. Đổi lại, phép toán với khóa riêng tốn thêm bao nhiêu?
Nhân theo cách học ở trường, hai số dài gấp đôi tốn gấp bốn lần. Số mũ cũng dài hơn.
Mỗi phép nhân tốn khoảng gấp 4 lần và số phép nhân gấp đôi, nên phép toán với khóa riêng chậm hơn khoảng 8 lần. Vì thế ít máy chủ dùng khóa 4096 bit cho mọi kết nối.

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
