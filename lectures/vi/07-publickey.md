# 7. Mật mã khóa công khai | Hai người lạ có được bí mật chung như thế nào, và ai cũng kiểm tra được người viết thông điệp ra sao

## Trao đổi khóa Diffie–Hellman | keyexchange | Diffie–Hellman key exchange | Established

Cả chặng vừa rồi bắt đầu bằng cùng một câu: "Alice và Bob đã có chung một khóa bí mật." Nhưng bằng cách nào? Alice vừa mới tìm thấy cửa hàng của Bob. Alice đang ngồi trong quán cà phê, và mọi thứ gửi đi đều qua Wi-Fi của Eve. Nếu Alice gửi khóa cho Bob thì Eve cũng có nó.

Suốt hàng nghìn năm, người ta tin rằng không có cách nào tránh được: phải gặp nhau, hoặc nhờ người đưa tin. Năm 1976, Whitfield Diffie và Martin Hellman cho thấy có thể làm việc đó công khai, dù Eve nghe từng lời.

### Ý tưởng với màu sơn

Hãy tưởng tượng trộn sơn thì dễ, còn tách ra thì không thể.

1. Alice và Bob nói to với nhau một màu chung, màu vàng. Eve nghe thấy.
2. Alice bí mật chọn màu đỏ và trộn với màu vàng. Bob bí mật chọn màu xanh và trộn với màu vàng.
3. Hai người gửi cho nhau *hỗn hợp* của mình. Eve thấy cả hai.
4. Alice thêm màu đỏ của mình vào hỗn hợp của Bob. Bob thêm màu xanh của mình vào hỗn hợp của Alice.

Giờ cả hai đều có vàng, đỏ và xanh, cùng một màu nâu. Eve có hai hỗn hợp. Nếu đổ chúng vào nhau, Eve được một màu có gấp đôi lượng vàng, không giống màu kia.

Ta cần một kiểu trộn dành cho con số: làm thì dễ, hoàn tác thì khó. Ta đã biết một kiểu. [Lũy thừa trên đồng hồ](#powers) tính rất nhanh, còn kết quả thì nhảy lung tung không theo quy luật.

### Cũng việc đó với con số

Alice và Bob công khai thống nhất dùng đồng hồ 23 và số khởi đầu 5.

- Alice bí mật chọn 4. Alice tính $5^4=625$, và $625\bmod23=4$. Alice gửi **4**.
- Bob bí mật chọn 3. Bob tính $5^3=125$, và $125\bmod23=10$. Bob gửi **10**.
- Alice nâng số nhận được lên số mũ bí mật của *mình*: $10^4=10000$, và $10000\bmod23=18$.
- Bob nâng số nhận được lên số mũ bí mật của *mình*: $4^3=64$, và $64\bmod23=18$.

Cả hai đều có **18**, mà số 18 chưa bao giờ được gửi đi.

Vì sao hai kết quả giống nhau? Số của Bob là $5^3$, và Alice nâng nó lên lũy thừa 4. Đó là $5^{3\cdot4}$. Số của Alice là $5^4$, và Bob nâng nó lên lũy thừa 3. Đó là $5^{4\cdot3}$. Cả hai đều là $5^{12}$. Viết bằng chữ cái, với $g$ là số khởi đầu, $a$ và $b$ là các bí mật:

$$(g^b)^a=g^{ab}=(g^a)^b$$

```lab
dh
```

Hãy thử những bí mật của riêng bạn. Dù chọn thế nào, hai hàng cuối vẫn bằng nhau.

### Eve biết gì?

Eve đã thấy 23, 5, 4 và 10. Để có bí mật, Eve cần số mũ của Alice: lũy thừa nào của 5 cho số dư 4? Với 23 thì chỉ cần thử hết. Trong thực tế, đồng hồ có hơn 600 chữ số, và không phương pháp nào đã biết tìm được số mũ trong thời gian hợp lý. Bài sau sẽ xem kỹ bài toán này.

:::definition Trao đổi khóa Diffie–Hellman
Ai cũng biết một số nguyên tố $p$ và một số $g$. Alice gửi $g^a\bmod p$ và Bob gửi $g^b\bmod p$. Mỗi người nâng số nhận được lên số mũ bí mật của mình. Bí mật chung là $g^{ab}\bmod p$. Từ đó, một bước [dẫn xuất khóa](#passwords) tạo ra các khóa cho AES.

Cũng việc đó với những con số có kích thước thật:

```python
import secrets
p = 2**521 - 1  # prime, fine for a demonstration
g = 3
a, b = secrets.randbelow(p - 2) + 1, secrets.randbelow(p - 2) + 1
print(pow(pow(g, a, p), b, p) == pow(pow(g, b, p), a, p))  # True
```

### Điều nó không làm được

Giờ Alice có chung bí mật với *một ai đó*. Đó có phải Bob không? Eve kiểm soát Wi-Fi. Eve có thể tự trả lời Alice, giả làm Bob, và cùng lúc nói chuyện với Bob, giả làm Alice.

```mermaid
flowchart TD
  A["Alice"] <-->|"bí mật 1"| E["Eve"]
  E <-->|"bí mật 2"| B["Bob"]
```

Alice và Eve có chung một bí mật, Eve và Bob có chung một bí mật khác. Eve giải mã từng thông điệp, đọc, mã hóa lại rồi chuyển đi. Không ai nhận ra. Đây là **kẻ đứng giữa**, cũng là mẹo [tráo ổ khóa](#trust) lần trước.

Trao đổi khóa bảo vệ khỏi việc Eve nghe lén. Nó không bảo vệ khỏi việc Eve tham gia vào. Muốn vậy, Bob phải *ký* con số mình gửi, và Alice phải biết chữ ký của Bob. Đó là lúc cần đến [chữ ký](#signatures) và [chứng chỉ](#certificate).

### Vứt bí mật đi

Giả sử hôm nay Eve ghi lại mọi thứ và năm sau đột nhập được vào máy của Bob. Khi đó Eve có đọc được bản ghi cũ không? Không, nếu Alice và Bob đã chọn bí mật mới chỉ cho cuộc trò chuyện này và xóa chúng ngay sau đó. Chẳng còn gì để đánh cắp. Tính chất này gọi là **bí mật chuyển tiếp** (forward secrecy). Trình duyệt của bạn làm vậy với mọi kết nối.

:::check
Đồng hồ 23, số khởi đầu 5. Bí mật của Alice là 2, của Bob là 3. Hai người có chung bí mật nào?
Bob gửi 10, như ở trên. Alice bình phương nó.
$10^2=100$ và $100\bmod23=8$. Kiểm tra: Alice gửi 2, và $2^3=8$.
8

:::exercise
Alice, Bob và Carol muốn một bí mật chung cho cả ba. Có mở rộng ý tưởng này được không?
Hãy nhắm tới $g^{abc}$. Những giá trị nào được phép gửi công khai?
Được. Mỗi người gửi cho người kế tiếp $g$ nâng lên số mũ bí mật của mình. Mỗi người nâng số nhận được lên số mũ bí mật của mình rồi chuyển tiếp. Mỗi người lại nâng số vừa đến thêm một lần nữa. Giờ cả ba đều có $g^{abc}$. Eve chỉ thấy những lũy thừa chứa một hoặc hai trong ba bí mật.

## Lôgarit rời rạc | dlog | The discrete logarithm | Established

Eve đã thấy Alice gửi 18, trên đồng hồ 23 với số khởi đầu 5. Nếu tìm được số mũ thì Eve có bí mật. Vậy mọi thứ phụ thuộc vào một câu hỏi: tìm $x$ khi $5^x\bmod23=18$ khó đến mức nào?

Đây gọi là bài toán **lôgarit rời rạc**. Lôgarit hỏi về số mũ. "Rời rạc" nghĩa là ta đang ở trên đồng hồ chứ không phải trên một đường cong trơn.

### Vì sao không thể dò dần đến đích

Với số thông thường, câu hỏi này dễ. Lũy thừa nào của 2 bằng 1000? $2^9=512$ thì quá nhỏ, $2^{10}=1024$ thì hơi lớn, nên $x$ nằm ngay dưới 10. Quá nhỏ và quá lớn cho bạn biết phải đi hướng nào.

Trên đồng hồ thì không có sự giúp đỡ đó:

```lab
dlog
```

Mỗi chấm là một lũy thừa của 2 trên đồng hồ 101. Hãy dời $x$ đi 1 đơn vị và xem chấm cam nhảy. Đang ở độ cao 20 không cho bạn biết mình gần độ cao 21 đến đâu.

### Gặp nhau ở giữa

Vậy Eve phải thử hết mọi số mũ sao? Không, có một cách tiết kiệm khéo léo dùng được với mọi đồng hồ. Hãy tìm $x$ sao cho $5^x\bmod23=18$. Nó là một trong 22 khả năng.

**Bước nhỏ.** Eve viết ra năm lũy thừa đầu tiên của 5:

| Số mũ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Lũy thừa | 1 | 5 | 2 | 10 | 4 |

**Bước khổng lồ.** Giờ Eve bắt đầu từ 18 và mỗi lần lùi lại năm số mũ. Lùi năm nghĩa là chia cho $5^5\bmod23=20$. [Chia cho 20 là nhân với 15](#inverses), vì $20\cdot15=300=13\cdot23+1$.

- 18 không có trong bảng. Lùi năm: $18\cdot15=270$, còn dư 17.
- 17 không có trong bảng. Lùi năm: $17\cdot15=255$, còn dư 2.
- 2 có trong bảng, ở số mũ 2.

Vậy sau hai bước khổng lồ lùi lại, Eve đứng ở số mũ 2. Số mũ ban đầu là $2\cdot5+2=12$. Eve tìm ra nó với 5 bước nhỏ và 2 bước khổng lồ, thay vì đến 22 lần thử.

:::theorem Bước nhỏ, bước khổng lồ
Trên một đồng hồ mà các lũy thừa nhận $n$ giá trị khác nhau, có thể tìm số mũ trong khoảng $2\sqrt n$ bước, với một bảng gồm $\sqrt n$ mục.

:::proof
Gọi $m$ là $\sqrt n$ làm tròn lên. Mọi số mũ từ 0 đến $n-1$ đều viết được thành $i\cdot m+j$, với $i$ và $j$ nhỏ hơn $m$. Bảng chứa mọi $j$. Lùi $i$ bước khổng lồ từ đích thì đến lũy thừa có số mũ $j$, và nó có trong bảng. Vậy cần nhiều nhất $m$ mục và $m$ bước khổng lồ.

```python
from math import isqrt

def dlog(g, h, p):
    m = isqrt(p) + 1
    table = {pow(g, j, p): j for j in range(m)}
    step = pow(g, -m, p)
    for i in range(m):
        if h in table:
            return i * m + table[h]
        h = h * step % p

print(dlog(5, 18, 23))  # 12
print(dlog(5, pow(5, 123456, 1000003), 1000003))  # 123456
```

Căn bậc hai giúp rất nhiều, nhưng chưa đủ. Với $2^{256}$ khả năng thì vẫn còn $2^{128}$ bước, và [chừng đó là ngoài tầm với](#complexity). Vì vậy ở đây một khóa 256 bit cho nhiều nhất 128 bit an toàn.

### Chọn đồng hồ nào cũng quan trọng

Với lũy thừa modulo một số nguyên tố, còn có những cách tấn công tốt hơn nữa. Chúng có họ hàng với các phương pháp [tách một số thành số nguyên tố](#factoring). Để chặn chúng, số nguyên tố cần khoảng 3072 bit, hơn 900 chữ số.

Điều này dẫn đến một câu hỏi mới vào những năm 1980. Trao đổi khóa chỉ cần một thứ có thể kết hợp với nhau và không có đường tắt để quay lại. Có nhất thiết phải là đồng hồ không? Có một cấu trúc khác, gồm các điểm trên một đường cong, mà chưa ai công bố được cách tấn công nào tốt hơn căn bậc hai. Ở đó, 256 bit là đủ. Ta sẽ sớm làm quen với những [đường cong elliptic](#curves) này.

:::claim Đang được xem xét
Tháng 12 năm 2026 có những thông báo rằng người ta đã tìm thấy điểm yếu trong một số mật mã được dùng rộng rãi. Chi tiết không được công bố. Báo chí nhắc đến đường cong elliptic 256 bit, và chưa có nguồn chính thức nào xác nhận. Bài [Tháng 12 năm 2026](#december) tập hợp những gì đã biết.

:::check
Một đồng hồ có khoảng $10^{12}$ lũy thừa khác nhau. Bảng bước nhỏ cần khoảng bao nhiêu mục?
Lấy căn bậc hai.
$\sqrt{10^{12}}=10^6$, tức là một triệu.
1000000|10^6

:::exercise
Giả sử các lũy thừa trên một đồng hồ nào đó lặp lại sau $30030=2\cdot3\cdot5\cdot7\cdot11\cdot13$ bước. Vì sao đó là lựa chọn tồi cho Alice, ngay cả khi so với các đồng hồ khác cùng cỡ?
[Định lý số dư Trung Hoa](#crt) dựng lại một số từ các số dư của nó.
Eve có thể tìm riêng số dư của $x$ modulo 2, modulo 3, modulo 5, v.v. Mỗi lần chỉ là một cuộc tìm kiếm tí hon với nhiều nhất 13 lần thử. Sau đó Eve ghép các số dư lại. Vậy độ khó chỉ phụ thuộc vào thừa số nguyên tố lớn nhất. Vì thế các hệ thống thật chọn số bước có một thừa số nguyên tố rất lớn.

## RSA | rsa | RSA | Proved here

Ở chặng 3, Bob có một ổ khóa kỳ lạ. Bob cho mọi người biết các số 3 và 33. Ai cũng khóa được thông điệp bằng chúng, và chỉ Bob mở được, bằng số bí mật 7. Giờ ta có đủ mọi thứ để tự làm một ổ khóa như vậy.

Nó tên là **RSA**, theo tên Ron Rivest, Adi Shamir và Leonard Adleman, những người công bố nó năm 1977. Suốt nhiều thập kỷ, nó bảo vệ phần lớn internet.

### Chế tạo ổ khóa

Bob làm việc này một lần, trên máy của mình.

1. Bob chọn hai số nguyên tố: 3 và 11.
2. Bob nhân chúng: $n=3\cdot11=33$. Đây là chiếc đồng hồ.
3. Bob tính $\varphi=(3-1)\cdot(11-1)=20$. Lũy thừa trên đồng hồ 33 [lặp lại sau 20 bước](#fermat).
4. Bob chọn một số mũ công khai không có thừa số chung với 20: $e=3$.
5. Bob tìm số mũ bí mật $d$ tương ứng. Nó phải thỏa $3\cdot d\equiv1$ trên đồng hồ 20. Vì $3\cdot7=21$ nên $d=7$. Với số lớn, [thuật toán Euclid](#inverses) tìm ra nó.

Bob công bố $n=33$ và $e=3$. Đó là **khóa công khai**. Bob giữ lại $d=7$. Đó là **khóa riêng**. Hai số nguyên tố cũng được giữ bí mật.

$$\text{khóa: }c=m^e\bmod n$$

$$\text{mở: }m=c^d\bmod n$$

```lab
rsa
```

Hãy thử thí nghiệm với các số nguyên tố khác. Đọc bảng từ trên xuống dưới: mỗi dòng là một trong các bước ở trên. Hàng "e·d mod φ" luôn phải là 1.

### Vì sao nó mở ra được

Khóa rồi mở nghĩa là nâng thông điệp lên lũy thừa $e\cdot d$. Trong ví dụ của ta, đó là $m^{21}$. 20 bước đầu đi trọn một vòng và về lại 1. Còn một bước, và đó chính là $m$.

:::theorem
Với mọi thông điệp $m$ từ 0 đến $n-1$, khóa rồi mở sẽ cho lại $m$.

:::proof
Ta có $ed=1+k(p-1)(q-1)$ với một số nguyên $k$ nào đó. Trước hết xét đồng hồ $p$. Nếu $p$ không chia hết $m$, [Fermat](#fermat) cho biết $m^{p-1}\equiv1$, nên $m^{ed}=m\cdot(m^{p-1})^{k(q-1)}\equiv m$. Nếu $p$ chia hết $m$ thì hai vế đều là 0. Trên đồng hồ $q$ cũng vậy. Theo [định lý số dư Trung Hoa](#crt), hai số khớp nhau trên cả hai đồng hồ thì khớp nhau trên đồng hồ $pq$.

### Độ an toàn đến từ đâu

Eve biết 33 và 3. Để tìm 7, Eve cần 20. Để tìm 20, Eve cần 3 và 11. Vậy Eve phải tách 33 thành các số nguyên tố. Với 33, bạn vừa làm việc đó trong đầu. Với $n$ thật dài 617 chữ số thì [không ai làm được](#factoring).

Liệu có con đường nào khác, không cần các số nguyên tố? Chưa ai tìm ra, và cũng chưa ai chứng minh được là không có. Tình hình thực sự là như vậy.

| Độ dài của $n$ theo bit | Tương đương | Sử dụng |
|---|---|---|
| 1024 | khoảng 80 bit | Không dùng nữa |
| 2048 | khoảng 112 bit | Mức tối thiểu hiện nay |
| 3072 | khoảng 128 bit | Tốt cho khóa mới |
| 4096 | khoảng 150 bit | Cho những khóa sống lâu |

Một [máy tính lượng tử](#shor) lớn sẽ tách được tất cả các số này. Đó là lý do có những chặng cuối của khóa học.

### Một ví dụ với số lớn hơn một chút

Ví dụ này có trong nhiều sách giáo khoa. Thường người ta dùng $e=65537$, vì nó là số nguyên tố và tính nhanh. Ở đây là 17.

```python
p, q, e = 61, 53, 17
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
print(n, phi, d)  # 3233 3120 2753
c = pow(65, e, n)
print(c, pow(c, d, n))  # 2790 65
```

Dạng đơn giản này vẫn còn những lỗ hổng. [Bài sau](#rsa-practice) sẽ chỉ ra chúng và bịt chúng lại.

:::check
Bob chọn các số nguyên tố 5 và 11, và $e=3$. $d$ bằng bao nhiêu?
$\varphi=4\cdot10=40$. Bội nào của 3 chia cho 40 thì dư 1?
$3\cdot27=81=2\cdot40+1$, nên $d=27$.
27

:::exercise
Một công ty cấp cho hai nhân viên những khóa có cùng $n$ nhưng khác $e$ và $d$. Họ nói làm vậy cho đỡ tốn thời gian. Vì sao đây là thảm họa?
Mỗi nhân viên biết gì về $n$?
Ai biết một cặp $e$ và $d$ khớp nhau thì biết rằng $ed-1$ là bội của $\varphi$. Từ đó tìm ra các số nguyên tố rất nhanh. Vậy mỗi nhân viên tính được khóa riêng của người kia. Mỗi khóa phải có các số nguyên tố riêng.

## RSA trong thực tế | rsa-practice | RSA in practice | Standard

Bob tự hào về ổ khóa của mình và dùng nó đúng như trong bài trước. Dạng này gọi là **RSA sách giáo khoa**. Trong bài này, Eve mở thông điệp của Bob theo bốn cách mà không hề tách $n$. Sau đó ta sẽ sửa nó.

### Bốn lỗ hổng

**1. Đoán rồi so.** Alice trả lời một câu hỏi bằng "có" hoặc "không" và khóa câu trả lời bằng khóa công khai của Bob. Eve cũng có khóa công khai đó. Eve tự khóa chữ "có", tự khóa chữ "không", rồi xem cái nào khớp. Cùng đầu vào luôn cho cùng đầu ra, mà như thế thì [không bao giờ đủ tốt](#models).

**2. Thông điệp nhỏ.** Giả sử $n=3233$, $e=3$, và thông điệp là 10. Khi đó $10^3=1000$, nhỏ hơn 3233. Đồng hồ chưa quay hết một vòng. Eve thấy 1000 và chỉ cần lấy căn bậc ba thông thường. Kích thước nào cũng vậy, miễn là thông điệp đủ ngắn:

```python
def cube_root(n):
    lo, hi = 0, 1 << (n.bit_length() // 3 + 2)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid ** 3 <= n else (lo, mid - 1)
    return lo

n = (2**521 - 1) * (2**607 - 1)
m = int.from_bytes(b"PIN 4719", "big")
c = pow(m, 3, n)
print(cube_root(c).to_bytes(8, "big"))  # b'PIN 4719'
```

**3. Tính toán với thông điệp đã khóa.** Lấy ổ khóa 3 và 33. Alice gửi mức giá 4, khóa lại thành 31. Eve muốn nhân đôi nó. Eve khóa số 2, được 8, rồi nhân: $8\cdot31=248$, trên đồng hồ 33 còn dư 17. Bob mở 17 và đọc được 8. Eve đã nhân đôi mức giá mà chưa hề nhìn thấy nó.

$$\text{khóa}(m_1)\cdot\text{khóa}(m_2)\equiv\text{khóa}(m_1m_2)$$

**4. Cùng một thông điệp gửi cho ba người.** Với $e=3$, Eve có $m^3$ trên ba đồng hồ khác nhau. [Định lý số dư Trung Hoa](#crt) biến chúng thành số thông thường $m^3$, và lỗ hổng 2 lo nốt phần còn lại.

### Cách sửa: phần đệm

Cả bốn lỗ hổng có chung một nguyên nhân: thông điệp đi thẳng vào công thức mà không có gì che chắn. Vậy hãy gói nó lại trước. Một công thức cố định thêm vào các byte ngẫu nhiên mới và một cấu trúc mà Bob kiểm tra được sau khi mở. Đây gọi là **phần đệm** (padding).

- Nhờ sự ngẫu nhiên, mỗi lần chữ "có" trông một khác. Lỗ hổng 1 và 4 được bịt.
- Thông điệp đã gói luôn có kích thước đầy đủ. Lỗ hổng 2 được bịt.
- Sau phép tính của Eve, cấu trúc bị hỏng. Bob nhận ra và từ chối. Lỗ hổng 3 được bịt.

Công thức tốt để mã hóa tên là **OAEP**, còn để ký là **PSS**.

```python
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes

key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
oaep = padding.OAEP(padding.MGF1(hashes.SHA256()), hashes.SHA256(), None)
c1 = key.public_key().encrypt(b"hello", oaep)
c2 = key.public_key().encrypt(b"hello", oaep)
print(c1 == c2, key.decrypt(c1, oaep), len(c1))  # False b'hello' 256
```

### Khi chính cách sửa cũng có lỗ hổng

Một công thức cũ hơn tên là **PKCS#1 v1.5**. Thông điệp đã gói bắt đầu bằng các byte `00 02`. Năm 1998, Daniel Bleichenbacher nhận thấy nhiều máy chủ trả lời khác đi khi các byte này sai. Đó là một câu trả lời có-hay-không nho nhỏ về bí mật. Với khoảng một triệu câu hỏi được tính toán khéo léo, ông giải mã được một thông điệp đã ghi lại.

Đây cũng là sai lầm của [padding oracle](#modes): máy chủ nói quá nhiều về chỗ bị sai. Hai mươi năm sau, người ta vẫn còn tìm thấy các biến thể của kiểu tấn công này. Khi mã hóa, hãy tránh công thức cũ này. Với chữ ký, bạn vẫn thấy nó trong nhiều chứng chỉ, và ở đó thì chấp nhận được.

### Ngày nay RSA dùng để làm gì

RSA chậm, và RSA-2048 với OAEP chỉ chứa được 190 byte. Vì vậy không ai mã hóa một bức ảnh bằng nó. Người ta mã hóa một [khóa AES](#aead), rồi AES mã hóa bức ảnh.

Các trình duyệt hiện đại không còn dùng RSA để mã hóa nữa. Nếu ai đó đánh cắp khóa riêng của Bob, kẻ đó mở được mọi thông điệp đã ghi lại trong quá khứ. [Diffie–Hellman với bí mật dùng xong vứt](#keyexchange) không gặp vấn đề đó. RSA vẫn sống trong các chữ ký.

:::check
Mọi kết quả RSA là một số trên đồng hồ $n$. Chữ ký với RSA-3072 dài bao nhiêu byte?
Tám bit là một byte.
$3072/8=384$.
384

:::exercise
Bob chịu mở cho Eve mọi thông điệp đã khóa, trừ cái Eve muốn có là $c$. Với RSA sách giáo khoa, Eve vẫn lấy được nó bằng cách nào?
Dùng lỗ hổng 3 để ngụy trang $c$.
Eve chọn một số $r$, khóa nó rồi nhân vào $c$. Kết quả trông như một thông điệp khác, nên Bob mở ra và cho Eve biết $m\cdot r$. Eve [chia cho $r$](#inverses) trên đồng hồ là có $m$. Với OAEP, Bob sẽ từ chối thông điệp ngụy trang vì cấu trúc của nó bị hỏng.

## Chữ ký số | signatures | Digital signatures | Standard

Alice muốn cài ứng dụng của Bob. Làm sao Alice biết tệp đó thật sự đến từ Bob? [MAC](#macs) không giúp được: khi đó Bob phải có khóa chung với từng khách hàng, và mỗi khách hàng có thể giả mạo thông điệp. Ta cần một thứ mà **chỉ Bob tạo ra được và ai cũng kiểm tra được**.

Trên giấy, đó là chữ ký. Nhưng chữ ký trên giấy có thể bị chép từ văn bản này sang văn bản khác. Chữ ký số phải phụ thuộc vào văn bản.

### Xoay ngược ổ khóa

Với ổ khóa của Bob, ai cũng khóa được bằng 3, và chỉ Bob mở được bằng 7. Hãy để Bob dùng số 7 *trước*.

Giả sử [dấu vân tay](#hashes) của ứng dụng là 4. Bob tính $4^7\bmod33=16$ và công bố số 16 bên cạnh ứng dụng. Alice lấy 16 và tính $16^3\bmod33=4$, dùng số 3 công khai. Alice cũng tính dấu vân tay của tệp mình nhận được. Nó cũng là 4. Hai số khớp nhau.

Alice biết được gì? Chỉ người biết số 7 mới tạo ra được số 16. Và nếu Eve sửa tệp thì dấu vân tay của nó không còn là 4.

:::definition Chữ ký số
Người ký tính một giá trị $\sigma$ (đọc là "sigma") từ thông điệp và **khóa riêng**. Ai cũng dùng được **khóa công khai** để kiểm tra xem thông điệp và chữ ký có thuộc về nhau không. Không có khóa riêng thì không ai tạo được chữ ký hợp lệ cho một thông điệp mới.

Ký dấu vân tay thay vì ký cả tệp giúp chữ ký luôn ngắn, dù tệp lớn thế nào. Nó cũng khiến hàm băm trở thành một phần của độ an toàn: nếu hai văn bản có cùng dấu vân tay thì chữ ký cho văn bản này cũng hợp lệ với văn bản kia. Vụ giả mạo với [MD5](#hashes) đã diễn ra như vậy.

### Những cái tên bạn sẽ gặp

| Tên | Làm từ gì | Kích thước theo byte |
|---|---|---|
| RSA | Tách thành số nguyên tố | 256 trở lên |
| ECDSA | [Đường cong elliptic](#curves) | khoảng 64 đến 96 |
| Ed25519 | Đường cong elliptic | 64 |
| ML-DSA | [Lưới](#mldsa), an toàn trước máy tính lượng tử | 2.420 trở lên |
| SLH-DSA | [Hàm băm](#hashsignatures), an toàn trước máy tính lượng tử | 7.856 trở lên |

### Một con số lặp lại đã làm lộ PlayStation 3 như thế nào

ECDSA cần một số ngẫu nhiên bí mật mới $k$ cho mỗi chữ ký. Năm 2010, các hacker nhận ra Sony luôn dùng cùng một số. Từ đó họ tính ra khóa riêng của Sony và ký được bất kỳ trò chơi nào họ thích.

Bạn có thể theo dõi việc này với số nhỏ trên đồng hồ 23. Khóa riêng là $x$. Chữ ký của dấu vân tay $z$ gồm $r$, chỉ phụ thuộc vào $k$, và

$$s=\frac{z+r\cdot x}{k}.$$

Sony ký hai thông điệp với cùng $k$. Ở đây cả hai lần đều có $r=3$:

- Dấu vân tay 4 nhận $s_1=5$, nghĩa là $5k=4+3x$.
- Dấu vân tay 10 nhận $s_2=20$, nghĩa là $20k=10+3x$.

Lấy dòng thứ hai trừ dòng thứ nhất. Phần $3x$ biến mất: $15k=6$. Trên đồng hồ 23, điều đó cho $k=5$, vì $15\cdot5=75=3\cdot23+6$. Thay vào dòng thứ nhất: $25=4+3x$, nên $x=7$. Khóa riêng đã lộ, và chỉ cần đại số ở trường.

:::warning
Số $k$ lần nào cũng phải mới và không đoán được. Ed25519 tránh cái bẫy này bằng cách tính $k$ từ khóa riêng và thông điệp. Khi đó các thông điệp khác nhau tự động nhận các giá trị khác nhau.

Cũng việc đó bằng mã lệnh, với đồng hồ lớn hơn:

```python
n, x, k, r = 7919, 1234, 555, 42  # toy values, n is prime
z1, z2 = 1000, 2000
s1 = pow(k, -1, n) * (z1 + r * x) % n
s2 = pow(k, -1, n) * (z2 + r * x) % n
k2 = (z1 - z2) * pow(s1 - s2, -1, n) % n
print(k2, (s1 * k2 - z1) * pow(r, -1, n) % n)  # 555 1234
```

### Câu hỏi còn lại

Alice kiểm tra chữ ký bằng khóa công khai của Bob. Alice lấy khóa đó ở đâu? Nếu nó đến từ cùng trang web với ứng dụng thì Eve có thể đã thay cả hai. Ta cứ gặp lại câu hỏi này mãi. Câu trả lời, [chứng chỉ](#certificate), cũng là một chữ ký: một bên thứ ba ký vào câu "khóa công khai này thuộc về Bob".

:::check
Bob ký dấu vân tay 2 bằng số 7 của mình trên đồng hồ 33. Chữ ký là gì?
$2^7=128$.
$128-3\cdot33=29$. Kiểm tra: $29^3\bmod33=2$.
29

:::exercise
Bạn thường đọc thấy "ký là mã hóa bằng khóa riêng". Câu đó sai ở đâu?
Mã hóa nhằm mục đích gì? Và mọi phương pháp ký có giống RSA không?
Mã hóa che giấu một thứ. Chữ ký không che giấu gì, vì ai cũng kiểm tra được nó. Câu nói này bắt nguồn từ RSA sách giáo khoa, nơi hai công thức tình cờ giống nhau. ECDSA, Ed25519 và ML-DSA hoàn toàn không có mã hóa. Nói đúng hơn: chữ ký cho thấy chủ nhân của khóa riêng đã chấp thuận chính xác thông điệp này.

## Đường cong elliptic | curves | Elliptic curves | Established

Diffie–Hellman cần một thứ làm thì dễ và hoàn tác thì khó. Trên đồng hồ, nó cần những con số 3072 bit. Như vậy là chậm, nhất là trên một con chip thẻ nhỏ. Có cấu trúc nào mà những con số ngắn hơn đã đủ không?

Có, và nó đến từ một góc bất ngờ: kẻ đường thẳng cắt qua một đường cong.

### Một trò chơi với đường thẳng

Lấy mọi điểm thỏa $y^2=x^3-x+1$. Ví dụ $(1,1)$, vì $1^3-1+1=1=1^2$. Và $(3,5)$, vì $27-3+1=25=5^2$.

Đây là luật chơi. Để "cộng" hai điểm $P$ và $Q$:

1. Kẻ đường thẳng qua $P$ và $Q$.
2. Nó gặp đường cong ở đúng một điểm nữa.
3. Lấy đối xứng điểm đó qua trục ngang. Kết quả gọi là $P+Q$.

Hãy làm với $(1,1)$ và $(3,5)$. Đường thẳng đi lên 4 trong khi sang phải 2, nên hệ số góc là 2. Nó là $y=2x-1$. Nó gặp lại đường cong tại $(0,-1)$. Kiểm tra: $-1=2\cdot0-1$, và $(-1)^2=1=0-0+1$. Lấy đối xứng, ta được $(0,1)$. Vậy $(1,1)+(3,5)=(0,1)$.

Việc này không liên quan gì đến cộng các tọa độ. Nó chỉ được gọi là phép cộng vì tuân theo cùng những quy tắc: thứ tự không quan trọng, và cách đặt ngoặc cũng không quan trọng.

```lab
curvereal
```

Thí nghiệm cho thấy một đường cong tương tự. Hãy di chuyển P và Q rồi nhìn theo đường thẳng. Khi hai điểm có cùng $x$, đường thẳng chỉ vừa chạm đường cong tại đó. Đó là cách cộng một điểm với chính nó: $P+P=2P$.

Nếu đường thẳng nằm dọc thì sao? Khi đó không có điểm thứ ba. Cho trường hợp này, người ta thêm một điểm đặc biệt $O$, "ở vô cực". Nó đóng vai trò của số 0.

### Các công thức

Bạn không cần phải vẽ. Có thể tính ra điểm mới. Với hệ số góc $s=\frac{y_Q-y_P}{x_Q-x_P}$:

$$x_{\text{mới}}=s^2-x_P-x_Q$$

$$y_{\text{mới}}=s\,(x_P-x_{\text{mới}})-y_P$$

Trong ví dụ: $x=4-1-3=0$ và $y=2\cdot(1-0)-1=1$. Để nhân đôi một điểm của đường cong $y^2=x^3+ax+b$, hệ số góc là $s=\frac{3x_P^2+a}{2y_P}$.

:::definition Đường cong elliptic
Mọi điểm $(x,y)$ thỏa $y^2=x^3+ax+b$, cùng với điểm $O$. Các số $a$ và $b$ phải được chọn sao cho đường cong không có góc nhọn và không tự cắt, tức là $4a^3+27b^2\ne0$.

### Bây giờ lên đồng hồ

Máy tính không thích số thập phân. Vì vậy ta dùng cùng các công thức đó trên đồng hồ 17. [Chia trên đồng hồ](#inverses) là việc ta đã biết làm. Đường cong trơn biến thành những chấm rải rác, và không ai còn kẻ được đường thẳng ở đó. Các công thức thì vẫn dùng được.

Ta lấy đường cong $y^2=x^3+2x+2$ và điểm $G=(5,1)$. Hãy nhân đôi nó:

- Hệ số góc: $\frac{3\cdot25+2}{2}=\frac{77}{2}$. Trên đồng hồ 17, 77 là 9, và chia cho 2 là nhân với 9. Ta được $81$, nên $s=13$.
- $x=169-10=159$, còn dư 6.
- $y=13\cdot(5-6)-1=-14$, còn dư 3.

Vậy $2G=(6,3)$.

```lab
curve
```

Hãy tăng $k$ từng đơn vị và xem $k\cdot G$ rơi vào đâu. Đây là cùng một cảnh tượng như với [lôgarit rời rạc](#dlog): đi xuôi thì dễ, và không ai nhìn một chấm mà biết được $k$ nào dẫn đến nó. Sau 19 bước, bạn đến $O$, và hành trình bắt đầu lại.

### Xuôi thì nhanh, ngược thì chậm

Với $k$ khổng lồ, không ai cộng $G$ từng bước một. Người ta nhân đôi: $G,2G,4G,8G$, cứ thế tiếp tục, rồi cộng những điểm cần dùng. Đây là mẹo trong bài [lũy thừa nhanh](#powers). Một $k$ dài 256 bit cần khoảng 256 lần nhân đôi.

```python
def add(P, Q, a, p):
    if P is None: return Q
    if Q is None: return P
    if P[0] == Q[0] and (P[1] + Q[1]) % p == 0: return None
    if P == Q: s = (3 * P[0] ** 2 + a) * pow(2 * P[1], -1, p)
    else: s = (Q[1] - P[1]) * pow(Q[0] - P[0], -1, p)
    x = (s * s - P[0] - Q[0]) % p
    return x, (s * (P[0] - x) - P[1]) % p

def mul(k, P, a, p):
    R = None
    while k:
        if k & 1: R = add(R, P, a, p)
        P, k = add(P, P, a, p), k >> 1
    return R

print(mul(2, (5, 1), 2, 17))  # (6, 3)
print(mul(10, (5, 1), 2, 17))  # (7, 11)
print(mul(19, (5, 1), 2, 17))  # None
```

`None` là điểm $O$.

Đi ngược lại, với những đường cong được chọn kỹ, chưa ai công bố phương pháp nào tốt hơn [bước nhỏ và bước khổng lồ](#dlog). Vì vậy ở đây 256 bit làm được việc mà trên đồng hồ cần 3072 bit.

:::check
Lấy đối xứng một điểm thì $y$ thành $-y$. Ảnh đối xứng của $G=(5,1)$ là $18G$. $y$ của nó trên đồng hồ 17 bằng bao nhiêu?
$-1$ là số nào trên đồng hồ 17?
$-1$ cũng là 16, nên $18G=(5,16)$. Cộng thêm $G$ một lần nữa thì được $O$.
16

:::exercise
Vì sao $18G$ phải là ảnh đối xứng của $G$?
Dùng $19G=O$.
$18G+G=19G=O$. Vậy đường thẳng qua $18G$ và $G$ không có điểm thứ ba, nghĩa là nó nằm dọc. Hai điểm trên một đường thẳng dọc có cùng $x$ và $y$ đối nhau.

## Các đường cong đang dùng | curve-crypto | Curves in use | Current

Bây giờ ta đem trò chơi với các điểm ra dùng. Sau bài này, những cái tên như P-256, X25519 hay `secp384r1` trong một kết nối hoặc chứng chỉ sẽ có ý nghĩa với bạn.

### Diffie–Hellman với các điểm

Ai cũng biết đường cong và điểm khởi đầu $G$. Ta lấy đường cong nhỏ trong bài trước, nơi hành trình quay lại sau 19 bước.

- Alice bí mật chọn 2 và gửi điểm $2G=(6,3)$.
- Bob bí mật chọn 5 và gửi điểm $5G$.
- Alice nhân đôi thứ mình nhận được: $2\cdot5G=10G$.
- Bob nhân năm thứ mình nhận được: $5\cdot2G=10G$.

Cả hai đều có $10G=(7,11)$. Eve thấy $2G$ và $5G$ và phải tìm ra số 2 hoặc số 5. Đây là **ECDH**, Diffie–Hellman trên đường cong elliptic. Rất có thể trình duyệt của bạn đã dùng nó để tải trang này.

:::definition Khóa trên đường cong
**Khóa riêng** là một số $k$. **Khóa công khai** là điểm $k\cdot G$.

### Những cái tên

Một đường cong được xác định bởi đồng hồ của nó và các số $a$, $b$. Không ai tự chọn chúng. Có một danh sách ngắn những đường cong đã được thử thách:

| Tên | Số bit | Bạn gặp nó ở đâu |
|---|---|---|
| P-256 | 256 | Chứng chỉ, passkey, web |
| P-384 | 384 | Chứng chỉ, cơ quan nhà nước |
| P-521 | 521 | Hiếm khi |
| X25519, Ed25519 | 255 | Web, SSH, WireGuard, Signal |
| X448, Ed448 | 448 | Hiếm khi |
| secp256k1 | 256 | Bitcoin, Ethereum |
| brainpool | 256 đến 512 | Thẻ căn cước châu Âu |

Có hai điều hay gây nhầm lẫn. Thứ nhất, một số đường cong có vài tên. P-256 còn gọi là `secp256r1` và `prime256v1`. P-384 còn gọi là `secp384r1`. Thứ hai, X25519 và Ed25519 là họ hàng gần nhưng làm việc khác nhau: **X** trao đổi khóa, **Ed** ký.

```bash
openssl ecparam -name secp384r1 -genkey -noout -out key.pem
openssl pkey -in key.pem -noout -text | head -1
```

Lệnh thứ nhất tạo một khóa riêng trên P-384 và ghi vào tệp. Lệnh thứ hai cho biết tệp đó chứa loại khóa gì.

### Ngắn hơn bao nhiêu?

Theo ước tính thông thường cho máy tính ngày nay, ba thứ này khó phá xấp xỉ nhau:

$$\begin{gathered}\text{RSA 3072 bit}\\\approx\text{đường cong 256 bit}\\\approx\text{AES 128 bit}\end{gathered}$$

Trước [máy tính lượng tử](#shor), điều này không giúp được gì. Các đường cong cũng sẽ đổ, thậm chí sớm hơn một chút, vì con số nhỏ hơn.

### Hai câu chuyện nên nhớ

**Điểm sai.** Một máy chủ nhận một điểm rồi tính toán với khóa riêng của mình. Nếu Eve gửi một điểm hoàn toàn không nằm trên đường cong thì sao? Khi đó phép tính diễn ra trên một đường cong khác, yếu, và câu trả lời làm lộ một chút về khóa. Sau đủ nhiều câu trả lời, Eve có tất cả. Vì vậy chương trình phải kiểm tra mọi điểm nhận được. X25519 được thiết kế để đa số sai lầm kiểu này không gây hại.

**Bộ sinh có cửa hậu.** Năm 2006, một [bộ sinh số ngẫu nhiên](#randomness) tên Dual_EC_DRBG trở thành tiêu chuẩn Mỹ. Nó dùng hai điểm cố định. Ai biết hai điểm này liên hệ với nhau thế nào thì đoán trước được mọi đầu ra của nó, và không ai chịu nói các điểm đó từ đâu ra. Năm 2013, các tài liệu làm tăng nghi ngờ rằng NSA đã tính trước đúng điều đó. Năm 2014, tiêu chuẩn này bị rút lại. Từ đó, người ta luôn hỏi các hằng số của một phương pháp đến từ đâu.

:::claim P-256 đang bị loại dần ở các tổ chức cấp chứng chỉ
Tháng 12 năm 2026, Google thông báo rằng Chrome dự định ngừng tin các khóa P-256 của tổ chức cấp chứng chỉ từ ngày 15 tháng 3 năm 2027. Việc này liên quan đến khóa của các tổ chức đó, không đương nhiên liên quan đến khóa trang web của bạn hay việc trao đổi khóa. Bài [Tháng 12 năm 2026](#december) giải thích bối cảnh và cách kiểm tra. Bài [Nên chọn gì](#choose) đưa ra khuyến nghị cho từng mục đích.

:::check
Trên đường cong nhỏ, hành trình lặp lại sau 19 bước. Bí mật của Alice là 7, của Bob là 4. Hai người có chung $k\cdot G$. $k$ bằng bao nhiêu, viết dưới dạng số nhỏ hơn 19?
$7\cdot4=28$.
$28-19=9$, nên điểm đó là $9G$.
9

:::exercise
Một đồng nghiệp nói: "P-521 chắc là gõ nhầm. Ý họ hẳn là P-512." Bạn trả lời thế nào?
Hãy nhìn chiếc đồng hồ mà đường cong này dùng.
Tên đó đúng. Đồng hồ là $2^{521}-1$. Đó là một số nguyên tố, và là số mà máy tính tính toán rất nhanh vì nó nằm ngay dưới một lũy thừa của 2. Không có số nguyên tố nào tiện lợi như vậy với đúng 512 bit.

## Mã hóa lai | hybrid | Hybrid encryption | Established

Alice muốn gửi cho Bob một bộ phim 4 gigabyte. AES làm việc đó trong vài giây, nhưng cần khóa chung. RSA không cần khóa chung, nhưng chỉ chứa 190 byte và chậm. Cái này có đúng thứ cái kia thiếu. Vậy hãy dùng cả hai.

### Hộp trong hộp

1. Alice tạo một khóa AES ngẫu nhiên, chỉ dành cho bộ phim này.
2. Alice mã hóa bộ phim bằng khóa đó.
3. Alice khóa cái khóa AES nhỏ bằng khóa công khai của Bob.
4. Alice gửi cả hai: bộ phim lớn đã mã hóa và cái khóa nhỏ đã được khóa.

Bob mở cái khóa nhỏ bằng khóa riêng của mình, rồi mở bộ phim bằng khóa nhỏ.

```mermaid
flowchart TD
  K["Khóa AES ngẫu nhiên mới"] --> D["Mã hóa bộ phim bằng AES"]
  K --> E["Khóa nó bằng khóa công khai của Bob"]
  D --> S["Gửi cả hai cho Bob"]
  E --> S
  S --> O["Bob mở khóa nhỏ, rồi mở phim"]
```

Cách này gọi là **mã hóa lai**. Thư điện tử mã hóa, bản sao lưu mã hóa và lưu trữ đám mây hoạt động như vậy. Ngay cả một kết nối web cũng theo khuôn mẫu này.

### Ba người nhận, một bộ phim

Nếu bộ phim gửi cho Bob, Carol và Dan thì không cần mã hóa nó ba lần. Alice chỉ khóa cái khóa nhỏ ba lần, mỗi người một lần. Việc đó thêm vài trăm byte vào 4 gigabyte.

### Giao khóa như một phương pháp riêng

Bước 3 phổ biến đến mức nó có tên riêng.

:::definition Đóng gói khóa
Một **KEM** có hai thao tác. "Đóng gói" nhận một khóa công khai, trả về một khóa ngẫu nhiên mới $K$ cùng với một gói. "Mở gói" nhận gói đó và khóa riêng, trả về cùng $K$ ấy.

Diffie–Hellman cũng làm được việc này. Khóa công khai của Bob là $B=b\cdot G$. Alice chọn một bí mật mới $r$, chỉ cho thông điệp này. Gói là $r\cdot G$. Cả hai tính ra cùng một điểm:

$$r\cdot B=b\cdot(r\cdot G)$$

Từ điểm này, một bước [dẫn xuất khóa](#passwords) tạo ra khóa AES. Alice không cần có khóa riêng của mình. Đoạn mã làm đúng như vậy:

```python
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

def derive(shared, info):
    return HKDF(hashes.SHA256(), 32, None, info).derive(shared)

bob = X25519PrivateKey.generate()
r = X25519PrivateKey.generate()  # new for every message
info = r.public_key().public_bytes_raw() + bob.public_key().public_bytes_raw()
nonce = bytes(12)  # may be fixed only because each key is used once

box = ChaCha20Poly1305(derive(r.exchange(bob.public_key()), info)).encrypt(nonce, b"big film", None)
print(ChaCha20Poly1305(derive(bob.exchange(r.public_key()), info)).decrypt(nonce, box, None))  # b'big film'
```

Từ KEM đáng để biết, vì phương pháp mới chống được máy tính lượng tử, [ML-KEM](#mlkem), có đúng dạng này.

### Cùng một từ, nghĩa thứ hai

Bạn cũng sẽ đọc thấy "lai" với một nghĩa khác: dùng cùng lúc một phép trao đổi khóa **cũ và mới**, chẳng hạn X25519 cùng với ML-KEM. Khóa của cả hai được trộn lại. Mục đích ở đây không phải tốc độ mà là sự thận trọng. Kết nối vẫn an toàn chừng nào *một* trong hai còn đứng vững. Nếu bạn thấy `X25519MLKEM768` trong trình duyệt thì nó có nghĩa như vậy.

:::check
Một bộ phim 4 gigabyte được gửi cho 3 người nhận bằng mã hóa lai. Bản thân bộ phim được mã hóa bao nhiêu lần?
Mỗi người nhận cần riêng thứ gì?
Một lần. Chỉ cái khóa nhỏ được khóa ba lần.
1|một|mot|một lần|mot lan|once|one

:::exercise
Một dịch vụ đám mây mã hóa mỗi tệp bằng một khóa nhỏ riêng, và khóa tất cả các khóa nhỏ bằng một khóa chính. Giờ phải thay khóa chính. Việc đó tốn bao nhiêu công? Và nếu một khóa nhỏ bị đánh cắp thì sao?
Cái gì được mã hóa bằng khóa nào?
Để thay khóa chính, chỉ cần khóa lại các khóa nhỏ. Hàng terabyte tệp vẫn giữ nguyên. Nếu một khóa nhỏ bị đánh cắp thì cách đó không giúp được: phải mã hóa lại tệp của nó bằng khóa mới. Cách sắp xếp này gọi là [mã hóa phong bì](#envelope).
