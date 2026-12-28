# 4. Chọn công cụ mật mã | Dùng khóa nào, bảo vệ dữ liệu gì và ai đọc được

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

## Bản đồ mã hóa và các công cụ liên quan | families | A map of encryption and related tools | Established

Bài này là một bảng tra cứu. Nhiều cái tên ở đây còn mới, và bạn chưa cần biết chúng. Hãy quay lại đây mỗi khi muốn xem một bài nằm ở đâu trong bức tranh chung.

### Hai câu hỏi phân loại gần như mọi thứ

Hãy hỏi ai giữ từng khóa và phép toán tạo ra gì. Mã hóa **đối xứng** dùng chung một bí mật. Công cụ **khóa công khai** dùng một khóa công khai và một khóa riêng. Ký số tạo bằng chứng, trao đổi khóa tạo bí mật chung, còn mã hóa tạo bản mã. Thuật toán **hậu lượng tử** chạy được trên máy tính thông thường. Tên gọi mô tả mối đe dọa mà thuật toán được thiết kế để chống lại. [Thuật toán Shor](#shor) giải thích tầm quan trọng của sự phân biệt này.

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
| Sổ khóa dùng một lần | Bí mật hoàn hảo với khóa ngẫu nhiên đều, độc lập, dài bằng thông điệp và chỉ dùng một lần | XOR với các byte ngẫu nhiên | Đôi khi trong ngoại giao |
| Mã khối | Xáo trộn một khối có độ dài cố định | AES, 3DES (đã ngừng dùng) | Nền tảng cho các chế độ hoạt động |
| Mã dòng | Sinh dòng khóa để XOR | ChaCha20, RC4 (đã bị phá) | Điện thoại, VPN, TLS |
| Mã hóa có xác thực | Che giấu và phát hiện sửa đổi | AES-GCM, ChaCha20-Poly1305 | Gần như mọi hệ thống mới |
| Mã hóa ổ đĩa | Mã hóa từng sector mà không tốn thêm chỗ | AES-XTS | BitLocker, FileVault, LUKS |
| Mã hóa giữ định dạng | Kết quả có cùng định dạng với đầu vào | FF1 | Số thẻ trong cơ sở dữ liệu cũ |
| Mã hóa khóa công khai | Mã hóa thông điệp ngắn đã chọn bằng khóa công khai | RSA-OAEP | Chuyển khóa trong hệ cũ |
| Đóng gói khóa (KEM) | Tạo bí mật chung và bản đóng gói cho bên nhận | ML-KEM | Thiết lập khóa cho kênh liên lạc |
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

## Ai đọc được tệp đã mã hóa? | boundaries | Who can read an encrypted file? | Established

Hai đồng nghiệp trao đổi báo cáo qua dịch vụ trung chuyển. Cả hai đều thấy biểu tượng ổ khóa. Quản trị viên dịch vụ có đọc được báo cáo không? Trước khi trả lời, hãy đánh dấu từng nơi xuất hiện các byte gốc.

### Theo dõi cùng một báo cáo

Các thiết bị đã mở khóa. Trạm chuyển chuyển tiếp nguyên thông điệp. Khi chỉ mã hóa ổ đĩa, mạng truyền bản rõ. Trong hai trường hợp còn lại, cả hai kết nối đều dùng **TLS**, giao thức bảo vệ dữ liệu giữa hai đầu của một kết nối.

```lab
readers
```

Với hai kết nối TLS, trạm chuyển là đầu cuối của cả hai nên đọc được báo cáo ở giữa. Với **mã hóa đầu cuối**, bên gửi mã hóa báo cáo cho bên nhận trước khi tải lên. Trạm chuyển chỉ xử lý đối tượng đã mã hóa. Ta giả sử bên gửi đã xác thực khóa của bên nhận và chỉ hai thiết bị kiểm soát các khóa nội dung.

### Chọn theo dữ liệu cần giữ kín

| Yêu cầu | Công cụ ban đầu | Kiểm tra thêm |
|---|---|---|
| Bảo vệ máy tính đã tắt nguồn | Mã hóa toàn ổ đĩa | Ai giữ khóa khôi phục |
| Bảo vệ từng kết nối mạng | [TLS](#tls) có xác thực đối tác | Dịch vụ nào kết thúc TLS |
| Giữ kín bản sao lưu với nhà cung cấp | [Mã hóa phong bì](#envelope) phía máy khách | Ai có thể mở khóa tệp |
| Gửi cho nhiều người | [Mã hóa lai](#hybrid) với một bản khóa được bảo vệ cho mỗi người | Cách xác minh bên gửi |
| Xác minh bản cập nhật công khai | [Chữ ký số](#signatures) | Khóa nhà phát hành đáng tin cậy |

Nếu ba trạm đều kết thúc TLS, ta có $3+1=4$ kết nối được bảo vệ. Cả ba trạm đều đọc được tệp tải lên thông thường. Hãy vẽ các đầu cuối để hiểu rõ hơn việc đếm ổ khóa.

:::check
Đường truyền có hai trạm kết thúc TLS cần bao nhiêu kết nối TLS để bảo vệ mọi chặng?
Đếm khoảng giữa bên gửi, hai trạm và bên nhận.
Có ba khoảng nên cần ba kết nối.
3|ba

:::exercise
Trạm chuyển cần định tuyến báo cáo mà không đọc nội dung. Địa chỉ bên nhận có biến mất không?
Phân biệt thông tin định tuyến với phần thân.
Trạm vẫn thấy đích cần để chuyển tiếp. Thời điểm và kích thước gần đúng cũng có thể lộ. Phần thân được bảo vệ riêng.
