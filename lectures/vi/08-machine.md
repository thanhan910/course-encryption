# 8. Bên trong cỗ máy | Bộ xử lý làm gì với tất cả những con số này, nó có thể làm lộ bí mật ra sao và khóa nằm ở đâu

## Cách lưu 300 trong hai byte | registers | How 300 fits into two bytes | Established

Đến giờ ta tính trên giấy hoặc để Python tính. Từ đây, ta mở cỗ máy ra. Câu hỏi đầu tiên: Python in ra `300` chẳng khó khăn gì. Nhưng bộ nhớ gồm các [byte](#bits), mà một byte chỉ đến được 255. Vậy 300 nằm ở đâu?

### Hết chỗ

Bộ xử lý tính toán trong các **thanh ghi**. Thanh ghi là một chỗ lưu bên trong bộ xử lý, giống như một dòng trên sổ tay với số ô cố định. Hãy tưởng tượng một bộ xử lý đời cũ có thanh ghi 8 ô, cho 8 bit. Ta bảo nó cộng 200 với 100.

Bạn đã biết tình huống này từ đồng hồ đo quãng đường của ô tô có ba chữ số. Sau 999 là 000, và số 1 ở đầu không có chỗ. Ở đây các ô hết chỗ ở 255. Bộ xử lý giữ phần vừa ô, $300-256=44$, và ghi nhớ rằng có thứ đã tràn ra. Bit được ghi nhớ này gọi là **số nhớ** (carry).

Vậy câu trả lời gồm hai phần:

$$300=1\cdot256+44$$

Số nhớ đi vào byte thứ hai. Ở đó, 1 nghĩa là "một lần 256", giống như số 3 trong 300 nghĩa là "ba trăm". Hai byte cùng nhau đến được $255\cdot256+255=65535$.

```lab
carry
```

Đặt A là 255 và B là 0, rồi tăng B lên 1. Ở dạng nhị phân, bạn thấy cả tám số 1 biến thành 0 và một số nhớ rơi ra ở bên trái. Đây là phép cộng bạn đã học ở trường, chỉ khác là có hai chữ số thay vì mười.

### Byte nào đứng trước?

Trong bộ nhớ, hai byte 1 và 44 nằm cạnh nhau. Theo thứ tự nào? Bạn viết 300 với phần lớn nhất đứng trước. Nhiều định dạng tệp và mọi quy tắc kinh điển của internet cũng làm vậy: viết theo hex là `01 2c`. Đa số bộ xử lý lưu phần *nhỏ* trước: `2c 01`.

- **Big-endian**: đầu to trước, `01 2c`.
- **Little-endian**: đầu nhỏ trước, `2c 01`.

Những cái tên lạ này đến từ *Gulliver du ký*, trong đó hai dân tộc đánh nhau vì chuyện đập trứng ở đầu nào. Không cách nào tốt hơn. Nhưng hai bên phải làm giống nhau, nếu không thì chuyện này xảy ra:

```python
n = 200 + 100
print(divmod(n, 256))  # (1, 44)
data = n.to_bytes(2, "big")
print(data.hex())  # 012c
print(int.from_bytes(data, "little"))  # 11265
```

Các byte vẫn nguyên vẹn. Nhưng người đọc tưởng 44 là số lần 256 và được $44\cdot256+1=11265$. Nếu có lúc nào bạn thấy một con số sai một cách kỳ quặc từ một tệp hay một kết nối mạng, hãy nghĩ đến điều này.

:::check
Bộ xử lý 8 bit cộng 250 với 20. Số nào còn lại trong thanh ghi?
Tổng là 270. Bớt đi 256 thì còn bao nhiêu?
$270-256=14$, và nhớ 1.
14

:::exercise
Một tệp chứa hai byte `02 01`. Đó là số nào nếu đọc theo big-endian, và nếu đọc theo little-endian?
Byte nào đếm số lần 256?
Big-endian: $2\cdot256+1=513$. Little-endian: $1\cdot256+2=258$. Cả hai lần tệp vẫn là một. Chỉ cách đọc khác nhau, nên định dạng nào cũng phải nói rõ mình dùng cách nào.

## Số lớn trong thanh ghi nhỏ | bignumbers | Big numbers in small registers | Established

Thanh ghi ngày nay có 64 bit. Chúng chứa được số có đến 19 chữ số. Nhưng [RSA](#rsa) cần những số có 617 chữ số. Làm sao bộ xử lý tính được với những số không vừa bên trong nó?

Bạn đã biết câu trả lời rồi. Bạn cũng đâu nhẩm được $4738\cdot2951$. Bạn tách các số thành từng chữ số, nhân từng cặp chữ số rồi cộng tất cả lại.

### Chữ số cho người khổng lồ

Máy tính làm y như vậy với những "chữ số" rất lớn. Mỗi chữ số dài 64 bit, trọn một thanh ghi. Chữ số như vậy gọi là một **limb**. RSA-2048 cần $2048/64=32$ limb. Đường cong 256 bit chỉ cần 4.

Phép nhân ở trường lấy mỗi chữ số của số thứ nhất nhân với mỗi chữ số của số thứ hai. Với RSA-2048, đó là $32\cdot32=1024$ phép nhân nhỏ, còn với đường cong thì chỉ $4\cdot4=16$. Ở đây bạn thấy rõ bằng con số vì sao [khóa ngắn](#curves) hấp dẫn.

### Bớt được một phần tư số phép nhân

Lấy $23\cdot45$. Cách ở trường cần bốn tích: $2\cdot4$, $2\cdot5$, $3\cdot4$ và $3\cdot5$. Năm 1960, Anatoly Karatsuba, một sinh viên 23 tuổi, phát hiện ra ba tích là đủ:

- Hàng chục: $2\cdot4=8$.
- Hàng đơn vị: $3\cdot5=15$.
- Tổng các chữ số: $(2+3)\cdot(4+5)=45$. Bớt đi hai tích kia: $45-8-15=22$. Đó đúng là phần ở giữa, $2\cdot5+3\cdot4$.

Ghép lại: $8\cdot100+22\cdot10+15=1035$. Với số có hai chữ số thì không đáng công. Với những số có hàng nghìn chữ số, khi bản thân mỗi "chữ số" đã là một số lớn, cách này tiết kiệm được rất nhiều.

### Tìm số dư mà không cần chia

Sau mỗi phép nhân trên đồng hồ, bạn cần số dư. Như vậy là phải chia, mà chia là phép tính cơ bản chậm nhất của bộ xử lý. Năm 1985, Peter Montgomery tìm ra cách đi vòng.

Đây là cách đó trong hệ thập phân. Ta đang ở trên đồng hồ 7 và có số 26. Chia cho 10 thì dễ, nếu chữ số cuối là 0. Vậy ta *làm cho* nó thành 0: cộng thêm một bội của 7, việc này không thay đổi gì trên đồng hồ 7. $26+14=40$. Giờ bỏ số 0 đi: còn 4.

Vậy 4 là kết quả của "26 chia cho 10" trên đồng hồ 7. Ta chưa lần nào phải chia cho 7. Thừa số 10 bị thiếu được xử lý bằng cách nhân mọi số với 10 ngay từ đầu. Máy tính dùng một lũy thừa của 2 thay cho 10, và khi đó bỏ các số 0 chỉ là dịch các bit.

```python
def montgomery_reduce(t, n, bits):
    r = 1 << bits
    n_inv = pow(-n, -1, r)
    m = (t * n_inv) % r  # which multiple of n makes the last bits zero?
    u = (t + m * n) >> bits  # add it and drop the zeros
    return u - n if u >= n else u

n, bits = 3233, 12
a, b = 1000, 2000
am, bm = (a << bits) % n, (b << bits) % n  # the extra factor at the start
product = montgomery_reduce(am * bm, n, bits)
print(montgomery_reduce(product, n, bits), a * b % n)  # 2006 2006
```

### Việc này tốn bao nhiêu trong thực tế

Với cách [bình phương và nhân](#powers), ta đếm được đại khái một máy chủ phải làm gì với RSA-2048:

- **Kiểm tra** một chữ ký với $e=65537$ cần 17 phép nhân trên đồng hồ $n$. Ít như vậy vì 65537 viết theo nhị phân là `10000000000000001`.
- **Ký** cần khoảng 2.500 phép, vì số mũ bí mật dài và lẫn lộn 0 với 1.
- Với [mẹo số dư](#crt), việc ký chỉ mất khoảng một phần tư thời gian.

Vậy máy chủ RSA làm việc nặng hơn khách của nó rất nhiều. Đường cong ký nhanh hơn nhiều. Đồng hồ của chúng cũng được chọn sao cho tiện. Với đồng hồ $p=2^{255}-19$, số $2^{255}$ bằng 19. Vậy mọi thứ nằm trên bit 255 chỉ cần nhân với 19 rồi cộng vào phần dưới. Tên X25519 đến từ con số này.

:::check
Một số 4096 bit cần bao nhiêu limb 64 bit?
Làm phép chia.
$4096/64=64$.
64

:::exercise
Một phép nhân kiểu ở trường với 4096 bit lâu hơn với 2048 bit bao nhiêu lần? Và cả một chữ ký thì lâu hơn bao nhiêu lần?
Đếm số phép nhân nhỏ. Số mũ cũng dài ra.
Một phép nhân: $64^2/32^2=4$ lần. Số mũ có gấp đôi số bit, nên số phép nhân cũng gấp đôi. Tổng cộng khoảng 8 lần. Vì thế không ai dùng RSA 16.000 bit "cho chắc ăn".

## Mật mã trong phần cứng | hardware | Cryptography in silicon | Established

Bạn xem một bộ phim độ phân giải cao qua kết nối mã hóa. Điện thoại giải mã từng byte mà thậm chí không nóng lên. Sao có thể như vậy, khi mỗi 16 byte cần đến [mười vòng AES](#aes)?

### Một vòng, một lệnh

Trong mã lệnh bình thường, một vòng AES cần hàng chục bước: tra bảng từng byte, dời nó đi, trộn nó. Vì đâu đâu cũng cần AES, các hãng làm bộ xử lý đã đưa nó thẳng vào phần cứng. Từ khoảng năm 2010, đa số bộ xử lý có một lệnh mang nghĩa "làm trọn một vòng AES". Khi đó bốn bước diễn ra cùng lúc, trong những mạch điện được làm riêng cho việc này.

| Việc | Intel và AMD | ARM (điện thoại) |
|---|---|---|
| Một vòng AES | `AESENC` | `AESE`, `AESMC` |
| Thẻ trong GCM | `PCLMULQDQ` | `PMULL` |
| SHA-256 | `SHA256RNDS2` | `SHA256H` |
| Sự ngẫu nhiên | `RDRAND` | `RNDR` |

Bạn không cần nhớ những cái tên này. Nhưng nếu thấy `aes` trong danh sách tính năng của bộ xử lý, bạn biết nó để làm gì.

### Làm việc như dây chuyền lắp ráp

Còn hay hơn nữa. Một vòng cần vài nhịp đồng hồ, nhưng bộ xử lý không đứng chờ. Như trong nhà máy ô tô, khối kế tiếp đi vào khi khối đầu mới ở trạm thứ hai. Nhờ vậy gần như nhịp nào cũng bắt đầu được một vòng mới.

Hãy ước lượng. Một nhân bộ xử lý chạy 4 tỉ nhịp mỗi giây. Mỗi nhịp bắt đầu một vòng. Một khối 16 byte cần 10 vòng. Vậy:

$$4\cdot10^9\cdot\frac{16}{10}=6.4\cdot10^9\text{ byte mỗi giây}$$

Đó là 6,4 gigabyte mỗi giây chỉ trên một nhân. Một bộ phim độ phân giải cao có lẽ cần 3 *mega*byte mỗi giây. Thảo nào điện thoại vẫn mát.

### Vì sao chế độ lại quan trọng

Dây chuyền chỉ chạy tốt khi khối kế tiếp đã sẵn sàng đi vào. Ở [chế độ đếm](#modes) thì đúng như vậy: các số 1, 2, 3 được mã hóa độc lập với nhau. Ở chế độ móc xích, CBC, mỗi khối cần bản mã đã xong của khối trước. Dây chuyền gần như trống không, và việc mã hóa chậm đi vài lần trên cùng một bộ xử lý.

Nếu thích, hãy đo máy của bạn:

```bash
openssl speed -evp aes-256-gcm
openssl speed -evp chacha20-poly1305
openssl speed rsa2048 ecdsap384 ed25519
```

Hai dòng đầu cho biết số byte mỗi giây, dòng thứ ba cho biết số chữ ký mỗi giây. Bạn sẽ thấy ký chậm hơn mã hóa rất nhiều. Đó là lý do có [mã hóa lai](#hybrid).

### Dữ liệu đọc được ở đâu

Hãy đi theo một tệp mà bạn tải về rồi lưu lại:

```mermaid
flowchart TD
  N["Mạng: đã mã hóa"] --> T["Bộ nhớ: đọc được"]
  T --> D["Ổ đĩa: đã mã hóa"]
```

Trong bộ nhớ, nó ở dạng rõ, vì các chương trình phải làm việc với nó. Nếu máy chủ của bạn đặt trong trung tâm dữ liệu của người khác, điều đó có thể đáng lo. Các bộ xử lý mới hơn mã hóa được cả bộ nhớ (AMD SEV, Intel TDX). Khi đó người vận hành trung tâm dữ liệu không thể cứ thế mà đọc. Việc này gọi là **điện toán bảo mật**.

### Còn các phương pháp mới?

[ML-KEM](#mlkem), phép trao đổi khóa cho thời đại máy tính lượng tử, chủ yếu nhân rất nhiều số nhỏ. Các bộ xử lý hiện đại làm được 16 phép như vậy cùng lúc. Vì thế nó nhanh ngang X25519. Nhược điểm của nó là thông điệp lớn hơn, chứ không phải thời gian.

:::check
AES-256 có 14 vòng, AES-128 có 10. Nó cần gấp bao nhiêu lần số lệnh vòng?
Làm phép chia.
$14/10=1.4$.
1.4|1,4

:::exercise
Một bản sao lưu được mã hóa bằng AES-256 ở chế độ CBC. Máy có 32 nhân nhưng chỉ một nhân bận. Vì sao? Bạn sẽ thay đổi điều gì?
Trong CBC, mỗi khối phải chờ cái gì?
Mỗi khối cần bản mã của khối trước, nên không chia việc ra được. Tốt hơn: cắt tệp thành những mẩu lớn và mã hóa mỗi mẩu bằng AES-GCM. Khi đó mọi nhân đều làm việc được, và những thay đổi cũng bị phát hiện.

## Từ văn bản đến bản ghi TLS | wire | From text to a TLS record | Established

Alice gõ từ `café` vào khung trò chuyện trên trang web của Bob rồi nhấn Enter. Chính xác thì cái gì rời khỏi máy của Alice? Trong bài này ta đếm từng byte. Sau này, khi bạn nhìn một kết nối thật bằng công cụ chẩn đoán, các con số sẽ có ý nghĩa.

### Bốn ký tự, năm byte

Trước hết, từ đó trở thành [các byte](#bits). Các chữ c, a và f mỗi chữ chiếm một byte. Chữ é chiếm hai.

```python
message = "café"
data = message.encode("utf-8")
print(len(message), len(data))  # 4 5
print(data.hex(" "))  # 63 61 66 c3 a9
```

### Đóng gói để lên đường

Trình duyệt và máy chủ đã có chung một khóa. (Họ có nó bằng cách nào thì bài về [TLS](#tls) sẽ kể.) Giờ trình duyệt đóng gói năm byte này. TLS, giao thức đằng sau ổ khóa trên trình duyệt, gọi một gói như vậy là một **bản ghi**.

1. **Thêm một ghi chú.** Một byte cho biết bên trong có gì: dữ liệu bình thường, hay chẳng hạn một cảnh báo. Nó cũng được mã hóa, nên Eve không thấy.
2. **Mã hóa** bằng [AES-GCM](#aead). Việc này thêm một thẻ 16 byte, giúp phát hiện mọi thay đổi.
3. **Dán nhãn địa chỉ.** Năm byte đọc được ở phía trước nói rằng "đây là một bản ghi TLS, và theo sau là chừng này byte". Người nhận cần độ dài để biết bản ghi kết thúc ở đâu.

Tổng cộng:

$$5\text{ nhãn}+5\text{ văn bản}+1\text{ ghi chú}+16\text{ thẻ}=27\text{ byte}$$

```lab
recordsize
```

Đặt độ dài nội dung là 5 rồi so sánh. Sau đó kéo đến 16.384, mức tối đa. Bao bì luôn tốn 22 byte. Với một từ ngắn thì nhiều. Với một bức ảnh thì chẳng đáng gì.

### Eve vẫn thấy được gì

Eve không đọc được từ đó. Nhưng Eve thấy độ dài. Nếu một trang hỏi "yes hay no?", câu trả lời tự nó đã lộ: "yes" chiếm 3 byte, "no" chiếm 2. **Phần đệm** trong thí nghiệm dùng cho việc này. Người gửi thêm các số 0 để mọi câu trả lời dài bằng nhau. Người nhận bỏ chúng đi.

Hãy tăng phần đệm lên 1 và đặt độ dài nội dung là 2. Tổng số bằng với khi độ dài nội dung là 3 và không có phần đệm. Eve không còn phân biệt được chúng nữa.

### Ở đầu bên kia

Máy chủ của Bob đọc nhãn, chờ cho đủ cả bản ghi, kiểm tra thẻ, rồi mới giao năm byte cho trang web. Trang web biến chúng trở lại thành `café`. Mạng không hứa giao một bản ghi nguyên vẹn một lần. Nó có thể đến thành hai nửa, hoặc hai bản ghi đến cùng lúc. Đó là lý do độ dài được ghi trên nhãn. Quy tắc chính xác nằm trong [RFC 8446, mục 5](https://www.rfc-editor.org/rfc/rfc8446#section-5).

:::check
Bản ghi chứa `café` dài bao nhiêu byte nếu thêm 8 byte đệm?
Không có phần đệm thì là 27.
$27+8=35$.
35

:::exercise
Trình duyệt gửi năm byte trong hai bản ghi, đầu tiên 4 byte rồi 1 byte. Tổng cộng là bao nhiêu byte? Và trang web phải để ý điều gì?
Mỗi bản ghi có bao bì riêng. Hãy nhìn hai byte cuối của từ đó.
$5+2\cdot22=49$ byte. Chữ é gồm hai byte, `c3 a9`, và giờ chúng nằm trong hai bản ghi khác nhau. Nếu trang web biến ngay từng bản ghi thành văn bản thì cả hai nửa đều không hợp lệ. Nó phải chờ đến khi ký tự đầy đủ.

## Kênh kề | sidechannels | Side channels | Established

Một tay phá két trong phim áp tai vào cửa và xoay núm. Người đó không tính toán gì. Người đó *lắng nghe*, vì ổ khóa kêu khác đi khi một con số đúng.

Máy tính cũng phát ra tiếng "tách". Công thức của RSA và AES có thể hoàn hảo. Nhưng chúng chạy trên một cỗ máy cần thời gian, tốn điện và nóng lên. Nếu một trong những thứ đó phụ thuộc vào bí mật thì người ta đo được nó. Đây gọi là **kênh kề**.

### Phá mã PIN bằng đồng hồ bấm giờ

Một chương trình kiểm tra mã PIN 4 chữ số theo cách hiển nhiên: so chữ số thứ nhất, rồi chữ số thứ hai, và dừng ngay khi có chữ số sai. Cách này hợp lý và nhanh. Nhưng như thế nghĩa là càng nhiều chữ số đúng thì càng mất nhiều thời gian.

```lab
timing
```

Hãy thử. Để cách so sánh ở mức dừng ngay ở chỗ khác nhau đầu tiên. Chỉ đổi chữ số đầu cho đến khi thời gian tăng lên. Thế là bạn có chữ số đầu. Làm tiếp với chữ số thứ hai.

Thử hết mọi mã PIN thì cần đến 10.000 lần. Theo cách này, mỗi chữ số cần nhiều nhất 10 lần, tổng cộng 40. Sau đó chuyển sang cách luôn kiểm tra tất cả: thời gian lúc nào cũng như nhau, và mẹo này hết tác dụng.

Đây không chỉ là trò chơi. Năm 2003, David Brumley và Dan Boneh đo thời gian trả lời của một máy chủ web qua mạng và tính ra khóa RSA riêng của nó.

### Còn những thứ gì làm lộ bí mật

| Dấu vết | Chuyện gì xảy ra |
|---|---|
| Thời gian | [Bình phương và nhân](#powers) chỉ nhân khi bit là 1. Càng nhiều số 1 càng lâu |
| Tốc độ bộ nhớ | Mục nào trong bảng vừa được dùng thì lấy lại nhanh hơn. Điều đó cho biết AES đã tra mục nào |
| Điện năng | Chip thẻ tốn điện hơn một chút với một số byte. Sau nhiều lần đo, khóa hiện ra |
| Đoán trước | Bộ xử lý làm trước một số việc theo phỏng đoán. Năm 2018, Spectre và Meltdown dùng dấu vết đó để đọc bộ nhớ của chương trình khác |
| Lỗi | Gây nhiễu chip thẻ khi nó đang tính RSA, và kết quả sai có thể [làm lộ một số nguyên tố](#crt) |

### Mã lệnh luôn mất cùng thời gian

Lối thoát là viết chương trình sao cho diễn biến của nó không phụ thuộc vào bí mật. Có ba quy tắc.

1. Không có lệnh "if" nào phụ thuộc vào bí mật.
2. Không có địa chỉ bộ nhớ nào phụ thuộc vào bí mật.
3. Không dùng lệnh có thời gian thay đổi theo con số, chẳng hạn phép chia.

Làm sao chọn giữa hai giá trị mà không có "if"? Dùng một mặt nạ bit:

```python
def select(bit, a, b):
    """Return a if bit is 1 and b if bit is 0, without an if."""
    mask = -bit  # all zeros, or all ones
    return (a & mask) | (b & ~mask)

print(select(1, 1234, 9999), select(0, 1234, 9999))  # 1234 9999
```

Nếu bit là 1, mặt nạ gồm toàn số 1 và cho `a` đi qua. Nếu bit là 0, nó cho `b` đi qua. Trong cả hai trường hợp, máy tính làm cùng một lượng việc.

Ngay cả chuyên gia cũng trượt chân ở đây. Năm 2024, người ta phát hiện nhiều chương trình cho phương pháp mới tinh [ML-KEM](#mlkem) có đúng một phép chia với một số bí mật. Chừng đó là đủ để làm lộ khóa. Vấn đề này được đặt tên là KyberSlash.

:::warning Đừng tự viết mật mã để dùng thật
Đây là lý do mạnh nhất. Một chương trình tự làm có thể tính đúng mọi thứ, vượt qua mọi bài kiểm tra mà vẫn làm lộ khóa. Để học thì cứ tự nhiên. Với dữ liệu thật, hãy dùng một thư viện đã được tin dùng.

:::check
Một mã PIN có 6 chữ số, và chương trình dừng ở chữ số sai đầu tiên. Trong trường hợp xấu nhất, bao nhiêu lần thử là đủ?
Mười lần cho mỗi chữ số.
$6\cdot10=60$, thay vì một triệu.
60

:::exercise
Một lập trình viên giữ nguyên cách so sánh tồi nhưng thêm một khoảng dừng ngẫu nhiên phía sau. Vấn đề đã được giải quyết chưa?
Chuyện gì xảy ra nếu bạn đo 10.000 lần rồi lấy trung bình?
Chưa. Qua nhiều lần đo, các khoảng dừng ngẫu nhiên san bằng lẫn nhau, còn khác biệt nhỏ kia thì vẫn ở lại. Eve chỉ cần thêm lần thử, thế thôi. Nếu độ nhiễu là $\sigma$ và khác biệt là $\delta$ thì khoảng $(\sigma/\delta)^2$ lần đo là đủ. Chỉ có mã lệnh luôn mất cùng thời gian mới loại bỏ được nguyên nhân.

## Khóa nằm ở đâu | keystorage | Where keys live | Established

Một khóa 256 bit có 32 byte. Chừng đó ngắn hơn câu này. Ai chép được 32 byte đó từ máy chủ của Bob thì từ lúc ấy *chính là* Bob, dưới mắt mọi máy tính trên thế giới. Toàn bộ toán học từ đầu đến giờ dựa trên việc không ai làm được chuyện đó. Vậy Bob nên để khóa riêng ở đâu?

### Bốn nơi, từ tệ đến tốt

**Trong mã nguồn chương trình.** Người mới học hay để ở đó vì tiện. Mã nguồn đi đến đồng nghiệp, vào các bản sao lưu, và có khi vào một kho công khai. Ở đó, các chương trình tự động lùng tìm khóa và thấy chúng trong vài phút. Đừng bao giờ làm vậy.

**Trong một tệp chỉ máy chủ được đọc.** Đa số trang web làm thế này. Cách này chấp nhận được. Nhưng ai chiếm được toàn quyền trên máy thì chép được tệp đó mà không ai hay.

**Ở một dịch vụ khóa.** Các công ty lớn vận hành một dịch vụ giữ mọi khóa, chỉ giao hoặc chỉ dùng chúng cho những ai có quyền. Mỗi lần dùng đều được ghi lại. Ít ra sau đó còn thấy được chuyện gì đã xảy ra.

**Trong một con chip không bao giờ đưa nó ra.** Khóa được tạo bên trong chip và không bao giờ rời khỏi đó. Máy tính chỉ có thể nhờ: "hãy ký cái này". Bạn đang có vài con chip như vậy. Thẻ ngân hàng của bạn có một con, điện thoại giữ khóa của [passkey](#families) trong một con, và đa số máy tính xách tay có một con gọi là **TPM**. Phiên bản lớn cho ngân hàng và tổ chức cấp chứng chỉ gọi là **HSM**, mô-đun bảo mật phần cứng. Nó tự xóa mọi thứ khi có người mở ra.

### Có khóa và dùng được khóa là hai chuyện khác nhau

Con chip thay đổi điều gì nếu kẻ trộm chiếm được máy tính? Chừng nào còn ở bên trong, kẻ đó vẫn bảo được chip ký mọi thứ. Nhưng khi đã bị đuổi ra thì hết. Kẻ đó không có khóa. Nếu khóa nằm trong tệp, kẻ đó có thể ngồi ở nhà giả làm Bob tiếp cho đến khi khóa hết hiệu lực.

### Khóa cũng có một cuộc đời

```mermaid
flowchart TD
  G["Tạo ra"] --> U["Sử dụng"]
  U --> R["Thay định kỳ"]
  R --> U
  U --> V["Bị đánh cắp? Tuyên bố vô hiệu"]
  R --> X["Hủy khóa cũ"]
  V --> X
```

**Thay định kỳ.** Nếu cứ 90 ngày thay khóa một lần thì một vụ trộm không ai phát hiện trung bình chỉ có ích trong 45 ngày, chứ không phải mãi mãi.

**Một khóa cho một việc.** Nếu một khóa vừa ký vừa giải mã, sai sót ở việc này gây nguy hiểm cho việc kia.

**Nghĩ đến chuyện mất khóa.** Nếu chiếc khóa duy nhất của một bản sao lưu bị mất thì bản sao lưu cũng mất. Bạn có thể [chia một khóa](#sharing) để bất kỳ ba trong năm người cùng nhau khôi phục được nó.

### Ba lệnh cho một tệp khóa

```bash
chmod 600 server.key
openssl pkey -in server.key -aes256 -out enc.key
git log --all --full-history -- '*.key' '*.pem'
```

Lệnh thứ nhất chỉ cho phép chủ sở hữu đọc tệp. Lệnh thứ hai tạo một bản sao được bảo vệ bằng mật khẩu. Lệnh thứ ba kiểm tra xem đã từng có khóa nào bị đưa vào kho Git chưa.

:::warning Xóa đi là chưa đủ
Nếu một khóa riêng từng nằm trong một kho mã nguồn, một thư điện tử hay một cuộc trò chuyện, hãy coi như nó đã bị đánh cắp. Bản sao của nó nằm ở những nơi bạn không biết. Hãy tạo khóa mới và yêu cầu [thu hồi](#revocation) chứng chỉ cũ.

:::check
Năm máy chủ dùng cùng một khóa riêng. Nguy cơ một máy chủ bị đột nhập trong một năm là 1% cho mỗi máy. Khả năng khóa bị lộ khoảng bao nhiêu phần trăm?
Với các xác suất nhỏ, cộng lại là đủ gần đúng.
Khoảng 5%. Chính xác: $1-0.99^5\approx0.049$.
5|4.9|4,9

:::exercise
Một máy tính xách tay giữ khóa trong TPM. Nó bị nhiễm phần mềm độc hại. Phần mềm đó làm được gì lúc này, và làm được gì sau khi đã bị gỡ bỏ?
Phân biệt giữa dùng khóa và có khóa.
Trong lúc đang chạy, nó có thể bảo TPM ký hoặc giải mã bất cứ thứ gì. Sau đó, nó chẳng còn gì. Tuy vậy, những thứ nó đã cho ký vẫn là đã ký, và những gì nó đã giải mã thì đã lộ. Vì vậy vẫn nên thay khóa.

## Một bản sao lưu, hai loại khóa | envelope | One backup, two kinds of keys | Established

Bob giữ bản sao lưu của 1.000 tệp lớn trên đám mây, tất cả đều được mã hóa. Quy định bảo mật nói rằng mỗi năm phải thay khóa một lần. Vậy cứ đến tháng giêng Bob lại phải tải về, giải mã rồi mã hóa lại hàng terabyte dữ liệu sao?

Nếu dùng một khóa cho tất cả thì đúng vậy. Với hai lớp khóa, việc đó chỉ mất vài giây.

### Khóa trong phong bì

Hãy nghĩ đến một tòa nhà có 1.000 phòng. Mỗi phòng có chìa riêng. Tất cả chìa nằm trong một cái tủ, và tủ có một chìa chính. Nếu phải thay chìa chính, bạn thay ổ khóa của tủ. 1.000 căn phòng vẫn giữ nguyên.

Với các tệp của Bob, điều đó nghĩa là:

1. Với mỗi tệp, chương trình tạo ra một khóa ngẫu nhiên mới, gọi là **khóa dữ liệu**. Nó dùng khóa này để mã hóa tệp.
2. Bản thân khóa dữ liệu được mã hóa bằng **khóa chính**. Việc này gọi là **bọc khóa**.
3. Tệp đã mã hóa và khóa dữ liệu đã bọc được lưu cạnh nhau.

```mermaid
flowchart TD
  M["Khóa chính, ở lại trong dịch vụ khóa"] --> W["Bọc khóa dữ liệu"]
  D["Khóa dữ liệu, mới cho mỗi tệp"] --> W
  D --> F["Mã hóa tệp"]
  W --> S["Lưu chung trên đám mây"]
  F --> S
```

Khóa chính không bao giờ rời khỏi [dịch vụ khóa](#keystorage). Để mở một tệp, chương trình của Bob gửi khóa dữ liệu đã bọc đến đó. Dịch vụ kiểm tra xem chương trình có quyền không, mở lớp bọc rồi gửi trả. Cách sắp xếp này gọi là **mã hóa phong bì**. Mọi nhà cung cấp đám mây lớn đều làm như vậy.

Nó còn một lợi thế nữa. Ai đánh cắp được kho lưu trữ đám mây thì có các tệp đã mã hóa và các khóa đã bọc. Không có dịch vụ khóa, những thứ đó vô dụng.

### Hai kiểu "thay khóa"

**Thay định kỳ hằng năm.** Khóa chính được thay để phòng xa. Dịch vụ mở lớp bọc của 1.000 khóa dữ liệu rồi bọc lại bằng khóa chính mới. Chừng đó là $1000\cdot32$ byte, tức 32 kilobyte. Hàng terabyte kia không bị động đến.

**Một khóa dữ liệu bị đánh cắp.** Lúc này phong bì mới không giúp được gì. Kẻ trộm đã có thứ nằm *bên trong*. Tệp của khóa này phải được mã hóa lại bằng một khóa dữ liệu mới. Và nếu kẻ trộm còn có bản sao của tệp mã hóa cũ thì kẻ đó đọc được nó mãi mãi.

Vậy hãy luôn hỏi trước: khóa *nào* bị ảnh hưởng, và *vì sao* phải thay?

Trong tài liệu của các dịch vụ đám mây, bạn sẽ gặp những chữ viết tắt DEK (data encryption key) cho khóa dữ liệu, KEK (key encryption key) cho khóa chính, và KMS cho dịch vụ khóa. Google có một [bài mô tả](https://cloud.google.com/kms/docs/envelope-encryption) hay.

:::check
Một tên trộm chép được mười tệp đã mã hóa cùng với các khóa dữ liệu đã bọc, nhưng không vào được dịch vụ khóa. Kẻ đó đọc được bao nhiêu tệp?
Trước tiên phải mở cái gì?
Không tệp nào. Kẻ đó không mở được lớp bọc của khóa dữ liệu nào cả.
0|không|khong|zero|none

:::exercise
Bob đã thay khóa chính và muốn xóa khóa cũ. Trước đó Bob phải kiểm tra điều gì?
Hãy nghĩ đến các bản sao lưu từ năm ngoái.
Còn khóa dữ liệu nào được bọc bằng khóa chính cũ không. Kể cả những bản sao cũ mà có thể Bob đã quên. Nếu xóa khóa chính cũ quá sớm, những tệp đó mất vĩnh viễn. Một phép thử tốt là khôi phục vài bản sao lưu cũ trước khi xóa.
