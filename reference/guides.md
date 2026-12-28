## ref-p-256

### One curve, three labels

NIST’s P-256, SECG’s secp256r1 and the X9.62 name prime256v1 identify the same parameters. The object identifier is `1.2.840.10045.3.1.7`. A certificate viewer may print any of these. The similarly named [secp256k1](#ref-secp256k1) has different parameters.

### Where the number comes from

The short Weierstrass equation is $y^2\equiv x^3-3x+b\pmod p$. The standard fixes $b$ and the prime

$$p=2^{256}-2^{224}+2^{192}+2^{96}-1.$$

A coordinate is an integer between zero and $p-1$. It fits in 32 bytes. Select either encoding of the standard’s public base point below. In compressed form the prefix identifies which parity of $y$ to use. The bar widths are schematic. The coordinate bytes are real.

```lab
pointbytes
```

For a geometric picture, move the points on this illustrative real curve. It demonstrates the geometry behind the group law. P-256 instead uses discrete field coordinates.

```lab
curvereal
```

### Read a certificate

```bash
openssl x509 -in leaf.pem -noout -text
```

Look under **Subject Public Key Info** for the curve. [ECDSA](#ref-ecdsa) uses a key for signatures. [ECDHE](#ref-ecdhe) uses temporary shares for agreement. The issuer’s signature, leaf public key and TLS group can each be different. Check the [policy scope](#december) for your trust program and [migration plan](#rollout).

| Named curve | Field bits | Uncompressed point |
|---|---|---|
| P-256 | 256 | 65 B |
| [P-384](#ref-p-384) | 384 | 97 B |
| [P-521](#ref-p-521) | 521 | 133 B |

:::check
How many bytes encode the two raw P-256 coordinates without a prefix?
Divide each width by eight.
Two 32-byte fields need 64 bytes. A certificate contains additional structure.
64
---
### Một đường cong, ba tên

P-256 của NIST, secp256r1 của SECG và prime256v1 của X9.62 chỉ cùng bộ tham số. Mã định danh đối tượng là `1.2.840.10045.3.1.7`. Trình xem có thể dùng bất kỳ tên nào. [secp256k1](#ref-secp256k1) có tên gần giống nhưng tham số khác.

### Ý nghĩa con số

Phương trình Weierstrass ngắn là $y^2\equiv x^3-3x+b\pmod p$. Tiêu chuẩn ấn định $b$ và số nguyên tố

$$p=2^{256}-2^{224}+2^{192}+2^{96}-1.$$

Mỗi tọa độ là số nguyên từ 0 đến $p-1$, vừa 32 byte. Chọn cách biểu diễn điểm cơ sở công khai chuẩn dưới đây. Ở dạng nén, tiền tố cho biết tính chẵn lẻ của $y$. Chiều rộng các thanh chỉ để minh họa. Các byte tọa độ là giá trị thật.

```lab
pointbytes
```

Di chuyển các điểm trên đường cong thực minh họa để thấy hình học của phép toán nhóm. P-256 dùng tọa độ rời rạc trên trường hữu hạn.

```lab
curvereal
```

### Đọc chứng chỉ

```bash
openssl x509 -in leaf.pem -noout -text
```

Xem đường cong trong **Subject Public Key Info**. [ECDSA](#ref-ecdsa) dùng khóa để ký. [ECDHE](#ref-ecdhe) dùng phần khóa tạm để thỏa thuận. Chữ ký bên cấp, khóa công khai đầu cuối và nhóm TLS có thể khác nhau. Kiểm tra [phạm vi chính sách](#december) của chương trình tin cậy và [kế hoạch chuyển đổi](#rollout).

| Đường cong | Số bit trường | Điểm không nén |
|---|---|---|
| P-256 | 256 | 65 B |
| [P-384](#ref-p-384) | 384 | 97 B |
| [P-521](#ref-p-521) | 521 | 133 B |

:::check
Hai tọa độ P-256 thô cần bao nhiêu byte khi bỏ tiền tố?
Chia độ dài mỗi tọa độ cho tám.
Hai trường 32 byte cần 64 byte. Chứng chỉ còn có cấu trúc khác.
64

## ref-aes-256
### What does 256 change?

AES became a US federal standard in 2001. The 2023 editorial update clarified the key schedules. A 32-byte AES-256 key fills eight 32-bit words. An AES block still holds 16 bytes in a four-by-four array. The key schedule supplies the initial key addition and fourteen round keys.

```lab
aeswidth
```

### One file, several possible meanings

A 48-byte plaintext fills three AES blocks. With [GCM](#ref-gcm) and a 16-byte tag, the ciphertext and tag occupy 64 bytes before storing the nonce or header. A 48-byte plaintext encrypted with CBC and PKCS-style padding also produces 64 ciphertext bytes, because a whole padding block is added. Length alone cannot distinguish the two formats.

:::exercise
An export advertises AES-256. What else must the importer know?
Identify what sits around the cipher.
Establish the mode, key source, IV or nonce, tag or integrity scheme, padding if relevant and the file layout. If a password is involved, include the derivation function and its parameters.
---
### Số 256 thay đổi điều gì?

AES trở thành tiêu chuẩn liên bang Mỹ năm 2001. Bản biên tập năm 2023 làm rõ lịch khóa. Khóa AES-256 dài 32 byte gồm tám từ 32 bit. Khối AES vẫn giữ 16 byte theo mảng bốn hàng bốn cột. Lịch khóa cung cấp khóa ban đầu và mười bốn khóa vòng.

```lab
aeswidth
```

### Một tệp, nhiều cách hiểu

Bản rõ 48 byte vừa ba khối AES. Với [GCM](#ref-gcm) và thẻ 16 byte, bản mã cùng thẻ chiếm 64 byte trước khi lưu nonce hoặc tiêu đề. Cùng bản rõ đó mã hóa CBC với đệm kiểu PKCS cũng tạo 64 byte bản mã vì thêm trọn một khối đệm. Chỉ nhìn độ dài không phân biệt được hai định dạng.

:::exercise
Tệp xuất ghi AES-256. Bên nhập cần biết thêm gì?
Xét các thành phần quanh bộ mã.
Xác định chế độ, nguồn khóa, IV hoặc nonce, thẻ hoặc cơ chế toàn vẹn, quy tắc đệm nếu có và bố cục tệp. Nếu có mật khẩu, cần biết hàm dẫn xuất cùng tham số.

## ref-sha-1
### Two fields that look alike

In a certificate viewer, the **thumbprint** is calculated over the encoded certificate. The **signature algorithm** records how the issuer signed the certificate body. A viewer can show a SHA-1 thumbprint for a certificate signed using SHA-256.

```bash
openssl x509 -in leaf.pem -noout -fingerprint -sha256
openssl x509 -in leaf.pem -noout -text
```

The first command chooses the fingerprint hash. The second displays the stored signature algorithm. Neither changes the certificate. SHA-1 is a legacy hash. Use an approved modern profile for new signatures and check applicable retirement policies.

```lab
digestwidth
```

:::exercise
Does a 40-digit Windows thumbprint alone justify requesting a replacement leaf?
Identify which field the CA signed.
No. Inspect the signature algorithm, signing key and validation policy. Changing a viewer’s fingerprint display cannot update a CA signature.
---
### Hai trường dễ nhầm

Trong trình xem chứng chỉ, **dấu vân tay** được tính trên toàn bộ chứng chỉ đã mã hóa theo định dạng. **Thuật toán chữ ký** cho biết cách bên cấp ký phần thân. Trình xem có thể hiện dấu vân tay SHA-1 cho chứng chỉ được ký bằng SHA-256.

```bash
openssl x509 -in leaf.pem -noout -fingerprint -sha256
openssl x509 -in leaf.pem -noout -text
```

Lệnh đầu chọn hàm băm dấu vân tay. Lệnh sau hiện thuật toán chữ ký đã lưu. Cả hai giữ nguyên chứng chỉ. SHA-1 là hàm băm cũ. Hãy dùng cấu hình hiện đại được phê duyệt cho chữ ký mới và xem chính sách ngừng sử dụng áp dụng.

```lab
digestwidth
```

:::exercise
Chỉ thấy dấu vân tay Windows dài 40 chữ số có cần yêu cầu cấp lại chứng chỉ đầu cuối không?
Xác định phần CA đã ký.
Không. Kiểm tra thuật toán chữ ký, khóa ký và chính sách xác minh. Đổi cách hiện dấu vân tay không làm đổi chữ ký CA.

## ref-sha-256
### Follow three bytes

The ASCII text `abc` occupies 24 bits. SHA-256 appends one set bit, enough zero bits to reach 448 bits modulo 512, then a 64-bit length. Here $24+1+423+64=512$, exactly one block. Each block updates eight 32-bit state words. The final eight words give 32 bytes or 64 hex digits.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest())
# ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
```

Enter `abc` in both fields, then add one space to the second. The input bytes determine the digest. A trusted expected digest is required to verify a download.

```lab
sha
```

:::check
How many complete SHA-256 blocks are processed for 56 bytes of input, including padding?
The length field alone occupies eight bytes.
Two blocks. The mandatory set bit no longer fits after reserving the length in the first block.
2
---
### Theo dõi ba byte

Chuỗi ASCII `abc` chiếm 24 bit. SHA-256 nối một bit 1, thêm bit 0 để độ dài đồng dư 448 theo môđun 512 rồi nối độ dài 64 bit. Ở đây $24+1+423+64=512$, vừa một khối. Mỗi khối cập nhật tám từ trạng thái 32 bit. Tám từ cuối tạo 32 byte hay 64 chữ số hệ 16.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest())
# ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
```

Nhập `abc` ở cả hai ô rồi thêm một khoảng trắng vào ô thứ hai. Các byte đầu vào quyết định kết quả băm. Cần giá trị băm chuẩn đáng tin để kiểm tra tệp tải xuống.

```lab
sha
```

:::check
Xử lý bao nhiêu khối SHA-256 cho đầu vào 56 byte tính cả đệm?
Riêng trường độ dài chiếm tám byte.
Hai khối. Sau khi dành chỗ cho độ dài trong khối đầu thì không còn chỗ cho bit 1 bắt buộc.
2

## ref-tls-server-certificate
### What the browser actually learns

1. A browser requesting `https://api.example.test` expects the identity `api.example.test`. SNI helps the listener select a certificate.
2. The client builds a path to a local trust anchor and checks constraints, time and intended purpose. It matches the requested identity against the SAN.
3. In a full certificate-based TLS 1.3 handshake, CertificateVerify proves possession of the signing key over handshake context. Finished authenticates the handshake transcript using derived key material.
4. Symmetric traffic keys protect the HTTP request. The public certificate can be distributed freely.

```lab
san
```

Repeat these checks separately when a [reverse proxy](#proxy) opens a connection to an origin server. Its expected name and trusted issuers may differ.
---
### Trình duyệt biết được gì?

1. Trình duyệt yêu cầu `https://api.example.test` cần danh tính `api.example.test`. SNI giúp điểm cuối chọn chứng chỉ.
2. Máy khách xây đường đến mốc tin cậy cục bộ, kiểm tra ràng buộc, thời hạn và mục đích. Nó đối chiếu danh tính yêu cầu với SAN.
3. Trong bắt tay TLS 1.3 đầy đủ dùng chứng chỉ, CertificateVerify chứng minh việc giữ khóa ký trên ngữ cảnh bắt tay. Finished xác thực bản ghi bắt tay bằng vật liệu khóa đã dẫn xuất.
4. Khóa lưu lượng đối xứng bảo vệ yêu cầu HTTP. Có thể phân phối công khai chứng chỉ.

```lab
san
```

Lặp lại các bước riêng khi [proxy ngược](#proxy) mở kết nối đến máy chủ gốc. Tên dự kiến và các bên cấp tin cậy có thể khác.

## ref-self-signed-certificate
### Signature and trust

Self-issued means the subject and issuer name identify the same entity. A self-signed certificate additionally verifies with its own key. A private CA can instead sign a separate leaf. That leaf is CA-issued even if the root is self-signed.

### Change one assumption

The client always requests api.example.test. Select the SAN on the presented leaf. Only the lab CA root can be installed in this model. There is no direct leaf trust. Dates, purpose and signatures are valid.

```lab
localtrust
```

A private CA scales across managed clients when its root is deliberately distributed through policy. Treat that distribution as a trust decision. Use the [local test](#lab-self) to verify the distinction without installing a system root.
---
### Chữ ký và tin cậy

Tự cấp nghĩa là tên chủ thể và bên cấp chỉ cùng thực thể. Chứng chỉ tự ký còn xác minh được bằng chính khóa của nó. CA riêng có thể ký chứng chỉ đầu cuối riêng biệt. Chứng chỉ đó do CA cấp dù gốc tự ký.

### Thay đổi từng giả định

Máy khách luôn yêu cầu api.example.test. Chọn SAN trên chứng chỉ đầu cuối. Mô hình chỉ cho phép cài gốc CA thử nghiệm và không tin trực tiếp chứng chỉ đầu cuối. Ngày, mục đích và chữ ký đều hợp lệ.

```lab
localtrust
```

CA riêng có thể phục vụ nhiều máy khách được quản lý khi gốc được phân phối có chủ đích qua chính sách. Đây là quyết định tin cậy. Dùng [thử nghiệm cục bộ](#lab-self) để phân biệt mà không cài gốc vào hệ thống.
## ref-tls-1-0
### A historical trace

The 1999 specification assigned version bytes `03 01` to TLS 1.0. It used a combination of MD5 and SHA-1 in its pseudorandom function. With CBC, the first record used an initial IV from key material and subsequent records chained from the previous record. [TLS 1.1](#ref-tls-1-1) changed that record boundary.

For historical analysis, distinguish a record header from the negotiated version. A modern compatibility header can contain an earlier value. [RFC 8996](https://www.rfc-editor.org/rfc/rfc8996.html) rules out negotiating TLS 1.0 and 1.1.

[Compare all four handshakes](#lab-handshake)
---
### Đọc bản ghi lịch sử

Đặc tả năm 1999 gán các byte phiên bản `03 01` cho TLS 1.0. Hàm giả ngẫu nhiên kết hợp MD5 và SHA-1. Với CBC, bản ghi đầu dùng IV từ vật liệu khóa và các bản sau nối từ bản trước. [TLS 1.1](#ref-tls-1-1) thay đổi ranh giới này.

Khi phân tích tài liệu cũ, phân biệt tiêu đề bản ghi với phiên bản đã thỏa thuận. Tiêu đề tương thích hiện đại có thể chứa giá trị cũ. [RFC 8996](https://www.rfc-editor.org/rfc/rfc8996.html) loại bỏ thỏa thuận TLS 1.0 và 1.1.

[So sánh bốn kiểu bắt tay](#lab-handshake)

## ref-tls-1-1
### Where the extra bytes go

In a historical CBC record using AES, the explicit IV occupies one AES block, 16 bytes. The encrypted portion includes the content, a MAC and padding in the original construction. The IV travels with the record. Protocol version `03 02` identifies TLS 1.1 in its original specification.

### A compatibility ticket

The server now accepts 1.2 and 1.3. The desktop browser succeeds, but an old background service stops before receiving a certificate. Identify the runtime and TLS stack actually used by that service. If it supports only 1.1, update the client and retest. Reissuing the server certificate cannot create a shared version. See [RFC 8996](https://www.rfc-editor.org/rfc/rfc8996.html).

[Compare all four handshakes](#lab-handshake)
---
### Các byte tăng thêm nằm ở đâu?

Trong bản ghi CBC lịch sử dùng AES, IV tường minh chiếm một khối AES, tức 16 byte. Theo cấu trúc ban đầu, phần mã hóa chứa nội dung, MAC và đệm. IV đi cùng bản ghi. Giá trị `03 02` chỉ TLS 1.1 trong đặc tả gốc.

### Phiếu hỗ trợ tương thích

Máy chủ hiện nhận phiên bản 1.2 và 1.3. Trình duyệt hoạt động nhưng dịch vụ nền cũ dừng trước khi nhận chứng chỉ. Xác định môi trường chạy và thư viện TLS thực tế của dịch vụ. Nếu chỉ hỗ trợ 1.1, cập nhật máy khách rồi thử lại. Cấp lại chứng chỉ máy chủ không tạo phiên bản chung. Xem [RFC 8996](https://www.rfc-editor.org/rfc/rfc8996.html).

[So sánh bốn kiểu bắt tay](#lab-handshake)

## ref-tls-1-2
### Read the handshake in four flights

For a fresh, certificate-authenticated ECDHE connection without client authentication, the client sends ClientHello. The server selects parameters and returns its certificate and signed temporary key share. The client then sends its key share and Finished. The server confirms with Finished. In the ordinary full exchange, the client waits two network round trips before sending the request.

### Read the negotiated suite

| Component | Meaning in this example |
|---|---|
| ECDHE | Ephemeral agreement |
| RSA | Authentication of the server exchange |
| AES_128_GCM | Record protection with a 128-bit AES key |
| SHA256 | Hash for the TLS 1.2 PRF |

The CA signature on the certificate can use a different hash. Version 1.2 permits many profiles. Consult [RFC 9325](https://www.rfc-editor.org/rfc/rfc9325.html) for deployment guidance and [compare the exchanges](#lab-handshake).
---
### Đọc bốn lượt truyền bắt tay

Với kết nối ECDHE mới dùng chứng chỉ máy chủ và không xác thực máy khách, máy khách gửi ClientHello. Máy chủ chọn tham số, trả chứng chỉ và phần khóa tạm có chữ ký. Máy khách gửi phần khóa và Finished. Máy chủ xác nhận bằng Finished. Trong bắt tay đầy đủ thông thường, máy khách chờ hai vòng khứ hồi trước khi gửi yêu cầu.

### Đọc bộ mã đã thỏa thuận

| Thành phần | Ý nghĩa trong ví dụ |
|---|---|
| ECDHE | Thỏa thuận khóa tạm thời |
| RSA | Xác thực trao đổi phía máy chủ |
| AES_128_GCM | Bảo vệ bản ghi bằng khóa AES 128 bit |
| SHA256 | Hàm băm cho PRF của TLS 1.2 |

CA có thể ký chứng chỉ bằng hàm băm khác. Phiên bản 1.2 cho phép nhiều cấu hình. Xem [RFC 9325](https://www.rfc-editor.org/rfc/rfc9325.html) để triển khai và [so sánh trao đổi](#lab-handshake).

## ref-tls-1-3
### Why one round trip can suffice

A client anticipates the group and sends a share in ClientHello. If the server accepts it, both sides can derive handshake keys after ServerHello. The server sends encrypted extensions, its certificate, CertificateVerify and Finished. The client verifies them and can send its own Finished followed by the request. A HelloRetryRequest adds another exchange.

### Read three independent fields

| Observation | Meaning |
|---|---|
| TLS_AES_256_GCM_SHA384 | Record cipher and key schedule hash |
| X25519 | Negotiated group |
| ecdsa_secp256r1_sha256 | Handshake signature scheme |

A legacy version field of `03 03` can appear in a 1.3 trace. Look for `03 04` in the selected supported_versions extension. Resumed connections can differ. Early data requires separate [replay controls](#replay). See [example traces](https://www.rfc-editor.org/rfc/rfc8448.html) and [compare full handshakes](#lab-handshake).
---
### Vì sao một vòng khứ hồi có thể đủ?

Máy khách dự đoán nhóm và gửi phần khóa trong ClientHello. Nếu máy chủ chấp nhận, hai bên có thể dẫn xuất khóa bắt tay sau ServerHello. Máy chủ gửi phần mở rộng mã hóa, chứng chỉ, CertificateVerify và Finished. Máy khách xác minh rồi có thể gửi Finished cùng yêu cầu tiếp theo. HelloRetryRequest làm tăng thêm một lượt trao đổi.

### Đọc ba trường độc lập

| Quan sát | Ý nghĩa |
|---|---|
| TLS_AES_256_GCM_SHA384 | Bộ mã bản ghi và hàm băm lịch khóa |
| X25519 | Nhóm đã thỏa thuận |
| ecdsa_secp256r1_sha256 | Lược đồ chữ ký bắt tay |

Trường phiên bản cũ `03 03` có thể xuất hiện trong bản ghi 1.3. Tìm `03 04` trong phần mở rộng supported_versions được chọn. Phiên nối lại có thể khác. Dữ liệu sớm cần [kiểm soát phát lại](#replay) riêng. Xem [bản ghi mẫu](https://www.rfc-editor.org/rfc/rfc8448.html) và [so sánh bắt tay đầy đủ](#lab-handshake).

## lab-handshake|Compare TLS 1.0 through 1.3|So sánh TLS 1.0 đến 1.3|tls
A client has finished opening TCP. Set the round trip to 80 ms. Predict when it can send the first HTTP request, then change the version. This diagram groups messages travelling in the same direction into flights. It illustrates timing without enabling retired protocols.

```lab
tlsflights
```

### Assumptions

A new server-authenticated session, negligible processing time, no client certificate, resumption, early data or retry. The lines show message order. Delay is calculated separately. The model stops when the client sends the request.

| Version | What to look for |
|---|---|
| [TLS 1.0](#ref-tls-1-0) | Historical CBC record chaining |
| [TLS 1.1](#ref-tls-1-1) | Explicit CBC IV |
| [TLS 1.2](#ref-tls-1-2) | A suite can name authentication and key exchange |
| [TLS 1.3](#ref-tls-1-3) | Initial key share and independent signature negotiation |

:::check
At 80 ms RTT, how many milliseconds does a full TLS 1.2 handshake take in this model?
Count both return journeys.
Two round trips take 160 ms. The TLS 1.3 example takes 80 ms.
160
---
Máy khách đã mở TCP. Đặt thời gian khứ hồi 80 ms. Dự đoán khi nào có thể gửi yêu cầu HTTP đầu tiên rồi đổi phiên bản. Sơ đồ gom các thông điệp cùng chiều thành từng lượt. Mô hình minh họa thời gian mà không cần bật giao thức đã loại bỏ.

```lab
tlsflights
```

### Giả định

Phiên mới xác thực máy chủ, thời gian xử lý không đáng kể, không có chứng chỉ máy khách, nối lại phiên, dữ liệu sớm hay thử lại. Các đường biểu diễn thứ tự thông điệp. Độ trễ tính riêng. Mô hình dừng khi máy khách gửi yêu cầu.

| Phiên bản | Điểm cần quan sát |
|---|---|
| [TLS 1.0](#ref-tls-1-0) | Nối bản ghi CBC kiểu cũ |
| [TLS 1.1](#ref-tls-1-1) | IV tường minh của CBC |
| [TLS 1.2](#ref-tls-1-2) | Bộ mã có thể nêu xác thực và trao đổi khóa |
| [TLS 1.3](#ref-tls-1-3) | Phần khóa ban đầu và thỏa thuận chữ ký riêng |

:::check
Với RTT 80 ms, bắt tay đầy đủ TLS 1.2 trong mô hình mất bao nhiêu mili giây?
Đếm hai vòng khứ hồi.
Hai vòng mất 160 ms. Ví dụ TLS 1.3 mất 80 ms.
160

## lab-self|OpenSSL · verify a self-signed leaf|OpenSSL · xác minh chứng chỉ đầu cuối tự ký|ownca
Use OpenSSL 3.5 on a local POSIX shell. This exercise creates a disposable key without a passphrase in a private temporary directory. It installs nothing. Run each block in the same shell.

### Create one local identity

```bash
umask 077
work=$(mktemp -d) && cd "$work" || exit 1
openssl req -new -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 \
  -noenc -keyout leaf.key -out leaf.pem -days 2 -subj /CN=localhost \
  -addext 'subjectAltName=DNS:localhost' \
  -addext 'basicConstraints=critical,CA:FALSE' \
  -addext 'extendedKeyUsage=serverAuth'
```

### Change one input at a time

```bash
openssl verify -no-CAfile -no-CApath -no-CAstore leaf.pem
openssl verify -trusted leaf.pem -check_ss_sig -purpose sslserver -verify_hostname localhost leaf.pem
openssl verify -trusted leaf.pem -check_ss_sig -purpose sslserver -verify_hostname other.test leaf.pem
```

Expect a self-signed error, then OK, then a hostname mismatch. The middle command explicitly trusts this exact file for that invocation. A valid self-signature alone cannot tell a client whom to trust. Keep the files for the [Linux lab](#lab-linux) or remove only the two generated files from the temporary directory when done. [OpenSSL verify](https://docs.openssl.org/3.5/man1/openssl-verify/)

:::exercise
Would copying leaf.pem into an email make the recipient trust localhost?
What supplied trust in the second command?
No. A local decision supplied trust for this test. Delivery alone establishes no authority.
---
Dùng OpenSSL 3.5 trên trình lệnh POSIX cục bộ. Bài tạo khóa tạm không có mật khẩu trong thư mục tạm riêng. Không cài gì vào hệ thống. Chạy từng khối trong cùng phiên lệnh.

### Tạo một danh tính cục bộ

```bash
umask 077
work=$(mktemp -d) && cd "$work" || exit 1
openssl req -new -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 \
  -noenc -keyout leaf.key -out leaf.pem -days 2 -subj /CN=localhost \
  -addext 'subjectAltName=DNS:localhost' \
  -addext 'basicConstraints=critical,CA:FALSE' \
  -addext 'extendedKeyUsage=serverAuth'
```

### Mỗi lần đổi một đầu vào

```bash
openssl verify -no-CAfile -no-CApath -no-CAstore leaf.pem
openssl verify -trusted leaf.pem -check_ss_sig -purpose sslserver -verify_hostname localhost leaf.pem
openssl verify -trusted leaf.pem -check_ss_sig -purpose sslserver -verify_hostname other.test leaf.pem
```

Kết quả lần lượt là lỗi tự ký, OK và sai tên. Lệnh giữa tin đúng tệp này trong lần chạy đó. Chữ ký tự ký hợp lệ chưa cho biết nên tin ai. Giữ tệp cho [bài Linux](#lab-linux) hoặc chỉ xóa hai tệp vừa tạo trong thư mục tạm khi xong. [OpenSSL verify](https://docs.openssl.org/3.5/man1/openssl-verify/)

:::exercise
Gửi leaf.pem qua email có khiến người nhận tin localhost không?
Điều gì tạo tin cậy ở lệnh thứ hai?
Không. Quyết định cục bộ tạo tin cậy cho lần thử đó. Riêng việc chuyển tệp không xác lập thẩm quyền.

## lab-linux|Linux · compare two local TLS sessions|Linux · đối chiếu hai phiên TLS cục bộ|commands
Use the disposable files from the [self-signed lab](#lab-self). In a first terminal, inside that directory, start a listener on loopback only. The command stops after two connections.

```bash
openssl s_server -accept 127.0.0.1:18443 -cert leaf.pem -key leaf.key -quiet -naccept 2
```

In another terminal in the same directory run the following.

```bash
for version in -tls1_2 -tls1_3; do
  openssl s_client "$version" -connect 127.0.0.1:18443 \
    -servername localhost -verify_hostname localhost \
    -CAfile leaf.pem -verify_return_error -brief </dev/null
done
```

### Record the evidence

Look for Protocol version, Ciphersuite and Verification. Both runs should verify on a compatible build. Suites depend on local policy. If the listener is still waiting after a client error, stop it with Ctrl+C. Remove the disposable key and certificate after stopping it. [OpenSSL s_client](https://docs.openssl.org/3.5/man1/openssl-s_client/)

:::exercise
Why does the command connect to an IP but verify localhost?
Distinguish the transport destination from the service identity.
The socket goes to loopback, SNI names the virtual host and the verifier checks localhost against the DNS SAN. These are separate inputs.
---
Dùng các tệp tạm từ [bài tự ký](#lab-self). Trong cửa sổ lệnh thứ nhất, mở thư mục đó và chạy máy chủ chỉ lắng nghe trên loopback. Lệnh dừng sau hai kết nối.

```bash
openssl s_server -accept 127.0.0.1:18443 -cert leaf.pem -key leaf.key -quiet -naccept 2
```

Trong cửa sổ thứ hai cùng thư mục, chạy các lệnh sau.

```bash
for version in -tls1_2 -tls1_3; do
  openssl s_client "$version" -connect 127.0.0.1:18443 \
    -servername localhost -verify_hostname localhost \
    -CAfile leaf.pem -verify_return_error -brief </dev/null
done
```

### Ghi bằng chứng

Tìm Protocol version, Ciphersuite và Verification. Cả hai lần đều xác minh được trên bản tương thích. Bộ mã phụ thuộc chính sách cục bộ. Nếu máy chủ còn chờ sau lỗi máy khách, nhấn Ctrl+C. Xóa khóa và chứng chỉ tạm sau khi dừng. [OpenSSL s_client](https://docs.openssl.org/3.5/man1/openssl-s_client/)

:::exercise
Tại sao lệnh kết nối theo IP nhưng xác minh localhost?
Phân biệt đích truyền tải và danh tính dịch vụ.
Socket đi tới loopback, SNI chỉ máy chủ ảo và bộ xác minh đối chiếu localhost với SAN loại DNS. Đó là ba đầu vào riêng.
## lab-windows|Windows · find the right certificate store|Windows · tìm đúng kho chứng chỉ|platforms
A service reports that it cannot find its certificate. Your account can see it in Certificate Manager. Is the service looking at the same store?

### Inspect without exporting

On a Windows lab computer open `certmgr.msc` for the current user and `certlm.msc` for the local machine. Open **Personal → Certificates** in each. The PowerShell provider calls this store `My`. This read-only example lists public metadata. Keep the output local.

```powershell
Get-ChildItem -Path Cert:\CurrentUser\My, Cert:\LocalMachine\My |
  Select-Object PSParentPath, Subject, Thumbprint, NotAfter, HasPrivateKey |
  Sort-Object NotAfter
```

### Interpret a sample

| Store | Subject | HasPrivateKey |
|---|---|---|
| CurrentUser / My | api.example.test | True |
| LocalMachine / My | api.example.test | False |

Compare the thumbprints as well as the names. A positive key association alone cannot demonstrate permission for a particular service identity. Inspect the configured store and key permissions under the approved administration procedure. Avoid exporting private keys as a diagnostic step.

[Microsoft certificate provider](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/about/about_certificate_provider)

:::exercise
Can the machine copy in the table perform a TLS signature by itself?
Look at the last column.
No. It has no associated private key. Establish where the approved private key is managed and verify the service identity’s access.
---
Dịch vụ báo không tìm thấy chứng chỉ nhưng tài khoản của bạn thấy nó trong trình quản lý. Dịch vụ có xem cùng kho không?

### Kiểm tra mà không xuất khóa

Trên máy Windows thử nghiệm, mở `certmgr.msc` cho người dùng hiện tại và `certlm.msc` cho máy cục bộ. Mở **Personal → Certificates** ở mỗi nơi. PowerShell gọi kho này là `My`. Ví dụ chỉ đọc siêu dữ liệu công khai. Giữ kết quả cục bộ.

```powershell
Get-ChildItem -Path Cert:\CurrentUser\My, Cert:\LocalMachine\My |
  Select-Object PSParentPath, Subject, Thumbprint, NotAfter, HasPrivateKey |
  Sort-Object NotAfter
```

### Đọc kết quả mẫu

| Kho | Chủ thể | HasPrivateKey |
|---|---|---|
| CurrentUser / My | api.example.test | True |
| LocalMachine / My | api.example.test | False |

Đối chiếu cả dấu vân tay lẫn tên. Có liên kết khóa chưa chứng minh tài khoản dịch vụ được phép truy cập. Kiểm tra kho cấu hình và quyền khóa theo quy trình quản trị đã phê duyệt. Tránh xuất khóa riêng để chẩn đoán.

[Nhà cung cấp chứng chỉ Microsoft](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/about/about_certificate_provider)

:::exercise
Riêng bản ở kho máy trong bảng có thể ký TLS không?
Xem cột cuối.
Không. Nó không có liên kết khóa riêng. Xác định nơi quản lý khóa được phê duyệt và kiểm tra quyền của tài khoản dịch vụ.

## lab-iis|IIS · identify a stale HTTPS binding|IIS · nhận diện liên kết HTTPS còn dùng chứng chỉ cũ|installing
Two IIS sites share one IP address. After renewal only one still serves the old certificate. Use this fictional snapshot or follow along read-only on an authorised lab server.

### Trace the selection

In IIS Manager select **Sites → site name → Bindings**. Inspect the HTTPS binding’s IP, port, hostname, SNI selection and certificate. Use View to inspect certificate details and close without saving. Compare the thumbprint with the matching store entry. On a standard HTTP.sys setup, this command displays SSL bindings.

```powershell
netsh http show sslcert
```

| Host on 443 | Bound thumbprint suffix | Renewed suffix | Observed suffix |
|---|---|---|---|
| api.example.test | 91AF | 45BC | 91AF |
| shop.example.test | 66C1 | 66C1 | 66C1 |

Suffixes are abbreviated for the exercise. Compare complete fingerprints using the same hash in real work. If the external certificate differs from the binding, check for a load balancer or TLS proxy. Centralised certificate stores also require checking the hostname mapping.

[IIS bindings](https://learn.microsoft.com/en-us/iis/manage/configuring-security/how-to-set-up-ssl-on-iis) · [HTTP service commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-http)

:::exercise
What should the change request target?
Compare deployed, selected and observed certificates.
Review the API binding pointing to 91AF. Validate the replacement, hostname, private key and chain before a controlled switch. Retest both hostnames independently.
---
Hai trang IIS dùng chung một IP. Sau gia hạn chỉ một trang còn phục vụ chứng chỉ cũ. Dùng bảng giả định hoặc quan sát ở chế độ chỉ đọc trên máy thử nghiệm được phép.

### Theo dõi lựa chọn

Trong IIS Manager chọn **Sites → tên trang → Bindings**. Xem IP, cổng, tên máy, tùy chọn SNI và chứng chỉ của liên kết HTTPS. Dùng View để xem chi tiết rồi đóng không lưu. Đối chiếu dấu vân tay với mục tương ứng trong kho. Với cấu hình HTTP.sys thông thường, lệnh sau hiện liên kết SSL.

```powershell
netsh http show sslcert
```

| Tên trên cổng 443 | Đuôi dấu vân tay liên kết | Đuôi mới | Đuôi quan sát |
|---|---|---|---|
| api.example.test | 91AF | 45BC | 91AF |
| shop.example.test | 66C1 | 66C1 | 66C1 |

Bài tập rút gọn dấu vân tay. Thực tế hãy so sánh toàn bộ với cùng hàm băm. Nếu chứng chỉ ngoài khác liên kết, kiểm tra bộ cân bằng tải hoặc proxy TLS. Nếu dùng kho chứng chỉ tập trung, kiểm tra cả ánh xạ tên máy.

[Liên kết IIS](https://learn.microsoft.com/en-us/iis/manage/configuring-security/how-to-set-up-ssl-on-iis) · [Lệnh dịch vụ HTTP](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-http)

:::exercise
Yêu cầu thay đổi nên nhắm tới đâu?
Đối chiếu chứng chỉ đã triển khai, được chọn và quan sát được.
Xem liên kết API đang trỏ đến 91AF. Xác minh chứng chỉ mới, tên, khóa riêng và chuỗi trước khi chuyển có kiểm soát. Kiểm tra lại cả hai tên độc lập.

## lab-azure|Azure App Service · map two TLS connections|Azure App Service · lập sơ đồ hai kết nối TLS|proxy
A browser reports a valid certificate, yet a reverse proxy reports an origin TLS failure. Start with this fictional inventory. No Azure subscription is needed.

| Client | Expected DNS name | Presented SAN | Issuer trusted |
|---|---|---|---|
| Browser | shop.example.test | shop.example.test | Yes |
| Proxy | app.internal.test | shop.example.test | Yes |

```lab
proxy
```

Choose a matching edge certificate and a wrong origin name. Then correct the origin name and remove origin trust. Observe how the diagnosis changes.

### Where to read the Azure evidence

In the intended App Service and deployment slot, open **Custom domains** and inspect the hostname, TLS binding and selected certificate. Compare its expiry and thumbprint with the certificate inventory. Separately record the name the proxy sends as SNI and the identity it verifies. The browser sees only the edge certificate when the proxy terminates TLS. Do not change DNS, public access or verification settings for this exercise.

[App Service TLS bindings](https://learn.microsoft.com/en-us/azure/app-service/configure-ssl-bindings)

:::exercise
Will replacing the browser-facing certificate resolve the table’s mismatch?
Identify the client reporting the error.
The proxy is the failing client. Confirm its expected origin name and the binding on the intended slot. Correct the inconsistent configuration and verify both connections.
---
Trình duyệt báo chứng chỉ hợp lệ nhưng proxy ngược báo lỗi TLS đến máy chủ gốc. Bắt đầu bằng dữ liệu giả định sau. Không cần đăng ký Azure.

| Máy khách | Tên DNS dự kiến | SAN nhận được | Tin bên cấp |
|---|---|---|---|
| Trình duyệt | shop.example.test | shop.example.test | Có |
| Proxy | app.internal.test | shop.example.test | Có |

```lab
proxy
```

Chọn chứng chỉ biên khớp và tên máy chủ gốc sai. Sau đó sửa tên máy chủ gốc và bỏ tin cậy gốc trong mô hình. Quan sát chẩn đoán thay đổi.

### Xem bằng chứng trên Azure

Trong App Service và khe triển khai dự kiến, mở **Custom domains** để xem tên, liên kết TLS và chứng chỉ được chọn. Đối chiếu hạn dùng và dấu vân tay với kho chứng chỉ. Ghi riêng tên proxy gửi qua SNI và danh tính nó xác minh. Khi proxy kết thúc TLS, trình duyệt chỉ thấy chứng chỉ biên. Giữ nguyên DNS, quyền truy cập công khai và cấu hình xác minh trong bài này.

[Liên kết TLS của App Service](https://learn.microsoft.com/en-us/azure/app-service/configure-ssl-bindings)

:::exercise
Thay chứng chỉ phía trình duyệt có giải quyết sai lệch trong bảng không?
Xác định máy khách báo lỗi.
Proxy là máy khách gặp lỗi. Xác nhận tên máy chủ gốc dự kiến và liên kết trên đúng khe. Sửa cấu hình không nhất quán rồi xác minh cả hai kết nối.

## lab-ca|Private CA · separate trust from delivery|CA riêng · phân biệt tin cậy và phân phối|ownca
Use the files created through step 3 of [Run your own CA](#ownca). Stay in that private directory. The root is approved for this exercise, the intermediate issued the localhost leaf, and the client has no cached intermediate.

### Predict three results

```bash
openssl verify -CAfile root.crt -no-CApath -no-CAstore server.crt
openssl verify -CAfile root.crt -no-CApath -no-CAstore -untrusted inter.crt -purpose sslserver -verify_hostname localhost server.crt
openssl verify -CAfile root.crt -no-CApath -no-CAstore -untrusted inter.crt -purpose sslserver -verify_hostname other.test server.crt
```

The first lacks the intermediate. The second supplies it as a path-building candidate and verifies. The last checks a different hostname and fails. No command installs a trust anchor.

```lab
chain
```

:::exercise
A server omits the root but sends its leaf and the correct intermediate. Is the missing root a deployment error?
Which file establishes trust in the second command?
Usually no. The client already needs an approved anchor. Sending a root cannot grant that approval.
---
Dùng các tệp tạo đến hết bước 3 của [Tự lập CA](#ownca). Giữ nguyên thư mục riêng. Gốc đã được duyệt cho bài này, CA trung gian cấp chứng chỉ localhost và máy khách chưa lưu trung gian.

### Dự đoán ba kết quả

```bash
openssl verify -CAfile root.crt -no-CApath -no-CAstore server.crt
openssl verify -CAfile root.crt -no-CApath -no-CAstore -untrusted inter.crt -purpose sslserver -verify_hostname localhost server.crt
openssl verify -CAfile root.crt -no-CApath -no-CAstore -untrusted inter.crt -purpose sslserver -verify_hostname other.test server.crt
```

Lệnh đầu thiếu trung gian. Lệnh thứ hai cung cấp nó để xây đường dẫn và xác minh thành công. Lệnh cuối kiểm tra tên khác nên thất bại. Không lệnh nào cài mốc tin cậy.

```lab
chain
```

:::exercise
Máy chủ bỏ gốc nhưng gửi chứng chỉ đầu cuối và trung gian đúng. Thiếu gốc có phải lỗi triển khai?
Tệp nào tạo tin cậy trong lệnh thứ hai?
Thường là không. Máy khách phải có sẵn mốc được phê duyệt. Gửi gốc không tạo phê duyệt đó.

## lab-renewal|Renewal · find the stale listener|Gia hạn · tìm điểm cuối chưa cập nhật|renewal
A renewal job finished successfully at 09:00. Ten minutes later a user reports an expired certificate. All four listeners should serve serial 205 from the same issuer.

| Listener | Serial served | Local file serial |
|---|---|---|
| A | 205 | 205 |
| B | 205 | 205 |
| C | 194 | 205 |
| D | 205 | 205 |

### Test your monitoring plan

Use the simulation to compare independent requests with a sticky session. Repeated requests routed to A can all succeed while C remains stale.

```lab
sampling
```

Record the expiry, issuer, serial, full fingerprint, hostname and deployment revision per listener. Check the active binding and reload history on C. Keep the prior known-good configuration available during a controlled change. A rollback must still use valid credentials.

:::check
With independent uniform routing, how many listeners out of four would report the renewed certificate?
Count the served column.
Three. The file on disk is newer than the certificate served by C.
3
---
Tác vụ gia hạn báo thành công lúc 09:00. Mười phút sau người dùng báo chứng chỉ hết hạn. Cả bốn điểm cuối phải phục vụ số sê-ri 205 từ cùng bên cấp.

| Điểm cuối | Sê-ri đang phục vụ | Sê-ri tệp cục bộ |
|---|---|---|
| A | 205 | 205 |
| B | 205 | 205 |
| C | 194 | 205 |
| D | 205 | 205 |

### Thử kế hoạch giám sát

Dùng mô hình so sánh các yêu cầu độc lập với phiên cố định. Nhiều yêu cầu đều đến A có thể cùng thành công khi C vẫn dùng bản cũ.

```lab
sampling
```

Ghi hạn dùng, bên cấp, số sê-ri, toàn bộ dấu vân tay, tên máy và phiên bản triển khai cho từng điểm. Kiểm tra liên kết đang dùng và lịch sử nạp lại ở C. Giữ sẵn cấu hình tốt trước đó khi thay đổi có kiểm soát. Phương án quay lại vẫn phải dùng thông tin xác thực còn hiệu lực.

:::check
Nếu định tuyến đều và độc lập, có bao nhiêu trong bốn điểm cuối báo chứng chỉ mới?
Đếm cột đang phục vụ.
Ba. Tệp trên đĩa mới hơn chứng chỉ C đang phục vụ.
3
