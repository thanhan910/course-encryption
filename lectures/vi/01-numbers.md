# 1. Số nguyên tố và số dư | Vì sao có thể làm ổ khóa bằng các con số, và phần số học đằng sau

## Số nguyên tố là gì | primes | What is a prime? | Proved here

Alice đang ngồi trong quán cà phê và mua một cuốn sách ở cửa hàng trực tuyến của Bob. Số thẻ của Alice đi qua Wi-Fi của quán, mà Wi-Fi này thuộc về người khác. Trình duyệt hiện một ổ khóa, nghĩa là số thẻ được bảo vệ. Khóa học này giải thích ổ khóa đó thật ra là gì.

Có một loại ổ khóa nổi tiếng chỉ làm bằng các con số. Trước khi học lý thuyết, bạn hãy tự thử.

### Một câu đố chỉ dễ theo một chiều

Trước hết, hãy nhân $47\cdot53$. Dùng giấy bút thì mất khoảng một phút, và kết quả là 2491.

Bây giờ làm ngược lại. Số 3127 cũng là tích của hai số nguyên lớn hơn 1. Đó là hai số nào? Bạn phải thử 2, rồi 3, rồi 5, cứ thế cho đến khi gặp một số chia hết. Phải thử hàng chục lần mới tìm ra $53\cdot59$.

Đi xuôi chỉ mất một bước. Đi ngược phải mò mẫm. Với những số dài 600 chữ số, máy tính vẫn đi xuôi trong nháy mắt, nhưng chưa ai biết cách nào khả thi để đi ngược. Chính sự chênh lệch đó tạo nên ổ khóa: ai cũng bấm khóa được dễ dàng, còn muốn mở thì rất khó nếu không biết các số bí mật.

Các số dùng trong ổ khóa này là **số nguyên tố**. Vậy câu hỏi đầu tiên của ta là: số nguyên tố là gì?

### Số nào tách được?

Tách một số thành hai thừa số cũng giống như xếp chừng ấy viên gạch thành một hình chữ nhật đầy đủ. Lấy 12 viên gạch. Ta xếp được 3 hàng, mỗi hàng 4 viên, hoặc 2 hàng, mỗi hàng 6 viên. Lấy 13 viên thì không có hình chữ nhật nào ngoài một hàng dài.

```lab
tiles
```

Đặt số gạch là 12 rồi kéo số cột từ 1 đến 10. Các hàng màu xanh là hàng đầy, còn gạch màu cam là phần thừa. Với 2, 3, 4 và 6 cột thì không thừa viên nào. Bây giờ đặt số gạch là 13 rồi kéo số cột lần nữa. Lần nào cũng thừa, trừ khi chỉ có 1 cột.

Những viên gạch này cho ta thấy ba ý mà cả khóa học sẽ dùng:

- Số viên thừa gọi là **số dư**. Xếp 15 viên thành 4 cột, ta được 3 hàng đầy và thừa 3 viên, nên $15=3\cdot4+3$.
- Khi không thừa viên nào, ta nói số gạch **chia hết** cho số cột, và số cột là một **ước** của số gạch. Vậy 4 là ước của 12, còn 4 không phải ước của 13.
- Một số như 13, chỉ xếp được thành một hàng dài, là **số nguyên tố**.

:::definition Số nguyên tố và hợp số
**Số nguyên tố** là số nguyên lớn hơn 1 chỉ chia hết cho 1 và cho chính nó. Số nguyên lớn hơn 1 mà tách được thành các thừa số nhỏ hơn gọi là **hợp số**.

Các số nguyên tố đầu tiên là 2, 3, 5, 7, 11 và 13. Hãy cẩn thận với những số chỉ trông giống số nguyên tố: 91 trông rất giống, nhưng $91=7\cdot13$. Số 1 không phải số nguyên tố, cũng không phải hợp số. Người ta cố ý loại nó ra, và bài [Phân tích duy nhất](#factorization) sẽ cho thấy lý do.

### Hai ký hiệu ngắn

Các nhà toán học viết "là ước của" bằng một vạch đứng. Bạn sẽ gặp nó trong nhiều bài, nên đây là cách đọc.

| Viết | Đọc | Đúng vì |
|---|---|---|
| $3\mid12$ | "3 là ước của 12" | $12=4\cdot3$, không thừa gì |
| $3\nmid13$ | "3 không là ước của 13" | $13=4\cdot3+1$, thừa một |

### Tìm mọi số nguyên tố nhỏ

Để kiểm tra một số, ta có thể thử mọi ước có thể có. Để tìm nhiều số nguyên tố, có một cách gọn hơn, đã hơn 2.000 năm tuổi, gọi là **sàng Eratosthenes**. Viết các số từ 2 đến 100.

1. Số đầu tiên, 2, là số nguyên tố. Gạch mọi bội lớn hơn của nó: 4, 6, 8, v.v. Chúng chia hết cho 2 nên không phải số nguyên tố.
2. Số tiếp theo chưa bị gạch là 3. Gạch các bội lớn hơn của nó.
3. Làm tương tự với 5, rồi với 7.

```lab
sieve
```

Kéo thanh trượt từng nấc và xem các bội biến mất. Sau số 7 là dừng được: mọi số còn lại đều là số nguyên tố.

Vì sao chỉ cần đến 7? Giả sử một số không quá 100 tách được thành hai thừa số. Nếu cả hai thừa số đều lớn hơn 10 thì tích của chúng lớn hơn $10\cdot10=100$. Vậy ít nhất một thừa số không quá 10, và khi đó số ban đầu chia hết cho 2, 3, 5 hoặc 7. Ta đã gạch nó rồi.

Lập luận này đúng cho mọi số: **nếu một số có ước khác 1 và chính nó, thì nó có một ước như vậy không vượt quá căn bậc hai của nó.** Muốn kiểm tra 221, bạn chỉ cần thử các số nguyên tố nhỏ hơn 15, vì $15\cdot15=225$ đã quá lớn.

Chương trình này gạch số theo đúng cách trên.

```python
def primes_up_to(n):
    is_prime = [False, False] + [True] * (n - 1)
    for p in range(2, int(n ** 0.5) + 1):
        if is_prime[p]:
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
    return [i for i, ok in enumerate(is_prime) if ok]

print(len(primes_up_to(100)))  # 25
print(primes_up_to(30))  # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

### Có khi nào hết số nguyên tố không?

Mỗi ổ khóa mới cần hai số nguyên tố mới. Nếu chỉ có vài số nguyên tố lớn, kẻ tấn công chỉ việc liệt kê hết. May thay, chúng không bao giờ hết. Euclid đã chứng minh điều này vào khoảng năm 300 trước Công nguyên.

:::theorem Euclid
Có vô hạn số nguyên tố.

:::proof
Giả sử có người đưa bạn một danh sách và nói rằng nó chứa mọi số nguyên tố. Chẳng hạn danh sách là 2, 3 và 5. Hãy nhân tất cả rồi cộng 1: $2\cdot3\cdot5+1=31$. Chia 31 cho 2, cho 3 hay cho 5 đều dư 1, chính là số 1 ta vừa cộng. Vậy không số nguyên tố nào trong danh sách là ước của 31. Nhưng 31 phải chia hết cho một số nguyên tố nào đó, có thể là chính nó, và số nguyên tố ấy không có trong danh sách. Cách này dùng được cho mọi danh sách, dù dài đến đâu. Vậy không danh sách số nguyên tố nào là đầy đủ.

### Điều cần nhớ

Số nguyên tố là số không tách được thành thừa số nhỏ hơn. Nhân hai số nguyên tố thì dễ, còn tìm lại chúng từ tích thì khó khi chúng lớn. Bài tiếp theo xem một tình huống mà ổ khóa này hỏng: khi hai ổ khóa dùng chung một số nguyên tố.

:::check
Số nguyên tố nhỏ nhất là ước của 221 là số nào?
Thử lần lượt 2, 3, 5, 7, 11 và 13. Bạn có thể dừng ở đó, vì $15\cdot15$ đã lớn hơn 221.
Năm số đầu đều còn dư. Sau đó $221=13\cdot17$, nên đáp án là 13.
13

:::exercise
Trong chứng minh, ta nhân vài số nguyên tố rồi cộng 1. Với 2, 3 và 5, kết quả 31 cũng là số nguyên tố. Kết quả có luôn là số nguyên tố không?
Hãy thử danh sách 2, 3, 5, 7, 11, 13. Nên dùng máy tính bỏ túi.
Không. $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$. Kết quả không phải số nguyên tố, nhưng hai thừa số 59 và 509 là những số nguyên tố chưa có trong danh sách. Chứng minh chỉ cần như vậy.

## Thuật toán Euclid | euclid | Euclid's algorithm | Proved here

Ở bài trước, 3127 là một ổ khóa: dễ tạo từ hai số nguyên tố, nhưng tách ra thì mất công. Bây giờ giả sử bạn có hai ổ khóa, 2491 và 3127. Cả hai đều khó mở. Nhưng một chiếc máy cẩu thả đã dùng cùng một số nguyên tố trong cả hai. Bạn có lợi dụng được điều đó không?

Có, và nhanh đến bất ngờ. Bạn không cần tách số nào cả. Bạn chỉ cần tìm phần **chung** của chúng. Bài này trình bày một cách làm nhanh.

### Tìm ước chung bằng tay

Bắt đầu với hai số nhỏ: 18 và 12.

- Các ước của 18 là 1, 2, 3, 6, 9, 18.
- Các ước của 12 là 1, 2, 3, 4, 6, 12.
- Cả hai danh sách đều có 1, 2, 3 và 6. Số lớn nhất là 6.

:::definition Ước chung lớn nhất
**Ước chung lớn nhất** của $a$ và $b$, viết là $\gcd(a,b)$, là số nguyên lớn nhất chia hết cả hai. Vậy $\gcd(18,12)=6$. Sách Việt Nam thường viết ƯCLN. Khi $\gcd(a,b)=1$, hai số không có ước chung nào ngoài 1, và ta gọi chúng là **nguyên tố cùng nhau**. Ví dụ, 8 và 9 nguyên tố cùng nhau.

Liệt kê mọi ước thì làm được với 18 và 12. Với 2491 và 3127, làm vậy nghĩa là phải tách cả hai số, đúng công việc khó mà ta muốn tránh.

### Đường tắt: phép trừ

Hãy hình dung hai sợi dây dài 18 m và 12 m. Bạn muốn cắt cả hai thành những đoạn bằng nhau, không thừa, và mỗi đoạn càng dài càng tốt.

Độ dài đoạn nào vừa khít cả 18 và 12 thì cũng vừa khít phần chênh lệch, $18-12=6$. Và độ dài nào vừa khít 12 và 6 thì cũng vừa khít $12+6=18$. Vậy cặp 18, 12 và cặp 12, 6 có đúng cùng các độ dài chung, nên ta có thể làm việc với cặp nhỏ hơn. Bây giờ 6 vừa khít hai lần trong 12, không thừa gì. Đáp án là 6.

Trừ liên tiếp nhiều lần cũng chính là chia và giữ lại số dư. Từ đó ta có **thuật toán Euclid**: thay số lớn hơn bằng số dư, lặp đi lặp lại cho đến khi số dư bằng 0. Số dư cuối cùng trước số 0 là đáp án.

Với 252 và 198:

$$252=1\cdot198+54$$
$$198=3\cdot54+36$$
$$54=1\cdot36+18$$
$$36=2\cdot18+0$$

Số dư cuối cùng khác 0 là 18, nên $\gcd(252,198)=18$. Ở mỗi dòng, số thứ hai và số dư dịch sang trái một chỗ và trở thành hai số của dòng tiếp theo.

```lab
euclid
```

Mỗi hàng trong bảng là một dòng như trên: chia $a$ cho $b$, được thương $q$ và số dư $r$. Bắt đầu với 252 và 198 rồi so với các dòng ở trên. Sau đó thử hai số của riêng bạn. Tạm thời bỏ qua chữ "Bézout" bên dưới bảng.

### Mở hai ổ khóa

Bây giờ áp dụng cho 3127 và 2491.

$$3127=1\cdot2491+636$$
$$2491=3\cdot636+583$$
$$636=1\cdot583+53$$
$$583=11\cdot53+0$$

Thừa số chung là 53. Bốn phép chia ngắn đã mở cả hai ổ khóa: $2491=47\cdot53$ và $3127=53\cdot59$.

:::warning Chuyện này có thật
Năm 2012, các nhà nghiên cứu thu thập hàng triệu khóa công khai trên internet. Nhiều khóa trong số đó đúng là những số kiểu này, tích của hai số nguyên tố lớn và bí mật. Một số bộ định tuyến và thiết bị nhỏ khác đã chọn số nguyên tố quá kém, nên đôi khi hai thiết bị dùng chung một số. Các nhà nghiên cứu tính ước chung lớn nhất và mở được hàng nghìn khóa, dù không thể tách trực tiếp khóa nào.

Với số lớn thì nhanh đến mức nào? Cứ sau hai bước, các số lại giảm còn chưa đến một nửa. Ngay cả với số có 600 chữ số, vài nghìn bước là đủ, và máy tính làm xong trong chưa đến một phần nghìn giây.

### Chạy ngược lại

Thuật toán còn cho ta một thứ nữa sẽ sớm dùng đến. Đáp án 18 luôn có thể được tạo ra từ hai số ban đầu. Lấy các dòng ở trên của 252 và 198, bắt đầu từ dòng sinh ra số 18 rồi đi ngược lên:

- Dòng thứ ba nói $18=54-36$.
- Dòng thứ hai nói $36=198-3\cdot54$. Thay vào: $18=54-(198-3\cdot54)=4\cdot54-198$.
- Dòng thứ nhất nói $54=252-198$. Thay vào: $18=4\cdot(252-198)-198=4\cdot252-5\cdot198$.

Thử lại: $4\cdot252=1008$ và $5\cdot198=990$, hiệu của chúng là 18.

:::theorem Đẳng thức Bézout
Với mọi số nguyên dương $a$ và $b$, luôn có các số nguyên $x$ và $y$, có thể âm, sao cho $ax+by=\gcd(a,b)$.

:::proof
Mỗi số dư trong thuật toán bằng một số trước đó trừ đi một bội của số khác. Vì thế ta luôn thay được số dư bằng các số trước đó, như vừa làm, cho đến khi chỉ còn $a$ và $b$. Số dư cuối cùng là gcd, nên gcd viết được chỉ bằng $a$ và $b$.

Lúc này nó trông như một chuyện lạ cho vui. Đến bài [Phép chia trên đồng hồ](#inverses), nó trở thành cách để *hoàn tác* một phép nhân, và đó là cách giải mã một thông điệp bí mật.

Chương trình dưới đây theo dõi $x$ và $y$ ngay trên đường đi xuống, nên không cần đi ngược lên.

```python
def egcd(a, b):
    x0, y0, x1, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0

print(egcd(252, 198))  # (18, 4, -5)
print(egcd(3127, 2491)[0])  # 53
```

### Điều cần nhớ

Tách một số lớn thì chậm. Tìm thừa số chung của hai số lớn thì nhanh. Vì vậy một ổ khóa chỉ an toàn khi không ai khác dùng số nguyên tố của nó.

:::check
Tính $\gcd(1071,462)$.
Dòng đầu tiên là 1071 = 2·462 + 147. Tiếp tục với 462 và 147.
$462=3\cdot147+21$ và $147=7\cdot21+0$. Số dư cuối cùng trước số 0 là 21.
21

:::exercise
Hai thiết bị dùng ổ khóa 77 và 91. Không thử tách chúng, hãy chỉ ra rằng chúng có chung một số nguyên tố, rồi mở cả hai.
Chạy thuật toán Euclid với 91 và 77.
$91=1\cdot77+14$, rồi $77=5\cdot14+7$, rồi $14=2\cdot7+0$. Ước chung lớn nhất là 7. Chia ra, ta được $77=7\cdot11$ và $91=7\cdot13$.

## Phân tích duy nhất ra thừa số nguyên tố | factorization | Unique factorization | Proved here

Ta đang coi tích của hai số nguyên tố là một ổ khóa, và hai số nguyên tố là bí mật của nó. Điều này chỉ có nghĩa nếu *chỉ một* cặp số nguyên tố vừa với ổ. Liệu 2491 có thể vừa là $47\cdot53$, vừa là tích của hai số nguyên tố hoàn toàn khác không? Khi đó ổ khóa sẽ có thêm một chìa mà Alice không hề biết.

Bài này cho thấy điều đó không thể xảy ra.

### Tách cho đến khi không tách được nữa

Lấy số 60 và tách theo cách nào tùy ý, cho đến khi chỉ còn các số nguyên tố.

```mermaid
flowchart TD
  A["60"] --> B["6"]
  A --> C["10"]
  B --> D["2"]
  B --> E["3"]
  C --> F["2"]
  C --> G["5"]
  H["60"] --> I["4"]
  H --> J["15"]
  I --> K["2"]
  I --> L["2"]
  J --> M["3"]
  J --> N["5"]
```

Một người bắt đầu bằng $6\cdot10$, người khác bằng $4\cdot15$. Đường đi khác nhau, nhưng cả hai đều kết thúc ở cùng các số nguyên tố: 2, 2, 3 và 5. Vậy $60=2^2\cdot3\cdot5$, trong đó $2^2$ nghĩa là $2\cdot2$.

:::theorem Định lý cơ bản của số học
Mọi số nguyên lớn hơn 1 đều là tích của các số nguyên tố, và chỉ có một tích như vậy, không kể thứ tự các thừa số.

Đây là lý do số 1 không được coi là số nguyên tố. Nếu không, $6=2\cdot3=1\cdot2\cdot3=1\cdot1\cdot2\cdot3$ sẽ được tính là những cách khác nhau, và câu "chỉ có một" sẽ sai.

### Vì sao chỉ có một cách

Lý do nằm ở một tính chất đặc biệt của số nguyên tố. Hãy so sánh một số nguyên tố với một hợp số:

- 6 là ước của $4\cdot9=36$, dù 6 không là ước của 4, cũng không là ước của 9. Số 2 bên trong 6 lấy từ số 4, còn số 3 lấy từ số 9.
- Số nguyên tố thì không xé lẻ như thế được. Nếu 7 là ước của một tích, nó phải là ước của trọn một trong hai số.

:::theorem Bổ đề Euclid
Nếu số nguyên tố $p$ là ước của tích $ab$ thì $p$ là ước của $a$ hoặc $p$ là ước của $b$.

:::proof
Giả sử $p$ không là ước của $a$. Các ước của $p$ chỉ có 1 và $p$, nên $\gcd(p,a)=1$. Khi đó [đẳng thức Bézout](#euclid) cho các số nguyên thỏa mãn $px+ay=1$. Nhân tất cả với $b$: $pbx+aby=b$. Số hạng thứ nhất chứa $p$. Số hạng thứ hai chứa $ab$, vốn chia hết cho $p$. Vậy $p$ là ước của tổng hai số hạng, tức là của $b$.

Bây giờ giả sử 2491 vừa là $47\cdot53$ vừa là $q\cdot r$ với hai số nguyên tố khác. Khi đó 47 là ước của $q\cdot r$, nên theo bổ đề nó là ước của $q$ hoặc $r$. Nhưng số nguyên tố chỉ chia hết cho 1 và chính nó, nên $q$ hoặc $r$ *chính là* 47. Chia cả hai vế cho 47, phần còn lại phải là 53. Vậy cặp thứ hai ngay từ đầu đã là cặp thứ nhất. Với tích dài hơn, ta triệt tiêu từng số nguyên tố một theo cách tương tự.

### Ổ khóa lệch về một chiều đến mức nào?

Vậy là chỉ có một chìa. Tìm nó mất bao lâu? Đây là thời gian một máy tính bình thường cần cho các số 2048 bit, khoảng 617 chữ số, cỡ thường gặp của khóa thật.

| Công việc | Thời gian ước chừng |
|---|---|
| Nhân hai số như vậy | khoảng một phần triệu giây |
| Tìm ước chung lớn nhất | chưa đến một phần nghìn giây |
| Xác định một số có phải số nguyên tố không | vài phần nghìn giây |
| Tìm một số nguyên tố mới dài bằng một nửa | chưa đến một giây |
| Tách tích của hai số nguyên tố bí mật | không làm được bằng cách nào đã biết trên máy tính hiện nay |

Hãy nhìn lại hàng thứ ba. Máy tính có thể biết một số là hợp số *mà không* nói được các thừa số của nó là gì. Nghe như không thể, và bài [kiểm tra tính nguyên tố](#primality) sẽ cho thấy cách làm.

### Điều cần nhớ

Mỗi số được dựng từ các số nguyên tố theo đúng một cách. Vì thế tích của hai số nguyên tố có đúng một cặp thừa số bí mật, và ai muốn mở ổ khóa thì phải tìm ra cặp đó.

:::check
$72=2^3\cdot3^2$ có bao nhiêu ước dương?
Mỗi ước dùng từ không đến ba số 2, và từ không đến hai số 3.
Có 4 cách chọn số lượng số 2 và 3 cách chọn số lượng số 3. Vậy có $4\cdot3=12$ ước.
12

:::exercise
Tính duy nhất có hiển nhiên không? Hãy tưởng tượng một thế giới chỉ có các số chẵn 2, 4, 6, 8, v.v. Ở đó, gọi một số là "không tách được" nếu nó không phải tích của hai số chẵn. Tìm hai cách khác nhau để viết 36 thành tích của các số không tách được.
Trong các số 2, 6 và 18, số nào là tích của hai số chẵn?
$36=2\cdot18$ và $36=6\cdot6$. Tích của hai số chẵn luôn chia hết cho 4, còn 2, 6 và 18 thì không, nên cả ba đều không tách được. Trong thế giới đó, 36 có hai cách phân tích khác nhau. Tính duy nhất là một sự thật có nội dung về các số của ta, và nó cần được chứng minh.

## Số học đồng dư | modular | Arithmetic on a clock | Established

Đến giờ, các số của ta có thể lớn lên mãi. Mật mã không thể hoạt động như vậy. Bảng chữ cái có 26 chữ, nên sau Z ta phải quay lại A. Máy tính lưu mỗi số trong một chỗ có kích thước cố định, nên sau giá trị lớn nhất nó cũng quay lại từ đầu. Ta cần một phép tính biết **quay vòng**, và bạn đã quen với nó nhờ chiếc đồng hồ.

### Bạn vẫn làm điều này hằng ngày

Bây giờ là 10 giờ. Bốn giờ nữa kim đồng hồ chỉ số 2, không phải số 14. Bạn đã tính $10+4=14$, bỏ đi một vòng 12 và giữ lại 2.

Các ngày trong tuần cũng vậy, với số 7. Nếu hôm nay là thứ Tư, 100 ngày nữa là thứ mấy? Cứ 7 ngày lại là thứ Tư. Vì $100=14\cdot7+2$ nên 14 tuần tròn không làm thay đổi gì. Chỉ số dư 2 là đáng kể, và đáp án là thứ Sáu.

Trong cả hai trường hợp, ta bỏ các vòng đầy đủ và giữ lại số dư.

```lab
clock
```

Kim xanh chỉ chỗ xuất phát, kim cam chỉ chỗ đến. Đặt đồng hồ 12 giờ, bắt đầu từ 10 và cộng 4. Sau đó đặt đồng hồ 7 "giờ" và cộng 100 ngày thành nhiều phần nhỏ: cộng 30 chỉ làm kim dịch 2 vạch, vì $30=4\cdot7+2$.

### Cách viết

:::definition Số dư và đồng dư
$a\bmod n$ là số dư khi chia $a$ cho $n$. Nó luôn là một trong các số $0,1,\dots,n-1$. Ví dụ, $14\bmod12=2$. Hai số rơi vào cùng một chỗ trên đồng hồ gọi là **đồng dư**, viết là $14\equiv2\pmod{12}$. Hãy đọc là "14 và 2 như nhau, theo modulo 12". Số $n$ gọi là **modulo**.

Hai số đồng dư đúng khi chúng hơn kém nhau những vòng đầy đủ, nói cách khác là khi $n$ là ước của hiệu hai số. 14 và 2 hơn kém nhau 12. 27 và 3 hơn kém nhau 24, tức hai vòng, nên $27\equiv3\pmod{12}$.

### Có thể bỏ các vòng đầy đủ từ sớm

Đây là quy tắc giúp cho mọi thứ về sau làm được.

:::theorem Rút gọn lúc nào cũng được
Trong một phép tính gồm cộng và nhân, bạn có thể thay bất kỳ số nào bằng số dư modulo $n$ của nó vào bất cứ lúc nào. Số dư cuối cùng không đổi.

Ví dụ, chữ số cuối cùng của $123\cdot456$ là gì? Chữ số cuối là số dư modulo 10. Vậy chỉ cần dùng 3 và 6: $3\cdot6=18$, và chữ số cuối là 8. Tích đầy đủ, 56088, cũng cho như vậy.

:::proof
Thay một số bằng số dư nghĩa là bỏ đi các vòng đầy đủ, nên ta viết $a=a'+ns$ và $b=b'+nt$, trong đó $s$ và $t$ là số vòng. Tổng là $a+b=a'+b'+n(s+t)$. Tích là $ab=a'b'+n(a't+b's+nst)$. Trong cả hai trường hợp, phần thêm vào là bội của $n$, tức là các vòng đầy đủ, và chúng không làm thay đổi số dư.

Mã hóa thật nhân các số dài 600 chữ số hàng nghìn lần. Không có quy tắc này, kết quả sẽ sớm dài quá sức mọi máy tính. Nhờ nó, ta rút gọn sau mỗi phép nhân, và các số không bao giờ dài hơn modulo.

### Điều tương tự bên trong máy tính

Máy tính thường lưu một số trong 8 công tắc, mỗi cái bật hoặc tắt. Như vậy có $2^8=256$ kiểu, ứng với các giá trị từ 0 đến 255. Nếu tính $200+100$ trong chỗ đó thì không đủ chỗ cho 300. Máy quay vòng sau 255 và giữ lại $300-256=44$. Đó là một đồng hồ có 256 giờ.

Trong Python, dấu `%` cho số dư.

```python
print((200 + 100) % 256)  # 44
print(100 % 7)  # 2
print(-7 % 12)  # 5
```

Dòng cuối là đồng hồ quay ngược: 7 giờ trước lúc 12 giờ là 5 giờ. Hãy cẩn thận, trong C, Java và JavaScript, cùng biểu thức đó cho kết quả `-7`. Các chương trình mã hóa từng có lỗi thật vì sự khác nhau này.

### Điều cần nhớ

"Modulo $n$" nghĩa là: đếm trên một đồng hồ có $n$ vị trí và chỉ giữ lại chỗ kim dừng. Trên đồng hồ như vậy, bạn cộng và nhân được. Bài tiếp theo hỏi liệu có *chia* được không, vì muốn hoàn tác một phép mã hóa thì cần phép chia.

:::check
$17\cdot23\bmod 10$ bằng bao nhiêu?
Thay cả hai số bằng chữ số cuối của chúng trước khi nhân.
$7\cdot3=21$, và $21\bmod10=1$.
1

:::exercise
Sách cũ có in một số 10 chữ số gọi là ISBN. Chữ số cuối được chọn sao cho $10d_1+9d_2+8d_3+\dots+2d_9+d_{10}$ chia hết cho 11. Người thu ngân gõ sai một chữ số. Vì sao máy tính luôn phát hiện được?
Tổng thay đổi bao nhiêu khi chữ số có hệ số $w$ bị sai lệch $\delta$?
Tổng thay đổi một lượng $w\cdot\delta$. Hệ số nằm giữa 1 và 10, và độ lớn của sai lệch cũng nằm giữa 1 và 10. Vì 11 là số nguyên tố, nó chỉ có thể là ước của $w\cdot\delta$ nếu là ước của $w$ hoặc của $\delta$, mà cả hai đều quá nhỏ. Vậy tổng mới không chia hết cho 11, và lỗi lộ ra.

## Phép chia trên đồng hồ | inverses | Dividing on a clock | Proved here

Mật mã chỉ có ích nếu người nhận hoàn tác được nó. Nếu mã hóa là cộng 3 thì giải mã là trừ 3. Nhưng nếu mã hóa là *nhân* với 3 thì sao? Bài này nói về việc hoàn tác một phép nhân trên đồng hồ. Nghe như một câu hỏi nhỏ, nhưng đó chính là câu hỏi mà mọi khóa riêng RSA trả lời.

### Một hệ mã dùng phép nhân

Đánh số các chữ cái A = 0, B = 1, C = 2, đến Z = 25. Để mã hóa, nhân số đó với 3 trên đồng hồ có 26 vị trí.

| Chữ | Số | Nhân 3 | Modulo 26 | Trở thành |
|---|---|---|---|---|
| B | 1 | 3 | 3 | D |
| O | 14 | 42 | 16 | Q |
| K | 10 | 30 | 4 | E |

BOOK biến thành DQQE. Bây giờ Bob nhận được chữ Q, tức là 16. Làm sao trở lại 14? Chia 16 cho 3 được 5,33, mà không có chữ cái nào mang số 5,33.

Mẹo ở đây là: **nhân với 9**. $16\cdot9=144=5\cdot26+14$. Kim dừng ở 14, tức là chữ O. Cách này đúng với mọi chữ, vì $3\cdot9=27$, và 27 trên đồng hồ này chính là 1. Nhân với 3 rồi nhân với 9 cũng như nhân với 1, nên không thay đổi gì.

:::definition Nghịch đảo
**Nghịch đảo** của $a$ modulo $n$ là số $x$ thỏa mãn $ax\equiv1\pmod n$. Nhân với $x$ sẽ hoàn tác phép nhân với $a$. Ta viết nó là $a^{-1}$. Vậy $3^{-1}=9$ modulo 26. Đó là ý nghĩa của "chia cho 3" trên đồng hồ.

### Đôi khi không thể hoàn tác

Thử hệ mã trên với 13 thay vì 3. A = 0 trở thành 0. C = 2 trở thành 26, cũng là 0. Cả hai chữ đều biến thành A, và Bob không thể biết chữ nào mới đúng. Không mẹo nào sửa được điều đó, nên 13 không có nghịch đảo modulo 26.

Vấn đề là 13 và 26 có chung thừa số 13. Số 3 không có thừa số chung nào với 26, và khi đó mọi việc ổn. Toàn bộ quy tắc chỉ có vậy.

:::theorem Khi nào hoàn tác được phép nhân
$a$ có nghịch đảo modulo $n$ khi và chỉ khi $\gcd(a,n)=1$.

:::proof
Nếu $\gcd(a,n)=1$, [đẳng thức Bézout](#euclid) cho các số nguyên thỏa mãn $ax+ny=1$. Trên đồng hồ có $n$ vị trí, $ny$ là một số vòng đầy đủ nên biến mất. Phần còn lại là $ax\equiv1$, và $x$ là nghịch đảo. Theo chiều ngược lại, giả sử $a$ và $n$ có chung thừa số $d$ lớn hơn 1. Khi đó mọi bội của $a$, sau khi rút gọn modulo $n$, vẫn chia hết cho $d$. Vậy nó không bao giờ bằng 1.

### Cách tìm nghịch đảo

Với số nhỏ, bạn có thể thử. Với số lớn, chứng minh trên cũng là một công thức làm: chạy thuật toán Euclid rồi đi ngược lên. Hãy tìm nghịch đảo của 7 modulo 26.

$$26=3\cdot7+5$$
$$7=1\cdot5+2$$
$$5=2\cdot2+1$$

Bây giờ đi ngược từ dòng cuối:

- $1=5-2\cdot2$
- $1=5-2\cdot(7-5)=3\cdot5-2\cdot7$
- $1=3\cdot(26-3\cdot7)-2\cdot7=3\cdot26-11\cdot7$

Trên đồng hồ, $3\cdot26$ biến mất, nên $-11\cdot7\equiv1$. Nghịch đảo là $-11$, cùng chỗ với $26-11=15$. Thử lại: $7\cdot15=105=4\cdot26+1$.

Trong Python, `pow(a, -1, n)` làm việc này giúp bạn, kể cả với số 600 chữ số.

```python
print(pow(3, -1, 26))  # 9
print(pow(7, -1, 26))  # 15
print([16 * 9 % 26, 4 * 9 % 26])  # [14, 10]
```

### Có bao nhiêu số hoàn tác được?

Nếu modulo là số nguyên tố, chẳng hạn 7, thì mọi số từ 1 đến 6 đều nguyên tố cùng nhau với nó. Vậy mọi số trừ 0 đều có nghịch đảo. Vì thế đồng hồ có số vị trí là số nguyên tố là tiện nhất, và ta sẽ gặp chúng thường xuyên.

Nếu modulo là tích của hai số nguyên tố, một số trường hợp không được. Lấy 15, tức là $3\cdot5$. Các bội của 3 và của 5 không có nghịch đảo: 0, 3, 5, 6, 9, 10 và 12. Còn lại tám số: 1, 2, 4, 7, 8, 11, 13 và 14.

:::definition Hàm phi Euler
$\varphi(n)$, đọc là "phi của n", đếm trong các số $1,\dots,n$ có bao nhiêu số nguyên tố cùng nhau với $n$. Với một số nguyên tố, $\varphi(p)=p-1$. Với tích của hai số nguyên tố khác nhau, $\varphi(pq)=(p-1)(q-1)$.

Ví dụ của ta khớp: $\varphi(15)=2\cdot4=8$. Để có công thức tổng quát, bắt đầu với tất cả $pq$ số. Bỏ $q$ bội của $p$ và $p$ bội của $q$. Riêng số $pq$ đã bị bỏ hai lần, nên cộng lại 1: $pq-q-p+1=(p-1)(q-1)$.

Hãy để ý một điều về công thức này. Nếu biết hai số nguyên tố 3 và 5, bạn tính ngay được 8. Nếu chỉ biết một tích dài 600 chữ số, bạn không dùng được công thức khi chưa tìm ra hai số nguyên tố. Biết $\varphi(n)$ là đặc quyền của người đã làm ra ổ khóa. Đó chính là bí mật làm nền cho [RSA](#rsa).

### Điều cần nhớ

Trên đồng hồ, chia nghĩa là nhân với nghịch đảo. Nghịch đảo tồn tại khi số đó không có thừa số chung với modulo, và thuật toán Euclid tìm ra nó. Giờ bạn đã có đủ công cụ cho những hệ mã thật đầu tiên, chủ đề của chặng tiếp theo.

:::check
Bob dùng hệ mã nhân với số 5 thay vì 3. Bob phải nhân với số nào để giải mã? Modulo là 26.
Tìm một bội của 5 lớn hơn một bội của 26 đúng 1 đơn vị. Các ứng viên đầu tiên là 27, 53, 79 và 105.
$5\cdot21=105=4\cdot26+1$, nên Bob nhân với 21.
21

:::exercise
Kẻ tấn công thấy ổ khóa $n=77$ và bằng cách nào đó biết được $\varphi(77)=60$. Hãy chỉ ra rằng chừng ấy đủ để tìm hai số nguyên tố.
Dùng $\varphi(n)=(p-1)(q-1)=pq-(p+q)+1$. Bạn đã biết $pq$ và $\varphi(n)$.
$60=77-(p+q)+1$, nên $p+q=18$. Hai số có tổng 18 và tích 77 là 7 và 11. Biết $\varphi(n)$ cũng tốt như biết hai số nguyên tố, nên nó cũng phải được giữ bí mật.
