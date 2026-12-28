# 1. Định hướng | Đọc byte, nhận diện khóa và xác định điều gì đáng tin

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

## Bạn tin khóa nào? | trust | Which key do you trust? | Established

Bạn tải bản cập nhật, giá trị băm SHA-256 và chữ ký. Mọi thứ đều khớp. Trước khi cài, hãy hỏi bạn lấy **khóa kiểm tra chữ ký** từ đâu.

### Ba loại bằng chứng

| Bằng chứng | Có thể kết luận gì? | Còn cần gì? |
|---|---|---|
| [Giá trị băm](#hashes) khớp | Dữ liệu phù hợp với giá trị băm dự kiến, trừ trường hợp va chạm | Một bản giá trị băm đáng tin |
| [Chữ ký](#signatures) hợp lệ | Dữ liệu đã ký được kiểm tra thành công với khóa công khai này | Căn cứ để gắn khóa đó với nhà phát hành |
| [Chứng chỉ](#certificate) hợp lệ | Bên cấp đáng tin đã gắn khóa với danh tính và mục đích sử dụng | Đối chiếu danh tính và mục đích với điều bạn cần |

Nhà phát hành giữ bí mật **khóa ký riêng**. Mọi khách hàng đều có thể giữ **khóa công khai để kiểm tra**. Nếu $n=500$ khách hàng kiểm tra cùng bản cập nhật, nhà phát hành chỉ cần một khóa ký và phân phối 500 bản sao của cùng một khóa công khai. Khách hàng không cần bí mật dùng để ký.

### Theo dõi quyết định

Bản cài đặt trước đã chứa khóa công khai của nhà phát hành. Trình cập nhật dùng khóa ấy để kiểm tra chữ ký, rồi kiểm tra tên sản phẩm và phiên bản đã ký. Máy chủ tải xuống trả về một bản cũ có chữ ký hợp lệ. Chữ ký vẫn đúng nhưng cài bản cũ có thể làm mất một bản vá. Hãy so sánh phiên bản đã ký với phiên bản tối thiểu lưu trên thiết bị.

### Liên hệ với HTTPS

Với trang web, trình duyệt bắt đầu bằng tên máy chủ và kho tin cậy. Bên cấp ký chứng chỉ. Trong [bắt tay TLS](#tls) đầy đủ dùng chứng chỉ, máy chủ dùng khóa riêng của mình để ký dữ liệu mới của phiên bắt tay. Quá trình trao đổi khóa tạm thời và hàm dẫn xuất khóa tạo ra các khóa riêng cho lưu lượng. Chứng chỉ máy chủ có thể công khai suốt quá trình.

:::check
Trong 500 khách hàng, bao nhiêu người cần bản sao khóa ký riêng của nhà phát hành để kiểm tra tệp?
Nửa nào của cặp khóa dùng để kiểm tra?
Không ai cả. Mọi khách hàng đều dùng phần công khai.
0|không|khong

:::exercise
Một máy chủ cung cấp tệp, giá trị băm khớp và một khóa ký lạ. Cần bằng chứng gì để tiếp tục?
Tìm một thứ bạn đã tin cậy trước khi kết nối đến máy chủ này.
Kiểm tra bản phát hành bằng khóa mà trình cập nhật đã tin cậy hoặc khóa được nhà phát hành xác thực qua một kênh độc lập. Kiểm tra cả tên sản phẩm lẫn phiên bản. Tải lại từ cùng máy chủ không đem lại bằng chứng độc lập.

## Bản đồ các loại mã hóa | families | A map of every kind of encryption | Established

Bài này là một bảng tra cứu. Nhiều cái tên ở đây còn mới, và bạn chưa cần biết chúng. Hãy quay lại đây mỗi khi muốn xem một bài nằm ở đâu trong bức tranh chung.

### Hai câu hỏi phân loại gần như mọi thứ

Thứ nhất: hai bên có dùng **cùng một khóa** không? Nếu có, đó là hệ mã **đối xứng**. Nếu có một khóa công khai và một khóa riêng, đó là hệ mã **bất đối xứng**, còn gọi là khóa công khai. Thứ hai: nó có **trụ được trước máy tính lượng tử** không? Các hệ đối xứng với khóa dài thì trụ được. Các hệ khóa công khai phổ biến hiện nay thì không, do [thuật toán Shor](#shor).

```mermaid
flowchart TD
  R["Các công cụ mật mã"] --> S["Cùng khóa: đối xứng"]
  R --> P["Cặp khóa: bất đối xứng"]
  R --> N["Không khóa: hàm băm"]
  S --> S1["Mã hóa: AES, ChaCha20"]
  S --> S2["Xác thực: HMAC, GMAC"]
  P --> P1["Cổ điển: RSA, Diffie-Hellman, đường cong elliptic"]
  P --> P2["Hậu lượng tử: ML-KEM, ML-DSA, SLH-DSA"]
```

### Bảng tổng hợp

| Loại | Tác dụng | Ví dụ | Công dụng điển hình |
|---|---|---|---|
| Mật mã cổ điển | Dời chỗ hoặc thay chữ cái | Caesar, Vigenère, Enigma | Chỉ để học và tìm hiểu lịch sử |
| Sổ khóa dùng một lần | Bí mật hoàn hảo với khóa dài bằng thông điệp | XOR với các byte ngẫu nhiên | Đôi khi trong ngoại giao |
| Mã khối | Xáo trộn một khối có độ dài cố định | AES, 3DES (đã ngừng dùng) | Nền tảng cho các chế độ hoạt động |
| Mã dòng | Sinh dòng khóa để XOR | ChaCha20, RC4 (đã bị phá) | Điện thoại, VPN, TLS |
| Mã hóa có xác thực | Che giấu và phát hiện sửa đổi | AES-GCM, ChaCha20-Poly1305 | Gần như mọi hệ thống mới |
| Mã hóa ổ đĩa | Mã hóa từng sector mà không tốn thêm chỗ | AES-XTS | BitLocker, FileVault, LUKS |
| Mã hóa giữ định dạng | Kết quả có cùng định dạng với đầu vào | FF1 | Số thẻ trong cơ sở dữ liệu cũ |
| Mã hóa khóa công khai, KEM | Ai cũng gửi được cho chủ khóa | RSA-OAEP, ECIES, ML-KEM | Chuyển giao một khóa đối xứng |
| Thỏa thuận khóa | Hai bên cùng tạo ra một khóa chung | X25519, ECDH, DH | TLS, SSH, Signal, WireGuard |
| Chữ ký số | Kiểm tra thông điệp bằng khóa công khai | RSA-PSS, ECDSA, Ed25519, ML-DSA | Chứng chỉ, cập nhật phần mềm |
| Mã hóa đồng cấu | Tính toán trên dữ liệu đã mã hóa | Paillier, BFV, CKKS, TFHE | Thống kê kín, tra cứu kín |
| Dựa trên danh tính hoặc thuộc tính | Một cái tên hoặc một chính sách đóng vai trò khóa | Boneh–Franklin, CP-ABE | Kiểm soát truy cập chuyên biệt |

**Băm** và **biểu diễn mã** (encoding) thường bị nhầm với mã hóa. Hàm băm như SHA-256 không có khóa và không đảo ngược được. Cách biểu diễn như Base64 không có khóa và ai cũng đảo ngược được. Cả hai đều không phải là mã hóa.

### Vì sao hệ thống thực tế phối hợp chúng

Mã hóa đối xứng xử lý hàng gigabyte mỗi giây, nhưng hai bên phải có chung khóa trước đã. Các phương pháp khóa công khai giải quyết bước đầu tiên đó, nhưng chúng chậm và chỉ xử lý được đầu vào nhỏ. Vì vậy một kết nối web dùng thỏa thuận khóa để tạo khóa, chữ ký để chứng minh danh tính, và mã hóa có xác thực cho dữ liệu. Bài [mã hóa lai](#hybrid) và bài [TLS](#tls) ghép các phần này lại.

Nếu $n$ người đều muốn có kênh riêng cho từng cặp, chỉ dùng khóa đối xứng sẽ cần $\frac{n(n-1)}{2}$ bí mật khác nhau. Dùng cặp khóa thì chỉ cần $n$.

:::check
Cần bao nhiêu khóa đối xứng cho 20 người nếu mỗi cặp dùng một khóa riêng?
Dùng công thức với n = 20.
$20\cdot19/2=190$ khóa, so với 20 cặp khóa.
190

:::exercise
Có người lưu mật khẩu “được mã hóa bằng Base64”. Hãy giải thích vấn đề trong một câu.
Base64 có dùng khóa không?
Base64 là một cách biểu diễn không có khóa, nên bất kỳ ai thấy văn bản đã lưu đều đổi ngay lại thành mật khẩu được.
