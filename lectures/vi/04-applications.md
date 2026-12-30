# 4. Chọn công cụ mật mã | Khóa này của ai, công cụ nào làm việc gì, và ai vẫn đọc được dữ liệu

## Bạn tin khóa nào? | trust | Which key do you trust? | Established

Ở chặng trước, Bob đưa cho mọi người một ổ khóa đang mở, làm bằng các con số. Alice dùng nó khóa số thẻ của mình lại, và chỉ Bob mở được. Có vẻ vấn đề của ta trong quán cà phê đã được giải quyết. Nhưng còn một lỗ hổng, và tìm ra nó là bước quan trọng nhất của cả khóa học.

### Eve cũng phát ổ khóa

Alice đã nhận ổ khóa của Bob bằng cách nào? Nó đến qua Wi-Fi của quán. Mà Wi-Fi đó do Eve điều khiển.

```mermaid
sequenceDiagram
  participant A as Alice
  participant E as Eve
  participant B as Bob
  B->>E: Đây là ổ khóa của tôi
  E->>A: Đây là ổ khóa của Bob (thật ra là của Eve)
  A->>E: Số thẻ, khóa bằng ổ khóa của Eve
  Note over E: Mở ra và đọc
  E->>B: Số thẻ, khóa bằng ổ khóa của Bob
```

Eve giữ ổ khóa của Bob lại và gửi cho Alice ổ khóa của chính mình. Alice khóa số thẻ, và Eve mở ra. Sau đó Eve khóa lại bằng ổ khóa thật của Bob rồi chuyển tiếp. Đơn hàng đến nơi, sách được gửi đi, và không ai nhận ra điều gì.

Phần toán không hề sai. Không ai phải tách số $n=p\cdot q$ của Bob thành các số nguyên tố. Alice chỉ đơn giản là đã dùng **khóa của nhầm người**. Đây gọi là **tấn công người đứng giữa**.

Vậy bản thân một chiếc khóa không chứng minh được gì. Câu hỏi luôn luôn là: *làm sao tôi biết khóa này của ai?*

### Hai nửa với hai cái tên

Từ đây ta dùng các từ quen thuộc trong nghề. Ổ khóa đang mở, ai cũng được có, là **khóa công khai**. Bí mật để mở nó là **khóa riêng**. Hai cái đi với nhau và gọi là một **cặp khóa**.

Cặp khóa còn dùng được theo chiều ngược lại. Bob dùng khóa riêng để đóng một dấu lên tài liệu. Ai cũng kiểm tra được dấu đó bằng khóa công khai của Bob, nhưng không ai khác tạo ra được nó. Đây là **chữ ký số**. Nó không che giấu tài liệu. Nó cho thấy chủ của khóa riêng đã chấp thuận đúng văn bản này. Cách hoạt động sẽ có trong bài [Chữ ký số](#signatures).

### Ba thứ Alice có thể kiểm tra

Giả sử Bob phát hành một ứng dụng cho cửa hàng. Alice tải nó từ một máy chủ sao chép do người lạ quản lý. Điều gì thuyết phục được Alice rằng ứng dụng đúng là của Bob?

| Alice kiểm tra gì | Nó cho biết gì | Còn thiếu gì |
|---|---|---|
| **Dấu vân tay** của tệp, một con số ngắn tính từ nội dung ([giá trị băm](#hashes)) | Đây đúng là tệp mà dấu vân tay mô tả | Dấu vân tay do Bob đưa ra, hay cũng do người lạ? |
| **Chữ ký** trên tệp | Chủ của một khóa riêng nào đó đã chấp thuận nó | Khóa đó có phải của Bob không? |
| **Chứng chỉ**, một tài liệu trong đó một bên mà Alice đã tin nói rằng "khóa này của Bob" | Khóa là của Bob, nếu lời khẳng định đúng | Alice có lý do để tin bên đó không? |

Hãy đọc cột cuối từ trên xuống. Mỗi lần kiểm tra đẩy câu hỏi đi xa thêm một bước, cho đến khi nó dừng ở một thứ Alice đã tin *từ trước khi* gặp Eve. Không có cách nào né được điều này. Nếu mọi thứ Alice có đều đến qua tay Eve thì kiểm tra bao nhiêu cũng vô ích.

### Niềm tin đầu tiên đến từ đâu

Trong thực tế có hai câu trả lời.

- **Bạn đã có sẵn khóa.** Ứng dụng đã cài trên điện thoại của Alice chứa khóa công khai của nhà phát hành. Mọi bản cập nhật phải mang chữ ký khớp với khóa đó. Bản cập nhật của người lạ bị từ chối, dù đến từ máy chủ nào.
- **Một bên bạn tin đứng ra bảo đảm.** Trình duyệt của Alice có sẵn danh sách khoảng 150 tổ chức chuyên kiểm tra xem ai làm chủ một trang web. Một tổ chức trong đó ký chứng chỉ cho `shop.example.com`. Trình duyệt kiểm tra chữ ký này bằng một khóa đã nằm sẵn trong điện thoại. Eve chặn được mọi thứ trong quán, nhưng không thể khiến một tổ chức như vậy ký xác nhận khóa của *Eve* là của Bob.

Biểu tượng ổ khóa trong trình duyệt chính là câu trả lời thứ hai. Chặng về [chứng chỉ](#certificate) dành trọn cho nó.

:::check
Bob ký một ứng dụng và 500 khách hàng tải về. Bao nhiêu người trong số họ cần khóa riêng của Bob để kiểm tra chữ ký?
Nửa nào của cặp khóa tạo ra chữ ký, và nửa nào kiểm tra nó?
Không ai cả. Cả 500 người dùng cùng một khóa công khai. Bob không bao giờ đưa khóa riêng cho ai.
0|không|khong|zero

:::exercise
Một máy chủ sao chép đưa ra một tệp, một dấu vân tay khớp với tệp, và một khóa công khai bạn chưa từng thấy, kèm chữ ký hợp lệ. Điều này chứng minh được bao nhiêu về tệp đó?
Ai có thể đã tạo ra cả ba thứ?
Không chứng minh được gì về nguồn gốc. Một máy chủ gian dối có thể chuẩn bị một tệp xấu, tính dấu vân tay của nó, tạo một cặp khóa mới rồi ký tệp. Mọi thứ đều khớp. Bạn cần một thứ không đến từ máy chủ này, chẳng hạn khóa của nhà phát hành lấy từ ứng dụng bạn đã cài trước đó.

## Bản đồ mã hóa và các công cụ liên quan | families | A map of encryption and related tools | Established

Giờ bạn đã biết các vấn đề là gì: che giấu, nhận ra thay đổi, và biết ai ở đầu bên kia. Trong các chặng tới ta sẽ gặp từng công cụ một. Bài này là tấm bản đồ. Đừng cố thuộc lòng nó. Hãy đọc hai mục đầu, liếc qua bảng một lần, rồi quay lại mỗi khi bạn thắc mắc một thứ nằm ở đâu.

### Ai giữ khóa?

Câu hỏi đầu tiên này phân loại được gần như mọi thứ.

- **Hai bên có cùng một khóa.** Đây là mã hóa **đối xứng**. Nó giống như một cánh cửa mà Alice và Bob mỗi người có một bản của cùng chiếc chìa. Mọi hệ mã thời xưa đều thuộc loại này. Các hệ hiện đại thì cực nhanh. Cái khó là làm sao đưa cùng một khóa đến cả hai bên.
- **Có một khóa công khai và một khóa riêng.** Đây là mật mã **bất đối xứng**, hay **khóa công khai**. Nó giải quyết cái khó của loại thứ nhất, vì khóa công khai không cần giấu. Nhưng nó chậm và chỉ xử lý được những mẩu dữ liệu nhỏ.
- **Không có khóa nào cả.** **Hàm băm** tính dấu vân tay ngắn của dữ liệu bất kỳ. Ai cũng tính được, và không ai đi ngược lại được.

```mermaid
flowchart TD
  R["Ai giữ khóa?"] --> S["Cả hai bên, cùng một khóa: đối xứng"]
  R --> P["Một công khai, một riêng: khóa công khai"]
  R --> N["Không ai, vì không có khóa: hàm băm"]
  S --> S1["Che giấu dữ liệu: AES, ChaCha20"]
  S --> S2["Nhận ra thay đổi: HMAC"]
  P --> P1["Thống nhất một khóa chung: X25519, ML-KEM"]
  P --> P2["Ký: RSA, ECDSA, Ed25519, ML-DSA"]
```

### Vì sao một kết nối dùng tất cả

Khi điện thoại của Alice kết nối đến cửa hàng của Bob, nó dùng một công cụ ở mỗi nhánh:

1. Một phương pháp khóa công khai tạo ra khóa chung mới, dù hai bên chưa từng gặp nhau.
2. Một chữ ký và một chứng chỉ cho thấy đầu bên kia đúng là Bob.
3. Với khóa chung, một hệ mã đối xứng nhanh bảo vệ đơn hàng, các bức ảnh và mọi thứ khác.
4. Hàm băm được dùng bên trong nhiều bước ở trên.

Cách chia việc này gọi là [mã hóa lai](#hybrid), và cả kết nối hoàn chỉnh gọi là [TLS](#tls).

Nếu không có khóa công khai thì việc chia khóa tệ đến mức nào? Nếu 20 người muốn nói chuyện từng đôi một, và mỗi đôi cần một bí mật riêng, thì mỗi người trong 20 người cần có bí mật với 19 người kia. Đếm mỗi đôi một lần, ta được $\frac{20\cdot19}{2}=190$ bí mật, tất cả đều phải trao an toàn. Với cặp khóa thì 20 cặp là đủ.

### Bảng tra cứu

Các tên ở cột giữa chỉ để nhận mặt. Những tên quan trọng bạn sẽ được học.

| Loại công cụ | Ví dụ | Dùng để làm gì |
|---|---|---|
| Mật mã cổ điển | Caesar, Vigenère, Enigma | Để học. Ngày nay không an toàn |
| Sổ khóa dùng một lần | Các bit thật sự ngẫu nhiên, dùng một lần | Thông điệp tuyệt mật, hiếm gặp |
| Mã khối | AES, 3DES (đã bỏ) | Nguyên liệu cho các hàng sau |
| Mã dòng | ChaCha20, RC4 (đã bị phá) | Nguyên liệu, thường gặp trên điện thoại |
| Mã hóa có xác thực | AES-GCM, ChaCha20-Poly1305 | Che giấu dữ liệu *và* nhận ra thay đổi. Lựa chọn thông thường |
| Mã hóa ổ đĩa | AES-XTS | Bảo vệ máy tính xách tay bị mất cắp |
| Mã hóa giữ định dạng | FF1 | Số thẻ đã mã hóa vẫn trông như số thẻ |
| Mã hóa khóa công khai | RSA-OAEP | Gửi một bí mật nhỏ cho ai đó |
| Thỏa thuận khóa | Diffie–Hellman, X25519 | Hai người lạ tạo ra khóa chung |
| Đóng gói khóa (KEM) | ML-KEM | Cùng mục đích, an toàn trước máy tính lượng tử |
| Chữ ký số | RSA, ECDSA, Ed25519, ML-DSA | Chứng chỉ, cập nhật phần mềm, hợp đồng |
| Mã hóa đồng cấu | Paillier, CKKS | Tính toán trên dữ liệu vẫn đang mã hóa |
| Dựa trên danh tính hoặc thuộc tính | Boneh–Franklin | Một cái tên hay một quy tắc thay cho khóa |

Bạn cũng sẽ gặp cụm từ **hậu lượng tử**. Nó chỉ những phương pháp được thiết kế để chịu được [máy tính lượng tử](#shor) trong tương lai. Chúng chạy trên máy tính và điện thoại bình thường, ngay hôm nay.

:::warning Hai thứ không phải là mã hóa
**Base64** chỉ [viết dữ liệu theo cách khác](#bits). Ai cũng đọc được. **Hàm băm** thì không đi ngược lại được, nên không thể chở một thông điệp. Nếu ai đó nói "mã hóa bằng Base64" hay "mã hóa bằng SHA-256" thì có gì đó không ổn.

:::check
Trong một lớp 10 người, mỗi đôi muốn có khóa bí mật riêng. Cần bao nhiêu khóa?
Mỗi người trong 10 người có 9 bạn. Cách đếm đó tính mỗi đôi hai lần.
$\frac{10\cdot9}{2}=45$.
45

:::exercise
Một chương trình lưu mật khẩu "mã hóa bằng Base64". Hãy giải thích cho lập trình viên trong một hai câu vì sao đây là vấn đề.
Kẻ tấn công cần gì để đổi ngược Base64?
Base64 không có khóa, nên ai thấy văn bản đã lưu đều đổi ngược lại thành mật khẩu ngay lập tức. Mật khẩu cần một hàm băm chậm đặc biệt, là chủ đề của [một bài sau](#passwords).

## Ai đọc được tệp đã mã hóa? | boundaries | Who can read an encrypted file? | Established

Alice gửi một hợp đồng cho đồng nghiệp Bob qua một dịch vụ nhắn tin. Ứng dụng ghi là "đã mã hóa". Những người vận hành dịch vụ có đọc được hợp đồng không?

Câu trả lời trung thực là: còn tùy việc mã hóa bắt đầu và kết thúc *ở đâu*. Riêng chữ "đã mã hóa" không nói lên điều đó. Bài này cho bạn một cách để tìm ra.

### Đi theo bản hợp đồng

Bản hợp đồng đi qua năm chỗ: điện thoại của Alice, đường truyền, máy chủ của dịch vụ nhắn tin, lại đường truyền, rồi điện thoại của Bob. Ở mỗi chỗ, hãy hỏi một câu: **ở đây hợp đồng đọc được, hay đã bị xáo trộn?**

```lab
readers
```

Hãy đi qua ba thiết lập.

**Chỉ mã hóa ổ đĩa.** Hai điện thoại mã hóa bộ nhớ của mình. Điều đó bảo vệ một chiếc điện thoại bị mất khi đang tắt máy. Nhưng khi Alice đang dùng thì điện thoại đã mở khóa, và hợp đồng rời máy dưới dạng văn bản thường. Ai trên đường đi cũng đọc được.

**TLS trên cả hai chặng.** TLS là lớp bảo vệ đằng sau biểu tượng ổ khóa của trình duyệt. Nó bảo vệ *một kết nối giữa hai máy*. Ở đây có hai kết nối: từ Alice đến máy chủ, và từ máy chủ đến Bob. Eve trong quán cà phê chỉ thấy dữ liệu đã xáo trộn. Nhưng máy chủ là điểm cuối của kết nối thứ nhất và điểm đầu của kết nối thứ hai. Ở giữa, hợp đồng nằm phơi ra trên đó. Người vận hành đọc được, và bất kỳ ai đột nhập vào cũng vậy.

**Đầu cuối.** Điện thoại của Alice khóa hợp đồng bằng khóa của *Bob* trước khi hợp đồng rời máy. Máy chủ chuyển tiếp một thứ mà nó không mở được. Chỉ hai chiếc điện thoại đọc được hợp đồng.

Vậy một biểu tượng ổ khóa chưa cho đủ thông tin. Hãy hỏi hai đầu nằm ở đâu. Nếu có $n$ máy chủ trên đường đi và TLS bảo vệ từng kết nối, thì có $n+1$ kết nối được bảo vệ, và vẫn có $n$ chỗ mà hợp đồng nằm phơi ra.

### Những gì vẫn lộ

Ngay cả khi mã hóa đầu cuối, máy chủ vẫn phải biết giao thông điệp đến đâu. Nó thấy Alice đã viết cho Bob, vào lúc nào, thường xuyên ra sao và dài khoảng bao nhiêu. Thông tin *về* một thông điệp như vậy gọi là **siêu dữ liệu**. Nó có thể tiết lộ rất nhiều.

Và mã hóa đầu cuối vẫn phụ thuộc vào câu hỏi ở [bài đầu của chặng này](#trust). Nếu máy chủ đưa cho Alice một khóa giả của "Bob", nó đọc lén được. Vì thế một số ứng dụng nhắn tin cho phép hai người so một dãy số an toàn khi gặp nhau.

### Chọn theo điều cần giữ kín

| Bạn muốn gì | Cái gì giúp được | Hãy hỏi thêm |
|---|---|---|
| Máy tính bị mất cắp không tiết lộ gì | Mã hóa ổ đĩa | Ai giữ khóa khôi phục? |
| Không ai trên mạng đọc lén được | [TLS](#tls) | TLS kết thúc ở máy nào? |
| Nhà cung cấp đám mây không đọc được bản sao lưu của tôi | Mã hóa trước khi tải lên, xem [mã hóa phong bì](#envelope) | Nếu tôi làm mất khóa thì sao? |
| Chỉ người nhận đọc được thông điệp | Mã hóa đầu cuối | Tôi có đúng khóa của người nhận không? |
| Ai cũng được đọc, nhưng không ai được sửa | [Chữ ký](#signatures) | Khóa công khai lấy từ đâu? |

:::check
Một thông điệp đi qua 2 máy chủ trên đường từ Alice đến Bob. TLS bảo vệ mọi kết nối. Không tính hai chiếc điện thoại, thông điệp nằm phơi ra trên bao nhiêu máy?
Mỗi máy chủ là điểm cuối của một kết nối và điểm đầu của kết nối tiếp theo.
Trên cả hai máy chủ, nên là 2.
2|hai|two

:::exercise
Một công ty lưu trữ đám mây quảng cáo: "Mọi tệp của bạn đều được mã hóa trên ổ đĩa của chúng tôi." Alice muốn chắc chắn rằng nhân viên công ty không đọc được hồ sơ thuế của mình. Câu đó đã đủ chưa?
Ai giữ khóa của những ổ đĩa đó?
Chưa. Công ty mã hóa ổ đĩa và giữ khóa, nên hệ thống của họ đọc được mọi tệp. Cách đó bảo vệ khi có người lấy trộm ổ đĩa, chứ không bảo vệ trước chính công ty. Alice nên mã hóa hồ sơ trên máy của mình trước khi tải lên, và tự giữ khóa.
