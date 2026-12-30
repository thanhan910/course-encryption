# 6. Mã hóa bằng khóa chung | Điện thoại của bạn che giấu dữ liệu, nhận ra thay đổi và xử lý mật khẩu như thế nào

## Mã khối và mạng Feistel | blockciphers | Block ciphers and Feistel networks | Established

Giả sử Alice và Bob đã có chung một khóa bí mật ngắn. Họ có nó bằng cách nào là chủ đề của chặng sau. Bây giờ họ muốn dùng nó cho mọi thứ: đơn hàng, ảnh, cuộc gọi video. [Sổ khóa dùng một lần](#onetimepad) cần khóa dài bằng thông điệp nên không dùng được. Ta cần một cỗ máy nhận một khóa *ngắn* và xáo trộn được *bao nhiêu dữ liệu cũng được*.

Cỗ máy quan trọng nhất loại này là **mã khối**. Trong bài này, bạn sẽ thấy nó làm gì và học một cách chế tạo đơn giản đến bất ngờ.

### Một cuốn từ điển lớn đến mức không viết ra được

Mã khối làm việc với những mẩu dữ liệu có kích thước cố định, gọi là **khối**. Với đa số hệ mã hiện đại, một khối là 16 byte, tức 128 bit. Bạn đưa vào một khối và khóa, và nhận ra một khối 16 byte khác trông như nhiễu. Có cùng khóa đó, bạn đi ngược lại được.

Hãy nghĩ đến một cuốn từ điển. Mỗi khối có thể có đều có một mục, và mục đó ghi khối nào sẽ thay thế nó. Mỗi khóa là một cuốn từ điển khác. [Bảng chữ cái xáo trộn](#frequency) ngày xưa cũng là một cuốn từ điển như vậy, với 26 mục, và nó thất bại vì Eve đếm được chữ cái. Cuốn này có $2^{128}$ mục. Một khối 16 chữ cái hầu như không bao giờ lặp lại, nên cách đếm không còn tác dụng.

Không ai lưu nổi cuốn từ điển đó. Vì vậy hệ mã phải *tính* từng mục từ khóa, thật nhanh, và theo cách trông hoàn toàn tùy tiện với người không có khóa.

:::definition Mã khối
**Mã khối** biến một khối và một khóa thành một khối khác cùng kích thước. Với mỗi khóa cố định, không có hai khối nào cho cùng kết quả, nên có khóa thì luôn hoàn tác được.

### Bài toán: xáo thật kỹ mà vẫn đi ngược được

Để làm Eve rối, ta muốn đặt ở giữa một hàm thật lung tung. Nhưng một hàm đủ lung tung thì thường không hoàn tác được. Ví dụ, lấy hàm "bình phương số đó, cộng 3, giữ số dư modulo 16". Nó biến 4 thành $16+3=19$, tức là 3. Nó cũng biến 12 thành $144+3=147$, cũng là 3. Nhìn kết quả 3, không ai biết trước đó là 4 hay 12.

Đầu những năm 1970, Horst Feistel, làm việc tại IBM, tìm ra một mẹo để vẫn dùng được những hàm như vậy.

### Mẹo của Feistel, làm bằng tay

Cắt khối thành nửa trái và nửa phải. Giả sử hai nửa là 9 và 4. Hàm lung tung $F$ là hàm ở trên.

1. Tính $F$ của nửa *phải*: $F(4)=3$.
2. XOR kết quả vào nửa *trái*: $9\oplus3=10$. (Theo bit: $1001\oplus0011=1010$.)
3. Đổi chỗ hai nửa. Khối mới là 4 và 10.

Bây giờ đi ngược lại. Ta thấy 4 và 10, và biết nửa phải cũ là 4, vì nó chỉ bị chuyển chỗ. Vậy ta tính lại được $F(4)=3$, *theo chiều xuôi*. Sau đó $10\oplus3=9$, vì [XOR hai lần với cùng một giá trị](#bits) thì triệt tiêu. Ta lại có 9 và 4.

Ta chưa hề phải hoàn tác $F$. Toàn bộ mẹo là thế. Trong một hệ mã thật, $F$ còn dùng cả khóa, và bước này được lặp lại qua nhiều **vòng**, vì sau một vòng thì một nửa khối vẫn chưa đổi.

$$L_{\text{mới}}=R,\qquad R_{\text{mới}}=L\oplus F(R,\text{khóa})$$

```lab
feistel
```

Thí nghiệm làm việc này đến sáu vòng, với một hàm có trộn khóa. Dòng chữ dưới bảng cho thấy chạy các vòng theo thứ tự ngược sẽ khôi phục lại lúc đầu. Hãy đổi khóa đi 1 đơn vị và xem hàng cuối thay đổi thế nào.

### Từ DES đến AES

**DES**, tiêu chuẩn của Mỹ năm 1977, được làm theo cách này, với 16 vòng. Thiết kế của nó đã đứng vững suốt ngần ấy năm. Nhưng khóa của nó chỉ có 56 bit, và năm 1998 một [chiếc máy chuyên dụng đã thử hết](#complexity). Để chữa cháy, người ta chạy DES ba lần với các khóa khác nhau. **3DES** này chậm, và khối 8 byte của nó quá nhỏ so với lượng dữ liệu ngày nay. Nó đã bị cho nghỉ.

Thay thế nó là **AES**, với khối 16 byte và khóa 16, 24 hoặc 32 byte. Đó là chủ đề của bài sau. Bạn cũng có thể gặp Camellia, ARIA và SM4. Đó là các tiêu chuẩn của Nhật Bản, Hàn Quốc và Trung Quốc, và được coi là an toàn.

:::check
Dùng cùng hàm "bình phương, cộng 3, lấy số dư modulo 16". Hai nửa là 5 và 2. $F(2)$ bằng bao nhiêu?
Tính $2\cdot2+3$.
$4+3=7$. Hai nửa mới sẽ là 2 và $5\oplus7=2$.
7

:::exercise
Vì sao một hệ mã Feistel chỉ có một vòng là vô dụng?
Hãy nhìn hai nửa sau một vòng. Nửa nào đã thay đổi?
Nửa trái mới chỉ là nửa phải cũ. Vậy một nửa thông điệp vẫn nằm lộ ra đó. Phải sau nhiều vòng thì mỗi phần mới phụ thuộc vào mọi phần khác và vào khóa.

## Bên trong AES | aes | Inside AES | Standard

AES có lẽ là hệ mã được dùng nhiều nhất thế giới. Điện thoại của bạn dùng nó cho bộ nhớ, trình duyệt dùng nó cho đa số trang web, và ứng dụng nhắn tin dùng nó cho các cuộc trò chuyện. Nó được chọn vào năm 2000 sau một cuộc thi công khai, trong đó các chuyên gia khắp thế giới tấn công đề xuất của nhau. Người thắng là hai nhà khoa học Bỉ, Joan Daemen và Vincent Rijmen.

Nó không có nguyên liệu bí mật nào. Nó dùng hai ý tưởng từ thời giấy bút, [thay thế](#frequency) và [chuyển chỗ](#transposition), rồi lặp lại cho đến khi không còn gì nhận ra được.

### Khối dưới dạng một hình vuông

Viết 16 byte của một khối vào một hình vuông 4 hàng 4 cột. Sau đó AES chạy qua 10 vòng. (Với khóa dài hơn thì 12 hoặc 14 vòng.) Mỗi vòng có bốn bước:

```mermaid
flowchart TD
  P["Khối 16 byte"] --> A0["XOR với khóa"]
  A0 --> S["1. Thay mọi byte"]
  S --> R["2. Dịch các hàng"]
  R --> M["3. Trộn từng cột"]
  M --> K["4. XOR với khóa của vòng"]
  K -->|"vòng tiếp theo"| S
  K --> C["Bản mã, sau 10 vòng"]
```

1. **Thay mọi byte** (SubBytes). Một bảng cố định gồm 256 mục cho biết byte nào thay byte nào. Bảng này công khai. Nó được làm từ [các nghịch đảo trong trường của byte](#fields), nhờ đó nó thiếu quy luật ở mức cao nhất có thể.
2. **Dịch các hàng** (ShiftRows). Hàng đầu đứng yên. Hàng thứ hai dịch sang trái một chỗ, hàng thứ ba hai chỗ, hàng thứ tư ba chỗ. Các byte cùng một cột sẽ rơi vào bốn cột khác nhau.
3. **Trộn từng cột** (MixColumns). Bốn byte của một cột được kết hợp với nhau, sao cho mỗi byte mới phụ thuộc vào cả bốn byte cũ.
4. **Trộn khóa vào** (AddRoundKey). Từ khóa chính, máy tính ra một **khóa vòng** riêng cho mỗi vòng rồi XOR vào hình vuông. Không có bước này thì ai cũng hoàn tác được hệ mã.

Vòng cuối bỏ bước 3, vì khi không còn vòng nào theo sau thì bước đó chẳng thêm được gì.

### Xem một bit lan ra

Các bước này cùng nhau làm được gì? Hãy lấy hai thông điệp chỉ khác nhau một bit, mã hóa cả hai rồi so sánh.

```lab
aes
```

Các ô được tô sáng là những ô khác nhau. Đặt số vòng là 0: một byte khác nhau. Sau vòng 1, byte đó đã được thay và trộn vào cột của nó, nên có 4 byte khác nhau. Ở vòng 2, các hàng bị dịch nên 4 byte này rơi vào bốn cột khác nhau, và mỗi cột lại được trộn. Giờ cả 16 byte đều khác. Các vòng còn lại bảo đảm rằng không ai tìm được dấu vết của trật tự này.

Đây chính là **tính lan truyền** mà bảng chữ cái xáo trộn không có. Một chương trình nhỏ dùng thư viện AES thật xác nhận điều đó:

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

def aes(block):
    e = Cipher(algorithms.AES(bytes(16)), modes.ECB()).encryptor()
    return e.update(block) + e.finalize()

a = aes(b"PAY 100 DOLLARS.")
b = aes(b"PAY 900 DOLLARS.")
print(sum(bin(x ^ y).count("1") for x, y in zip(a, b)))  # 59
```

Chỉ đổi một chữ số, mà 59 trong 128 bit đầu ra khác nhau. Khoảng một nửa, như thể hai kết quả chẳng liên quan gì đến nhau.

### Vì sao cái bảng quan trọng đến thế

Riêng các bước 2, 3 và 4 thì vô giá trị, dù lặp lại bao nhiêu lần. Chúng đều "tuyến tính", nghĩa là mỗi bit đầu ra chỉ là XOR của một số bit đầu vào và bit khóa. Một hệ thống như vậy là một tập phương trình đơn giản, và Eve giải được như bài tập ở trường. Cái bảng không có quy luật ở bước 1 phá hỏng các phương trình này. Vậy chỉ thay thế thì yếu, chỉ trộn thì yếu, còn cả hai cùng nhau thì mạnh.

Nếu bạn muốn xem bước 3 dưới dạng công thức, đây là công thức cho một cột. Phép nhân là phép nhân dành cho [byte](#fields). Bạn có thể bỏ qua mà không mất gì.

$$\begin{bmatrix}b_0\\b_1\\b_2\\b_3\end{bmatrix}=\begin{bmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{bmatrix}\begin{bmatrix}a_0\\a_1\\a_2\\a_3\end{bmatrix}$$

### Nó an toàn đến mức nào?

Sau 25 năm bị những người giỏi nhất trong ngành tấn công, cách nhanh nhất đã biết để phá AES-128 hầu như không hơn gì thử hết $2^{128}$ khóa. Nên chọn độ dài khóa nào? AES-128 hiện nay an toàn. AES-256 chậm hơn một chút và chừa thêm khoảng dự phòng trong trường hợp có [máy tính lượng tử](#grover) lớn. Nếu không có lý do phải tiết kiệm thời gian, hãy chọn 256.

:::check
Có bao nhiêu byte khác nhau sau vòng 1, nếu lúc đầu hai thông điệp khác nhau ở một byte?
Byte bị đổi được trộn vào cột của nó.
Cả 4 byte của một cột.
4

:::exercise
Hãy tưởng tượng AES không có bước ShiftRows. Chuyện gì xảy ra với bốn cột, và vì sao như vậy là không tốt?
Khi đó còn bước nào nối cột này với cột khác?
Không còn bước nào. Mỗi cột sẽ đứng riêng suốt mười vòng, nên hệ mã thật ra là bốn hệ mã tách rời với khối chỉ 4 byte. Eve có thể tấn công riêng từng cái, chẳng hạn bằng cách lập một cuốn từ điển có $2^{32}$ mục.

## Chế độ hoạt động | modes | Modes of operation | Standard

AES xáo trộn 16 byte. Bức ảnh của Alice có 3 triệu byte. Ý tưởng hiển nhiên là cắt bức ảnh thành các khối rồi mã hóa lần lượt từng khối. Ý tưởng này tự nhiên đến mức các lập trình viên vẫn mắc phải, và nó là một thảm họa. Hãy xem vì sao, và nên làm gì thay thế.

### Ý tưởng hiển nhiên để lộ bức hình

```lab
ecb
```

Trước hết chọn "Không mã hóa" và nhìn bức hình. Sau đó chọn ECB. Từng khối đều được mã hóa bằng AES hoàn hảo, vậy mà bạn vẫn thấy khuôn mặt.

Lý do nằm ở cuốn từ điển trong [bài đầu của chặng này](#blockciphers). Cùng một khối luôn cho cùng một kết quả. Mọi khối của phần nền đều giống nhau, nên bản mã của chúng cũng giống nhau. Màu sắc đã đổi, còn hình dáng thì không. Đây lại là bảng chữ cái xáo trộn, chỉ có điều chữ cái to hơn.

Cách làm đơn giản này gọi là **ECB**, "sổ mã điện tử". Đừng bao giờ dùng nó. Nếu thấy nó trong một chương trình, bạn đã tìm ra một lỗi.

Ta cần một quy tắc khiến các khối giống nhau trông khác nhau. Một quy tắc như vậy gọi là **chế độ hoạt động**.

### Chế độ đếm: tự làm ra sổ khóa

Đây là một quy tắc thanh thoát. Đừng mã hóa bức ảnh. Hãy mã hóa các số 1, 2, 3, 4, cứ thế tiếp tục:

1. Mã hóa số 1 bằng AES. Kết quả là 16 byte trông ngẫu nhiên. XOR chúng với khối đầu tiên của bức ảnh.
2. Mã hóa số 2, rồi XOR kết quả với khối thứ hai.
3. Tiếp tục đến hết.

Các số đã mã hóa đóng vai trò của [sổ khóa dùng một lần](#onetimepad). Chúng không bao giờ lặp lại, vì các con số không lặp lại. Bob có cùng khóa nên tính được cùng sổ khóa đó và XOR để bỏ nó đi. Đây là **chế độ đếm**, hay CTR. Quay lại thí nghiệm và chọn CTR: khuôn mặt đã biến mất.

Có một chi tiết sống còn. Nếu Alice gửi bức ảnh thứ hai và lại bắt đầu từ số 1, Alice dùng cùng sổ khóa hai lần, và ta biết điều đó nghĩa là gì. Vì vậy mỗi thông điệp có một số riêng chỉ dùng một lần, gọi là **nonce**, và AES mã hóa "nonce cùng với số đếm". Nonce được gửi kèm công khai. Viết bằng ký hiệu, với $\|$ nghĩa là "viết nối tiếp nhau":

$$c_i=m_i\oplus E_k(\text{nonce}\,\|\,i)$$

### Móc xích: cách làm cũ hơn

Một quy tắc cũ hơn là **CBC**, "móc xích các khối mã". Trước khi được mã hóa, mỗi khối được XOR với khối *bản mã liền trước*. Nhờ vậy các khối giống nhau gặp những hàng xóm khác nhau và cho kết quả khác nhau. Khối đầu tiên được XOR với một giá trị ngẫu nhiên.

CBC cần các khối đầy đủ. Nếu thông điệp kết thúc giữa chừng một khối thì phần còn lại được lấp đầy. Quy tắc thông dụng, tên là PKCS#7: thiếu 3 byte thì thêm ba byte có giá trị 3.

Việc lấp đầy này dẫn đến một kiểu tấn công nổi tiếng. Một số máy chủ trả lời "phần đệm sai" khi đoạn cuối trông không đúng. Bằng cách sửa bản mã một chút rồi xem câu trả lời, kẻ tấn công tìm ra được thông điệp từng byte một, nhiều nhất 256 câu hỏi cho mỗi byte. Nó được gọi là **padding oracle**, vì máy chủ trả lời như một nhà tiên tri. Các trang web đã bị những biến thể của nó đe dọa suốt hơn mười năm.

### Chế độ nào dùng ở đâu?

| Chế độ | Ý tưởng | Bạn gặp nó ở đâu |
|---|---|---|
| ECB | Mỗi khối riêng lẻ | Chỉ trong các lỗi |
| CBC | Móc xích các khối | Các hệ thống cũ |
| CTR | Mã hóa một bộ đếm, dùng làm sổ khóa | Bên trong GCM |
| XTS | Trộn vị trí trên ổ đĩa vào | Mã hóa ổ đĩa |
| GCM | CTR, kèm kiểm tra thay đổi | Hầu hết mọi trang web |

:::warning Che giấu không phải là bảo vệ
ECB, CBC, CTR và XTS không nhận ra khi có người sửa bản mã. Với CTR, Eve còn đảo được đúng những bit mình muốn, giống như đã đổi [100 thành 900](#onetimepad). GCM bịt lỗ hổng này. Ta sẽ dần đi đến nó trong các bài sau.

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

key = bytes(16)
two_blocks = b"YELLOW SUBMARINE" * 2
enc = Cipher(algorithms.AES(key), modes.ECB()).encryptor()
c = enc.update(two_blocks) + enc.finalize()
print(c[:16] == c[16:])  # True
enc = Cipher(algorithms.AES(key), modes.CTR(bytes(16))).encryptor()
c = enc.update(two_blocks) + enc.finalize()
print(c[:16] == c[16:])  # False
```

Thông điệp gồm cùng 16 chữ lặp lại hai lần. Với ECB, hai nửa của bản mã bằng nhau. Với CTR thì không.

:::check
Một thông điệp dài 45 byte, mỗi khối dài 16 byte. PKCS#7 thêm bao nhiêu byte?
Bội tiếp theo của 16 sau 45 là số nào?
48, nên thêm 3 byte, mỗi byte có giá trị 3.
3

:::exercise
Nếu thông điệp vừa khít khối cuối, PKCS#7 vẫn thêm cả một khối 16 byte có giá trị 16. Trông có vẻ lãng phí. Vì sao lại cần?
Hãy tưởng tượng một thông điệp có byte cuối tình cờ bằng 1. Bob sẽ làm gì sau khi giải mã?
Bob sẽ tưởng số 1 đó là phần lấp đầy và bỏ nó đi. Bob phải dựa được vào một quy tắc luôn đúng: byte cuối cho biết phải bỏ bao nhiêu byte. Vì vậy lúc nào cũng phải có ít nhất một byte lấp đầy.

## Mã dòng và nonce | streams | Stream ciphers and nonces | Standard

Chế độ đếm đã biến mã khối thành một cỗ máy sản xuất sổ khóa. Ta cũng có thể chế tạo thẳng một cỗ máy như vậy, không cần khối hay từ điển. Đó là **mã dòng**: đưa vào một khóa ngắn, nhận ra một dòng byte vô tận trông ngẫu nhiên. XOR nó với thông điệp là xong. Điện thoại của bạn dùng loại này mỗi khi AES quá chậm.

### Sổ khóa làm từ máy

$$c=m\oplus\text{dòng}(\text{khóa},\text{nonce})$$

Đây là [sổ khóa dùng một lần](#onetimepad) với một điểm khác. Sổ khóa không thật sự ngẫu nhiên. Nó được tính từ một khóa 32 byte. Vậy bí mật tuyệt đối không còn: ai có thời gian vô hạn thì thử hết được các khóa. Nhưng với $2^{256}$ khóa, không ai có ngần ấy thời gian. Ta từ bỏ sự hoàn hảo và đổi lại được một khóa viết vừa trên con tem.

Bob cần cùng khóa và cùng nonce để tạo ra cùng dòng đó. Nonce có thể công khai. Nó chỉ có một bổn phận: với một khóa cho trước, nó **không bao giờ được dùng hai lần**.

### ChaCha20

Mã dòng mà bạn dễ đang dùng nhất là **ChaCha20**, do Daniel Bernstein thiết kế. Nó điền khóa, nonce và một bộ đếm vào một hình vuông gồm 16 con số. Rồi nó khuấy hình vuông đó 20 vòng. Việc khuấy chỉ dùng ba thao tác mà bộ xử lý nào cũng làm cực nhanh: cộng, xoay vòng các bit, và XOR.

Đây là một bước khuấy, gọi là "quarter round", cho bốn con số. Bạn không cần theo dõi từng dòng. Chỉ cần để ý nó đơn giản đến mức nào.

```python
def rotl(x, n):               # rotate the 32 bits of x to the left
    return ((x << n) | (x >> (32 - n))) & 0xffffffff

def quarter_round(a, b, c, d):
    a = (a + b) & 0xffffffff; d = rotl(d ^ a, 16)
    c = (c + d) & 0xffffffff; b = rotl(b ^ c, 12)
    a = (a + b) & 0xffffffff; d = rotl(d ^ a, 8)
    c = (c + d) & 0xffffffff; b = rotl(b ^ c, 7)
    return a, b, c, d

out = quarter_round(0x11111111, 0x01020304, 0x9b8d6f43, 0x01234567)
print([f"{x:08x}" for x in out])  # ['ea2a92f4', 'cb1cf8ce', '4581472e', '5881c4bb']
```

Kết quả khớp với ví dụ trong tài liệu chính thức, RFC 8439. Mỗi thao tác có việc của nó. Phép cộng trộn các bit cạnh nhau nhờ số nhớ. Phép xoay chuyển các bit đến chỗ xa. XOR kết hợp các kết quả. Không thao tác nào mạnh khi đứng một mình, nhưng 20 vòng của chúng thì mạnh.

AES nhanh hơn trên các bộ xử lý có lệnh AES riêng, tức là đa số máy tính ngày nay. Trên những thiết bị đơn giản không có lệnh đó, ChaCha20 thắng.

### Một sai lầm không thể tha thứ

Nếu hai thông điệp dùng cùng khóa và cùng nonce thì sao? Khi đó chúng nhận cùng một dòng, và cũng như với sổ khóa, $c_1\oplus c_2=m_1\oplus m_2$. Eve có cả hai thông điệp trộn vào nhau và gỡ ra được.

Đó là số phận của **WEP**, hệ mã hóa đầu tiên cho Wi-Fi. Nonce của nó dài 24 bit, nên có khoảng 17 triệu nonce. Một quán cà phê đông khách dùng hết chừng đó trong vài giờ, và rồi các nonce lặp lại. Cùng với những điểm yếu khác, điều này cho phép kẻ tấn công tìm ra mật khẩu Wi-Fi trong vài phút.

Chọn nonce thế nào để không bao giờ lặp lại?

| Cách chọn | Khi nào an toàn |
|---|---|
| Đếm: 1, 2, 3, … | Chừng nào bộ đếm không bị đặt lại, chẳng hạn do khôi phục một bản sao lưu cũ |
| Ngẫu nhiên, 96 bit | Đến khoảng bốn tỉ thông điệp cho một khóa |
| Ngẫu nhiên, 192 bit (XChaCha20) | Gần như luôn luôn |

Vài mã dòng cũ vẫn xuất hiện trong tài liệu. **RC4** từng có mặt khắp nơi. Nó đã bị phá, và các kết nối web không còn được dùng nó. **A5/1** bảo vệ các cuộc gọi di động thời đầu và có thể bị phá ngay trong lúc nghe. **Salsa20** là đàn chị của ChaCha20 và vẫn an toàn.

:::check
Một thiết bị gửi 100 gói tin mỗi giây và cho mỗi gói một nonce mới dài 24 bit. Có $2^{24}=16777216$ nonce. Sau khoảng bao nhiêu giờ thì dùng hết, làm tròn đến giờ?
Chia cho 100, rồi chia cho 3600.
$16777216/100\approx167772$ giây, tức là khoảng 46,6 giờ.
46|47|46.6|46,6

:::exercise
Một lập trình viên dùng thời gian hiện tại, tính theo giây tròn, làm nonce. Hãy nêu hai tình huống mà cách này hỏng.
Khi nào hai thông điệp có thể có cùng thời gian?
Hai thông điệp gửi trong cùng một giây nhận cùng nonce. Và nếu đồng hồ bị chỉnh lùi, những thời điểm cũ sẽ quay lại. Hai máy chủ dùng chung một khóa cũng gặp chuyện tương tự. Một bộ đếm lưu cùng với khóa tránh được tất cả những điều này.

## Hàm băm | hashes | Hash functions | Standard

Alice tải về một tệp 2 gigabyte. Nó có đúng là tệp mà Bob đã công bố không? Alice có thể nhờ Bob đọc từng byte qua điện thoại. Sẽ tiện hơn nếu mỗi tệp có một **dấu vân tay** ngắn, để hai người chỉ cần so vài ký tự. Cỗ máy tính ra những dấu vân tay như vậy là **hàm băm**.

Nó không phải mã hóa. Không có khóa nào, và không ai biến dấu vân tay trở lại thành tệp được. Nhưng bạn sẽ thấy nó nằm bên trong gần như mọi thứ tiếp theo: chữ ký, chứng chỉ, mật khẩu.

### Một dấu vân tay tốt phải làm được gì

Hàm băm nổi tiếng nhất là **SHA-256**. Dù bạn đưa vào thứ gì, một chữ cái hay cả bộ phim, nó cũng trả về 256 bit, viết thành 64 ký tự hex.

```lab
sha
```

Hai thông điệp chỉ khác nhau một ký tự, còn hai kết quả chẳng có gì chung. Khoảng một nửa trong 256 bit thay đổi. Hãy sửa cho hai thông điệp giống nhau, và hai kết quả cũng giống nhau. Cùng đầu vào thì luôn cho cùng dấu vân tay.

Có vô hạn tệp mà chỉ có $2^{256}$ dấu vân tay. Vậy phải có những tệp trùng dấu vân tay. Vấn đề là không ai *tìm ra* được hai tệp như vậy. Một hàm băm tốt hứa ba điều:

:::definition Những việc không ai làm được với hàm băm mật mã
**Đi ngược:** chỉ biết dấu vân tay, tìm một tệp có dấu vân tay đó. **Giả một tệp cho trước:** cho một tệp, tìm một tệp khác có cùng dấu vân tay. **Tìm va chạm:** tìm hai tệp khác nhau bất kỳ có cùng dấu vân tay.

Lời hứa thứ ba khó giữ nhất, vì kẻ tấn công được chọn cả hai tệp. Hàm băm thường gãy ở đó trước tiên.

### Nó tiêu hóa một tệp dài thế nào

SHA-256 làm việc như một người đọc sách với một cuốn sổ tay nhỏ chỉ có 256 bit. Cuốn sổ bắt đầu với các giá trị cố định. Với mỗi mẩu 64 byte, cuốn sổ được khuấy chung với mẩu đó qua 64 vòng. Những gì có trong sổ lúc cuối cùng chính là dấu vân tay.

```mermaid
flowchart TD
  IV["Sổ tay với các giá trị ban đầu cố định"] --> F1["Khuấy khối 1 vào"]
  F1 --> F2["Khuấy khối 2 vào"]
  F2 --> F3["Khuấy khối cuối và độ dài vào"]
  F3 --> H["Cuốn sổ là dấu vân tay"]
```

Việc khuấy dùng phép cộng, xoay bit và XOR, khá giống ChaCha20. Ngoài ra, nó được thiết kế để không thể lùi lại một bước nếu không biết mẩu dữ liệu.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest()[:16])  # ba7816bf8f01cfea
print(hashlib.sha256(b"abd").hexdigest()[:16])  # a52d159f262b2c6d
```

### Hàm nào đáng tin?

| Tên | Độ dài tính theo bit | Đánh giá |
|---|---|---|
| MD5 | 128 | Đã bị phá. Tạo hai tệp cùng dấu vân tay chỉ mất vài giây |
| SHA-1 | 160 | Đã bị phá. Va chạm đầu tiên được công bố năm 2017 |
| SHA-256, SHA-384, SHA-512 | 256 đến 512 | Tốt. Lựa chọn thông thường |
| SHA3-256 | 256 | Tốt. Được xây theo cách hoàn toàn khác, để dự phòng |
| BLAKE2, BLAKE3 | 256 trở lên | Tốt và rất nhanh |

Những hàm bị phá đã gây hại thật. Năm 2008, các nhà nghiên cứu chuẩn bị hai chứng chỉ có cùng dấu vân tay MD5. Một cái vô hại và được một tổ chức chính thức ký. Chữ ký đó khi ấy cũng khớp với cái kia, và cái kia biến họ thành một tổ chức cấp chứng chỉ. Ta sẽ hiểu điều đó nghĩa là gì trong bài về [chứng chỉ](#certificate).

### Điều mà dấu vân tay không nói

Trang web của Bob đưa ra một chương trình và ghi dấu vân tay bên cạnh. Alice so và thấy khớp. Alice biết được gì? Tệp tải về không bị hỏng. Nhưng nếu Eve sửa được trang web thì Eve thay cả chương trình *lẫn* dấu vân tay. Dấu vân tay chỉ đáng tin bằng nơi bạn đọc được nó. Để giải quyết chuyện này, Bob phải *ký* dấu vân tay, như bài về [chữ ký](#signatures) sẽ trình bày.

:::check
Dấu vân tay SHA-512 có bao nhiêu ký tự hex?
Một ký tự hex ứng với 4 bit.
$512/4=128$.
128

:::exercise
Tuần sau, một cô giáo muốn chứng minh rằng mình đã viết đề thi từ hôm nay, mà hôm nay chưa cho ai xem đề. Hàm băm giúp được gì? Cô viết đề vào một tệp.
Hôm nay cô có thể công bố thứ gì?
Cô công bố dấu vân tay của tệp. Nó không tiết lộ gì hữu ích, vì không ai đi ngược được. Tuần sau cô đưa tệp ra, và ai cũng tính được dấu vân tay để so. Trong thời gian đó cô không thể đổi đề, vì sẽ cần một tệp khác có cùng dấu vân tay. (Nếu đề dễ đoán, học sinh có thể thử các phỏng đoán. Thêm một dòng ngẫu nhiên dài vào tệp sẽ ngăn được điều đó.)

## Cận sinh nhật | birthday | The birthday bound | Proved here

Một dấu vân tay 128 bit nghe có vẻ an toàn, vì có đến $2^{128}$ dấu vân tay. Vậy mà các chuyên gia nói rằng với một số mục đích, nó chỉ cho 64 bit an toàn, và hàm băm phải dài gấp đôi so với bạn nghĩ. Vì sao? Câu trả lời đến từ một trò chơi trong bữa tiệc.

### Bữa tiệc

Có 23 người trong phòng. Khả năng hai người trong số đó trùng ngày sinh là bao nhiêu? Đa số đoán khoảng 6%, vì $23/365$ khoảng 0,06. Câu trả lời đúng là hơn 50% một chút.

Phỏng đoán kia trả lời một câu hỏi khác: khả năng có ai đó trùng ngày sinh với *tôi* là bao nhiêu? Nhưng ở đây, hai người bất kỳ đều có thể trùng nhau. Vì vậy ta phải đếm các **cặp**. Người thứ nhất ghép được với 22 người khác, người thứ hai với thêm 21 người, cứ thế tiếp tục. Tổng cộng có $\frac{23\cdot22}{2}=253$ cặp, và mỗi cặp có khả năng trùng là 1 phần 365.

```lab
birthday
```

Kéo thanh trượt đến 23, rồi 40 và 60. Đường cong leo lên nhanh đến bất ngờ.

Để có con số chính xác, hãy dùng [trường hợp ngược lại](#probability): mọi ngày sinh đều khác nhau. Người thứ hai phải tránh 1 ngày, người thứ ba tránh 2 ngày, cứ thế tiếp tục:

$$\frac{364}{365}\cdot\frac{363}{365}\cdot\frac{362}{365}\cdots\frac{343}{365}\approx0.493$$

Vậy khả năng có ít nhất một cặp trùng là khoảng $1-0.493=0.507$.

### Quy tắc

Số người tăng gấp đôi thì số cặp tăng khoảng bốn lần. Vậy số cặp tăng theo *bình phương* của số người. Sự trùng hợp trở nên dễ xảy ra khi số cặp xấp xỉ số ngày. Điều đó xảy ra khi số người xấp xỉ *căn bậc hai* của số ngày. Căn bậc hai của 365 khoảng 19, và đúng là 23 ở gần đó.

:::theorem Cận sinh nhật
Nếu mỗi vật nhận ngẫu nhiên một trong $N$ giá trị, hãy chờ đợi lần trùng hợp đầu tiên sau khoảng $\sqrt N$ vật. Với hàm băm $n$ bit, đó là khoảng $2^{n/2}$ tệp.

:::proof
Trong $q$ vật có khoảng $q^2/2$ cặp. Mỗi cặp trùng nhau với xác suất $1/N$. Vậy số lần trùng dự kiến khoảng $q^2/(2N)$. Nó đạt 1 khi $q=\sqrt{2N}$, và đạt một nửa khi $q=\sqrt N$. Với $N=2^n$, căn bậc hai là $2^{n/2}$.

### Điều này có ý nghĩa gì với hàm băm

Số mũ giảm một nửa là khác biệt rất lớn. $2^{128}$ bước là không thể, còn $2^{64}$ bước thì tốn kém nhưng làm được.

| Cái gì | Số bit | Chờ đợi trùng hợp sau khoảng |
|---|---|---|
| Dấu vân tay MD5 | 128 | $2^{64}$ tệp, quá ít |
| Dấu vân tay SHA-256 | 256 | $2^{128}$ tệp, ổn |
| Nonce ngẫu nhiên 96 bit | 96 | $2^{48}$ thông điệp. Dừng ở $2^{32}$ cho an toàn |
| Khối của 3DES | 64 | $2^{32}$ khối, khoảng 34 gigabyte, quá ít |

Đó là lý do hàm băm 256 bit đi cùng với khóa mã 128 bit: cả hai đều buộc kẻ tấn công làm khoảng $2^{128}$ bước.

### Hãy thử

Chương trình này cắt SHA-256 xuống còn 32 bit, nên có khoảng 4 tỉ dấu vân tay khác nhau. Sau đó nó tính dấu vân tay của 0, 1, 2, … cho đến khi có một cái xuất hiện lần thứ hai.

```python
import hashlib

def short_hash(i, bits):
    return int.from_bytes(hashlib.sha256(str(i).encode()).digest(), "big") >> (256 - bits)

seen, i = {}, 0
while (h := short_hash(i, 32)) not in seen:
    seen[h] = i
    i += 1
print(short_hash(seen[h], 32) == short_hash(i, 32), i < 400000)  # True True
```

Nó không cần đến hàng tỉ lần thử. Chưa đến 400.000 lần là đủ, vì thước đo ở đây là $\sqrt{2^{32}}=65536$.

### Khi quy tắc không áp dụng

Giả sử Alice đã ký một hợp đồng, và Eve muốn có một hợp đồng *khác* cùng dấu vân tay. Bây giờ một bên đã cố định. Đây là câu hỏi "ai trùng ngày sinh với *tôi*?", và nó cần $2^n$ lần thử chứ không phải $2^{n/2}$. Quy tắc sinh nhật chỉ giúp Eve khi Eve được chuẩn bị cả hai tài liệu, chẳng hạn khi chính Eve soạn hợp đồng cho Alice ký.

:::check
Với hàm băm 384 bit, sau khoảng bao nhiêu tệp thì bạn chờ đợi một va chạm? Hãy ghi số mũ của 2.
Lấy một nửa số bit.
$2^{192}$.
192

:::exercise
Một trang web cấp cho mỗi người dùng một mã ngẫu nhiên 32 bit. Lập trình viên nói: "Có bốn tỉ mã mà ta chỉ có 200.000 người dùng. Sẽ không có mã trùng." Có đúng không?
Có bao nhiêu cặp? So với $2^{32}\approx4.3\cdot10^9$.
Không. $200000^2/2=2\cdot10^{10}$ cặp, nhiều hơn bốn tỉ. Vậy hãy chờ đợi vài mã trùng. Với 122 bit ngẫu nhiên, như trong mã UUID thông dụng, phải có khoảng $2^{61}$ người dùng mới đến mức đó.

## Mã xác thực thông điệp | macs | Message authentication codes | Standard

Ở cuối chặng 2, Eve đã đổi "PAY 100" thành "PAY 900" dù không đọc được thông điệp. Bây giờ ta ngăn được Eve. Ta đã có [hàm băm](#hashes), thứ nhận ra mọi thay đổi. Chỉ còn phải dùng nó cho đúng cách.

### Vì sao chỉ dấu vân tay thì chưa đủ

Ý tưởng đầu tiên: Alice gửi đơn hàng kèm dấu vân tay của nó. Bob tính lại dấu vân tay rồi so.

Cách này phát hiện được sự cố, chẳng hạn sóng vô tuyến bị nhiễu. Nó không ngăn được Eve. Eve sửa đơn hàng, tự tính dấu vân tay mới rồi gửi cả hai. Ai cũng tính được hàm băm, nên Eve cũng vậy.

Ta cần một dấu vân tay mà chỉ Alice và Bob tính được. Vậy hãy để **khóa chung** tham gia vào phép tính.

:::definition Mã xác thực thông điệp
**MAC** là một giá trị ngắn, còn gọi là **thẻ**, tính từ một thông điệp *và* một khóa bí mật. Ai có khóa thì tính và kiểm tra được nó. Không có khóa thì không ai tạo được thẻ đúng cho một thông điệp mới, kể cả sau khi đã thấy nhiều thông điệp kèm thẻ của chúng.

```lab
mac
```

Alice đã gửi "Pay Bob 100 dollars" (trả Bob 100 đô la) kèm một thẻ. Trên đường đi, Eve đổi "Bob" thành "Eve". Bob tính thẻ của nội dung mình nhận được, và nó không khớp. Hãy sửa cho hai văn bản giống nhau, và hai thẻ khớp. Sau đó đổi khóa: mọi thẻ đều thay đổi. Eve không biết khóa nên không tính được thẻ mà Bob chờ đợi.

### Trộn khóa vào như thế nào

Ý tưởng tự nhiên là băm khóa rồi đến thông điệp. Với SHA-256, cách này có một khiếm khuyết tinh vi. Hãy nhớ lại [cuốn sổ tay](#hashes): dấu vân tay *chính là* trạng thái cuối của cuốn sổ. Vậy Eve có thể lấy cái thẻ, chép vào cuốn sổ của mình rồi *đọc tiếp*. Eve có được thẻ hợp lệ cho "Pay Bob 100 dollars … and 900 to Eve" mà không cần biết khóa. Đây gọi là **mở rộng độ dài**.

Giải pháp tiêu chuẩn là **HMAC**. Nó băm hai lần. Lần băm bên trong đọc khóa và thông điệp. Lần băm bên ngoài đọc khóa và kết quả bên trong. Eve không bao giờ thấy cuốn sổ bên trong nên không thể đọc tiếp.

$$\text{thẻ}=H\big(\text{khóa}_2\,\|\,H(\text{khóa}_1\,\|\,\text{thông điệp})\big)$$

Ở đây $\text{khóa}_1$ và $\text{khóa}_2$ đều được tạo từ khóa chung, còn $\|$ nghĩa là "tiếp theo là". Ngôn ngữ lập trình nào cũng có sẵn HMAC:

```python
import hashlib, hmac

key = b"shared secret"
tag = hmac.new(key, b"amount=100", hashlib.sha256).digest()
bad = hmac.new(key, b"amount=900", hashlib.sha256).digest()
print(hmac.compare_digest(tag, tag), hmac.compare_digest(tag, bad))  # True False
```

### So sánh cẩn thận

Vì sao chương trình dùng `compare_digest` mà không dùng `==` cho đơn giản? Phép so sánh thông thường dừng ở byte đầu tiên khác nhau. Nếu byte đầu đúng thì nó mất thêm một chút xíu thời gian. Đo được điều này, Eve đoán ra byte thứ nhất, rồi byte thứ hai, cứ thế tiếp tục. `compare_digest` luôn xem hết mọi byte. Bài về [kênh kề](#sidechannels) cho bạn tự thử kiểu tấn công này.

### Điều MAC không làm được

MAC thuyết phục được *Bob*. Bob có dùng nó để thuyết phục quan tòa rằng Alice đã thật sự đặt hàng được không? Không. Bob có cùng khóa đó nên có thể đã tự tính ra thẻ. Để làm bằng chứng với người khác, ta cần thứ mà chỉ Alice tạo ra được: một [chữ ký số](#signatures).

| | MAC | Chữ ký số |
|---|---|---|
| Khóa | Hai bên có cùng một khóa | Khóa riêng để ký, khóa công khai để kiểm tra |
| Ai tạo được | Alice và Bob | Chỉ Alice |
| Làm bằng chứng với người khác | Không | Có |
| Tốc độ | Cực nhanh | Chậm hơn nhiều |

Và nếu Eve ghi lại một thông điệp hợp lệ rồi gửi nó lần thứ hai, thẻ vẫn khớp. Cách xử lý chuyện này có trong bài về [thông điệp lặp lại](#replay).

:::check
Eve không biết khóa và đoán bừa một cái thẻ. Thẻ dài 32 bit. Trung bình bao nhiêu lần đoán thì đúng một lần?
Có bao nhiêu thẻ khác nhau?
$2^{32}=4294967296$. Thẻ thật dài 128 hoặc 256 bit.
4294967296|2^32

:::exercise
Alice và Bob dùng một đường truyền không mã hóa nhưng thêm HMAC vào mỗi thông điệp. Họ đạt được mục tiêu nào trong bốn mục tiêu ở [phần đầu](#start), và chưa đạt mục tiêu nào?
Hãy đi qua việc đọc, sửa, giả mạo và chối bỏ.
Tính toàn vẹn đạt được, và Bob biết thông điệp đến từ người có khóa, nên giữa hai người thì nó đã được xác thực. Tính bảo mật không đạt: Eve đọc được hết. Chống chối bỏ cũng không đạt, vì Bob có thể đã tự tạo ra thẻ.

## Mã hóa có xác thực | aead | Authenticated encryption | Standard

Giờ ta có hai công cụ. Hệ mã che giấu thông điệp nhưng không nhận ra thay đổi. MAC nhận ra thay đổi nhưng không che giấu gì. Đơn hàng của Alice cần cả hai. Có thể cứ dùng cái này rồi đến cái kia không?

Về nguyên tắc thì được, nhưng thứ tự có quan trọng, và nhiều lập trình viên đã làm sai. Vì vậy ngày nay cả hai được gói trong một công cụ, và đó là công cụ bạn nên dùng. Nếu chỉ nhớ một bài trong chặng này, hãy nhớ bài này.

### Thứ tự có quan trọng

Có hai cách tự nhiên để kết hợp chúng.

- **Tạo thẻ trước, rồi mã hóa tất cả.** Bob phải giải mã rồi mới kiểm tra được. Vậy máy của Bob phải xử lý dữ liệu mà Eve có thể đã sửa, và cách nó phản ứng có thể làm lộ bí mật. [Padding oracle](#modes) đã lợi dụng đúng điều này.
- **Mã hóa trước, rồi tạo thẻ cho bản mã.** Bob kiểm tra thẻ trước tiên. Nếu thẻ sai, Bob vứt thông điệp đi mà không giải mã gì cả.

Cách thứ hai mới là cách vững chắc. Các phiên bản cũ của giao thức đằng sau ổ khóa trình duyệt đã chọn cách thứ nhất, và nó gây rắc rối suốt nhiều năm.

:::definition Mã hóa có xác thực
Một hệ mã **AEAD** nhận một khóa, một nonce và một thông điệp, rồi trả về bản mã kèm thẻ. Khi giải mã, nó trả về hoặc đúng thông điệp ban đầu, hoặc một lỗi, không bao giờ là thứ gì ở giữa. Ngoài ra, nó còn bảo vệ được **dữ liệu kèm theo**, tức phần vẫn đọc được nhưng không thể bị sửa mà không ai biết.

Sao lại muốn bảo vệ một thứ mà không che giấu nó? Hãy nghĩ đến một bưu kiện. Địa chỉ phải đọc được, nếu không thì chẳng ai giao được hàng. Nhưng nếu Eve dán được địa chỉ khác lên thì không hay chút nào. Hai chữ "AD" trong AEAD chính là cái nhãn địa chỉ như vậy.

### Cách dùng

```python
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
import os

key, nonce = AESGCM.generate_key(256), os.urandom(12)
box = AESGCM(key).encrypt(nonce, b"meet at noon", b"to: Bob")
print(AESGCM(key).decrypt(nonce, box, b"to: Bob"))  # b'meet at noon'
try:
    AESGCM(key).decrypt(nonce, box, b"to: Eve")
except InvalidTag:
    print("rejected")
# rejected
```

Thông điệp "meet at noon" (gặp nhau lúc trưa) được che giấu. Nhãn "to: Bob" thì không, nhưng nó được bảo vệ: với "to: Eve", việc giải mã thất bại. Bạn chỉ cần ba thứ: một khóa ngẫu nhiên, một nonce mới cho mỗi thông điệp, và một hàm này.

### Những cái tên bạn sẽ gặp

| Tên | Làm từ gì | Thường dùng ở đâu |
|---|---|---|
| **AES-256-GCM** | AES ở chế độ đếm, kèm một loại thẻ rất nhanh | Đa số trang web |
| **ChaCha20-Poly1305** | ChaCha20, kèm một loại thẻ nhanh | Điện thoại, WireGuard |
| AES-GCM-SIV | GCM bỏ qua được lỗi lặp nonce | Khi khó kiểm soát nonce |
| Ascon | Một thiết kế nhỏ gọn duy nhất | Thiết bị tí hon như cảm biến |

Giờ bạn đọc được một dòng như `TLS_AES_256_GCM_SHA384`, có thể thấy trong chi tiết kết nối của trình duyệt: dữ liệu được bảo vệ bằng AES với khóa 256 bit ở chế độ GCM, và hàm băm là SHA-384.

:::warning GCM không bao giờ tha thứ cho nonce lặp lại
Chỉ với chế độ đếm, lặp nonce làm lộ hỗn hợp của hai thông điệp. Với GCM thì còn tệ hơn. Từ hai thông điệp như vậy, Eve còn tính được bí mật đằng sau các thẻ, và khi đó giả mạo được thông điệp. Hãy luôn dùng nonce mới cho mỗi thông điệp.

:::check
Một thông điệp dài 1.000 byte. AES-GCM không cần lấp đầy và thêm một thẻ 16 byte. Bản mã và thẻ dài tổng cộng bao nhiêu byte?
Chế độ đếm giữ nguyên độ dài.
$1000+16=1016$. Nonce, thêm 12 byte nữa, cũng được gửi kèm.
1016

:::exercise
Một chương trình giải mã một bộ phim 4 gigabyte và chiếu nó ngay trong lúc đang giải mã. Thẻ được kiểm tra ở tận cuối. Sai ở đâu, và làm thế nào cho tốt hơn?
Nếu cuối cùng thẻ hóa ra sai thì chuyện gì đã xảy ra rồi?
Người xem đã xem dữ liệu mà Eve có thể đã sửa. Tốt hơn là: cắt phim thành các mẩu nhỏ, mỗi mẩu có thẻ riêng, và chỉ chiếu một mẩu sau khi đã kiểm tra nó. Các mẩu phải được đánh số, nếu không Eve có thể đảo chỗ hoặc bỏ bớt vài mẩu.

## Một thông điệp hợp lệ có thể đến hai lần không? | replay | Can a valid message arrive twice? | Established

Alice đặt Bob năm chiếc màn hình, và lần này mọi thứ hoàn hảo: đã mã hóa, có thẻ hợp lệ. Eve không đọc được và không sửa được thông điệp. Vậy Eve làm một việc đơn giản hơn. Eve ghi lại rồi gửi nó lần nữa. Rồi lần nữa. Bản sao nào cũng có thẻ hợp lệ, vì bản nào cũng là thật. Bob sẽ gửi 15 chiếc màn hình chăng?

Đây gọi là **tấn công phát lại**. Mã hóa bao nhiêu cũng không ngăn được nó. Bob phải nhớ những gì mình đã thấy.

### Không có Eve cũng xảy ra

Thư xác nhận của Bob bị mất trên đường. Điện thoại của Alice chờ, hết kiên nhẫn rồi gửi lại đơn hàng. Trên internet, đó là chuyện bình thường. Bob lại nhận cùng một đơn hai lần, và lần này chẳng ai xấu cả. Vậy cửa hàng nào cũng phải giải quyết vấn đề này.

### Hai cách đánh số khác nhau

Có hai câu hỏi, và chúng cần hai câu trả lời khác nhau.

**"Tôi đã nhận gói tin này chưa?"** Alice đánh số các gói tin 1, 2, 3, v.v., và con số được thẻ bảo vệ. Bob nhớ con số mình đang chờ. Gói tin mang số cũ bị vứt đi. Con số này gọi là **số thứ tự**. Nó chặn được các bản sao của Eve.

**"Tôi đã thực hiện đơn hàng này chưa?"** Khi điện thoại của Alice gửi lại đơn, nó tạo ra một gói tin *mới* với một số *mới*. Lần kiểm tra thứ nhất không chặn nó. Vì vậy bản thân đơn hàng cần một mã riêng, do điện thoại của Alice chọn một lần. Bob ghi lại mọi mã đã xử lý, cùng với câu trả lời đã gửi. Nếu mã đó đến lần nữa, Bob không gửi màn hình nữa. Bob nhắc lại câu trả lời cũ.

Đây là danh sách của Bob sau bốn gói tin, gói nào cũng có thẻ hợp lệ. Lúc đầu Bob đang chờ số 8.

| Số của gói tin | Đơn hàng | Bob làm gì |
|---|---|---|
| 8 | A17 | Mới. Gửi màn hình và ghi "A17 đã xong" |
| 8 | A17 | Số cũ. Vứt gói tin đi |
| 9 | A17 | Số mới, nhưng A17 đã xong. Gửi lại thư xác nhận cũ |
| 10 | A18 | Số mới và đơn mới. Gửi màn hình |

Dòng thứ hai có thể là Eve. Dòng thứ ba là điện thoại của Alice, vì chưa nhận được thư xác nhận. Cả hai đều được xử lý đúng.

### Đừng nhầm chuyện này với nonce

[Nonce](#streams) cũng không được lặp lại, nên rất dễ lẫn lộn. Nonce là quy tắc cho *người gửi*: không bao giờ mã hóa hai thông điệp với cùng nonce, nếu không bí mật sẽ lộ. Phát lại là vấn đề của *người nhận*. Eve không mã hóa gì cả. Eve gửi một gói tin cũ với nonce cũ của nó, và nó giải mã ra hoàn hảo.

Trong kết nối của trình duyệt, [TLS](#tls) lo phần số thứ tự gói tin. Mã đơn hàng là việc của cửa hàng. TLS không thể biết hai đơn năm chiếc màn hình là nhầm lẫn hay là ý muốn.

:::check
Mỗi đơn hàng gồm 5 chiếc màn hình. Bob đã gửi bao nhiêu chiếc sau bốn gói tin trong bảng?
Những dòng nào dẫn đến việc gửi hàng?
Dòng 1 và 4, nên $2\cdot5=10$.
10

:::exercise
Chương trình của Bob chỉ giữ danh sách đơn đã xong trong bộ nhớ. Nó gặp sự cố và khởi động lại ngay sau khi gửi hàng cho A17. Điện thoại của Alice gửi lại A17. Chuyện gì xảy ra, và Bob ngăn nó bằng cách nào?
Sau khi khởi động lại, chương trình biết những gì?
Danh sách trống trơn, nên A17 trông như mới và được gửi hàng hai lần. Danh sách phải nằm trên ổ đĩa, và ghi chú "đã gửi" phải được lưu trong cùng một bước với lệnh gửi hàng. Nếu không, sự cố xảy ra giữa hai bước sẽ khiến chúng không khớp nhau.

## Mật khẩu và dẫn xuất khóa | passwords | Passwords and key derivation | Standard

Alice có tài khoản ở cửa hàng của Bob, với một mật khẩu. Vậy Bob phải kiểm tra được mật khẩu. Bob nên lưu cái gì? Bài này theo Bob qua ba lần thử. Nó cũng trả lời một câu hỏi liên quan: làm sao một mật khẩu trở thành khóa cho AES?

### Lần thử 1: lưu mật khẩu

Kẻ trộm sao chép được cơ sở dữ liệu của Bob là có ngay mật khẩu của mọi người. Và vì nhiều người dùng một mật khẩu ở nhiều nơi, tài khoản thư điện tử của họ cũng mất theo. Chuyện này đã xảy ra với những công ty lớn.

### Lần thử 2: lưu giá trị băm

Bob chỉ lưu [dấu vân tay SHA-256](#hashes) của mỗi mật khẩu. Khi Alice đăng nhập, Bob tính dấu vân tay của thứ Alice gõ rồi so. Không ai biến dấu vân tay ngược lại được, nên kẻ trộm không biết gì. Có thật vậy không?

Kẻ trộm không đi ngược. Kẻ trộm đi *xuôi*: tính dấu vân tay của hàng triệu mật khẩu dễ gặp rồi tìm chỗ trùng. Chỉ một card đồ họa thử được khoảng mười tỉ mật khẩu *mỗi giây*, vì SHA-256 được làm ra để chạy nhanh. Mọi mật khẩu gồm tám chữ cái và chữ số ngẫu nhiên đều đổ trong vài giờ.

Còn vấn đề thứ hai. Nếu hai người dùng có cùng mật khẩu thì họ có cùng dấu vân tay. Kẻ trộm nhìn qua là thấy, và một lần tính dùng được cho mọi người dùng.

### Lần thử 3: muối và hàm băm chậm

Hai thay đổi sửa được chuyện này.

1. **Muối.** Với mỗi người dùng, Bob tạo một giá trị ngẫu nhiên và băm nó cùng với mật khẩu. Muối không phải bí mật và được lưu bên cạnh kết quả. Giờ các mật khẩu giống nhau trông khác nhau, và kẻ trộm phải bắt đầu lại từ đầu với từng người dùng.
2. **Hàm băm chậm.** Bob dùng một hàm cố ý tốn kém, chẳng hạn một phần mười giây cho mỗi lần thử, và cần nhiều bộ nhớ. Alice không cảm thấy một phần mười giây khi đăng nhập. Kẻ trộm cần hàng tỉ lần thử nên cảm thấy rất rõ. Nhu cầu bộ nhớ lấy mất lợi thế của card đồ họa.

```lab
password
```

Bắt đầu với 8 chữ cái và chữ số. Hãy so SHA-256 với bcrypt và Argon2id: vài giờ biến thành hàng nghìn năm. Sau đó chọn "chữ số" với độ dài 4 và thấy một mật khẩu tồi đằng nào cũng đổ. Hàm băm chậm mua thêm thời gian. Nó không cứu được `1234`.

Các hàm được khuyên dùng là **Argon2id**, **scrypt** và **bcrypt**. Python có sẵn scrypt:

```python
import hashlib, os
salt = os.urandom(16)
stored = hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1)
print(hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # True
print(hashlib.scrypt(b"Correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # False
```

Con số `n` quy định mỗi lần thử tốn bao nhiêu thời gian và bộ nhớ.

### Từ bí mật đến khóa

Cũng những hàm này biến mật khẩu thành khóa để mã hóa, chẳng hạn khi bạn bảo vệ một tệp ZIP hay một máy tính xách tay. Việc đó gọi là **dẫn xuất khóa**.

Nhưng đôi khi bí mật ban đầu đã mạnh sẵn. Ở chặng sau, Alice và Bob sẽ tạo ra một bí mật chung với hàng trăm bit ngẫu nhiên. Không ai đoán được nó, nên làm chậm chỉ phí công. Ở đây người ta dùng một hàm *nhanh*, tên là **HKDF**. Nó tạo ra nhiều khóa độc lập từ một bí mật: một khóa cho chiều từ Alice đến Bob, một khóa cho chiều ngược lại, v.v. Nếu một khóa bị lộ, các khóa khác vẫn an toàn.

| Bạn bắt đầu từ | Dùng | Tốc độ |
|---|---|---|
| Mật khẩu do con người chọn | Argon2id, scrypt, bcrypt | Cố ý chậm |
| Bí mật ngẫu nhiên và mạnh | HKDF | Nhanh |

### Làm chậm giúp được bao nhiêu?

Nếu một lần thử tốn bằng $2^{16}$ lần băm đơn giản, kẻ trộm cần thời gian lâu gấp $2^{16}$ lần. Nói theo [số bit an toàn](#complexity), đó là thêm 16 bit. Nó giống như mỗi mật khẩu dài thêm khoảng ba ký tự ngẫu nhiên.

:::check
Một hàm băm chậm tốn bằng $2^{20}$ hàm băm nhanh. Nó thêm bao nhiêu bit vào công sức của kẻ trộm?
So các số mũ.
20 bit.
20

:::exercise
Một công ty không dùng muối. Thay vào đó, họ thêm cùng một từ bí mật vào mọi mật khẩu trước khi băm. Vẫn còn sai ở đâu?
Hãy xét hai người dùng có cùng mật khẩu.
Họ vẫn có cùng giá trị băm, nên kẻ trộm thấy ai trùng mật khẩu với ai. Nếu từ bí mật bị lộ, kẻ trộm tấn công được mọi người dùng cùng lúc. Từ như vậy gọi là **tiêu** (pepper), và là một bổ sung tốt nếu được giữ bên ngoài cơ sở dữ liệu. Nó không thay thế được muối.
