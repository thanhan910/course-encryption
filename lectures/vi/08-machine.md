# 8. Bên trong máy tính | Bộ xử lý chạy mật mã ra sao, rò rỉ thế nào và khóa nằm ở đâu

## Cách lưu 300 trong hai byte | registers | How 300 fits into two bytes | Established

**Thanh ghi** là nơi lưu nhỏ bên trong bộ xử lý. Bộ số học và logic (ALU) đọc toán hạng rồi ghi kết quả. Hãy hình dung máy có thanh ghi 8 bit không dấu. Giá trị lớn nhất là $2^8-1=255$. Điều gì xảy ra khi cộng 200 với 100?

### Một bit nhớ, hai vị trí

Bắt đầu ở cột ngoài cùng bên phải. Cộng hai số 1 nhị phân cho 0 ở cột đó và nhớ 1 sang cột tiếp theo. Bit nhớ vượt ra ngoài byte có trọng số 256. Trên máy giả định, ALU ghi byte thấp và đặt cờ nhớ. Lệnh sau có thể dùng cờ này khi cộng cặp byte tiếp theo.

```lab
carry
```

Thử 255 + 0 rồi 255 + 1. Tổng hai byte luôn có dạng $256h+l$, với $h$ bằng 0 hoặc 1 và $0\le l<256$. Đây chính là thương và số dư trong [số học đồng dư](#modular).

### Thứ tự trong bộ nhớ

Với 300, byte cao là 1 và byte thấp là 44. Viết ở hệ 16 ta có `01` và `2c`. **Big-endian** đặt byte cao ở địa chỉ đầu tiên. **Little-endian** đặt byte thấp ở đó. Bộ xử lý và định dạng tệp có thể dùng hai quy ước khác nhau.

```python
n = 200 + 100
print(divmod(n, 256))  # (1, 44)
data = n.to_bytes(2, "big")
print(data.hex())  # 012c
print(int.from_bytes(data, "little"))  # 11265
```

Các byte vẫn nguyên vẹn. Bộ giải mã gán trọng số 256 cho nhầm byte. Xem [tài liệu chuyển đổi số nguyên](https://docs.python.org/3/library/stdtypes.html#int.to_bytes) trước khi chọn thứ tự.

:::check
Cộng 250 với 20 thì byte thấp ở hệ thập phân là bao nhiêu?
Bớt một đơn vị 256.
270 trừ 256 còn 14.
14

:::exercise
Đọc hai byte `02 01` dưới dạng số nguyên không dấu theo từng thứ tự.
Byte nào có trọng số 256?
Big-endian cho 513. Little-endian cho 258. Dữ liệu lưu trong cả hai trường hợp đều giống nhau.

## Số lớn trong thanh ghi nhỏ | bignumbers | Big numbers in small registers | Established

Bộ xử lý nhân các số 64 bit. RSA cần các số 2048 bit. Bài này cho thấy điều gì xảy ra ở giữa.

### Limb

Một số lớn được lưu thành danh sách các chữ số 64 bit gọi là **limb**, giống như bạn viết một số bằng các chữ số thập phân. RSA-2048 cần 32 limb, đường cong 384 bit cần 6 và đường cong 256 bit cần 4:

$$a=\sum_{i=0}^{31}a_i\,2^{64i},\qquad 0\le a_i<2^{64}.$$

Phép nhân học ở trường ghép mọi limb của số này với mọi limb của số kia. Với RSA-2048, đó là $32^2=1024$ phép nhân máy, mỗi phép cho kết quả 128 bit. Mẹo của Karatsuba thay 4 tích cỡ một nửa bằng 3:

$$(a_1x+a_0)(b_1x+b_0)=a_1b_1x^2+\big[(a_1+a_0)(b_1+b_0)-a_1b_1-a_0b_0\big]x+a_0b_0.$$

### Tránh phép chia

Rút gọn modulo $n$ cần một phép chia, lệnh số học chậm nhất. **Phép nhân Montgomery** tránh được nó. Nó lưu $a$ dưới dạng $aR\bmod n$ với $R=2^{2048}$. Khi đó phép rút gọn chỉ cần chia cho $R$, tức là dịch bit.

```python
def montgomery_reduce(t, n, bits):
    r = 1 << bits
    n_inv = pow(-n, -1, r)
    m = (t * n_inv) % r  # keeps the low bits
    u = (t + m * n) >> bits  # exact: the low bits are zero
    return u - n if u >= n else u

n, bits = 3233, 12
a, b = 1000, 2000
am, bm = (a << bits) % n, (b << bits) % n
product = montgomery_reduce(am * bm, n, bits)
print(montgomery_reduce(product, n, bits), a * b % n)  # 2006 2006
```

### Cộng tất cả lại

| Phép toán | Số lượng ước chừng cho RSA-2048 |
|---|---|
| Kiểm tra chữ ký với $e=65537$ | 17 phép nhân modulo $n$ |
| Ký không dùng mẹo | khoảng 2.500 phép nhân modulo $n$ |
| Ký với [mẹo thặng dư](#crt) | khoảng một phần tư công việc đó |

Vì vậy một máy chủ RSA tốn nhiều công sức để ký hơn hẳn so với khách truy cập khi kiểm tra. Đường cong cần các số ngắn hơn và ký nhanh hơn.

Số nguyên tố của các đường cong được chọn để dễ rút gọn. Với $p=2^{255}-19$ ta có $2^{255}\equiv19\pmod p$. Vậy nửa trên của một tích được nhân với 19 rồi cộng vào nửa dưới.

:::check
Một số 4096 bit cần bao nhiêu limb 64 bit?
Làm phép chia.
$4096/64=64$.
64

:::exercise
Ước tính một phép nhân kiểu học ở trường với số 4096 bit chậm hơn bao nhiêu lần so với số 2048 bit.
Đếm số tích của các limb.
$64^2/32^2=4$ lần. Số mũ cũng dài gấp đôi, nên một phép toán khóa riêng đầy đủ chậm hơn khoảng 8 lần.

## Mật mã trong phần cứng | hardware | Cryptography in silicon | Established

Bộ xử lý của bạn có lẽ mã hóa được vài gigabyte mỗi giây trên mỗi nhân. Nó làm được vì AES được tích hợp sẵn thành một lệnh.

### Các lệnh chuyên dụng

| Công việc | x86 | ARM |
|---|---|---|
| Một vòng AES | `AESENC` (AES-NI, từ 2010) | `AESE`, `AESMC` |
| Nhân đa thức cho GCM | `PCLMULQDQ` | `PMULL` |
| Các vòng SHA-256 | `SHA256RNDS2` | `SHA256H` |
| Số ngẫu nhiên | `RDRAND`, `RDSEED` | `RNDR` |

Một vòng cần hàng chục lệnh trong mã thông thường nay chỉ còn một lệnh. Lệnh này có độ trễ vài chu kỳ xung nhịp, nhưng gần như chu kỳ nào cũng bắt đầu được một lệnh mới. Trong [chế độ CTR](#modes), các khối độc lập với nhau, nên bộ xử lý làm nhiều khối cùng lúc. Khi mã hóa CBC, mỗi khối phải đợi khối trước, và sự song song đó mất đi.

### Ước tính tốc độ

Giả sử một nhân chạy ở 4 GHz và mỗi chu kỳ bắt đầu được một vòng AES. AES-128 cần 10 vòng cho 16 byte, nên

$$4\cdot10^9\cdot\frac{16}{10}\approx6.4\cdot10^9\ \text{byte mỗi giây}.$$

Bạn có thể đo trên máy của mình:

```bash
openssl speed -evp aes-256-gcm
openssl speed -evp chacha20-poly1305
openssl speed rsa2048 rsa4096 ecdsap384 ed25519
lscpu | grep -o -w -E 'aes|sha_ni|pclmulqdq|vaes' | sort -u   # Linux
```

### Từ đường dây đến ổ đĩa

```mermaid
flowchart LR
  N["Card mạng"] --> K["Nhân hệ điều hành"] --> T["Thư viện TLS, AES trong CPU"] --> A["Ứng dụng"]
  A --> F["Hệ thống tệp"] --> X["Lớp XTS, AES trong CPU hoặc bộ điều khiển"] --> D["Ổ đĩa"]
```

Dữ liệu được mã hóa trên đường dây và lại được mã hóa trên đĩa, nhưng ở giữa nó đọc được trong bộ nhớ. **Mã hóa bộ nhớ** (AMD SEV, Intel TDX) mã hóa cả RAM, để nhà vận hành đám mây không thể dễ dàng đọc bộ nhớ của máy khách. Cách này gọi là điện toán bảo mật.

### Hậu lượng tử trong phần cứng

[ML-KEM](#mlkem) và ML-DSA dành phần lớn thời gian để băm bằng SHA-3 và nhân các đa thức ngắn có hệ số nhỏ. Các lệnh vectơ như AVX2 xử lý 16 hệ số một lúc. Nhờ đó ML-KEM nhanh ngang X25519. Cái giá của nó là kích thước, không phải thời gian.

:::check
AES-256 có 14 vòng thay vì 10. Số lệnh vòng tăng lên bao nhiêu lần?
Làm phép chia.
$14/10=1.4$.
1.4|1,4

:::exercise
Một tác vụ sao lưu mã hóa bằng AES-256-CBC trên máy 32 nhân và chỉ dùng một nhân. Vì sao, và bạn sẽ thay đổi gì?
Xem CBC liên kết các khối thế nào.
Mỗi khối CBC cần khối bản mã trước đó, nên một luồng không thể chia ra. Hãy chuyển sang AES-GCM hoặc chia tệp thành các đoạn mã hóa độc lập. Cả hai cách đều dùng được mọi nhân, và GCM còn phát hiện sửa đổi.

## Từ văn bản đến bản ghi TLS | wire | From text to a TLS record | Established

Gõ `café` với `é` là một ký tự duy nhất. Chương trình giữ bốn điểm mã Unicode. Kết nối mạng truyền các byte. [UTF-8](https://www.rfc-editor.org/rfc/rfc3629) biểu diễn ký tự cuối bằng hai byte nên chương trình giao năm byte cho thư viện TLS.

```python
message = "café"
data = message.encode("utf-8")
print(len(message), len(data))  # 4 5
print(data.hex(" "))  # 63 61 66 c3 a9
```

### Thư viện thêm gì

Giả sử đã hoàn tất bắt tay. Dùng một bản ghi ứng dụng TLS 1.3 với AES-128-GCM, thẻ xác thực 16 byte và không bọc thông điệp trong giao thức khác. **Bản ghi** là đơn vị dữ liệu TLS bảo vệ cùng nhau.

1. Nối một byte loại nội dung vào thông điệp. Thêm các byte đệm bằng 0 nếu cần.
2. Mã hóa và xác thực bản rõ bên trong. Tiêu đề ngoài vẫn nhìn thấy và được xác thực dưới dạng dữ liệu bổ sung.
3. Gửi tiêu đề ngoài dài năm byte rồi đến dữ liệu mã hóa và thẻ. Trường độ dài chỉ đếm phần sau tiêu đề.

```lab
recordsize
```

Với $n$ byte nội dung và $p$ byte đệm, tổng là $5+n+1+p+16$. Năm byte không đệm chiếm 27 byte. Chưa tính tiêu đề TCP, IP và liên kết. Luồng TCP có thể mang nhiều bản ghi trong một phân đoạn hoặc chia một bản ghi qua nhiều phân đoạn.

### Ở bên nhận

Thư viện đệm bản ghi rồi xác minh trước khi giao dữ liệu cho ứng dụng. Nó bỏ phần đệm và loại nội dung, sau đó ứng dụng giải mã văn bản từ các byte. Thư viện TLS không cần biết ngôn ngữ của văn bản. Xem [RFC 8446, mục 5](https://www.rfc-editor.org/rfc/rfc8446#section-5).

:::check
Bản ghi trong ví dụ dài tổng cộng bao nhiêu byte nếu có tám byte đệm?
Cộng tám vào tổng ban đầu.
Từ 27 byte tăng lên 35.
35

:::exercise
Điều gì thay đổi nếu gửi năm byte trong hai bản ghi không rỗng và không đệm?
Đếm chi phí cố định hai lần.
Tổng thành 49 byte. Ứng dụng có thể cần giữ lại một phần ký tự UTF-8 qua nhiều lần đọc.

## Kênh kề | sidechannels | Side channels | Established

Toán học có thể hoàn hảo trong khi cỗ máy thì thầm ra khóa. **Kênh kề** là mọi hiệu ứng vật lý phụ thuộc vào dữ liệu bí mật: thời gian, điện năng, bức xạ, âm thanh, hoặc trạng thái của bộ nhớ đệm.

### Thời gian

```lab
timing
```

Đặt phép so sánh dừng ở chỗ khác nhau đầu tiên và tìm mã PIN từng chữ số một. Nếu một bí mật có $\ell$ ký hiệu từ bảng chữ cỡ $q$, cuộc tấn công cần khoảng $q\ell$ lần thử thay vì $q^\ell$. Năm 2003, David Brumley và Dan Boneh lấy được khóa RSA của một máy chủ web bằng cách đo thời gian phản hồi qua mạng.

### Các kênh chính

| Kênh | Ví dụ |
|---|---|
| Thời gian | So sánh dừng sớm, rẽ nhánh theo bit khóa trong [bình phương và nhân](#powers) |
| Bộ nhớ đệm | Tra bảng trong AES. Dòng đệm nào được dùng sẽ làm lộ chỉ số |
| Điện năng, bức xạ | Thẻ thông minh. Thống kê trên nhiều lần đo làm lộ các byte khóa |
| Thực thi suy đoán | Spectre và Meltdown đọc bộ nhớ vượt ranh giới tiến trình (2018) |
| Lỗi | Một phép tính RSA bị nhiễu [làm lộ một thừa số](#crt) |

### Lập trình thời gian không đổi

Ba quy tắc bao quát hầu hết trường hợp:

1. Không rẽ nhánh nào phụ thuộc vào bí mật.
2. Không địa chỉ bộ nhớ nào phụ thuộc vào bí mật.
3. Không lệnh nào có thời gian thay đổi, như phép chia, nhận đầu vào bí mật.

```python
def select(bit, a, b):
    """Return a if bit is 1 and b if bit is 0, without branching."""
    mask = -bit  # 0 or ...1111
    return (a & mask) | (b & ~mask)

print(select(1, 1234, 9999), select(0, 1234, 9999))  # 1234 9999
```

Bản thân Python không chạy trong thời gian không đổi. Mã nguồn thật được viết bằng C hoặc hợp ngữ và được kiểm tra bằng công cụ chuyên dụng, vì trình biên dịch có thể biến một mặt nạ cẩn thận trở lại thành phép rẽ nhánh. Năm 2024, vấn đề KyberSlash cho thấy chỉ một lệnh chia trong vài bản cài đặt ML-KEM đã làm rò rỉ dữ liệu bí mật.

:::warning
Đây là lý do mạnh nhất cho quy tắc “đừng tự viết mật mã”. Một bản tự làm cho kết quả đúng vẫn có thể làm lộ khóa của nó.

:::check
Một mã PIN có 6 chữ số, và phép so sánh rò rỉ sau mỗi chữ số. Trong trường hợp xấu nhất, bao nhiêu lần đoán là đủ?
Mười lần cho mỗi chữ số.
$6\cdot10=60$, thay vì một triệu.
60

:::exercise
Có người thêm một độ trễ ngẫu nhiên để che sự khác biệt về thời gian. Cách đó có giải quyết được vấn đề không?
Lấy trung bình sẽ làm gì?
Không. Qua nhiều lần đo, phần ngẫu nhiên bị trung bình hóa mất đi trong khi sự khác biệt vẫn còn. Với nhiễu $\sigma$ và độ khác biệt $\delta$, khoảng $(\sigma/\delta)^2$ lần đo là đủ. Chỉ mã nguồn có thời gian chạy không phụ thuộc vào bí mật mới sửa được nguyên nhân.

## Khóa nằm ở đâu | keystorage | Where keys live | Established

Một khóa 256 bit chiếm 32 byte. Ai sao chép được các byte đó sẽ trở thành bạn. Nơi tốt nhất cho khóa là nơi không thể sao chép nó ra.

### Từ yếu đến mạnh

| Nơi lưu | Ai lấy được khóa | Công dụng điển hình |
|---|---|---|
| Mã nguồn, Git | Mọi người thấy kho mã, mãi mãi | Không bao giờ |
| Tệp có quyền truy cập chặt | Quản trị viên, mã độc có quyền của họ, bản sao lưu | Máy chủ web |
| Tệp mã hóa bằng cụm mật khẩu | Ai biết được cụm mật khẩu | Khóa cá nhân |
| Trình quản lý bí mật, KMS đám mây | Người có quyền truy cập. Việc sử dụng được ghi nhật ký | Ứng dụng |
| TPM, Secure Enclave, Android StrongBox | Không ai. Thiết bị vẫn có thể lạm dụng khóa trong lúc bị xâm nhập | Máy tính xách tay, điện thoại, passkey |
| Thẻ thông minh, khóa bảo mật | Không ai, nếu thiếu thiết bị và mã PIN của nó | Con người, ký mã |
| Mô-đun bảo mật phần cứng (HSM) | Không ai. Nó tự xóa khi bị mở | Nhà cung cấp chứng chỉ, ngân hàng |

Phần cứng giữ khóa bên trong và chỉ cung cấp các phép toán: “ký cái này”, “giải mã cái kia”. Kẻ tấn công chiếm được máy tính có thể dùng khóa một thời gian nhưng không mang nó đi được.

### Vòng đời của một khóa

```mermaid
flowchart LR
  G["Sinh"] --> D["Phân phối"] --> U["Sử dụng"] --> R["Xoay vòng"] --> U
  U --> V["Thu hồi nếu bị lộ"] --> X["Hủy"]
  R --> X
```

- **Một khóa, một mục đích.** Đừng vừa ký vừa giải mã bằng cùng một khóa.
- **Xoay vòng.** Khóa được thay mỗi 90 ngày sẽ hạn chế thiệt hại của một vụ trộm không bị phát hiện. Nếu kẻ tấn công lấy được khóa vào một thời điểm ngẫu nhiên, họ dùng được nó trung bình 45 ngày.
- **Lên kế hoạch cho việc mất khóa.** Nếu khóa duy nhất của một bản sao lưu mất, bản sao lưu cũng mất. [Chia sẻ bí mật](#sharing) cho phép, chẳng hạn, 3 trong 5 người khôi phục nó.

### Bảo vệ tệp khóa

```bash
chmod 600 server.key                              # chỉ chủ sở hữu được đọc
openssl pkey -in server.key -aes256 -out enc.key  # thêm cụm mật khẩu
git log --all --full-history -- '*.key' '*.pem'   # đã từng commit khóa nào chưa?
```

:::warning
Nếu một khóa riêng từng được đẩy lên kho mã, gửi qua email hay dán vào khung chat, hãy coi như nó đã lộ. Xóa tệp không giúp được gì. Hãy tạo khóa mới và [thu hồi](#revocation) chứng chỉ cũ.

:::check
Một khóa dùng chung có trên $n=5$ máy chủ. Nếu mỗi máy chủ bị xâm nhập với xác suất 0,01 mỗi năm, khả năng khóa bị lộ trong một năm là khoảng bao nhiêu phần trăm?
Với xác suất nhỏ, hãy cộng chúng lại.
$1-0.99^5\approx0.049$, tức khoảng 4,9%, xấp xỉ 5%.
5|4.9|4,9|5%

:::exercise
TPM bảo đảm khóa không thể bị sao chép. Máy tính xách tay bị nhiễm mã độc. Mã độc làm được gì, và điều gì thay đổi khi nó bị gỡ bỏ?
Phân biệt giữa dùng và có.
Khi còn hoạt động, nó có thể yêu cầu TPM ký hoặc giải mã thay cho nó. Sau khi bị gỡ, kẻ tấn công không có bản sao của khóa và không làm gì thêm được. Nếu khóa nằm trong một tệp, kẻ tấn công có thể tiếp tục mạo danh bạn.

## Một bản sao lưu, hai loại khóa | envelope | One backup, two kinds of keys | Established

Dịch vụ sao lưu phải thay khóa cho 1.000 tệp lớn. Có phải tải xuống và mã hóa lại từng tệp không? Câu trả lời phụ thuộc vào **khóa nào thay đổi**.

### Ghi một tệp

1. Sinh ngẫu nhiên **khóa mã hóa dữ liệu** (DEK) mới cho tệp. Dùng thư viện mã hóa có xác thực được hỗ trợ. Tuân thủ quy tắc về nonce và tệp lớn của thư viện.
2. Dịch vụ quản lý khóa (KMS) bảo vệ DEK bằng **khóa mã hóa khóa** (KEK). Phép này gọi là bọc khóa. KEK nằm trong dịch vụ.
3. Lưu DEK đã bọc, tham chiếu KEK, tệp đã mã hóa và siêu dữ liệu cần để giải mã có xác thực. Gắn danh tính tệp với dữ liệu được bảo vệ. Tránh ghi khóa rõ vào nhật ký.

```mermaid
flowchart TD
  A["Tệp và DEK"] --> B["Tệp đã mã hóa"]
  C["DEK và khóa KMS"] --> D["DEK đã bọc"]
  B --> E["Gói sao lưu"]
  D --> E
```

Khi khôi phục, dịch vụ được cấp quyền mở bọc DEK rồi xác minh tệp khi giải mã. Chỉ có quyền đọc gói sao lưu thì chưa đủ. Hãy kiểm tra ai còn được yêu cầu mở bọc.

### Thay khóa định kỳ hay xử lý sự cố?

Khi thay KEK định kỳ, nhà cung cấp có thể hỗ trợ bọc lại khóa. Với một DEK mỗi tệp, $1000$ tệp cần $1000$ bản khóa bọc mới nếu phải chuyển tất cả sang KEK mới. Bản mã tệp có thể giữ nguyên khi siêu dữ liệu được xác thực cho phép. Đổi phiên bản KEK mặc định có thể chỉ tác động đến lần ghi sau.

Nếu DEK đã lộ, bọc lại cùng DEK vẫn để khóa đó bị lộ. Hãy theo quy trình xử lý sự cố, sinh DEK mới và mã hóa lại dữ liệu bị ảnh hưởng. Các bản sao người khác đã lấy vẫn là rủi ro riêng. Xem [mã hóa phong bì](https://cloud.google.com/kms/docs/envelope-encryption).

:::check
Tiến trình khôi phục tải được gói nhưng không dùng được KEK. Nếu không có khóa khác, nó khôi phục được bao nhiêu trong mười tệp?
Thao tác đầu tiên là gì?
Không mở bọc được DEK nào nên khôi phục được 0 tệp.
0|không

:::exercise
Cần làm gì trước khi ngừng dùng phiên bản KEK cũ?
Nghĩ tới các thế hệ sao lưu cũ hơn.
Kiểm kê mọi tham chiếu kể cả ảnh chụp còn lưu. Thử khôi phục bằng phiên bản mới và giữ an toàn phiên bản cũ cho các bản sao vẫn cần nó.
