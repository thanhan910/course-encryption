# 2. Từ chữ cái đến bit | Vì sao cần mã hóa, cách mật mã cổ điển hoạt động và cách văn bản trở thành byte

## Mật mã học dùng để làm gì | start | What cryptography is for | Established

Bạn gửi một thông điệp qua một mạng thuộc về người khác. Họ có thể đọc nó, sửa nó, phát lại nó, hoặc giả làm bạn. Mật mã học là tập hợp các công cụ toán học giúp thông điệp vẫn dùng được bất chấp điều đó. Bài này gọi tên các mục tiêu. Mỗi bài về sau xây dựng một công cụ phục vụ chúng.

### Bốn mục tiêu

| Mục tiêu | Câu hỏi được trả lời | Công cụ chính | Ở đâu trong khóa học |
|---|---|---|---|
| **Bảo mật** | Ai đọc được nội dung này? | Mã hóa | [Mã khối](#blockciphers), [RSA](#rsa) |
| **Toàn vẹn** | Nội dung có bị sửa không? | Giá trị băm đáng tin, MAC hoặc chữ ký | [Hàm băm](#hashes), [MAC](#macs) |
| **Xác thực** | Tôi đang nói chuyện với ai? | Chữ ký và chứng chỉ | [Chữ ký](#signatures), [Chứng chỉ](#certificate) |
| **Chống chối bỏ** | Có bằng chứng nào về người ký? | Chữ ký, quản lý khóa và nhật ký | [Chữ ký](#signatures) |

Nếu chỉ mã hóa, ta có thể bỏ sót thay đổi. Hãy so sánh [sổ khóa dùng một lần](#onetimepad) với [mã hóa có xác thực](#aead), vốn bảo vệ cả tính bí mật lẫn tính toàn vẹn. Một thông điệp xác thực vẫn có thể đã cũ. [Chống phát lại](#replay) giải quyết vấn đề này.

:::definition Từ vựng cơ bản
**Bản rõ** $m$ là dữ liệu ban đầu. **Bản mã** $c$ là dạng đã mã hóa. **Khóa** xác định cách thuật toán hoạt động. Với khóa bí mật dùng chung $k$, giải mã một bản mã được tạo đúng cách sẽ khôi phục đầu vào, $D_k(E_k(m))=m$. Hãy đọc phép toán bên trong trước. Hệ mật mã khóa công khai dùng hai khóa khác nhau.

### Khóa là bí mật duy nhất

:::note Nguyên lý Kerckhoffs
Một hệ thống phải an toàn ngay cả khi mọi thứ về nó đều công khai, trừ khóa.

Đây là một quy tắc thiết kế từ năm 1883, không phải định lý toán học, và cả ngành đều tuân theo. Thuật toán rồi sẽ lộ: phần mềm bị dịch ngược, thiết bị bị đánh cắp, nhân viên nghỉ việc. Khóa có thể thay trong một giây. Thuật toán thì không. Thuật toán công khai còn được hàng nghìn người xem xét, và những thuật toán yếu bị phát hiện rồi loại bỏ. Vì thế khóa học này có thể cho bạn thấy chính xác AES hoạt động ra sao mà không làm nó yếu đi.

### Khóa học được tổ chức thế nào

```mermaid
flowchart TD
  A["Số nguyên tố và số học đồng dư"] --> B["Mật mã khóa công khai"]
  C["Mật mã cổ điển"] --> D["Mã hóa đối xứng"]
  D --> E["TLS và kênh an toàn"]
  B --> E
  B --> F["Chứng chỉ"]
  F --> E
  F --> G["Xử lý sự cố"]
  B --> H["Thuật toán Shor"]
  H --> I["Mật mã hậu lượng tử"]
  I --> J["Việc cần làm ngay"]
  F --> J
```

Chọn lộ trình trong **Lộ trình khóa học**. Khi mới bắt đầu, hãy đọc về [byte](#bits) và [khóa và sự tin cậy](#trust). Dùng [bảng phân loại](#families) để tra cứu. Nếu trang web đang gặp lỗi, hãy bắt đầu bằng [sáu câu hỏi chẩn đoán](#method).

:::check
Một tệp được gửi đến ở dạng mã hóa, nhưng trên đường đi kẻ tấn công đã đảo vài bit mà không ai nhận ra. Mục tiêu nào trong bốn mục tiêu đã thất bại?
Mã hóa che giấu nội dung. Hãy hỏi mục tiêu nào nói về việc bị sửa.
Tính toàn vẹn đã thất bại. Tính bảo mật có thể vẫn còn, vì kẻ tấn công chưa hề đọc được tệp.
toàn vẹn|tính toàn vẹn|toan ven|integrity

:::exercise
Một nhà cung cấp nói sản phẩm của họ an toàn vì thuật toán mã hóa là bí mật kinh doanh. Bạn trả lời thế nào?
Áp dụng nguyên lý Kerckhoffs, và nghĩ xem ai đã thẩm định thuật toán đó.
Việc giấu thuật toán là một dấu hiệu đáng ngờ. Nó sẽ lộ, chẳng hạn qua dịch ngược, và cho đến lúc đó chưa có chuyên gia độc lập nào kiểm tra nó. Hãy hỏi sản phẩm dùng thuật toán, chế độ và độ dài khóa nào đã được công bố.

## Mật mã Caesar | caesar | The Caesar cipher | Established

Tương truyền Julius Caesar dịch mỗi chữ cái trong thư riêng đi ba vị trí. Đó là hệ mã đơn giản nhất, và nó đã cho thấy sự khác nhau giữa thuật toán và khóa.

### Quy tắc

Đánh số các chữ cái từ A = 0 đến Z = 25. Với khóa $k$, mã hóa và giải mã là

$$E_k(x)=x+k\bmod26,\qquad D_k(y)=y-k\bmod26.$$

Đây là [số học đồng hồ](#modular) trên mặt đồng hồ có 26 giờ.

```lab
caesar
```

### Phá bằng cách thử tất cả

Có 25 khóa dùng được. Kẻ tấn công thử hết và đọc dòng duy nhất có nghĩa. Đó là **tấn công vét cạn**, và một hệ mã chỉ chống được nó khi có quá nhiều khóa để thử.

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

### Mật mã affine

Ta cũng có thể nhân: $E(x)=ax+b\bmod26$. Để giải mã, bạn cần $a^{-1}$ modulo 26, nên $a$ phải [nguyên tố cùng nhau](#inverses) với 26. Như vậy còn 12 lựa chọn cho $a$ và 26 cho $b$, tức 312 khóa. Dò hết chừng đó vẫn quá dễ.

:::check
Một thông điệp được mã hóa với độ dịch 19. Độ dịch dương nào giải mã nó?
Hai độ dịch cộng lại bằng 26.
$26-19=7$.
7

:::exercise
Mã hóa hai lần, lần đầu dịch 5 và lần sau dịch 9, không làm tăng gấp đôi độ an toàn. Vì sao?
Ghép hai công thức lại.
$x+5+9=x+14$, chỉ là một phép dịch Caesar 14 vị trí. Các phép dịch tạo thành một nhóm, nên ghép hai phép dịch không bao giờ ra khỏi tập 26 khóa.

## Thay thế và tần suất chữ cái | frequency | Substitution and letter frequencies | Established

Thay mỗi chữ cái bằng một chữ khác theo một bảng chữ cái đã xáo trộn. Số khóa giờ rất lớn, vậy mà hệ mã này dễ bị phá từ hơn một nghìn năm nay. Không gian khóa lớn là cần thiết, nhưng chưa đủ.

### Đếm số khóa

Một bảng chữ cái xáo trộn là một cách sắp thứ tự 26 chữ, nên có

$$26!=403291461126605635584000000\approx2^{88}$$

khóa. Thử hết chúng nằm ngoài tầm của gần như bất kỳ ai.

### Chỗ rò rỉ

Mọi chữ E đều thành cùng một ký hiệu. Trong tiếng Anh, E chiếm khoảng 12,7% số chữ cái, T khoảng 9,1% và Z chưa đến 0,1%. Phép thay thế đổi tên các chữ cái nhưng không đổi số lần xuất hiện. Học giả al-Kindi đã mô tả cách tấn công này ở Baghdad vào thế kỷ 9.

```lab
frequency
```

Thí nghiệm này dùng phép dịch, nên chỉ cần khớp một chữ là đủ. Với phép thay thế tổng quát, bạn xét tiếp các cặp chữ. TH, HE và IN phổ biến trong tiếng Anh, sau Q là U, và từ một chữ cái là A hoặc I. Vài trăm chữ cái bản mã thường là đủ.

```python
from collections import Counter

text = "WKLV LV D VKRUW PHVVDJH WKDW KLGHV YHUB OLWWOH"
print(Counter(text.replace(" ", "")).most_common(3))  # [('W', 6), ('V', 6), ('H', 5)]
```

### Bài học cho hệ mã hiện đại

Một hệ mã phải che giấu **quy luật**, không chỉ từng ký hiệu. Claude Shannon nêu hai yêu cầu vào năm 1949. **Tính hỗn loạn** (confusion) nghĩa là quan hệ giữa khóa và bản mã phải phức tạp. **Tính khuếch tán** (diffusion) nghĩa là đổi một ký hiệu đầu vào sẽ ảnh hưởng đến nhiều ký hiệu đầu ra. Phép thay thế có tính hỗn loạn mà không có tính khuếch tán. [AES](#aes) luân phiên cả hai.

:::check
Trong 1.000 chữ cái của một văn bản tiếng Anh, bạn dự đoán chữ E xuất hiện khoảng bao nhiêu lần?
Dùng tỉ lệ ở trên.
12,7% của 1.000 là 127.
127

:::exercise
Điệp viên đôi khi dùng nhiều ký hiệu cho E và chỉ một cho Z, để mọi ký hiệu xuất hiện đều nhau. Cách đó có vô hiệu hóa cuộc tấn công không?
Số lần xuất hiện của từng ký hiệu trở nên bằng phẳng. Còn các cặp thì sao?
Nó làm việc tấn công khó hơn, nhưng các cặp và các từ lặp lại vẫn lộ quy luật. Chẳng hạn, các ký hiệu của E đều được theo sau bởi cùng những chữ cái với cùng tần suất. Khi có đủ văn bản, hệ mã này, gọi là thay thế đồng âm (homophonic), cũng bị phá.

## Mật mã Vigenère | vigenere | The Vigenère cipher | Established

Nếu một phép dịch là yếu, hãy dùng luân phiên nhiều phép dịch. Suốt ba thế kỷ, cách này được gọi là mật mã không thể phá.

### Quy tắc

Chọn một từ khóa như LEMON, ứng với các độ dịch 11, 4, 12, 14, 13. Áp dụng chúng lần lượt và quay lại từ đầu sau năm chữ cái. Với các chữ cái khóa $k_0,\dots,k_{m-1}$,

$$c_i=x_i+k_{i\bmod m}\bmod 26.$$

```lab
vigenere
```

Cùng một chữ cái bản rõ giờ thành những chữ bản mã khác nhau, nên phép đếm đơn giản cho một hình bằng phẳng.

### Nó sụp đổ ra sao

Điểm yếu là khóa lặp lại.

1. **Tìm độ dài khóa $m$.** Nếu cùng một từ được mã hóa ở hai chỗ cách nhau một bội của $m$, bản mã cũng lặp lại. Vì thế khoảng cách giữa các chỗ lặp thường là bội của $m$, và [gcd](#euclid) của chúng gợi ra độ dài đó. Friedrich Kasiski công bố điều này năm 1863.
2. **Chia văn bản.** Các chữ ở vị trí 0, $m$, $2m$, … đều bị dịch cùng một lượng. Các chữ ở vị trí 1, $m+1$, … cũng vậy.
3. **Giải $m$ mật mã Caesar** bằng [tần suất chữ cái](#frequency).

```python
def encrypt(text, key):
    return "".join(chr((ord(c) + ord(key[i % len(key)]) - 130) % 26 + 65)
                   for i, c in enumerate(text))

c = encrypt("THECATANDTHEDOGANDTHEBIRD", "KEY")
print(c)  # DLCMERKRBDLCNSEKRBDLCLMPN
print([i for i in range(len(c)) if c.startswith("DLC", i)])  # [0, 9, 18]
```

Từ THE xuất hiện ở các khoảng cách 9 và 18, đều là bội của độ dài khóa 3.

### Sửa bằng cách nào?

Sự lặp lại xuất hiện vì khóa ngắn hơn thông điệp. Làm cho khóa dài bằng thông điệp, ngẫu nhiên, và không bao giờ dùng lại sẽ dẫn đến [sổ khóa dùng một lần](#onetimepad), thứ hoàn toàn không thể phá.

:::check
Một nhóm chữ lặp lại xuất hiện ở các khoảng cách 24, 36 và 60. Độ dài khóa lớn nhất giải thích được cả ba là bao nhiêu?
Dùng gcd.
$\gcd(24,36,60)=12$. Độ dài thật có lẽ là 12 hoặc một ước của nó.
12

:::exercise
Mã hóa thông điệp AAAAAAAA với từ khóa LEMON. Kẻ tấn công thấy gì, và nó giống kiểu tấn công hiện đại nào?
A là số 0.
Bản mã là LEMONLEM, nên khóa hiện ra lồ lộ. Đưa đầu vào tự chọn cho một hệ mã để tìm hiểu khóa gọi là tấn công bản rõ chọn trước. Các hệ mã hiện đại phải chống được kiểu tấn công này.

## Mật mã hoán vị | transposition | Transposition | Established

Ý tưởng cổ điển còn lại giữ nguyên chữ cái và đổi thứ tự của chúng. Tương truyền các sứ giả Sparta quấn một dải da quanh một cây gậy, gọi là **scytale**, rồi viết ngang qua các vòng. Khi tháo khỏi gậy, các chữ cái bị xáo trộn.

### Hàng và cột

Viết thông điệp thành các hàng $n$ chữ cái và đọc xuống theo cột. Khóa là $n$, hoặc một thứ tự đọc các cột.

```lab
columns
```

Vị trí $i$ ở hàng $r$ và cột $s$ có $i=rn+s$. Nó chuyển đến $sR+r$, trong đó $R$ là số hàng. Đó là một hoán vị của các vị trí, và giải mã là áp dụng hoán vị nghịch đảo.

```python
def scramble(text, n):
    return "".join(text[j::n] for j in range(n))

message = "WEAREDISCOVEREDFLEEATONCE"[:24]
c = scramble(message, 6)
print(c)  # WIREESEAACDTROFOEVLNDEEC
print(scramble(c, 4) == message)  # True
```

### Phá nó

Số lần xuất hiện của các chữ cái giống tiếng Anh thông thường, nên kẻ tấn công biết ngay các chữ đã bị dời chỗ chứ không bị thay. Sau đó họ thử các độ dài hàng và tìm những cặp phổ biến như TH đứng cạnh nhau.

### Kết hợp hai ý tưởng

Phép thay thế giấu đi đó là chữ nào. Phép hoán vị rải chữ đó ra khắp nơi. Mỗi phép riêng lẻ đều yếu, nhưng luân phiên chúng nhiều lần thì mạnh. Các mật mã dã chiến của Đức trong Thế chiến thứ nhất kết hợp chúng một lần. AES làm điều đó trong mười vòng, nhờ sự kiên nhẫn của máy tính: bước SubBytes thay thế, còn các bước ShiftRows và MixColumns rải ra.

:::check
Một thông điệp 30 chữ cái được viết thành các hàng 6 chữ. Có bao nhiêu hàng?
Làm phép chia.
$30/6=5$ hàng. Viết bản mã thành các hàng 5 chữ rồi đọc xuống theo cột sẽ giải mã được.
5

:::exercise
Một bản mã chứa 13% chữ E và 9% chữ T. Bạn nghi đó là họ mật mã nào, và vì sao?
So với tiếng Anh thông thường.
Các tỉ lệ khớp với tiếng Anh thường, nên có lẽ các chữ cái chỉ bị dời chỗ. Điều đó gợi ý phép hoán vị. Phép thay thế sẽ cho cùng các tỉ lệ ấy nhưng gắn với những chữ cái khác.

## Enigma và máy mã hóa | enigma | Enigma and machine ciphers | Established

Đến thập niên 1920, động cơ và dây điện có thể áp dụng một phép thay thế mới cho từng chữ cái. Máy Enigma của Đức làm điều này bằng các bánh xe quay. Việc phá nó góp phần mở đầu thời đại máy tính.

### Cách hoạt động

Nhấn một phím sẽ đưa dòng điện qua ba rotor, một bộ phản xạ rồi quay ngược qua các rotor đến một bóng đèn. Mỗi rotor là một phép thay thế cố định. Trước mỗi chữ cái, rotor phải quay một nấc, và ở một số vị trí nó kéo theo rotor bên cạnh. Vì thế mỗi chữ cái đi qua một phép thay thế tổng hợp khác nhau, chỉ lặp lại sau $26\cdot25\cdot26=16900$ chữ cái.

```mermaid
flowchart LR
  K["Nhấn phím"] --> P["Bảng cắm dây"] --> R3["Rotor phải"] --> R2["Rotor giữa"] --> R1["Rotor trái"] --> U["Bộ phản xạ"]
  U --> Q1["Quay ngược qua các rotor"] --> P2["Bảng cắm dây"] --> L["Đèn sáng"]
```

```lab
enigma
```

Mô phỏng dùng các rotor I, II và III với bộ phản xạ B và bảng cắm để trống. Gõ AAAAA từ vị trí AAA sẽ sáng BDZGO, như trên máy thật.

### Kích thước của khóa

Với ba rotor chọn từ năm, vị trí ban đầu của chúng và một bảng cắm mười dây, có khoảng $1.6\cdot10^{20}\approx2^{67}$ cách thiết lập. Thời đó không thể thử hết, và ngày nay vẫn tốn kém.

### Vì sao nó vẫn sụp đổ

- **Một khiếm khuyết cấu trúc.** Do bộ phản xạ, không chữ cái nào được mã hóa thành chính nó. Người giải mã trượt một cụm từ phỏng đoán dọc theo bản mã và loại mọi vị trí có chữ trùng nhau.
- **Văn bản dễ đoán.** Bản tin thời tiết mỗi ngày bắt đầu bằng cùng những từ. Một đoạn bản rõ đoán được gọi là **crib**.
- **Thói quen của người vận hành.** Một số người chọn khóa như AAA hoặc dùng lại khóa thông điệp.
- **Toán học và máy móc.** Marian Rejewski và các đồng nghiệp Ba Lan khôi phục được cách đi dây của rotor năm 1932 bằng lý thuyết hoán vị. Về sau, máy Bombe của Alan Turing và Gordon Welchman thử các thiết lập bằng máy.

Cuộc tấn công không hề dò hết không gian khóa. Nó đi vòng qua. Các thất bại hiện đại cũng giống vậy: hệ mã thì đứng vững, còn phần cài đặt, nguồn ngẫu nhiên hoặc con người thì không.

:::check
Ba rotor, mỗi rotor 26 chữ cái, có bao nhiêu vị trí ban đầu?
Mỗi rotor độc lập với nhau.
$26^3=17576$.
17576

:::exercise
Một crib WETTER được đặt dưới đoạn bản mã QWETZR. Vị trí này có thể đúng không?
So từng chữ: W–Q, E–W, T–E, T–T.
Không. Chữ thứ tư sẽ mã hóa T thành T, điều Enigma không làm được. Vị trí này bị loại mà không cần tính toán gì.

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

Phần Base64 của nhiều chứng chỉ bắt đầu bằng `MII`. Hai byte đầu `30 82` chỉ một dãy có hai byte ghi độ dài. [Bài DER](#der) hướng dẫn cách đọc.

### XOR, phép toán chủ lực

| $a$ | $b$ | $a\oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

XOR cho 1 khi hai bit khác nhau. Tính theo từng cột, không nhớ sang cột bên cạnh. Ví dụ, $1010\oplus0110=1100$. XOR thêm một lần với 0110 thì thu lại 1010. Mỗi cột cộng rồi lấy phần dư khi chia cho hai.

:::check
Byte 2f là số thập phân nào?
Hai chữ số hệ 16: chữ số đầu đếm số lần mười sáu.
$2\cdot16+15=47$.
47

:::exercise
Một khóa 32 byte được viết ở hệ 16 và ở Base64. Mỗi chuỗi dài bao nhiêu?
Hệ 16 dùng 2 ký tự cho mỗi byte. Base64 dùng 4 ký tự cho mỗi nhóm 3 byte, kể cả nhóm chưa đủ.
Hệ 16 cho 64 ký tự. Với Base64, 32 byte tạo thành 11 nhóm, nên có 44 ký tự, ký tự cuối là một dấu `=`.

## Sổ khóa dùng một lần | onetimepad | The one-time pad | Proved here

Có một hệ mã được chứng minh là không thể phá. Cái giá của nó cao đến mức phần lớn mật mã học hiện đại là nỗ lực để khỏi phải trả giá đó.

### Cách làm

Chọn một khóa ngẫu nhiên $k$ dài bằng thông điệp, dùng một lần rồi hủy. Trên các bit,

$$c=m\oplus k,\qquad m=c\oplus k.$$

Ở đây $\oplus$ là XOR: 0 nếu hai bit giống nhau và 1 nếu khác nhau. Giải mã được là vì $k\oplus k=0$.

:::definition Bí mật hoàn hảo
Một hệ mã có **bí mật hoàn hảo** nếu việc thấy bản mã không làm thay đổi xác suất của thông điệp nào: $\Pr[M=m\mid C=c]=\Pr[M=m]$.

:::theorem Shannon, 1949
Sổ khóa dùng một lần có bí mật hoàn hảo.

:::proof
Giả sử các thông điệp có $n$ bit. Với mọi $m$ và $c$, có đúng một khóa cho ra $c$, đó là $k=m\oplus c$. Vậy $\Pr[C=c\mid M=m]=2^{-n}$ với mọi $m$. Lấy trung bình theo các thông điệp cũng được $\Pr[C=c]=2^{-n}$. Theo quy tắc Bayes, $\Pr[M=m\mid C=c]=\frac{2^{-n}\Pr[M=m]}{2^{-n}}=\Pr[M=m]$.

Kẻ tấn công có thể thử mọi khóa và nhận được mọi thông điệp có thể có, mà không có manh mối nào về thông điệp đúng. Không máy tính nào, lượng tử hay không, thay đổi được điều đó.

### Cái giá

Shannon cũng chứng minh rằng bí mật hoàn hảo cần số khóa ít nhất bằng số thông điệp. Để gửi một gigabyte, trước hết bạn phải bí mật chia sẻ một gigabyte khóa.

### Đừng bao giờ dùng lại sổ khóa

Nếu hai thông điệp dùng cùng một khóa, thì $c_1\oplus c_2=m_1\oplus m_2$. Khóa đã biến mất.

```lab
otp
```

Điệp viên Liên Xô dùng lại sổ khóa trong thập niên 1940, và dự án Venona của Mỹ đã đọc được hàng nghìn thông điệp của họ. Ngày nay sai lầm này trở lại dưới dạng **dùng lại nonce** trong [mã dòng](#streams).

### Bí mật không phải là toàn vẹn

Kẻ tấn công biết rằng byte thứ năm của thông điệp là `1` có thể đổi nó thành `9` mà không cần biết khóa.

```python
key = bytes.fromhex("8f1d3a77c2e94b06d15e")
c = bytes(m ^ k for m, k in zip(b"PAY 100 US", key))
forged = bytearray(c)
forged[4] ^= ord("1") ^ ord("9")
print(bytes(x ^ k for x, k in zip(forged, key)))  # b'PAY 900 US'
```

Bí mật hoàn hảo chẳng giúp được gì. Tính toàn vẹn cần công cụ riêng, đó là [MAC](#macs).

:::check
Các bit bản mã là 1011 và các bit khóa là 0110. Thông điệp là gì?
XOR từng bit.
$1011\oplus0110=1101$.
1101

:::exercise
Có người sinh sổ khóa bằng một chương trình khởi đầu từ một số 32 bit. Đó có còn là sổ khóa dùng một lần không?
Đếm số khóa có thể có.
Không. Chỉ có $2^{32}$ sổ khóa có thể có. Kẻ tấn công thử hết trong vài phút và nhận ra sổ khóa cho văn bản có nghĩa. Chứng minh đòi hỏi một khóa thực sự ngẫu nhiên dài bằng thông điệp. Thứ bạn có chỉ là một mã dòng với khóa rất ngắn.
