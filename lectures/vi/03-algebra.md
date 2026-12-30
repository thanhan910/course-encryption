# 3. Lũy thừa, nhóm và trường | Phần toán của một ổ khóa mà ai cũng bấm được, nhưng chỉ một người mở được

## Lũy thừa nhanh | powers | Fast powers | Established

Mọi hệ mã ở chặng trước đều gặp cùng một khó khăn. Alice và Bob phải có chung một bí mật *trước khi* nói chuyện được với nhau. Alice đang ngồi trong quán cà phê và chưa từng gặp Bob. Alice cần một thứ giống như chiếc ổ khóa đang mở: Bob phát ổ khóa cho mọi người, ai cũng bấm khóa lại được, và chỉ Bob có chìa để mở.

Chặng này làm một ổ khóa như vậy bằng các con số. Công cụ là phép lũy thừa trên đồng hồ. Trước hết ta xem nó hoạt động, rồi học cách tính cho nhanh. Bài tiếp theo giải thích vì sao nó hoạt động.

### Một ổ khóa bạn có thể thử bằng tay

Bob công bố hai con số cho cả thế giới: 3 và 33. Quy tắc để gửi cho Bob một số bí mật là: nhân ba lần số đó với nhau rồi giữ lại số dư modulo 33.

Alice muốn gửi số 4. Alice tính $4^3=4\cdot4\cdot4=64$. Trên đồng hồ có 33 vị trí, 64 là $64-33=31$. Alice gửi 31.

Bob biết con số thứ ba, là 7, và không nói cho ai. Bob tính $31^7$ modulo 33 và nhận lại số 4.

```python
print(4 ** 3 % 33)  # 31
print(31 ** 7 % 33)  # 4
print([m ** 3 % 33 for m in range(2, 10)])  # [8, 27, 31, 26, 18, 13, 17, 3]
print([c ** 7 % 33 for c in [8, 27, 31, 26, 18, 13, 17, 3]])  # [2, 3, 4, 5, 6, 7, 8, 9]
```

Trong mã, `**` nghĩa là "lũy thừa". Hai dòng cuối khóa các số từ 2 đến 9 rồi mở chúng ra. Số 3 đóng ổ khóa, số 7 mở nó, và đó là hai số khác nhau. Ai cũng được biết số 3.

Với các số nhỏ như vậy, Eve tìm được số 7 bằng cách thử. Ổ khóa thật có cùng hình dạng, nhưng dùng các số dài hơn 600 chữ số. Nó tên là [RSA](#rsa), và là đích đến của chặng này.

### Vấn đề về kích thước

Ở kích thước thật, số mũ của Bob, tức là số 7, trở thành một số dài khoảng 600 chữ số. Nhân từng bước một là chuyện không tưởng: một máy tính đếm liên tục từ thuở vũ trụ ra đời cũng chưa đếm được đến một số có 30 chữ số. Có đường tắt nào không?

### Bình phương thay vì nhân từng lần

Để tính $7^{13}$, bạn có thể làm 12 phép nhân. Hãy thử cách này, trên đồng hồ có 101 vị trí. Bắt đầu từ 7 rồi bình phương liên tiếp:

- $7^2=49$
- $7^4=49^2=2401$, trên đồng hồ này là 78
- $7^8=78^2=6084$, tức là 24

Mỗi bước làm số mũ tăng gấp đôi. Bây giờ viết 13 thành tổng của các số mũ này: $13=8+4+1$. Vậy

$$7^{13}=7^8\cdot7^4\cdot7^1$$

và ta chỉ cần tính $24\cdot78\cdot7$, rút gọn modulo 101, được 75. Tất cả là ba phép bình phương và hai phép nhân, thay vì mười hai.

Làm sao tìm ra tổng $8+4+1$? Hãy viết 13 ở [hệ nhị phân](#bits): 1101. Mỗi số 1 nói "cần lũy thừa này", mỗi số 0 nói "bỏ qua".

```lab
powmod
```

Đặt cơ số là 7, số mũ là 13 và modulo là 101. Mỗi hàng bình phương con số của hàng trước. Khi bit của số mũ là 1, tích đến lúc đó được nhân thêm. Sau đó kéo số mũ lên 255 và so số bước ghi dưới bảng với 254.

Nhân đôi liên tiếp sẽ nhanh chóng đến những số mũ khổng lồ. Một số mũ 2048 bit, khoảng 617 chữ số, chỉ cần 2047 phép bình phương và nhiều nhất chừng ấy phép nhân. Điện thoại làm việc này trong vài phần nghìn giây.

```python
def power(b, e, m):
    result = 1
    while e:
        if e & 1:             # is the last binary digit 1?
            result = result * b % m
        b = b * b % m         # square
        e >>= 1               # drop the last binary digit
    return result

print(power(7, 13, 101))  # 75
print(power(7, 77, 101) == pow(7, 77, 101))  # True
```

Hàm `pow(b, e, m)` có sẵn của Python làm đúng như vậy.

### Một chỗ rò rỉ nhỏ

Hãy nhìn lại vòng lặp. Khi bit là 1, nó làm thêm một phép nhân. Khi bit là 0 thì không. Nếu số mũ là bí mật của Bob và Eve đo được mỗi vòng mất bao lâu, hoặc tiêu thụ bao nhiêu điện, Eve sẽ đọc được bí mật từng bit một. Người ta đã làm điều này thật với thẻ ngân hàng. Vì vậy các chương trình tốt làm lượng công việc như nhau cho cả hai loại bit. Bài về [kênh kề](#sidechannels) sẽ trở lại chuyện này.

:::check
$2^{10}\bmod 1000$ bằng bao nhiêu?
Bình phương từng bước: 2, 4, 16, 256 là các lũy thừa bậc 1, 2, 4 và 8. Và 10 = 8 + 2.
$2^{10}=256\cdot4=1024$, số dư là 24.
24

:::exercise
Hầu hết ổ khóa thật loại này dùng số mũ công khai 65537 thay vì 3. Ở hệ nhị phân, nó là số 1, theo sau là mười lăm số 0 rồi một số 1 nữa. Vì sao con số này tiện?
Hãy đếm số phép bình phương và số phép nhân thêm.
$65537=2^{16}+1$. Nó cần 16 phép bình phương và chỉ một phép nhân thêm, nên việc đóng ổ khóa rất nhanh. Nó cũng đủ lớn để tránh vài kiểu tấn công có thể xảy ra với số 3.

## Định lý Fermat, Euler và cấp | fermat | Fermat, Euler and orders | Proved here

Ở bài trước, Bob khóa bằng 3 và mở bằng 7, modulo 33. Lũy thừa bậc ba rồi bậc bảy đưa mọi số trở về chỗ cũ. Vì sao? Bài này trả lời câu hỏi đó. Lý do là các lũy thừa trên đồng hồ chạy theo vòng tròn.

### Lũy thừa chạy vòng quanh

Lấy các lũy thừa của 2 trên đồng hồ có 7 vị trí. Mỗi số gấp đôi số trước nó, rút gọn modulo 7:

| Số mũ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Lũy thừa của 2 | 2 | 4 | 1 | 2 | 4 | 1 | 2 |

Sau ba bước ta gặp số 1, và từ đó mọi thứ lặp lại. Bây giờ đến các lũy thừa của 3:

| Số mũ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Lũy thừa của 3 | 3 | 2 | 6 | 4 | 5 | 1 | 3 |

Vòng này có độ dài 6 và đi qua mọi số từ 1 đến 6.

:::definition Cấp và phần tử sinh
**Cấp** của $a$ modulo $n$ là độ dài của vòng: số mũ nhỏ nhất $r\ge1$ thỏa mãn $a^r\equiv1\pmod n$. Trên đồng hồ có 7 vị trí, 2 có cấp 3 và 3 có cấp 6. Một số mà các lũy thừa của nó đi qua mọi số trừ 0 gọi là **phần tử sinh**.

```lab
cycle
```

Chọn số nguyên tố 7 (vị trí 2 của thanh trượt đầu tiên) rồi so với hai bảng. Sau đó thử các số nguyên tố lớn hơn và các giá trị khác nhau của $g$. Có hai điều đáng để ý. Vòng nào cũng quay về 1. Và độ dài của vòng luôn là ước của số nguyên tố trừ 1: với 7, các độ dài là 1, 2, 3 hoặc 6.

### Quy tắc đằng sau

:::theorem Định lý nhỏ Fermat
Nếu $p$ là số nguyên tố và $a$ không phải bội của $p$ thì $a^{p-1}\equiv1\pmod p$.

Vậy trên đồng hồ có 7 vị trí, lũy thừa bậc sáu của mọi số trừ 0 đều là 1. Hai bảng trên khớp với điều này. Đây là lý do, trước hết bằng các con số. Nhân từng số 1, 2, 3, 4, 5, 6 với 3, modulo 7. Ta được 3, 6, 2, 5, 1, 4. Vẫn là sáu số đó, chỉ khác thứ tự.

:::proof
Nhân $1,2,\dots,p-1$ với $a$ chỉ xáo trộn chúng. Hai kết quả không bao giờ bằng nhau, vì phép nhân với $a$ [hoàn tác được](#inverses). Vậy tích của mọi kết quả bằng tích của các số ban đầu. Tích thứ nhất chứa đúng $p-1$ lần thừa số $a$: $a^{p-1}\cdot(1\cdot2\cdots(p-1))\equiv1\cdot2\cdots(p-1)$. Tích $1\cdot2\cdots(p-1)$ có mặt ở cả hai vế. Hoàn tác nó, ta còn lại $a^{p-1}\equiv1$.

Nếu modulo không phải số nguyên tố thì sao? Khi đó ta chỉ dùng những số hoàn tác được, và có $\varphi(n)$ số như vậy. Cùng lập luận xáo trộn đó cho ta:

:::theorem Định lý Euler
Nếu $\gcd(a,n)=1$ thì $a^{\varphi(n)}\equiv1\pmod n$.

### Vì sao ổ khóa của Bob mở ra

Giờ ta giải thích được số 3 và số 7. Modulo là $33=3\cdot11$, nên $\varphi(33)=2\cdot10=20$. Định lý Euler nói rằng cứ 20 bước, các lũy thừa lại trở về 1. Vậy các số mũ sống trên một chiếc đồng hồ riêng, có 20 vị trí.

Khóa rồi mở nghĩa là nâng lên lũy thừa bậc $3\cdot7=21$. Trên đồng hồ có 20 vị trí, 21 cũng chính là 1. Vậy

$$m^{21}=m^{20}\cdot m\equiv1\cdot m=m\pmod{33}$$

và thông điệp trở lại. Số 7 đơn giản là [nghịch đảo](#inverses) của 3 modulo 20.

Điều này cũng cho thấy thứ gì giữ cho ổ khóa an toàn. Muốn tìm số 7, bạn cần số 20. Muốn tìm số 20, bạn cần hai số nguyên tố 3 và 11. Bob biết chúng vì chính Bob đã chọn. Eve chỉ thấy 33. Với một modulo thật dài 617 chữ số, Eve không tách được nó.

(Định lý Euler cần thông điệp không có thừa số chung với 33. Thật ra ổ khóa hoạt động với mọi số từ 0 đến 32. Bài về [RSA](#rsa) cho thấy vì sao.)

### Một thói quen hữu ích

Giờ bạn rút gọn được những lũy thừa khổng lồ ngay trong đầu. $3^{100}$ modulo 7 là bao nhiêu? Số mũ lặp lại sau mỗi 6 bước, và $100=16\cdot6+4$. Vậy đáp án là $3^4=81$, tức là 4 modulo 7.

```python
def order(a, n):
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

print([order(g, 7) for g in range(1, 7)])  # [1, 3, 6, 3, 6, 2]
print(pow(3, 100, 7))  # 4
```

Chương trình này tìm độ dài của vòng bằng cách đi hết một vòng. Với modulo dài 617 chữ số thì đi mãi không xong. Nếu ai đó tìm nhanh được độ dài này, mọi ổ khóa như vậy sẽ mở toang. Đó chính là việc mà máy tính lượng tử có thể làm, và ta sẽ thấy trong [thuật toán Shor](#shor).

:::check
$2^{100}\bmod 11$ bằng bao nhiêu?
11 là số nguyên tố, nên số mũ lặp lại sau mỗi 10 bước.
$100=10\cdot10+0$, nên $2^{100}=(2^{10})^{10}\equiv1^{10}=1$.
1

:::exercise
Định lý Fermat nói một điều về số nguyên tố. Hãy dùng nó để chỉ ra 15 không phải số nguyên tố mà không nêu thừa số nào.
Nếu 15 là số nguyên tố thì $2^{14}\bmod15$ phải bằng bao nhiêu?
Nó phải bằng 1. Nhưng $2^4=16\equiv1$, nên $2^{14}=2^{12}\cdot2^2\equiv4$. Kết quả khác 1, nên 15 không phải số nguyên tố. Ta đã chứng minh mà không nhắc đến 3 hay 5. Bài về [kiểm tra tính nguyên tố](#primality) biến ý này thành một phương pháp.

## Định lý thặng dư Trung Hoa | crt | The Chinese remainder theorem | Proved here

Số mũ bí mật của Bob dài 617 chữ số, và Bob phải dùng nó cho từng khách hàng. Có cách nào bớt việc không? Có một câu đố cổ giúp được. Một cuốn sách Trung Hoa khoảng thế kỷ 4 đặt câu hỏi kiểu như sau: có một số đồ vật, đếm theo từng nhóm ba thì dư 2, đếm theo từng nhóm năm thì dư 3. Hỏi có bao nhiêu đồ vật?

### Giải câu đố

Liệt kê các số chia 5 dư 3: 3, 8, 13. Số nào trong đó chia 3 dư 2? Thử từng số: 3 dư 0, **8 dư 2**, 13 dư 1. Vậy đáp án là 8.

Còn số nào khác không? Quy luật lặp lại sau mỗi $3\cdot5=15$ số, nên 23 và 38 cũng đúng. Nhưng trong khoảng từ 0 đến 14 thì chỉ có một.

```lab
crt
```

Bảng chứa các số từ 0 đến 14. Hàng là số dư modulo 3, cột là số dư modulo 5. Mỗi số nằm ở một ô riêng, và không ô nào trống. Vậy một cặp số dư nhỏ và một số từ 0 đến 14 là hai cách viết cùng một thứ. Biết cái này là biết cái kia.

:::theorem Định lý thặng dư Trung Hoa
Nếu $m$ và $n$ không có thừa số chung, thì mỗi cặp số dư, một theo modulo $m$ và một theo modulo $n$, ứng với đúng một số từ 0 đến $mn-1$.

:::proof
Giả sử hai số có cùng cả hai số dư. Khi đó hiệu của chúng chia hết cho $m$ và cho $n$. Vì $m$ và $n$ không có thừa số chung, hiệu này chia hết cho $mn$. Nhưng hai số từ 0 đến $mn-1$ cách nhau chưa đến $mn$, nên chúng phải bằng nhau. Vậy $mn$ số được xếp vào $mn$ ô mà không ô nào chứa hai số, và do đó không ô nào có thể trống.

### Tìm số mà không cần liệt kê

Với số lớn, ta không lập danh sách được. Thay vào đó ta dùng hai số trợ giúp. Với 3 và 5, chúng là 10 và 6:

- 10 chia 3 dư 1 và chia 5 dư 0.
- 6 chia 3 dư 0 và chia 5 dư 1.

Để có số dư 2 modulo 3 và 3 modulo 5, lấy $2\cdot10+3\cdot6=38$. Rút gọn modulo 15, ta lại được 8. Nghịch đảo cho ta các số trợ giúp với mọi $m$ và $n$, như trong chương trình.

```python
def crt(r, m, s, n):
    helper_m = n * pow(n, -1, m)  # 1 modulo m, 0 modulo n
    helper_n = m * pow(m, -1, n)  # 0 modulo m, 1 modulo n
    return (r * helper_m + s * helper_n) % (m * n)

print(crt(2, 3, 3, 5))  # 8
```

### Bob được lợi gì

Bob phải tính $c^d$ modulo $n=pq$. Bob biết $p$ và $q$. Vậy Bob tính một lần modulo $p$, một lần modulo $q$, rồi ghép hai đáp án lại. Các số bây giờ chỉ dài bằng một nửa. Nhân hai số dài bằng một nửa chỉ mất khoảng một phần tư thời gian, và số mũ cũng ngắn đi một nửa. Tính chung, Bob chỉ cần khoảng một phần tư thời gian. Hầu hết chương trình RSA đều làm như vậy.

### Eve được lợi gì nếu Bob tính sai

Giả sử máy tính của Bob tính sai ở đúng một nửa, chẳng hạn vì một thanh nhớ bị hỏng. Đáp án Bob công bố đúng modulo $p$ nhưng sai modulo $q$. Eve biết đáp án đúng phải thỏa mãn điều gì. Khi đó hiệu giữa đúng và sai chia hết cho $p$ nhưng không chia hết cho $q$. Eve tính [ước chung lớn nhất](#euclid) của hiệu này với $n$, và $p$ hiện ra. Chỉ một đáp án lỗi là ổ khóa bị mở mãi mãi. Vì thế các chương trình cẩn thận kiểm tra lại từng kết quả trước khi gửi đi.

:::check
Số nào từ 0 đến 76 chia 7 dư 2 và chia 11 dư 3?
Liệt kê các số chia 11 dư 3: 3, 14, 25, 36, 47, 58, 69. Rút gọn từng số modulo 7.
$58=8\cdot7+2$, nên đáp án là 58.
58

:::exercise
Trên đồng hồ có số vị trí là số nguyên tố, chỉ 1 và $-1$ có bình phương bằng 1. Hãy chỉ ra rằng trên đồng hồ có 15 vị trí, có bốn số như vậy.
Xét riêng modulo 3 và modulo 5. Ở mỗi trường hợp, các khả năng là 1 và $-1$.
Có bốn cách kết hợp $\pm1$ modulo 3 với $\pm1$ modulo 5. Chúng ứng với các số 1, 14, 4 và 11, và đúng là $4^2=16\equiv1$ và $11^2=121\equiv1$. Hai số lạ, 4 và 11, rất nguy hiểm: $\gcd(4-1,15)=3$ làm lộ một thừa số. [Thuật toán Shor](#shor) đi săn đúng những số như thế.

## Kiểm tra tính nguyên tố | primality | Testing for primes | Established

Để làm ổ khóa, Bob cần hai số nguyên tố bí mật, mỗi số khoảng 300 chữ số. Bob tìm chúng bằng cách nào? Bob chọn một số ngẫu nhiên rồi hỏi: đây có phải số nguyên tố không? Không thể thử mọi ước, vì có quá nhiều. Ta cần một cách nhận ra số nguyên tố mà không phải đi tìm thừa số.

Ý tưởng là: số nguyên tố cư xử theo những cách đặc biệt. Số nào không cư xử như số nguyên tố thì không phải số nguyên tố.

### Lần thử thứ nhất: phép thử Fermat

[Định lý Fermat](#fermat) nói: nếu $n$ là số nguyên tố thì $a^{n-1}\equiv1\pmod n$ với mọi $a$ từ 1 đến $n-1$. Vậy hãy lấy một số, tính lũy thừa này và xem có ra 1 không.

- Với $n=15$ và $a=2$: $2^{14}\equiv4$. Khác 1, nên 15 chắc chắn không phải số nguyên tố.
- Với $n=13$ và $a=2$: $2^{12}=4096=315\cdot13+1$, nên kết quả là 1. 13 cư xử như một số nguyên tố.

Nếu kết quả khác 1, ta chắc chắn. Nếu bằng 1 thì chưa. Có những hợp số gian lận. Tệ nhất là 561, tức $3\cdot11\cdot17$. Nó cho kết quả 1 với *mọi* cơ số không có thừa số chung với nó. Ta cần một câu hỏi sắc bén hơn.

### Lần thử thứ hai: xem các căn bậc hai của 1

Đây là một cách cư xử đặc biệt khác. Trên đồng hồ có số vị trí là số nguyên tố, chỉ 1 và $-1$ có bình phương bằng 1. (Trên đồng hồ, $-1$ nghĩa là $n-1$.) Nếu $x^2\equiv1$ modulo số nguyên tố $p$, thì $p$ là ước của $x^2-1=(x-1)(x+1)$, nên theo [bổ đề Euclid](#factorization) nó là ước của một trong hai thừa số, và $x$ là 1 hoặc $-1$. Trên đồng hồ hợp số thì có thể có số khác. Ví dụ, $4^2=16\equiv1$ modulo 15.

Vậy khi tính $a^{n-1}$, hãy đi đến đó bằng các phép bình phương và xem chuyện gì xảy ra ngay trước khi số 1 xuất hiện. Với $n=13$, ta có $n-1=12=4\cdot3$. Bắt đầu từ $2^3$ rồi bình phương hai lần:

| Lũy thừa | Giá trị modulo 13 | |
|---|---|---|
| $2^3$ | 8 | |
| $2^6$ | $64\equiv12$ | đây là $-1$ |
| $2^{12}$ | $144\equiv1$ | đã đến 1 |

Giá trị ngay trước số 1 là $-1$, đúng như một số nguyên tố phải có. Bây giờ đến kẻ gian lận, $n=561$, với $560=16\cdot35$:

| Lũy thừa | Giá trị modulo 561 |
|---|---|
| $2^{35}$ | 263 |
| $2^{70}$ | 166 |
| $2^{140}$ | 67 |
| $2^{280}$ | 1 |

Giá trị ngay trước số 1 là 67, không phải 1 cũng không phải $-1$. Số nguyên tố không bao giờ làm thế. Vậy 561 bị lật tẩy là hợp số. Đây là **phép thử Miller–Rabin**.

```lab
millerrabin
```

Thí nghiệm bắt đầu với 561 và cơ số 2, như bảng trên. Hãy đổi cơ số và thấy 561 lại bị bắt. Sau đó đặt $n$ là 2047, tức $23\cdot89$. Với cơ số 2, nó lọt qua. Với cơ số 3, nó bị bắt. Cuối cùng, thử một số nguyên tố thật như 101 với cơ số bất kỳ.

### Ta chắc chắn đến mức nào?

:::theorem Rabin, 1980
Nếu $n$ là hợp số lẻ, nhiều nhất một phần tư số cơ số để nó lọt qua.

Ta dùng sự thật này mà không chứng minh. Nó có nghĩa là: chọn một cơ số ngẫu nhiên, một hợp số lọt qua với khả năng nhiều nhất $\frac14$. Chọn hai cơ số, khả năng nhiều nhất là $\frac1{16}$. Sau 40 cơ số ngẫu nhiên, nhiều nhất là $\frac1{4^{40}}$, khoảng một phần triệu tỉ tỉ. Máy tính tự nhiên bị lỗi còn dễ xảy ra hơn nhiều.

```python
import random

def is_probable_prime(n, rounds=40):
    if n < 4:
        return n in (2, 3)
    if n % 2 == 0:
        return False
    d, s = n - 1, 0
    while d % 2 == 0:             # write n - 1 as d times a power of 2
        d, s = d // 2, s + 1
    for _ in range(rounds):
        x = pow(random.randrange(2, n - 1), d, n)
        if x in (1, n - 1):
            continue              # this base has no objection
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break             # reached -1, as a prime should
        else:
            return False          # certainly composite
    return True

print(is_probable_prime(561), is_probable_prime(2 ** 127 - 1))  # False True
```

### Vậy Bob làm ổ khóa thế nào?

Bob chọn ngẫu nhiên một số lẻ dài 300 chữ số rồi kiểm tra. Nếu không đạt, Bob chọn số khác. Trong các số lẻ cỡ đó, khoảng 350 số thì có một số nguyên tố. Vậy sau vài trăm lần thử là có một số, và việc này mất chưa đến một giây. Bob làm hai lần, nhân hai số nguyên tố với nhau và công bố tích.

:::check
Phép thử bắt đầu bằng cách viết $n-1$ thành một số lẻ nhân với một lũy thừa của 2. Với $n=2021$, bạn chia đôi 2020 được mấy lần trước khi nó thành số lẻ?
2020, 1010, ...
$2020=4\cdot505$, nên hai lần.
2

:::exercise
Một lập trình viên thấy chọn số nguyên tố ngẫu nhiên thật phiền, nên dùng số nguyên tố đầu tiên sau $10^{300}$ và số nguyên tố đầu tiên sau $2\cdot10^{300}$. Cả hai đều là số nguyên tố và đều khổng lồ. Vì sao ổ khóa này vô giá trị?
Eve sẽ thử gì đầu tiên?
Eve đoán được kiểu chọn như vậy và chia số công khai cho mọi ứng viên "tròn trịa". Một số nguyên tố chỉ là bí mật nếu được chọn ngẫu nhiên trong vô số khả năng. Chỉ lớn thôi thì không giúp được gì.

## Phân tích thừa số khó đến mức nào | factoring | How hard is factoring? | Established

Mọi thứ về ổ khóa của Bob dựa trên một giả định: không ai tách được $n$ thành hai số nguyên tố của nó. Nếu Eve thật sự cố gắng thì đi được bao xa? Bài này đứng về phía Eve và đi từ cách tấn công đơn giản nhất đến cách tốt nhất đã biết. Cuối bài, bạn sẽ hiểu vì sao khóa thật dài từ 2048 bit trở lên.

### Cách 1: thử mọi ước

Chia cho 2, 3, 5, 7, cứ thế tiếp tục. Với 3127, ta mất khoảng 16 số nguyên tố. Trong trường hợp xấu nhất, Eve phải thử đến căn bậc hai. Với số dài 617 chữ số, đó là một số dài 309 chữ số. Vô vọng, trừ khi có một thừa số nhỏ.

### Cách 2: hy vọng hai số nguyên tố ở gần nhau

Giả sử Bob lười và chọn hai số nguyên tố gần nhau. Lấy $n=5959$. Căn bậc hai của nó khoảng 77,2. Nếu hai số nguyên tố gần nhau thì cả hai đều ở gần 77, một số bên dưới và một số bên trên.

Fermat nhận ra rằng có thể viết $n$ thành hiệu của hai bình phương, $a^2-b^2$, và hiệu này bằng $(a-b)(a+b)$. Ở đây $a$ là điểm giữa hai số nguyên tố, còn $b$ là khoảng cách từ đó đến mỗi số. Vậy hãy thử các giá trị $a$ ngay trên căn bậc hai, và xem $a^2-n$ có phải số chính phương không:

- $78^2-5959=125$, không phải số chính phương.
- $79^2-5959=282$, không phải số chính phương.
- $80^2-5959=441=21^2$. Tìm thấy rồi.

Vậy $n=(80-21)(80+21)=59\cdot101$. Ba lần thử là đủ. Vì thế Bob phải chọn hai số nguyên tố độc lập với nhau và ngẫu nhiên.

### Cách 3: chờ một sự trùng hợp

Có một phương pháp khéo léo, **thuật toán rho của Pollard**, tìm được thừa số $p$ sau khoảng $\sqrt p$ bước thay vì $p$ bước. Nó tạo ra một dãy số modulo $n$. Ngầm bên trong, đó cũng là một dãy modulo $p$, nơi có ít chỗ hơn, nên chẳng mấy chốc có hai số trùng nhau. Khi đó một phép tính ước chung lớn nhất làm lộ $p$. Chương trình dưới đây minh họa cách này. Nó tốt với các thừa số dài đến khoảng 25 chữ số.

```python
from math import gcd, isqrt

def rho(n):
    x = y = 2
    d = 1
    while d == 1:
        x = (x * x + 1) % n
        y = (y * y + 1) % n
        y = (y * y + 1) % n
        d = gcd(abs(x - y), n)
    return d

def close_primes(n):
    a = isqrt(n) + 1
    while isqrt(a * a - n) ** 2 != a * a - n:
        a += 1
    b = isqrt(a * a - n)
    return a - b, a + b

print(rho(8051))  # 97
print(close_primes(5959))  # (59, 101)
```

### Cách 4: phương pháp tốt nhất đã biết

Với các số lớn không có điểm yếu nào, nhà vô địch là **sàng trường số tổng quát**. Nó thu thập rất nhiều manh mối nhỏ về $n$ rồi ghép chúng thành hai số khác nhau có cùng bình phương. Điều đó làm lộ một thừa số, giống như 4 và 1 đã làm với 15 trong [bài về số dư](#crt). Chi tiết của nó cần cả một cuốn sách riêng. Với ta, điều quan trọng là công sức tăng thế nào theo độ dài của $n$.

```lab
nfs
```

Trục đứng so công sức này với việc thử khóa: giá trị 110 nghĩa là "tốn công như thử $2^{110}$ khóa". Hãy kéo thanh trượt. Đi từ 1024 lên 2048 bit thêm được nhiều. Nhưng đường cong thoải dần, nên mỗi bit thêm vào càng về sau càng ít tác dụng. Khóa RSA phải dài hơn nhiều so với khóa của hệ mã thông thường thì mới mạnh ngang nhau.

Nếu bạn thích công thức, công sức xấp xỉ như sau, trong đó $\ln$ là lôgarit tự nhiên. Bạn có thể bỏ qua mà không sao cả.

$$\exp\!\left(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right)$$

### Thực tế đã làm được gì

| Năm | Kích thước số bị tách | Số chữ số |
|---|---|---|
| 2009 | 768 bit | 232 |
| 2020 | 829 bit | 250 |
| Tháng 9/2026 | 896 bit | 270 |

Lần cuối mất khoảng mười ngày trên tối đa 2.048 bộ xử lý đồ họa. Các số 1024 bit giờ đã nằm trong tầm tay của những tổ chức lớn, nên không được dùng khóa cỡ đó nữa. Với 2048 bit, chưa phương pháp công khai nào đến gần được.

:::warning Đây là kinh nghiệm, không phải chứng minh
Chưa ai chứng minh được rằng tách số là khó. Ta chỉ biết rằng nhiều người giỏi đã thử suốt hàng chục năm. Và đã biết một ngoại lệ: máy tính lượng tử đủ lớn có thể làm việc này dễ dàng. [Thuật toán Shor](#shor) giải thích cách làm.

:::check
Eve dùng cách 2 với $n=8051$. Căn bậc hai khoảng 89,7, nên Eve bắt đầu với $a=90$. $a^2-n$ bằng bao nhiêu, và có phải số chính phương không? Hãy nhập thừa số nhỏ hơn trong hai thừa số.
$90^2=8100$. Hai thừa số là $a-b$ và $a+b$.
$8100-8051=49=7^2$, nên $b=7$ và hai thừa số là 83 và 97.
83

:::exercise
Tăng từ 2048 lên 4096 bit nâng độ mạnh từ khoảng 110 lên khoảng 150. Vì sao không phải ai cũng dùng 4096 bit?
Hãy nghĩ đến công việc của chính Bob. Nhân hai số dài gấp đôi mất khoảng bốn lần thời gian, và số mũ bí mật cũng dài gấp đôi.
Bob cần gấp đôi số phép nhân, mỗi phép tốn gấp khoảng bốn, nên mở ổ khóa lâu hơn khoảng tám lần. Một cửa hàng đông khách sẽ cảm thấy điều đó ở mỗi kết nối. Nếu cần mạnh hơn, có những lựa chọn tốt hơn, chẳng hạn [đường cong elliptic](#curves).

## Nhóm | groups | Groups | Established

Đến giờ ta đã thấy cùng một khuôn mẫu nhiều lần. Cộng giờ trên đồng hồ, dịch chữ cái, cộng bit bằng XOR, nhân modulo một số nguyên tố: lần nào ta cũng kết hợp hai thứ cùng loại, được một thứ khác cùng loại, và hoàn tác được. Các nhà toán học đặt tên cho khuôn mẫu này. Nó đáng để học, vì sau này ta sẽ thay các con số bằng *các điểm trên một đường cong* mà mọi thứ vẫn hoạt động. Lý do duy nhất là khuôn mẫu vẫn như cũ.

### Bốn câu hỏi

Lấy các số từ 1 đến 6 với phép nhân modulo 7 và đặt bốn câu hỏi:

1. **Kết quả có ở lại bên trong không?** Nhân hai số bất kỳ, kết quả vẫn là một số từ 1 đến 6. Có.
2. **Cách nhóm có quan trọng không?** $(2\cdot3)\cdot4$ và $2\cdot(3\cdot4)$ cho cùng kết quả. Không quan trọng.
3. **Có phần tử nào không làm gì cả không?** Có, số 1.
4. **Bước nào cũng hoàn tác được chứ?** Được, mỗi số đều có nghịch đảo. Ví dụ, 3 được hoàn tác bằng 5, vì $3\cdot5=15\equiv1$.

:::definition Nhóm
**Nhóm** là một tập hợp các thứ cùng với một phép toán kết hợp hai thứ trong đó, sao cho cả bốn câu trả lời đều tốt: kết quả luôn nằm trong tập hợp, cách nhóm không quan trọng, có một phần tử không làm gì cả (**phần tử đơn vị**), và mỗi phần tử đều có một **nghịch đảo** để hoàn tác nó.

Bạn đã biết vài nhóm rồi.

| Các phần tử | Phép toán | Phần tử không làm gì |
|---|---|---|
| Giờ trên đồng hồ | Cộng | 0 |
| Các dãy bit | XOR | Toàn số 0 |
| 1 đến $p-1$, với $p$ nguyên tố | Nhân modulo $p$ | 1 |
| Các số nguyên tố cùng nhau với $n$ | Nhân modulo $n$ | 1 |

Còn đây là một thứ *không phải* nhóm: các số từ 0 đến 5 với phép nhân modulo 6. Các số 0, 2, 3 và 4 không hoàn tác được, vì chúng có thừa số chung với 6.

### Một phần tử có thể sinh ra mọi phần tử khác

Trong [bài về các vòng](#fermat), các lũy thừa của 3 modulo 7 đi qua 3, 2, 6, 4, 5, 1, tức là cả nhóm. Vậy nhóm này là một vòng lớn duy nhất, và 3 là **phần tử sinh** của nó. Các lũy thừa của 2 chỉ đi qua 2, 4, 1. Đó là một nhóm nhỏ nằm trong nhóm lớn, gọi là **nhóm con**.

Số phần tử của một nhóm gọi là **cấp** của nhóm. Nhóm lớn có cấp 6, nhóm con có cấp 3. Việc 3 là ước của 6 không phải ngẫu nhiên:

:::theorem Lagrange
Trong một nhóm hữu hạn, kích thước của mọi nhóm con là ước của kích thước cả nhóm. Nói riêng, độ dài vòng mà bất kỳ phần tử nào chạy qua là ước của kích thước nhóm.

### Vì sao các vòng nhỏ lại nguy hiểm

Điều này có hệ quả thực tế. Sau này Alice sẽ chọn một số bí mật $x$ và công bố $g^x$. Giả sử đồng hồ có 23 vị trí và $g=5$, có vòng dài 22. Vì $22=2\cdot11$, bên trong có một vòng nhỏ dài 2. Eve nâng giá trị công khai lên lũy thừa 11, đẩy nó vào vòng nhỏ đó. Chỉ có hai kết quả có thể. Nếu ra 1 thì $x$ là số chẵn. Nếu không thì là số lẻ.

```python
p, g = 23, 5
for x in (6, 15):
    public = pow(g, x, p)
    print(x, "even" if pow(public, 11, p) == 1 else "odd")
# 6 even
# 15 odd
```

Eve đã biết một bit của bí mật, và mỗi thừa số nhỏ nữa sẽ cho Eve biết thêm. Cách chữa là làm việc trong một nhóm có kích thước là một *số nguyên tố* lớn. Số nguyên tố không có thừa số nhỏ, nên không có vòng nhỏ nào. Khi bạn đọc thấy một hệ thống dùng "nhóm con có cấp nguyên tố", thì đây là lý do.

:::check
Vòng của 2 trên đồng hồ có 7 vị trí, với phép nhân, dài bao nhiêu?
Đi qua 2, 4, 8 rồi rút gọn.
$2^3=8\equiv1$, nên độ dài là 3. Nó là ước của 6, đúng như Lagrange nói.
3

:::exercise
Tập $\{0,1,2,3,4,5\}$ có phải nhóm không, nếu ta dùng phép *cộng* modulo 6 thay cho phép nhân?
Hãy đi qua bốn câu hỏi.
Có. Tổng sau khi quay vòng vẫn ở bên trong, cách nhóm không quan trọng, 0 không làm gì cả, và số nào cũng hoàn tác được. Ví dụ, 2 được hoàn tác bằng 4, vì $2+4=6\equiv0$. Một thứ có phải là nhóm hay không phụ thuộc vào cả phép toán lẫn tập hợp.

## Trường hữu hạn và byte | fields | Finite fields and bytes | Established

Các hệ mã trong điện thoại của bạn làm việc với byte, tức là các số từ 0 đến 255. Để xáo trộn byte cho tốt, chúng muốn cộng, nhân, và hoàn tác được cả hai. Cộng thì dễ. Nhân thì gặp vấn đề, và bài này giải quyết nó. Đây là mảnh toán học cuối cùng ta cần cho [AES](#aes). Nếu bạn đang vội, hãy đọc mục đầu tiên rồi quay lại đây khi AES nhắc đến chuyện "nhân các byte".

### Rắc rối với số 256

Ý tưởng hiển nhiên là nhân modulo 256. Nhưng 2 có thừa số chung với 256, nên [không hoàn tác được](#inverses). Thật ra 128 nhân với số chẵn nào cũng bằng 0. Một nửa số byte sẽ vô dụng khi làm thừa số.

Nếu 256 là số nguyên tố thì mọi chuyện đều ổn, vì trên đồng hồ nguyên tố, mọi số trừ 0 đều có nghịch đảo. Một hệ thống số hoàn hảo như vậy có tên riêng:

:::definition Trường
**Trường** là một hệ thống số mà trong đó bạn cộng, trừ, nhân được, và chia được cho mọi thứ trừ 0. Các phân số tạo thành một trường. Các số modulo một số nguyên tố $p$ tạo thành một trường có $p$ phần tử, viết là $\mathbb{F}_p$.

256 không phải số nguyên tố. Nhưng *có* một trường gồm 256 phần tử. Nó dùng một cách nhân khác.

### Nhân như hồi đi học, nhưng không nhớ

Trước hết hãy thử với ba bit, tức là các số từ 0 đến 7. Nhân 011 với 011 theo kiểu đặt tính ở trường, nhưng cộng các cột bằng [XOR](#bits), nên không bao giờ phải nhớ:

```text
      0 1 1
    × 0 1 1
    -------
      0 1 1
    0 1 1
    -------
    0 1 0 1
```

Ở cột giữa, $1+1$ cho 0. Kết quả là 101. Tốt, vẫn là ba bit.

Bây giờ nhân 101 với 010. Kết quả là 1010, có bốn bit, thừa một bit. Trên đồng hồ, lúc này ta sẽ trừ đi modulo. Ở đây ta làm tương tự với một mẫu cố định gồm bốn bit, 1011: $1010\oplus1011=0001$. Đáp án lại vừa chỗ, và là 001.

Vậy $101\cdot010=001$. Nói cách khác, 101 và 010 hoàn tác lẫn nhau. Với mẫu này, mọi số trừ 0 đều có nghịch đảo, và ta có một trường gồm 8 phần tử.

Mẫu 1011 đóng vai trò của số nguyên tố: nó không viết được thành tích của hai mẫu nhỏ hơn. Đa số sách viết các mẫu bit thành đa thức, nên 1011 thành $x^3+x+1$, trong đó các số 1 cho biết lũy thừa nào của $x$ có mặt. Đó vẫn là một thứ, chỉ khác cách viết.

### Trường dành cho byte

Với byte, ta cần một mẫu chín bit. AES dùng 100011011, hay $x^8+x^4+x^3+x+1$. Trường này được viết là $\mathbb{F}_{2^8}$ hoặc GF(2⁸).

```lab
gf
```

Ba cột cho thấy cùng một byte viết theo hex, theo bit và theo đa thức. Thí nghiệm bắt đầu với ví dụ trong tiêu chuẩn AES: `57` nhân `83` bằng `c1`. Đặt $b$ là 1 thì không có gì thay đổi. Đặt $b$ là 2 thì các bit dịch sang trái một vị trí. Nếu có một bit tràn ra ngoài bên trái, ta trừ đi mẫu.

Chương trình cũng làm như vậy: dịch bit, rồi XOR với mẫu (`11b` theo hex) khi cần.

```python
def gf_mul(a, b):
    product = 0
    while b:
        if b & 1:
            product ^= a      # add this shifted copy
        a <<= 1               # shift left
        if a & 0x100:         # a ninth bit appeared
            a ^= 0x11b        # subtract the pattern
        b >>= 1
    return product

print(hex(gf_mul(0x57, 0x83)))  # 0xc1
print(next(y for y in range(256) if gf_mul(0x53, y) == 1) == 0xca)  # True
```

Dòng cuối tìm nghịch đảo của `53` và ra `ca`. Mọi byte trừ 0 đều có đúng một nghịch đảo.

### Bạn sẽ gặp nó ở đâu

AES dùng các nghịch đảo này để thay byte và dùng phép nhân này để trộn chúng. Cũng mẹo đó với 128 bit thay vì 8 bảo vệ gần như mọi trang web khỏi bị sửa đổi, trong một phương pháp tên là GCM. Bộ xử lý thậm chí có lệnh riêng cho nó.

:::check
Trong trường này, phép cộng là XOR. Cộng `57` với chính nó thì được gì? Trả lời bằng một con số.
Mỗi bit được cộng với một bit giống hệt nó.
$1\oplus1=0$ và $0\oplus0=0$, nên tổng là $0$. Mỗi byte là số đối của chính nó.
0

:::exercise
Nhân `80` với `02` trong trường của AES.
`80` viết theo bit là 10000000. Nhân với 2 là dịch sang trái, và một bit thứ chín xuất hiện.
Dịch xong được 100000000. XOR với 100011011 còn lại $00011011$, tức là `1b` theo hex.
