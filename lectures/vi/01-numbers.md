# 1. Số nguyên tố và số dư | Từ chia nhóm đến tính chia hết, đồng dư và nghịch đảo

## Số nguyên tố là gì | primes | What is a prime? | Proved here

Xếp 12 ô vuông thành các hàng bằng nhau. Ta có thể xếp $3\times4$ hoặc $2\times6$. Thêm một ô. Với 13 ô, chỉ cách xếp thành một hàng hoặc một cột mới dùng hết các ô. Từ đây ta đi đến khái niệm **số nguyên tố**.

```lab
tiles
```

Chọn tổng cộng 15 ô. Thử xếp thành ba cột rồi bốn cột. Ở lần thứ hai còn thừa ba ô. Số ô thừa chính là **số dư**. Khi chia cho một ước, số dư bằng không.

### Đọc ký hiệu

| Ký hiệu | Cách đọc | Ví dụ |
|---|---|---|
| $a\cdot b$ | Nhân hai số nguyên | $3\cdot4=12$ |
| $b\mid a$ | Số bên trái là ước của số bên phải | $3\mid12$ |
| $b\nmid a$ | Phép chia có dư | $3\nmid13$ |
| $p^2$ | Nhân một số với chính nó | $5^2=25$ |

Bạn sẽ dùng số dư để [quay vòng bảng chữ cái](#caesar), rồi xem cách [byte](#bits) quay vòng trong máy tính. Nếu muốn học thẳng về [chứng chỉ](#certificate), hãy mở **Lộ trình khóa học**.

:::definition Ước và số nguyên tố
Số nguyên $b$ **là ước của** $a$, viết là $b\mid a$, nếu $a=bk$ với một số nguyên $k$ nào đó. **Số nguyên tố** là số nguyên lớn hơn 1 chỉ có hai ước dương là 1 và chính nó. Số nguyên lớn hơn 1 không phải số nguyên tố là **hợp số**.

Vậy 2, 3, 5, 7, 11 và 13 là số nguyên tố. Số 91 trông giống số nguyên tố nhưng bằng $7\cdot13$. Theo định nghĩa, số 1 không phải số nguyên tố, vì nếu không thì phép phân tích sẽ không bao giờ là duy nhất.

### Tìm số nguyên tố bằng sàng

Bắt đầu từ 2 và kết thúc ở 100. Giữ số 2 và gạch các bội của 2 lớn hơn nó. Lặp lại với 3, 5 và 7, luôn giữ lại chính số nguyên tố đang xét. Kéo thanh trượt hết sang phải để xem các số còn lại.

```lab
sieve
```

Bốn số nguyên tố là đủ. Nếu $n=ab$ với $1<a\le b$, thì $a^2\le ab=n$, nên $a\le\sqrt n$. Do đó một hợp số không quá 100 có một ước không quá 10, và vì thế có một ước nguyên tố không quá 10.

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

### Không có số nguyên tố cuối cùng

:::theorem Euclid, khoảng năm 300 TCN
Có vô hạn số nguyên tố.

:::proof
Lấy một danh sách hữu hạn bất kỳ các số nguyên tố $p_1,\dots,p_k$ và đặt $N=p_1p_2\cdots p_k+1$. Chia $N$ cho bất kỳ $p_i$ nào cũng dư 1, nên không số nguyên tố nào trong danh sách chia hết $N$. Nhưng $N>1$ có một ước nguyên tố: ước nhỏ nhất lớn hơn 1 của nó phải là số nguyên tố. Số nguyên tố đó không có trong danh sách. Vậy không danh sách hữu hạn nào là đầy đủ.

### Chúng phổ biến đến mức nào?

**Định lý số nguyên tố** cho ta một ước lượng khi $x$ lớn. Tỉ lệ số nguyên tố trong các số nguyên dương đến $x$ tương đương tiệm cận với $1/\ln x$. Ký hiệu $\ln$ là lôgarit tự nhiên. Đây là ước lượng cho một tập hợp lớn. Nó không dự đoán số tiếp theo có nguyên tố hay không.

:::check
Ước nguyên tố nhỏ nhất của 221 là bao nhiêu?
Thử lần lượt 2, 3, 5, 7, 11 và 13. Có thể dừng ở căn bậc hai, vốn nhỏ hơn 15.
$221=13\cdot17$, nên đáp án là 13.
13

:::exercise
Trong chứng minh của Euclid, bản thân $N$ có luôn là số nguyên tố không?
Thử với các số nguyên tố 2, 3, 5, 7, 11, 13.
Không. $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$. Chứng minh chỉ nói rằng các ước nguyên tố của $N$ là mới.

## Thuật toán Euclid | euclid | Euclid's algorithm | Proved here

Bạn có 18 ô xanh và 12 ô cam. Muốn chia thành các túi giống nhau mà không dư ô nào. Chia được ba túi không? Sáu túi thì sao? Số túi lớn nhất chính là ước chung lớn nhất. Trước khi đọc chứng minh, hãy kiểm tra rằng mỗi túi trong sáu túi có thể chứa ba ô xanh và hai ô cam.

:::definition Ước chung lớn nhất
$\gcd(a,b)$ là số nguyên lớn nhất chia hết cả $a$ và $b$. Nếu $\gcd(a,b)=1$, hai số được gọi là **nguyên tố cùng nhau**.

### Ý tưởng

:::theorem Một bước của Euclid
Nếu $a=qb+r$, thì $\gcd(a,b)=\gcd(b,r)$.

:::proof
Nếu $d$ chia hết $a$ và $b$, nó chia hết $r=a-qb$. Nếu $d$ chia hết $b$ và $r$, nó chia hết $a=qb+r$. Hai cặp $(a,b)$ và $(b,r)$ có đúng cùng các ước chung, nên có cùng ước chung lớn nhất.

Thay $(a,b)$ bằng $(b,r)$ cho đến khi số dư bằng không. Sau hai bước, số thứ nhất giảm ít nhất một nửa, nên đầu vào 2048 bit cần tối đa khoảng 4096 bước.

```lab
euclid
```

### Đẳng thức Bézout

Chạy ngược các bước sẽ viết được gcd thành một tổ hợp của hai đầu vào.

:::theorem Bézout
Tồn tại các số nguyên $x$ và $y$ sao cho $ax+by=\gcd(a,b)$.

:::proof
Trong thuật toán, mỗi số dư có dạng $r=a'-qb'$, với $a'$ và $b'$ là hai giá trị trước đó. Hai giá trị ban đầu $a$ và $b$ là tổ hợp của $a$ và $b$. Nếu $a'$ và $b'$ là tổ hợp thì $a'-qb'$ cũng vậy. Do đó mọi số dư đều là tổ hợp, kể cả số dư khác không cuối cùng, chính là gcd.

```python
def egcd(a, b):
    x0, y0, x1, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0

print(egcd(252, 198))  # (18, 4, -5)
```

Hai số $x$ và $y$ trông như sản phẩm phụ. Trong bài [nghịch đảo modulo](#inverses), chúng trở thành khóa riêng của RSA.

:::warning Một cuộc tấn công có thật
Năm 2012, các nhà nghiên cứu thu thập hàng triệu khóa RSA công khai trên internet và tính gcd giữa chúng. Một số thiết bị có nguồn ngẫu nhiên kém đã sinh ra các khóa có chung một số nguyên tố. Phép tính gcd lộ ngay số nguyên tố đó và phá cả hai khóa, dù không thể phân tích trực tiếp khóa nào.

:::check
Tính $\gcd(1071,462)$.
1071 = 2·462 + 147. Tiếp tục với 462 và 147.
$462=3\cdot147+21$ và $147=7\cdot21$, nên gcd là 21.
21

:::exercise
Hai khóa RSA công khai là $n_1=2491$ và $n_2=3127$. Hãy chỉ ra cả hai đều bị phá.
Tính gcd của hai số.
$3127-2491=636$, $2491=3\cdot636+583$, $636=583+53$, $583=11\cdot53$. Ước chung lớn nhất là 53, nên $2491=47\cdot53$ và $3127=53\cdot59$.

## Phân tích duy nhất ra thừa số nguyên tố | factorization | Unique factorization | Proved here

Số nguyên tố là nguyên tử của phép nhân: mọi số nguyên dương được tạo từ chúng theo đúng một cách. Bài này chứng minh điều đó rồi hỏi việc tách một số ra khó đến đâu.

:::theorem Định lý cơ bản của số học
Mọi số nguyên lớn hơn 1 là một tích các số nguyên tố, và tích đó là duy nhất nếu không kể thứ tự các thừa số.

### Vì sao tồn tại phép phân tích

Nếu $n$ là số nguyên tố, nó tự là phép phân tích của mình. Nếu không, $n=ab$ với hai thừa số nhỏ hơn, và ta lại phân tích chúng. Các số nhỏ dần nên quá trình phải dừng.

### Vì sao nó là duy nhất

:::theorem Bổ đề Euclid
Nếu số nguyên tố $p$ chia hết $ab$, thì $p$ chia hết $a$ hoặc $b$.

:::proof
Giả sử $p\nmid a$. Khi đó $\gcd(p,a)=1$, vì các ước dương của $p$ chỉ có 1 và $p$. Theo [Bézout](#euclid), $px+ay=1$. Nhân với $b$ được $pbx+aby=b$. Ở đây $p$ chia hết cả hai số hạng bên trái, nên $p\mid b$.

Bây giờ giả sử $p_1\cdots p_r=q_1\cdots q_s$. Số nguyên tố $p_1$ chia hết vế phải, nên theo bổ đề nó chia hết một $q_j$ nào đó và phải bằng số đó. Giản ước cả hai và lặp lại. Hai danh sách chứa cùng các số nguyên tố.

### Chiều đi dễ, chiều về khó

Nhân hai số nguyên tố 1024 bit mất của máy tính khoảng một micro giây. Tìm lại chúng từ tích là bài toán chưa ai giải được ở cỡ đó. Một hàm như vậy, dễ tính và có vẻ khó đảo ngược, là nguyên liệu thô của mật mã khóa công khai.

| Phép toán trên số 2048 bit | Chi phí ước chừng |
|---|---|
| Nhân | vài micro giây |
| gcd | hàng chục micro giây |
| Kiểm tra một số có phải số nguyên tố | vài mili giây |
| Tìm một số nguyên tố | một phần của giây |
| Phân tích tích của hai số nguyên tố ngẫu nhiên | bất khả thi với các phương pháp cổ điển đã biết |

Hãy chú ý một điều lạ ở giữa bảng. Ta có thể chắc chắn một số là hợp số mà không biết thừa số nào. Bài [kiểm tra tính nguyên tố](#primality) cho thấy cách làm.

:::check
Số $72=2^3\cdot3^2$ có bao nhiêu ước dương?
Một ước dùng từ 0 đến 3 số hai và từ 0 đến 2 số ba.
Có 4 lựa chọn cho số hai và 3 lựa chọn cho số ba, nên có $4\cdot3=12$ ước.
12

:::exercise
Trong các số chẵn 2, 4, 6, 8, …, gọi một số là “nguyên tố chẵn” nếu nó không phải tích của hai số chẵn. Hãy chỉ ra rằng phép phân tích thành các “nguyên tố chẵn” không duy nhất.
Xét số 36.
$36=2\cdot18=6\cdot6$. Các số 2, 6 và 18 đều bằng hai lần một số lẻ, nên không số nào là tích của hai số chẵn. Có hai phép phân tích khác nhau, nên tính duy nhất là một định lý thực sự chứ không hiển nhiên.

## Số học đồng dư | modular | Arithmetic on a clock | Established

Bốn giờ sau mười giờ là hai giờ. Trên đồng hồ mười hai giờ, $14=1\cdot12+2$. Bỏ vòng tròn đã đi hết và giữ số dư. Quy tắc này cũng cho ta quay vòng bảng chữ cái gồm 26 chữ.

:::definition Đồng dư
Cho $n\ge1$. Ta viết $a\equiv b\pmod n$ nếu $n$ chia hết $a-b$. **Thặng dư** $a\bmod n$ là số duy nhất trong $0,1,\dots,n-1$ đồng dư với $a$. Tập các thặng dư được viết là $\mathbb{Z}/n$ hoặc $\mathbb{Z}_n$.

```lab
clock
```

### Rút gọn lúc nào cũng được

:::theorem Tính tương thích
Nếu $a\equiv a'$ và $b\equiv b'\pmod n$, thì $a+b\equiv a'+b'$ và $ab\equiv a'b'\pmod n$.

:::proof
Viết $a=a'+ns$ và $b=b'+nt$. Khi đó $a+b=a'+b'+n(s+t)$ và $ab=a'b'+n(a't+b's+nst)$. Cả hai khác bản có dấu phẩy một bội của $n$.

Để tính $123\cdot456\bmod10$, nhân $3\cdot6=18$ rồi giữ lại 8. Tích có thể chiếm nhiều chỗ hơn từng thừa số. Lấy số dư theo một môđun 2048 bit đưa kết quả về tối đa 2048 bit.

### Số học đồng dư trong máy

Một số nguyên không dấu 8 bit có $2^8=256$ trạng thái, từ 0 đến 255. Nếu chỉ giữ tám bit thấp của $200+100$ thì ta được $300-256=44$. Số nguyên trong Python có thể lớn dần nên ta dùng `%` để lấy phần dư. Bạn sẽ thấy bit nhớ trong [bài thực hành thanh ghi](#registers).

```python
print((200 + 100) % 256)  # 44
print(-7 % 12)  # 5
print(pow(123, 456, 10))  # 1
```

Hãy cẩn thận với số âm. Trong Python, `-7 % 12` là 5. Trong C, Java và JavaScript kết quả là `-7`, và việc quên điều này đã gây lỗi thật trong mã nguồn mật mã.

:::check
$17\cdot23\bmod 10$ bằng bao nhiêu?
Rút gọn cả hai thừa số trước.
$7\cdot3=21\equiv1\pmod{10}$.
1

:::exercise
Chữ số kiểm tra của ISBN-10 làm cho $10d_1+9d_2+\dots+2d_9+d_{10}\equiv0\pmod{11}$. Vì sao cách này bắt được mọi lỗi sai một chữ số?
Một lỗi làm tổng thay đổi một lượng bằng trọng số nhân với hiệu của hai chữ số.
Lượng thay đổi là $w\cdot\delta$ với $1\le w\le10$ và $1\le\lvert\delta\rvert\le10$. Vì 11 là số nguyên tố và không chia hết thừa số nào, nó không chia hết tích. Tổng không còn bằng 0 modulo 11.

## Nghịch đảo theo modulo | inverses | Dividing on a clock | Proved here

Trên mặt đồng hồ, bạn có thể cộng, trừ và nhân. Phép chia cần cẩn thận hơn. Chia cho $a$ nghĩa là nhân với một số hoàn tác $a$, và số như vậy không phải lúc nào cũng tồn tại.

:::definition Nghịch đảo
**Nghịch đảo** của $a$ modulo $n$ là một số $x$ thỏa mãn $ax\equiv1\pmod n$. Nếu tồn tại, nó là duy nhất modulo $n$ và được viết là $a^{-1}$. Thặng dư có nghịch đảo gọi là **phần tử khả nghịch**.

Modulo 7, nghịch đảo của 3 là 5, vì $3\cdot5=15\equiv1$. Modulo 10, số 4 không có nghịch đảo: mọi bội của 4 đều chẵn, và không số chẵn nào bằng $1$ modulo 10.

:::theorem Khi nào nghịch đảo tồn tại
$a$ có nghịch đảo modulo $n$ khi và chỉ khi $\gcd(a,n)=1$.

:::proof
Nếu $\gcd(a,n)=1$, [Bézout](#euclid) cho $ax+ny=1$, nên $ax\equiv1\pmod n$. Ngược lại, nếu $ax=1+nk$, mọi ước chung của $a$ và $n$ đều chia hết $ax-nk=1$, nên nó bằng 1.

Chứng minh này cũng chính là phương pháp tính. Chạy thuật toán Euclid mở rộng rồi đọc giá trị $x$. Ngay cả với số có 600 chữ số, việc này chỉ mất vài micro giây.

```python
print(pow(3, -1, 7))  # 5
print(pow(17, -1, 3120))  # 2753
```

Dòng thứ hai tạo ra một khóa riêng RSA. Bạn sẽ gặp lại các số 17, 3120 và 2753 trong [bài về RSA](#rsa).

### Modulo nguyên tố là đồng hồ tốt nhất

Nếu $p$ là số nguyên tố, mọi thặng dư từ 1 đến $p-1$ đều nguyên tố cùng nhau với $p$. Vậy ta chia được cho mọi số khác không. Một hệ số có tính chất này là một [trường](#fields), và phần lớn các hệ khóa công khai được xây dựng trên một trường.

### Đếm các phần tử khả nghịch

:::definition Hàm phi Euler
$\varphi(n)$ là số thặng dư trong $1,\dots,n$ nguyên tố cùng nhau với $n$. Với số nguyên tố, $\varphi(p)=p-1$. Với hai số nguyên tố khác nhau, $\varphi(pq)=(p-1)(q-1)$.

Công thức thứ hai có được nhờ đếm. Trong $pq$ thặng dư, có $q$ bội của $p$ và $p$ bội của $q$, trong đó $0$ bị đếm hai lần. Còn lại $pq-p-q+1=(p-1)(q-1)$.

:::check
Nghịch đảo của 7 modulo 26 là bao nhiêu?
Tìm một bội của 26 nhỏ hơn một bội của 7 đúng một đơn vị.
$7\cdot15=105=4\cdot26+1$, nên nghịch đảo là 15.
15

:::exercise
Tính $\varphi(77)$. Kẻ tấn công biết được gì về $n=77$ nếu biết $\varphi(n)$?
Dùng $pq=n$ và $(p-1)(q-1)=\varphi(n)$ để tìm $p+q$.
$\varphi(77)=6\cdot10=60$. Vì $\varphi(n)=n-(p+q)+1$, kẻ tấn công có $p+q=18$. Cùng với $pq=77$, hai số nguyên tố là nghiệm của $x^2-18x+77=0$, tức là 7 và 11. Biết $\varphi(n)$ cũng tốt như biết các thừa số.
