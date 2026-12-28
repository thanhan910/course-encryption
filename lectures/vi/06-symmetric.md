# 6. Mật mã đối xứng | Một khóa chung: mã khối, mã dòng, hàm băm và xác thực

## Mã khối và mạng Feistel | blockciphers | Block ciphers and Feistel networks | Established

Một **mã khối** nhận một số bit cố định, thường là 128, cùng một khóa, và trả về cùng số bit đó đã bị xáo trộn. Mọi thứ bạn mã hóa trên đĩa hay gửi qua web đều đi qua một mã khối, hoặc qua người anh em của nó là [mã dòng](#streams).

:::definition Mã khối
Một mã khối có độ dài khóa $k$ và độ dài khối $n$ là một hàm $E:\{0,1\}^k\times\{0,1\}^n\to\{0,1\}^n$ sao cho với mỗi khóa $K$, ánh xạ $E_K$ là một hoán vị của các khối $n$ bit.

Mục tiêu là không phân biệt được $E_K$ với khóa ngẫu nhiên và một hoán vị chọn ngẫu nhiên. Có $2^{128}!$ hoán vị của các khối 128 bit, và khóa 128 bit chọn ra $2^{128}$ trong số đó, nên sự giống nhau không bao giờ hoàn hảo. Nó chỉ cần đánh lừa được mọi phép thử khả thi.

### Mẹo của Feistel

Làm sao tạo ra thứ đảo ngược được từ những phần không đảo ngược được? Chia khối thành hai nửa $L$ và $R$, và trong mỗi vòng tính

$$L_{i+1}=R_i,\qquad R_{i+1}=L_i\oplus F(R_i,K_i).$$

:::theorem
Một vòng Feistel đảo ngược được với mọi hàm $F$.

:::proof
Cho $L_{i+1}$ và $R_{i+1}$, trước hết khôi phục $R_i=L_{i+1}$. Sau đó $L_i=R_{i+1}\oplus F(L_{i+1},K_i)$, vì XOR cùng một giá trị hai lần sẽ triệt tiêu nó. Ta chỉ luôn tính $F$ theo chiều xuôi.

```lab
feistel
```

### DES và sự nghỉ hưu của nó

Chuẩn mã hóa dữ liệu DES năm 1977 là một mã Feistel có 16 vòng, khối 64 bit và khóa 56 bit. Thiết kế của nó đứng vững khá tốt. Khóa thì không: một máy chuyên dụng đã [dò hết mọi khóa](#complexity) năm 1998. **Triple DES** chạy nó ba lần với các khóa khác nhau. Nó chậm, và khối 64 bit quá nhỏ: sau khoảng $2^{32}$ khối, chừng 34 gigabyte, các khối trùng nhau bắt đầu làm rò rỉ thông tin. NIST không cho phép dùng nó để mã hóa kể từ sau năm 2023.

| Hệ mã | Khối | Khóa | Tình trạng |
|---|---|---|---|
| DES | 64 | 56 | Bị phá bằng vét cạn |
| 3DES | 64 | 112 hoặc 168 | Đã ngừng dùng |
| AES | 128 | 128, 192, 256 | Tiêu chuẩn |
| Camellia, ARIA, SM4 | 128 | từ 128 | Tiêu chuẩn quốc gia, vững chắc |
| Twofish, Serpent | 128 | đến 256 | Vào vòng chung kết AES, vững chắc, ít dùng |

:::check
DES có bao nhiêu khóa khác nhau, viết dưới dạng lũy thừa của hai? Cho biết số mũ.
Nhìn vào độ dài khóa.
Khóa 56 bit có $2^{56}$ giá trị.
56

:::exercise
Một mã Feistel chỉ có một vòng thì hỏng ở đâu?
Nhìn vào nửa trái của đầu ra.
Nửa trái của đầu ra là $R_0$, tức một nửa bản rõ, còn nguyên vẹn. Ngay cả hai vòng cũng bị phân biệt với một hoán vị ngẫu nhiên bằng hai bản rõ chọn trước. Người thiết kế thêm vòng cho đến khi không phương pháp nào đã biết đi được đến cuối, rồi cộng thêm một khoảng dự phòng.

## Bên trong AES | aes | Inside AES | Standard

Chuẩn mã hóa tiên tiến AES bảo vệ phần lớn dữ liệu của thế giới. Nó được chọn năm 2000 sau một cuộc thi công khai, do Joan Daemen và Vincent Rijmen thiết kế. Sau 25 năm bị tấn công, phương pháp tốt nhất đã biết chống lại AES-128 đầy đủ cần khoảng $2^{126}$ bước, hầu như không hơn gì thử mọi khóa.

### Trạng thái và các vòng

Mười sáu byte lấp đầy một ô vuông $4\times4$, theo từng cột. AES-128 áp dụng 10 vòng, AES-192 áp dụng 12 và AES-256 áp dụng 14.

```mermaid
flowchart TD
  P["Khối bản rõ"] --> A0["Cộng khóa vòng 0"]
  A0 --> S["SubBytes: thay từng byte"]
  S --> R["ShiftRows: xoay hàng i đi i vị trí"]
  R --> M["MixColumns: trộn bốn byte của mỗi cột"]
  M --> K["AddRoundKey: XOR với khóa vòng"]
  K -->|"lặp lại"| S
  K --> C["Bản mã, sau vòng cuối không có MixColumns"]
```

| Bước | Toán học | Mục đích |
|---|---|---|
| SubBytes | [Nghịch đảo trong $\mathbb{F}_{2^8}$](#fields), rồi một ánh xạ affine | Tính hỗn loạn. Bước phi tuyến duy nhất |
| ShiftRows | Một hoán vị các vị trí | Đưa byte sang cột khác |
| MixColumns | Nhân với một ma trận cố định trên $\mathbb{F}_{2^8}$ | Khuếch tán trong một cột |
| AddRoundKey | XOR | Đưa khóa vào |

Với một cột, bước thứ ba là

$$\begin{bmatrix}b_0\\b_1\\b_2\\b_3\end{bmatrix}=\begin{bmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{bmatrix}\begin{bmatrix}a_0\\a_1\\a_2\\a_3\end{bmatrix}.$$

Đây lại là những ý tưởng cổ điển: thay thế, rồi [hoán vị](#transposition), lặp đi lặp lại.

### Xem một bit lan ra

Thí nghiệm này chạy AES-128 thật trên hai đầu vào chỉ khác nhau một bit.

```lab
aes
```

Sau một vòng, một byte đã lan ra cả cột. Sau hai vòng, nó đã đến cả 16 byte. Hiện tượng này gọi là **hiệu ứng tuyết lở**.

### Vì sao S-box quan trọng

Nếu không có SubBytes, mọi bước đều tuyến tính, nên bản mã sẽ thỏa mãn $c=Am\oplus b$ với một ma trận $A$ và một vectơ $b$ chỉ phụ thuộc vào khóa. Kẻ tấn công có 129 cặp đã biết có thể giải ra chúng bằng phép khử. Phép nghịch đảo trong trường xa tính tuyến tính hết mức mà một ánh xạ trên byte có thể.

### 128 hay 256?

AES-128 an toàn trước mọi cuộc tấn công cổ điển đã biết. AES-256 chậm hơn khoảng 40% và chừa một khoảng dự phòng trước [tìm kiếm lượng tử của Grover](#grover) và trước các cuộc tấn công vào nhiều khóa cùng lúc. Nếu hôm nay bạn phải quyết định, chọn 256 là câu trả lời đơn giản.

:::check
AES-256 dùng bao nhiêu vòng?
Đó là số lớn nhất trong ba số.
14 vòng.
14

:::exercise
Vì sao vòng cuối bỏ MixColumns?
Giả sử kẻ tấn công muốn hoàn tác nó.
MixColumns không chứa khóa. Ở vòng cuối, có thể dời nó ra sau phép cộng khóa bằng cách biến đổi khóa vòng, nên kẻ tấn công chỉ việc hoàn tác nó. Nó sẽ thêm chi phí mà không thêm an toàn. Bỏ nó đi cũng làm cho giải mã giống mã hóa hơn.

## Chế độ hoạt động | modes | Modes of operation | Standard

Một mã khối xử lý 16 byte. Chế độ hoạt động cho biết cách xử lý cả một bức ảnh. Chọn sai chế độ có thể khiến bức ảnh vẫn nhìn thấy được, dù mỗi khối đều được mã hóa bằng AES hoàn hảo.

### ECB: cách sai

Chế độ sổ mã điện tử ECB mã hóa riêng từng khối: $c_i=E_K(m_i)$. Các khối bằng nhau cho bản mã bằng nhau.

```lab
ecb
```

Nó thua ngay lập tức trong [trò chơi không phân biệt được](#models). Nếu thấy ECB trong một hệ thống, hãy coi đó là lỗi.

### CBC và CTR

| Chế độ | Mã hóa | Ghi chú |
|---|---|---|
| CBC | $c_i=E_K(m_i\oplus c_{i-1})$, với $c_0$ ngẫu nhiên | Cần phần đệm. Mã hóa phải tuần tự |
| CTR | $c_i=m_i\oplus E_K(\text{nonce}\,\|\,i)$ | Biến mã khối thành mã dòng. Chạy song song được |
| XTS | Che mỗi khối theo vị trí của nó trên đĩa | Dành cho ổ đĩa. Không chống được sửa đổi |
| GCM | CTR cộng một thẻ xác thực | Lựa chọn thông thường, xem [mã hóa có xác thực](#aead) |

CTR không bao giờ dùng chiều giải mã của mã khối, và mỗi khối có thể tính riêng, rất hợp với bộ xử lý hiện đại.

### Phần đệm và nhà tiên tri

CBC cần độ dài thông điệp là bội của 16, nên thông điệp ngắn được thêm phần đệm. Phần đệm PKCS#7 thêm $n$ byte có giá trị $n$. Nếu máy chủ cho bạn biết phần đệm có đúng không, bạn có thể đổi khối bản mã phía trước từng byte một và biết được bản rõ, với tối đa 256 câu hỏi cho mỗi byte. Kiểu **padding oracle** này đã phá nhiều hệ thống thật từ 2002 đến 2014, kể cả một phiên bản của TLS.

:::warning
Không chế độ nào trong ECB, CBC, CTR và XTS phát hiện được sửa đổi. Kẻ tấn công có thể đảo các bit tùy chọn trong CTR y như với [sổ khóa dùng một lần](#onetimepad). Hãy dùng một chế độ có xác thực, trừ khi một tiêu chuẩn buộc bạn làm khác.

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

:::check
PKCS#7 đệm một thông điệp 45 byte cho khối 16 byte. Nó thêm bao nhiêu byte?
Bội của 16 tiếp theo sau 45 là 48.
Ba byte, mỗi byte có giá trị 3.
3

:::exercise
Một thông điệp 32 byte đã lấp đầy hai khối. Vì sao PKCS#7 vẫn phải thêm 16 byte?
Làm sao người nhận biết byte cuối có phải phần đệm không?
Nếu không thêm gì, một thông điệp tình cờ kết thúc bằng byte 01 sẽ mất byte đó khi giải mã. Luôn thêm từ 1 đến 16 byte giữ cho quy tắc đảo ngược được.

## Mã dòng và nonce | streams | Stream ciphers and nonces | Standard

Một mã dòng kéo dài một khóa ngắn thành một dòng khóa dài rồi XOR nó với thông điệp. Đó là bản mô phỏng thực dụng của [sổ khóa dùng một lần](#onetimepad).

$$c=m\oplus G(K,\text{nonce})$$

:::definition Nonce
**Nonce** là một số dùng đúng một lần. Cùng một khóa có thể bảo vệ nhiều thông điệp nếu mỗi thông điệp có nonce khác nhau, vì mỗi nonce tạo ra một dòng khóa khác. Nonce không cần giữ bí mật.

### ChaCha20

ChaCha20, do Daniel Bernstein thiết kế, lấp đầy một ô vuông $4\times4$ bằng các từ 32 bit: bốn hằng số, một khóa 256 bit, một bộ đếm và một nonce. Sau đó nó áp dụng 20 vòng, tạo từ ba phép toán mà bộ xử lý nào cũng có.

```python
def rotl(x, n):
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

Các số đó là vectơ kiểm thử trong RFC 8439. Phép cộng là phi tuyến xét theo bit, phép xoay làm lan ra, và XOR trộn lại. Không có bảng tra, nên không có [rò rỉ thời gian qua bộ nhớ đệm](#sidechannels). Trên thiết bị không có phần cứng AES, ChaCha20 nhanh hơn AES.

### Tội lỗi không thể tha thứ

Hai thông điệp có cùng khóa và nonce sẽ chung một dòng khóa, nên $c_1\oplus c_2=m_1\oplus m_2$. WEP, chuẩn mã hóa Wi-Fi đầu tiên, có nonce 24 bit. Trên một mạng bận rộn, nó lặp lại trong vài giờ, và cùng với các điểm yếu của RC4, điều này cho phép khôi phục khóa trong vài phút.

| Cách chọn nonce | An toàn khi |
|---|---|
| Bộ đếm | Bộ đếm không bao giờ lùi lại, chẳng hạn sau khi khôi phục bản sao lưu |
| 96 bit ngẫu nhiên | Ít hơn khoảng $2^{32}$ thông điệp cho mỗi khóa |
| 192 bit ngẫu nhiên (XChaCha20) | Gần như luôn luôn |

### Những tên cũ cần nhận ra

RC4 đã bị phá và bị cấm trong TLS từ năm 2015. A5/1, từng dùng trong điện thoại di động, có thể bị phá theo thời gian thực. Salsa20 là tiền thân vững chắc của ChaCha20.

:::check
Nonce 24 bit cho bao nhiêu giá trị khác nhau?
Tính $2^{24}$.
$2^{24}=16777216$. Một điểm truy cập bận rộn gửi chừng đó gói tin trong vài giờ.
16777216

:::exercise
Một lập trình viên dùng thời gian hiện tại tính theo giây làm nonce. Khi nào cách này thất bại?
Nghĩ đến hai thông điệp trong cùng một giây, và nghĩ đến đồng hồ.
Hai thông điệp trong một giây có chung nonce. Các thông điệp từ hai máy chủ dùng chung khóa cũng vậy, và cả các thông điệp gửi sau khi đồng hồ bị chỉnh lùi. Một bộ đếm lưu cùng với khóa, hoặc một nonce ngẫu nhiên dài, tránh được điều này.

## Hàm băm | hashes | Hash functions | Standard

Hàm băm biến mọi đầu vào thành một dấu vân tay ngắn. Nó không có khóa và không phải là mã hóa. Đây là công cụ được dùng rộng rãi nhất trong khóa học: chữ ký, chứng chỉ, mật khẩu, Git và blockchain đều phụ thuộc vào nó.

:::definition Hàm băm mật mã
Một hàm $H$ từ các chuỗi có độ dài tùy ý đến $n$ bit sao cho các việc sau là bất khả thi. **Tiền ảnh:** cho $y$, tìm $x$ với $H(x)=y$. **Tiền ảnh thứ hai:** cho $x$, tìm $x'\ne x$ với $H(x')=H(x)$. **Va chạm:** tìm bất kỳ $x\ne x'$ nào với $H(x)=H(x')$.

Va chạm phải tồn tại, vì số đầu vào nhiều hơn số đầu ra. Điều được khẳng định chỉ là không ai tìm ra được một va chạm.

```lab
sha
```

### SHA-256 hoạt động thế nào

SHA-256 đệm thông điệp và cắt nó thành các khối 64 byte. Một **hàm nén** trộn từng khối vào một trạng thái 256 bit, dùng 64 vòng gồm các phép cộng, phép xoay và phép chọn theo bit, theo modulo $2^{32}$. Trạng thái cuối cùng là giá trị băm.

```mermaid
flowchart LR
  IV["Giá trị khởi đầu cố định"] --> F1["Nén"] --> F2["Nén"] --> F3["Nén"] --> H["Giá trị băm"]
  B1["Khối 1"] --> F1
  B2["Khối 2"] --> F2
  B3["Khối cuối, phần đệm và độ dài"] --> F3
```

Vì giá trị băm **chính là** trạng thái cuối, ai cũng có thể nối tiếp chuỗi từ $H(m)$ mà không cần biết $m$. Phép **mở rộng độ dài** này khiến $H(K\|m)$ là một mã xác thực tồi. [Bài về MAC](#macs) dùng một cách dựng an toàn. SHA-3 hoạt động khác, theo kiểu **bọt biển** (sponge), và không có tính chất này.

### Nên dùng hàm nào

| Hàm băm | Số bit đầu ra | Tình trạng |
|---|---|---|
| MD5 | 128 | Đã bị phá. Tìm va chạm trong vài giây |
| SHA-1 | 160 | Đã bị phá. Va chạm công khai đầu tiên năm 2017 |
| SHA-256, SHA-384, SHA-512 | 256 đến 512 | Tốt |
| SHA3-256, SHAKE | 256, tùy ý | Tốt, thiết kế khác |
| BLAKE2, BLAKE3 | từ 256 | Tốt, nhanh trong phần mềm |

Năm 2008, các nhà nghiên cứu dùng một va chạm MD5 để tạo một nhà cung cấp chứng chỉ giả được trình duyệt chấp nhận. Mã độc Flame năm 2012 dùng một va chạm khác để giả mạo chứng chỉ ký mã của Microsoft.

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest()[:16])  # ba7816bf8f01cfea
print(hashlib.sha256(b"abd").hexdigest()[:16])  # a52d159f262b2c6d
```

:::check
Một giá trị băm SHA-256 có bao nhiêu ký tự hệ 16?
Mỗi ký tự hệ 16 là 4 bit.
$256/4=64$.
64

:::exercise
Một trang web đăng một chương trình và giá trị băm SHA-256 của nó trên cùng một trang. Kiểm tra giá trị băm bảo vệ khỏi điều gì, và không bảo vệ khỏi điều gì?
Ai sửa được trang đó?
Nó phát hiện hư hỏng khi tải về và một máy chủ nhân bản bị can thiệp. Nó không giúp được nếu kẻ tấn công kiểm soát chính trang đó, vì họ sẽ thay cả hai. Khi ấy bạn cần một [chữ ký](#signatures) với khóa mà bạn tin cậy từ nguồn khác.

## Cận sinh nhật | birthday | The birthday bound | Proved here

Trong một phòng 23 người, nhiều khả năng có hai người trùng ngày sinh. Cũng toán học đó làm giảm một nửa độ mạnh của mọi hàm băm.

```lab
birthday
```

### Phép tính

Bỏ $q$ vật ngẫu nhiên vào $N$ hộp. Xác suất để mọi hộp đều khác nhau là

$$\prod_{i=0}^{q-1}\left(1-\frac{i}{N}\right)\le\prod_{i=0}^{q-1}e^{-i/N}=e^{-q(q-1)/(2N)}.$$

Bất đẳng thức dùng $1-x\le e^{-x}$. Vậy va chạm có xác suất ít nhất $1-e^{-q(q-1)/(2N)}$, vượt quá một nửa khi $q\approx1.18\sqrt N$.

:::theorem Cận sinh nhật
Một hàm băm có $n$ bit đầu ra cho một va chạm sau khoảng $2^{n/2}$ lần thử ngẫu nhiên.

Lý do là $q$ vật tạo thành khoảng $q^2/2$ **cặp**, và mỗi cặp là một cơ hội.

### Nó quyết định điều gì

| Đại lượng | Số bit | Gặp rắc rối sau khoảng |
|---|---|---|
| Đầu ra MD5 | 128 | $2^{64}$, và sớm hơn nhiều do các lỗ hổng của nó |
| Đầu ra SHA-256 | 256 | $2^{128}$ |
| Nonce 96 bit ngẫu nhiên | 96 | $2^{48}$. Giữ dưới $2^{32}$ để rủi ro thật nhỏ |
| Khối mã 64 bit (3DES) | 64 | $2^{32}$ khối |
| Định danh ngẫu nhiên (UUID phiên bản 4) | 122 | $2^{61}$ |

Điều này giải thích vì sao đầu ra hàm băm dài gấp đôi khóa đối xứng có cùng độ mạnh: SHA-256 đi với AES-128. Nó cũng giải thích vì sao [đường cong elliptic 256 bit](#dlog) cho tối đa 128 bit.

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

Giá trị băm được cắt còn 32 bit, nên có 4 tỉ giá trị, vậy mà va chạm xuất hiện chỉ sau vài trăm nghìn lần thử.

:::check
Một hàm băm 384 bit cho bao nhiêu bit chống va chạm?
Lấy một nửa độ dài đầu ra.
$384/2=192$.
192

:::exercise
Vì sao cận sinh nhật không giúp kẻ tấn công muốn có một tài liệu thứ hai cùng giá trị băm với tài liệu bạn đã ký?
Trong trường hợp đó, một phía của cặp đã cố định.
Kẻ tấn công phải trúng một giá trị cụ thể, nên mỗi lần thử thành công với xác suất $2^{-n}$ và cần khoảng $2^n$ lần thử. Hiệu ứng sinh nhật chỉ áp dụng khi kẻ tấn công được chọn **cả hai** tài liệu. Đó là mối nguy thật nếu họ là người soạn tài liệu mà bạn ký.

## Mã xác thực thông điệp | macs | Message authentication codes | Standard

Hàm băm phát hiện sự cố ngẫu nhiên. **MAC** phát hiện kẻ tấn công, vì muốn tính nó phải có khóa bí mật.

:::definition MAC
Một hàm $t=\mathrm{MAC}_K(m)$ sao cho kẻ tấn công đã thấy thẻ của các thông điệp do mình chọn vẫn không tạo được thẻ hợp lệ cho bất kỳ thông điệp mới nào.

```lab
mac
```

### HMAC

Ý tưởng hiển nhiên $H(K\|m)$ thất bại với SHA-256 do [mở rộng độ dài](#hashes). HMAC băm hai lần:

$$\mathrm{HMAC}_K(m)=H\big((K\oplus\text{opad})\,\|\,H((K\oplus\text{ipad})\,\|\,m)\big).$$

Lần băm ngoài che giấu trạng thái bên trong. HMAC vẫn an toàn ngay cả với các hàm băm đã mất khả năng chống va chạm, dù ngày nay không có lý do gì để chọn chúng.

### So sánh trong thời gian không đổi

Phép so sánh thông thường dừng ở byte sai đầu tiên. Bằng cách đo thời gian, kẻ tấn công có thể đoán thẻ từng byte một. Hãy dùng hàm mà thư viện của bạn cung cấp.

```python
import hashlib, hmac

key = b"shared secret"
tag = hmac.new(key, b"amount=100", hashlib.sha256).digest()
bad = hmac.new(key, b"amount=900", hashlib.sha256).digest()
print(hmac.compare_digest(tag, tag), hmac.compare_digest(tag, bad))  # True False
```

### MAC hay chữ ký?

| | MAC | Chữ ký số |
|---|---|---|
| Khóa | Hai bên cùng giữ | Khóa riêng để ký, khóa công khai để kiểm tra |
| Ai tạo được | Bên nào cũng được | Chỉ người ký |
| Chứng minh nguồn gốc với bên thứ ba | Không | Có |
| Tốc độ | Hàng gigabyte mỗi giây | Hàng nghìn lần mỗi giây |

MAC không ngăn được kẻ tấn công gửi lại một thông điệp cũ hợp lệ. Các giao thức thêm bộ đếm hoặc dấu thời gian để chống kiểu **phát lại** này.

:::check
Kẻ tấn công đoán ngẫu nhiên một thẻ 32 bit. Trung bình cứ bao nhiêu lần đoán thì một lần trúng?
Đếm số thẻ có thể có.
$2^{32}=4294967296$. Các thẻ nghiêm túc có từ 96 đến 256 bit.
4294967296

:::exercise
Bob đưa cho thẩm phán xem một thông điệp có MAC hợp lệ và nói Alice đã viết nó. Thẩm phán trả lời thế nào?
Ai biết khóa?
Bob cũng biết khóa, nên có thể tự tính thẻ. MAC chỉ thuyết phục được Bob. Để thuyết phục thẩm phán, Alice phải dùng [chữ ký số](#signatures).

## Mã hóa có xác thực | aead | Authenticated encryption | Standard

Mã hóa thì che giấu, MAC thì phát hiện sửa đổi, và việc tự tay ghép hai thứ đã sai hết lần này đến lần khác. Các hệ thống hiện đại dùng một công cụ làm cả hai.

:::definition AEAD
**Mã hóa có xác thực kèm dữ liệu liên kết** nhận một khóa, một nonce, một bản rõ và **dữ liệu liên kết** tùy chọn, vốn vẫn đọc được nhưng được bảo vệ. Nó trả về một bản mã và một thẻ. Giải mã trả về bản rõ hoặc báo lỗi, và không gì khác.

Dữ liệu liên kết hữu ích cho phần đầu gói tin. Bộ định tuyến phải đọc được địa chỉ của gói, nhưng không ai được phép sửa nó mà không bị phát hiện.

### Thứ tự rất quan trọng

| Thứ tự | Dùng bởi | Đánh giá |
|---|---|---|
| Mã hóa, rồi tính MAC trên bản mã | IPsec | Vững chắc. Hàng giả bị loại trước khi giải mã |
| Tính MAC trên bản rõ, rồi mã hóa | TLS đến 1.2 | Dẫn đến các padding oracle như Lucky 13 |
| Mã hóa, và tính MAC trên bản rõ | SSH bản đầu | Thẻ có thể làm rò rỉ thông tin về bản rõ |

### Những hệ nên dùng

| Hệ | Xây từ | Dùng khi |
|---|---|---|
| AES-256-GCM | Chế độ CTR cộng một MAC đa thức trên $\mathbb{F}_{2^{128}}$ | Bộ xử lý có lệnh AES |
| ChaCha20-Poly1305 | ChaCha20 cộng một MAC đa thức modulo $2^{130}-5$ | Bộ xử lý không có, hoặc làm phương án khác |
| AES-GCM-SIV | Nonce một phần suy ra từ thông điệp | Nonce có thể bị lặp |
| Ascon-AEAD128 | Một bọt biển nhỏ | Thiết bị tí hon. Tiêu chuẩn NIST từ 2025 |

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

:::warning GCM và nonce lặp lại
Thẻ GCM là $t=f(H)\oplus s$, trong đó $f$ là một đa thức xác định bởi bản mã, $H$ là một bí mật suy ra từ khóa và $s$ phụ thuộc vào nonce. Hai thông điệp cùng nonce cho phép kẻ tấn công triệt tiêu $s$ và giải một phương trình đa thức để tìm $H$. Sau đó họ giả mạo được mọi thông điệp dưới khóa này.

:::check
Một thông điệp GCM có 1.000 byte bản rõ và thẻ 16 byte thông thường. Bản mã và thẻ gộp lại dài bao nhiêu byte?
Chế độ CTR không cần phần đệm.
$1000+16=1016$ byte. Nonce 12 byte được gửi thêm.
1016

:::exercise
Một chương trình giải mã một tệp lớn, vừa giải vừa ghi ra đĩa, và kiểm tra thẻ ở cuối. Có gì sai?
Điều gì đã xảy ra rồi nếu thẻ hóa ra sai?
Dữ liệu chưa được kiểm tra và có thể đã bị sửa đã được ghi, có khi đã được dùng. Hoặc giữ đầu ra lại đến khi kiểm tra xong thẻ, hoặc chia tệp thành các đoạn có thẻ riêng, đánh số để không thể đổi thứ tự hay cắt bớt.

## Một thông điệp hợp lệ có thể đến hai lần không? | replay | Can a valid message arrive twice? | Established

Kho nhận một đơn có chữ ký yêu cầu gửi năm màn hình. Phản hồi bị thất lạc nên bên gửi thử lại. Cả hai bản đều vượt qua mọi bước kiểm tra mật mã. Kho nên xuất bao nhiêu màn hình?

### Ba phép kiểm tra ở ba tầng

| Tầng | Câu hỏi | Bằng chứng |
|---|---|---|
| Thông điệp | Các byte được bảo vệ có bị sửa không? | Thẻ [AEAD](#aead) hợp lệ với khóa đã thống nhất |
| Phiên | Tôi đã nhận bản ghi này chưa? | Số thứ tự được xác thực và trạng thái bên nhận |
| Ứng dụng | Tôi đã xử lý đơn hàng này chưa? | Mã đơn hàng được lưu bền vững và kết quả đã lưu |

**Nonce** là một đầu vào của phép mã hóa. Với AES-GCM, mỗi lần mã hóa mới dưới cùng một khóa cần một nonce riêng. Phát lại bản ghi cũ không cần mã hóa lại. Thẻ vẫn có thể hợp lệ khi kiểm tra lần nữa. [RFC 5116](https://www.rfc-editor.org/rfc/rfc5116.html) mô tả phạm vi bảo vệ của giao diện AEAD.

### Đọc nhật ký bên nhận

Giả sử kênh truyền tin cậy, đúng thứ tự và đang chờ bản ghi số 8. Tất cả các dòng đều có thẻ hợp lệ. Số thứ tự và mã đơn đều được xác thực.

| Số thứ tự | Đơn | Quyết định | Số đang chờ |
|---|---|---|---|
| 8 | A17 | Chấp nhận và ghi nhận xuất hàng | 9 |
| 8 | A17 | Từ chối bản ghi cũ | 9 |
| 9 | A17 | Nhận bản ghi, trả biên nhận đã lưu | 10 |
| 10 | A18 | Chấp nhận và ghi nhận đơn mới | 11 |

Dòng thứ ba là bản ghi mới mang cùng yêu cầu nghiệp vụ. Lưu thao tác và kết quả cùng nhau để khi gặp sự cố không xảy ra tình trạng hàng đã xuất mà chưa ghi nhận. Gắn mã đơn với khách hàng đã xác thực và từ chối nếu cùng mã nhưng nội dung khác.

### Liên hệ với TLS

[TLS](#tls) thường xử lý thứ tự bản ghi. Máy khách vẫn có thể thử lại qua kết nối mới. Dữ liệu sớm của TLS 1.3 còn có rủi ro phát lại riêng. Tránh gửi thao tác thay đổi trạng thái qua dữ liệu sớm trừ khi ứng dụng xử lý an toàn trường hợp đó.

:::check
Mỗi đơn riêng biệt xuất năm màn hình. Sau bốn dòng, kho xuất bao nhiêu chiếc?
Đếm các đơn khác nhau đã làm phát sinh việc xuất hàng.
Hai đơn cho $2\cdot5=10$ màn hình.
10

:::exercise
Dịch vụ chỉ lưu mã đơn trong bộ nhớ. Nó khởi động lại ngay sau khi xử lý A17. Điều gì có thể xảy ra?
Phép kiểm tra nào còn tác dụng sau khi khởi động lại?
Yêu cầu thử lại có thể hợp lệ và đến trong phiên mới. Thiếu biên nhận bền vững, dịch vụ có thể xuất hàng hai lần cho A17. Lưu đơn và kết quả trong một giao dịch nguyên tử rồi trả lại kết quả đó khi nhận yêu cầu trùng khớp.

## Mật khẩu và dẫn xuất khóa | passwords | Passwords and key derivation | Standard

Con người chọn những bí mật ngắn, dễ đoán. Hệ mã cần khóa dài và ngẫu nhiên. **Hàm dẫn xuất khóa** nối hai thứ đó, và hàm nào phù hợp là tùy vào thứ bạn có lúc đầu.

### Hai công việc khác nhau

| Bạn có | Dùng | Vì sao |
|---|---|---|
| Một bí mật mạnh, như kết quả của [Diffie–Hellman](#keyexchange) | HKDF | Nhanh. Làm sạch bí mật và chia nó thành nhiều khóa |
| Một mật khẩu | Argon2id, scrypt, bcrypt, PBKDF2 | Cố ý chậm |

### Lưu mật khẩu

Đừng bao giờ lưu mật khẩu. Cũng đừng lưu giá trị băm đơn thuần: kẻ tấn công có một card đồ họa thử được hàng chục tỉ giá trị SHA-256 mỗi giây.

1. Cho mỗi người dùng một **salt** ngẫu nhiên, lưu cạnh giá trị băm. Khi đó các mật khẩu giống nhau có giá trị băm khác nhau, và kẻ tấn công phải tấn công riêng từng người. Các bảng tính sẵn trở nên vô dụng.
2. Dùng một hàm **chậm và ngốn bộ nhớ**. Bộ nhớ trên card đồ họa đắt, nên điều này thu hẹp lợi thế của kẻ tấn công.

```lab
password
```

```python
import hashlib, os
salt = os.urandom(16)
stored = hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1)
print(hashlib.scrypt(b"correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # True
print(hashlib.scrypt(b"Correct horse", salt=salt, n=2**14, r=8, p=1) == stored)  # False
```

### Sự chậm chạp mua được bao nhiêu?

Nếu một lần đoán tốn $2^s$ phép băm, một mật khẩu có $H$ bit entropy tốn trung bình $2^{H+s-1}$ phép. Một hàm chậm với $s=20$ giống như thêm 20 bit, hay khoảng ba ký tự ngẫu nhiên. Nó không cứu được mật khẩu `123456`.

### HKDF

HKDF trước hết **trích xuất** một khóa đều từ đầu vào bằng HMAC, rồi **mở rộng** nó thành bao nhiêu khóa tùy cần, mỗi khóa gắn với một nhãn. TLS 1.3 dùng nó để tạo các khóa riêng cho mỗi chiều và mỗi giai đoạn, để lộ một khóa không làm lộ các khóa khác.

:::check
Một hàm băm chậm tốn bằng $2^{16}$ hàm băm nhanh. Nó thêm bao nhiêu bit vào công việc của kẻ tấn công?
So sánh $2^{H}$ với $2^{H+s}$.
16 bit.
16

:::exercise
Một công ty thêm cùng một chuỗi bí mật vào mọi mật khẩu trước khi băm, thay vì dùng salt riêng cho từng người. Vẫn còn sai ở đâu?
Xét hai người dùng có cùng mật khẩu.
Họ có cùng giá trị băm, nên kẻ tấn công thấy ai dùng chung mật khẩu và có thể tấn công mọi người cùng lúc nếu chuỗi đó lộ. Chuỗi như vậy, gọi là pepper, là phần bổ sung hữu ích khi được giữ ngoài cơ sở dữ liệu, nhưng nó không thay thế được salt.
