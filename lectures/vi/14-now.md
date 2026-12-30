# 14. Việc cần làm ngay | Tin tức tháng 12 năm 2026, một kế hoạch theo đúng thứ tự, và một ca cuối cùng cần đến cả khóa học

## Tháng 12/2026: điều gì đã thay đổi | december | December 2026: what changed | Current

Đầu tháng 12 năm 2026, mật mã bỗng xuất hiện trên tin tức đại chúng. Nếu chỉ đọc tiêu đề, bạn có thể tưởng rằng mọi ổ khóa trên internet đều đã mở. Bài này sắp xếp lại: điều gì đã biết, điều gì chưa biết, và chính bạn nên kiểm tra gì.

### Điều đã biết

| Ngày | Chuyện gì đã xảy ra |
|---|---|
| 2 tháng 12 | Cơ quan NSA của Mỹ kêu gọi chuyển nhanh hơn nhiều sang [các phương pháp hậu lượng tử](#mlkem) |
| 3 tháng 12 | NIST thông báo các phương pháp cũ sẽ bị cho ngừng sớm hơn dự kiến, nhưng chưa nêu ngày |
| 5 tháng 12 | [OpenAI và Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography/) cho biết các nhà nghiên cứu của mình, độc lập với nhau, đã tìm ra điểm yếu trong một phần mật mã bảo vệ internet |
| Tháng 12 | [Google](https://blog.google/security/keeping-https-connections-safe-in-chrome/) cho biết Chrome dự định ngừng tin một số khóa P-256 từ ngày 15 tháng 3 năm 2027 |

### Điều chưa biết

**Phương pháp nào bị ảnh hưởng.** Hai công ty không nêu tên, và họ không công bố cách tấn công. Đó là chuyện bình thường: người ta thay ổ khóa trước, rồi mới mô tả điểm yếu. Họ có nói rằng các tiêu chuẩn hậu lượng tử mới của NIST không mắc những điểm yếu này.

Nhiều bài báo nghi ngờ [đường cong elliptic](#curve-crypto) 256 bit. Đó là phỏng đoán, suy ra từ việc các cơ quan không còn khuyên dùng những phương pháp nào. Chưa có nguồn chính thức nào xác nhận. Các cơ quan Mỹ cũng viết rằng không có mối nguy tức thời và lan rộng.

Vậy đừng hoảng, nhưng hãy lên kế hoạch. Lời khuyên trước khi có tin này cũng như vậy, chỉ là thời gian đã ngắn lại.

### Chrome thật sự thay đổi điều gì

Giả sử Bob đọc được: "Chrome ngừng tin P-256." Khóa của cửa hàng Bob là khóa P-256. Đến tháng 3, cửa hàng có biến mất không?

Không phải vì chuyện đó. Hãy nhớ lại [chuỗi](#chains): gốc ký cho trung gian, trung gian ký cho chứng chỉ của Bob. Thay đổi của Chrome nhắm vào khóa của **các tổ chức cấp chứng chỉ**, tức là hai tầng trên.

```mermaid
flowchart TD
  R["Gốc<br/>khóa P-256? bị ảnh hưởng"] --> I["Trung gian<br/>khóa P-256? bị ảnh hưởng"]
  I --> L["Chứng chỉ của Bob<br/>khóa P-256? quy định này không đụng tới"]
```

| Khóa P-256 nằm ở đâu? | Bob nên làm gì? |
|---|---|
| Chỉ trong chứng chỉ của chính Bob | Quy định này không đặt hạn chót. Google vẫn khuyên đổi khóa ở lần gia hạn tới |
| Trong chứng chỉ trung gian hoặc gốc | Lấy một chứng chỉ có chuỗi khác trước ngày 15 tháng 3 năm 2027 |
| Trong một [CA riêng](#ownca) của công ty | Không bị quy định này chặn. Dù vậy vẫn nên lên kế hoạch thay đổi |

Các công ty khác có danh sách và quy định riêng, ví dụ [Microsoft](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md) và [Apple](https://github.com/apple/apple-root-program/blob/main/policy.md).

### Tự kiểm tra

Trên máy tính, hãy bấm biểu tượng bên trái địa chỉ trong Chrome, rồi chọn mục về kết nối an toàn, rồi mục về chứng chỉ hợp lệ. [Chứng chỉ](#certificate) sẽ mở ra. Trong phần chi tiết, bạn thấy cả chuỗi. Hãy chọn chứng chỉ của *bên cấp*, không phải của chính trang web, rồi xuất ra thành tệp `issuer.pem`. Sau đó:

```bash
openssl x509 -in issuer.pem -noout -subject -issuer -text
```

Tìm dòng **Subject Public Key Info**. Bên dưới là loại khóa. `prime256v1` và `NIST CURVE: P-256` là hai tên của cùng một đường cong.

:::warning Hai dòng dễ nhầm
`Signature Algorithm` cho biết tổ chức *ở trên* đã ký chứng chỉ này bằng cách nào. Nó không nói gì về khóa *bên trong*. Với câu hỏi này, chỉ `Subject Public Key Info` mới tính.

### Một mốc thứ hai vào cùng ngày

Ngày 15 tháng 3 năm 2027 còn một điều khác thay đổi, rất dễ nhầm với điều trên. Từ hôm đó, chứng chỉ mới cho trang web công cộng chỉ được sống nhiều nhất 100 ngày, thay vì 200 như trước. Từ ngày 15 tháng 3 năm 2029 sẽ là 47 ngày. Điều này nằm trong [quy định của CA/Browser Forum](https://cabforum.org/working-groups/server/baseline-requirements/requirements/).

Với Bob, điều đó nghĩa là gì? Nếu chứng chỉ sống 90 ngày và Bob gia hạn sau hai phần ba thời gian, thì khoảng cách giữa hai lần gia hạn là

$$90\cdot\frac23=60\ \text{ngày}.$$

Không ai làm tay việc đó mà không sót. Vì vậy [gia hạn tự động](#renewal) không còn là thứ xa xỉ nữa.

:::check
Chỉ chứng chỉ của chính Bob có khóa P-256. Trung gian và gốc có khóa RSA. Riêng quy định mới của Chrome có làm cửa hàng không truy cập được không? Trả lời có hoặc không.
Quy định nói về khóa của ai?
Không. Nó nhắm vào khóa của các tổ chức cấp chứng chỉ. Dù vậy, Bob nên đổi khóa ở lần gia hạn tới.
không|khong|no

:::exercise
Bob xin chứng chỉ mới và lần này dùng khóa P-384. Bob thở phào. Nhưng chứng chỉ trung gian đã ký nó vẫn có khóa P-256. Chuyện đã xong chưa?
Hãy vẽ chuỗi ra và ghi loại khóa vào từng tầng.
Chưa. Bob đã đổi khóa ở dưới cùng, mà đó không phải là vấn đề. Khóa bị ảnh hưởng nằm ở trung gian, và nó không thuộc về Bob. Bob phải xin CA một chứng chỉ từ chuỗi khác, hoặc chuyển sang CA khác.

## Chứng chỉ hậu lượng tử | pqcerts | Post-quantum certificates | Current

[Phép trao đổi khóa](#mlkem) đã được bảo vệ trước máy tính lượng tử trong nhiều trình duyệt. Chứng chỉ thì chưa. Vì sao việc này lâu hơn nhiều đến thế? Câu trả lời thực tế đến bất ngờ: chúng sẽ trở nên quá nặng.

### Hãy cùng đếm

Alice mở cửa hàng của Bob. Máy chủ gửi cho Alice những gì trước khi hình ảnh đầu tiên hiện ra? Hãy đi qua [cuộc trò chuyện TLS](#tls) và chỉ đếm chữ ký và khóa công khai:

- Chứng chỉ của Bob: một khóa và một chữ ký.
- Chứng chỉ trung gian: một khóa và một chữ ký.
- Hai [biên nhận nhật ký](#revocation): hai chữ ký.
- Bằng chứng rằng Bob thật sự có khóa riêng: một chữ ký.

Vậy là 5 chữ ký và 2 khóa. Với đường cong elliptic, mỗi thứ khoảng 64 byte, nên tổng cộng chưa đến nửa kilobyte. Với phiên bản nhỏ nhất của [ML-DSA](#mldsa), một chữ ký dài 2.420 byte và một khóa dài 1.312 byte:

$$5\cdot2420+2\cdot1312=14724\ \text{byte}$$

Đó là gấp khoảng ba mươi lần, với mỗi kết nối mới. Lúc bắt đầu kết nối, máy chủ chỉ được gửi khoảng 14 kilobyte. Sau đó nó phải chờ trả lời. Trên điện thoại sóng yếu, Alice cảm nhận được sự chờ đợi này.

### Cách một: chỉ thay phương pháp

Ta lấy [chứng chỉ như bạn đã biết](#xfields) rồi đặt vào đó một khóa ML-DSA và một chữ ký ML-DSA. [RFC 9881](https://www.rfc-editor.org/rfc/rfc9881.html) mô tả cách làm. Bạn đã [tự làm một cái](#mldsa) bằng OpenSSL.

Nó lớn, nhưng nhiều khi chẳng sao cả: trong nội bộ công ty, giữa các máy trong nhà máy, hoặc với phần mềm được ký. Một bản cập nhật cỡ megabyte không để ý đến vài kilobyte.

### Cách hai: một chữ ký cho hàng triệu chứng chỉ

Cho web công cộng, người ta nghĩ ra thứ khéo hơn. Hãy tưởng tượng một giáo viên phải đóng dấu 1.000 bản học bạ. Thay vào đó, giáo viên ghi dấu vân tay của mọi học bạ, gộp chúng trong một [cây băm](#hashsignatures) và chỉ đóng dấu giá trị trên cùng. Ai có một bản học bạ thì đưa ra đường đi từ nó lên đỉnh.

**Chứng chỉ cây Merkle** hoạt động như vậy. CA đặt hàng triệu chứng chỉ vào một cây và chỉ ký phần đỉnh. Trình duyệt tải các đỉnh này ở chế độ nền, từ lâu trước khi Alice mở trang. Khi đó máy chủ chỉ cần gửi đường đi lên.

```mermaid
flowchart TD
  CA["CA ký đỉnh của cây"] --> B["Trình duyệt: đã biết đỉnh"]
  CA --> S["Máy chủ của Bob: nhận đường đi lên"]
  S -->|"chứng chỉ và đường đi lên"| B
```

Đường này dài bao nhiêu? Trong một cây có $2^{22}$ lá, khoảng 4 triệu, có 22 láng giềng, mỗi cái 32 byte:

$$22\cdot32=704\ \text{byte}$$

Một chữ ký lớn đã trở thành chưa đến một kilobyte.

:::claim Tình hình tháng 12 năm 2026
Các cuộc thử nghiệm đang diễn ra. Google viết rằng Chrome sẽ hỗ trợ chứng chỉ cây Merkle, và những tổ chức đầu tiên sẽ cung cấp chúng vào đầu năm 2027. Cho đến lúc đó, không trang web nào phải làm gì cho việc này. Chứng chỉ thường với ML-DSA thì trình duyệt không chấp nhận.

### Những gì Bob làm được ngay

1. **Gia hạn tự động.** Ai đổi được chứng chỉ hai tháng một lần mà không tốn công thì cũng đổi được phương pháp mà không tốn công.
2. **Tập thử.** Với [CA của riêng bạn](#ownca) và ML-DSA, bạn thấy được thứ gì sẽ hỏng: một thiết bị cũ, một ô trong cơ sở dữ liệu quá ngắn.
3. **Nghĩ đến các gốc.** Những thiết bị hiếm khi lên mạng cần có gốc mới *trước khi* gốc cũ bị tắt.

:::check
Một cây băm có $2^{20}$ chứng chỉ. Mỗi giá trị băm dài 32 byte. Đường đi lên đỉnh dài bao nhiêu byte?
Mỗi tầng một láng giềng, vậy là 20.
$20\cdot32=640$ byte.
640

:::exercise
Vì sao chứng chỉ đến sau trao đổi khóa lại chấp nhận được?
Khi có máy tính lượng tử, Eve làm được gì với một bản ghi từ hôm nay?
Eve giải mã được bản ghi nếu phép trao đổi khóa là loại cũ. Vậy thứ đó phải được bảo vệ *trước khi* có máy tính lượng tử. Với chứng chỉ thì không có gì để làm lại về sau: Alice kiểm tra nó ngay bây giờ, lúc kết nối. Một bản giả mạo mười năm sau không thay đổi được hôm nay. Nhưng "sau" không được thành "quá muộn", vì thay gốc và thay thiết bị mất nhiều năm.

## Kế hoạch chuyển đổi | migration | A migration plan | Current

Bạn muốn chuyển nhà. Bạn không bắt đầu bằng việc khiêng thùng đầu tiên ra cửa. Trước hết bạn đi qua các phòng và xem có những gì. Đổi mật mã của một công ty, hoặc của máy chủ nhỏ của chính bạn, cũng như vậy.

### Thứ tự

```mermaid
flowchart TD
  A["1. Lập danh sách"] --> B["2. Cập nhật mọi thứ"]
  B --> C["3. Đổi phép trao đổi khóa"]
  C --> D["4. Tự động hóa chứng chỉ"]
  D --> E["5. Chữ ký dùng lâu năm"]
  E --> F["6. Phần còn lại"]
```

Vì sao theo thứ tự này? Trên cùng là việc bảo vệ được nhiều nhất mà tốn ít công nhất.

**1. Lập danh sách.** Những chương trình nào mã hóa hoặc ký thứ gì đó? Với mỗi chương trình, hãy ghi: phương pháp, độ dài khóa, khóa nằm ở đâu, ai chịu trách nhiệm, dữ liệu phải giữ bí mật bao lâu. Trong công ty, một danh sách như vậy ở dạng máy đọc được gọi là **CBOM**, bảng kê linh kiện mật mã.

**2. Cập nhật mọi thứ.** Phiên bản mới thường mang theo phương pháp mới. OpenSSL có ML-KEM, ML-DSA và SLH-DSA từ phiên bản 3.5. OpenSSH tự dùng phép trao đổi khóa lai từ phiên bản 10.

**3. Đổi phép trao đổi khóa.** Việc này chặn chuyện Eve [thu thập để dành](#threat). Với máy chủ web nginx, chỉ cần hai dòng:

```nginx
ssl_protocols TLSv1.3 TLSv1.2;
ssl_ecdh_curve X25519MLKEM768:secp384r1:X25519;
```

Dòng thứ hai là một danh sách ưu tiên. Đứng đầu là hỗn hợp cũ và mới. Nếu trình duyệt của khách không biết nó, hai bên lấy cái tiếp theo. Vậy không ai bị khóa ngoài cửa, nhưng người khách đó cũng không có lớp bảo vệ mới. Cách này cần một bản nginx được dựng với OpenSSL 3.5 trở lên. Hãy thử trên một máy chủ thử nghiệm trước.

**4. Tự động hóa chứng chỉ.** Tốt nhất là xong từ lâu trước mốc [47 ngày](#december) của tháng 3 năm 2029.

**5. Chữ ký dùng lâu năm.** Chiếc ô tô, vệ tinh, công tơ điện: chúng nhận khóa mới bằng cách nào khi khóa cũ không còn dùng được? Ai làm những thiết bị như vậy phải tính sẵn đường đó ngay hôm nay.

**6. Phần còn lại.** Nhiều thứ nằm trong các chương trình bạn đã mua. Hãy hỏi nhà sản xuất một ngày cụ thể, bằng văn bản.

### Việc nào trước? Hãy tính

Ở bước 1 có khi đã gom được 200 hệ thống. Bạn không làm hết cùng lúc được. [Quy tắc của Mosca](#threat) giúp ích: $x$ năm dữ liệu phải giữ bí mật, cộng $y$ năm để chuyển đổi, trừ $z$ năm cho đến khi có máy tính lượng tử. Kết quả càng lớn thì càng gấp.

Lấy kho lưu trữ của một bệnh viện. Hồ sơ phải giữ bí mật 30 năm, chuyển đổi mất 5 năm, và ta thận trọng giả định còn 8 năm nữa là có máy tính lượng tử: $30+5-8=27$. Trễ 27 năm! Một cửa hàng trên mạng với $x=1$ và $y=1$: $1+1-8=-6$. Vẫn còn thời gian.

```python
systems = {"patient VPN": (25, 3), "web shop": (1, 1), "archive": (30, 5), "chat": (5, 2)}
z = 8  # a cautious guess: years until a quantum computer
late = sorted(((x + y - z, name) for name, (x, y) in systems.items()), reverse=True)
print(late)  # [(27, 'archive'), (20, 'patient VPN'), (-1, 'chat'), (-6, 'web shop')]
```

### Quan trọng hơn mọi phương pháp

[SIKE](#otherpqc) trông ổn suốt mười năm rồi đổ trong một giờ. Chuyện đó có thể lặp lại. Vì vậy kết quả tốt nhất của một cuộc chuyển nhà không phải là "giờ ta có ML-KEM", mà là "**ta đổi được trong vòng vài tuần**". Điều đó gọi là *khả năng linh hoạt mật mã* (crypto agility). Trong thực tế: phương pháp nằm trong một tệp cài đặt chứ không nằm sâu trong chương trình. Và mỗi năm một lần, ta tập đổi thử, như diễn tập chữa cháy.

### Còn ở nhà?

- Giữ trình duyệt, điện thoại và ứng dụng nhắn tin ở bản mới nhất. Phần lớn sự bảo vệ đến cùng các bản cập nhật mà bạn không phải làm gì.
- Nếu bạn có máy chủ riêng: các bước 2, 3 và 4.
- Đừng mua thứ gì tự xưng "an toàn lượng tử" mà không nói nó dùng tiêu chuẩn nào.

:::check
Dữ liệu phải giữ bí mật 10 năm, chuyển đổi mất 4 năm, máy tính lượng tử sẽ có sau 9 năm. Bạn trễ bao nhiêu năm?
$x+y-z$.
$10+4-9=5$.
5

:::exercise
Sếp nói: "Ta bắt đầu với chứng chỉ của trang web. Đó là thứ ai cũng thấy." Bạn đề xuất gì thay vào đó?
Cách tấn công nào có thể bắt đầu ngay hôm nay?
Eve có thể ghi lại hôm nay và đọc sau này. Chỉ phép trao đổi khóa giúp chống lại điều đó. Vậy trước hết hãy đổi phép trao đổi khóa ở những nơi có bí mật sống lâu đi qua. Với chứng chỉ, lúc này chỉ cần kiểm tra trong chuỗi có [khóa P-256 của một CA](#december) không và tự động hóa việc gia hạn.

## Thử nghiệm chuyển đổi hậu lượng tử | rollout | Pilot a post-quantum migration | Established

Bob đã thêm hai dòng từ [bài trước](#migration). Bob tự hào viết lên trang của mình: "Cửa hàng của chúng tôi giờ đã an toàn lượng tử!" Có đúng không? Trong bài này, bạn học cách kiểm tra một câu như vậy.

### Có hai kết nối

Giống nhiều cửa hàng, cửa hàng của Bob có một máy chủ ở phía trước để đón khách, gọi là [proxy](#proxy). Phía sau nó mới là cửa hàng thật sự. Vậy đơn hàng của Alice đi qua hai chặng:

```mermaid
flowchart TD
  A["Trình duyệt của Alice"] -->|"kết nối 1"| P["Proxy"]
  P -->|"kết nối 2"| S["Máy chủ cửa hàng"]
```

Bob đã đổi kết nối 1. Bob xem trên cả hai chặng thật ra đang dùng gì:

| Việc | Kết nối 1 | Kết nối 2 |
|---|---|---|
| Thống nhất một khóa | X25519MLKEM768 | X25519 |
| Chứng minh mình là ai | ECDSA | ECDSA |
| Khóa dữ liệu | AES-128-GCM | AES-128-GCM |

Hãy đọc từng dòng.

- **Thống nhất một khóa:** kết nối thứ nhất được bảo vệ khỏi việc giải mã về sau. Kết nối thứ hai thì không. Nếu Eve ngồi giữa proxy và cửa hàng, chẳng hạn trong một trung tâm dữ liệu đi thuê, Eve vẫn thu thập được.
- **Chứng minh mình là ai:** vẫn là loại cũ ở cả hai. Như bạn biết từ bài [chứng chỉ hậu lượng tử](#pqcerts), trên web công cộng chưa thể làm khác được, và hôm nay việc đó chưa gấp.
- **Khóa dữ liệu:** ổn. [Grover](#grover) không phải là mối nguy thực tế với AES.

Một câu trung thực sẽ là: "Kết nối giữa trình duyệt của bạn và máy chủ phía trước của chúng tôi dùng một phép trao đổi khóa được bảo vệ cả trước máy tính lượng tử." Kém kêu hơn, nhưng đúng.

:::note
Các phương pháp mới chia nhau công việc: [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) thống nhất khóa, [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) ký. Có cái này không có nghĩa là tự động có cái kia.

### Thử nhỏ trước, rồi mới cho mọi người

Bob không bật cho mọi người cùng lúc. Bob bắt đầu với một phần nhỏ khách và đếm trong một ngày:

- 500 kết nối thành công. Trong đó 480 dùng hỗn hợp mới.
- 12 kết nối thất bại.

Tỷ lệ dùng hỗn hợp mới trong số thành công là

$$\frac{480}{500}=96\%.$$

Nghe rất tuyệt. Nhưng 12 lần thất bại hoàn toàn không nằm trong con số này! Tổng cộng có 512 lần thử, và $12/512$, hơn 2% một chút, đã gặp thông báo lỗi. Như vậy có nhiều không? Bob chỉ nói được nếu biết *trước đó* có bao nhiêu lần thất bại. Nếu trước đó cũng là 12 thì không phải lỗi của thay đổi này. Nếu là 0 thì Bob vừa khóa khách hàng ở ngoài. Nguyên nhân thường là một thiết bị cũ ở giữa đường, không xử lý nổi gói đầu tiên lớn hơn trước.

### Trước khi bắt đầu

Hãy viết ra hai điều khi mọi người còn bình tĩnh:

1. **Khi nào ta dừng?** Ví dụ: ngay khi số kết nối thất bại tăng hơn 1% so với trước.
2. **Ta quay lại bằng cách nào?** Hãy thử đường quay lại một lần. Nó không bao giờ được là việc tắt kiểm tra chứng chỉ.

:::check
500 kết nối thành công, 480 trong đó dùng hỗn hợp mới. Bao nhiêu kết nối thành công mà không dùng nó?
Hãy trừ.
$500-480=20$. Trình duyệt của họ không biết hỗn hợp này và lấy phương pháp tiếp theo trong danh sách ưu tiên.
20

:::exercise
Một màn hình trong văn phòng hiện: "100% kết nối thành công dùng phép trao đổi khóa mới." Bạn còn chưa biết điều gì?
Chữ "thành công" bỏ sót điều gì? Và một đơn hàng đi qua bao nhiêu kết nối?
Bao nhiêu lần thử đã thất bại. Nếu mọi thiết bị cũ đều bị khóa ở ngoài thì phần còn lại đạt 100% rất dễ. Bạn cũng không biết gì về kết nối thứ hai phía sau proxy, về các chữ ký, hay về việc đơn hàng sau đó có được lưu ở dạng mã hóa không.

## Tôi nên dùng mật mã nào? | choose | Which cryptography should I use? | Current

Giờ bạn đã biết rất nhiều phương pháp. Hằng ngày, bạn thường chỉ có một câu hỏi: "Tôi muốn làm *việc này*. Tôi lấy gì?" Đây là câu trả lời trong một trang. Mỗi việc dẫn về bài học giải thích lý do.

### Theo công việc

| Tôi muốn … | Hãy lấy | Không nên |
|---|---|---|
| [mã hóa dữ liệu](#aead) | AES-256-GCM, ChaCha20-Poly1305 | ECB, RC4, 3DES |
| [mã hóa ổ đĩa](#specialised) | BitLocker, FileVault, LUKS | thứ tự chế |
| [gửi tệp cho ai đó](#hybrid) | `age`, OpenPGP, S/MIME | ZIP kiểu cũ có mật khẩu |
| [chạy một trang web](#tls) | TLS 1.3, chứng chỉ tự động | TLS 1.0 và 1.1 |
| [thống nhất một khóa](#mlkem) | X25519MLKEM768 | RSA để gửi khóa |
| [có khóa cho máy chủ](#curve-crypto) | ECDSA P-384, RSA-3072 | RSA-1024, khóa P-256 mới |
| [đăng nhập bằng SSH](#signatures) | Ed25519, RSA-3072 | DSA, RSA-1024 |
| [ký cho hàng chục năm](#hashsignatures) | SLH-DSA, LMS, ML-DSA-87 | mọi thứ có SHA-1 |
| [so sánh các tệp](#hashes) | SHA-256, SHA-384 | MD5, SHA-1 |
| [chống sửa đổi thông điệp](#macs) | HMAC-SHA-256 | hàm băm với khóa đặt phía trước |
| [lưu mật khẩu](#passwords) | Argon2id, scrypt, bcrypt | SHA-256 và mọi hàm băm nhanh khác |
| [lấy số ngẫu nhiên](#randomness) | hệ điều hành | `random()`, đồng hồ |

Đây là tình hình tháng 12 năm 2026. "Không nên" không phải lúc nào cũng có nghĩa là "đã bị phá". Với P-256 và Ed25519, thỉnh thoảng hãy xem [có gì mới](#december).

### Sáu quy tắc sống lâu hơn mọi bảng

1. **Đừng tự nghĩ ra thứ gì.** Hãy lấy một thư viện nổi tiếng hỏi bạn ít câu nhất có thể, ví dụ libsodium hoặc Tink.
2. **Luôn vừa khóa vừa niêm phong.** Mã hóa mà không chống sửa đổi là một sai lầm. Bài [các chế độ](#modes) đã cho thấy lý do.
3. **Không bao giờ dùng một nonce hai lần** với cùng một khóa.
4. **Khóa không được nằm trong mã chương trình.** Mã đó bị sao chép, gửi đi và công bố.
5. **Tự động hóa chứng chỉ** và đặt cảnh báo trước khi chúng hết hạn.
6. **Hãy tính sao cho đổi được.**

### Khóa phải dài bao nhiêu?

Độ an toàn của một phương pháp được đo bằng số lần thử mà cách tấn công tốt nhất đã biết cần đến. "128 bit" nghĩa là khoảng $2^{128}$ lần thử. Để đạt điều đó, các loại ổ khóa khác nhau cần khóa dài khác nhau:

| Độ an toàn | RSA | Đường cong hoặc hàm băm |
|---|---|---|
| 112 bit | 2048 | 224 |
| 128 bit | 3072 | 256 |
| 192 bit | 7680 | 384 |
| 256 bit | 15360 | 512 |

Với AES thì đơn giản: AES-128 có độ an toàn 128 bit, AES-256 có 256.

Vì sao hàm băm cần dài gấp đôi? Vì [bài toán ngày sinh](#birthday). Trong các dấu vân tay $n$ bit, hai giá trị giống nhau đã xuất hiện sau khoảng $2^{n/2}$ lần thử, nên chỉ còn lại

$$\text{độ an toàn}=\frac n2.$$

Đường cong cũng có một lối tắt tương tự. Còn RSA cần dài hơn nhiều vì [phân tích thừa số](#factoring) nhanh hơn hẳn việc thử hết mọi khả năng.

:::warning
Bảng này nói về máy tính thông thường và những cách tấn công đã công bố. Trước [Shor](#shor), cả RSA lẫn đường cong đều không giúp được gì, dù khóa dài bao nhiêu.

:::check
Bạn muốn độ an toàn 192 bit trước việc hai tệp có cùng dấu vân tay. Giá trị băm phải dài bao nhiêu bit?
Dài gấp đôi.
$2\cdot192=384$, vậy là SHA-384.
384|SHA-384

:::exercise
Trong một bản kế hoạch, bạn đọc thấy: "Dữ liệu được mã hóa bằng RSA-4096 ở chế độ ECB. Khóa được tạo từ mật khẩu bằng SHA-256." Ở đây sai những gì?
Hãy xét từng chữ. Có ít nhất bốn lỗi.
Thứ nhất, RSA không được làm ra cho lượng dữ liệu lớn, chỉ cho những thứ nhỏ như một khóa. Thứ hai, ECB để lộ hoa văn. Thứ ba, SHA-256 quá nhanh đối với mật khẩu, nên Eve thử được hàng tỷ cái mỗi giây, và còn thiếu cả muối. Thứ tư, không có gì bảo vệ dữ liệu khỏi bị sửa. Ngoài ra, khóa RSA được làm từ các số nguyên tố chứ không đơn giản là chui ra từ một hàm băm. Cách tốt hơn: Argon2id với muối tạo khóa 256 bit từ mật khẩu, rồi AES-256-GCM mã hóa với một nonce mới mỗi lần.

## Tổng kết: một ca chẩn đoán hoàn chỉnh | capstone | Capstone: a complete diagnosis | Established

Một ca cuối cùng. Bạn đã có mọi thứ cần thiết. Sau mỗi câu hỏi, hãy dừng một chút và tự trả lời trước khi đọc tiếp.

### Thứ hai, 9 giờ sáng

Bob gọi điện. "Cửa hàng hỏng rồi! Hay là không nhỉ. Tôi mở bằng Chrome thì được. Nhưng khách dùng ứng dụng của chúng tôi thấy lỗi chứng chỉ, chương trình của công ty giao hàng cũng vậy."

Bạn hỏi: "Có gì thay đổi không?" Bob nghĩ một lát. "Hôm thứ sáu, một đồng nghiệp đã gia hạn chứng chỉ. Bằng tay."

**Bạn nghi ngờ điều gì?**

Trình duyệt chạy, chương trình thì không. Bạn biết kiểu này từ [phương pháp](#method). Thường là thiếu một [chứng chỉ trung gian](#chains). Trình duyệt nhiều khi tự lấy được nó hoặc còn giữ từ trước. Chương trình thì thường không. Nhưng đến lúc này đó mới chỉ là nghi ngờ.

### Hỏi máy chủ

Bạn gọi `openssl s_client` như trong [bài về các lệnh](#commands) và thấy:

```text
Certificate chain
 0 s:CN = shop.example.com
   i:CN = Example Intermediate R4
   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256
Verify return code: 21 (unable to verify the first certificate)
```

**Bạn thấy gì?**

`s` là chủ thể, `i` là bên cấp. Số 0 là chứng chỉ của Bob. Nó được "Example Intermediate R4" ký. Vậy phải có thêm số 1, chính là chứng chỉ trung gian này. Không có. Chương trình không biết R4 là ai và không đi được đến gốc nào. Nghi ngờ đã được xác nhận.

### Sửa

Hôm thứ sáu, người đồng nghiệp chỉ cài chứng chỉ mới và quên chứng chỉ trung gian. Cả hai phải nằm trong một tệp, của Bob đứng trước:

```bash
cat server.crt inter.crt > fullchain.candidate.pem
```

Chữ "candidate" (bản đề cử) nằm trong tên là có chủ ý. Trước hết hãy thử nó như trong bài [cài đặt](#installing), sau đó đặt nó vào chỗ tệp cũ, rồi cho máy chủ đọc lại. Hãy giữ tệp cũ phòng khi có trục trặc.

### Kiểm tra xem đã được chưa

**Bạn kiểm tra bằng cách nào?** Không phải bằng Chrome! Trước đó nó vẫn chạy, nên nó không chứng minh được gì. Hãy hỏi lại bằng `openssl s_client`. Giờ phải có số 1 và `Verify return code: 0 (ok)`. Sau đó cho ứng dụng thử. Và nếu Bob có nhiều máy chủ, hãy hỏi từng máy.

### Để chuyện này không lặp lại

Bob nói: "Lần sau đồng nghiệp của tôi sẽ cẩn thận hơn." Hãy tính cho Bob xem. Ngay cả người cẩn thận cũng mắc lỗi 1 lần trong 20, tức 5%. Với mỗi tháng một lần gia hạn, khả năng *cả mười hai lần* đều suôn sẻ là $0.95^{12}\approx0.54$. Vậy khả năng có ít nhất một lần hỏng trong năm, theo [đường vòng qua trường hợp ngược lại](#probability), là

$$1-0.95^{12}\approx46\%.$$

Gần như tung đồng xu. Thứ cần tốt hơn không phải là người đồng nghiệp mà là quy trình:

```mermaid
flowchart TD
  A["Tự gia hạn"] --> B["Cài đủ cả chuỗi"]
  B --> C["Máy chủ đọc lại"]
  C --> D["Kiểm tra từ bên ngoài, không dùng trình duyệt"]
  D --> E["Báo tin nếu có gì sai"]
```

### Nhân tiện đang ở đó

Thêm ba lần nhìn, mỗi lần một phút: trong chuỗi có [khóa P-256 ở một CA](#december) không? Máy chủ có đưa ra [X25519MLKEM768](#mlkem) không? Ai được đọc tệp chứa [khóa riêng](#installing)?

### Bạn đang đứng ở đâu

Bạn đã bắt đầu với 13 viên gạch không chịu xếp thành hình chữ nhật. Từ đó bạn có các số nguyên tố. Trên những chiếc đồng hồ, bạn tìm thấy những phép tính dễ khi đi tới và vô vọng khi đi lui. Từ chúng sinh ra những ổ khóa mà ai cũng đóng được nhưng chỉ một người mở được, và những chữ ký mà ai cũng kiểm tra được nhưng chỉ một người tạo được.

Rồi đến câu hỏi khóa này thật ra là của ai, và cùng với nó là chứng chỉ. TLS ghép tất cả lại trong một phần nhỏ của giây, mỗi lần bạn mở một trang. Và bạn biết vì sao lúc này người ta đang thay phần móng trong khi ngôi nhà vẫn có người ở.

Lần tới, khi ở đâu đó thiếu một ổ khóa, bạn sẽ không thấy một câu đố nữa mà thấy một chuỗi, và bạn có thể lần theo từng mắt xích.

:::check
Trong ca này, câu trả lời của máy chủ thiếu thứ gì?
Hãy xem ai đã ký số 0.
Chứng chỉ trung gian, ở đây là "Example Intermediate R4".
chứng chỉ trung gian|chung chi trung gian|trung gian|intermediate|intermediate certificate|the intermediate certificate|inter.crt|Example Intermediate R4

:::exercise
Bà của bạn hỏi thật ra điều gì xảy ra khi bà mở trang của ngân hàng. Hãy giải thích cho bà trong năm câu.
Dùng các từ tên, khóa, con dấu và bí mật.
Ví dụ: "Điện thoại của bà gọi ngân hàng theo tên và nhận về một ổ khóa, kèm con dấu của một cơ quan mà điện thoại của bà tin. Nó kiểm tra con dấu có thật không, tên có đúng không và còn hạn không. Sau đó ngân hàng chứng minh rằng mình thật sự có chìa của ổ khóa này. Cùng lúc đó, hai bên thống nhất một bí mật mà không ai nghe lén tính ra được. Từ đó trở đi mọi thứ được khóa bằng bí mật này, và nếu ai đó sửa gì trên đường đi, điện thoại của bà sẽ nhận ra." Nếu bạn nói lại được điều này bằng lời của mình thì bạn đã hiểu khóa học.
