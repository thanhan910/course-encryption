# 14. Việc cần làm ngay | Tháng 12/2026, chứng chỉ hậu lượng tử, chuyển đổi, và bảng quyết định

## Tháng 12/2026: điều gì đã thay đổi | december | December 2026: what changed | Current

Chính sách trình duyệt thay đổi. Danh mục của bạn ghi “ECDSA, 256 bit”. Cần thay chứng chỉ lá, thay chuỗi hay cả hai? Hãy đọc đúng phạm vi áp dụng trước.

### Xác định phạm vi

Trong [thông báo tháng 12](https://blog.google/security/keeping-https-connections-safe-in-chrome/), Google cho biết Chrome dự định ngừng tin **khóa CA** ECDSA P-256 từ ngày 15 tháng 3 năm 2027 với các chuỗi dẫn đến chứng chỉ gốc thuộc Chrome Root Store. Đọc lại thông báo trước khi hành động. Các chương trình khác có chính sách riêng, chẳng hạn [Microsoft](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md) và [Apple](https://github.com/apple/apple-root-program/blob/main/policy.md).

| Bằng chứng | Quyết định theo chính sách Chrome này |
|---|---|
| Chỉ chứng chỉ lá dùng P-256 | Ngoài phạm vi hạn chế khóa CA. Google vẫn khuyến nghị thay khóa lá |
| CA trung gian hoặc gốc trong đường dẫn công cộng dùng P-256 | Làm việc với CA hoặc nhà cung cấp dịch vụ để có đường dẫn thay thế và thử trước hạn |
| Thiết bị được quản lý dùng CA gốc riêng cài cục bộ | Kiểm tra chính sách tổ chức riêng. Thông báo này áp dụng cho đường dẫn thuộc Chrome Root Store |

### Đọc đúng khóa trên đúng chứng chỉ

Chỉ độ dài khóa chưa đủ để biết đường cong. Thuật toán chữ ký cho biết **bên cấp** đã ký như thế nào. Kiểm tra khóa công khai của chủ thể trên từng chứng chỉ trong đường dẫn mà trình duyệt đích thực sự dựng, kể cả mốc tin cậy. Danh sách máy chủ gửi có thể thiếu chứng chỉ gốc hoặc khác đường dẫn đó. Xuất một chứng chỉ CA dưới dạng PEM và xem cục bộ.

```bash
openssl x509 -in issuer.pem -noout -subject -issuer -text
```

Tìm **Subject Public Key Info**. Với khóa EC, xem tên đường cong. OpenSSL có thể in `prime256v1` hoặc `NIST CURVE: P-256`. Ghi vai trò, đường cong, bên cấp và dấu vân tay SHA-256 của chứng chỉ. Đối chiếu chuỗi mới sau khi [gia hạn](#renewal).

### Tách riêng các mốc thời gian

[Mục 6.3.2 của quy định TLS do CA/Browser Forum ban hành](https://cabforum.org/working-groups/server/baseline-requirements/requirements/) cũng thay đổi một giới hạn khác vào ngày 15 tháng 3 năm 2027. Thời hạn tối đa của chứng chỉ TLS thuê bao được tin cậy công khai cấp mới giảm từ 200 xuống 100 ngày, rồi còn 47 ngày từ 15 tháng 3 năm 2029. Đây là mức trần. Nếu chứng chỉ có hạn 90 ngày và được gia hạn sau hai phần ba thời hạn, chu kỳ là $90\cdot2/3=60$ ngày.

:::check
Chỉ chứng chỉ lá dùng P-256. Riêng quy định về khóa CA này có buộc Chrome từ chối đường dẫn không? Trả lời có hoặc không.
Chứng chỉ nào chứa khóa đó?
Không. Kiểm tra riêng khóa trung gian và khóa gốc. Mọi phép xác minh thông thường vẫn áp dụng.
không|khong|no

:::exercise
Nhà cung cấp cấp lại chứng chỉ lá với khóa P-384 nhưng vẫn dùng CA trung gian P-256. Thế đã đủ chưa?
So sánh đường dẫn cấp cũ và mới.
Chưa. Khóa CA bị ảnh hưởng vẫn còn đó. Yêu cầu chuỗi khác rồi kiểm tra đường dẫn trên các máy khách cần hỗ trợ. Ghi riêng hạn áp dụng chính sách trình duyệt và lịch gia hạn.

## Chứng chỉ hậu lượng tử | pqcerts | Post-quantum certificates | Current

Máy khách có thể thương lượng trao đổi khóa lai trong khi dùng chứng chỉ cổ điển. Hãy theo dõi hai khả năng riêng biệt. Kích thước chứng chỉ là một lý do khiến tiến độ khác nhau.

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
[RFC 9881](https://www.rfc-editor.org/rfc/rfc9881.html) quy định ML-DSA trong X.509. Một định dạng đã công bố chưa bảo đảm trình duyệt tin cậy. Kiểm tra riêng việc cấp, hỗ trợ phía máy khách, chính sách tin cậy và kích thước bắt tay. Đánh giá phương án Merkle Tree Certificates theo kế hoạch triển khai của từng máy khách.

### Bạn làm được gì hôm nay

- **Tự động hóa việc gia hạn.** Kiểm tra xem CA, máy khách ACME, kho khóa và các máy khách xác minh có hỗ trợ cấu hình dự kiến không. Gia hạn thành công chưa cho biết thuật toán nào được dùng.
- **Thử nghiệm nội bộ.** Lập một CA thử nghiệm với ML-DSA bằng OpenSSL 3.5 và đo xem cái gì hỏng: thiết bị cũ, mô-đun phần cứng, các trường có độ dài cố định.
- **Lập kế hoạch thay CA gốc.** Thử phân phối mốc tin cậy mới trước khi loại mốc cũ. Tính cả các thiết bị hiếm khi kết nối.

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

**3. Trao đổi khóa lai.** Thử cấu hình này với nginx và thư viện TLS tương thích. Xác nhận nhóm đã thương lượng ở hai đầu. Phương án dự phòng cổ điển giữ kết nối cho máy khách cũ nhưng không cung cấp bảo vệ lai cho chúng.

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

**4. Tự động hóa.** Diễn tập [gia hạn](#renewal) trước khi giới hạn 47 ngày cho TLS công cộng dự kiến áp dụng vào tháng 3 năm 2029.

**5. Chữ ký dài hạn.** Lập phương án cập nhật khóa xác minh trong suốt vòng đời thiết bị. Các hệ có trạng thái như LMS và XMSS đòi hỏi quản lý chặt trạng thái ký khi sao lưu và chuyển đổi dự phòng.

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
- Kiểm tra phiên bản TLS và SSH được hỗ trợ ở hai đầu. Thử nhóm lai trong môi trường thử nghiệm và xác nhận từng kết nối thỏa thuận nhóm nào. Quản lý gia hạn riêng.
- Đừng mua các sản phẩm “chống lượng tử” mà không nêu tên tiêu chuẩn nào.

:::warning
Khi chuyển đổi theo kế hoạch, đo mức sử dụng và thử tính tương thích trước khi bỏ một lựa chọn còn được hỗ trợ. Làm theo hướng dẫn khẩn cấp với khóa bị lộ hoặc thuật toán đã bị loại bỏ.

:::check
Theo quy tắc Mosca: $x=10$, $y=4$ và $z=9$. Bạn trễ bao nhiêu năm?
Tính $x+y-z$.
$10+4-9=5$.
5

:::exercise
Quản lý của bạn muốn bắt đầu với “chứng chỉ trên trang web”, vì chúng dễ thấy nhất. Bạn đề xuất gì thay vào đó?
Cuộc tấn công nào đã khả thi ngay hôm nay?
Kiểm kê cả hai chặng TLS và thử thiết lập khóa lai cho kết nối mang bí mật cần giữ lâu dài. Song song đó, xác định các đường dẫn CA bị ảnh hưởng theo chương trình tin cậy áp dụng và thử chứng chỉ thay thế trên máy khách thực tế.

## Thử nghiệm chuyển đổi hậu lượng tử | rollout | Pilot a post-quantum migration | Established

Nhóm vận hành bật trao đổi khóa lai tại proxy ngược rồi thông báo “trang web đã dùng mật mã hậu lượng tử”. Cần bằng chứng nào để mô tả chính xác hơn?

### Tách từng nhiệm vụ

Máy tính lượng tử tương lai đủ lớn để chạy [thuật toán Shor](#shor) sẽ ảnh hưởng đến các phương pháp khóa công khai phổ biến cho cả thiết lập khóa và chữ ký. Hai nhiệm vụ có cấu hình riêng. Cơ chế đóng gói khóa hậu lượng tử như [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) thiết lập bí mật. [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) ký dữ liệu. Bộ mã bản ghi vẫn bảo vệ các byte ứng dụng.

### Đọc báo cáo thử nghiệm

| Quan sát | Trình duyệt đến proxy | Proxy đến máy chủ gốc |
|---|---|---|
| Nhóm TLS đã thỏa thuận | X25519MLKEM768 | X25519 |
| Chữ ký bắt tay máy chủ | ECDSA | ECDSA |
| Chữ ký chuỗi chứng chỉ | Cổ điển | Cổ điển |
| Bộ mã bản ghi | AES-128-GCM | AES-128-GCM |

Chỉ kết nối đầu tiên thiết lập khóa lai. Chưa kết nối nào thể hiện xác thực hậu lượng tử. Cùng một yêu cầu đi qua cả hai. Ghi người phụ trách và kết quả kiểm thử riêng cho từng [kết nối TLS](#proxy).

### Quyết định mở rộng

Trong môi trường thử nghiệm, kiểm tra nhóm thực tế, việc xác minh chứng chỉ và độ trễ của từng loại máy khách được hỗ trợ. So sánh số lỗi với mức ban đầu. Trong 500 lần bắt tay thành công thuộc phạm vi thử nghiệm, 480 lần dùng nhóm lai. Tỷ lệ trong số lần thành công là $480/500=96\%$. Ngoài ra, 12 lần thất bại nên tỷ lệ lỗi là $12/512$. Điều tra lỗi trước khi mở rộng. Thống nhất tiêu chí dừng và thử trước phương án quay lại vẫn giữ xác minh chứng chỉ.

:::check
Có bao nhiêu lần bắt tay thành công dùng nhóm khác?
Lấy tổng số thành công trừ số lần dùng nhóm lai.
500 trừ 480 bằng 20.
20

:::exercise
Bảng theo dõi cho thấy 100 phần trăm kết nối trình duyệt thành công dùng nhóm lai. Ta vẫn chưa biết điều gì?
Xét những gì mẫu số bỏ qua.
Chưa tính các lần thất bại và kết nối đến máy chủ gốc. Cũng chưa biết về chữ ký bắt tay, chữ ký chuỗi chứng chỉ hay cách bảo vệ bản sao lưu trữ.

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

Chỉ thấy chứng chỉ lá. So sánh bên cấp với bộ chứng chỉ của CA và [chuỗi](#chains) do máy khách hoạt động tốt dựng. Ở đây bên cấp là CA trung gian bị thiếu trong phản hồi. Trình duyệt có thể đã lưu đệm hoặc tải chứng chỉ đó. Chỉ nhìn mã lỗi không phân biệt được hai khả năng này.

### Bước 3: hiểu và sửa

Đồng nghiệp đã thay cả bộ bằng riêng chứng chỉ lá. Chuẩn bị bộ mới trong thư mục thử nghiệm. [Kiểm tra trước khi cài](#installing) rồi mới triển khai.

```bash
cat server.crt inter.crt > fullchain.candidate.pem
```

### Bước 4: kiểm tra

Kích hoạt bộ đã kiểm tra trên một máy, kiểm tra cấu hình nginx rồi nạp lại. Xác minh dấu vân tay, tên và đường dẫn trên kết nối mới. Giữ bộ dự phòng đã xác nhận hoạt động tốt. Lặp lại với từng máy theo [danh sách kiểm tra gia hạn](#renewal).

### Bước 5: phòng ngừa

```mermaid
flowchart LR
  A["ACME gia hạn"] --> B["Script cài chuỗi đầy đủ"] --> C["Nạp lại"] --> D["Kiểm tra từ bên ngoài"] --> E["Báo động nếu có gì thất bại"]
```

Giả sử có 12 lần gia hạn hàng tháng độc lập, mỗi lần có xác suất sai $5\%$. Theo [quy tắc biến cố đối](#probability), xác suất sai ít nhất một lần là $1-0.95^{12}\approx46\%$.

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
