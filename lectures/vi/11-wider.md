# 11. Đại gia đình mật mã | Chia nhỏ bí mật, tính trên dữ liệu ẩn, chứng minh mà không tiết lộ, và mã hóa chuyên dụng

## Chia sẻ bí mật và khóa ngưỡng | sharing | Secret sharing and threshold keys | Proved here

Một công ty không muốn chỉ một người giữ khóa chủ, cũng không muốn mất khóa khi người đó nghỉ việc. Chia sẻ bí mật phát ra các mảnh sao cho 3 người bất kỳ trong 5 người khôi phục được khóa, còn 2 người bất kỳ thì không biết gì.

### Đường thẳng và điểm

Hai điểm xác định một đường thẳng. Một điểm thì không.

```lab
shamir
```

:::definition Hệ Shamir
Chọn số nguyên tố $p$ lớn hơn bí mật $s$. Với ngưỡng $t$, chọn ngẫu nhiên $a_1,\dots,a_{t-1}$ và đặt $f(x)=s+a_1x+\dots+a_{t-1}x^{t-1}\pmod p$. Người thứ $i$ nhận $(i,f(i))$.

:::theorem
Bất kỳ $t$ mảnh nào cũng xác định $s$. Bất kỳ $t-1$ mảnh nào cũng phù hợp với mọi bí mật có thể có, mỗi bí mật theo đúng một cách.

:::proof
Hai đa thức khác nhau có bậc nhỏ hơn $t$ trên một trường trùng nhau ở tối đa $t-1$ điểm, vì hiệu của chúng có tối đa $t-1$ nghiệm. Vậy $t$ điểm xác định $f$ và do đó $s=f(0)$. Khi chỉ có $t-1$ mảnh và một ứng viên $s'$ bất kỳ, $t$ điểm gồm $(0,s')$ và các mảnh xác định đúng một đa thức. Vì các hệ số được chọn ngẫu nhiên đều, mọi ứng viên có khả năng như nhau.

Tính bí mật ở đây là hoàn hảo, như với [sổ khóa dùng một lần](#onetimepad). Không sức mạnh tính toán nào giúp được.

```python
import secrets
P = 2**127 - 1

def split(s, t, n):
    f = [s] + [secrets.randbelow(P) for _ in range(t - 1)]
    return [(x, sum(c * pow(x, k, P) for k, c in enumerate(f)) % P) for x in range(1, n + 1)]

def join(shares):
    total = 0
    for i, (xi, yi) in enumerate(shares):
        w = 1
        for j, (xj, _) in enumerate(shares):
            if i != j:
                w = w * xj * pow(xj - xi, -1, P) % P
        total = (total + yi * w) % P
    return total

shares = split(20261227, 3, 5)
print(join(shares[:3]), join([shares[0], shares[2], shares[4]]))  # 20261227 20261227
print(join(shares[:2]) == 20261227)  # False
```

### Không bao giờ ghép khóa lại

Khi các mảnh được ghép, khóa đầy đủ tồn tại ở một nơi trong chốc lát. **Mật mã ngưỡng** tránh cả điều đó. Mỗi người tham gia tính một phần chữ ký, và các phần kết hợp thành một chữ ký thông thường. Một số nhà cung cấp chứng chỉ và nhiều đơn vị lưu ký tiền mã hóa làm việc theo cách này. **Tính toán nhiều bên** mở rộng ý tưởng cho mọi phép tính trên các đầu vào riêng tư.

:::check
Trong hệ 3 trên 5, bao nhiêu người có thể làm mất mảnh của mình mà bí mật vẫn còn?
Phải còn lại ba người.
$5-3=2$.
2

:::exercise
Có người cắt một khóa 256 bit làm hai nửa và đưa mỗi người một nửa. Hãy so cách này với chia sẻ 2 trên 2 đúng nghĩa.
Một nửa làm lộ bao nhiêu?
Ai có một nửa chỉ cần $2^{128}$ lần đoán thay vì $2^{256}$, và với khóa 128 bit thì chỉ còn $2^{64}$. Chia sẻ 2 trên 2 đúng nghĩa đưa cho một người $r$ ngẫu nhiên và người kia $k\oplus r$. Mỗi mảnh riêng lẻ không làm lộ gì.

## Tính toán trên dữ liệu mã hóa | homomorphic | Computing on encrypted data | Established

Một dịch vụ đám mây có thể cộng tiền lương của các bạn mà không nhìn thấy chúng không? Với mã hóa đồng cấu thì có.

:::definition Mã hóa đồng cấu
Một hệ mã trong đó một phép toán trên các bản mã tương ứng với một phép toán trên các bản rõ, chẳng hạn $D\big(E(a)\odot E(b)\big)=a+b$.

### Đồng cấu một phần

RSA sách giáo khoa có tính nhân: $a^eb^e=(ab)^e$. Khi [mã hóa](#rsa-practice), đó là một điểm yếu. **Hệ Paillier** có tính cộng. Với $n=pq$ và một $r$ ngẫu nhiên nguyên tố cùng nhau với $n$,

$$E(m)=(1+n)^m\,r^n\bmod n^2,\qquad E(a)E(b)=(1+n)^{a+b}(r_ar_b)^n=E(a+b).$$

```lab
paillier
```

Giải mã dùng $(1+n)^m\equiv1+mn\pmod{n^2}$, vì mọi số hạng tiếp theo của khai triển nhị thức đều chứa $n^2$.

### Đồng cấu hoàn toàn

Nếu một hệ cho phép cộng **và** nhân bao nhiêu lần cũng được, thì mọi chương trình đều viết được theo cách đó. Craig Gentry tìm ra hệ đầu tiên như vậy năm 2009. Các phiên bản ngày nay dựa trên [lưới có nhiễu](#lwe). Mỗi phép toán làm nhiễu tăng lên, phép nhân tăng nhiều nhất. Một bước gọi là **bootstrapping** giải mã bản mã ngay bên trong lớp mã hóa và nhờ đó làm mới nó.

| Hệ | Giỏi về |
|---|---|
| BFV, BGV | Số nguyên chính xác, nhiều số cùng lúc |
| CKKS | Số thực gần đúng, thống kê, học máy |
| TFHE | Từng bit và số nhỏ, bootstrapping nhanh |

Cái giá vẫn cao. Tùy công việc, một phép tính chậm hơn hàng nghìn đến hàng triệu lần so với tính trên dữ liệu rõ, và bản mã thì lớn. Nó được dùng cho các việc hẹp như tra cứu kín và thống kê kín.

:::warning
Bản mã đồng cấu vốn được thiết kế để có thể biến đổi. Nó không thể an toàn trước [tấn công bản mã chọn trước](#models), nên tính toàn vẹn cần được bảo vệ riêng. Nó cũng không che giấu phép tính nào đang được thực hiện, trừ khi bạn chú ý đến điều đó.

:::check
Trong hệ Paillier, phép toán nào trên hai bản mã sẽ cộng hai thông điệp?
Xem công thức.
Phép nhân modulo $n^2$.
nhân|phép nhân|nhan|phep nhan|multiplication

:::exercise
Bạn có $E(m)$ theo Paillier và muốn có $E(5m)$ mà không giải mã. Làm thế nào?
Nhân với 5 là cộng lặp lại.
Nhân bản mã với chính nó năm lần: $E(m)^5=E(5m)$. Nói chung $E(m)^k=E(km)$ với $k$ đã biết. Không thể tính tích của hai số **đã mã hóa** theo cách này.

## Chứng minh không tiết lộ | zeroknowledge | Zero-knowledge proofs | Established

Bạn có thể chứng minh mình biết mật khẩu mà không nói ra. Bạn có thể chứng minh mình trên 18 tuổi mà không đưa ngày sinh. Một chứng minh không tiết lộ tri thức thuyết phục người kiểm tra rằng một mệnh đề là đúng và không để lộ gì khác.

:::definition
Một giao thức giữa người chứng minh và người kiểm tra là **chứng minh không tiết lộ tri thức** nếu nó **đầy đủ** (người chứng minh trung thực thuyết phục được), **vững chắc** (khẳng định sai chỉ thành công với xác suất không đáng kể) và **không tiết lộ tri thức** (người kiểm tra có thể tự tạo ra toàn bộ cuộc trò chuyện một mình).

### Giao thức Schnorr

Người chứng minh biết $x$ với $y=g^x$ trong một [nhóm](#groups) cấp nguyên tố $q$.

```mermaid
sequenceDiagram
  participant P as Người chứng minh, biết x
  participant V as Người kiểm tra, biết y
  P->>V: t = g^r với r ngẫu nhiên
  V->>P: thử thách ngẫu nhiên c
  P->>V: s = r + c·x mod q
  Note over V: chấp nhận nếu g^s = t·y^c
```

Nó hoạt động vì $g^s=g^{r+cx}=t\,y^c$.

**Vì sao nó vững chắc.** Giả sử người chứng minh trả lời được hai thử thách $c\ne c'$ cho cùng một $t$. Khi đó $s-s'=(c-c')x$, nên $x=(s-s')(c-c')^{-1}$. Ai trả lời được nhiều hơn một thử thách thì biết $x$.

**Vì sao không có gì rò rỉ.** Ai cũng có thể chọn $s$ và $c$ trước rồi tính $t=g^sy^{-c}$. Cách này cho một cuộc trò chuyện trông giống hệt cuộc thật. Thứ bạn tự làm ra được thì không dạy bạn điều gì.

```python
import secrets
p, q, g = 2039, 1019, 4  # p = 2q + 1, g has order q
x = 777
y = pow(g, x, p)
r, c = secrets.randbelow(q), secrets.randbelow(q)
t, s = pow(g, r, p), 0
s = (r + c * x) % q
print(pow(g, s, p) == t * pow(y, c, p) % p)  # True
```

### Từ trò chuyện đến chữ ký

Thay thử thách của người kiểm tra bằng một giá trị băm, $c=H(t\,\|\,\text{thông điệp})$. Khi đó không cần trò chuyện nữa, và kết quả là một **chữ ký**. Bước này gọi là **phép biến đổi Fiat–Shamir**. Ed25519 và [ML-DSA](#mldsa) được xây theo cách này. Hãy để ý rằng dùng lại $r$ sẽ làm lộ $x$, cùng một sai lầm như trong [ECDSA](#signatures).

### Các ứng dụng hiện đại

**SNARK** và **STARK** chứng minh rằng cả một chương trình đã chạy đúng, với một chứng minh ngắn và kiểm tra nhanh. Chúng được dùng trong blockchain và định danh số. STARK chỉ dựa vào hàm băm và được coi là an toàn trước máy tính lượng tử. SNARK dựa trên phép ghép cặp thì không.

:::check
Một người chứng minh gian lận chỉ trả lời được một trong $2^{k}$ thử thách. $k$ nhỏ nhất là bao nhiêu để cơ hội của họ dưới một phần triệu?
So các lũy thừa của 2 với $10^6$.
$2^{20}=1048576$, nên $k=20$.
20

:::exercise
Một người kiểm tra luôn gửi cùng một thử thách $c=7$. Kẻ gian lận làm được gì?
Xem lại lập luận về tính không tiết lộ tri thức.
Họ chọn $s$ ngẫu nhiên và tính $t=g^sy^{-7}$ trước khi bắt đầu. Phép kiểm tra thành công dù họ không biết $x$. Thử thách phải không đoán trước được.

## Mã hóa chuyên dụng | specialised | Special-purpose encryption | Established

Bài này hoàn tất [tấm bản đồ](#families). Bạn hiếm khi tự xây những hệ này, nhưng có thể gặp tên của chúng trong sản phẩm và tiêu chuẩn.

### Mã hóa ổ đĩa

Một sector đĩa có 4.096 byte và sau khi mã hóa vẫn phải có 4.096 byte, nên không có chỗ cho nonce hay thẻ. **AES-XTS** làm mỗi khối phụ thuộc vào vị trí của nó. Kẻ tấn công có ổ đĩa không biết được gì ngoài việc sector nào đã thay đổi. Họ có thể thay sector bằng rác hoặc bằng phiên bản cũ mà không bị phát hiện.

### Mã hóa giữ định dạng

Một trường trong cơ sở dữ liệu cũ chỉ nhận 16 chữ số. **FF1** mã hóa một số 16 chữ số thành một số 16 chữ số khác bằng [mạng Feistel](#blockciphers) trên các chữ số thập phân. Nếu miền giá trị nhỏ, có thể dò hết. Vì vậy NIST yêu cầu ít nhất một triệu giá trị có thể có. Hệ họ hàng FF3 đã bị rút lại sau các cuộc tấn công.

### Mã hóa tất định và tìm kiếm được

Nếu cơ sở dữ liệu phải tìm các giá trị bằng nhau, nó có thể mã hóa tất định. Khi đó đầu vào giống nhau cho đầu ra giống nhau, và [tần suất](#frequency) bị rò rỉ như ở Baghdad 1.100 năm trước. Chỉ dùng nó cho các cột có giá trị hầu như đều khác nhau.

### Tên và chính sách làm khóa

| Loại | Khóa công khai là | Điểm yếu |
|---|---|---|
| **Dựa trên danh tính** (IBE) | Một địa chỉ email | Một trung tâm tính được mọi khóa riêng |
| **Dựa trên thuộc tính** (ABE) | Một chính sách như “bác sĩ VÀ tim mạch” | Như trên, và khó rút lại quyền |
| **Mã hóa phát sóng** | Danh sách người nhận được phép | Truyền hình trả tiền, Blu-ray |
| **Mã hóa lại qua ủy nhiệm** | Đổi được từ Alice sang Bob mà không giải mã | Phải tin bên ủy nhiệm |

### Ứng dụng nhắn tin

Signal, WhatsApp và các ứng dụng khác dùng **mã hóa đầu cuối**: chỉ các thiết bị có khóa. **Double ratchet** tạo khóa mới cho mỗi tin nhắn bằng

$$(K_{i+1},\,M_i)=\mathrm{KDF}(K_i)$$

và liên tục trộn vào một giá trị Diffie–Hellman mới. Tin nhắn cũ vẫn bí mật sau khi khóa bị trộm (bí mật chuyển tiếp), và tin nhắn tương lai lại trở nên bí mật (an toàn sau xâm phạm). Cho nhóm chat có tiêu chuẩn **MLS**. Signal đã thêm các phương pháp hậu lượng tử vào năm 2023 và 2025.

### Phân phối khóa lượng tử

**QKD** gửi từng hạt ánh sáng. Việc nghe lén làm nhiễu chúng và bị phát hiện. Nó cần cáp quang đặc biệt hoặc vệ tinh, có tầm hoạt động hạn chế và vẫn đòi hỏi một kênh đã được xác thực, nên không thay thế được chữ ký. Một số cơ quan an ninh, trong đó có NSA và NCSC của Anh, khuyên dùng [mật mã hậu lượng tử](#lattices) thay cho nó. Đừng nhầm hai thứ: QKD là phần cứng, mật mã hậu lượng tử là phần mềm cho máy tính thông thường.

### Giấu tin

Kỹ thuật giấu tin (steganography) che giấu chính sự tồn tại của thông điệp, chẳng hạn trong các bit thấp nhất của một bức ảnh. Nó không phải là mã hóa. Nếu dùng nó, hãy mã hóa trước.

:::check
Loại mật mã nào cần phần cứng quang học đặc biệt: QKD hay PQC?
Một trong hai chỉ là phần mềm.
QKD.
QKD

:::exercise
Một nhà cung cấp bán giải pháp “mã hóa cột có tìm kiếm” cho cột “nhóm máu”. Vì sao dùng mã hóa tất định ở đây là ý tưởng tồi?
Có bao nhiêu giá trị, và mỗi giá trị xuất hiện thường xuyên ra sao?
Chỉ có 8 nhóm máu với tần suất đã được biết rõ. Ai thấy cột đã mã hóa chỉ việc đếm các giá trị rồi ghép chúng lại. Việc mã hóa làm lộ gần như mọi thứ.
