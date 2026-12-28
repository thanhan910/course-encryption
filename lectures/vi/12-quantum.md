# 12. Tính toán lượng tử | Qubit, giao thoa, và các thuật toán của Shor và Grover

## Đọc vectơ và biên độ | vectors | Reading vectors and amplitudes | Established

Bảng xác suất liệt kê khả năng xảy ra của từng kết quả. Trạng thái lượng tử còn giữ thông tin ảnh hưởng đến cách các khả năng kết hợp với nhau. Hãy bắt đầu với hai thành phần.

### Một cặp tọa độ

Đặt $e_0=(1,0)$ và $e_1=(0,1)$. Mọi cặp $(a,b)$ đều bằng $a e_0+b e_1$. Đọc từng thành phần là tìm lại được hai hệ số. Hai vectơ này tạo thành một **cơ sở**. Trong ký hiệu lượng tử, chúng được viết là $\lvert0\rangle$ và $\lvert1\rangle$.

### Ma trận tác động lên vectơ

Đọc từng hàng. Nhân các phần tử tương ứng rồi cộng lại. Hàng đầu chọn thành phần thứ hai, hàng thứ hai chọn thành phần đầu.

$$\begin{pmatrix}0&1\\1&0\end{pmatrix}\begin{pmatrix}3/5\\4/5\end{pmatrix}=\begin{pmatrix}4/5\\3/5\end{pmatrix}.$$

### Từ biên độ đến xác suất

Với biên độ thực, bình phương từng thành phần. Đầu vào trên cho $9/25$ và $16/25$, tổng bằng một. Với biên độ phức $z=a+bi$ trong đó $i^2=-1$, dùng $|z|^2=a^2+b^2$. Ví dụ $|3i/5|^2=9/25$.

Hai vectơ $(3/5,4/5)$ và $(3/5,-4/5)$ cho cùng xác suất khi đo trong cơ sở này. Nhưng khi cộng hai thành phần, ta được $7/5$ ở trường hợp đầu và $-1/5$ ở trường hợp sau. Đây chỉ là kết quả trung gian. Bài về [giao thoa](#interference) sẽ cho thấy vì sao ta quan sát được tác động của dấu tương đối.

:::check
Sau phép đổi chỗ trên, xác suất đo được 0 viết dưới dạng thập phân là bao nhiêu?
Đọc thành phần đầu tiên của đầu ra rồi bình phương.
$(4/5)^2=16/25=0.64$.
0.64

:::exercise
Cặp $(1,1)$ có mô tả trực tiếp một trạng thái đã chuẩn hóa không? Tìm một cặp cùng tỉ lệ thỏa mãn yêu cầu.
Tổng bình phương môđun phải bằng một.
Tổng ban đầu là hai. Chia cả hai thành phần cho $\sqrt{2}$ để mỗi thành phần đóng góp một nửa.

## Qubit | qubits | Qubits | Established

Máy tính lượng tử không phải là máy tính thường chạy nhanh hơn, và nó không “thử mọi đáp án cùng lúc” theo cách dùng được. Nó tuân theo những quy tắc khác, và với một vài bài toán, các quy tắc này mở ra lối tắt. Để hiểu vì sao RSA nằm trong số đó, bạn chỉ cần các vectơ có hai phần tử.

:::definition Qubit
Trạng thái của một **qubit** là một vectơ $\alpha\lvert0\rangle+\beta\lvert1\rangle$ với các số phức $\alpha,\beta$, gọi là **biên độ**, và $|\alpha|^2+|\beta|^2=1$. Phép đo cho 0 với xác suất $|\alpha|^2$ và 1 với xác suất $|\beta|^2$. Sau đó qubit ở trong trạng thái vừa đo được.

```lab
qubit
```

Xác suất không thể âm, nhưng biên độ thì có thể. Toàn bộ sự khác biệt nằm ở đó: các biên độ có thể **triệt tiêu** nhau.

### Nhiều qubit

Hai qubit có bốn biên độ, cho 00, 01, 10 và 11. Nói chung

$$\lvert\psi\rangle=\sum_{x=0}^{2^n-1}\alpha_x\lvert x\rangle.$$

Với 300 qubit, số biên độ nhiều hơn số nguyên tử trong vũ trụ nhìn thấy được. Nhưng một phép đo chỉ trả về **một** $x$, có $n$ bit. Bạn không đọc được các biên độ. Thuật toán phải sắp xếp sao cho các đáp án đúng có biên độ lớn khi bạn đo.

Các trạng thái như $\frac{1}{\sqrt2}(\lvert00\rangle+\lvert11\rangle)$ không thể mô tả riêng từng qubit. Chúng được gọi là **vướng víu**.

### Cổng

Một bước tính nhân vectơ với một ma trận **unita**, vốn giữ độ dài tổng bằng 1. Quan trọng nhất là cổng Hadamard

$$H=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix},\qquad H\lvert0\rangle=\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}.$$

Áp dụng lên $n$ qubit ở trạng thái 0, nó tạo ra cả $2^n$ đầu vào với biên độ bằng nhau.

### Vì sao máy thật gặp khó

Chỉ một tiếp xúc nhỏ nhất với môi trường cũng làm nhiễu trạng thái. Các cổng ngày nay sai khoảng một lần trong 100 đến 10.000 phép toán, trong khi thuật toán Shor cho RSA-2048 cần hàng tỉ phép. **Sửa lỗi** kết hợp hàng trăm hoặc hàng nghìn qubit **vật lý** thành một qubit **logic** đáng tin cậy. Khi đọc một tiêu đề báo về qubit, hãy hỏi đó là loại nào.

:::check
Một qubit có biên độ 0,6 cho giá trị 0. Xác suất đo được 1 là bao nhiêu?
Bình phương rồi lấy 1 trừ đi.
$1-0.36=0.64$.
0.64|0,64

:::exercise
Có người nói: “Với 50 qubit, tôi lưu được $2^{50}$ con số và đọc lại sau.” Sai ở đâu?
Một phép đo trả về gì?
Việc đọc trả về đúng một giá trị 50 bit và phá hủy trạng thái. Theo một định lý của Holevo, $n$ qubit cho tối đa $n$ bit thông tin đọc được.

## Giao thoa | interference | Interference | Proved here

Bài này cho thấy mẹo lượng tử nhỏ nhất mà hữu ích. Mọi thuật toán lượng tử trong chặng này là phiên bản lớn hơn của nó.

### Hai lần tung đồng xu triệt tiêu nhau

Bắt đầu từ $\lvert0\rangle$ và áp dụng $H$. Nếu đo ngay, ta được 0 hoặc 1 với xác suất một nửa mỗi bên, như một đồng xu cân đối. Thay vì vậy, hãy áp dụng $H$ lần nữa:

$$H\,\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}=\frac{(\lvert0\rangle+\lvert1\rangle)+(\lvert0\rangle-\lvert1\rangle)}{2}=\lvert0\rangle.$$

Hai đường dẫn đến $\lvert1\rangle$ có biên độ $+\frac12$ và $-\frac12$ nên triệt tiêu. Hai đường dẫn đến $\lvert0\rangle$ cộng lại. Tung một đồng xu thường hai lần không bao giờ đưa bạn trở lại sự chắc chắn.

### Một câu hỏi thay cho hai

Cho $f$ ánh xạ một bit thành một bit. Có phải $f(0)=f(1)$ không? Theo cách cổ điển, bạn phải tính $f$ hai lần. David Deutsch chỉ ra rằng một lần tính lượng tử là đủ.

:::theorem Thuật toán Deutsch
Chuẩn bị $\frac{\lvert0\rangle+\lvert1\rangle}{\sqrt2}$, nhân biên độ của $\lvert x\rangle$ với $(-1)^{f(x)}$, rồi áp dụng $H$. Kết quả là 0 nếu $f(0)=f(1)$ và 1 nếu ngược lại.

:::proof
Sau bước thứ hai, trạng thái là $\frac{1}{\sqrt2}\big((-1)^{f(0)}\lvert0\rangle+(-1)^{f(1)}\lvert1\rangle\big)$. Sau $H$, biên độ của $\lvert0\rangle$ là $\frac12\big((-1)^{f(0)}+(-1)^{f(1)}\big)$. Nó bằng $\pm1$ khi hai giá trị bằng nhau và bằng $0$ khi chúng khác nhau.

```python
def deutsch(f):
    a = [(-1) ** f(0) / 2 ** 0.5, (-1) ** f(1) / 2 ** 0.5]
    b = [(a[0] + a[1]) / 2 ** 0.5, (a[0] - a[1]) / 2 ** 0.5]
    return round(abs(b[1]) ** 2)

print([deutsch(f) for f in (lambda x: 0, lambda x: 1, lambda x: x, lambda x: 1 - x)])  # [0, 0, 1, 1]
```

### Bài học rút ra

Ta không biết $f(0)$ hay $f(1)$. Ta biết một **tính chất chung** của mọi giá trị. Máy tính lượng tử mạnh ở nơi bài toán có một quy luật ẩn làm các đáp án sai triệt tiêu nhau. Không có quy luật, chúng chỉ giúp được chút ít. Phân tích thừa số có quy luật như vậy, đó là [chu kỳ](#period). AES, theo những gì người ta biết, thì không.

:::check
$H$ áp dụng hai lần là ma trận nào: ma trận đơn vị, hay $H$?
Xem phép tính ở trên.
$H^2=I$, ma trận đơn vị.
đơn vị|ma trận đơn vị|don vi|I|identity

:::exercise
Sau lần $H$ đầu tiên, có người đo qubit rồi mới áp dụng $H$ thứ hai. Xác suất cuối cùng là bao nhiêu, và vì sao?
Phép đo để lại $\lvert0\rangle$ hoặc $\lvert1\rangle$.
Mỗi trạng thái đó biến thành một hỗn hợp đều, nên kết quả là 0 hoặc 1 với xác suất một nửa. Phép đo đã phá hủy mối quan hệ giữa hai đường, và không còn gì triệt tiêu nữa. Đây là lý do tiếp xúc lạc với môi trường làm hỏng phép tính.

## Tìm chu kỳ | period | Finding a period | Established

Các lũy thừa $a^0,a^1,a^2,\dots$ modulo $N$ lặp lại với một chu kỳ $r$ nào đó, chính là [cấp](#fermat) của $a$. Tìm $r$ cho một $N$ 2048 bit là vô vọng với máy cổ điển. Máy tính lượng tử nghe ra nó, như tai nghe ra cao độ của một âm.

### Các bước

1. Tạo một chồng chập đều của mọi $x$ từ 0 đến $Q-1$, với $Q=2^t$.
2. Tính $a^x\bmod N$ vào thanh ghi thứ hai. Bước này dùng [bình phương và nhân](#powers) và là phần tốn kém nhất.
3. Đo thanh ghi thứ hai. Trong thanh ghi thứ nhất chỉ còn các $x$ cho cùng giá trị: $x_0,\ x_0+r,\ x_0+2r,\dots$
4. Ta không đọc trực tiếp được $r$, vì độ lệch $x_0$ mỗi lần một ngẫu nhiên. Vì vậy hãy áp dụng **biến đổi Fourier lượng tử**

$$\lvert x\rangle\mapsto\frac{1}{\sqrt Q}\sum_{k=0}^{Q-1}e^{2\pi i\,xk/Q}\lvert k\rangle.$$

5. Đo $k$.

### Vì sao các đỉnh xuất hiện

Biên độ của $k$ là tổng các mũi tên $e^{2\pi i\,jrk/Q}$ với $j=0,1,2,\dots$ Nếu $rk/Q$ gần một số nguyên, mọi mũi tên chỉ cùng hướng và cộng dồn. Nếu không, chúng xoay vòng tròn và triệt tiêu. Độ lệch ngẫu nhiên $x_0$ chỉ xoay tất cả mũi tên cùng nhau và không đổi xác suất.

```lab
period
```

### Từ phép đo đến $r$

Kết quả thỏa mãn $\frac kQ\approx\frac jr$ với một số nguyên $j$ nào đó. **Liên phân số** của $k/Q$, lại chính là [thuật toán Euclid](#euclid), cho phân số đơn giản $j/r$. Điều này cần $Q$ lớn hơn khoảng $N^2$. Nếu $j$ và $r$ có ước chung, bạn chỉ được một ước của $r$ và chạy lại.

```python
from fractions import Fraction

def period_from(k, Q, N):
    return Fraction(k, Q).limit_denominator(N - 1).denominator

print(period_from(427, 512, 21))  # 6
print([pow(2, x, 21) for x in range(7)])  # [1, 2, 4, 8, 16, 11, 1]
```

Giá trị đo được 427 trên 512 gần với $\frac56$, nên $r=6$.

### Chi phí

Biến đổi Fourier trên $t$ qubit cần tối đa khoảng $t^2/2$ cổng, dù nó tác động lên $2^t$ biên độ. Toàn bộ việc tìm kiếm cần số bước là đa thức theo độ dài của $N$.

:::check
Với $Q=64$ và chu kỳ $r=8$, các đỉnh cách nhau bao nhiêu?
Chúng nằm ở các bội của $Q/r$.
$64/8=8$.
8

:::exercise
Vì sao độ lệch $x_0$ không làm thay đổi các xác suất cuối cùng?
Đưa nó ra ngoài tổng làm thừa số chung.
$\sum_je^{2\pi i(x_0+jr)k/Q}=e^{2\pi ix_0k/Q}\sum_je^{2\pi ijrk/Q}$. Thừa số phía trước có giá trị tuyệt đối 1, nên biến mất khi bình phương biên độ.

## Thuật toán Shor | shor | Shor's algorithm | Proved here

Năm 1994, Peter Shor biến việc tìm chu kỳ thành phương pháp phân tích thừa số và tính logarit rời rạc. Điều đó đe dọa cùng lúc RSA, Diffie–Hellman và đường cong elliptic. Chỉ một bước cần đến máy tính lượng tử.

### Từ chu kỳ đến thừa số

Cho $N$ lẻ có ít nhất hai ước nguyên tố khác nhau. Chọn $a$ ngẫu nhiên và tìm cấp $r$ của nó. Nếu $r$ chẵn,

$$a^r-1=(a^{r/2}-1)(a^{r/2}+1)\equiv0\pmod N.$$

:::theorem
Nếu $r$ chẵn và $a^{r/2}\not\equiv-1\pmod N$, thì $\gcd(a^{r/2}-1,N)$ là một ước thực sự của $N$.

:::proof
Đặt $h=a^{r/2}$. Khi đó $N$ chia hết $(h-1)(h+1)$. Nó không chia hết $h-1$, vì nếu có thì cấp sẽ không quá $r/2$. Theo giả thiết nó cũng không chia hết $h+1$. Nếu $\gcd(h-1,N)$ bằng 1, $N$ sẽ phải chia hết $h+1$. Nếu nó bằng $N$, thì $N$ chia hết $h-1$. Vậy nó nằm hẳn ở giữa.

Đây chính là [căn bậc hai bất ngờ của 1](#crt) trong định lý thặng dư Trung Hoa. Với $a$ ngẫu nhiên, các điều kiện đúng với xác suất ít nhất một nửa.

```lab
shor
```

```mermaid
flowchart TD
  A["Chọn a ngẫu nhiên"] --> B{"gcd(a, N) = 1?"}
  B -->|không| F["May mắn tìm được thừa số"]
  B -->|có| Q["Máy tính lượng tử: tìm cấp r"]
  Q --> C{"r chẵn và a^(r/2) khác -1?"}
  C -->|không| A
  C -->|có| G["gcd(a^(r/2) - 1, N) là một thừa số"]
```

```python
from math import gcd

def order(a, n):  # the quantum part, done slowly here
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

def shor(n, a):
    if gcd(a, n) > 1:
        return gcd(a, n)
    r = order(a, n)
    h = pow(a, r // 2, n)
    return None if r % 2 or h == n - 1 else gcd(h - 1, n)

print(shor(21, 2), shor(3233, 3), shor(33, 2))  # 7 61 None
```

### Logarit rời rạc

Cho $h=g^x$, hãy xét $F(u,v)=g^uh^v=g^{u+xv}$. Nó không đổi khi thay $(u,v)$ bằng $(u+x,v-1)$. Vậy bí mật $x$ là một chu kỳ trong hai chiều, và cùng phương pháp đó tìm ra nó. Cách này dùng được trong **mọi** nhóm, kể cả đường cong elliptic. Khóa ngắn hơn làm cuộc tấn công rẻ hơn, nên đường cong sụp đổ **trước** RSA.

### Cần những gì

:::claim Các ước tính để phá, công bố năm 2025 và 2026
RSA-2048: dưới một triệu qubit vật lý trong chưa đầy một tuần (Gidney, tháng 5 năm 2025), hoặc dưới 100.000 qubit trong khoảng một tháng với một mã sửa lỗi khác cần nhiều kết nối hơn giữa các qubit (Pinnacle, tháng 2 năm 2026). Đường cong 256 bit: dưới 500.000 qubit trong vài phút (Google, tháng 3 năm 2026). Năm 2019, ước tính cho RSA-2048 là 20 triệu. Chưa có cỗ máy nào loại này được chế tạo.

Số lớn nhất từng được phân tích bằng một lần chạy trung thực của thuật toán Shor là rất nhỏ. Đừng vì thế mà yên tâm. Các ước tính đã giảm khoảng 200 lần trong bảy năm mà không cần phần cứng mới nào.

:::check
Cho $N=15$ và $a=7$, có cấp 4. $\gcd(a^{2}-1,15)$ cho thừa số nào?
$49\bmod15=4$.
$\gcd(3,15)=3$, và $\gcd(5,15)=5$ là thừa số còn lại.
3

:::exercise
Dùng RSA với khóa 16.384 bit có giúp chống lại máy tính lượng tử không?
Chi phí của thuật toán Shor tăng thế nào, và chi phí của người dùng trung thực tăng thế nào?
Hầu như không. Chi phí của Shor tăng xấp xỉ theo lập phương độ dài khóa, và chi phí của bạn cũng vậy. Công sức của kẻ tấn công chỉ lớn hơn của bạn một hệ số không đổi, trong khi mật mã tốt làm nó tăng theo hàm mũ.

## Tìm kiếm Grover | grover | Grover's search | Established

Còn AES và SHA-256 thì sao? Chúng không có chu kỳ nào đã biết để tìm. Cuộc tấn công lượng tử tổng quát tốt nhất là phép tìm kiếm của Lov Grover năm 1996. Đó là sự tăng tốc thật, và kém kịch tính hơn nhiều so với Shor.

### Xoay về phía đáp án

Trong $N$ khóa, một khóa là đúng. Bắt đầu với các biên độ bằng nhau $1/\sqrt N$. Mỗi vòng làm hai việc: đảo dấu của khóa đúng, rồi lấy đối xứng mọi biên độ qua giá trị trung bình của chúng. Cả hai đều là phép đối xứng, và hai phép đối xứng tạo thành một phép quay. Trạng thái quay một góc $2\theta$ về phía đáp án, với $\sin\theta=1/\sqrt N$. Sau $k$ vòng

$$\Pr[\text{thành công}]=\sin^2\big((2k+1)\theta\big).$$

```lab
grover
```

Cực đại nằm gần $k\approx\frac\pi4\sqrt N$. Khác với tìm kiếm cổ điển, bạn phải dừng đúng lúc, vì phép quay sẽ đi quá đáp án.

### Ý nghĩa với độ dài khóa

Tìm trong $2^{128}$ khóa cần khoảng $2^{64}$ vòng. Nghe đáng báo động, nhưng không khả thi trong thực tế:

- Các vòng phải chạy **nối tiếp nhau**. Với $M$ cỗ máy, thời gian chỉ giảm $\sqrt M$ lần.
- Mỗi vòng là một phép tính AES hoàn chỉnh trên các qubit đã sửa lỗi. Với một micro giây mỗi vòng, nhanh hơn dự kiến rất nhiều, $2^{64}$ vòng mất 580.000 năm.

Vì vậy NIST vẫn coi AES-128 là chấp nhận được. AES-256 cần $2^{128}$ vòng và chấm dứt cuộc tranh luận.

Người ta đã chứng minh rằng không thuật toán lượng tử nào làm tốt hơn với tìm kiếm không có cấu trúc. Muốn phá AES nhanh hơn, phải tìm ra một cấu trúc trong chính AES.

| Thành phần | Tấn công cổ điển tốt nhất | Tấn công lượng tử tổng quát tốt nhất | Việc cần làm |
|---|---|---|---|
| AES-128 | $2^{126}$ | khoảng $2^{64}$ vòng nối tiếp | Ổn. Chọn 256 cho thiết kế mới |
| AES-256 | $2^{254}$ | khoảng $2^{128}$ | Ổn |
| SHA-256, tiền ảnh | $2^{256}$ | khoảng $2^{128}$ | Ổn |
| RSA, đường cong | xem [logarit rời rạc](#dlog) và [phân tích thừa số](#factoring) | đa thức, nhờ Shor | Thay thế |

```python
import math
for n in (128, 256):
    print(n, round(math.log2(math.pi / 4 * 2 ** (n / 2)), 1))
# 128 63.7
# 256 127.7
print(round(2 ** 64 * 1e-6 / 31557600))  # 584542
```

:::check
Tìm kiếm không cấu trúc trên $2^{40}$ khả năng cần khoảng bao nhiêu vòng Grover, viết dưới dạng lũy thừa của hai? Cho số mũ làm tròn.
Lấy căn bậc hai.
$\frac\pi4\cdot2^{20}$, tức khoảng $2^{20}$.
20

:::exercise
Vì sao dừng Grover ở giữa chừng, đo, rồi làm tiếp nếu kết quả sai lại không giúp được gì?
Phép đo làm gì với trạng thái?
Nó phá hủy chồng chập, và bạn phải bắt đầu lại từ đầu. Sau một nửa số vòng, góc vào khoảng 45 độ, nên xác suất thành công là một nửa, và trung bình bạn cần hai lần thử. Tổng cộng chẳng được lợi gì.

## Điều gì bị đe dọa, và khi nào | threat | What is threatened, and when? | Current

Hôm nay chưa có máy tính lượng tử nào phá được khóa thật. Dù vậy, với một số dữ liệu thì đã quá muộn.

### Thu thập bây giờ, giải mã sau

Kẻ tấn công có thể ghi lại lưu lượng đã mã hóa hôm nay và giải mã sau mười năm. Vì vậy trao đổi khóa là việc khẩn cấp ngay khi **dữ liệu** phải giữ bí mật lâu dài. Chữ ký thì khác. Một chữ ký giả mạo năm 2036 không thay đổi được kết nối thực hiện năm 2026. Nhưng các khóa ký được cài sẵn trong thiết bị và có hiệu lực 15 năm cũng khẩn cấp.

### Bất đẳng thức Mosca

:::theorem Quy tắc ước lượng của Mosca
Gọi $x$ là số năm dữ liệu của bạn phải giữ bí mật, $y$ là số năm cần để chuyển đổi, và $z$ là số năm cho đến khi có cỗ máy phá được khóa của bạn. Nếu $x+y>z$, bạn có vấn đề.

```lab
mosca
```

Bạn biết $x$ và ước tính được $y$. Không ai biết $z$. Các tổ chức lớn đã cần hơn mười năm cho những thay đổi đơn giản hơn, như bỏ SHA-1.

### Cái gì sẽ hỏng

| Dùng trong | Bị Shor phá | Thay bằng |
|---|---|---|
| Trao đổi khóa của TLS, SSH, VPN | RSA, DH, ECDH, X25519 | [ML-KEM](#mlkem), kết hợp với X25519 |
| Chứng chỉ, ký mã | RSA, ECDSA, Ed25519 | [ML-DSA](#mldsa), [SLH-DSA](#hashsignatures) |
| Mã hóa dữ liệu | Không. AES, ChaCha20 | Giữ lại, ưu tiên 256 bit |
| Hàm băm, HMAC, mật khẩu | Không | Giữ lại |
| Bitcoin, Ethereum | Chữ ký trên secp256k1 | Cần loại chữ ký mới |

:::claim Các thời hạn tính đến tháng 12 năm 2026
Báo cáo IR 8547 của NIST, bản chính thức từ ngày 27 tháng 10 năm 2026, khuyến cáo ngừng dùng RSA và đường cong elliptic sau năm 2030 và cấm sau năm 2035. Ngày 3 tháng 12, NIST thông báo một lịch trình nhanh hơn mà không nêu ngày. Tại Mỹ, các hệ thống an ninh quốc gia mới phải hỗ trợ các thuật toán CNSA 2.0 từ ngày 1 tháng 1 năm 2027. EU yêu cầu các nước thành viên bảo vệ các hệ thống rủi ro cao trước cuối năm 2030. Cloudflare dự định hoàn tất việc chuyển đổi của chính mình trong năm 2027.

### Còn các cuộc tấn công thông thường?

Máy tính lượng tử không phải là rủi ro duy nhất. Mọi hệ đều dựa trên các giả thiết chưa được chứng minh, và những phương pháp **cổ điển** tốt hơn cũng có thể xuất hiện. Bài [Tháng 12/2026](#december) cho thấy lúc này người ta xem trọng điều đó đến mức nào.

:::check
Dữ liệu y tế phải giữ bí mật 25 năm và việc chuyển đổi mất 6 năm. Máy tính lượng tử phải còn cách ít nhất bao nhiêu năm thì bạn mới an toàn?
Làm phép cộng.
31 năm.
31

:::exercise
Xếp các việc sau theo mức khẩn cấp: trao đổi khóa của VPN một bệnh viện, chứng chỉ của một trang bán hàng, chữ ký firmware của một vệ tinh có tuổi thọ 15 năm.
Với mỗi việc hãy hỏi: điều gì xảy ra nếu hệ mã sụp đổ sau 10 năm?
Trước hết là VPN, vì dữ liệu bệnh nhân đã ghi lại có thể bị đọc về sau, và việc chuyển sang trao đổi khóa lai hôm nay rất dễ. Vệ tinh cũng khẩn cấp không kém, vì khóa kiểm tra của nó gần như không thay được sau khi phóng. Chứng chỉ trang web đứng cuối: nó sống vài tháng và sẽ được thay nhiều lần trước lúc đó.
