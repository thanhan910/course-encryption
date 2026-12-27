# 14. Việc cần làm ngay | Tháng 12/2026, chứng chỉ hậu lượng tử, chuyển đổi, và bảng quyết định

## Tháng 12/2026: điều gì đã thay đổi | december | December 2026: what changed | Current

Bạn đang học môn này trong một tháng khác thường. Chỉ trong vài tuần, các cơ quan và hãng trình duyệt đã thay đổi lời khuyên về đường cong elliptic. Bài này tách điều đã xác nhận khỏi điều phỏng đoán. Nó được viết ngày 27 tháng 12 năm 2026 và sẽ nhanh chóng lỗi thời.

### Điều đã được xác nhận

| Ngày | Sự kiện |
|---|---|
| 30 tháng 11 | Anthropic công bố một thuật toán lượng tử cho một số bài toán lưới có cấu trúc. Nó không đe dọa các kích thước đã chuẩn hóa ([LWE](#lwe)) |
| 2 tháng 12 | Văn phòng an ninh mạng Nhà Trắng, NSA và CISA kêu gọi chuyển đổi nhanh hơn. Họ không thấy “mối đe dọa tức thời và lan rộng” |
| 3 tháng 12 | Chrome thông báo từ 15 tháng 3 năm 2027 sẽ không còn tin khóa P-256 ở nhà cung cấp chứng chỉ |
| 3 tháng 12 | NIST vẫn tin tưởng các tiêu chuẩn hậu lượng tử của mình và thông báo lịch trình nhanh hơn để loại các hệ cũ |
| 4 tháng 12 | Microsoft làm theo cho Windows và Edge |
| 5 tháng 12 | Anthropic và OpenAI cho biết các nhà nghiên cứu của họ tìm ra điểm yếu trong toán học của một số mật mã đang được triển khai. Họ không nêu tên hệ mã lẫn phương pháp |
| 10 tháng 12 | Mozilla và Apple công bố cùng một ngày, 15 tháng 3 năm 2027 |
| 15 tháng 12 | BSI của Đức khuyên thay các đường cong 256 bit bằng ít nhất 384 bit ở mọi nơi chưa thể sớm dùng các hệ hậu lượng tử |

### Điều chưa được xác nhận

Một số tờ báo và nhà nghiên cứu kết luận rằng đường cong elliptic 256 bit yếu hơn người ta tưởng trước máy tính **cổ điển**. Chưa nguồn chính thức nào nói như vậy. Những người khác công khai phản đối. Các bản thảo học thuật giữa tháng 12 khẳng định có thuật toán dưới hàm mũ cho đường cong elliptic. Theo chính ước tính của họ, chúng chậm hơn các phương pháp đã biết ở mức 256 bit, và chưa được các chuyên gia độc lập kiểm tra đầy đủ.

Để hình dung bằng con số: với một đường cong có $n\approx2^{256}$ điểm, cuộc tấn công tổng quát cần khoảng $\sqrt n=2^{128}$ bước. Một phương pháp giả định cần $n^{1/3}$ bước sẽ cần $2^{85}$, mức mà các tổ chức rất lớn có lẽ kham nổi. Đó là một minh họa, không phải tin về một cuộc tấn công đã biết.

### Ý nghĩa với chứng chỉ của bạn

Quy tắc này nhắm vào khóa của **nhà cung cấp chứng chỉ** trong các chuỗi công khai:

| Chứng chỉ trong chuỗi | Khóa P-256 | Từ 15 tháng 3 năm 2027 |
|---|---|---|
| Chứng chỉ máy chủ của bạn | Được phép | Vẫn được chấp nhận. Khuyên nên thay |
| Trung gian | Bị ảnh hưởng | Bị Chrome, Edge, Firefox, Safari từ chối |
| Gốc | Bị ảnh hưởng | Bị từ chối. Windows gỡ các chứng chỉ gốc này ngày 23 tháng 2 |
| CA riêng của bạn | Xem bên dưới | Chrome không chặn chứng chỉ gốc riêng do bạn cài |

Hãy kiểm tra những gì máy chủ của bạn gửi:

```bash
H=example.com
openssl s_client -connect $H:443 -servername $H -showcerts </dev/null 2>/dev/null \
  | grep -E '^ *[0-9]+ s:|a:PKEY'
```

Nếu một chứng chỉ có số từ 1 trở lên hiện `id-ecPublicKey, 256 (bit)`, hãy yêu cầu CA hoặc CDN của bạn cấp một chuỗi dùng P-384 hoặc RSA. Chứng chỉ gốc không có trong kết quả, nên hãy tra riêng bên phát hành cuối cùng. Các chuỗi của Let's Encrypt dùng P-384 và RSA.

### Nguồn

- [Chrome: Keeping HTTPS connections safe](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- [Microsoft Trusted Root Program: thông báo](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md)
- [Chính sách Apple Root Program, mục 1.7.1](https://github.com/apple/apple-root-program/blob/main/policy.md)
- [Mozilla: thư gửi dev-security-policy](https://groups.google.com/a/mozilla.org/g/dev-security-policy/c/Hz2eddjL68c)
- [Tuyên bố chung của ONCD, NSA và CISA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- [Cryptography Incident Review Group: tuyên bố số 1](https://cirg.org/statements/1/)

:::check
Chứng chỉ máy chủ của bạn có khóa P-256, còn chứng chỉ trung gian và gốc dùng P-384. Ngày 16 tháng 3 năm 2027 Chrome còn chấp nhận nó không? Trả lời có hoặc không.
Quy tắc nhắm vào những khóa nào?
Có. Quy tắc nhắm vào khóa của CA. Vẫn nên chuyển sang P-384 ở lần gia hạn tới.
có|co|yes

:::exercise
Một tiêu đề báo viết “Đường cong elliptic đã bị phá, phải đổi mọi mật khẩu ngay hôm nay”. Hãy đánh giá nó dựa trên thông tin ở trên.
Tách điều đã xác nhận khỏi điều được khẳng định, và hỏi xem mật khẩu phụ thuộc vào gì.
Chưa nguồn chính thức nào xác nhận việc bị phá, và các cơ quan không thấy mối đe dọa tức thời. Giá trị băm của mật khẩu không dùng đường cong elliptic. Các bước hợp lý là dùng trao đổi khóa lai, kiểm tra chuỗi chứng chỉ và chuẩn bị chuyển đổi. Vội vàng đổi mọi mật khẩu chẳng giải quyết được gì cho vấn đề này.

## Chứng chỉ hậu lượng tử | pqcerts | Post-quantum certificates | Current

Trao đổi khóa phần lớn đã được chuyển đổi. Chứng chỉ thì chưa. Lý do là kích thước, và lời giải có thể thay đổi cả hình dạng của chứng chỉ.

### Vấn đề

Một cuộc bắt tay TLS điển hình chở khoảng 5 chữ ký và 2 khóa công khai. Với ECDSA P-256, đó là dưới 1 KB. Với ML-DSA-44, đó là

$$5\cdot2420+2\cdot1312=14724\ \text{byte}.$$

### Hai con đường

| | X.509 với ML-DSA | Merkle Tree Certificates (MTC) |
|---|---|---|
| Ý tưởng | Cùng cấu trúc, thuật toán mới (RFC 9881) | CA ký gốc của một cây chứa rất nhiều chứng chỉ. Máy chủ gửi một chứng minh |
| Kích thước khi bắt tay | Nhiều kilobyte | Dưới 1 KB cho chứng minh, nếu trình duyệt đã biết đầu cây |
| Minh bạch | Nhật ký riêng | Có sẵn bên trong: thứ không có trong cây thì không hợp lệ |
| Ở đâu | PKI riêng, thiết bị, mã nguồn | Web công cộng |

[Cây Merkle](#hashsignatures) tiết kiệm số byte. Một chữ ký bao trùm hàng triệu chứng chỉ. Chứng minh cho $2^{22}$ chứng chỉ cần 22 giá trị băm dài 32 byte, tức 704 byte.

```mermaid
flowchart TD
  CA["CA ký một đầu cây"] --> T["Cây có hàng triệu chứng chỉ"]
  T -->|"chứng minh: khoảng 22 giá trị băm"| S["Máy chủ"]
  CA -->|"các đầu cây, tải sẵn trong nền"| B["Trình duyệt"]
  S -->|"chứng chỉ và chứng minh"| B
```

:::claim Tình trạng tháng 12 năm 2026
Chrome chọn Merkle Tree Certificates cho web công cộng và không định nhận chứng chỉ X.509 ML-DSA vào kho gốc kháng lượng tử mới của mình. Việc cấp phát công khai đầu tiên dự kiến trong quý một năm 2027 và kho gốc trong quý ba. Let's Encrypt cũng nhắm đến năm 2027. Với PKI riêng, Chrome hỗ trợ chứng chỉ ML-DSA từ phiên bản 150. **Bạn chưa thể mua một chứng chỉ hậu lượng tử thông thường mà các trình duyệt phổ biến chấp nhận.**

### Bạn làm được gì hôm nay

- **Tự động hóa việc gia hạn.** Ai dùng ACME có lẽ sẽ nhận chứng chỉ mới qua một bản cập nhật phần mềm.
- **Thử nghiệm nội bộ.** Lập một CA thử nghiệm với ML-DSA bằng OpenSSL 3.5 và đo xem cái gì hỏng: thiết bị cũ, mô-đun phần cứng, các trường có độ dài cố định.
- **Lên kế hoạch cho chứng chỉ gốc.** Một chứng chỉ gốc riêng tạo hôm nay cho 20 năm sẽ sống lâu hơn RSA và đường cong elliptic. Hãy cân nhắc chứng chỉ gốc dựa trên hàm băm hoặc ML-DSA, hoặc giữ thời hạn của nó ngắn.

:::check
Một chứng minh Merkle cho $2^{20}$ chứng chỉ với giá trị băm 32 byte dài bao nhiêu byte?
20 giá trị băm.
$20\cdot32=640$.
640

:::exercise
Vì sao có thể chấp nhận việc chứng chỉ máy chủ chuyển sang hậu lượng tử muộn hơn trao đổi khóa?
So sánh các cuộc tấn công.
Lưu lượng đã ghi lại có thể bị giải mã về sau, nên trao đổi khóa phải sẵn sàng trước khi máy tính lượng tử xuất hiện. Chứng chỉ được kiểm tra ngay lúc kết nối. Giả mạo nó chỉ có ích khi cỗ máy thực sự tồn tại. Nhưng “muộn hơn” vẫn phải là trước ngày đó, và việc thay chứng chỉ gốc và thiết bị mất nhiều năm.

## Kế hoạch chuyển đổi | migration | A migration plan | Current

Kế hoạch này dùng được cho một công ty và, ở dạng rút gọn, cho một máy chủ cá nhân. Nó bắt đầu từ việc đem lại nhiều sự bảo vệ nhất với ít công sức nhất.

### Thứ tự

```mermaid
flowchart TD
  A["1. Kiểm kê: mật mã nào nằm ở đâu?"] --> B["2. Cập nhật: TLS 1.3, thư viện mới"]
  B --> C["3. Trao đổi khóa lai ở mọi nơi"]
  C --> D["4. Tự động hóa chứng chỉ"]
  D --> E["5. Chữ ký sống lâu: firmware, chứng chỉ gốc, kho lưu trữ"]
  E --> F["6. Chứng chỉ và phần còn lại, khi có tiêu chuẩn"]
```

**1. Kiểm kê.** Bạn không thay được thứ mình không biết. Với mỗi hệ thống hãy ghi: thuật toán, độ dài khóa, khóa nằm ở đâu, ai chịu trách nhiệm, dữ liệu phải giữ bí mật bao lâu. Danh sách mà máy đọc được gọi là **CBOM**.

**2. Cập nhật.** OpenSSL từ 3.5 trở lên có ML-KEM, ML-DSA và SLH-DSA. OpenSSH 10 mặc định dùng trao đổi khóa lai.

**3. Trao đổi khóa lai.** Việc này chặn kiểu “thu thập bây giờ, giải mã sau” và thường chỉ cần một thiết lập:

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

**4. Tự động hóa.** Với thời hạn 47 ngày thì đằng nào cũng phải làm.

**5. Chữ ký sống lâu.** Thiết bị sẽ hoạt động ngoài thực địa 15 năm cần một khóa kiểm tra bền chừng ấy. LMS, XMSS và SLH-DSA đều phù hợp.

**6. Phần còn lại.** Hãy hỏi nhà cung cấp về ngày cụ thể, bằng văn bản.

### Xếp ưu tiên bằng con số

Dùng quy tắc Mosca và tính $x+y-z$ cho mỗi hệ thống, với một ước tính thận trọng cho $z$. Bắt đầu từ các giá trị lớn nhất.

```python
systems = {"patient VPN": (25, 3), "web shop": (1, 1), "archive": (30, 5), "chat": (5, 2)}
z = 8  # cautious guess for the year of a break, counted from now
late = sorted(((x + y - z, name) for name, (x, y) in systems.items()), reverse=True)
print(late)  # [(27, 'archive'), (20, 'patient VPN'), (-1, 'chat'), (-6, 'web shop')]
```

### Linh hoạt mật mã

Kết quả quan trọng nhất không phải là một thuật toán cụ thể. Đó là khả năng thay đổi thuật toán trong vài tuần. Thuật toán thuộc về cấu hình chứ không thuộc về mã chương trình. Định dạng dữ liệu cần một trường ghi thuật toán. Hãy tập dượt việc thay đổi mỗi năm một lần, như diễn tập chữa cháy.

### Với thiết bị của chính bạn

- Luôn cập nhật trình duyệt, điện thoại và ứng dụng nhắn tin. Phần lớn sự bảo vệ đến theo cách đó.
- Trên máy chủ của bạn: TLS 1.3, `X25519MLKEM768`, ACME với khóa P-384, OpenSSH 10.
- Đừng mua các sản phẩm “chống lượng tử” mà không nêu tên tiêu chuẩn nào.

:::warning
Đừng tắt các thuật toán cũ trước khi đo xem ai còn dùng chúng. Trước hết hãy ghi nhật ký giao thức và nhóm được thỏa thuận trong vài tuần. Những thay đổi vội vàng về chứng chỉ gây ra nhiều sự cố hơn cả kẻ tấn công.

:::check
Theo quy tắc Mosca: $x=10$, $y=4$ và $z=9$. Bạn trễ bao nhiêu năm?
Tính $x+y-z$.
$10+4-9=5$.
5

:::exercise
Quản lý của bạn muốn bắt đầu với “chứng chỉ trên trang web”, vì chúng dễ thấy nhất. Bạn đề xuất gì thay vào đó?
Cuộc tấn công nào đã khả thi ngay hôm nay?
Bắt đầu với trao đổi khóa lai cho các kết nối mang bí mật lâu dài, vì bản ghi hôm nay có thể bị giải mã về sau. Đồng thời làm việc kiểm kê. Chứng chỉ trang web chỉ sống vài tháng. Lúc này chỉ cần kiểm tra không CA nào trong chuỗi dùng P-256, vì việc đó có ngày cố định.

## Tôi nên dùng mật mã nào? | choose | Which cryptography should I use? | Current

Đây là tờ ghi nhớ nhanh của khóa học. Mỗi dòng trỏ đến bài giải thích lý do.

### Theo công việc

| Công việc | Dùng | Tránh | Vì sao |
|---|---|---|---|
| Mã hóa dữ liệu | AES-256-GCM, ChaCha20-Poly1305 | ECB, CBC không có MAC, RC4, 3DES | [AEAD](#aead) |
| Mã hóa ổ đĩa | AES-256-XTS (BitLocker, FileVault, LUKS) | Tự chế | [Chuyên dụng](#specialised) |
| Gửi tệp cho ai đó | `age`, OpenPGP, S/MIME | ZIP có mật khẩu | [Mã hóa lai](#hybrid) |
| Trang web | TLS 1.3, chứng chỉ qua ACME | TLS 1.0 và 1.1 | [TLS](#tls) |
| Trao đổi khóa | X25519MLKEM768, hoặc SecP384r1MLKEM1024 | Chuyển khóa bằng RSA, DH 1024 bit | [ML-KEM](#mlkem) |
| Khóa máy chủ | ECDSA P-384, RSA-3072 | RSA-1024, khóa P-256 mới dùng lâu dài | [Đường cong](#curve-crypto) |
| Khóa đăng nhập SSH | Hôm nay Ed25519 hoặc RSA-3072, hậu lượng tử khi được hỗ trợ | DSA, RSA-1024 | [Chữ ký](#signatures) |
| Chữ ký sống lâu | SLH-DSA, LMS, ML-DSA-87 | Bất cứ thứ gì dùng SHA-1 | [Chữ ký từ hàm băm](#hashsignatures) |
| Vân tay của tệp | SHA-256, SHA-384, BLAKE3 | MD5, SHA-1 | [Hàm băm](#hashes) |
| Xác thực thông điệp | HMAC-SHA-256 | $H(K\|m)$ | [MAC](#macs) |
| Lưu mật khẩu | Argon2id, scrypt, bcrypt | Mọi hàm băm nhanh | [Mật khẩu](#passwords) |
| Số ngẫu nhiên | Bộ sinh của hệ điều hành | `random()`, đồng hồ | [Tính ngẫu nhiên](#randomness) |

### Những quy tắc sống lâu hơn thuật toán

1. **Đừng tự phát minh gì cả.** Hãy dùng một thư viện nổi tiếng ở mức cao nhất của nó, như libsodium hoặc Tink.
2. **Mã hóa không có xác thực là một lỗi.**
3. **Đừng bao giờ dùng một nonce hai lần** với cùng một khóa.
4. **Khóa không bao giờ thuộc về mã nguồn.**
5. **Tự động hóa chứng chỉ** và theo dõi ngày hết hạn.
6. **Thiết kế để thay được.**

### Độ dài khóa trong một bảng

| Độ an toàn | Đối xứng | RSA | Đường cong (ước tính trong sách) | Hàm băm |
|---|---|---|---|---|
| 112 bit | – | 2048 | 224 | 224 |
| 128 bit | 128 | 3072 | 256 | 256 |
| 192 bit | 192 | 7680 | 384 | 384 |
| 256 bit | 256 | 15360 | 512 | 512 |

Với đường cong, quy tắc là $\text{độ an toàn}\approx\frac12\log_2 n$; với hàm băm có $n$ bit đầu ra, đó là $\frac n2$. RSA theo [sàng trường số](#factoring). Hãy đọc cột đường cong với những dè dặt nêu trong [bài về tháng 12](#december).

:::check
Độ dài hàm băm nào tương ứng với độ an toàn 192 bit?
Khả năng chống va chạm bằng một nửa độ dài đầu ra.
$2\cdot192=384$, tức SHA-384.
384|SHA-384

:::exercise
Một bản thiết kế viết: “Dữ liệu được mã hóa bằng RSA-4096 ở chế độ ECB, với khóa được suy ra từ mật khẩu bằng SHA-256.” Hãy liệt kê các vấn đề.
Đi qua bảng từng dòng một.
RSA không dành cho dữ liệu lớn, và ECB là một chế độ của mã khối làm lộ quy luật. Không có xác thực. SHA-256 quá nhanh cho mật khẩu, và không nhắc đến salt. Không tiêu chuẩn nào suy ra khóa RSA theo cách này. Tốt hơn: Argon2id với salt tạo ra khóa 256 bit, và AES-256-GCM mã hóa với một nonce mới.

## Tổng kết: một ca chẩn đoán hoàn chỉnh | capstone | Capstone: a complete diagnosis | Established

Bài cuối này dùng toàn bộ khóa học cho một trường hợp. Hãy thử trả lời từng câu hỏi trước khi đọc tiếp.

### Trường hợp

Vào 9 giờ sáng thứ Hai, cửa hàng `shop.example.com` ngừng hoạt động với một số khách. Người dùng Chrome không thấy gì lạ. Ứng dụng và script của một đối tác báo lỗi chứng chỉ. Hôm thứ Sáu, một đồng nghiệp đã gia hạn chứng chỉ bằng tay.

### Bước 1: nhìn vào triệu chứng

Trình duyệt chạy được, script và ứng dụng thì không. Trong [bảng triệu chứng](#method), điều này gợi ý thiếu chứng chỉ trung gian. Đó mới là giả thuyết và cần bằng chứng.

### Bước 2: hỏi máy chủ

```text
Certificate chain
 0 s:CN = shop.example.com
   i:CN = Example Intermediate R4
   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256
Verify return code: 21 (unable to verify the first certificate)
```

Chỉ có số 0, và nó không tự ký. [Chuỗi](#chains) không đầy đủ. Chrome đã sửa giúp bằng cách tải chứng chỉ còn thiếu. Những máy khách khác không làm được.

### Bước 3: hiểu và sửa

Người đồng nghiệp đã chép `server.crt` đè lên `fullchain.pem`. Cách sửa là [một dòng lệnh](#installing):

```bash
cat server.crt inter.crt > /etc/ssl/fullchain.pem && nginx -t && systemctl reload nginx
```

### Bước 4: kiểm tra

Chạy lại phép thử cho từng địa chỉ sau bộ cân bằng tải. Kết quả mong đợi là số 0, số 1 và mã trả về 0, với `-verify_hostname`.

### Bước 5: phòng ngừa

```mermaid
flowchart LR
  A["ACME gia hạn"] --> B["Script cài chuỗi đầy đủ"] --> C["Nạp lại"] --> D["Kiểm tra từ bên ngoài"] --> E["Báo động nếu có gì thất bại"]
```

Với thời hạn 47 ngày, mỗi năm sẽ có gần 12 lần gia hạn. Nếu mỗi lần gia hạn thủ công sai với xác suất $5\%$, khả năng có ít nhất một lần thất bại mỗi năm là $1-0.95^{12}\approx46\%$.

### Bước 6: nhìn xa hơn

Nhân tiện, hãy hỏi: có khóa P-256 nào ở một CA trong chuỗi không? Máy chủ có hỗ trợ X25519MLKEM768 không? Có phải chỉ máy chủ đọc được khóa riêng không? Mỗi câu hỏi là một bài của khóa học này.

### Bạn đang ở đâu

Bạn đã bắt đầu từ câu hỏi số nào có ước. Từ đó đến đồng hồ, lũy thừa và hàm một chiều, rồi RSA, đường cong và chữ ký. Chứng chỉ gắn chữ ký với tên, TLS dùng tất cả trong vài mili giây, và thuật toán Shor cho thấy vì sao nền móng đang được thay. Khi có gì đó hỏng, bạn có thể tháo tòa tháp ra từng tầng một.

:::check
Trong trường hợp trên, máy chủ phải gửi thêm chứng chỉ nào ngoài chứng chỉ của chính nó?
Nhìn vào bên phát hành của số 0.
Chứng chỉ trung gian.
trung gian|chứng chỉ trung gian|chung chi trung gian|intermediate|inter.crt

:::exercise
Hãy giải thích cho một người không rành kỹ thuật, trong năm câu, điều gì xảy ra khi họ mở trang web ngân hàng.
Dùng các từ tên, khóa, con dấu và bí mật.
Trình duyệt của bạn gọi ngân hàng theo tên và nhận một khóa công khai có con dấu của một cơ quan mà thiết bị của bạn tin. Nó kiểm tra con dấu, tên và ngày tháng. Máy chủ chứng minh bằng một chữ ký mới rằng nó có phần riêng đi cùng khóa này. Cùng lúc đó, hai bên thống nhất một bí mật mới mà không ai khác trên đường truyền tính ra được. Từ đó trở đi mọi thứ được khóa bằng bí mật này, và mọi sửa đổi trên đường đi đều bị phát hiện.
