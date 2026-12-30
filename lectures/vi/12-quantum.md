# 12. Máy tính lượng tử | Vì sao một loại máy tính mới mở được RSA, và điều đó diễn ra thế nào mà không cần phép màu

## Đọc vectơ và biên độ | vectors | Reading vectors and amplitudes | Established

Hãy đeo tai nghe chống ồn trên máy bay. Động cơ gầm rú, tai nghe phát thêm một âm thanh thứ hai, và bỗng nhiên yên tĩnh. Hai âm thanh cùng nhau lại *ít hơn* một trong hai âm thanh đó. Sao lại như vậy được? Âm thanh thứ hai là âm thanh thứ nhất lật ngược. Chỗ cái này đẩy thì cái kia kéo, và chúng triệt tiêu nhau.

Với xác suất thì chuyện này không bao giờ xảy ra. Nếu một việc có thể xảy ra theo hai cách thì nó dễ xảy ra hơn, không bao giờ khó hơn. Máy tính lượng tử tính toán với một thứ cư xử như âm thanh chứ không như xác suất. Toàn bộ bí mật của nó là vậy. Trong bài này ta học cách tính với thứ đó. Bạn chỉ cần số học ở trường.

### Những con số được phép âm

Một đồng xu bình thường úp dưới cái cốc là ngửa với xác suất $\frac12$ và sấp với xác suất $\frac12$. Ta viết hai số đó thành một danh sách: $(\frac12,\frac12)$. Danh sách như vậy gọi là một **vectơ**.

Trong thế giới lượng tử, danh sách chứa những con số khác, gọi là **biên độ**. Ví dụ $(0.6,\,0.8)$. Chúng chưa phải là xác suất. Bạn có xác suất bằng cách *bình phương*:

- $0.6^2=0.36$, vậy kết quả thứ nhất có 36%.
- $0.8^2=0.64$, vậy kết quả thứ hai có 64%.

Cộng lại là 100%, đúng như phải thế.

Vì sao phải đi vòng như vậy? Vì biên độ có thể **âm**. $(0.6,\,-0.8)$ cũng cho 36% và 64%, vì $(-0.8)^2=0.64$. Khi đo, bạn không nhận ra khác biệt nào. Nhưng khi hai con đường gặp nhau, các biên độ được *cộng* lại, và $0.8+(-0.8)=0$. Đó là hiệu ứng tai nghe.

:::definition Biên độ
Một con số cho mỗi kết quả có thể xảy ra. Nó có thể âm. Bình phương của nó là xác suất của kết quả đó. Tất cả các bình phương cộng lại bằng 1.

### Một bước tính dưới dạng bảng

Một bước trong máy tính lượng tử trộn các biên độ với nhau. Cái gì đi đâu được viết trong một bảng số, gọi là **ma trận**. Nó được đọc theo từng dòng.

$$\begin{pmatrix}0&1\\1&0\end{pmatrix}\begin{pmatrix}0.6\\0.8\end{pmatrix}=\begin{pmatrix}0.8\\0.6\end{pmatrix}$$

Dòng thứ nhất nói: "lấy 0 lần số trên và 1 lần số dưới". Đó là $0\cdot0.6+1\cdot0.8=0.8$. Dòng thứ hai nói ngược lại, nên ra 0,6. Ma trận này đổi chỗ hai số.

Đó là tất cả những gì bạn cần cho chặng này: viết hai số chồng lên nhau, nhân theo từng dòng rồi cộng lại.

(Nói chung, biên độ là những mũi tên trên mặt phẳng, gọi là số phức. Khi đó chúng không chỉ chỉ tới hoặc lui mà chỉ được theo mọi hướng. Ta chỉ cần điều đó cho một hình ảnh, trong bài về [chu kỳ](#period).)

:::check
Các biên độ là $(0.6,\,0.8)$. Sau khi đổi chỗ, kết quả thứ nhất có xác suất bao nhiêu? Viết dưới dạng số thập phân.
Sau khi đổi chỗ, 0,8 nằm ở trên.
$0.8^2=0.64$.
0.64|0,64

:::exercise
$(1,\,1)$ có thể là một cặp biên độ không? Nếu không, cặp nào gồm hai số bằng nhau thì đúng?
Các bình phương cộng lại bằng bao nhiêu?
Không, $1+1=2$, tức là 200%. Mỗi bình phương phải bằng $\frac12$. Vậy cả hai số đều là $\frac{1}{\sqrt2}\approx0.707$. Từ giờ ta sẽ gặp con số này thường xuyên.

## Qubit | qubits | Qubits | Established

"Máy tính lượng tử thử mọi đáp án cùng lúc." Câu này bạn đọc thấy ở khắp nơi. Nếu nó đúng thì máy tính lượng tử giải được mọi thứ. Thực tế, nó chỉ giúp được trong vài loại bài toán. Vì sao như vậy sẽ rõ khi ta nhìn kỹ bộ phận nhỏ nhất của nó.

### Một bit chưa quyết định

Một bit bình thường là 0 hoặc 1. Một **qubit** có hai biên độ, một cho 0 và một cho 1. Các nhà vật lý viết

$$\alpha\,\lvert0\rangle+\beta\,\lvert1\rangle.$$

Những dấu ngoặc lạ đó chỉ có nghĩa là "trạng thái 0" và "trạng thái 1". Vậy $0.6\,\lvert0\rangle+0.8\,\lvert1\rangle$ chính là cặp $(0.6,\,0.8)$ trong bài trước, chỉ viết theo cách khác.

Nếu bạn nhìn vào, tức là **đo**, bạn nhận được 0 với xác suất $\alpha^2$ hoặc 1 với xác suất $\beta^2$. Sau đó, qubit *là* thứ bạn đã thấy. Các biên độ biến mất. Nhìn lần nữa vẫn cho cùng kết quả.

```lab
qubit
```

Hãy xoay góc. Ở 0 độ, kết quả chắc chắn là 0, ở 180 độ chắc chắn là 1. Ở giữa thì là may rủi. Ở 90 độ, cả hai có khả năng như nhau.

### Nhiều qubit: sức mạnh nằm ở đây, và cả cái vướng

Hai qubit có bốn kết quả có thể: 00, 01, 10, 11. Vậy có bốn biên độ. Ba qubit có tám. Với $n$ qubit thì có $2^n$. Với 300 qubit, có nhiều biên độ hơn số nguyên tử trong vũ trụ nhìn thấy được, và mỗi bước tính thay đổi *tất cả cùng lúc*.

Đó là sức mạnh. Giờ đến cái vướng: khi đo, bạn nhận được **đúng một kết quả** dài 300 bit. Một cách ngẫu nhiên. Danh sách khổng lồ kia mất đi, và bạn chưa bao giờ nhìn thấy nó.

Vậy "thử mọi đáp án cùng lúc" là vô ích nếu sau đó bạn rút ngẫu nhiên một cái. Thà bạn đoán bừa ngay từ đầu. Nghệ thuật nằm ở chỗ làm cho các đáp án sai triệt tiêu nhau *trước khi* đo, như trong tai nghe. Điều này chỉ làm được nếu bài toán có một quy luật phù hợp. Vì vậy máy tính lượng tử hiếm khi giúp được, nhưng đã giúp thì giúp rất nhiều.

### Vì sao chưa ai có máy lớn

Qubit có thể là một nguyên tử, một hạt ánh sáng hay một mạch điện tí hon cực lạnh. Chỉ một nhiễu loạn nhỏ nhất, một chút hơi ấm chẳng hạn, cũng tác động như một phép đo và phá hủy các biên độ. Máy ngày nay cứ khoảng 100 đến 10.000 bước thì mắc một lỗi. Để mở một khóa RSA thì cần hàng tỉ bước.

Lối thoát là **sửa lỗi**. Nhiều qubit tồi cùng nhau tạo thành một qubit tốt. Vì vậy khi đọc một tiêu đề báo, hãy luôn hỏi: họ nói loại nào?

- Qubit **vật lý**: những qubit thật, dễ mắc lỗi.
- Qubit **logic**: những qubit tốt, mỗi cái làm từ hàng trăm hoặc hàng nghìn qubit vật lý.

:::check
Một qubit có biên độ 0,6 cho số 0. Xác suất bạn đo được số 1 là bao nhiêu? Viết dưới dạng số thập phân.
Hai xác suất cộng lại bằng 1.
$1-0.36=0.64$.
0.64|0,64

:::exercise
Có người nói: "Với 50 qubit, tôi lưu được $2^{50}$ con số. Đó là một triệu gigabyte!" Sai ở đâu?
Người đó sẽ lấy các con số ra bằng cách nào?
Các biên độ có ở đó, nhưng không ai đọc được chúng. Phép đo cho 50 bit, rồi mọi thứ biến mất. Vậy 50 qubit giao ra nhiều nhất 50 bit thông tin.

## Giao thoa | interference | Interference | Proved here

Giờ ta dựng hiệu ứng tai nghe chỉ với một qubit. Đó là mẹo hữu ích nhỏ nhất của máy tính lượng tử. Tất cả những mẹo khác, kể cả mẹo mở được RSA, đều là phiên bản phóng to của nó.

### Một đồng xu tìm được đường về

Tung một đồng xu: ngửa hay sấp, 50-50. Tung lần nữa: vẫn 50-50. Dù bạn tung bao nhiêu lần, nó không bao giờ trở lại chắc chắn.

Có một bước lượng tử trông giống như tung đồng xu. Nó gọi là **bước Hadamard**, viết tắt là $H$:

- Từ 0, nó tạo ra các biên độ $(\frac{1}{\sqrt2},\ \frac{1}{\sqrt2})$.
- Từ 1, nó tạo ra $(\frac{1}{\sqrt2},\,-\frac{1}{\sqrt2})$. Hãy để ý dấu trừ.

Nếu đo ngay sau đó thì cả hai trường hợp đều là 50-50, như đồng xu. Nhưng lần này *đừng* đo, mà áp dụng $H$ lần thứ hai. Ta bắt đầu với 0 và đi theo mọi con đường:

| Con đường | Biên độ |
|---|---|
| 0 → 0 → **0** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 1 → **0** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 0 → **1** | $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}=+\frac12$ |
| 0 → 1 → **1** | $\frac{1}{\sqrt2}\cdot(-\frac{1}{\sqrt2})=-\frac12$ |

Hai con đường dẫn đến 0: $\frac12+\frac12=1$. Hai con đường dẫn đến 1: $\frac12-\frac12=0$. Chúng triệt tiêu nhau. Kết quả **chắc chắn là 0**.

Sau hai lần tung, đồng xu trở về chỗ cũ. Một đồng xu bình thường không bao giờ làm được như vậy. Hiệu ứng này gọi là **giao thoa**: các con đường cộng hưởng hoặc triệt tiêu nhau.

### Nó dùng để làm gì: hai câu hỏi trong một

Bạn có một chiếc hộp niêm phong. Bạn đưa vào 0 hoặc 1, và 0 hoặc 1 đi ra. Bạn chỉ muốn biết một điều: chiếc hộp trả lời *giống nhau* cho cả hai, hay khác nhau?

Bình thường bạn phải hỏi hai lần, một lần với 0 và một lần với 1. Năm 1985, David Deutsch cho thấy máy tính lượng tử chỉ cần hỏi một lần.

1. Dùng $H$ tạo ra $(\frac{1}{\sqrt2},\frac{1}{\sqrt2})$.
2. Hỏi chiếc hộp theo cách khiến nó đổi *dấu* của biên độ ở mỗi chỗ mà câu trả lời là 1.
3. Áp dụng $H$ lần nữa rồi đo.

Nếu hai câu trả lời giống nhau thì hoặc cả hai dấu đều bị đổi, hoặc không dấu nào bị đổi. Các con đường đến 1 triệt tiêu nhau như trước, và bạn đo được 0. Nếu hai câu trả lời khác nhau thì đúng một dấu bị đổi. Lần này các con đường đến *0* triệt tiêu nhau, và bạn đo được 1. Trong cả hai trường hợp, kết quả đều chắc chắn.

:::theorem Mẹo của Deutsch
Một câu hỏi là đủ để biết $f(0)=f(1)$ hay không.

:::proof
Sau bước 2, các biên độ là $\frac{1}{\sqrt2}(-1)^{f(0)}$ và $\frac{1}{\sqrt2}(-1)^{f(1)}$. Sau $H$, biên độ của 0 là $\frac12\big((-1)^{f(0)}+(-1)^{f(1)}\big)$. Nó là $\pm1$ nếu hai giá trị bằng nhau, và là 0 nếu chúng khác nhau.

Cũng việc đó, với một chương trình đơn giản là tính toán trên các biên độ:

```python
def deutsch(f):
    a = [(-1) ** f(0) / 2 ** 0.5, (-1) ** f(1) / 2 ** 0.5]
    b = [(a[0] + a[1]) / 2 ** 0.5, (a[0] - a[1]) / 2 ** 0.5]
    return round(abs(b[1]) ** 2)

print([deutsch(f) for f in (lambda x: 0, lambda x: 1)])  # [0, 0]
print([deutsch(f) for f in (lambda x: x, lambda x: 1 - x)])  # [1, 1]
```

### Ta học được gì từ đó

Ta không biết chiếc hộp trả lời gì cho 0, cũng không biết nó trả lời gì cho 1. Ta chỉ biết một điều về **cả hai cùng nhau**: một quy luật. Lúc nào cũng vậy. Máy tính lượng tử không tìm ra từng đáp án trong chớp mắt. Nó tìm những quy luật chạy xuyên qua mọi đáp án.

Việc phá RSA có thể biến thành một cuộc tìm quy luật như vậy. Với AES, đến nay chưa ai tìm ra quy luật nào.

:::check
Bạn bắt đầu với 0, áp dụng $H$ hai lần rồi đo. Xác suất được kết quả 0 là bao nhiêu phần trăm?
Xem bảng bốn con đường.
100%.
100

:::exercise
Bây giờ có người nhìn vào giữa hai bước $H$, tức là đo. Sau đó $H$ thứ hai vẫn được áp dụng như dự định. Cuối cùng xác suất được 0 là bao nhiêu? Vì sao?
Sau khi nhìn, chỉ còn lại một trong hai con đường.
50%. Phép đo để lại hoặc 0 hoặc 1, và $H$ biến mỗi cái thành một lần tung đồng xu. Không còn con đường thứ hai nào để triệt tiêu nữa. Chính vì vậy mà nhiễu loạn từ bên ngoài tai hại đến thế: chúng "nhìn vào".

## Tìm chu kỳ | period | Finding a period | Established

Phòng bên cạnh đang mở một bài hát. Qua bức tường, bạn chỉ nghe được nhịp trống: bùm, bùm, bùm. Bạn không biết nó bắt đầu lúc nào. Vậy mà bạn biết ngay nó nhanh đến đâu. *Khoảng cách* giữa các nhịp là một quy luật không phụ thuộc vào lúc bắt đầu.

Chính quy luật này mở được RSA.

### Nhịp trong các lũy thừa

Ở chặng 3, ta đã thấy [lũy thừa trên đồng hồ thì lặp lại](#fermat). Lấy đồng hồ 21 và các lũy thừa của 2:

$$1,\ 2,\ 4,\ 8,\ 16,\ 11,\ \mathbf{1},\ 2,\ 4,\ 8,\ 16,\ 11,\ \mathbf{1},\dots$$

Sau 6 bước, nó bắt đầu lại. Số 6 này là **chu kỳ** $r$. Ai biết chu kỳ thì tách được 21 thành các số nguyên tố. Cách làm có trong [bài sau](#shor). Ở đây ta chỉ hỏi làm sao tìm ra nó.

Với 21, bạn cứ tính cho đến khi số 1 xuất hiện lại. Với một số RSA dài 617 chữ số, bản thân chu kỳ cũng dài hàng trăm chữ số. Không máy tính thường nào đi được xa đến thế.

### Bước 1: mọi số mũ cùng lúc

Máy tính lượng tử lập một danh sách biên độ cho mọi số mũ $x$ từ 0 đến một số lớn $Q$, tất cả bằng nhau. Trong một thanh ghi thứ hai, nó tính $2^x$ trên đồng hồ 21, cho mọi $x$ trong một lượt.

Rồi người ta đo thanh ghi thứ hai. Giả sử được số 8. Khi đó chỉ còn lại những số mũ mà $2^x$ bằng 8:

$$3,\ 9,\ 15,\ 21,\ 27,\dots$$

Nhịp đây rồi: khoảng cách là 6. Nếu đọc được danh sách này thì ta xong việc. Nhưng ta chỉ đo được *một* số trong đó, ví dụ 15. Số đó chẳng nói lên điều gì, vì ta không biết điểm bắt đầu. Mỗi lần lại ra một điểm bắt đầu khác.

### Bước 2: làm cho khoảng cách nghe được

Giờ đến hiệu ứng tai nghe ở quy mô lớn. **Biến đổi Fourier lượng tử** hỏi từng tần số có thể: "Bạn có hợp với nhịp này không?" Bạn có thể hình dung nó bằng những mũi tên.

Với mỗi tần số $k$ có một mũi tên, cứ mỗi bước lại quay thêm một chút. Ở mỗi số mũ còn lại, ta ghi lại hướng của nó. Rồi ta nối tất cả các mũi tên với nhau.

- **Tần số hợp với nhịp.** Từ nhịp này đến nhịp kia, mũi tên quay trọn số vòng, nên lúc nào cũng chỉ cùng một hướng. Tất cả các mũi tên ghép thành một mũi tên rất dài.
- **Tần số không hợp.** Các mũi tên chỉ theo mọi hướng. Nối lại, chúng đi vòng tròn và triệt tiêu nhau.

Nếu bây giờ đo, gần như chắc chắn bạn nhận được một tần số hợp. Còn điểm bắt đầu thì sao? Nó chỉ xoay *mọi* mũi tên cùng một góc. Điều đó không thay đổi gì về độ dài. Vậy điểm bắt đầu chưa biết không còn quan trọng nữa.

```lab
period
```

Các cột cao là những tần số hợp. Chúng nằm ở các bội của $Q/r$. Hãy đổi chu kỳ và xem khoảng cách giữa các cột: chu kỳ ngắn tạo ra khoảng cách lớn.

### Bước 3: từ giá trị đo được đến chu kỳ

Giả sử $Q=512$, và ta đo được 427. Các tần số hợp là bội của $512/r$. Vậy $\frac{427}{512}$ phải gần một phân số đơn giản có $r$ ở mẫu. $427/512=0.834$, còn $\frac56=0.833$. Vậy $r=6$. Máy tính tìm phân số đơn giản đó bằng một họ hàng của [thuật toán Euclid](#euclid):

```python
from fractions import Fraction

def period_from(k, Q, N):
    return Fraction(k, Q).limit_denominator(N - 1).denominator

print(period_from(427, 512, 21))  # 6
print([pow(2, x, 21) for x in range(7)])  # [1, 2, 4, 8, 16, 11, 1]
```

Đôi khi bạn không may. Nếu đo được 256, bạn có $\frac12$ và tưởng chu kỳ là 2. Kiểm tra nhanh sẽ thấy sai, và bạn chỉ cần chạy lại.

:::check
Trong thí nghiệm, $Q=64$ và chu kỳ là 8. Các cột cao cách nhau bao nhiêu?
Chúng nằm ở các bội của $Q/r$.
$64/8=8$.
8

:::exercise
Một người bạn hỏi: "Sao phải làm bước Fourier phức tạp vậy? Sau bước 1, đo một số mũ, chạy lại, đo một số mũ khác rồi lấy hiệu." Sai ở đâu?
Lần chạy thứ hai có gì khác?
Ở lần chạy thứ hai, thanh ghi thứ hai cho một giá trị khác, ví dụ 11 thay vì 8. Khi đó điểm bắt đầu cũng khác, và hiệu không phải là bội của chu kỳ. Gặp cùng một giá trị hai lần cũng khó như đoán trúng chu kỳ. Bước Fourier làm cho điểm bắt đầu không còn quan trọng, và nó sinh ra là để làm việc đó.

## Thuật toán Shor | shor | Shor's algorithm | Proved here

Hãy nhớ lại ổ khóa của Bob ở chặng 3: công khai 3 và 33, bí mật 7. Nó an toàn vì Eve không tách được 33. Năm 1994, Peter Shor chỉ ra cách làm việc đó bằng một chu kỳ. Giờ ta tự làm bằng tay và mở ổ khóa của Bob.

### Mở ổ khóa

Eve chọn một số nào đó, ví dụ 5. Eve xem các lũy thừa của nó trên đồng hồ 33:

$$5,\ 25,\ 26,\ 31,\ 23,\ 16,\ 14,\ 4,\ 20,\ \mathbf{1}$$

Sau 10 bước thì số 1 xuất hiện. Chu kỳ là $r=10$. (Với những con số thật, máy tính lượng tử làm đúng bước này. Mọi việc còn lại do máy tính thường làm.)

Giờ Eve nhìn vào *điểm giữa*, tại một nửa chu kỳ: $5^5$ có số dư 23. Số 23 này đặc biệt. Bình phương nó thì được $5^{10}$, và đó là 1. Vậy

$$23^2-1\text{ là bội của }33.$$

Ở trường bạn đã học $h^2-1=(h-1)(h+1)$. Vậy $22\cdot24$ là bội của 33. Nhưng 22 không phải, và 24 cũng không phải. Vậy số 33 hẳn đã bị *chia ra*: một phần nằm trong 22, phần kia nằm trong 24. [Ước chung lớn nhất](#euclid) lấy nó ra:

- $\gcd(22,33)=11$
- $\gcd(24,33)=3$

Đó là hai số nguyên tố. Giờ Eve tính $\varphi=20$ và $d=7$, [y như Bob đã làm](#rsa). Ổ khóa đã mở.

:::theorem
Gọi $r$ là chu kỳ của $a$ trên đồng hồ $N$. Nếu $r$ chẵn và $h=a^{r/2}$ không phải là $-1$ trên đồng hồ, thì $\gcd(h-1,N)$ là một thừa số thật sự của $N$.

:::proof
$N$ chia hết $h^2-1=(h-1)(h+1)$. Nó không chia hết $h-1$, vì nếu có thì số 1 đã xuất hiện sau nửa chu kỳ. Nó không chia hết $h+1$ theo giả thiết. Nếu $\gcd(h-1,N)$ là 1 thì toàn bộ $N$ phải nằm trong $h+1$. Nếu nó là $N$ thì $N$ chia hết $h-1$. Cả hai đều không thể, nên nó nằm ở giữa.

### Đôi khi phải thử lần nữa

Với 2 thay cho 5, Eve sẽ không may: $2^5=32$, và trên đồng hồ 33 đó là $-1$. Khi đó Eve lấy một số khác. Ít nhất cứ hai lần thử thì một lần thành công.

```lab
shor
```

Hãy chọn $N=33$ và thử 5, rồi thử 2. Sau đó xem qua những số khác.

```mermaid
flowchart TD
  A["Chọn một số a"] --> Q["Máy tính lượng tử: tìm chu kỳ r"]
  Q --> C{"r chẵn, và h không phải -1?"}
  C -->|không| A
  C -->|đúng| G["gcd(h - 1, N) là một thừa số"]
```

Chương trình đầy đủ, chỉ khác là ở đây chu kỳ được tìm bằng cách đếm đơn giản:

```python
from math import gcd

def period(a, n):  # the quantum computer would do this part
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

def shor(n, a):
    if gcd(a, n) > 1:
        return gcd(a, n)
    r = period(a, n)
    h = pow(a, r // 2, n)
    return None if r % 2 or h == n - 1 else gcd(h - 1, n)

print(shor(33, 5), shor(33, 2), shor(3233, 3))  # 11 None 61
```

Số 3233 là khóa trong [bài về RSA](#rsa).

### Diffie–Hellman và đường cong cũng đổ

[Lôgarit rời rạc](#dlog) cũng viết được thành một chu kỳ ẩn, chỉ là theo hai hướng cùng lúc. Vậy cùng phương pháp đó tìm ra nó, trên đồng hồ cũng như trên [đường cong elliptic](#curves). Vì đường cong dùng những con số ngắn hơn, chúng thậm chí sẽ đổ *sớm hơn* RSA. Do đó chỉ một thuật toán này ảnh hưởng đến gần như toàn bộ mật mã khóa công khai ngày nay.

### Cỗ máy phải lớn đến đâu?

:::claim Các ước tính năm 2025 và 2026
Với RSA-2048: dưới một triệu qubit vật lý và chưa đến một tuần (Gidney, tháng 5 năm 2025). Một thiết kế khác cần dưới 100.000 qubit nhưng mất khoảng một tháng (Pinnacle, tháng 2 năm 2026). Với đường cong 256 bit: dưới 500.000 qubit và vài phút (Google, tháng 3 năm 2026). Chưa ai chế tạo được cỗ máy như vậy.

Năm 2019, ước tính cho RSA-2048 còn là 20 triệu qubit. Nó đã giảm 200 lần trong bảy năm, và chỉ vì người ta suy nghĩ kỹ hơn. Cho đến nay, máy tính lượng tử thật mới chỉ tách được những con số tí hon. Điều đó làm ta yên lòng, nhưng không phải là sự bảo đảm.

:::check
$N=15$, $a=7$. Các lũy thừa là 7, 4, 13, 1, nên chu kỳ là 4. Ở giữa là $h=4$. $\gcd(h-1,\,15)$ cho thừa số nào?
$\gcd(3,15)$.
3, và $\gcd(5,15)=5$ là thừa số còn lại.
3

:::exercise
"Vậy ta cứ dùng RSA 16.000 bit!" Có giúp được không?
Khóa dài hơn khiến kẻ tấn công tốn thêm bao nhiêu, và Bob tốn thêm bao nhiêu?
Hầu như không. Với mật mã tốt, khóa dài hơn một chút làm cho việc tấn công đắt lên đến mức vô vọng. Với Shor, công sức tấn công tăng gần cùng nhịp với công sức của chính Bob. Dài gấp tám lần làm cả hai chậm đi khoảng 500 lần. Trang web của Bob sẽ không dùng nổi, còn Eve chỉ phải chờ thêm một chút.

## Tìm kiếm Grover | grover | Grover's search | Established

Shor mở được RSA và đường cong. Còn AES và SHA-256 thì sao? Ở đó chưa ai biết nhịp nào để lắng nghe. Chỉ còn cách tìm kiếm: thử hết các khóa. Năm 1996, Lov Grover cho thấy máy tính lượng tử tìm kiếm cũng nhanh hơn. Nhưng hiệu quả nhỏ hơn nhiều, như ta sẽ thấy.

### Bốn chiếc hộp, một lần thử

Có một giải thưởng trong một trong bốn chiếc hộp. Bình thường, trung bình bạn phải mở hai hoặc ba hộp. Máy tính lượng tử cần *một* bước. Hãy tính theo.

Ta bắt đầu với bốn biên độ bằng nhau. Mỗi cái là $\frac12$, vì $\frac14+\frac14+\frac14+\frac14=1$. Giải thưởng ở hộp 3.

**1. Đổi dấu tại chỗ có giải.** Phép thử "có ở đây không?" chạy trên tất cả cùng lúc và đổi dấu ở nơi câu trả lời là có:

$$\tfrac12,\ \ \tfrac12,\ -\tfrac12,\ \ \tfrac12$$

Nếu đo lúc này thì ta chưa được gì: mỗi hộp vẫn có $\frac14$.

**2. Lấy đối xứng qua trung bình.** Trung bình của bốn số là $\frac{1}{4}$. Giờ mỗi số được chuyển sang phía bên kia của trung bình, cách một khoảng đúng như cũ. Số $\frac12$ nằm trên trung bình $\frac14$, nên nó về 0. Số $-\frac12$ nằm dưới trung bình $\frac34$, nên nó lên $\frac14+\frac34=1$:

$$0,\ \ 0,\ \ 1,\ \ 0$$

Đo: hộp 3, chắc chắn.

### Nhiều hộp hơn: mỗi vòng to lên một chút

Với một triệu hộp, một vòng là chưa đủ. Mỗi vòng làm biên độ đúng lớn thêm một chút và mọi biên độ khác nhỏ đi một chút. Cần bao nhiêu vòng? Khoảng

$$\frac{\pi}{4}\sqrt N.$$

Với một triệu thì khoảng 785, thay vì nửa triệu lần thử.

```lab
grover
```

Đặt số bit khóa là 2 và số vòng lặp là 1: đó là ví dụ bốn chiếc hộp của ta, 100%. Sau đó chọn 6 bit và tăng dần số vòng lặp. Qua đỉnh rồi thì nó lại *đi xuống*. Bạn phải dừng đúng lúc. Điều đó khác với tìm kiếm thông thường.

### AES có gặp nguy không?

Dưới dấu căn, $2^{128}$ trở thành $2^{64}$. Thoạt nghe thì tệ, vì máy tính thường [làm được](#complexity) $2^{64}$ bước. Nhưng có hai cái vướng:

- **Các vòng phải chạy nối tiếp nhau.** Với tìm kiếm thông thường, một nghìn máy nhanh gấp một nghìn lần. Ở đây chúng chỉ nhanh gấp $\sqrt{1000}\approx32$ lần.
- **Mỗi vòng đều chậm.** Nó chứa cả một phép tính AES đầy đủ trên các qubit đã sửa lỗi. Ngay cả khi lạc quan cho rằng mỗi vòng mất một phần triệu giây, vẫn cần hơn nửa triệu năm:

```python
print(round(2 ** 64 * 1e-6 / 31557600))  # 584542
```

Vậy AES-128 vẫn dùng được, còn AES-256 thì không có gì phải nghi ngờ. Người ta đã chứng minh rằng không máy tính lượng tử nào tìm kiếm tổng quát nhanh hơn Grover được.

| Phương pháp | Bị ảnh hưởng bởi | Nên làm gì |
|---|---|---|
| AES-128 | Grover, chỉ trên lý thuyết | Ổn. Với thứ mới, hãy chọn 256 |
| AES-256, SHA-256 | Thực tế là không gì cả | Giữ nguyên |
| RSA, Diffie–Hellman, đường cong | Shor, hoàn toàn | Thay thế |

Nếu bạn chỉ nhớ một bảng trong chặng này, hãy nhớ bảng này.

:::check
Bạn tìm trong $2^{40}$ khả năng bằng Grover. Số vòng khoảng 2 mũ mấy?
Chia đôi số mũ. Thừa số $\frac\pi4$ hầu như không đáng kể.
Khoảng $2^{20}$, một triệu.
20

:::exercise
Một ý tưởng để tiết kiệm thời gian: dừng ở giữa chừng, đo, và nếu sai thì làm tiếp. Vì sao không được?
Phép đo làm gì với các biên độ?
Nó phá hủy chúng. Nếu kết quả sai, bạn bắt đầu lại từ đầu. Không có chuyện "làm tiếp". Sau nửa số vòng, cơ hội khoảng 50%, nên trung bình bạn cần hai lần thử. Tính tổng lại, bạn chẳng được lợi gì.

## Điều gì bị đe dọa, và khi nào | threat | What is threatened, and when? | Current

Ngày nay chưa có máy tính lượng tử nào mở được một khóa thật. Vậy ta chờ được không? Với một số thứ thì được. Với những thứ khác thì đã quá muộn. Khác biệt nằm ở một câu hỏi đơn giản: nó phải được giữ bí mật *trong bao lâu*?

### Ghi lại bây giờ, mở ra sau

Hôm nay Eve lưu lại lưu lượng mã hóa của một bệnh viện. Eve không đọc được. Eve cất ổ đĩa vào tủ. Mười hay mười lăm năm nữa, Eve thuê giờ trên một máy tính lượng tử, tính ra các khóa rồi đọc hồ sơ bệnh án. Nhiều bệnh nhân khi đó vẫn còn sống.

Vì vậy **trao đổi khóa** là việc gấp *ngay bây giờ*, dù cỗ máy đó chưa tồn tại.

**Chữ ký** thì thong thả hơn. Nếu năm 2036 Eve giả được một chữ ký, điều đó không thay đổi việc kết nối của Alice năm 2026 là thật. Không ai quay về quá khứ để lừa người khác được. Tuy vậy có một ngoại lệ: những khóa không thay được, chẳng hạn trong một vệ tinh hay một chiếc xe phải chạy 15 năm.

### Một phép tính đơn giản

Michele Mosca đã gói nó vào một dòng:

:::theorem Quy tắc kinh nghiệm của Mosca
Gọi $x$ là số năm dữ liệu của bạn phải được giữ bí mật, $y$ là số năm bạn cần để chuyển đổi, và $z$ là số năm cho đến khi có máy tính lượng tử. Nếu $x+y>z$, bạn đã trễ rồi.

```lab
mosca
```

Bạn biết $x$. Bạn ước lượng được $y$, và người ta thường đoán quá thấp: các công ty lớn mất hơn mười năm mới bỏ được SHA-1 lỗi thời. Không ai biết $z$. Hãy thử thay đổi nó và xem nó quyết định nhiều đến đâu.

### Cái gì phải thay

| Ở đâu | Hiện nay | Sau này |
|---|---|---|
| Trao đổi khóa trong web, VPN, SSH | X25519, ECDH, RSA | [ML-KEM](#mlkem) cùng với X25519 |
| Chứng chỉ, chương trình có chữ ký | RSA, ECDSA, Ed25519 | [ML-DSA](#mldsa) hoặc [SLH-DSA](#hashsignatures) |
| Mã hóa dữ liệu | AES, ChaCha20 | Giữ nguyên |
| Mật khẩu, giá trị băm | Argon2id, SHA-256 | Giữ nguyên |

Vậy hoàn toàn không phải vứt đi tất cả. Chuyện này liên quan đến phần *khóa công khai*.

:::claim Các thời hạn tính đến tháng 12 năm 2026
Cơ quan tiêu chuẩn Mỹ NIST muốn khuyên không dùng RSA và đường cong elliptic sau năm 2030 và không cho phép chúng nữa sau năm 2035 (IR 8547, bản chính thức từ tháng 10 năm 2026). Ngày 3 tháng 12 năm 2026, cơ quan này thông báo một lịch trình nhanh hơn, đến nay chưa có ngày cụ thể. Với các hệ thống an ninh quốc gia mới ở Mỹ, các phương pháp mới là bắt buộc từ ngày 1 tháng 1 năm 2027. EU đề nghị các nước thành viên bảo vệ những hệ thống đặc biệt quan trọng trước cuối năm 2030.

### Đừng quên những cách tấn công thông thường

Máy tính lượng tử không phải là điều duy nhất có thể xảy ra. Chưa ai chứng minh được rằng RSA hay đường cong không thể bị phá bằng một máy tính thường và một ý tưởng hay. Bài [Tháng 12 năm 2026](#december) cho thấy hiện nay người ta coi trọng chuyện này đến mức nào.

:::check
Dữ liệu y tế phải được giữ bí mật 25 năm. Bệnh viện cần 6 năm để chuyển đổi. Máy tính lượng tử phải còn cách ít nhất bao nhiêu năm thì mọi chuyện mới ổn?
$x+y$.
$25+6=31$ năm.
31

:::exercise
Hãy sắp xếp, việc gấp nhất đứng đầu: (a) chứng chỉ của một cửa hàng trực tuyến, (b) VPN của một bệnh viện, (c) khóa mà một vệ tinh dùng để kiểm tra các bản cập nhật. Vệ tinh sẽ bay 15 năm.
Chuyện gì xảy ra với từng thứ nếu phương pháp bị phá sau mười năm nữa?
Đầu tiên là (b): mọi thứ ghi lại hôm nay khi đó sẽ đọc được, mà thay đổi phép trao đổi khóa thì dễ. (c) cũng gấp ngang như vậy: sau khi phóng, không ai với tới cái khóa đó nữa, và mười năm nữa bất kỳ ai cũng gửi được bản cập nhật giả cho vệ tinh. Cuối cùng là (a): chứng chỉ chỉ sống vài tháng và sẽ được thay nhiều lần trước lúc đó.
