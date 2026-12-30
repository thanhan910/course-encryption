# 13. Mật mã hậu lượng tử | Những câu đố mà chưa có phương pháp lượng tử nào được biết giải nhanh được, và những ổ khóa làm từ chúng

## Lưới | lattices | Lattices | Established

[Thuật toán Shor](#shor) lắng nghe một nhịp. Nếu muốn có những ổ khóa đứng vững trước máy tính lượng tử, ta cần một câu đố không có nhịp. Câu đố thành công nhất đến nay trông khá vô hại: một mẫu hình gồm các chấm.

### Một thị trấn chỉ cho phép hai kiểu bước

Hãy tưởng tượng một thị trấn có đèn đường xếp theo ô lưới. Bạn đang ở cột đèn $(0,0)$. Có một quy định lạ: bạn chỉ được đi theo hai bước cố định, bao nhiêu lần cũng được, tới hoặc lui.

Giả sử hai bước là $(2,0)$, sang phải hai cột, và $(1,1)$, đi chéo. Bạn đến được những cột đèn nào? Ví dụ $(3,1)$: mỗi bước một lần. Nhưng không bao giờ đến được $(1,0)$, dù cố thế nào.

:::definition Lưới
Mọi điểm mà bạn đến được từ gốc tọa độ bằng những số nguyên lần các bước đã cho. Các bước đó gọi là một **cơ sở**. Viết bằng ký hiệu: mọi $z_1b_1+z_2b_2$ với các số nguyên $z_1$ và $z_2$.

### Cùng những chấm đó, bước tốt và bước tồi

Một lưới có thể được mô tả theo nhiều cách. Lấy các bước $(1,0)$ và $(0,1)$: một sang phải, một lên trên. Với chúng, bạn đến được mọi cột đèn.

Giờ lấy $(3,2)$ và $(4,3)$. Với hai bước này bạn cũng đến được mọi cột đèn! Ví dụ $3\cdot(3,2)-2\cdot(4,3)=(1,0)$. Các chấm vẫn vậy. Nhưng hãy thử dùng các bước này đi đến cột đèn ngay bên cạnh. Bạn đi ba bước dài về một hướng, rồi hai bước quay lại gần như theo hướng ngược hẳn.

Bước tốt thì ngắn và vuông góc với nhau. Bước tồi thì dài và chỉ gần như cùng một hướng.

### Câu đố

Tôi thả một đồng xu ở đâu đó giữa các cột đèn. **Cột đèn nào gần nhất?**

Với các bước tốt thì dễ: sang phải chừng này, lên trên chừng kia, rồi làm tròn. Với các bước tồi, làm tròn sẽ cho kết quả sai. Một sai lệch nhỏ bị nhân lên bởi một bước dài.

```lab
lattice
```

Dấu nhân đỏ là đồng xu. Vòng xanh lá là đáp án khi dùng bước tốt, vòng cam là đáp án khi dùng bước tồi. Hãy đặt độ lệch là 0 rồi tăng lên. Sau đó di chuyển đích.

Trong hình này, bạn nhìn bằng mắt là thấy lời giải, vì nó phẳng. Giờ hãy tưởng tượng không phải 2 hướng mà là 500. Không ai vẽ được nữa, và mọi phương pháp đã biết đều mất thời gian lâu không tưởng nổi. Ở đây máy tính lượng tử cũng không biết mẹo nào.

### Từ đó làm ra ổ khóa

Bob giữ các bước **tốt** cho riêng mình. Đó là khóa riêng của Bob. Bob công bố các bước **tồi** của cùng lưới đó. Đó là khóa công khai. Ai cũng đặt được các chấm, nhưng chỉ Bob tìm nhanh được chấm gần nhất.

Ý tưởng là như vậy. Các phương pháp ngày nay thực hiện nó hơi khác một chút, như [bài sau](#lwe) sẽ cho thấy.

### Dọn dẹp các bước tồi

Trong hai chiều, bạn có thể làm ra bước tốt từ bước tồi: lấy bước dài trừ bước ngắn bao nhiêu lần tùy vừa, rồi lặp lại. Đó là [thuật toán Euclid](#euclid) với những mũi tên.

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

Cũng có những phiên bản cho nhiều chiều, tên là LLL và BKZ. Với 500 chiều, hoặc chúng chỉ tìm được những bước tốt *vừa phải*, hoặc chúng chạy gần như vô tận. BKZ cần bao lâu chính là thước đo độ an toàn của các phương pháp này.

:::check
Hai bước là $(2,0)$ và $(1,1)$. Bạn có đến được cột đèn $(1,0)$ không? Trả lời có hoặc không.
Để ở độ cao 0, tính đến cuối cùng bạn không được dùng bước chéo lần nào.
Không. Khi đó chỉ còn những bước sang phải hai cột, và chúng không bao giờ dẫn đến 1.
không|khong|no

:::exercise
Hãy chỉ ra rằng với các bước $(3,2)$ và $(4,3)$ bạn cũng đến được $(0,1)$.
Thử 3 lần bước này và 4 lần bước kia, một trong hai đi lùi.
$3\cdot(4,3)-4\cdot(3,2)=(12-12,\ 9-8)=(0,1)$. Vậy bạn đi được một cột lên trên và, như đã chỉ ra ở trên, một cột sang phải. Với hai điều đó, bạn đến được khắp nơi. Cả hai cặp bước mô tả cùng một lưới.

## Học với sai số | lwe | Learning with errors | Established

Ở trường, bạn đã giải những phương trình như $3x+2y=16$ và $x+4y=22$. Hai phương trình, hai ẩn, hai phút là xong. Máy tính làm việc đó với một nghìn ẩn trong một giây.

Giờ thêm một phiền toái nhỏ: có người đã cộng một sai số tí hon vào mỗi kết quả, lúc thì $+1$, lúc thì $-1$, lúc thì không gì cả. Bạn không biết ở đâu. Bỗng nhiên bài toán gần như không thể giải. Khi giải, bạn cộng trừ các phương trình hết lần này đến lần khác, và các sai số dồn lại cho đến khi tất cả chỉ còn là nhiễu.

Phiền toái nhỏ này gánh phần lớn mật mã hậu lượng tử.

:::definition Học với sai số (LWE)
Có một danh sách số bí mật $s$. Bạn thấy nhiều danh sách ngẫu nhiên $a$, và với mỗi danh sách là giá trị $b=a\cdot s+e$ trên đồng hồ $q$, trong đó $e$ là một sai số ngẫu nhiên nhỏ. Hãy tìm $s$.

### Mã hóa một bit, bằng tay

Năm 2005, Oded Regev biến điều này thành cách mã hóa. Ta lấy đồng hồ 97. Cho gọn, bí mật của Bob chỉ là một con số, $s=5$. (Trong thực tế nó là danh sách hàng trăm số. Một con số thì đoán ra được.)

**Khóa công khai của Bob.** Bob chọn các số ngẫu nhiên $a$, nhân với 5 rồi cộng một sai số nhỏ:

| $a$ | $5a$ trên đồng hồ 97 | Sai số | $b$ (công khai) |
|---|---|---|---|
| 20 | 3 | +1 | 4 |
| 33 | 68 | −1 | 67 |
| 50 | 56 | +1 | 57 |

Bob công bố các cặp $(20,4)$, $(33,67)$, $(50,57)$.

**Alice mã hóa số 1.** Alice chọn ngẫu nhiên vài cặp, giả sử cặp thứ nhất và thứ ba, rồi cộng chúng lại: $20+50=70$ và $4+57=61$. Để gửi số 1, Alice cộng thêm nửa chiếc đồng hồ, tức 48, vào số thứ hai: $61+48=109$, còn dư 12. Alice gửi $(70,\,12)$. Nếu là số 0 thì Alice đã gửi $(70,\,61)$.

**Bob giải mã.** Bob lấy số thứ hai trừ 5 lần số thứ nhất: $12-350=-338$. Trên đồng hồ 97, đó là **50**. Nghĩa là gì? Nếu không có sai số, với số 1 sẽ còn lại đúng 48, và với số 0 còn lại đúng 0. 50 gần 48. Vậy đó là số 1.

Với $(70,61)$, Bob sẽ được $61-350=-289$, tức là 2 trên đồng hồ. Gần 0, vậy là số 0.

Các sai số chỉ làm phiền Bob một chút, vì Bob biết $s$. Với Eve, chúng là bức tường.

```lab
lwe
```

Nửa trên của vòng tròn được đọc là 0, nửa dưới là 1. Hãy tăng nhiễu và xem mũi tên lệch đi. Đến một lúc nó đổ sang nửa sai. Vậy các sai số phải đủ lớn để chặn Eve và đủ nhỏ để Bob còn đọc được. Giới hạn nằm ở một phần tư chiếc đồng hồ, $q/4$.

Cũng việc đó với bí mật gồm 16 con số và cả một thông điệp:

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

### Chuyện này liên quan gì đến lưới?

Mọi giá trị $a\cdot s$ không có sai số tạo thành một [lưới](#lattices). Các sai số đẩy điểm lệch khỏi đó một chút. Tìm $s$ nghĩa là tìm chấm gần nhất. Đó là đồng xu giữa các cột đèn, trong hàng trăm chiều. Regev còn chứng minh được: ai giải được những bài toán ngẫu nhiên như vậy thì cũng giải được những trường hợp khó nhất của một câu đố về lưới. RSA không có gì sánh được với điều đó.

### Làm cho nhỏ lại

Một bảng có hàng trăm dòng và cột thì lớn, đến hàng trăm kilobyte. Vì vậy trong thực tế, bảng được dựng từ vài dòng theo một quy luật đều đặn. Nhờ đó khóa chỉ còn khoảng một kilobyte. Cái giá: quy luật đó là thứ mà một ngày nào đó kẻ tấn công có thể lợi dụng được.

:::claim Kết quả mới, tháng 11 năm 2026
Anthropic công bố một thuật toán lượng tử cho một số bài toán có loại quy luật này. Một nhóm thẩm định gồm 21 chuyên gia gọi công sức cần cho các kích thước đang dùng là "cỡ thiên hà", lớn hơn nhiều so với các cách tấn công đã biết trước đó. NIST và NCSC của Anh vẫn tiếp tục khuyên dùng ML-KEM và ML-DSA. Kết quả này không liên quan đến LWE không có quy luật.

:::check
Trên đồng hồ $q=97$, tổng các sai số được phép lớn nhất là bao nhiêu, tính theo số nguyên, để vẫn dưới $q/4$?
$97/4=24.25$.
Nhiều nhất là 24.
24

:::exercise
Bob nhận được $(83,\,27)$. Bí mật vẫn là 5. Alice đã gửi bit nào?
$5\cdot83=415$.
$27-415=-388$, và $-388+4\cdot97=0$. Số này gần 0, nên bit là 0. (Alice đã chọn cặp thứ hai và thứ ba: $33+50=83$ và $67+57=124$, còn dư 27. Các sai số $-1$ và $+1$ đã triệt tiêu nhau.)

## ML-KEM: trao đổi khóa mới | mlkem | ML-KEM: the new key exchange | Standard

Rất có thể bạn đang dùng mật mã hậu lượng tử rồi mà không nhận ra. Nếu trình duyệt của bạn mới và trang web lớn thì nhiều khả năng kết nối bắt đầu bằng **ML-KEM**. Đó là phương pháp mới để thống nhất một khóa. Trong cuộc thi, nó mang tên Kyber. Từ tháng 8 năm 2024, nó là tiêu chuẩn Mỹ, FIPS 203.

### Bạn đã biết phần bên trong

Nó là [mã hóa bằng sai số](#lwe) trong bài trước, chỉ là lớn hơn. Khóa công khai của Bob gồm những con số có sai số nhỏ. Alice không dùng nó để mã hóa một thông điệp mà để mã hóa 256 bit ngẫu nhiên. Từ đó cả hai tạo ra khóa AES. Nói theo ngôn ngữ của [bài mã hóa lai](#hybrid): Alice *đóng gói* một khóa, Bob *mở gói* nó.

```mermaid
sequenceDiagram
  participant A as Alice
  participant B as Bob
  B->>A: khóa công khai
  A->>A: chọn 256 bit ngẫu nhiên, mã hóa chúng
  A->>B: gói
  B->>B: giải mã 256 bit đó
  Note over A,B: giờ cả hai có cùng khóa
```

Cách tính có một điểm khác. Đồng hồ là $q=3329$. Thay cho từng con số riêng lẻ, nó dùng những gói 256 số được nhân với nhau trong một lượt. Nhờ vậy nó nhanh ngang X25519.

### Một cái bẫy đã được bịt

Eve có thể gửi cho Bob những gói bị sửa đi một chút rồi xem máy của Bob có kêu lỗi không. Từ nhiều câu trả lời như vậy, Eve có thể tính ra bí mật. Đó cũng là ý tưởng của [padding oracle](#modes). Vì vậy Bob mã hóa kết quả *một lần nữa* rồi so với thứ mình nhận được. Nếu có gì khác, Bob không báo lỗi. Bob cứ tiếp tục với một khóa ngẫu nhiên. Eve không biết thêm được gì.

### Cái giá: các gói lớn hơn

| Byte | Khóa công khai | Gói |
|---|---|---|
| X25519, để so sánh | 32 | 32 |
| ML-KEM-512 | 800 | 768 |
| ML-KEM-768 | 1.184 | 1.088 |
| ML-KEM-1024 | 1.568 | 1.568 |

Con số trong tên cho biết kích cỡ. 768 là lựa chọn thông thường.

```lab
sizes
```

Hãy chuyển thí nghiệm từ trao đổi khóa sang chữ ký. Bạn sẽ thấy vấn đề thật sự nằm ở đó.

### Vừa đeo thắt lưng vừa đeo dây đai

ML-KEM còn trẻ. Nếu năm sau có người tìm ra điểm yếu thì sao? Vì vậy người ta không chỉ dựa vào nó. Họ làm **cả hai** cùng lúc, X25519 và ML-KEM, rồi trộn hai bí mật:

$$\text{khóa}=\text{HKDF}(\text{bí mật ML-KEM}\ \|\ \text{bí mật X25519})$$

Eve sẽ phải phá cả hai. Trong trình duyệt, hỗn hợp này mang tên **X25519MLKEM768**. [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html) mô tả nó cho TLS.

Bạn tự xem được trong Chrome: mở công cụ dành cho nhà phát triển bằng F12, rồi vào Privacy and security (trước đây là Security). Ở đó có ghi phép trao đổi khóa đang dùng.

### Thử trên máy chủ của chính bạn

Nếu bạn còn giữ thư mục từ [bài về CA](#ownca) và có OpenSSL 3.5 trở lên, hãy chạy lại máy chủ ở bước 4. Trong cửa sổ thứ hai:

```bash
openssl s_client -connect 127.0.0.1:8443 -servername localhost -tls1_3 \
  -CAfile root.crt -verify_hostname localhost -verify_return_error \
  -groups X25519MLKEM768 -brief </dev/null
```

`-groups` đòi đúng hỗn hợp mới này. Nếu kết nối được thiết lập với `Verification: OK`, bạn vừa thực hiện một lần trao đổi khóa hậu lượng tử. Chứng chỉ vẫn được ký bằng đường cong elliptic như trước. Hai việc này độc lập với nhau, và có lý do chính đáng: [trao đổi khóa là việc gấp hơn](#threat).

:::check
Với X25519MLKEM768, trình duyệt của Alice gửi bao nhiêu byte, chỉ tính hai khóa công khai?
Xem trong bảng rồi cộng lại.
$1184+32=1216$ byte.
1216

:::exercise
"Đằng nào máy tính lượng tử cũng phá X25519. Vậy bỏ nó đi cũng được." Bạn trả lời thế nào?
Có hai mối nguy khác nhau nào?
Hôm nay chưa có máy tính lượng tử, nhưng có khả năng ai đó tìm ra lỗi trong ML-KEM còn trẻ hoặc trong một chương trình thực hiện nó. X25519 bảo vệ khỏi điều đó. Sau này, khi có máy tính lượng tử, ML-KEM bảo vệ. Cùng nhau, chúng che được cả hai, mà tổng cộng chỉ tốn thêm 64 byte.

## Chữ ký từ hàm băm | hashsignatures | Signatures from hashes | Proved here

Lưới là một ý tưởng mới. Có loại chữ ký nào hoàn toàn không cần thứ gì mới, chỉ cần thứ mà mọi người đã tin suốt nhiều thập kỷ không? Có. Một [hàm băm](#hashes) là đủ. Ý tưởng đơn giản đến mức bạn làm được bằng phong bì.

### Hai phong bì dán kín

Ngày mai Bob muốn báo cho Alice biết cuộc họp có diễn ra không: có hay không. Alice phải chắc chắn rằng câu trả lời đến từ Bob.

Hôm nay Bob nghĩ ra hai số ngẫu nhiên bí mật, một cho "có" và một cho "không". Bob công bố *dấu vân tay* của cả hai. Ngày mai, nếu là "có", Bob tiết lộ con số "có". Alice tính dấu vân tay của nó rồi so. Nó khớp, vậy tin đến từ Bob. Không ai khác biết được con số này, vì [không ai tính ngược từ dấu vân tay được](#hashes).

Đó là chữ ký cho một bit. Với cả một thông điệp, Bob lấy dấu vân tay của nó, 256 bit, và chuẩn bị cho mỗi bit một cặp số. Leslie Lamport mô tả cách này năm 1979.

```python
import hashlib, secrets
H = lambda x: hashlib.sha256(x).digest()
bits = lambda m: [H(m)[i // 8] >> (i % 8) & 1 for i in range(256)]

private = [[secrets.token_bytes(32), secrets.token_bytes(32)] for _ in range(256)]
public = [[H(a), H(b)] for a, b in private]

def sign(m): return [pair[b] for pair, b in zip(private, bits(m))]
def verify(m, sig): return all(H(x) == pair[b] for x, pair, b in zip(sig, public, bits(m)))

sig = sign(b"hello")
print(verify(b"hello", sig), verify(b"hullo", sig), len(sig) * 32)  # True False 8192
```

:::warning Chỉ một lần!
Nếu Bob ký thông điệp thứ hai bằng cùng khóa đó, Bob tiết lộ *cả hai* con số ở mọi chỗ mà các bit khác nhau. Khi đó Eve kết hợp chúng tùy ý và ký được những thông điệp của mình.

### Nhiều chữ ký, một khóa: cây băm

Một khóa chỉ dùng cho một chữ ký thì bất tiện. Ralph Merkle có lời giải. Bob chuẩn bị, giả sử, 8 khóa dùng một lần. Bob lấy dấu vân tay của chúng rồi băm chung từng cặp: 8 thành 4, 4 thành 2, 2 thành 1. Cái ở trên cùng gọi là **gốc**. Bob chỉ công bố nó, vỏn vẹn 32 byte.

```lab
merkle
```

Làm sao Alice biết khóa số 5 thuộc về cây đó? Bob đưa cho Alice ba nút láng giềng màu xanh. Alice băm khóa 5 cùng với láng giềng thứ nhất, băm kết quả với láng giềng thứ hai, rồi với láng giềng thứ ba. Nếu ở trên cùng ra đúng gốc thì mọi thứ đúng. Giờ hãy chuyển dữ liệu sang trạng thái đã bị sửa và xem mọi thứ phía trên thay đổi ra sao.

Với 8 lá, 3 láng giềng là đủ. Với một triệu lá, 20 là đủ, vì $2^{20}\approx10^6$.

:::theorem
Với $2^h$ lá, một bằng chứng chỉ cần $h$ giá trị băm. Ai làm cho một chiếc lá sai được chấp nhận thì đã tìm ra hai đầu vào có cùng giá trị băm.

:::proof
Hãy so phép tính cho chiếc lá đúng với phép tính cho chiếc lá sai. Ở trên cùng, cả hai cho cùng một gốc. Ở dưới cùng, chúng bắt đầu khác nhau. Vậy ở đâu đó trên đường đi lên, những đầu vào khác nhau đã cho cùng một đầu ra. Đó đúng là một va chạm của hàm băm, mà không ai tìm được va chạm.

Bạn gặp những cây như vậy trong [nhật ký chứng chỉ](#revocation), trong Git và trong tiền kỹ thuật số.

### Các phương pháp hoàn chỉnh

| Tên | Điểm vướng | Chữ ký |
|---|---|---|
| LMS, XMSS | Phải nhớ những khóa nào đã dùng | 1 đến 5 kilobyte |
| **SLH-DSA** | Không phải nhớ gì, nhưng lớn và chậm | 7.856 đến 49.856 byte |

Với LMS, khôi phục một bản sao lưu là việc nguy hiểm. Bộ đếm nhảy lùi, và một khóa dùng một lần bị dùng hai lần. SLH-DSA (trước đây là SPHINCS+) tránh điều đó bằng một số lượng khóa khổng lồ mà nó chọn ngẫu nhiên từ đó.

Vì chỉ dựa vào hàm băm, SLH-DSA được coi là lựa chọn thận trọng nhất. Nó hợp với những nơi hiếm khi ký và chữ ký phải đứng vững lâu dài, chẳng hạn phần mềm của một vệ tinh.

:::check
Một cây băm có 1.024 lá. Một bằng chứng cần bao nhiêu láng giềng?
$1024=2^{10}$.
Mười, mỗi tầng một cái.
10

:::exercise
Khóa công khai của Lamport gồm $2\cdot256=512$ dấu vân tay, mỗi cái 32 byte, tức 16 kilobyte. Bob chỉ muốn công bố 32 byte. Làm thế nào?
Bạn làm gì với một thứ dài mà muốn nó ngắn lại?
Bob băm cả 512 cái và chỉ công bố một giá trị băm đó. Đổi lại, với mỗi bit, chữ ký phải chứa con số được tiết lộ *và* dấu vân tay của con số không được tiết lộ. Khi đó Alice lại có đủ 512 cái và tính lại được giá trị băm. Khóa công khai thì ngắn, còn chữ ký dài gấp đôi.

## ML-DSA: chữ ký mới | mldsa | ML-DSA: the new signature | Standard

Cho việc dùng hằng ngày, chữ ký từ hàm băm quá lớn. **ML-DSA** được định sẵn để thay thế chung cho ECDSA và RSA. Trước đây nó mang tên Dilithium và là tiêu chuẩn từ tháng 8 năm 2024 (FIPS 204). Nó kết hợp hai ý tưởng bạn đã biết: [cách chứng minh của Peggy](#zeroknowledge) và [các phương trình có sai số](#lwe).

### Lại gặp Peggy

Hãy nhớ lại: Peggy biết một bí mật $x$. Peggy chọn số ngẫu nhiên $r$, nhận thử thách $c$ và trả lời bằng $s=r+c\cdot x$. Số ngẫu nhiên che phủ bí mật. Nếu thử thách đến từ [giá trị băm của thông điệp](#zeroknowledge) thì đó là một chữ ký.

ML-DSA làm y như vậy, chỉ là với những danh sách số *nhỏ* thay cho lũy thừa trên đồng hồ:

$$z=y+c\cdot s$$

Ở đây $s$ là bí mật, $y$ là một lớp che ngẫu nhiên mới, $c$ là thử thách và $z$ là câu trả lời. Ai cũng dùng được khóa công khai để kiểm tra $z$ có khớp không. Và $z$ phải *nhỏ*. Không có bí mật thì không ai tìm được một câu trả lời nhỏ mà khớp. Đó là một câu đố về lưới.

### Chỗ rò rỉ trong lớp che

Ở đây có một vấn đề mới, vì những con số nhỏ không quay vòng trên đồng hồ. Một ví dụ cho thấy điều đó.

Bí mật là một số từ 0 đến 3. Lớp che là một số ngẫu nhiên từ 1 đến 10. Ta công bố tổng. Nếu tổng là 13 thì ai cũng biết: bí mật là 3, vì $10+3$ là cách duy nhất. Nếu tổng là 1 thì bí mật là 0.

Nhưng trong khoảng từ 4 đến 10, bí mật *nào* cũng có thể, và có khả năng như nhau. Ví dụ với 7: $7+0$, $6+1$, $5+2$, $4+3$.

Vậy quy tắc là: **nếu tổng nằm ngoài khoảng này, hãy vứt đi và làm lại từ đầu.** Chỉ công bố những tổng không tiết lộ gì. ML-DSA làm đúng như vậy. Trung bình nó cần 4 đến 5 lần thử cho mỗi chữ ký. Bạn không nhận ra, vì tất cả chỉ mất chưa đến một phần nghìn giây.

### Giờ thì nó lớn

| Byte | Khóa công khai | Chữ ký |
|---|---|---|
| Ed25519, để so sánh | 32 | 64 |
| ML-DSA-44 | 1.312 | 2.420 |
| ML-DSA-65 | 1.952 | 3.309 |
| ML-DSA-87 | 2.592 | 4.627 |

Một chữ ký 2.420 byte thì chẳng hại gì. Nhưng một [kết nối TLS](#tls) mang nhiều chữ ký: một trên mỗi chứng chỉ, hai biên nhận từ [các nhật ký](#revocation), và chữ ký trên cuộc trò chuyện. Cộng lại dễ dàng vượt quá 10 kilobyte trước khi chữ đầu tiên của trang web đến nơi. Vì vậy việc chuyển đổi chứng chỉ [mất nhiều thời gian hơn](#pqcerts) so với trao đổi khóa.

### Tự làm một cái

Với OpenSSL 3.5 trở lên, trong một thư mục trống:

```bash
umask 077
openssl genpkey -algorithm ML-DSA-65 -out pq.key
openssl req -x509 -new -key pq.key -days 90 -subj "/CN=pq.example.test" -out pq.crt
openssl x509 -in pq.crt -noout -text | head -20
openssl verify -check_ss_sig -CAfile pq.crt pq.crt
```

Đây là một chứng chỉ thật với chữ ký hậu lượng tử. Hãy xem kết quả của dòng thứ tư: chủ thể, bên cấp, ngày tháng, tất cả đều như [bạn đã biết](#xfields). Chỉ thuật toán là mới. Trình duyệt chưa chấp nhận những chứng chỉ như vậy. Sau đó hãy xóa các tệp đi.

### Cô em nhỏ

**FN-DSA**, còn gọi là Falcon, có chữ ký chỉ khoảng 666 byte. Đổi lại, rất khó lập trình việc ký mà không [làm lộ điều gì](#sidechannels). Tính đến tháng 12 năm 2026, tiêu chuẩn của nó vẫn chưa được công bố.

:::check
Với ML-DSA-44, một khóa công khai và một chữ ký dài tổng cộng bao nhiêu byte?
Xem trong bảng.
$1312+2420=3732$ byte.
3732

:::exercise
Trong ví dụ có lớp che từ 1 đến 10 và bí mật từ 0 đến 3, tổng là 2. Vì sao không được công bố nó?
Với 2 thì những bí mật nào còn có thể?
$2+0$, $1+1$, và chỉ thế thôi. Vậy bí mật là 0 hoặc 1, chứ không phải 2 hay 3. Thế là đã lộ một nửa. Sau nhiều chữ ký, Eve sẽ biết tất cả.

## Mã sửa lỗi, đồng nguồn và phần còn lại | otherpqc | Codes, isogenies and the rest | Current

ML-KEM và ML-DSA đều dựa trên lưới. Nếu có người tìm ra điểm yếu của lưới, cả hai cùng đổ. Vì vậy người ta giữ những ý tưởng khác để dự phòng. Bài này cho thấy những ý tưởng quan trọng nhất, và cả việc một ý tưởng nhiều hứa hẹn có thể kết thúc nhanh đến mức nào.

### Cố ý mắc lỗi

Khi đường điện thoại kém, bạn nói "B như trong Bravo". Bạn truyền nhiều hơn mức cần thiết để người kia sửa được lỗi. Máy tính cũng làm vậy với **mã sửa lỗi**. Cách đơn giản nhất: gửi mỗi bit ba lần. Nếu nhận được 101 thì có lẽ ý người gửi là 1.

Những mã tốt sửa được nhiều lỗi, nhưng chỉ khi bạn biết chúng được xây như thế nào. Năm 1978, Robert McEliece làm ra một ổ khóa từ điều đó:

- Bob lấy một mã dễ sửa lỗi rồi ngụy trang để nó trông ngẫu nhiên. Bản ngụy trang được công khai.
- Alice dùng nó để mã thông điệp rồi *cố ý* thêm lỗi vào.

$$\text{bản mã}=\text{thông điệp đã được mã}+\text{các lỗi}$$

Bob biết cấu trúc và sửa được. Eve thấy một mã ngẫu nhiên có lỗi, và không ai sửa nổi thứ đó một cách hiệu quả.

Sau hơn 45 năm, chưa ai tìm ra cách tấn công nào tốt hơn về căn bản. Nhược điểm: một khóa công khai dài từ 260 kilobyte đến hơn một megabyte. Với trang web thì quá nhiều, với một kho lưu trữ thì không sao. Một họ hàng gọn hơn, **HQC**, được NIST chọn năm 2025 làm dự phòng cho ML-KEM. Tiêu chuẩn của nó còn đang được soạn.

### Năm họ trong một cái nhìn

| Họ | Câu đố | Ví dụ |
|---|---|---|
| [Lưới](#lattices) | Tìm chấm gần nhất | ML-KEM, ML-DSA, FN-DSA |
| Mã sửa lỗi | Sửa lỗi của một mã lạ | McEliece, HQC |
| [Hàm băm](#hashsignatures) | Tính ngược một giá trị băm | SLH-DSA, LMS (chỉ chữ ký) |
| Phương trình bậc hai | Giải nhiều phương trình cùng lúc | UOV, MAYO |
| Đồng nguồn | Tìm đường giữa hai đường cong | SQIsign |

### Một ý tưởng chết như thế nào

**SIKE** dùng những con đường giữa các đường cong elliptic. Khóa của nó tí hon, các chuyên gia đã nghiên cứu nó mười năm, và nó đã vào đến vòng thứ tư của cuộc thi. Mùa hè năm 2022, Wouter Castryck và Thomas Decru phát hiện rằng chỉ cần một định lý từ năm 1997 là đủ. Một nhân bộ xử lý bình thường mở được khóa trong khoảng một giờ.

**Rainbow**, vào đến chung kết trong nhóm chữ ký, đổ cùng năm đó: một cuối tuần trên máy tính xách tay.

**HAWK**, một chữ ký dựa trên lưới, bị rút lại vào tháng 7 năm 2026 sau một cách tấn công được tìm ra với sự trợ giúp của một mô hình ngôn ngữ.

Không vụ nào trong số này có máy tính lượng tử tham gia. Từ đó bạn học được ba điều:

1. **Cái mới cần thời gian.** Lòng tin đến từ nhiều năm tấn công thất bại.
2. **Dùng cũ và mới cùng nhau.** Vì vậy mới có [X25519MLKEM768](#mlkem) chứ không chỉ ML-KEM.
3. **Phải thay được.** Một chương trình mà phương pháp bị gắn chết bên trong là một cái bẫy. Bài về [chuyển đổi](#migration) nói thêm về điều này.

### Nếu muốn cẩn thận hơn nữa

**FrodoKEM** dùng [LWE](#lwe) không có quy luật đều đặn vốn giúp ML-KEM nhỏ gọn. Vậy nó vẫn sống sót nếu có người tìm ra cách lợi dụng quy luật đó. Nó tốn 10 đến 20 kilobyte cho mỗi khóa và mỗi gói. Cơ quan an ninh Đức BSI khuyên dùng nó như một lựa chọn thận trọng.

:::check
Bob gửi mỗi bit ba lần. Nhận được `110`, với nhiều nhất một lỗi. Ý Bob là bit nào?
Bit nào xuất hiện nhiều hơn?
Bit 1. Đúng ra là `111`, và bit cuối bị sai.
1

:::exercise
Bạn mã hóa một kho lưu trữ phải giữ bí mật 30 năm. Khóa công khai chỉ được lưu một lần, nên kích thước của nó không quan trọng. Bạn kết hợp những phương pháp nào?
Hãy tìm thứ gì cũ và đã được thử thách nhiều, và đừng chỉ dựa vào một họ.
McEliece rất hợp: khóa lớn, nhưng bản mã ngắn và có 45 năm kinh nghiệm. Kết hợp với ML-KEM-1024 thì hai câu đố hoàn toàn khác nhau phải cùng đổ. Bản thân kho lưu trữ được mã hóa bằng AES-256.
