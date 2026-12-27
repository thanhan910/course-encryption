# 2. Số và số nguyên tố | Tính chia hết, số nguyên tố và số học trên mặt đồng hồ

## Số nguyên tố là gì | primes | What is a prime? | Proved here

Mật mã khóa công khai dựa trên vài sự thật về số nguyên. Tất cả đều bắt đầu từ số nguyên tố.

:::definition Ước và số nguyên tố
Số nguyên $b$ **chia hết** $a$, viết là $b\mid a$, nếu $a=bk$ với một số nguyên $k$ nào đó. **Số nguyên tố** là số nguyên lớn hơn 1 chỉ có hai ước dương là 1 và chính nó. Số nguyên lớn hơn 1 không phải số nguyên tố là **hợp số**.

Vậy 2, 3, 5, 7, 11 và 13 là số nguyên tố. Số 91 trông giống số nguyên tố nhưng bằng $7\cdot13$. Theo định nghĩa, số 1 không phải số nguyên tố, vì nếu không thì phép phân tích sẽ không bao giờ là duy nhất.

### Tìm số nguyên tố bằng sàng

Viết các số đến 100. Gạch các bội của 2, rồi của 3, 5 và 7. Những số còn lại là số nguyên tố.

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

Quanh một số lớn $x$, cứ khoảng $\ln x$ số nguyên thì có một số nguyên tố. Đó là **định lý số nguyên tố**. Một số 1024 bit có $\ln x\approx 1024\cdot0.693\approx710$, nên khoảng 710 số thì có một số nguyên tố, hay khoảng 355 số lẻ thì có một. Máy tính cần một số nguyên tố 1024 bit chỉ việc thử các số lẻ ngẫu nhiên. Chúng nhiều đến mức hai máy tính làm đúng quy trình không bao giờ chọn trùng nhau.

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

Tìm các thừa số của một số lớn là việc khó. Tìm thừa số lớn nhất mà hai số **cùng có** lại dễ, kể cả khi cả hai có hàng nghìn chữ số. Sự tương phản đó làm cho RSA khả thi.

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

Bốn giờ sau mười giờ là hai giờ. Số học đồng hồ giữ các số trong một khoảng cố định, hợp với máy tính, và làm xáo trộn thứ tự của chúng, hợp với mật mã học.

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

Điều này tiết kiệm rất nhiều công sức. Để tính $123\cdot456\bmod10$, hãy nhân $3\cdot6=18$ và giữ lại 8. Bạn không bao giờ cần tích đầy đủ. Một phép tính mật mã trên các số 2048 bit vẫn ở mức 2048 bit vì nó rút gọn sau mỗi phép nhân.

### Số học đồng dư trong máy

Mọi bộ xử lý đều đã làm việc này. Thanh ghi 8 bit tính theo modulo $2^8=256$, nên $200+100$ cho 44. Thanh ghi 64 bit tính theo modulo $2^{64}$. ChaCha20 và SHA-256 tận dụng phép rút gọn có sẵn này theo modulo $2^{32}$ để chạy nhanh.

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

## Lũy thừa nhanh | powers | Fast powers | Established

RSA và Diffie–Hellman đều tính $b^e\bmod m$ với số mũ có hàng trăm chữ số. Nhân với $b$ hết lần này đến lần khác sẽ lâu hơn tuổi của vũ trụ. Phép bình phương làm cho việc này nhanh.

### Bình phương và nhân

Viết số mũ ở hệ nhị phân. Vì $13=8+4+1$, ta có $b^{13}=b^8\cdot b^4\cdot b$. Mỗi số trong $b^2,b^4,b^8$ là bình phương của số đứng trước. Rút gọn theo modulo $m$ sau mỗi bước để các số luôn nhỏ.

```lab
powmod
```

Số mũ có $k$ bit cần $k-1$ phép bình phương và tối đa $k-1$ phép nhân nữa. Với số mũ 2048 bit, đó là tối đa khoảng 4100 phép nhân thay vì $2^{2048}$.

```python
def power(b, e, m):
    result = 1
    while e:
        if e & 1:
            result = result * b % m
        b = b * b % m
        e >>= 1
    return result

print(power(7, 77, 101) == pow(7, 77, 101))  # True
print(power(3, 200, 13))  # 9
```

### Con đường một chiều

Tính $y=g^x\bmod p$ thì nhanh. Đi ngược từ $y$ về $x$ là **bài toán logarit rời rạc**, và chưa có phương pháp cổ điển nhanh nào cho các số nguyên tố lớn được chọn tốt. Bài [logarit rời rạc](#dlog) xét các cách tấn công tốt nhất.

### Rò rỉ trong vòng lặp

Vòng lặp chỉ nhân khi bit hiện tại của số mũ là 1. Nếu số mũ là khóa riêng, thời gian hoặc điện năng tiêu thụ của mỗi vòng sẽ lộ các bit của khóa. Đây không phải lý thuyết suông: những cuộc tấn công như vậy đã đọc được khóa từ thẻ thông minh. Các thư viện thực tế làm cùng một lượng công việc cho mọi bit. Xem [kênh kề](#sidechannels).

:::check
$2^{10}\bmod 1000$ bằng bao nhiêu?
$2^{10}=1024$.
$1024\bmod1000=24$.
24

:::exercise
Số mũ công khai của RSA thường là 65537. Vì sao giá trị này tiện lợi?
Viết nó ở hệ nhị phân.
$65537=2^{16}+1$ là số nguyên tố và chỉ có hai bit 1. Lũy thừa với nó cần 16 phép bình phương và một phép nhân, nên mã hóa và kiểm tra chữ ký rất nhanh. Vì là số nguyên tố, nó có nhiều khả năng nguyên tố cùng nhau với $\varphi(n)$.

## Định lý Fermat, Euler và cấp | fermat | Fermat, Euler and orders | Proved here

Lấy các lũy thừa của một số trên mặt đồng hồ, sớm muộn chúng cũng lặp lại. Độ dài của chu kỳ là con số quan trọng nhất trong mật mã khóa công khai: RSA hoạt động nhờ nó, và thuật toán lượng tử của Shor phá RSA bằng cách tìm ra nó.

:::theorem Định lý nhỏ Fermat
Nếu $p$ là số nguyên tố và $p\nmid a$, thì $a^{p-1}\equiv1\pmod p$.

:::proof
Nhân mọi thặng dư trong $1,2,\dots,p-1$ với $a$. Không có hai kết quả nào trùng nhau, vì $ax\equiv ay$ cho $x\equiv y$ sau khi nhân với $a^{-1}$. Không kết quả nào bằng 0. Vậy các tích chính là những thặng dư đó theo thứ tự khác, và $a^{p-1}(1\cdot2\cdots(p-1))\equiv1\cdot2\cdots(p-1)\pmod p$. Giản ước thừa số khả nghịch $1\cdot2\cdots(p-1)$.

:::theorem Định lý Euler
Nếu $\gcd(a,n)=1$, thì $a^{\varphi(n)}\equiv1\pmod n$.

Chứng minh tương tự, chỉ dùng $\varphi(n)$ phần tử khả nghịch. Một hệ quả hữu ích: số mũ có thể rút gọn theo modulo $\varphi(n)$. Nếu $e\equiv f\pmod{\varphi(n)}$, thì $a^e\equiv a^f\pmod n$ với mọi phần tử khả nghịch $a$.

### Cấp và phần tử sinh

:::definition Cấp
**Cấp** của phần tử khả nghịch $a$ modulo $n$ là số $r\ge1$ nhỏ nhất thỏa mãn $a^r\equiv1\pmod n$. Nếu cấp theo modulo số nguyên tố $p$ bằng $p-1$, thì $a$ là một **phần tử sinh**: các lũy thừa của nó đi qua mọi thặng dư khác không.

```lab
cycle
```

Hãy thử vài giá trị $g$ với cùng một số nguyên tố. Cấp luôn chia hết $p-1$. Giả sử $a^m\equiv1$ và viết $m=qr+s$ với $0\le s<r$. Khi đó $a^s\equiv1$, và vì $r$ là nhỏ nhất nên $s=0$. Vậy $r\mid m$, và nói riêng $r\mid p-1$.

```python
def order(a, n):
    x, r = a % n, 1
    while x != 1:
        x, r = x * a % n, r + 1
    return r

print([order(g, 13) for g in range(1, 13)])  # [1, 12, 3, 6, 4, 12, 12, 4, 3, 6, 12, 2]
print(pow(2, 100, 101))  # 1
```

Tìm cấp theo cách này mất tới $n$ bước, vô vọng khi $n$ lớn. Máy tính lượng tử có một lối tắt, được giải thích trong bài [tìm chu kỳ](#period).

:::check
$3^{100}\bmod 7$ bằng bao nhiêu?
Theo Fermat, số mũ có thể rút gọn theo modulo 6.
$100=16\cdot6+4$, nên giá trị là $3^4=81\equiv4\pmod7$.
4

:::exercise
Dùng định lý Fermat để chứng tỏ 15 không phải số nguyên tố mà không nêu thừa số nào.
Tính $2^{14}\bmod 15$.
$2^4=16\equiv1$, nên $2^{14}=2^{12}\cdot2^2\equiv4\not\equiv1\pmod{15}$. Một số nguyên tố sẽ cho 1. Vậy 15 là hợp số, và ta chưa hề nhắc đến 3 hay 5.

## Định lý thặng dư Trung Hoa | crt | The Chinese remainder theorem | Proved here

Nếu biết một số theo modulo 3 và modulo 5, bạn biết nó theo modulo 15. Điều này tách một phép tính lớn thành hai phép tính nhỏ, và các bản cài đặt RSA dùng nó để chạy nhanh hơn khoảng bốn lần.

:::theorem Định lý thặng dư Trung Hoa
Cho $\gcd(m,n)=1$. Với mọi $r$ và $s$ có đúng một $x$ modulo $mn$ thỏa mãn $x\equiv r\pmod m$ và $x\equiv s\pmod n$.

:::proof
Theo [Bézout](#euclid), $mu+nv=1$. Đặt $x=rnv+smu$. Theo modulo $m$ ta có $nv\equiv1$ và $mu\equiv0$, nên $x\equiv r$. Tương tự $x\equiv s\pmod n$. Nếu $x$ và $x'$ đều thỏa mãn, thì $m$ và $n$ chia hết $x-x'$, và vì chúng nguyên tố cùng nhau nên $mn$ cũng vậy.

```lab
crt
```

### Công dụng thứ nhất: RSA nhanh hơn

Giải mã RSA tính $c^d\bmod pq$. Chủ khóa biết $p$ và $q$, nên họ tính riêng theo modulo $p$ và modulo $q$ rồi ghép kết quả. Giảm nửa độ dài các số làm mỗi phép nhân rẻ đi khoảng bốn lần và làm số mũ ngắn đi một nửa. Hai phép tính như vậy mất khoảng một phần tư thời gian.

### Công dụng thứ hai: một cuộc tấn công

Nếu máy tính sai ở chỉ một nửa, chữ ký cuối cùng đúng theo modulo $p$ và sai theo modulo $q$. Khi đó hiệu giữa kết quả và giá trị đúng là bội của $p$ nhưng không là bội của $q$, và một phép gcd làm lộ $p$. Một chữ ký lỗi có thể làm lộ khóa riêng. Các bản cài đặt cẩn thận kiểm tra từng chữ ký trước khi gửi đi.

```python
def crt(r, m, s, n):
    return (r * n * pow(n, -1, m) + s * m * pow(m, -1, n)) % (m * n)

print(crt(2, 3, 3, 5))  # 8
```

:::check
Số nào từ 0 đến 76 bằng $2$ modulo 7 và $3$ modulo 11?
Liệt kê 3, 14, 25, 36, 47, 58, 69 và rút gọn từng số theo modulo 7.
$58=8\cdot7+2$ và $58=5\cdot11+3$, nên đáp án là 58.
58

:::exercise
Chứng tỏ rằng $x^2\equiv1\pmod{15}$ có bốn nghiệm.
Giải theo modulo 3 và modulo 5 trước.
Theo modulo mỗi số nguyên tố, nghiệm là $\pm1$. Bốn cách ghép dấu cho $1$, $14$, $4$ và $11$ modulo 15. Hai căn bất ngờ 4 và 11 làm lộ các thừa số: $\gcd(4-1,15)=3$. Ý tưởng này trở lại trong [thuật toán Shor](#shor).

## Kiểm tra tính nguyên tố | primality | Testing for primes | Established

Để tạo một khóa RSA, máy tính phải tìm các số nguyên tố có từ 300 chữ số trở lên. Nó không thể thử phân tích từng ứng viên. Nó dùng một phép thử đòi ứng viên cư xử như một số nguyên tố.

### Phép thử Fermat và lỗ hổng của nó

Nếu $a^{n-1}\not\equiv1\pmod n$ với một $a$ nào đó không chia hết cho $n$, thì $n$ là hợp số. Chiều ngược lại không đúng. Số $561=3\cdot11\cdot17$ thỏa mãn $a^{560}\equiv1$ với mọi $a$ nguyên tố cùng nhau với nó. Những số như vậy gọi là **số Carmichael**.

### Cách vá của Miller và Rabin

Theo modulo một số nguyên tố, các căn bậc hai của 1 chỉ có $1$ và $-1$: nếu $p\mid(x-1)(x+1)$ thì $p$ chia hết một trong hai thừa số. Viết $n-1=2^sd$ với $d$ lẻ và xét dãy $a^d,a^{2d},a^{4d},\dots$ Nếu $n$ là số nguyên tố, dãy kết thúc ở 1, và giá trị ngay trước số 1 đầu tiên phải là $-1$, trừ khi dãy bắt đầu bằng 1.

```lab
millerrabin
```

Đặt $n=561$, phép thử bắt được nó với cơ số 2. Sau đó thử $n=2047=23\cdot89$ với cơ số 2, nó lọt qua, và cơ số 3, nó không lọt.

:::theorem Cận Rabin
Nếu $n$ là hợp số lẻ, tối đa một phần tư số cơ số trong $1,\dots,n-1$ để nó lọt qua.

Ta dùng kết quả này mà không chứng minh. Với 40 cơ số ngẫu nhiên, một hợp số lọt qua với xác suất tối đa $4^{-40}=2^{-80}$. Với ứng viên được chọn ngẫu nhiên, khả năng thực tế còn nhỏ hơn nhiều.

```python
import random

def is_probable_prime(n, rounds=40):
    if n < 4:
        return n in (2, 3)
    if n % 2 == 0:
        return False
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    for _ in range(rounds):
        x = pow(random.randrange(2, n - 1), d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True

print(is_probable_prime(561), is_probable_prime(2 ** 127 - 1))  # False True
```

Hãy dùng cơ số ngẫu nhiên. Nếu chương trình chỉ thử các cơ số cố định đã biết, kẻ tấn công có thể tạo ra một hợp số lọt qua, và việc này đã được thực hiện với các thư viện có thật.

:::check
$n-1=2^s d$ với $d$ lẻ. $s$ bằng bao nhiêu khi $n=2021$?
Chia 2020 cho 2 nhiều lần nhất có thể.
$2020=4\cdot505$, nên $s=2$.
2

:::exercise
Vì sao bộ sinh khóa phải dùng số nguyên tố ngẫu nhiên, chứ không chỉ lớn?
Nghĩ đến kẻ tấn công có một danh sách các số nguyên tố đã biết.
Kẻ tấn công có thể chia modulo công khai cho mọi số nguyên tố mà người ta có thể chọn, như các số nguyên tố kỷ lục hoặc gần số tròn. An toàn đòi hỏi số lựa chọn nhiều đến mức không thể dò hết danh sách.

## Phân tích thừa số khó đến mức nào | factoring | How hard is factoring? | Established

RSA mạnh đúng bằng mức yếu của thuật toán phân tích thừa số tốt nhất. Bài này đi từ phương pháp hiển nhiên đến phương pháp tốt nhất đã biết.

### Ba phương pháp

| Phương pháp | Công việc cho $n$ có thừa số $p$ | Phù hợp với |
|---|---|---|
| Chia thử | khoảng $p$ bước, tối đa $\sqrt n$ | Thừa số nhỏ |
| Pollard rho | khoảng $\sqrt p$ bước | Thừa số đến khoảng 20 chữ số |
| Sàng trường số tổng quát | chỉ phụ thuộc vào cỡ của $n$ | Các kỷ lục lớn nhất |

**Phương pháp Fermat** đáng nhắc đến vì nó trừng phạt các khóa tồi. Nếu $p$ và $q$ gần nhau, thì $n=a^2-b^2$ với $a$ chỉ lớn hơn $\sqrt n$ một chút, và vài lần thử là tìm ra.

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
print(close_primes(10007 * 10037))  # (10007, 10037)
```

### Sàng trường số

Với $n$ lớn, thời gian chạy của nó vào khoảng

$$\exp\!\left(1.923\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right).$$

Hàm này tăng nhanh hơn mọi đa thức theo số chữ số và chậm hơn hàm mũ. Vì vậy khóa RSA phải dài ra nhanh hơn nhiều so với khóa đối xứng để tăng cùng một mức độ mạnh.

```lab
nfs
```

### Các kỷ lục

RSA-768 bị phân tích năm 2009, RSA-240 (795 bit) năm 2019 và RSA-250 (829 bit) năm 2020. Vào tháng 9 năm 2026, một số thử thách 896 bit được phân tích trong khoảng mười ngày trên tối đa 2.048 bộ xử lý đồ họa. Phương pháp vẫn là sàng trường số. Khóa 1024 bit nay đã nằm trong tầm của các tổ chức lớn. Chưa có kết quả công khai nào đe dọa khóa 2048 bit trên máy tính cổ điển.

:::warning Độ khó là một niềm tin
Chưa ai chứng minh được rằng phân tích thừa số là khó. Ta dựa vào hàng thập kỷ nỗ lực thất bại. Một máy tính lượng tử lớn sẽ làm cho việc này trở nên dễ, như bài [thuật toán Shor](#shor) giải thích.

:::check
Phương pháp Fermat với $n=5959$ bắt đầu từ $a=78$, vì $\sqrt{5959}\approx77.2$. Nó thành công tại $a=80$ với $80^2-5959=441=21^2$. Thừa số nhỏ hơn là bao nhiêu?
Hai thừa số là $a-b$ và $a+b$.
$80-21=59$ và $80+21=101$, và $59\cdot101=5959$.
59

:::exercise
Tăng gấp đôi khóa RSA từ 2048 lên 4096 bit nâng độ mạnh ước tính từ khoảng 110 lên 150 bit. Đổi lại, phép toán với khóa riêng tốn thêm bao nhiêu?
Nhân theo cách học ở trường, hai số dài gấp đôi tốn gấp bốn lần. Số mũ cũng dài hơn.
Mỗi phép nhân tốn khoảng gấp 4 lần và số phép nhân gấp đôi, nên phép toán với khóa riêng chậm hơn khoảng 8 lần. Vì thế ít máy chủ dùng khóa 4096 bit cho mọi kết nối.
