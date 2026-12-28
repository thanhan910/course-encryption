# 5. Xác suất và an toàn | Đếm kết quả, tính xác suất và xác định điều hệ thống bảo vệ

## Xác suất trước khi dùng công thức | probability | Probability before formulas | Established

Sau bộ cân bằng tải có bốn máy chủ. Một máy vẫn dùng chứng chỉ đã hết hạn hôm qua. Yêu cầu đầu tiên thành công. Từ đó ta biết được bao nhiêu?

### Bắt đầu với các kết quả đồng khả năng

Đặt tên bốn máy là A, B, C và D. Chỉ D dùng chứng chỉ cũ. Nếu mọi máy có cùng xác suất được chọn thì ba trong bốn lựa chọn thành công. Ta viết $P(\text{thành công})=3/4$. Xác suất của biến cố đối là $1-3/4=1/4$.

### Chọn hai lần

Liệt kê các cặp theo chữ cái đầu tiên. Có bốn hàng, mỗi hàng bốn cặp. Chỉ ba hàng bắt đầu bằng máy hoạt động tốt và mỗi hàng có ba cách kết thúc tốt. Vậy có chín cặp mà cả hai lần đều bỏ sót lỗi.

| Lần chọn đầu | Những cặp vẫn che khuất lỗi sau lần thứ hai |
|---|---|
| A | AA, AB, AC |
| B | BA, BB, BC |
| C | CA, CB, CC |
| D | Không có |

Ta được $9/16$. Ta nhân vì lần chọn thứ hai độc lập với lần đầu. Với $n$ yêu cầu độc lập, xác suất gặp lỗi **ít nhất một lần** là

$$1-(3/4)^n.$$

Với bốn yêu cầu, kết quả xấp xỉ 68%. Nếu phiên được gắn cố định với một máy chủ thì cả bốn yêu cầu có thể đến cùng một máy. Xác suất khi đó vẫn là 25%. Cần kiểm tra giả thiết của mô hình có phù hợp với phép thử hay không.

```lab
sampling
```

### Khi xác suất lần thứ hai thay đổi

Chọn hai máy khác nhau, không hoàn lại. Nếu lần đầu chọn được máy tốt thì trong ba máy còn lại chỉ có hai máy tốt. Xác suất cả hai máy đều tốt là $(3/4)(2/3)=1/2$. Thừa số thứ hai là một **xác suất có điều kiện**. Trong [bài toán ngày sinh](#birthday), số lựa chọn chưa dùng thay đổi sau mỗi lần chọn. Ký hiệu $\prod$ có nghĩa là nhân các thừa số đó.

:::check
Hai yêu cầu độc lập chọn đều trong bốn máy. Trong 16 cặp có thứ tự, bao nhiêu cặp chứa D ít nhất một lần?
Đếm biến cố đối trước.
Chín cặp không có D. Còn lại $16-9=7$ cặp, trong đó DD chỉ được tính một lần.
7

:::exercise
Ba yêu cầu thành công đều báo máy A. Tiếp theo bạn nên kiểm tra gì?
Xem các yêu cầu có thật sự đến các máy khác nhau không.
Kiểm tra riêng tên và ngày hết hạn trên chứng chỉ mà B, C và D trả về. Lặp lại yêu cầu trong cùng phiên gắn với máy A không cho biết máy khác có dùng chứng chỉ cũ hay không.

## Bao nhiêu phép tính là quá nhiều | complexity | How much work is too much? | Established

Một hệ mã không phải là “không thể phá”. Nó chỉ quá tốn kém để phá. Bài này biến cụm từ đó thành con số.

:::definition Mức an toàn
Một hệ có **$n$ bit an toàn** nếu cuộc tấn công tốt nhất đã biết cần khoảng $2^n$ phép toán cơ bản.

### Số mũ đánh lừa trực giác

Mỗi bit thêm vào làm công việc tăng gấp đôi. Dò một khóa 128 bit không lâu gấp hai lần khóa 64 bit. Nó lâu gấp $2^{64}$ lần.

```lab
keyspace
```

| Khối lượng công việc | So sánh |
|---|---|
| $2^{40}$ | Một máy tính xách tay, vài phút |
| $2^{56}$ | DES. Bị phá năm 1998 bởi một máy chuyên dụng trong 56 giờ |
| $2^{80}$ | Từng được coi là an toàn, nay nằm trong tầm các tổ chức rất lớn |
| $2^{112}$ | Mức tối thiểu NIST từng chấp nhận, đang bị loại dần |
| $2^{128}$ | Mục tiêu thông thường hiện nay |
| $2^{256}$ | Chừa chỗ cho tìm kiếm lượng tử và cho những bất ngờ |

### Những cuộc tấn công khôn hơn vét cạn

Độ dài khóa chỉ là giới hạn trên của độ an toàn. RSA 2048 bit có khoảng [112 bit](#factoring) an toàn, vì phân tích thừa số nhanh hơn thử từng khóa. Một đường cong elliptic 256 bit có tối đa khoảng 128 bit, vì va chạm giúp kẻ tấn công.

### Đa thức và hàm mũ

Các nhà khoa học máy tính gọi một bài toán là **dễ** nếu chi phí của nó tăng như một lũy thừa cố định của độ dài đầu vào $n$, chẳng hạn $n^3$, và là **khó** nếu mọi phương pháp đều tăng nhanh hơn bất kỳ lũy thừa nào. Mật mã học cần các hàm một chiều: dễ tính, khó đảo ngược. Nếu P bằng NP, không hàm nào như vậy có thể tồn tại. Chưa ai chứng minh được P ≠ NP, nên mọi mật mã thực dụng, trừ sổ khóa dùng một lần và các họ hàng của nó, đều dựa trên giả thiết.

```python
import math
print(round(math.log2(26 ** 8), 1))  # 37.6
print(round(math.log2(94 ** 12), 1))  # 78.7
```

:::check
Một máy dò hết không gian khóa 40 bit trong một giờ. Nó cần bao nhiêu giờ cho không gian khóa 50 bit?
Thêm mười bit.
$2^{10}=1024$ giờ, khoảng 43 ngày.
1024

:::exercise
Một máy tính to bằng Trái Đất kiểm tra $10^{30}$ khóa mỗi giây. Ước tính thời gian dò một nửa không gian khóa 256 bit.
$2^{255}\approx5.8\cdot10^{76}$.
Khoảng $5.8\cdot10^{46}$ giây, tức $10^{39}$ năm. Vũ trụ mới khoảng $1.4\cdot10^{10}$ năm tuổi. Vì vậy muốn tấn công khóa 256 bit thì phải tìm ra lỗ hổng hoặc đánh cắp khóa.

## Tính ngẫu nhiên | randomness | Randomness | Established

Mọi khóa đều bắt đầu từ các bit ngẫu nhiên. Nếu kẻ tấn công đoán được chúng, hệ mã mạnh nhất cũng vô giá trị. Nguồn ngẫu nhiên tồi đã làm sụp đổ nhiều hệ thống hơn là hệ mã tồi.

:::definition Entropy
Nếu một nguồn tạo ra giá trị $i$ với xác suất $p_i$, **entropy** của nó là $H=-\sum_i p_i\log_2p_i$ bit. Với tấn công đoán, thước đo phù hợp là **min-entropy** $-\log_2\max_ip_i$, chỉ xét giá trị có khả năng cao nhất.

Một đồng xu cân đối cho 1 bit mỗi lần tung. Một đồng xu ra mặt ngửa 90% số lần cho $H\approx0.47$ và min-entropy chỉ $0.15$.

### Máy tính tìm sự ngẫu nhiên ở đâu

```mermaid
flowchart LR
  A["Nhiễu vật lý: dao động thời gian, nhiệt, lệnh RDRAND của CPU"] --> B["Bể entropy trong hệ điều hành"]
  B --> C["Bộ sinh mật mã"]
  C --> D["Khóa, nonce, salt"]
```

Hệ điều hành thu gom nhiễu và kéo dài nó bằng một **bộ sinh giả ngẫu nhiên an toàn mật mã** (CSPRNG). Không phép tính khả thi nào phân biệt được đầu ra của nó với ngẫu nhiên thật, và biết đầu ra trước đó không giúp đoán đầu ra tiếp theo.

### Dùng đúng hàm

| Ngôn ngữ | An toàn cho khóa | Không an toàn |
|---|---|---|
| Python | `secrets.token_bytes(32)` | `random.random()` |
| JavaScript | `crypto.getRandomValues(…)` | `Math.random()` |
| Java | `SecureRandom` | `java.util.Random` |
| Shell Linux | `openssl rand -hex 32` | `echo $RANDOM` |

Các bộ sinh thông thường được làm ra cho thống kê. Có thể đoán hoàn toàn `random` của Python sau 624 đầu ra.

```python
import random, secrets
random.seed(2026)
first = random.randrange(10 ** 6)
random.seed(2026)
print(first == random.randrange(10 ** 6))  # True
print(len(secrets.token_bytes(32)))  # 32
```

### Những thất bại nổi tiếng

- **Debian, 2006–2008.** Một thay đổi trong mã nguồn đã loại gần hết entropy khỏi OpenSSL. Mọi khóa đều nằm trong một danh sách khoảng 32.768 khóa cho mỗi loại và kích thước.
- **PlayStation 3, 2010.** Sony dùng một hằng số ở chỗ chữ ký cần một số ngẫu nhiên mới. Điều đó làm lộ khóa ký, như [bài về chữ ký](#signatures) suy ra.
- **Số nguyên tố chung, 2012.** Các thiết bị sinh khóa trước khi thu đủ nhiễu, và [một phép gcd](#euclid) đã phá chúng.

:::check
Một mã PIN 4 chữ số ngẫu nhiên đều có bao nhiêu bit entropy, làm tròn một chữ số thập phân?
Có 10.000 giá trị với khả năng như nhau.
$\log_2 10000\approx13.3$.
13.3|13,3|13.29|13,29|13.288

:::exercise
Một chương trình khởi tạo bộ sinh thông thường bằng thời gian hiện tại tính theo mili giây rồi tạo một “khóa 256 bit”. Khóa mạnh đến đâu nếu kẻ tấn công biết ngày tạo?
Đếm số mili giây trong một ngày.
Có $86400000\approx2^{26.4}$ giá trị khởi tạo có thể có, nên khóa chỉ có khoảng 26 bit an toàn. Một máy tính xách tay tìm ra nó trong vài giây.

## "An toàn" nghĩa là gì | models | What does "secure" mean? | Established

“Tôi không phá được nó” không phải là một định nghĩa. Người làm mật mã mô tả độ an toàn như một trò chơi giữa kẻ tấn công và trọng tài. Nếu không kẻ tấn công hiệu quả nào thắng nhiều hơn đáng kể so với đoán mò, hệ đó an toàn trong mô hình ấy.

### Kẻ tấn công được làm gì

| Mô hình | Kẻ tấn công thấy hoặc điều khiển được | Tình huống thật |
|---|---|---|
| Chỉ có bản mã | Các bản mã | Nghe lén sóng vô tuyến |
| Biết bản rõ | Các cặp thông điệp và bản mã | Phần đầu cố định của giao thức |
| Bản rõ chọn trước (CPA) | Yêu cầu mã hóa thông điệp tùy chọn | Đoạn mã trong trang web |
| Bản mã chọn trước (CCA) | Còn yêu cầu được giải mã bản mã, hoặc biết việc giải mã có thất bại không | Máy chủ báo lỗi ra ngoài |

### Trò chơi không phân biệt được

:::definition IND-CPA
Kẻ tấn công gửi hai thông điệp $m_0,m_1$ dài bằng nhau. Trọng tài tung đồng xu $b$ và trả về bản mã của $m_b$. Kẻ tấn công có thể yêu cầu mã hóa bất kỳ thông điệp nào, rồi đoán $b$. Hệ là **an toàn IND-CPA** nếu mọi kẻ tấn công hiệu quả đều thắng với xác suất tối đa $\frac12$ cộng một lượng không đáng kể.

:::theorem
Một hệ mã hóa tất định thì không an toàn IND-CPA.

:::proof
Kẻ tấn công xin bản mã của $m_0$, rồi chơi với $m_0$ và $m_1$. Nếu câu trả lời trùng với bản mã trước đó thì $b=0$, nếu không thì $b=1$. Kẻ tấn công luôn thắng.

Vì vậy mã hóa cùng một thông điệp hai lần phải cho kết quả khác nhau. Các hệ thực tế thêm một giá trị ngẫu nhiên hoặc duy nhất, gọi là **nonce** hoặc **vectơ khởi tạo**.

### Phép quy dẫn

Một chứng minh an toàn thường có dạng “nếu ai đó phá được hệ này, họ cũng giải được bài toán X”. Nó chuyển lòng tin từ một hệ phức tạp sang một giả thiết đơn giản, như độ khó của phân tích thừa số. Nó không nói gì về lỗi phần mềm, khóa bị đánh cắp hay [rò rỉ thời gian](#sidechannels), vốn nằm ngoài mô hình.

```mermaid
flowchart LR
  A["Kẻ tấn công phá được hệ"] --> R["Phép quy dẫn"] --> B["Giải được một bài toán được tin là khó"]
```

:::check
Một kẻ tấn công thắng trò chơi không phân biệt được với xác suất 1/2. Như vậy tốt hơn đoán mò bao nhiêu điểm phần trăm?
Tung đồng xu cũng đã thắng một nửa số lần.
Lợi thế là 0. Kẻ tấn công như vậy chẳng biết được gì.
0

:::exercise
Một trang web mã hóa phiếu bầu CÓ hoặc KHÔNG của từng người bằng cùng một khóa công khai và RSA sách giáo khoa, vốn là tất định. Người quan sát đọc các phiếu bằng cách nào?
Người quan sát biết khóa công khai.
Họ tự mã hóa CÓ và KHÔNG rồi so với các bản mã đã ghi lại. Đây chính là cuộc tấn công trong chứng minh. Phần đệm ngẫu nhiên ngăn được nó.
