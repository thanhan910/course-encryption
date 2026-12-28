# 13. Mật mã hậu lượng tử | Những bài toán khó mới chống được máy tính lượng tử, và các hệ xây trên chúng

## Lưới | lattices | Lattices | Established

Thuật toán Shor tìm chu kỳ. Để thoát khỏi nó, ta cần những bài toán khó không có chu kỳ mà máy tính lượng tử dùng được. Những bài toán thành công nhất đến từ các lưới điểm trong nhiều chiều.

:::definition Lưới
Cho các vectơ độc lập tuyến tính $b_1,\dots,b_n$, **lưới** mà chúng sinh ra là tập mọi tổ hợp $z_1b_1+\dots+z_nb_n$ với các $z_i$ **nguyên**. Các vectơ đó là một **cơ sở**.

Một lưới có vô hạn cơ sở. Một số gồm các vectơ ngắn, gần như vuông góc. Số khác gồm các vectơ dài chỉ gần như cùng một hướng. Tất cả đều mô tả cùng những điểm đó.

### Các bài toán khó

| Bài toán | Nhiệm vụ |
|---|---|
| **Vectơ ngắn nhất** (SVP) | Tìm vectơ lưới khác không ngắn nhất |
| **Vectơ gần nhất** (CVP) | Cho một điểm, tìm điểm lưới gần nhất |

Trong mặt phẳng, cả hai đều dễ. Trong 500 chiều trở lên, các phương pháp tốt nhất đã biết cần thời gian hàm mũ, trên máy tính lượng tử cũng vậy.

```lab
lattice
```

Với một cơ sở tốt, làm tròn các tọa độ sẽ tìm được điểm gần nhất. Với một cơ sở lệch, cùng phương pháp đó đi lạc. Điều này gợi ra một cửa sập: **cơ sở tốt là khóa riêng**, và một cơ sở tồi của cùng lưới đó là khóa công khai.

### Cải thiện một cơ sở tồi

Trong hai chiều, Gauss đã biết một phương pháp giống thuật toán Euclid: cứ trừ vectơ ngắn hơn khỏi vectơ dài hơn.

```python
def reduce(u, v):
    dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
    while True:
        if dot(u, u) > dot(v, v):
            u, v = v, u
        m = round(dot(u, v) / dot(u, u))
        if m == 0:
            return u, v
        v = (v[0] - m * u[0], v[1] - m * u[1])

print(reduce((101, 100), (203, 201)))  # ((1, 0), (0, 1))
```

Với nhiều chiều có LLL, nhanh nhưng chỉ tìm được vectơ ngắn vừa phải, và BKZ, chạy càng lâu thì tìm được vectơ càng ngắn. Độ mạnh của một hệ mã dựa trên lưới được ước tính bằng thời gian BKZ cần. Các phương pháp này cũng đã phá nhiều hệ cẩu thả, gồm cả RSA với số nguyên tố lộ một phần và ECDSA với nonce bị lệch.

:::check
Các vectơ $(2,0)$ và $(1,1)$ sinh ra một lưới. Nó có chứa điểm $(1,0)$ không? Trả lời có hoặc không.
Lập tổ hợp: $(2a+b,\,b)$.
Với $(1,0)$ ta cần $b=0$ và $2a=1$, không có nghiệm nguyên.
không|khong|no

:::exercise
Chứng tỏ rằng $(3,2)$ và $(4,3)$ sinh ra mọi điểm nguyên của mặt phẳng.
Viết $(1,0)$ và $(0,1)$ thành các tổ hợp.
$3(3,2)-2(4,3)=(1,0)$ và $3(4,3)-4(3,2)=(0,1)$. Định thức là $3\cdot3-2\cdot4=1$. Một ma trận nguyên có định thức $\pm1$ có nghịch đảo nguyên, nên cả hai cơ sở sinh ra cùng một lưới.

## Học với sai số | lwe | Learning with errors | Established

Hệ phương trình tuyến tính rất dễ giải. Thêm một sai số nhỏ vào mỗi phương trình, và theo những gì người ta biết, chúng trở nên khó, ngay cả với máy tính lượng tử. Ý tưởng duy nhất này gánh phần lớn mật mã hậu lượng tử.

:::definition Học với sai số (LWE)
Cho $s$ là một vectơ bí mật modulo $q$. Biết một ma trận ngẫu nhiên $A$ và $b=As+e\bmod q$ với các sai số ngẫu nhiên nhỏ $e$. Hãy tìm $s$.

Không có $e$, phép khử Gauss giải bài toán ngay lập tức. Có $e$, phép khử cộng dồn sai số của nhiều phương trình cho đến khi chúng che lấp mọi thứ.

### Mã hóa một bit

Đây là hệ của Oded Regev năm 2005. Khóa công khai là $(A,b)$ và khóa riêng là $s$. Để mã hóa bit $m$, cộng một tập ngẫu nhiên các phương trình rồi cộng $m\cdot\lfloor q/2\rfloor$ vào vế phải:

$$u=\sum_{i\in S}A_i,\qquad v=\sum_{i\in S}b_i+m\left\lfloor\tfrac q2\right\rfloor.$$

Người nhận tính $v-u\cdot s=\sum_{i\in S}e_i+m\lfloor q/2\rfloor$. Nếu kết quả gần 0, bit là 0. Nếu nó gần $q/2$, bit là 1.

```lab
lwe
```

Hãy tăng nhiễu cho đến khi giải mã thất bại. Sai số phải đủ lớn để chặn phép khử và đủ nhỏ để tổng ở dưới $q/4$. Sự cân bằng đó quyết định mọi tham số.

```python
import random
random.seed(1)
q, n, rows = 3329, 16, 64
s = [random.randrange(q) for _ in range(n)]
A = [[random.randrange(q) for _ in range(n)] for _ in range(rows)]
b = [(sum(x * y for x, y in zip(r, s)) + random.randint(-2, 2)) % q for r in A]

def encrypt(m):
    S = [i for i in range(rows) if random.random() < 0.5]
    return [sum(A[i][j] for i in S) % q for j in range(n)], (sum(b[i] for i in S) + m * (q // 2)) % q

def decrypt(u, v):
    d = (v - sum(x * y for x, y in zip(u, s))) % q
    return int(q // 4 < d < 3 * q // 4)

message = [1, 0, 1, 1, 0, 0, 1, 0]
print([decrypt(*encrypt(m)) for m in message] == message)  # True
```

### Vì sao ta tin vào nó

Regev đã chứng minh một [phép quy dẫn](#models): ai giải được các bài LWE ngẫu nhiên thì giải được các bài toán lưới trong **trường hợp xấu nhất**, với một máy tính lượng tử. Đó là nền tảng vững hơn nền tảng của RSA.

### Làm cho nó nhỏ lại

Một ma trận ngẫu nhiên với $n\approx600$ cần hàng trăm kilobyte. **Ring-LWE** và **Module-LWE** thay các số bằng đa thức modulo $x^{256}+1$, để một đa thức xác định cả một khối của ma trận. Khóa co lại còn khoảng một kilobyte, và phép nhân trở nên nhanh. Cái giá là có thêm **cấu trúc** mà kẻ tấn công có thể khai thác.

:::claim Kết quả mới, tháng 11 năm 2026
Anthropic công bố một thuật toán lượng tử cho một số bài toán lưới mô-đun với thời gian chạy tựa đa thức. Một nhóm thẩm định gồm 21 nhà mật mã gọi chi phí của nó với các kích thước chuẩn hóa là “cỡ thiên hà”, cao hơn hẳn các cuộc tấn công tốt nhất đã biết trước đó. NIST và NCSC của Anh tiếp tục khuyên dùng ML-KEM và ML-DSA. Kết quả này quan trọng về lâu dài: nó liên quan đến các biến thể có cấu trúc chứ không phải LWE thuần.

:::check
Trong thí nghiệm, $q=97$. Tổng sai số nguyên lớn nhất vẫn nhỏ hơn $q/4$ là bao nhiêu?
$97/4=24.25$.
24
24

:::exercise
Vì sao kẻ tấn công không thể đơn giản là đoán vectơ sai số $e$?
Đếm số khả năng cho 512 phương trình với sai số từ −2 đến 2.
Có $5^{512}\approx2^{1189}$ vectơ sai số. Có những phương pháp khôn khéo hơn, như tìm một vectơ ngắn trong một lưới thích hợp, và chúng quyết định độ an toàn thực tế, nhưng đoán mò thì hoàn toàn không khả thi.

## ML-KEM: trao đổi khóa mới | mlkem | ML-KEM: the new key exchange | Standard

ML-KEM là hệ hậu lượng tử đầu tiên mà bạn đang dùng rồi, có lẽ không hề nhận ra. Trong cuộc thi nó tên là Kyber, và từ tháng 8 năm 2024 nó là tiêu chuẩn FIPS 203 của NIST.

### Ý tưởng

ML-KEM là [mã hóa LWE](#lwe) với các đa thức modulo $x^{256}+1$ và $q=3329$. Gọi $\mathbf A$ là một ma trận đa thức $k\times k$ và các chữ in đậm là vectơ có hệ số nhỏ.

| Bước | Phép tính |
|---|---|
| Sinh khóa | $\mathbf t=\mathbf A\mathbf s+\mathbf e$. Công khai: $\mathbf A,\mathbf t$. Riêng: $\mathbf s$ |
| Đóng gói | $\mathbf u=\mathbf A^{T}\mathbf r+\mathbf e_1$ và $v=\mathbf t^{T}\mathbf r+e_2+\lceil q/2\rfloor m$ |
| Mở gói | $v-\mathbf s^{T}\mathbf u=\lceil q/2\rfloor m+(\text{nhỏ})$ |

Dòng cuối đúng vì $\mathbf t^T\mathbf r-\mathbf s^T\mathbf A^T\mathbf r=\mathbf e^T\mathbf r$, và chỉ còn lại tích của các số nhỏ. Mỗi hệ số của $m$ mang một bit, nên một bản mã chở 256 bit. Khóa chung được suy ra từ chúng bằng hàm băm.

Để chống [tấn công bản mã chọn trước](#models), người nhận mã hóa lại $m$ vừa khôi phục rồi so sánh. Nếu kết quả khác, họ trả về một khóa trông như ngẫu nhiên và không báo lỗi. Đó là **phép biến đổi Fujisaki–Okamoto**.

### Kích thước

| | Khóa công khai | Bản mã | An toàn tương đương |
|---|---|---|---|
| ML-KEM-512 | 800 | 768 | AES-128 |
| ML-KEM-768 | 1.184 | 1.088 | AES-192 |
| ML-KEM-1024 | 1.568 | 1.568 | AES-256 |
| X25519 để so sánh | 32 | 32 | Bị Shor phá |

```lab
sizes
```

### Trong thực tế: hệ lai

```mermaid
flowchart LR
  X["Bí mật X25519"] --> K["Dẫn xuất khóa"]
  M["Bí mật ML-KEM-768"] --> K
  K --> S["Khóa phiên"]
```

**X25519MLKEM768** kết hợp thỏa thuận khóa cổ điển và hậu lượng tử. [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html) quy định các nhóm TLS. Chứng chỉ vẫn có thể dùng chữ ký cổ điển.

### Kiểm tra thương lượng cục bộ

Với OpenSSL 3.5 trở lên, chạy lại máy chủ cục bộ ở bước 4 của [bài thực hành CA](#ownca). Từ cửa sổ khác trong cùng thư mục, yêu cầu dùng nhóm lai.

```bash
openssl s_client -connect 127.0.0.1:8443 -servername localhost -tls1_3 \
  -CAfile root.crt -verify_hostname localhost -verify_return_error \
  -groups X25519MLKEM768 -brief </dev/null
```

Kiểm tra nhóm đã thương lượng và dòng `Verification: OK`. Trong ví dụ này, chứng chỉ máy chủ vẫn được ký bằng ECDSA. Trao đổi khóa lai thành công chưa cho biết máy khách có chấp nhận chứng chỉ ML-DSA hay không. Dừng máy chủ và dọn dẹp tệp thực hành.

Với OpenSSH, `ssh -Q kex` liệt kê khả năng của chương trình cục bộ. Lệnh này không cho biết nhóm đã được thương lượng trong một kết nối cụ thể.

:::check
X25519MLKEM768 gửi bao nhiêu byte từ máy khách đến máy chủ, chỉ tính hai khóa công khai?
Cộng 32 vào khóa công khai của ML-KEM-768.
$1184+32=1216$.
1216|1.216

:::exercise
Vì sao nên kết hợp ML-KEM với X25519, dù X25519 đằng nào cũng sẽ bị máy tính lượng tử phá?
Nghĩ đến rủi ro ngược lại.
ML-KEM còn trẻ. Nếu xuất hiện một điểm yếu cổ điển hoặc một lỗi cài đặt, X25519 vẫn bảo vệ trước kẻ tấn công ngày nay. Nếu máy tính lượng tử xuất hiện, ML-KEM bảo vệ. Chi phí thêm 64 byte và vài micro giây là nhỏ.

## Chữ ký từ hàm băm | hashsignatures | Signatures from hashes | Proved here

Nếu tin SHA-256, bạn có thể dựng chữ ký từ nó mà không cần giả thiết nào khác. Đây là loại mật mã hậu lượng tử thận trọng nhất, và ý tưởng của nó gói gọn trong mười dòng.

### Chữ ký một lần của Lamport

Để ký **một bit**, chọn hai số ngẫu nhiên $x_0,x_1$ và công bố $y_0=H(x_0)$ và $y_1=H(x_1)$. Để ký bit $b$, hãy tiết lộ $x_b$. Ai cũng kiểm tra được $H(x_b)=y_b$. Không ai ký được bit kia, vì việc đó đòi hỏi đảo ngược $H$.

Với giá trị băm 256 bit của một thông điệp, dùng 256 cặp.

```python
import hashlib, secrets
H = lambda x: hashlib.sha256(x).digest()
bits = lambda m: [H(m)[i // 8] >> (i % 8) & 1 for i in range(256)]

sk = [[secrets.token_bytes(32), secrets.token_bytes(32)] for _ in range(256)]
pk = [[H(a), H(b)] for a, b in sk]

def sign(m): return [pair[b] for pair, b in zip(sk, bits(m))]
def verify(m, sig): return all(H(x) == pair[b] for x, pair, b in zip(sig, pk, bits(m)))

sig = sign(b"hello")
print(verify(b"hello", sig), verify(b"hullo", sig), len(sig) * 32)  # True False 8192
```

:::warning Một lần nghĩa là một lần
Hai chữ ký làm lộ cả hai số ở mọi chỗ mà các giá trị băm khác nhau, tức khoảng một nửa số vị trí. Khi đó kẻ tấn công có thể ghép chúng thành chữ ký cho các thông điệp khác.

### Cây Merkle

Làm sao đi từ một chữ ký đến nhiều chữ ký? Tạo $2^h$ khóa dùng một lần rồi băm chúng theo từng cặp lên đến một gốc duy nhất. Gốc là khóa công khai.

```lab
merkle
```

:::theorem
Chứng minh một lá thuộc về một cây có $2^h$ lá cần $h$ giá trị băm. Ai chứng minh được một lá sai thì đã tìm ra một va chạm của $H$.

:::proof
Từ lá, tính ngược lên với $h$ nút anh em. Nếu một lá khác dẫn đến cùng một gốc, hãy so hai phép tính từ trên xuống. Ở gốc, các đầu ra bằng nhau. Ở một tầng nào đó, các đầu ra vẫn bằng nhau còn các đầu vào lần đầu khác nhau. Đó là một va chạm.

Với một triệu lá, 20 giá trị băm là đủ. Git, [Certificate Transparency](#revocation) và blockchain dùng cùng loại cây này.

### Các tiêu chuẩn

| Hệ | Trạng thái | Chữ ký | Công dụng |
|---|---|---|---|
| **LMS, XMSS** (SP 800-208) | Phải nhớ khóa nào đã dùng | 1 đến 5 KB | Firmware, HSM |
| **SLH-DSA** (FIPS 205, trước là SPHINCS+) | Không có. Chọn trong số khóa nhiều đến mức lặp lại cũng vô hại | 7.856 đến 49.856 byte | Dùng chung, khi kích thước không quan trọng |

Với LMS, khôi phục một bản sao lưu là nguy hiểm: bộ đếm nhảy lùi và một khóa dùng một lần bị dùng hai lần.

:::check
Một cây Merkle có 1.024 lá. Một chứng minh thành viên chứa bao nhiêu giá trị băm?
$1024=2^{10}$.
10
10

:::exercise
Khóa công khai Lamport cho 256 bit có 512 giá trị băm dài 32 byte. Làm sao giảm nó còn 32 byte?
Công bố một thứ cam kết cho tất cả chúng.
Chỉ công bố giá trị băm của cả 512 giá trị. Khi đó chữ ký phải chứa, cho mỗi vị trí, số được tiết lộ **và** giá trị băm của số không tiết lộ, để người kiểm tra tính lại được giá trị băm tổng. Khóa công khai co lại còn chữ ký tăng gấp đôi lên 16 KB.

## ML-DSA: chữ ký mới | mldsa | ML-DSA: the new signature | Standard

ML-DSA là chữ ký hậu lượng tử đa dụng, FIPS 204, trước đây gọi là Dilithium. Nó là một [chứng minh Schnorr](#zeroknowledge) với lưới.

### Ý tưởng

Khóa riêng gồm các vectơ $\mathbf s_1,\mathbf s_2$ có phần tử nhỏ. Khóa công khai là $\mathbf A$ và $\mathbf t=\mathbf A\mathbf s_1+\mathbf s_2$. Để ký:

1. Chọn một $\mathbf y$ ngẫu nhiên, nhỏ vừa phải, và tính $\mathbf w=\mathbf A\mathbf y$, đã làm tròn.
2. Thử thách là $c=H(\mathbf w,\text{thông điệp})$, như trong phép biến đổi Fiat–Shamir.
3. Câu trả lời là $\mathbf z=\mathbf y+c\,\mathbf s_1$.
4. Nếu $\mathbf z$ quá lớn ở bất kỳ vị trí nào, **bỏ hết và làm lại từ đầu**.

Người kiểm tra xác nhận rằng $\mathbf z$ nhỏ và $\mathbf A\mathbf z-c\,\mathbf t$ cho cùng $\mathbf w$ đã làm tròn. Điều đó đúng vì

$$\mathbf A\mathbf z-c\,\mathbf t=\mathbf A\mathbf y-c\,\mathbf s_2\approx\mathbf A\mathbf y.$$

### Vì sao phải làm lại?

Không có bước 4, $\mathbf z$ sẽ hơi lệch về phía $c\,\mathbf s_1$, và hàng nghìn chữ ký sẽ dần làm lộ khóa. **Lấy mẫu loại bỏ** chỉ giữ lại những câu trả lời có phân phối không phụ thuộc vào khóa. Một chữ ký trung bình cần khoảng 4 đến 5 lần thử và vẫn xong trong một phần nhỏ của mili giây.

### Kích thước

| | Khóa công khai | Chữ ký | An toàn tương đương |
|---|---|---|---|
| ML-DSA-44 | 1.312 | 2.420 | Va chạm SHA-256 |
| ML-DSA-65 | 1.952 | 3.309 | AES-192 |
| ML-DSA-87 | 2.592 | 4.627 | AES-256 |
| Ed25519 để so sánh | 32 | 64 | Bị Shor phá |

Một kết nối TLS thường chở nhiều chữ ký: mỗi chứng chỉ một chữ ký, hai từ các nhật ký và một cho cuộc bắt tay. Với ML-DSA-44, chúng nhanh chóng thêm hơn 10 kilobyte. Đây là lý do chính khiến [chứng chỉ hậu lượng tử](#pqcerts) mất nhiều thời gian hơn trao đổi khóa.

Trong thư mục riêng trống, tạo chứng chỉ tự ký dùng một lần. Lệnh cuối chỉ định tin cậy tệp này và kiểm tra chữ ký tự ký. Kết quả chỉ xác nhận khả năng tương thích cục bộ. Xóa tệp thử nghiệm sau khi xong.

```bash
# OpenSSL 3.5 trở lên
umask 077
openssl genpkey -algorithm ML-DSA-65 -out pq.key
openssl req -x509 -new -key pq.key -days 90 -subj "/CN=pq.example.test" -out pq.crt
openssl x509 -in pq.crt -noout -text | head -20
openssl verify -check_ss_sig -CAfile pq.crt pq.crt
```

### Thành viên thứ ba: FN-DSA

FN-DSA (Falcon) có chữ ký chỉ khoảng 666 byte. Khi ký, nó cần phép tính dấu phẩy động chính xác, vốn khó thực hiện mà không có [kênh kề](#sidechannels). Tiêu chuẩn của nó, FIPS 206, chưa được công bố dưới dạng bản thảo công khai tính đến tháng 12 năm 2026.

:::check
Một khóa công khai ML-DSA-44 và một chữ ký gộp lại chiếm bao nhiêu byte?
Cộng hai số trong bảng.
$1312+2420=3732$.
3732|3.732

:::exercise
Một kết nối chở 5 chữ ký và 2 khóa công khai. So sánh Ed25519 và ML-DSA-44.
Nhân rồi cộng.
Ed25519: $5\cdot64+2\cdot32=384$ byte. ML-DSA-44: $5\cdot2420+2\cdot1312=14724$ byte. Nhiều gấp khoảng 38 lần và không còn vừa trong đợt gửi đầu tiên của TCP, nên một số kết nối tốn thêm một lượt đi về.

## Mã sửa lỗi, đồng nguồn và phần còn lại | otherpqc | Codes, isogenies and the rest | Current

Đặt cược mọi thứ vào lưới là thiếu khôn ngoan. Bài này cho thấy các phương án khác, và cả cách những hệ đầy hứa hẹn thất bại.

### Năm họ

| Họ | Bài toán khó | Ví dụ | Đặc điểm |
|---|---|---|---|
| Lưới | [LWE](#lwe), vectơ ngắn | ML-KEM, ML-DSA, FN-DSA, FrodoKEM | Nhanh, kích thước vừa phải |
| Mã sửa lỗi | Giải mã một mã tuyến tính ngẫu nhiên | Classic McEliece, HQC | Lâu đời và đáng tin. Khóa lớn |
| Hàm băm | Đảo ngược hàm băm | SLH-DSA, LMS, XMSS | Chỉ có chữ ký. Thận trọng nhất |
| Đa biến | Hệ phương trình bậc hai | UOV, MAYO | Chữ ký tí hon, khóa lớn, đã vài lần bị phá |
| Đồng nguồn | Đường đi giữa các đường cong elliptic | SQIsign | Rất nhỏ, chậm. SIKE đã bị phá |

### Mã sửa lỗi

Mã sửa lỗi thêm phần dư thừa để người nhận sửa được lỗi truyền. Với một mã tuyến tính ngẫu nhiên, việc sửa rất khó. Năm 1978, Robert McEliece giấu một mã sửa được sau một mã trông như ngẫu nhiên. Người gửi cố ý thêm lỗi:

$$c=mG+e.$$

Chỉ chủ khóa biết cấu trúc ẩn và gỡ được $e$. Sau hơn 45 năm, chưa ai tìm được cuộc tấn công tốt hơn về căn bản. Bản mã dài khoảng 100 đến 200 byte, nhưng khóa công khai từ 260 KB đến 1,3 MB. **HQC** có khóa vài kilobyte. NIST chọn nó vào tháng 3 năm 2025 làm KEM thứ hai bên cạnh ML-KEM, và tiêu chuẩn của nó vẫn đang được soạn.

### Bài học từ những thất bại

- **SIKE** đã vào đến vòng thứ tư của cuộc thi NIST. Năm 2022, Wouter Castryck và Thomas Decru phá nó bằng một định lý toán học từ năm 1997, trong khoảng một giờ trên một nhân xử lý.
- **Rainbow**, một hệ vào chung kết, sụp đổ cùng năm đó trong một ngày cuối tuần trên máy tính xách tay.
- **HAWK**, một chữ ký dựa trên lưới ở vòng thứ ba của cuộc thi chữ ký bổ sung, đã được rút lại vào tháng 7 năm 2026 sau một cuộc tấn công mà một mô hình ngôn ngữ đã góp phần tìm ra.

Không cuộc tấn công nào trong số này dùng máy tính lượng tử. Các hệ mới phải trải qua nhiều năm thẩm định, và vì thế khi chuyển đổi người ta kết hợp cũ với mới, và phần mềm phải đổi được thuật toán thật nhanh.

### FrodoKEM

FrodoKEM dùng LWE thuần, không có cấu trúc đa thức. Khóa công khai và bản mã mỗi thứ khoảng 10 đến 20 KB. BSI của Đức khuyên dùng nó như một lựa chọn thận trọng. Các [kết quả năm 2026](#lwe) về lưới có cấu trúc làm nó đáng quan tâm hơn.

:::check
Họ nào có chữ ký nhưng không có trao đổi khóa?
Xem bảng.
Họ dựa trên hàm băm.
hàm băm|băm|ham bam|hash|hashes

:::exercise
Hệ thống sao lưu của bạn mã hóa các kho lưu trữ để giữ 30 năm. Kích thước khóa công khai không quan trọng, vì khóa chỉ lưu một lần. Bạn sẽ cân nhắc KEM nào, và kết hợp với gì?
Tìm các hệ lâu đời, được nghiên cứu kỹ, và phòng hờ.
Classic McEliece rất hợp: khóa lớn, bản mã nhỏ, lịch sử dài. Kết hợp nó với ML-KEM-1024 hoặc X25519, để muốn phá phải phá cả hai. Mã hóa chính dữ liệu bằng AES-256.
