# 1. Định hướng | Mật mã học làm gì, và bản đồ của mọi loại mã hóa

## Mật mã học dùng để làm gì | start | What cryptography is for | Established

Bạn gửi một thông điệp qua một mạng thuộc về người khác. Họ có thể đọc nó, sửa nó, phát lại nó, hoặc giả làm bạn. Mật mã học là tập hợp các công cụ toán học giúp thông điệp vẫn dùng được bất chấp điều đó. Bài này gọi tên các mục tiêu. Mỗi bài về sau xây dựng một công cụ phục vụ chúng.

### Bốn mục tiêu

| Mục tiêu | Câu hỏi được trả lời | Công cụ chính | Ở đâu trong khóa học |
|---|---|---|---|
| **Bảo mật** | Ai đọc được nội dung này? | Mã hóa | [Mã khối](#blockciphers), [RSA](#rsa) |
| **Toàn vẹn** | Nội dung có bị sửa không? | Hàm băm và mã xác thực | [Hàm băm](#hashes), [MAC](#macs) |
| **Xác thực** | Tôi đang nói chuyện với ai? | Chữ ký và chứng chỉ | [Chữ ký](#signatures), [Chứng chỉ](#certificate) |
| **Chống chối bỏ** | Người ký có thể chối về sau không? | Chỉ có chữ ký | [Chữ ký](#signatures) |

Mã hóa chỉ đem lại mục tiêu đầu tiên. Một sai lầm thường gặp là mã hóa dữ liệu rồi cho rằng dữ liệu cũng được bảo vệ khỏi việc bị sửa. Trong nhiều hệ thống thì không, và [bài về sổ khóa dùng một lần](#onetimepad) cho thấy kẻ tấn công dễ dàng sửa một thông điệp mà chính họ không đọc được.

:::definition Từ vựng cơ bản
**Bản rõ** là thông điệp đọc được $m$. **Bản mã** là thông điệp đã xáo trộn $c$. **Khóa** $k$ là một bí mật ngắn điều khiển việc xáo trộn. Mã hóa và giải mã là hai hàm thỏa mãn $D_k(E_k(m))=m$. Một **hệ mã** là một cặp hàm như vậy.

### Khóa là bí mật duy nhất

:::theorem Nguyên lý Kerckhoffs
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

Nếu chứng chỉ là vấn đề bạn cần giải quyết gấp, hãy mở **Lộ trình khóa học** và đi theo lộ trình ngắn. Lộ trình này bỏ qua phần lớn toán học và bạn có thể quay lại sau.

:::check
Một tệp được gửi đến ở dạng mã hóa, nhưng trên đường đi kẻ tấn công đã đảo vài bit mà không ai nhận ra. Mục tiêu nào trong bốn mục tiêu đã thất bại?
Mã hóa che giấu nội dung. Hãy hỏi mục tiêu nào nói về việc bị sửa.
Tính toàn vẹn đã thất bại. Tính bảo mật có thể vẫn còn, vì kẻ tấn công chưa hề đọc được tệp.
toàn vẹn|tính toàn vẹn|toan ven|integrity

:::exercise
Một nhà cung cấp nói sản phẩm của họ an toàn vì thuật toán mã hóa là bí mật kinh doanh. Bạn trả lời thế nào?
Áp dụng nguyên lý Kerckhoffs, và nghĩ xem ai đã thẩm định thuật toán đó.
Việc giấu thuật toán là một dấu hiệu đáng ngờ. Nó sẽ lộ, chẳng hạn qua dịch ngược, và cho đến lúc đó chưa có chuyên gia độc lập nào kiểm tra nó. Hãy hỏi sản phẩm dùng thuật toán, chế độ và độ dài khóa nào đã được công bố.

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
| Chữ ký số | Chứng minh ai đã ký | RSA-PSS, ECDSA, Ed25519, ML-DSA | Chứng chỉ, bản cập nhật phần mềm |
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
