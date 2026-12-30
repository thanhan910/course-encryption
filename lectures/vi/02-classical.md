# 2. Từ chữ cái đến bit | Mã hóa phải đạt được gì, mật mã thời xưa hoạt động và thất bại ra sao, và văn bản thành byte thế nào

## Mật mã học dùng để làm gì | start | What cryptography is for | Established

Hãy quay lại quán cà phê. Alice mua một cuốn sách ở cửa hàng trực tuyến của Bob, `shop.example.com`. Điện thoại của Alice gửi đơn hàng qua Wi-Fi của quán. Lần mua sách này sẽ theo ta suốt khóa học, nên hãy dành chút thời gian nhìn kỹ nó.

### Trên đường đi có ai?

Giữa điện thoại của Alice và máy tính của Bob, đơn hàng đi qua những thiết bị không thuộc về ai trong hai người: bộ phát Wi-Fi của quán, nhà cung cấp internet và vài nơi khác. Bất kỳ nơi nào cũng có thể do một người tò mò hoặc gian dối điều khiển. Ta gọi người đó là **Eve**, và giả định điều xấu nhất: Eve thấy mọi thứ đi qua và sửa được chúng.

```mermaid
flowchart TD
  A["Điện thoại của Alice"] --> E["Wi-Fi quán cà phê, do Eve điều khiển"] --> I["Internet"] --> B["Cửa hàng của Bob"]
```

Nếu không có gì bảo vệ, có bốn chuyện khác nhau có thể xảy ra.

| Chuyện xấu xảy ra | Ta cần gì | Tên của mục tiêu |
|---|---|---|
| Eve đọc số thẻ và tiêu tiền của Alice | Chỉ Bob đọc được đơn hàng | **Bảo mật** |
| Eve sửa "1 cuốn" thành "9 cuốn" | Bob nhận ra mọi thay đổi | **Toàn vẹn** |
| Eve trả lời thay Bob bằng một bản sao của cửa hàng | Alice kiểm tra được đó có đúng là Bob không | **Xác thực** |
| Sau này Alice nói "tôi có đặt đâu" | Một bằng chứng chỉ ra người đã ký | **Chống chối bỏ** |

Bốn mục tiêu này tách rời nhau. Điều đó rất dễ bị bỏ qua. Giấu đơn hàng đi không ngăn được Eve sửa nó. Cuối chặng này, bạn sẽ thấy một hệ mã giữ bí mật tuyệt đối mà Eve vẫn đổi được 100 thành 900. Và một kết nối được bảo vệ hoàn hảo cũng vô dụng nếu đầu bên kia là Eve chứ không phải Bob. Mỗi mục tiêu cần một công cụ riêng, và phần còn lại của khóa học sẽ dựng từng công cụ một.

### Năm từ cần biết

- **Bản rõ** là thông điệp đúng như Alice đã viết.
- **Mã hóa** biến nó thành một thứ không đọc được, gọi là **bản mã**.
- **Giải mã** biến bản mã trở lại thành bản rõ.
- Công thức để làm việc đó là **hệ mã**, còn gọi là thuật toán.
- **Khóa** là một giá trị bí mật mà công thức sử dụng. Đổi khóa khác thì cùng công thức đó cho ra bản mã khác.

Hãy nghĩ đến ổ khóa số trên vali. Cấu tạo của ổ khóa là hệ mã. Dãy số để mở là khóa. Hàng triệu vali có cùng loại ổ khóa, nhưng mỗi người chủ đặt một dãy số khác nhau.

Sách vở viết gọn là $c=E_k(m)$: bản mã $c$ là kết quả khi mã hóa thông điệp $m$ bằng khóa $k$. Giải mã là $m=D_k(c)$.

### Chỉ khóa là bí mật

Nhiều người muốn giấu luôn cả công thức. Hóa ra đó là một ý tồi.

:::note Nguyên lý Kerckhoffs
Một hệ thống phải an toàn ngay cả khi kẻ địch biết mọi thứ về nó, trừ khóa.

Quy tắc này có từ năm 1883 và kinh nghiệm cho thấy nó đúng. Công thức nằm trong mọi điện thoại và mọi chương trình, nên sớm muộn cũng có người tháo ra xem. Khi đó mọi người dùng đều bị lộ cùng một lúc, và nghĩ ra công thức mới thì mất nhiều năm. Khóa thì khác: nếu bị lộ, bạn thay nó trong một giây. Công khai công thức còn có cái lợi. Hàng nghìn chuyên gia có thể tìm lỗi trong đó, và công thức nào đứng vững qua hàng chục năm thì đáng tin. Vì vậy khóa học này có thể cho bạn xem mọi chi tiết của những hệ mã đang bảo vệ ngân hàng.

### Ta sẽ đi đâu

```mermaid
flowchart TD
  A["Số nguyên tố và số học đồng hồ"] --> B["Những khóa có thể công khai"]
  C["Mật mã xưa: hỏng ở đâu"] --> D["Mã hóa hiện đại"]
  B --> F["Chứng chỉ: có đúng là Bob không?"]
  F --> E["Ổ khóa trình duyệt: ghép mọi phần lại"]
  D --> E
  E --> G["Tìm xem vì sao kết nối lỗi"]
  G --> H["Máy tính lượng tử phá một phần"]
  H --> J["Thứ thay thế, và việc cần làm"]
```

Các bài tiếp theo quay về những hệ mã làm bằng giấy bút. Ngày nay không ai nên dùng chúng. Nhưng mỗi hệ thất bại vì một lý do dễ thấy, và mọi hệ mã hiện đại đều được thiết kế để tránh đúng những thất bại đó.

Nếu bạn đến đây vì một chủ đề cụ thể, hãy mở **Lộ trình khóa học** và chọn một lộ trình ngắn hơn. Nếu một trang web đang lỗi ngay lúc này, hãy đến thẳng [phương pháp xử lý lỗi chứng chỉ](#method).

:::check
Bob nhận được một đơn hàng đã mã hóa. Trên đường đi, Eve đã đổi vài ký tự dù không đọc được, và không ai nhận ra. Mục tiêu nào trong bốn mục tiêu đã thất bại?
Eve không biết thêm điều gì. Mục tiêu nào nói về việc bị sửa?
Tính toàn vẹn. Đơn hàng vẫn được bảo mật, vì Eve không đọc được.
toàn vẹn|tính toàn vẹn|toan ven|integrity

:::exercise
Một nhân viên bán hàng nói: "Sản phẩm của chúng tôi rất an toàn, vì phương pháp mã hóa là bí mật của công ty." Bạn trả lời thế nào?
Ai đã được kiểm tra phương pháp đó? Chuyện gì xảy ra vào ngày nó bị lộ?
Đây là một dấu hiệu đáng ngại. Chưa chuyên gia bên ngoài nào kiểm tra được nó, và nếu có người tháo sản phẩm ra xem thì mọi khách hàng bị lộ cùng lúc. Hãy hỏi sản phẩm dùng hệ mã công khai nào và các khóa được bảo vệ ra sao.

## Mật mã Caesar | caesar | The Caesar cipher | Established

Hãy tưởng tượng bạn phải gửi một mẩu giấy qua tay một người mà bạn không tin, và bạn chỉ có cây bút chì. Julius Caesar gặp đúng vấn đề này với những người đưa tin của mình. Theo nhà văn La Mã Suetonius, ông thay mỗi chữ cái bằng chữ đứng sau nó ba vị trí trong bảng chữ cái. Vậy A thành D, B thành E, cứ thế tiếp tục.

### Mã hóa một từ bằng tay

Lấy từ CAB và độ dịch 3. C thành F, A thành D, B thành E, nên mẩu giấy ghi FDE. Người nhận dịch mỗi chữ lùi lại ba vị trí.

Còn từ ZOO thì sao? Sau Z là hết bảng chữ cái, nên ta quay lại từ A: Z thành C. Đây chính là [chiếc đồng hồ](#modular) ở chặng trước, bây giờ có 26 vị trí. Hãy cho mỗi chữ một số, từ A = 0 đến Z = 25. Khi đó Z là 25, và $25+3=28$, trên đồng hồ là 2, tức chữ C.

Viết bằng ký hiệu, với chữ $x$ và độ dịch $k$:

$$E_k(x)=x+k\bmod26,\qquad D_k(y)=y-k\bmod26$$

Công thức thứ nhất nói "cộng độ dịch rồi quay vòng". Công thức thứ hai nói "trừ nó đi".

```lab
caesar
```

Hãy gõ tên bạn rồi kéo thanh trượt. *Công thức*, "dịch mọi chữ cái", lúc nào cũng giữ nguyên. *Khóa* là con số trên thanh trượt. Đó là sự khác nhau giữa hệ mã và khóa ở bài trước.

### Eve mở mẩu giấy

Eve chặn được `DWWDFN DW GDZQ`. Theo nguyên lý Kerckhoffs, Eve biết đây là hệ mã dịch chữ. Eve không biết độ dịch. Nhưng chỉ có 25 độ dịch có tác dụng. Vậy Eve thử hết:

```python
def caesar(text, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) if c.isalpha() else c
                   for c in text.upper())

print(caesar("ATTACK AT DAWN", 3))  # DWWDFN DW GDZQ
for k in (1, 2, 3):
    print(caesar("DWWDFN DW GDZQ", -k))
# CVVCEM CV FCYP
# BUUBDL BU EBXO
# ATTACK AT DAWN
```

Hai kết quả đầu là vô nghĩa. Kết quả thứ ba là tiếng Anh, "attack at dawn", nghĩa là tấn công lúc bình minh. Vậy khóa là 3, và giờ Eve đọc được mọi mẩu giấy viết bằng khóa đó. Trong mã, `ord` đổi một chữ thành số của nó trong máy tính, với A là 65, còn `chr` đổi ngược lại.

Thử mọi khóa như vậy gọi là **tấn công vét cạn**. Không hệ mã nào ngăn được cách này. Hệ mã chỉ có thể có nhiều khóa đến mức thử hết sẽ mất quá nhiều thời gian. Với 25 khóa thì chỉ mất một phút.

### Thêm phép nhân có giúp gì không?

Ở bài [Phép chia trên đồng hồ](#inverses), ta đã mã hóa bằng phép nhân. Ta có thể làm cả hai: nhân với $a$ rồi cộng $b$. Số $a$ phải nguyên tố cùng nhau với 26, nếu không thì không giải mã được. Vậy còn 12 cách chọn $a$ và 26 cách chọn $b$, tức $12\cdot26=312$ khóa. Nhiều hơn 25, nhưng với máy tính thì vẫn chẳng là gì. Ta cần nhiều khóa hơn rất nhiều. Bài tiếp theo đạt được điều đó chỉ bằng một bước.

:::check
Một mẩu giấy được mã hóa với độ dịch 19. Bob muốn giải mã bằng cách dịch *tiến* thêm lần nữa. Bob phải dịch bao nhiêu vị trí?
Hai lần dịch cộng lại phải đủ một vòng 26.
$26-19=7$.
7

:::exercise
Alice muốn an toàn hơn nên mã hóa hai lần: lần đầu với độ dịch 5, lần sau với độ dịch 9. Việc của Eve khó thêm bao nhiêu?
Hãy theo dõi một chữ, chẳng hạn A, qua cả hai bước.
Không khó thêm chút nào. A chuyển đến F rồi đến O, tức là một lần dịch $5+9=14$. Eve tìm ra nó vẫn trong 25 lần thử. Làm hai lần một việc yếu không tự nhiên trở nên mạnh.

## Thay thế và tần suất chữ cái | frequency | Substitution and letter frequencies | Established

Mật mã Caesar thất bại vì có quá ít khóa. Vậy hãy dùng nhiều khóa hơn. Ta không nhất thiết phải dịch bảng chữ cái. Ta có thể xáo trộn nó hoàn toàn: A thành Q, B thành E, C thành X, theo thứ tự tùy thích. Alice và Bob mỗi người giữ một bản của bảng chữ cái đã xáo, và đó là khóa của họ.

### Một số lượng khóa khổng lồ

Có bao nhiêu bảng chữ cái đã xáo? A có thể thành bất kỳ chữ nào trong 26 chữ. B có thể thành một trong 25 chữ còn lại, C một trong 24, và cứ thế. Tổng cộng:

$$\begin{gathered}26\cdot25\cdot24\cdots2\cdot1\\=403291461126605635584000000\end{gathered}$$

Số này khoảng $2^{88}$, tức là 2 nhân với chính nó 88 lần. Một máy tính thử một tỉ khóa mỗi giây sẽ cần hơn mười tỉ năm. Eve không thể vét cạn.

Vậy mà hơn một nghìn năm trước, người ta đã phá được hệ mã này bằng một cây bút.

### Điều mà hệ mã quên che giấu

Hãy lấy một trang tiếng Anh bình thường và đếm các chữ cái. E xuất hiện nhiều nhất, khoảng 12,7% tổng số chữ. Tiếp theo là T, khoảng 9,1%. Z chưa đến 0,1%.

Bây giờ mã hóa trang đó. Nếu E thành K thì *mọi* chữ E đều thành K. Vậy K giờ chiếm khoảng 12,7% trang. Các chữ đã đổi tên, nhưng số lần xuất hiện vẫn thế. Eve đếm, thấy K nhiều nhất và đoán K là E.

```lab
frequency
```

Các cột cho biết mỗi chữ xuất hiện bao nhiêu lần trong bản mã. Cột màu cam là cột cao nhất. Thí nghiệm này chỉ dùng phép dịch, nên đoán đúng một chữ là đủ. Hãy kéo thanh độ dịch bí mật: cả bức hình trượt sang ngang, nhưng hình dáng của nó không bao giờ đổi. Eve nhận ra hình dáng đó. Thông điệp mẫu là tiếng Anh, vì cách này dựa vào tần suất chữ cái tiếng Anh.

Với bảng chữ cái xáo hoàn toàn, Eve cần thêm vài bước:

1. Đoán E và T từ hai cột cao nhất.
2. Tìm một từ ba chữ hay gặp có dạng T?E. Có lẽ đó là THE, và ta biết thêm chữ H.
3. Từ chỉ có một chữ cái gần như luôn là A hoặc I.
4. Điền những gì đã biết rồi đoán chỗ trống, như chơi ô chữ.

Thường vài trăm chữ cái là đủ. Học giả al-Kindi đã mô tả phương pháp này ở Baghdad vào thế kỷ 9.

```python
from collections import Counter

text = "WKLV LV D VKRUW PHVVDJH WKDW KLGHV YHUB OLWWOH"
print(Counter(text.replace(" ", "")).most_common(3))  # [('W', 6), ('V', 6), ('H', 5)]
```

Văn bản này ngắn đến mức E, đang giả làm H, chỉ đứng thứ ba. Phép đếm cho ta những phỏng đoán tốt, và văn bản càng dài thì chúng càng đáng tin.

### Bài học cho mọi hệ mã về sau

Eve chưa hề dò qua các khóa. Eve đi vòng qua chúng, nhờ một **quy luật** còn sót lại sau khi mã hóa. Vậy số khóa khổng lồ là cần thiết nhưng chưa đủ. Bản mã còn phải không để lại dấu vết nào của các quy luật trong thông điệp.

Năm 1949, Claude Shannon gọi tên hai tính chất mà một hệ mã tốt phải có. **Tính rối** (confusion) nghĩa là mối liên hệ giữa khóa và bản mã phức tạp đến mức không lần theo được. **Tính lan truyền** (diffusion) nghĩa là mỗi chữ của thông điệp ảnh hưởng đến nhiều chỗ trong bản mã, khiến việc đếm trở nên vô ích. Bảng chữ cái xáo trộn của ta không có chút lan truyền nào: một chữ vào, một chữ ra. Khi đến [AES](#aes), hệ mã trong điện thoại của bạn, bạn sẽ thấy cả hai tính chất được đưa vào một cách có chủ ý.

:::check
Trong 1.000 chữ cái tiếng Anh, bạn dự đoán có khoảng bao nhiêu chữ E?
Dùng tỉ lệ phần trăm ở trên.
12,7% của 1.000 là 127.
127

:::exercise
Để chống lại phép đếm, Alice nghĩ ra 13 ký hiệu khác nhau cho E, 9 ký hiệu cho T và chỉ một ký hiệu cho Z, rồi chọn ngẫu nhiên trong số đó. Bây giờ mọi ký hiệu xuất hiện gần như nhau. Eve có bó tay không?
Số lần xuất hiện của từng ký hiệu đã bằng phẳng. Trong văn bản còn thứ gì khác lặp lại?
Việc của Eve khó hơn nhưng không vô vọng. Các chữ đứng cạnh nhau vẫn để lộ quy luật. Ví dụ, sau ký hiệu của Q chỉ có vài ký hiệu của U. Với văn bản dài, các cặp chữ và các từ lặp lại sẽ làm lộ hệ mã.

## Mật mã Vigenère | vigenere | The Vigenère cipher | Established

Đếm chữ cái có tác dụng vì E luôn biến thành cùng một chữ. Vậy cách sửa hiển nhiên là làm cho E biến thành những chữ *khác nhau* ở những chỗ khác nhau. Đó là ý tưởng của mật mã Vigenère. Suốt khoảng ba thế kỷ, nó được gọi là "mật mã không thể phá".

### Lần lượt nhiều độ dịch

Chọn một từ khóa, chẳng hạn LEMON. Mỗi chữ của nó ứng với một độ dịch: L là chữ số 11 nên dịch 11; E là 4, M là 12, O là 14, N là 13. Dịch chữ đầu tiên của thông điệp đi 11, chữ thứ hai đi 4, chữ thứ ba đi 12, cứ thế tiếp tục. Dùng hết từ khóa thì bắt đầu lại.

| Thông điệp | A | T | T | A | C | K | A | T |
|---|---|---|---|---|---|---|---|---|
| Từ khóa | L | E | M | O | N | L | E | M |
| Bản mã | L | X | F | O | P | V | E | F |

Hãy nhìn ba chữ T. Chúng thành X, F và lại F. Các chữ A thành L, O và E. Đếm từng chữ không còn để lộ E hay T nữa.

Nếu $m$ là độ dài từ khóa thì đây là công thức. Chỉ số $i\bmod m$ nghĩa là "hết từ khóa thì bắt đầu lại".

$$c_i=x_i+k_{i\bmod m}\bmod 26$$

```lab
vigenere
```

Đổi từ khóa thành A. Không có gì được mã hóa, vì A ứng với độ dịch 0. Đổi thành một chữ duy nhất như D, ta lại có mật mã Caesar. Từ khóa dài hơn cho nhiều độ dịch khác nhau hơn.

### Vết nứt: từ khóa lặp lại

Điểm yếu nằm ở mấy chữ "bắt đầu lại". Đây là một thông điệp có từ THE xuất hiện ba lần, được mã hóa bằng từ khóa KEY:

```python
def encrypt(text, key):
    return "".join(chr((ord(c) + ord(key[i % len(key)]) - 130) % 26 + 65)
                   for i, c in enumerate(text))

c = encrypt("THECATANDTHEDOGANDTHEBIRD", "KEY")
print(c)  # DLCMERKRBDLCNSEKRBDLCLMPN
print([i for i in range(len(c)) if c.startswith("DLC", i)])  # [0, 9, 18]
```

`DLC` xuất hiện ba lần, ở vị trí 0, 9 và 18. Lần nào THE cũng tình cờ gặp từ khóa ở cùng một chỗ, nên được mã hóa giống nhau. Bây giờ Eve lập luận như sau:

1. **Tìm độ dài từ khóa.** Các chỗ lặp cách nhau 9 và 18 vị trí. Từ khóa phải nằm vừa một số nguyên lần trong cả hai khoảng cách. Vậy độ dài của nó là ước của $\gcd(9,18)=9$, tức là 3 hoặc 9. Đây là lúc [thuật toán Euclid](#euclid) phát huy tác dụng.
2. **Chia các chữ thành từng chồng.** Nếu độ dài là 3 thì các chữ thứ 1, 4, 7, 10, v.v. đều dịch đi *cùng* một lượng. Các chữ thứ 2, 5, 8 cũng vậy, và các chữ thứ 3, 6, 9 cũng vậy.
3. **Phá từng chồng riêng.** Mỗi chồng chỉ là một mật mã Caesar, và [phép đếm chữ cái](#frequency) giải được nó.

Friedrich Kasiski công bố phương pháp này năm 1863, và thế là hết thời của mật mã không thể phá.

### Sửa bằng cách nào?

Rắc rối đến từ sự lặp lại. Từ khóa càng dài thì càng ít lặp. Vậy hãy đẩy đến tận cùng: một khóa dài bằng cả thông điệp, không bao giờ lặp lại. Bài cuối của chặng này đi theo ý nghĩ đó và đến được một hệ mã thực sự không thể phá.

:::check
Eve thấy cùng một nhóm chữ xuất hiện lại sau 24, 36 và 60 vị trí. Từ khóa dài nhất giải thích được cả ba khoảng cách có độ dài bao nhiêu?
Độ dài đó phải là ước của cả ba số.
$\gcd(24,36,60)=12$.
12

:::exercise
Eve lừa Alice mã hóa thông điệp AAAAAAAA bằng từ khóa bí mật LEMON. Eve thấy gì?
A là chữ số 0. Cộng 0 thì được gì?
Eve thấy LEMONLEM, tức là chính từ khóa. Khi kẻ tấn công được chọn nội dung cần mã hóa, ta gọi đó là tấn công bằng bản rõ chọn trước. Điều này có thật: trên web, kẻ tấn công thường tác động được đến một phần những gì trình duyệt gửi đi. Hệ mã hiện đại phải chịu được cách tấn công này.

## Mật mã hoán vị | transposition | Transposition | Established

Mọi hệ mã đến giờ đều *thay* chữ cái. Còn một ý tưởng thứ hai: giữ nguyên mọi chữ nhưng chuyển chúng sang chỗ khác. Tương truyền người Hy Lạp đã quấn một dải da quanh cây gậy rồi viết dọc theo gậy. Khi tháo ra, dải da hiện các chữ theo thứ tự lạ lùng. Chỉ người có cây gậy cùng độ dày mới đọc được.

### Trên giấy

Bạn không cần đến gậy. Hãy viết thông điệp thành các hàng có độ dài cố định rồi đọc theo từng cột. Lấy câu WE ARE DISCOVERED, mỗi hàng 5 chữ:

| 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| W | E | A | R | E |
| D | I | S | C | O |
| V | E | R | E | D |

Đọc từ trên xuống ta được WDV EIE ASR RCE EOD. Khóa là độ dài hàng, tức là 5. Bob biết con số đó nên viết bản mã trở lại thành các cột rồi đọc theo hàng.

```lab
columns
```

Hãy đổi số chữ mỗi vòng và xem kết quả thay đổi, trong khi bản thân các chữ vẫn giữ nguyên. Nếu cần, thí nghiệm điền thêm chữ X cho đầy hàng cuối.

Trong Python, `text[j::n]` nghĩa là "bắt đầu từ chữ thứ j rồi cứ n chữ lấy một chữ", đúng bằng một cột.

```python
def scramble(text, n):
    return "".join(text[j::n] for j in range(n))

message = "WEAREDISCOVERED"
c = scramble(message, 5)
print(c)  # WDVEIEASRRCEEOD
print(scramble(c, 3) == message)  # True
```

Dòng cuối là giải mã. Bảng có $15/5=3$ hàng, nên viết bản mã thành các hàng 3 chữ rồi đọc theo cột sẽ đưa mọi chữ về chỗ cũ.

### Eve nhận ra nó thế nào

Eve lại đếm chữ cái như mọi khi. Lần này E đúng là chữ nhiều nhất và T đứng thứ hai, y như tiếng Anh bình thường. Không chữ nào bị thay, vậy các chữ phải đã bị chuyển chỗ. Sau đó Eve thử độ dài hàng là 2, 3, 4, v.v. cho đến khi hiện ra các từ. Chỉ có vài khả năng để thử.

### Hai ý tưởng yếu tạo thành một ý tưởng mạnh

Thay chữ che giấu đó là *chữ nào*, nhưng để nguyên các quy luật tại chỗ. Chuyển chỗ phá vỡ các quy luật, nhưng để lộ các chữ. Cách này bù đúng chỗ yếu của cách kia. Nếu ta làm cả hai, rồi lại cả hai, lặp đi lặp lại thì sao?

Mã hóa hiện đại hoạt động đúng như thế. [AES](#aes), hệ mã được hầu hết các trang web sử dụng, thay các byte rồi chuyển chỗ và trộn chúng, mười lần liên tiếp. Sau mười vòng, không ai tìm được dấu vết của nội dung ban đầu. Giờ bạn đã biết hai nguyên liệu của nó.

:::check
Một thông điệp 30 chữ được viết thành các hàng 6 chữ. Có bao nhiêu hàng?
Làm phép chia.
$30/6=5$. Bob giải mã bằng cách viết bản mã thành các hàng 5 chữ rồi đọc theo cột.
5

:::exercise
Eve chặn được một văn bản tiếng Anh dài không đọc được. Eve đếm thấy 13% là E và 9% là T. Loại mật mã nào đã được dùng, và vì sao Eve biết?
So sánh các tỉ lệ này với tiếng Anh bình thường.
Các tỉ lệ đúng y như tiếng Anh bình thường, nên không chữ nào bị thay. Các chữ đã bị chuyển chỗ, nghĩa là mật mã hoán vị. Nếu là phép thay thế thì con số 13% sẽ thuộc về một chữ khác.

## Enigma và máy mã hóa | enigma | Enigma and machine ciphers | Established

Mật mã Vigenère thất bại vì từ khóa lặp lại sau vài chữ. Con người không thể dùng tay với một từ khóa dài hàng nghìn chữ. Máy móc thì được. Vào những năm 1920, các kỹ sư Đức chế tạo một chiếc máy đổi cả bảng chữ cái sau mỗi lần nhấn phím. Họ gọi nó là Enigma, và việc phá được nó đã làm thay đổi diễn biến của Chiến tranh thế giới thứ hai.

### Mỗi chữ một bảng chữ cái mới

Enigma trông như một máy đánh chữ có gắn đèn. Bạn nhấn A và một bóng đèn sáng lên, chẳng hạn B. Bạn lại nhấn A, và lần này đèn D sáng.

Bên trong, dòng điện chạy qua ba bánh xe gọi là **rotor**. Mỗi rotor có 26 điểm tiếp xúc ở hai mặt, nối với nhau bằng các dây bắt chéo, nên nó hoạt động như một bảng chữ cái đã xáo. Ở cuối có một **bộ phản xạ** đưa dòng điện quay lại qua các rotor theo đường khác để đến bóng đèn.

```mermaid
flowchart TD
  K["Bạn nhấn A"] --> R3["Rotor phải"] --> R2["Rotor giữa"] --> R1["Rotor trái"] --> U["Bộ phản xạ"]
  U --> Q["Quay lại qua ba rotor"] --> L["Đèn B sáng"]
```

Điều quan trọng là chuyển động. Trước mỗi chữ, rotor phải quay một nấc. Thỉnh thoảng nó kéo theo rotor bên cạnh, giống các bánh số của đồng hồ đo quãng đường. Vì vậy mỗi chữ đi qua một bảng chữ cái khác, và dãy này chỉ lặp lại sau $26\cdot25\cdot26=16900$ chữ. Không thông điệp nào dài như thế.

```lab
enigma
```

Dòng thứ nhất là những gì bạn gõ, dòng thứ hai là các đèn sáng lên. Bao nhiêu chữ A đều thành những chữ khác nhau. Dòng thứ ba gõ kết quả vào một máy có *cùng* vị trí ban đầu, và thông điệp hiện trở lại. Khóa là vị trí ban đầu của các rotor, cùng với vài thiết lập khác.

Máy thật còn có bảng cắm dây, dùng dây cáp để hoán đổi từng cặp chữ. Thí nghiệm bỏ qua phần này. Tính cả nó thì có khoảng $1.6\cdot10^{20}$ thiết lập, xấp xỉ $2^{67}$. Không ai thử hết được.

### Nó vẫn bị phá như thế nào

Những người giải mã làm đúng như al-Kindi đã làm. Họ tìm thứ mà chiếc máy không che giấu được.

- **Một khiếm khuyết trong thiết kế.** Vì có bộ phản xạ, một chữ không bao giờ biến thành chính nó. Hãy xem thí nghiệm: không lần nhấn A nào làm đèn A sáng. Chi tiết nhỏ này giúp loại bỏ những phỏng đoán sai.
- **Thông điệp dễ đoán.** Sáng nào cũng có bản tin thời tiết chứa từ WETTER, tiếng Đức nghĩa là thời tiết. Một đoạn bản rõ đoán trước như vậy gọi là **crib**.
- **Người vận hành lười biếng.** Có người chọn vị trí ban đầu kiểu AAA.
- **Toán học và máy móc.** Marian Rejewski và các đồng nghiệp ở Ba Lan suy ra được cách nối dây của các rotor vào năm 1932. Trong chiến tranh, Alan Turing và Gordon Welchman thiết kế một chiếc máy tên là Bombe để kiểm tra thật nhanh các thiết lập.

Đây là cách hai điểm đầu phối hợp với nhau. Eve đoán rằng từ WETTER ẩn đâu đó trong bản mã và trượt từ này dọc theo bản mã:

| Bản mã | Q | W | E | T | Z | R |
|---|---|---|---|---|---|---|
| Phỏng đoán | W | E | T | T | E | R |

Ở vị trí thứ tư, T sẽ phải thành T. Enigma không làm được điều đó, nên từ này không nằm ở đây. Eve chuyển sang vị trí tiếp theo mà không cần tính toán gì.

### Vì sao chuyện này vẫn quan trọng

Chưa ai từng thử hết $2^{67}$ thiết lập. Chiếc máy bị đánh bại bởi một khiếm khuyết nhỏ trong thiết kế, những thông điệp dễ đoán và thói quen của con người. Các hệ thống hiện đại cũng hỏng theo cách đó. Phần toán thường đứng vững, còn kẻ tấn công lọt vào nhờ một lỗi phần mềm, số ngẫu nhiên kém, hoặc một con người.

:::check
Ba rotor có bao nhiêu vị trí ban đầu, nếu mỗi rotor đứng được ở bất kỳ chữ nào trong 26 chữ?
Mỗi rotor được chọn độc lập.
$26\cdot26\cdot26=17576$.
17576

:::exercise
Eve đặt crib REGEN, tiếng Đức nghĩa là mưa, bên dưới đoạn bản mã RTAKO. Vị trí này có thể đúng không?
So sánh các chữ trên và dưới. Enigma không bao giờ làm được điều gì?
Không. Chữ đầu tiên sẽ phải biến R thành R, mà một chữ không bao giờ thành chính nó. Eve loại được vị trí này ngay lập tức.

## Bit, byte, hệ 16 và Base64 | bits | Bits, bytes, hex and Base64 | Established

Các hệ mã đến giờ làm việc với 26 chữ cái. Nhưng đơn hàng của Alice có chữ số, dấu cách, có thể có cả một địa chỉ tiếng Việt, còn một bức ảnh thì chẳng có chữ cái nào. Máy tính giải quyết bằng cách biến *mọi thứ* thành số trước đã. Từ đây trở đi, các hệ mã của ta làm việc với những con số đó. Bài này cho bạn thấy chúng trông ra sao, để sau này đọc một khóa hay một chứng chỉ mà không thấy ngợp.

### Bit và byte

Máy tính được làm từ các công tắc tắt hoặc bật. Ta viết là 0 và 1, và mỗi cái là một **bit**. Tám bit đi cùng nhau là một **byte**.

Để đọc một byte, hãy dùng cùng ý tưởng như với số thập phân. Trong 253, các vị trí ứng với hàng trăm, hàng chục và hàng đơn vị. Trong một byte, các vị trí ứng với 128, 64, 32, 16, 8, 4, 2 và 1. Hãy cộng những vị trí có số 1:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

Đây là $64+1=65$. Byte lớn nhất gồm tám số 1, cộng lại được 255. Vậy một byte đơn giản là một số từ 0 đến 255.

### Từ chữ cái đến số

Mọi người đã thống nhất một bảng gán cho mỗi ký tự một con số. Bảng dùng ngày nay gọi là **UTF-8**. Trong đó A là 65, B là 66, dấu chấm than là 33. Các ký tự ngoài tiếng Anh cần nhiều hơn một byte: é dùng hai byte, chữ ế trong tiếng Việt dùng ba, và nhiều emoji dùng bốn.

```lab
bits
```

Hãy gõ tên bạn, rồi một chữ có dấu, rồi một emoji. Để ý cột các byte. Hệ mã chỉ bao giờ nhìn thấy cột đó.

### Viết byte cho gọn

Những hàng dài toàn 0 và 1 rất khó đọc, nên người ta dùng hai cách viết ngắn hơn.

**Hệ 16**, hay hex, lấy mỗi lần bốn bit. Bốn bit tạo được 16 kiểu, nên ta cần 16 chữ số: từ 0 đến 9, rồi a, b, c, d, e, f cho các giá trị từ 10 đến 15. Hai chữ số hex tạo thành một byte. Ví dụ, `41` nghĩa là $4\cdot16+1=65$, tức chữ A. Còn `ff` nghĩa là $15\cdot16+15=255$.

**Base64** lấy mỗi lần sáu bit, tạo được 64 kiểu, viết bằng các ký tự A–Z, a–z, 0–9, + và /. Ba byte là 24 bit và thành bốn ký tự. Nếu dữ liệu không lấp đầy nhóm cuối thì thêm một hoặc hai dấu `=`. Base64 ra đời vì một số hệ thống, chẳng hạn thư điện tử, vốn chỉ được làm ra để chuyển văn bản.

Cùng bốn byte của "Hé!", viết theo hai cách:

| Cách viết | Kết quả | Bạn sẽ gặp ở đâu |
|---|---|---|
| Hex | `48 c3 a9 21` | Dấu vân tay và số sê-ri |
| Base64 | `SMOpIQ==` | Tệp chứng chỉ và tệp khóa |

```python
import base64
data = "Hé!".encode("utf-8")
print(data.hex())  # 48c3a921
print(base64.b64encode(data).decode())  # SMOpIQ==
print(int("41", 16), int("ff", 16))  # 65 255
```

:::warning Base64 không bảo vệ gì cả
Nó trông như mật mã, nhưng không có khóa nào. Ai cũng đổi ngược lại được. Hex và Base64 chỉ là các cách *viết* dữ liệu.

### Trộn hai byte: XOR

Ta cần một phép toán sẽ xuất hiện trong gần như mọi hệ mã hiện đại. Với chữ cái, ta mã hóa bằng cách cộng độ dịch và quay vòng ở 26. Với bit, ta làm y như vậy trên chiếc đồng hồ nhỏ nhất có thể, chỉ có hai vị trí 0 và 1. Ở đó, $1+1=2$ quay vòng về 0.

Phép cộng này gọi là **XOR**, viết là $\oplus$. Kết quả là 1 khi hai bit khác nhau và là 0 khi chúng giống nhau.

| Bit thứ nhất | Bit thứ hai | XOR |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Với dãy dài hơn, làm từng bit một: $1010\oplus0110=1100$. Bây giờ làm lại lần nữa với cùng số thứ hai: $1100\oplus0110=1010$. Ta trở về chỗ ban đầu. **XOR hai lần với cùng một giá trị thì không thay đổi gì.** Vậy nếu 0110 là khóa, lần XOR thứ nhất mã hóa và lần thứ hai giải mã. Bài tiếp theo biến điều này thành một hệ mã.

:::check
Byte 2f viết theo hex là số thập phân nào? Nhớ rằng f là 15.
Chữ số đầu đếm số lần 16.
$2\cdot16+15=47$.
47

:::exercise
Một khóa dài 32 byte. Viết theo hex thì có bao nhiêu ký tự, và theo Base64 thì bao nhiêu?
Hex cần 2 ký tự cho mỗi byte. Base64 cần 4 ký tự cho mỗi nhóm 3 byte, và nhóm chưa đầy vẫn chiếm 4 ký tự.
Hex cần $2\cdot32=64$ ký tự. Với Base64, 32 byte tạo thành 10 nhóm đầy và một nhóm 2 byte, tức 11 nhóm và $4\cdot11=44$ ký tự. Ký tự cuối là một dấu `=`.

## Sổ khóa dùng một lần | onetimepad | The one-time pad | Proved here

Mật mã Vigenère bị phá vì khóa lặp lại. Ta đã hỏi chuyện gì xảy ra nếu khóa dài bằng thông điệp, hoàn toàn ngẫu nhiên và không bao giờ dùng lại. Câu trả lời thật đáng kinh ngạc. Hệ mã này không thể phá được, kể cả bởi người có thời gian vô hạn và máy tính vô hạn. Trong bài này bạn sẽ thấy vì sao, và cũng thấy vì sao gần như không ai dùng nó.

### Cách hoạt động

Alice và Bob gặp nhau một lần, mỗi người giữ một bản của cùng một danh sách dài các bit ngẫu nhiên. Danh sách này gọi là **sổ khóa**. Sau này, Alice mã hóa bằng cách XOR với đoạn tiếp theo chưa dùng của sổ, còn Bob làm y như vậy để giải mã:

| Bước | Các bit |
|---|---|
| Thông điệp | 1101 |
| Sổ khóa | 0110 |
| Bản mã, thông điệp ⊕ sổ khóa | 1011 |
| Giải mã, bản mã ⊕ sổ khóa | 1101 |

Sau đó cả hai hủy đoạn vừa dùng. Viết bằng ký hiệu, $c=m\oplus k$ và $m=c\oplus k$.

### Vì sao thử mọi khóa cũng vô ích

Giả sử Eve thấy bản mã của một câu trả lời dài ba chữ cái. Eve có máy tính thử được mọi sổ khóa có thể có. Eve nhận được gì?

Với một sổ khóa, kết quả là YES. Với sổ khác, nó thành NOT. Với những sổ khác nữa, nó là WHY, CAT, hay XQZ. *Mọi* văn bản ba chữ cái đều xuất hiện đúng một lần, vì ứng với mỗi văn bản có đúng một sổ khóa tạo ra nó. Mọi sổ khóa đều có khả năng như nhau. Vậy không có gì cho Eve biết kết quả nào là thật. Với mật mã Caesar, chỉ một lần thử cho kết quả có nghĩa. Ở đây, mọi câu trả lời có nghĩa đều hiện ra, và Eve không biết thêm gì so với trước.

:::definition Bí mật tuyệt đối
Một hệ mã có tính **bí mật tuyệt đối** nếu việc nhìn thấy bản mã không làm cho thông điệp nào trở nên dễ xảy ra hơn hay khó xảy ra hơn so với trước đó.

:::theorem Shannon, 1949
Sổ khóa dùng một lần có tính bí mật tuyệt đối.

:::proof
Lấy bất kỳ thông điệp $m$ và bản mã $c$ nào dài $n$ bit. Có đúng một sổ khóa biến $m$ thành $c$, đó là $k=m\oplus c$. Một sổ khóa ngẫu nhiên có giá trị đó với xác suất $2^{-n}$, nghĩa là một phần $2^n$. Con số này như nhau với mọi thông điệp $m$. Vậy bản mã mà Eve thấy sẽ xuất hiện với tần suất như nhau dù Alice viết gì, và nó không gợi ý gì về việc đó là thông điệp nào.

### Cái giá

Shannon cũng chứng minh rằng không có cách nào rẻ hơn: bí mật tuyệt đối luôn cần khóa dài ít nhất bằng thông điệp. Để gửi một gigabyte, Alice phải trao trước cho Bob một gigabyte bit ngẫu nhiên một cách bí mật. Nhưng nếu trao được một gigabyte bí mật thì Alice đã có thể trao luôn thông điệp.

Alice còn chưa từng gặp Bob, người mà cửa hàng Alice vừa tìm thấy năm phút trước. Vậy trong quán cà phê, sổ khóa dùng một lần chẳng giúp được gì. Phần lớn mật mã hiện đại là cuộc tìm kiếm một thứ tốt gần bằng thế, với khóa chỉ 16 hoặc 32 byte.

### Chuyện gì xảy ra nếu dùng hai lần

"Dùng một lần" không phải là lời khuyên cho có. Giả sử Alice lười và mã hóa hai thông điệp bằng cùng một sổ khóa. Eve tính XOR của hai bản mã. Sổ khóa xuất hiện hai lần trong phép tính đó, và cùng một thứ xuất hiện hai lần thì triệt tiêu:

$$c_1\oplus c_2=(m_1\oplus k)\oplus(m_2\oplus k)=m_1\oplus m_2$$

Khóa đã biến mất. Eve giờ có hai thông điệp trộn vào nhau, và có thể gỡ rối bằng cách đoán những từ hay gặp.

```lab
otp
```

Hãy so sánh hai hàng cuối của thí nghiệm. Với cùng sổ khóa, chúng bằng nhau, nên Eve tính được hỗn hợp của hai thông điệp mà không cần biết sổ khóa. Bây giờ chọn "sổ khóa mới": hai hàng không còn liên quan gì.

Vào những năm 1940, các cơ quan Liên Xô đã dùng lại một phần sổ khóa của mình. Những người giải mã ở Mỹ nhận ra điều đó và đọc được từng phần của hàng nghìn thông điệp. Các chương trình ngày nay vẫn mắc cùng lỗi này, dưới cái tên "dùng lại nonce", mà bạn sẽ gặp trong bài [Mã dòng](#streams).

### Bí mật tuyệt đối mà vẫn chưa an toàn

Còn một bất ngờ nữa. Eve không đọc được thông điệp, nhưng giả sử Eve *biết* cách trình bày của nó: lệnh chuyển tiền của ngân hàng luôn ghi `PAY`, một dấu cách rồi số tiền. Eve muốn đổi 100 thành 900. Chữ số 1 là ký tự thứ năm. Eve đảo đúng những bit làm nên sự khác nhau giữa `1` và `9`, còn lại giữ nguyên.

```python
key = bytes.fromhex("8f1d3a77c2e94b06d15e")
c = bytes(m ^ k for m, k in zip(b"PAY 100 US", key))
forged = bytearray(c)
forged[4] ^= ord("1") ^ ord("9")  # counting starts at 0, so 4 is the fifth byte
print(bytes(x ^ k for x, k in zip(forged, key)))  # b'PAY 900 US'
```

Ngân hàng giải mã và đọc được 900. Eve chưa hề biết khóa và chưa hề đọc thông điệp. Hệ mã đã làm trọn việc của nó, là giữ bí mật. Nhận ra thay đổi là một việc khác, gọi là tính toàn vẹn trong [bài đầu của chặng này](#start), và nó cần một công cụ khác, [mã xác thực thông điệp](#macs).

### Điều cần nhớ

- Khóa ngẫu nhiên, dài bằng thông điệp và chỉ dùng một lần, cho bí mật tuyệt đối.
- Vấn đề là trao khóa đó cho nhau. Dùng lại nó thì mất hết.
- Bí mật không bảo vệ khỏi bị sửa đổi.

:::check
Bản mã là 1011 và sổ khóa là 0110. Thông điệp là gì?
XOR hai dãy, từng bit một.
$1011\oplus0110=1101$.
1101

:::exercise
Một chương trình tạo sổ khóa bằng một công thức bắt đầu từ một số bí mật dài 32 bit. Sổ khóa trông ngẫu nhiên và dài bằng thông điệp. Đây có còn là sổ khóa dùng một lần không?
Chương trình có thể tạo ra bao nhiêu sổ khóa khác nhau?
Không. Chỉ có $2^{32}$ số khởi đầu, khoảng bốn tỉ, nên chỉ có chừng ấy sổ khóa. Eve thử hết được, và đa số cho kết quả vô nghĩa nên cái đúng sẽ nổi bật lên. Thứ ta đang có là một [mã dòng](#streams) với khóa quá ngắn. Sổ khóa thật cần sự ngẫu nhiên thật cho từng bit.
