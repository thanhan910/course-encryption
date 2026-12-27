# 5. Bit, máy tính và kẻ tấn công | Máy lưu gì, một cuộc tấn công tốn bao nhiêu công, và “an toàn” nghĩa là gì

## Bit, byte, hệ 16 và Base64 | bits | Bits, bytes, hex and Base64 | Established

Các hệ mã hiện đại không nhìn thấy chữ cái. Chúng nhìn thấy bit. Chứng chỉ, khóa và giá trị băm sẽ đến tay bạn dưới dạng những chuỗi dài hệ 16 hoặc Base64, nên rất đáng để tập đọc chúng cho quen.

### Từ văn bản đến bit

Một **bit** là 0 hoặc 1. Một **byte** là 8 bit, tức một số từ 0 đến 255. Văn bản trở thành byte nhờ một bảng quy ước, ngày nay gần như luôn là **UTF-8**. Chữ A là 65, hay $01000001_2$.

```lab
bits
```

### Hai cách in byte

| Cách viết | Số bit mỗi ký tự | Trông như | Gặp ở đâu |
|---|---|---|---|
| Hệ 16 | 4 | `48 c3 a9 21` | Vân tay (fingerprint), số sê-ri |
| Base64 | 6 | `SMOpIQ==` | Tệp PEM, tệp đính kèm email |

**Hệ 16** dùng các chữ số 0–9 và a–f, hai ký tự cho mỗi byte. **Base64** gom 3 byte thành 24 bit và viết thành 4 ký tự trong A–Z, a–z, 0–9, + và /. Một hoặc hai dấu `=` lấp đầy nhóm cuối. Vì vậy Base64 làm dữ liệu dài thêm một phần ba.

```python
import base64
data = "Hé!".encode("utf-8")
print(data.hex())  # 48c3a921
print(base64.b64encode(data).decode())  # SMOpIQ==
print(int("ff", 16), bin(202))  # 255 0b11001010
```

Tệp chứng chỉ thường bắt đầu bằng `MII`, và điều đó có lý do: nó mở đầu bằng các byte `30 82`, vốn mở ra một cấu trúc ASN.1 dài. Bài [DER](#der) đọc nó từng byte một.

### XOR, phép toán chủ lực

| $a$ | $b$ | $a\oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

XOR là phép cộng modulo 2 ở từng vị trí. Áp dụng cùng một giá trị hai lần sẽ khôi phục giá trị gốc. Nếu một đầu vào là bit ngẫu nhiên đều, đầu ra cũng ngẫu nhiên đều, bất kể đầu vào kia là gì. Vì thế các hệ mã trộn khóa vào bằng XOR.

:::check
Byte 2f là số thập phân nào?
Hai chữ số hệ 16: chữ số đầu đếm số lần mười sáu.
$2\cdot16+15=47$.
47

:::exercise
Một khóa 32 byte được viết ở hệ 16 và ở Base64. Mỗi chuỗi dài bao nhiêu?
Hệ 16 dùng 2 ký tự cho mỗi byte. Base64 dùng 4 ký tự cho mỗi nhóm 3 byte, kể cả nhóm chưa đủ.
Hệ 16 cho 64 ký tự. Với Base64, 32 byte tạo thành 11 nhóm, nên có 44 ký tự, ký tự cuối là một dấu `=`.

## Bao nhiêu phép tính là quá nhiều | complexity | How much work is too much? | Established

Một hệ mã không phải là “không thể phá”. Nó chỉ quá tốn kém để phá. Bài này biến cụm từ đó thành con số.

:::definition Mức an toàn
Một hệ có **$n$ bit an toàn** nếu cuộc tấn công tốt nhất đã biết cần khoảng $2^n$ phép toán cơ bản.

### Số mũ đánh lừa trực giác

Mỗi bit thêm vào làm công việc tăng gấp đôi. Dò một khóa 128 bit không lâu gấp hai lần khóa 64 bit. Nó lâu gấp $2^{64}$ lần.

```lab
keyspace
```

| Khối lượng công việc | So sánh |
|---|---|
| $2^{40}$ | Một máy tính xách tay, vài phút |
| $2^{56}$ | DES. Bị phá năm 1998 bởi một máy chuyên dụng trong 56 giờ |
| $2^{80}$ | Từng được coi là an toàn, nay nằm trong tầm các tổ chức rất lớn |
| $2^{112}$ | Mức tối thiểu NIST từng chấp nhận, đang bị loại dần |
| $2^{128}$ | Mục tiêu thông thường hiện nay |
| $2^{256}$ | Chừa chỗ cho tìm kiếm lượng tử và cho những bất ngờ |

### Những cuộc tấn công khôn hơn vét cạn

Độ dài khóa chỉ là giới hạn trên của độ an toàn. RSA 2048 bit có khoảng [112 bit](#factoring) an toàn, vì phân tích thừa số nhanh hơn thử từng khóa. Một đường cong elliptic 256 bit có tối đa khoảng 128 bit, vì va chạm giúp kẻ tấn công.

### Đa thức và hàm mũ

Các nhà khoa học máy tính gọi một bài toán là **dễ** nếu chi phí của nó tăng như một lũy thừa cố định của độ dài đầu vào $n$, chẳng hạn $n^3$, và là **khó** nếu mọi phương pháp đều tăng nhanh hơn bất kỳ lũy thừa nào. Mật mã học cần các hàm một chiều: dễ tính, khó đảo ngược. Nếu P bằng NP, không hàm nào như vậy có thể tồn tại. Chưa ai chứng minh được P ≠ NP, nên mọi mật mã thực dụng, trừ sổ khóa dùng một lần và các họ hàng của nó, đều dựa trên giả thiết.

```python
import math
print(round(math.log2(26 ** 8), 1))  # 37.6
print(round(math.log2(94 ** 12), 1))  # 78.7
```

:::check
Một máy dò hết không gian khóa 40 bit trong một giờ. Nó cần bao nhiêu giờ cho không gian khóa 50 bit?
Thêm mười bit.
$2^{10}=1024$ giờ, khoảng 43 ngày.
1024

:::exercise
Một máy tính to bằng Trái Đất kiểm tra $10^{30}$ khóa mỗi giây. Ước tính thời gian dò một nửa không gian khóa 256 bit.
$2^{255}\approx5.8\cdot10^{76}$.
Khoảng $5.8\cdot10^{46}$ giây, tức $10^{39}$ năm. Vũ trụ mới khoảng $1.4\cdot10^{10}$ năm tuổi. Vì vậy muốn tấn công khóa 256 bit thì phải tìm ra lỗ hổng hoặc đánh cắp khóa.

## Tính ngẫu nhiên | randomness | Randomness | Established

Mọi khóa đều bắt đầu từ các bit ngẫu nhiên. Nếu kẻ tấn công đoán được chúng, hệ mã mạnh nhất cũng vô giá trị. Nguồn ngẫu nhiên tồi đã làm sụp đổ nhiều hệ thống hơn là hệ mã tồi.

:::definition Entropy
Nếu một nguồn tạo ra giá trị $i$ với xác suất $p_i$, **entropy** của nó là $H=-\sum_i p_i\log_2p_i$ bit. Với tấn công đoán, thước đo phù hợp là **min-entropy** $-\log_2\max_ip_i$, chỉ xét giá trị có khả năng cao nhất.

Một đồng xu cân đối cho 1 bit mỗi lần tung. Một đồng xu ra mặt ngửa 90% số lần cho $H\approx0.47$ và min-entropy chỉ $0.15$.

### Máy tính tìm sự ngẫu nhiên ở đâu

```mermaid
flowchart LR
  A["Nhiễu vật lý: dao động thời gian, nhiệt, lệnh RDRAND của CPU"] --> B["Bể entropy trong hệ điều hành"]
  B --> C["Bộ sinh mật mã"]
  C --> D["Khóa, nonce, salt"]
```

Hệ điều hành thu gom nhiễu và kéo dài nó bằng một **bộ sinh giả ngẫu nhiên an toàn mật mã** (CSPRNG). Không phép tính khả thi nào phân biệt được đầu ra của nó với ngẫu nhiên thật, và biết đầu ra trước đó không giúp đoán đầu ra tiếp theo.

### Dùng đúng hàm

| Ngôn ngữ | An toàn cho khóa | Không an toàn |
|---|---|---|
| Python | `secrets.token_bytes(32)` | `random.random()` |
| JavaScript | `crypto.getRandomValues(…)` | `Math.random()` |
| Java | `SecureRandom` | `java.util.Random` |
| Shell Linux | `openssl rand -hex 32` | `echo $RANDOM` |

Các bộ sinh thông thường được làm ra cho thống kê. Có thể đoán hoàn toàn `random` của Python sau 624 đầu ra.

```python
import random, secrets
random.seed(2026)
first = random.randrange(10 ** 6)
random.seed(2026)
print(first == random.randrange(10 ** 6))  # True
print(len(secrets.token_bytes(32)))  # 32
```

### Những thất bại nổi tiếng

- **Debian, 2006–2008.** Một thay đổi trong mã nguồn đã loại gần hết entropy khỏi OpenSSL. Mọi khóa đều nằm trong một danh sách khoảng 32.768 khóa cho mỗi loại và kích thước.
- **PlayStation 3, 2010.** Sony dùng một hằng số ở chỗ chữ ký cần một số ngẫu nhiên mới. Điều đó làm lộ khóa ký, như [bài về chữ ký](#signatures) suy ra.
- **Số nguyên tố chung, 2012.** Các thiết bị sinh khóa trước khi thu đủ nhiễu, và [một phép gcd](#euclid) đã phá chúng.

:::check
Một mã PIN 4 chữ số ngẫu nhiên đều có bao nhiêu bit entropy, làm tròn một chữ số thập phân?
Có 10.000 giá trị với khả năng như nhau.
$\log_2 10000\approx13.3$.
13.3|13,3|13.29|13,29|13.288

:::exercise
Một chương trình khởi tạo bộ sinh thông thường bằng thời gian hiện tại tính theo mili giây rồi tạo một “khóa 256 bit”. Khóa mạnh đến đâu nếu kẻ tấn công biết ngày tạo?
Đếm số mili giây trong một ngày.
Có $86400000\approx2^{26.4}$ giá trị khởi tạo có thể có, nên khóa chỉ có khoảng 26 bit an toàn. Một máy tính xách tay tìm ra nó trong vài giây.

## "An toàn" nghĩa là gì | models | What does "secure" mean? | Established

“Tôi không phá được nó” không phải là một định nghĩa. Người làm mật mã mô tả độ an toàn như một trò chơi giữa kẻ tấn công và trọng tài. Nếu không kẻ tấn công hiệu quả nào thắng nhiều hơn đáng kể so với đoán mò, hệ đó an toàn trong mô hình ấy.

### Kẻ tấn công được làm gì

| Mô hình | Kẻ tấn công thấy hoặc điều khiển được | Tình huống thật |
|---|---|---|
| Chỉ có bản mã | Các bản mã | Nghe lén sóng vô tuyến |
| Biết bản rõ | Các cặp thông điệp và bản mã | Phần đầu cố định của giao thức |
| Bản rõ chọn trước (CPA) | Yêu cầu mã hóa thông điệp tùy chọn | Đoạn mã trong trang web |
| Bản mã chọn trước (CCA) | Còn yêu cầu được giải mã bản mã, hoặc biết việc giải mã có thất bại không | Máy chủ báo lỗi ra ngoài |

### Trò chơi không phân biệt được

:::definition IND-CPA
Kẻ tấn công gửi hai thông điệp $m_0,m_1$ dài bằng nhau. Trọng tài tung đồng xu $b$ và trả về bản mã của $m_b$. Kẻ tấn công có thể yêu cầu mã hóa bất kỳ thông điệp nào, rồi đoán $b$. Hệ là **an toàn IND-CPA** nếu mọi kẻ tấn công hiệu quả đều thắng với xác suất tối đa $\frac12$ cộng một lượng không đáng kể.

:::theorem
Một hệ mã hóa tất định thì không an toàn IND-CPA.

:::proof
Kẻ tấn công xin bản mã của $m_0$, rồi chơi với $m_0$ và $m_1$. Nếu câu trả lời trùng với bản mã trước đó thì $b=0$, nếu không thì $b=1$. Kẻ tấn công luôn thắng.

Vì vậy mã hóa cùng một thông điệp hai lần phải cho kết quả khác nhau. Các hệ thực tế thêm một giá trị ngẫu nhiên hoặc duy nhất, gọi là **nonce** hoặc **vectơ khởi tạo**.

### Phép quy dẫn

Một chứng minh an toàn thường có dạng “nếu ai đó phá được hệ này, họ cũng giải được bài toán X”. Nó chuyển lòng tin từ một hệ phức tạp sang một giả thiết đơn giản, như độ khó của phân tích thừa số. Nó không nói gì về lỗi phần mềm, khóa bị đánh cắp hay [rò rỉ thời gian](#sidechannels), vốn nằm ngoài mô hình.

```mermaid
flowchart LR
  A["Kẻ tấn công phá được hệ"] --> R["Phép quy dẫn"] --> B["Giải được một bài toán được tin là khó"]
```

:::check
Một kẻ tấn công thắng trò chơi không phân biệt được với xác suất 1/2. Như vậy tốt hơn đoán mò bao nhiêu điểm phần trăm?
Tung đồng xu cũng đã thắng một nửa số lần.
Lợi thế là 0. Kẻ tấn công như vậy chẳng biết được gì.
0

:::exercise
Một trang web mã hóa phiếu bầu CÓ hoặc KHÔNG của từng người bằng cùng một khóa công khai và RSA sách giáo khoa, vốn là tất định. Người quan sát đọc các phiếu bằng cách nào?
Người quan sát biết khóa công khai.
Họ tự mã hóa CÓ và KHÔNG rồi so với các bản mã đã ghi lại. Đây chính là cuộc tấn công trong chứng minh. Phần đệm ngẫu nhiên ngăn được nó.
