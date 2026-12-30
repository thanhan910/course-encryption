# 11. Họ hàng rộng hơn | Chia nhỏ bí mật, tính toán với số bị giấu, chứng minh mà không kể ra, và mã hóa chuyên dụng

## Chia sẻ bí mật và khóa ngưỡng | sharing | Secret sharing and threshold keys | Proved here

Công ty của Bob có một khóa chính. Nếu chỉ Bob có nó và Bob gặp tai nạn thì mất hết. Nếu cả năm quản lý đều có bản sao thì ai trong số đó cũng lạm dụng được. Điều Bob muốn là: **bất kỳ ba trong năm người cùng nhau** mở được két, còn hai người thì không.

Nghe như một bản hợp đồng pháp lý. Thật ra làm được bằng một cây thước.

### Hai điểm tạo thành một đường thẳng

Hãy bắt đầu với trường hợp nhỏ hơn: hai người, và cần cả hai.

Bí mật là 13. Hãy vẽ một điểm ở độ cao 13 trên mép trái, nơi $x=0$. Giờ kẻ một đường thẳng *bất kỳ* qua đó, ví dụ một đường mà mỗi bước đi lên 2:

- Tại $x=1$ nó ở độ cao 15. Alice nhận điểm này.
- Tại $x=2$ nó ở độ cao 17. Bob nhận điểm này.

Nếu cả hai góp điểm của mình lại, họ đặt cây thước qua hai điểm và đọc được ở mép trái: 13.

Còn một mình Alice thì biết gì? Một điểm. Qua một điểm, bạn kẻ được đường thẳng theo mọi hướng. Nó có thể bắt đầu ở 13, nhưng cũng có thể ở 6 hay ở 100. Alice *không biết gì* về bí mật.

```lab
shamir
```

Hãy di chuyển phỏng đoán của kẻ tấn công. Dù bạn chọn thế nào, đường nét đứt vẫn đi qua mảnh 1. Phỏng đoán nào cũng khớp.

### Ba trong năm

Với ba người, ta cần một đường cong chỉ được xác định khi có ba điểm. Đó là một parabol, $y=s+a_1x+a_2x^2$. Bí mật $s$ lại nằm ở mép trái. Các số $a_1$ và $a_2$ là ngẫu nhiên. Mỗi người trong năm quản lý nhận một điểm trên đó. Ba điểm xác định parabol, hai điểm thì không.

:::definition Chia sẻ bí mật Shamir
Để cần $t$ người, hãy chọn một đa thức ngẫu nhiên $f$ bậc $t-1$ với $f(0)=s$. Người số $i$ nhận $f(i)$. Mọi phép tính đều làm [trên đồng hồ](#fields) với một số nguyên tố lớn.

Có đồng hồ là để không ai đoán được gì từ độ lớn của các con số. Adi Shamir, chữ S trong RSA, công bố cách này năm 1979.

:::theorem
Bất kỳ $t$ mảnh nào cũng cho ra bí mật. Với $t-1$ mảnh, mọi bí mật vẫn có khả năng như nhau.

:::proof
Hai đa thức khác nhau có bậc nhỏ hơn $t$ gặp nhau tại nhiều nhất $t-1$ điểm. Vậy $t$ điểm chỉ để lại một đa thức. Nếu chỉ biết $t-1$ mảnh, hãy lấy một ứng viên bất kỳ cho bí mật làm thêm một điểm tại $x=0$. Tổng cộng có $t$ điểm, và đúng một đa thức đi qua chúng. Vậy với mỗi ứng viên có đúng một đường cong, và mọi đường cong đều có khả năng được vẽ ra như nhau.

Đó là bí mật tuyệt đối, như với [sổ khóa dùng một lần](#onetimepad). Máy tính nhanh đến đâu cũng không giúp được.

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
print(join(shares[:3]))  # 20261227
print(join([shares[0], shares[2], shares[4]]))  # 20261227
print(join(shares[:2]) == 20261227)  # False
```

`join` tìm đường cong đi qua các điểm rồi đọc giá trị của nó tại 0.

### Không bao giờ ghép lại

Vẫn còn một khoảnh khắc yếu: khi ba quản lý ghép các mảnh, toàn bộ khóa nằm ở một chỗ. **Chữ ký ngưỡng** tránh được cả điều đó. Mỗi người trong ba người dùng mảnh của mình tính ra một phần của chữ ký. Các phần được kết hợp thành một chữ ký bình thường. Khóa đầy đủ không bao giờ tồn tại ở bất cứ đâu.

:::check
Với "3 trong 5", bao nhiêu người có thể làm mất mảnh của mình mà bí mật vẫn chưa mất?
Phải còn lại ba người.
$5-3=2$.
2

:::exercise
Một đồng nghiệp có ý đơn giản hơn: cắt đôi khóa 256 bit rồi đưa cho hai người mỗi người một nửa. Vì sao cách đó tệ hơn?
Giờ một người biết được bao nhiêu?
Nửa cái khóa. Người đó chỉ còn phải thử $2^{128}$ khả năng thay vì $2^{256}$. Với khóa 128 bit thì chỉ còn $2^{64}$, và chừng đó thì làm được. Cách tốt hơn cho hai người: một người nhận số ngẫu nhiên $r$, người kia nhận khóa $\oplus\,r$. Khi đó mỗi người chỉ có toàn nhiễu.

## Tính toán trên dữ liệu mã hóa | homomorphic | Computing on encrypted data | Established

Năm đồng nghiệp muốn biết mức lương trung bình của họ, nhưng không ai muốn nói ra lương của mình. Một dịch vụ đám mây có thể tính giúp. Nhưng khi đó dịch vụ biết hết các mức lương. Có ai tính toán được với những con số mà không nhìn thấy chúng không?

Hãy tưởng tượng chiếc hộp găng tay của thợ kim hoàn: một hộp kính khóa kín có găng tay gắn sẵn bên trong. Người thợ thò tay vào và gia công được miếng vàng. Người thợ không lấy nó ra được. Ta đang tìm một hộp găng tay cho các con số.

### Bạn đã thấy một cái rồi

Trong bài về [các lỗ hổng của RSA sách giáo khoa](#rsa-practice), Eve nhân hai số đã khóa, và Bob mở tích đó ra. Eve khóa số 2 thành 8, lấy số 4 mà Alice đã khóa thành 31, rồi nhân. Kết quả mở ra là $2\cdot4=8$. Ở đó, nó là một điểm yếu. Ở đây, nó đúng là thứ ta muốn. Chỉ có điều ta cần nó cho phép *cộng*.

### Mẹo của Paillier

Năm 1999, Pascal Paillier tìm ra một phương pháp cho phép cộng. Cốt lõi của nó viết vừa một dòng. Lấy $n=15$ và tính trên đồng hồ $n^2=225$:

$$16^2=256\equiv31=1+2\cdot15$$

$$16^3=4096\equiv46=1+3\cdot15$$

Bạn thấy không? Số 2 được giấu trong 31, số 3 trong 46. Giờ hãy nhân hai con số giấu đó: $31\cdot46=1426$, trên đồng hồ 225 còn dư $76=1+5\cdot15$. Bên trong là $2+3=5$. Có người đã *nhân*, và nhờ vậy đã *cộng*, mà không cần biết số 2 hay số 3.

Dĩ nhiên đến đây thì ai cũng nhìn ra con số bị giấu. Vì vậy mỗi số còn được nhân với một lớp ngụy trang ngẫu nhiên $r^n$, mà chỉ người có các số nguyên tố của $n$ mới gỡ được:

$$E(m)=(1+n)^m\cdot r^n\bmod n^2$$

$$E(a)\cdot E(b)=E(a+b)$$

```lab
paillier
```

Người nhân hai số lớn trong thí nghiệm không hề thấy 20 hay 31. Với chuyện lương, điều đó nghĩa là: ai cũng mã hóa lương của mình, dịch vụ nhân cả năm số, và chỉ tổng số được giải mã. Chia cho năm thì ra mức trung bình.

### Bất kỳ phép tính nào

Nếu làm được cả phép cộng *lẫn* phép nhân, bạn dựng được mọi chương trình từ đó. Suốt một thời gian dài không ai biết có phương pháp nào cho cả hai không. Năm 2009, Craig Gentry tìm ra phương pháp đầu tiên. Nó gọi là **mã hóa đồng cấu toàn phần**, viết tắt là FHE.

Các phương pháp ngày nay giấu con số dưới một chút [nhiễu](#lwe). Mỗi phép tính làm nhiễu to lên. Nếu nhiễu quá to thì con số bị mất. Vì vậy thỉnh thoảng phải làm giảm nhiễu, và bước này tốn kém.

Đó là cái giá: những phép tính như vậy chậm hơn bình thường hàng nghìn đến hàng triệu lần. Không ai chạy trò chơi điện tử theo cách đó. Nhưng nó được dùng cho những câu hỏi nhỏ mà quan trọng: "Mật khẩu này có trong danh sách mật khẩu bị đánh cắp không?" mà không tiết lộ mật khẩu.

:::warning Cố ý cho phép thay đổi
Ai cũng thay đổi được một bản mã như vậy, mục đích của nó là thế. Vì vậy nó không thể bảo vệ khỏi [việc sửa đổi](#aead). Bạn cần thêm thứ khác cho việc đó.

:::check
Hai số được mã hóa bằng phương pháp của Paillier. Dịch vụ phải làm gì với hai bản mã để các số bên trong được cộng lại?
Xem phép tính với 31 và 46.
Nhân chúng với nhau.
nhân|nhan|phép nhân|phep nhan|nhân chúng|nhan chung|multiply|multiplication|product

:::exercise
Bạn có con số đã mã hóa $E(m)$ và muốn có dạng mã hóa của số gấp năm lần, $E(5m)$. Bạn không giải mã được. Bạn làm thế nào?
Gấp năm lần là cộng năm lần.
Nhân bản mã với chính nó sao cho nó xuất hiện năm lần: $E(m)^5=E(m+m+m+m+m)=E(5m)$. Cách này chỉ dùng được vì bạn biết số 5. Với Paillier thì không nhân được hai số *đã mã hóa*. Muốn vậy bạn cần FHE.

## Chứng minh không tiết lộ | zeroknowledge | Zero-knowledge proofs | Established

Ở cửa một quán bar, bạn phải chứng minh mình đã trên 18 tuổi. Bạn đưa thẻ căn cước. Giờ người gác cửa cũng biết tên, địa chỉ và ngày sinh của bạn. Người đó chỉ cần một chữ "rồi".

Có thể chứng minh một điều là đúng mà không tiết lộ gì khác không? Nghe như không thể. Một cái hang cho thấy là được.

### Cái hang

Một cái hang có lối đi vòng tròn. Ở giữa vòng có một cánh cửa khóa. Peggy nói mình biết câu thần chú mở được cửa. Victor không tin. Peggy thì không muốn nói câu đó ra.

```mermaid
flowchart TD
  E["Lối vào, nơi Victor đứng chờ"] --> L["Lối bên trái"]
  E --> R["Lối bên phải"]
  L --> D["Cửa khóa"]
  R --> D
```

1. Peggy đi vào và chọn trái hoặc phải. Victor chờ bên ngoài và không thấy Peggy chọn bên nào.
2. Victor đến chỗ rẽ và gọi: "Hãy ra bằng lối bên trái!" hoặc "bên phải!", tùy thích.
3. Peggy đi ra ở phía Victor muốn.

Nếu biết câu thần chú, lần nào Peggy cũng làm được. Nếu cần thì đi xuyên qua cửa. Nếu không biết, Peggy phải may mắn đang ở đúng phía. Điều đó xảy ra trong một nửa số lần. Sau 20 lượt, kẻ gian dối chỉ còn cơ hội $1/2^{20}$, chưa đến một phần triệu. Victor bị thuyết phục.

Victor biết được gì về câu thần chú? Không gì cả. Victor thậm chí có thể dàn dựng cả cảnh đó thành phim với một người bạn chẳng biết gì: chỉ cần hẹn trước các phía. Một thứ mà bạn tự làm ra được thì không dạy bạn điều gì.

:::definition Chứng minh không tiết lộ
Một cuộc trò chuyện thuyết phục được bên kia rằng một khẳng định là đúng, mà kẻ nói dối chỉ qua được với xác suất cực nhỏ, và bên kia không biết thêm gì ngoài việc khẳng định đó đúng.

### Cũng việc đó với con số

Peggy biết khóa riêng $x$, và ai cũng biết khóa công khai $y=g^x$ trên một đồng hồ. Peggy muốn cho thấy mình biết $x$. Đây là phương pháp của Claus Schnorr.

Hãy lấy đồng hồ 23 và $g=2$. Ở đó các lũy thừa của 2 lặp lại sau 11 bước, nên số mũ được tính trên đồng hồ 11. Bí mật của Peggy là $x=7$, nên $y=2^7\bmod23=13$.

1. Peggy chọn một số ngẫu nhiên, $r=5$, và gửi $t=2^5\bmod23=9$.
2. Victor chọn một thử thách: $c=3$.
3. Peggy gửi $s=r+c\cdot x=5+21=26$, tức là 4 trên đồng hồ 11.
4. Victor kiểm tra xem $g^s=t\cdot y^c$ không. Vế trái $2^4=16$. Vế phải $9\cdot13^3\bmod23=16$. Đúng rồi.

$$g^s=g^{r+cx}=g^r\cdot(g^x)^c=t\cdot y^c$$

Victor thấy $s=4$. Nhưng số ngẫu nhiên $r$ đã trộn vào đó, và Victor không biết $r$. Vì vậy $x$ vẫn được giấu kín.

```python
import secrets
p, q, g = 2039, 1019, 4  # the powers of 4 repeat after q steps
x = 777
y = pow(g, x, p)
r, c = secrets.randbelow(q), secrets.randbelow(q)
t = pow(g, r, p)
s = (r + c * x) % q
print(pow(g, s, p) == t * pow(y, c, p) % p)  # True
```

### Vì sao kẻ nói dối thất bại

Giả sử Peggy trả lời được hai thử thách khác nhau, $c$ và $c'$, cho cùng một $t$. Khi đó $s-s'=(c-c')\cdot x$, và ai cũng tính được $x$ từ đó. Vậy ai trả lời được nhiều hơn một thử thách thì biết $x$. Kẻ nói dối chỉ chuẩn bị trước được nhiều nhất một thử thách.

### Và bỗng nhiên nó thành chữ ký

Việc duy nhất của Victor là chọn một con số không đoán trước được. Một [hàm băm](#hashes) cũng làm được việc đó. Hãy để Peggy tự tính thử thách: $c=H(t\,\|\,\text{thông điệp})$. Peggy không tác động được đến kết quả. Giờ không cần ai trả lời nữa, và Peggy viết được mọi thứ ra giấy. Đây là một **chữ ký số**. Ed25519 và [ML-DSA](#mldsa) mới được xây theo cách này. Mẹo này gọi là **phép biến đổi Fiat–Shamir**.

### Nó dùng để làm gì

Các phiên bản hiện đại chứng minh được rằng cả một chương trình đã chạy đúng, và việc kiểm tra chỉ mất vài mili giây. Bạn sẽ gặp các tên **SNARK** và **STARK**. Chúng được dùng trong tiền kỹ thuật số và trong thẻ căn cước số: "trên 18 tuổi: đúng", và không gì hơn.

:::check
Trong cái hang, kẻ gian dối qua được mỗi lượt với xác suất $\frac12$. Ít nhất bao nhiêu lượt thì cơ hội của kẻ đó dưới một phần nghìn?
So $2,4,8,16,\dots$ với 1000.
$2^{10}=1024$, nên cần 10 lượt.
10

:::exercise
Victor lười nên lúc nào cũng gửi thử thách $c=3$. Kẻ nói dối không biết $x$ thuyết phục Victor bằng cách nào?
Kẻ nói dối biết trước cái gì sắp đến. Hãy làm ngược từ cuối.
Trước hết kẻ đó chọn $s$ ngẫu nhiên rồi tính $t$ cho khớp: $t=g^s\cdot y^{-3}$. Kẻ đó gửi $t$ này, nhận số 3 như dự kiến, rồi trả lời bằng $s$. Phép kiểm tra đúng. Trong cái hang, điều đó tương đương với việc Victor luôn gọi "bên trái". Vậy thử thách phải không đoán trước được.

## Mã hóa chuyên dụng | specialised | Special-purpose encryption | Established

Đa số công việc được giải quyết bằng [AES-GCM và trao đổi khóa](#hybrid). Một số việc có điểm oái oăm riêng, và có những phương pháp riêng cho chúng. Bạn không cần biết chế tạo chúng. Nhưng nếu một sản phẩm hứa hẹn "mã hóa giữ nguyên định dạng", bạn nên biết điều đó nghĩa là gì và phải hỏi gì.

### Không còn chỗ trên ổ đĩa

Máy tính xách tay của bạn mã hóa ổ đĩa. Ổ đĩa lưu dữ liệu theo từng cung, chẳng hạn 4.096 byte. Sau khi mã hóa, cung đó vẫn phải có đúng 4.096 byte. Không có chỗ cho [thẻ hay nonce](#aead).

Vì vậy phương pháp **AES-XTS** dùng *vị trí* thay thế: cùng dữ liệu nhưng ở cung 5 trông khác với ở cung 6. Cách này bảo vệ tốt khi máy bị đánh cắp. Nhưng không có thẻ thì thay đổi không bị phát hiện. Nếu có người đặt lại một cung cũ, máy tính không nhận ra.

### Một ô có 16 chữ số

Một hệ thống ngân hàng cũ có ô cho số thẻ: đúng 16 chữ số. Các byte đã mã hóa không vừa vào đó. **Mã hóa giữ nguyên định dạng** biến 16 chữ số thành 16 chữ số *khác*. Nó hoạt động như [mẹo của Feistel](#blockciphers), chỉ là với chữ số thập phân.

Hãy cẩn thận với những ô nhỏ: mã PIN 4 chữ số chỉ có 10.000 khả năng, và Eve cứ thế thử hết. Tiêu chuẩn đòi hỏi ít nhất một triệu.

### Tìm kiếm mà không đọc

Một cơ sở dữ liệu phải tìm mọi khách hàng ở Sydney, dù tên thành phố đã được mã hóa. Điều này làm được nếu cùng đầu vào luôn cho cùng đầu ra. Nhưng khi đó Eve đếm được. Giá trị mã hóa xuất hiện nhiều nhất có lẽ là thành phố lớn nhất. Đó là [cách tấn công bảng chữ cái xáo trộn](#frequency), sau 1.100 năm.

### Địa chỉ thư làm khóa công khai

Sẽ ra sao nếu bạn chẳng cần tra khóa công khai của Bob, vì nó đơn giản là `bob@example.com`? Có thứ như vậy, gọi là **mã hóa dựa trên danh tính**. Cái giá: một văn phòng trung tâm tạo ra mọi khóa riêng, nên đọc được tất cả. Nó hợp với một công ty, không hợp với cả thế giới.

### Ứng dụng nhắn tin: mỗi tin một khóa mới

Signal và WhatsApp mã hóa **đầu cuối**: chỉ các điện thoại có khóa, công ty thì không. Ngoài ra, khóa thay đổi theo từng tin nhắn. Khóa kế tiếp $K_{i+1}$ và khóa cho tin nhắn $M_i$ được tính từ khóa hiện tại bằng một hàm một chiều:

$$K_i\ \longrightarrow\ K_{i+1},\ M_i$$

Sau đó khóa cũ bị xóa. Nếu ai đó đánh cắp điện thoại của bạn, kẻ đó không tính ngược lại để đọc những tin đã xóa được. Thêm nữa, một lần [trao đổi khóa](#keyexchange) mới cứ liên tục được trộn vào, nên sau một thời gian kẻ trộm bị đẩy ra ngoài. Đây gọi là **bánh cóc kép** (double ratchet), vì giống như bánh cóc, nó chỉ quay theo một chiều.

### Phân phối khóa lượng tử

**QKD** gửi từng hạt ánh sáng đơn lẻ qua cáp quang. Ai nghe lén thì làm chúng thay đổi, và điều đó bị phát hiện. Nghe thật hoàn hảo. Nhưng nó cần thiết bị và đường truyền đặc biệt, chỉ hoạt động trong khoảng cách giới hạn, và không trả lời được câu hỏi "ai đang ở đầu bên kia?" Vì vậy các cơ quan an ninh ở Mỹ và Anh khuyên dùng [mật mã hậu lượng tử](#lattices) thay thế. Đó là phần mềm bình thường cho máy tính bình thường.

### Giấu đi thay vì mã hóa

**Kỹ thuật giấu tin** che giấu *việc có* một thông điệp, chẳng hạn trong những bit cuối của các điểm ảnh trên một tấm ảnh du lịch. Đó không phải là mã hóa. Ai biết phải nhìn vào đâu thì đọc được hết. Nếu làm vậy, hãy mã hóa trước rồi mới giấu.

:::check
Trong hai thứ này, cái nào cần thiết bị quang học đặc biệt: QKD hay mật mã hậu lượng tử?
Một trong hai chỉ là phần mềm.
QKD.
QKD

:::exercise
Một nhà cung cấp quảng cáo: "Cột mã hóa có chức năng tìm kiếm!" Bệnh viện muốn dùng nó cho nhóm máu. Bạn nói gì?
Có bao nhiêu nhóm máu, và mỗi nhóm phổ biến đến đâu?
Chỉ có 8 nhóm, và ai cũng tra được mỗi nhóm phổ biến đến mức nào. Nếu cùng đầu vào luôn cho cùng đầu ra, người ta chỉ cần đếm các giá trị đã mã hóa rồi ghép lại. Việc mã hóa hầu như không che giấu được gì. Kiểu tìm kiếm này chỉ hợp với những cột mà gần như mọi giá trị đều khác nhau.
