# 5. Xác suất và an toàn | Cách tính với sự may rủi, bao nhiêu công sức là quá nhiều, và "an toàn" thật ra nghĩa là gì

## Xác suất trước khi dùng công thức | probability | Probability before formulas | Established

Mật mã học đầy những câu như "Eve thành công với khả năng một phần tỉ". Để đánh giá chúng, bạn cần một chút xác suất. Bốn ý là đủ, và một ví dụ dạy được cả bốn.

Cửa hàng của Bob đã đông khách. Giờ có bốn máy tính giống nhau trả lời khách hàng, và một bộ phân phối gửi ngẫu nhiên mỗi yêu cầu đến một máy. Tối qua, Bob thay một chứng chỉ hết hạn trên ba máy. Bob quên mất máy thứ tư. Bob mở trang web của mình và nó chạy. Mọi thứ đã ổn chưa?

### Ý 1: đếm các trường hợp như nhau

Gọi các máy là A, B, C và D. D là máy bị quên. Cả bốn đều có khả năng như nhau. Ba trong bốn trường hợp chạy tốt, nên Bob thấy trang chạy tốt với xác suất $\frac34$. Bob thấy lỗi với xác suất $\frac14$.

**Xác suất** chỉ là tỉ lệ đó: số trường hợp ta quan tâm chia cho số tất cả các trường hợp có khả năng như nhau. Nó nằm giữa 0 (không bao giờ) và 1 (luôn luôn), và $\frac34$ chính là 75%.

### Ý 2: trường hợp ngược lại

Hoặc Bob gặp máy D, hoặc không. Hai khả năng cộng lại bằng 1. Vậy biết một cái thì lấy 1 trừ đi là ra cái kia: $1-\frac34=\frac14$. Nghe có vẻ hiển nhiên, nhưng nhiều khi trường hợp ngược lại dễ đếm hơn hẳn.

### Ý 3: nhiều lần thử thì nhân

Bob tải lại trang thêm một lần. Khả năng để lỗi vẫn ẩn *cả hai* lần là bao nhiêu? Hãy viết ra mọi cặp:

| Yêu cầu đầu | Các cặp chạy tốt cả hai lần |
|---|---|
| A | AA, AB, AC |
| B | BA, BB, BC |
| C | CA, CB, CC |
| D | không có |

Có $4\cdot4=16$ cặp có thể, và 9 cặp trong đó che giấu lỗi. Tức là $\frac9{16}=\frac34\cdot\frac34$. Khi lần thử này không ảnh hưởng đến lần thử kia, các xác suất nhân với nhau. Khi đó ta gọi các lần thử là **độc lập**.

Bây giờ kết hợp với ý 2. Khả năng thấy lỗi *ít nhất một lần* trong $n$ yêu cầu bằng 1 trừ đi khả năng lần nào cũng bỏ lỡ:

$$1-\left(\frac34\right)^n$$

Sau 4 yêu cầu, con số này khoảng 68%. Sau 10 yêu cầu, khoảng 94%.

```lab
sampling
```

Hãy kéo thanh trượt và xem khả năng bỏ sót lỗi giảm dần. Sau đó chuyển mục "Phân phối" sang "Cố định theo phiên". Nhiều bộ phân phối luôn gửi cùng một khách đến cùng một máy. Lúc này các yêu cầu của Bob *không* độc lập: Bob luôn rơi vào một máy, và tải lại một trăm lần cũng không biết thêm gì. Công thức đúng, nhưng giả định của nó thì không. Trong mật mã học cũng vậy, đa số các phép tính sai đều sai theo kiểu này.

### Ý 4: khi kết quả đầu có ảnh hưởng

Bây giờ Bob làm cho đúng cách và kiểm tra hai máy *khác nhau*. Máy thứ nhất chạy tốt. Khả năng máy thứ hai cũng chạy tốt là bao nhiêu? Còn lại ba máy, trong đó hai máy tốt, nên là $\frac23$ chứ không còn là $\frac34$. Khả năng cả hai đều tốt là $\frac34\cdot\frac23=\frac12$. Một xác suất phụ thuộc vào điều đã xảy ra như vậy gọi là **xác suất có điều kiện**. Ta sẽ cần đến nó trong [bài toán ngày sinh](#birthday).

:::check
Bob gửi hai yêu cầu độc lập. Trong bao nhiêu cặp trên tổng số 16 cặp, Bob gặp máy lỗi D ít nhất một lần?
Dùng trường hợp ngược lại. Bao nhiêu cặp tránh được D?
9 cặp tránh được D, nên $16-9=7$ cặp có D.
7

:::exercise
Eve đoán một mã PIN 4 chữ số. Eve được thử ba lần, mỗi lần một số khác nhau. Khả năng thành công là bao nhiêu?
Có bao nhiêu mã PIN, và Eve thử được bao nhiêu trong số đó?
Có 10.000 mã PIN, tất cả có khả năng như nhau nếu mã được chọn ngẫu nhiên, và Eve thử được 3 mã. Khả năng là $\frac3{10000}$, tức 0,03%. Nếu người ta tự chọn mã PIN thì giả định "khả năng như nhau" là sai, và 1234 là một phỏng đoán rất tốt.

## Bao nhiêu phép tính là quá nhiều | complexity | How much work is too much? | Established

Ta đã nói rằng không hệ mã nào ngăn được Eve thử mọi khóa. Ta chỉ có thể khiến việc đó mất quá nhiều thời gian. Nhưng bao lâu là quá lâu? Máy tính nhanh hơn mỗi năm. Bài này cho thấy vì sao ta vẫn có thể yên tâm.

### Thêm một bit là gấp đôi tất cả

Khóa 1 bit có 2 giá trị. Khóa 2 bit có 4, khóa 3 bit có 8. Mỗi bit thêm vào làm con số tăng gấp đôi, nên khóa $n$ bit có $2^n$ giá trị.

Việc gấp đôi rất dễ đánh lừa ta. Dò khóa 128 bit không lâu *gấp đôi* khóa 64 bit. Nó lâu gấp $2^{64}$ lần, tức là 18 tỉ tỉ lần.

```lab
keyspace
```

Hãy bắt đầu với 56 bit và $10^{12}$ lần đoán mỗi giây, tức là một nghìn tỉ. Khóa bị tìm ra trong vài giờ. Bây giờ chuyển sang 128 bit. Sau đó cho Eve nhanh hơn một triệu lần, $10^{18}$. Hầu như chẳng ăn thua. Số năm vẫn vượt quá sức tưởng tượng.

Để có cảm giác về độ lớn:

| Công việc | Ai làm được |
|---|---|
| $2^{40}$ | Máy tính xách tay của bạn, trong vài phút |
| $2^{56}$ | Một chiếc máy chuyên dụng năm 1998, trong 56 giờ. Đây là độ dài khóa của DES, hệ mã tiêu chuẩn thời đó |
| $2^{80}$ | Những tổ chức lớn nhất, với nỗ lực rất lớn |
| $2^{112}$ | Hiện nay không ai. Đây là mức thấp nhất mà quy định chính thức còn chấp nhận, và chỉ thêm vài năm nữa |
| $2^{128}$ | Không ai trong tương lai có thể thấy trước. Mục tiêu thông thường |
| $2^{256}$ | Không bao giờ có ai làm được bằng cách thử. Được chọn để phòng những bất ngờ |

:::definition Số bit an toàn
Một hệ thống có **$n$ bit an toàn** nếu cách tấn công tốt nhất đã biết cần khoảng $2^n$ bước.

### Khóa có thể dài hơn độ an toàn

Hãy để ý mấy chữ "cách tấn công tốt nhất đã biết". Thử mọi khóa chỉ là một cách tấn công. Nếu có cách khôn hơn thì độ an toàn thấp hơn so với những gì độ dài khóa gợi ra.

- Một khóa RSA dài 2048 bit. Nhưng Eve không thử khóa. Eve tìm cách [tách số](#factoring), và việc đó tốn khoảng $2^{110}$ bước. Vậy nó có khoảng 110 bit an toàn chứ không phải 2048.
- Bảng chữ cái xáo trộn có $2^{88}$ khóa. Nhưng [đếm chữ cái](#frequency) phá được nó bằng một cây bút.

Vì vậy đừng bao giờ so trực tiếp độ dài khóa của các loại hệ thống khác nhau. Hãy so số bit an toàn của chúng.

### Có chắc chắn không?

Các nhà khoa học máy tính phân biệt những bài toán có chi phí tăng nhẹ nhàng theo kích thước đầu vào với những bài toán có chi phí bùng nổ. Nếu độ dài hai số tăng gấp đôi, phép nhân chúng lâu hơn khoảng bốn lần. Thế là nhẹ nhàng. Nếu độ dài khóa tăng gấp đôi, số bước thử mọi khóa trở thành *bình phương* của số bước trước đó. Thế là bùng nổ.

Một ổ khóa tốt thì nhẹ nhàng với Alice và Bob, còn bùng nổ với Eve. Những ổ khóa như vậy có thật sự tồn tại không? Có thể bạn sẽ ngạc nhiên khi biết rằng chưa ai chứng minh được. Ta chỉ biết những ổ khóa mà mọi chuyên gia đều chưa tìm ra cách tấn công nhẹ nhàng, có ổ đã năm mươi năm. Trừ [sổ khóa dùng một lần](#onetimepad), toàn bộ mật mã trong thực tế dựa trên loại kinh nghiệm này.

```python
import math
print(round(math.log2(26 ** 8), 1))  # 37.6
print(round(math.log2(94 ** 12), 1))  # 78.7
```

Phép tính nhỏ này đổi mật khẩu ra bit. Tám chữ cái thường ngẫu nhiên đáng giá 37,6 bit, máy tính xách tay dò hết được. Mười hai ký tự ngẫu nhiên lấy từ cả bàn phím đáng giá 78,7 bit.

:::check
Một chiếc máy dò hết mọi khóa 40 bit trong một giờ. Nó cần bao nhiêu giờ để dò hết mọi khóa 50 bit?
Đó là thêm mười bit, tức mười lần gấp đôi.
$2^{10}=1024$ giờ, khoảng 43 ngày.
1024

:::exercise
Hãy tưởng tượng một máy tính to bằng Trái Đất, kiểm tra được $10^{30}$ khóa mỗi giây. Nó cần khoảng bao nhiêu năm để dò một nửa số khóa 256 bit? Dùng $2^{255}\approx5.8\cdot10^{76}$ và coi một năm khoảng $3\cdot10^7$ giây.
Chia số khóa cho tốc độ, rồi chia cho số giây trong một năm.
$5.8\cdot10^{76}/10^{30}=5.8\cdot10^{46}$ giây, tức là khoảng $2\cdot10^{39}$ năm. Vũ trụ khoảng $1.4\cdot10^{10}$ năm tuổi. Kẻ tấn công muốn có khóa 256 bit sẽ không ngồi thử khóa. Họ sẽ tìm một sai sót, hoặc lấy trộm khóa.

## Tính ngẫu nhiên | randomness | Randomness | Established

Bob cần một khóa bí mật. Bob có thể tự nghĩ ra một con số. Đó sẽ là một sai lầm: con người chọn ngày sinh, các dãy quen tay và số may mắn, và Eve thử những thứ đó trước tiên. Khóa phải *ngẫu nhiên*, nghĩa là không ai dự đoán được tốt hơn đoán mò. Máy tính lại được chế tạo để hoạt động đúng như dự đoán, vậy sự ngẫu nhiên lấy từ đâu?

### Đo độ bất ngờ

Một đồng xu cân đối cho mặt sấp hoặc ngửa với khả năng như nhau. Một lần tung cho ta 1 bit mà Eve không đoán trước được. Bây giờ lấy một đồng xu bị cong, 90% số lần ra mặt ngửa. Một lần tung vẫn cho một ký hiệu, nhưng Eve chỉ cần nói "ngửa" là đúng chín lần trong mười lần. Lần tung như vậy có giá trị thấp hơn nhiều.

:::definition Entropy
**Entropy** đo xem một thứ khó dự đoán đến mức nào, tính bằng bit. Với việc đoán của Eve, điều quan trọng là giá trị dễ xảy ra nhất: nếu nó có xác suất $p$ thì **entropy tối thiểu** là $-\log_2p$ bit. ($\log_2$ hỏi "2 lũy thừa bao nhiêu thì ra số này?")

Với đồng xu cân đối, $p=\frac12$ và entropy tối thiểu là 1 bit. Với đồng xu cong, $p=0.9$ chỉ cho 0,15 bit. Với một khóa 128 bit mà mọi giá trị có khả năng như nhau, nó là 128 bit.

Vậy *độ dài* của khóa không nói lên điều gì nếu cách tạo ra nó dễ đoán. Một khóa 256 bit tính từ ngày hôm nay gần như không có giá trị gì.

### Máy tính tìm sự ngẫu nhiên ở đâu

Nó thu nhặt những ngẫu nhiên vật lý nhỏ bé: thời điểm chính xác, đo đến phần tỉ giây, khi một phím được nhấn hoặc một gói tin đến nơi, hay nhiễu điện bên trong bộ xử lý. Hệ điều hành trộn tất cả vào một bể chứa.

```mermaid
flowchart TD
  A["Nhiễu vật lý: thời gian, nhiệt, nhiễu điện"] --> B["Hệ điều hành thu thập và trộn lại"]
  B --> C["Bộ sinh số mật mã kéo dài nó ra"]
  C --> D["Khóa và các giá trị ngẫu nhiên khác"]
```

Nhiễu cho vài trăm bit. Một **bộ sinh số mật mã** kéo dài chúng ra thành bao nhiêu dữ liệu cũng được. Lời hứa của nó: ngay cả người đã thấy một triệu kết quả cũng không đoán được kết quả tiếp theo.

### Hai loại bộ sinh số

Đa số ngôn ngữ lập trình có hai loại số ngẫu nhiên, và nhầm lẫn chúng là lỗi kinh điển. Một loại dành cho trò chơi và mô phỏng. Các số của nó trông ngẫu nhiên nhưng tuân theo một công thức đơn giản. Loại kia dành cho bí mật.

| Ngôn ngữ | Dùng cho bí mật | Không bao giờ dùng cho bí mật |
|---|---|---|
| Python | `secrets.token_bytes(32)` | `random.random()` |
| JavaScript | `crypto.getRandomValues(…)` | `Math.random()` |
| Java | `SecureRandom` | `java.util.Random` |
| Linux shell | `openssl rand -hex 32` | `echo $RANDOM` |

Chương trình dưới đây cho thấy sự khác nhau. Bộ sinh số cho trò chơi bắt đầu từ một con số gọi là **hạt giống**. Cùng hạt giống thì lần nào cũng cho ra cùng các số "ngẫu nhiên".

```python
import random, secrets
random.seed(2026)
first = random.randrange(10 ** 6)
random.seed(2026)
print(first == random.randrange(10 ** 6))  # True
print(len(secrets.token_bytes(32)))  # 32
```

### Những lần hỏng chuyện

- **Debian Linux, 2006 đến 2008.** Có người xóa hai dòng mã trông vô dụng. Đó lại chính là hai dòng thu thập nhiễu. Trong gần hai năm, mọi khóa tạo trên các hệ thống này đều nằm trong một danh sách khoảng 32.768 khóa. Kẻ tấn công chỉ việc thử hết danh sách.
- **PlayStation 3, 2010.** Mỗi chữ ký cần một số ngẫu nhiên mới. Sony lần nào cũng dùng đúng một số. Từ hai chữ ký, những người nghiệp dư tính ra được khóa ký bí mật của công ty. Bài về [chữ ký](#signatures) trình bày phép tính này.
- **Các thiết bị nhỏ, 2012.** Các bộ định tuyến tạo khóa chỉ vài giây sau lần bật máy đầu tiên, khi chưa thu thập được chút nhiễu nào. Vài thiết bị có chung số nguyên tố, và [một phép tính ước chung lớn nhất](#euclid) đã mở được chúng.

Trong các trường hợp này, bản thân hệ mã không hề bị phá.

:::check
Một mã PIN gồm 4 chữ số ngẫu nhiên. Nó đáng giá bao nhiêu bit, lấy một chữ số thập phân? Trên máy tính, bạn cần $\log_2 10000$, tức là $\log 10000/\log2$.
Có 10.000 giá trị với khả năng như nhau.
$4/0.30103\approx13.3$ bit.
13.3|13,3|13.29|13,29|13.288

:::exercise
Một chương trình dùng thời gian hiện tại tính bằng mili giây làm hạt giống rồi tạo ra một khóa 256 bit. Eve biết khóa được tạo vào ngày nào. Eve phải thử bao nhiêu khóa?
Một ngày có bao nhiêu mili giây?
$24\cdot60\cdot60\cdot1000=86400000$, khoảng $2^{26}$. Vậy khóa này đáng giá khoảng 26 bit, và máy tính xách tay tìm ra nó trong vài giây hoặc vài phút. 256 bit kia chỉ để trang trí.

## "An toàn" nghĩa là gì | models | What does "secure" mean? | Established

"Hệ thống của chúng tôi an toàn" là một câu rỗng khi chưa ai nói an toàn *trước ai*. Eve chỉ nghe lén thôi sao? Eve có tự gửi được thông điệp không? Eve có quan sát được máy của Bob phản ứng thế nào không? Bài này cho thấy các nhà mật mã học biến chữ "an toàn" thành một thứ kiểm tra được. Bạn sẽ đọc hiểu được các tuyên bố của họ, và sẽ khám phá vì sao mã hóa cùng một thông điệp hai lần không bao giờ được cho cùng kết quả.

### Eve làm được đến đâu?

Ta đã gặp những kẻ tấn công với sức mạnh khác nhau.

| Eve làm được gì | Tên thường gọi | Ví dụ trong khóa học |
|---|---|---|
| Chỉ thấy bản mã | Chỉ có bản mã | Đếm chữ cái trong [bảng chữ cái xáo trộn](#frequency) |
| Biết thêm nội dung của một số thông điệp | Biết trước bản rõ | Từ WETTER trong các thông điệp [Enigma](#enigma) |
| Khiến người khác mã hóa thông điệp do Eve chọn | Chọn trước bản rõ, **CPA** | Đưa AAAA vào [Vigenère](#vigenere) làm lộ từ khóa |
| Còn gửi được bản mã do mình chọn và quan sát phản ứng | Chọn trước bản mã, **CCA** | Máy chủ trả lời "sai định dạng" |

Các hàng dưới không phải chuyện viển vông. Một trang web có thể khiến trình duyệt của bạn gửi những yêu cầu do nó chọn, và máy chủ nào cũng phản ứng theo cách nào đó khi nhận dữ liệu vô nghĩa. Hệ mã hiện đại phải chịu được cả hàng cuối.

### An toàn như một trò chơi

"Eve không biết thêm gì" là điều khó kiểm tra. Vì vậy các nhà mật mã học thay nó bằng một trò chơi.

1. Eve viết ra hai thông điệp dài bằng nhau, chẳng hạn YES và NOT.
2. Trọng tài tung đồng xu, mã hóa một trong hai bằng một khóa bí mật, và đưa kết quả cho Eve.
3. Eve phải nói đó là thông điệp nào. Trước khi trả lời, Eve được nhờ trọng tài mã hóa bất kỳ thông điệp nào khác tùy thích.

Nếu chỉ đoán mò được, Eve thắng một nửa số lần. Nếu Eve thắng nhiều hơn rõ rệt thì bản mã đã nói cho Eve điều gì đó, và hệ mã đã thất bại.

:::definition Mã hóa không phân biệt được
Một hệ mã là **an toàn IND-CPA** nếu không kẻ tấn công thực tế nào thắng trò chơi này với xác suất cao hơn $\frac12$ một cách đáng kể. Tên này viết tắt cho cụm tiếng Anh nghĩa là "không phân biệt được khi bị tấn công bằng bản rõ chọn trước".

Cái hay của trò chơi này là nó bao trùm mọi thứ. Nếu Eve tìm lại được khóa, hay một chữ cái, hay chỉ bit đầu tiên, Eve có thể dùng điều đó để thắng.

### Cùng thông điệp, cùng bản mã: luôn luôn thất bại

Giả sử một hệ mã luôn biến YES thành cùng một bản mã. Khi đó lần nào Eve cũng thắng:

:::proof
Ở bước 3, Eve nhờ trọng tài mã hóa YES. Eve so câu trả lời với bản mã nhận được ở bước 2. Nếu hai bản giống nhau thì trọng tài đã mã hóa YES. Nếu không thì đó là thông điệp kia.

Đây không phải mẹo chỉ có tác dụng trong trò chơi. Giả sử một bệnh viện mã hóa chẩn đoán của từng bệnh nhân, và chẩn đoán giống nhau cho bản mã giống nhau. Khi đó người quan sát thấy được những bệnh nhân nào mắc cùng một bệnh mà không cần khóa nào.

Cách chữa: trộn một thứ mới vào mỗi lần mã hóa, để YES lần nào trông cũng khác. Giá trị thêm vào này gọi là **nonce**, viết tắt của "số dùng một lần" trong tiếng Anh, hoặc **vectơ khởi tạo**. Từ đây trở đi, bạn sẽ thấy nó trong mọi hệ mã hiện đại, và đây là lý do.

### Một chứng minh an toàn nói lên điều gì

Các chuyên gia hay viết "hệ này được chứng minh là an toàn". Câu đó thường có nghĩa: *nếu* ai đó thắng được trò chơi với hệ này *thì* họ cũng giải được một bài toán khó nổi tiếng, chẳng hạn tách số lớn. Vì không ai giải được bài toán khó nên không ai thắng được trò chơi.

```mermaid
flowchart TD
  A["Giả sử Eve phá được hệ này"] --> R["Khi đó dùng cách của Eve làm công cụ"] --> B["Nó sẽ giải được một bài toán khó nổi tiếng"] --> C["Không ai làm được việc đó, nên không có Eve như vậy"]
```

Điều đó rất có giá trị. Nhưng chứng minh chỉ nói về trò chơi. Nó không nói gì về một chiếc máy tính bị mất cắp, một lỗi lập trình, hay [một máy tính chạy lâu hơn với khóa này so với khóa kia](#sidechannels). Hầu hết các vụ đột nhập thật xảy ra bên ngoài trò chơi.

:::check
Eve chơi trò này 1.000 lần với một hệ mã tốt. Bạn dự đoán Eve thắng khoảng bao nhiêu lần?
Với hệ mã tốt, Eve không còn cách nào hơn là đoán mò.
Khoảng một nửa, tức khoảng 500.
500

:::exercise
Trong một cuộc bỏ phiếu trực tuyến, mỗi lá phiếu YES hoặc NO được mã hóa bằng cùng một khóa công khai, và phép mã hóa không thêm gì ngẫu nhiên. Một người quan sát ghi lại mọi lá phiếu đã mã hóa. Người đó đọc chúng bằng cách nào?
Khóa công khai thì ai cũng có. Người quan sát tính được gì?
Người đó mã hóa YES và NO bằng khóa công khai rồi so hai kết quả với các lá phiếu đã ghi. Mọi lá phiếu đều bị lộ mà không cần khóa riêng. Đây chính là cách tấn công trong chứng minh. Thêm dữ liệu ngẫu nhiên mới vào mỗi lá phiếu sẽ ngăn được nó.
