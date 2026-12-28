# 9. Chứng chỉ | Chúng chứa gì, lòng tin được xây dựng ra sao, và mọi loại bạn sẽ gặp

## Chứng chỉ là gì | certificate | What is a certificate? | Established

Bạn nhận được một khóa công khai và lời khẳng định “khóa này là của ngân hàng bạn”. [Diffie–Hellman](#keyexchange) và chữ ký hoạt động với mọi khóa, kể cả khóa của tội phạm. Chứng chỉ là câu trả lời cho một câu hỏi: **khóa này là của ai?**

:::definition Chứng chỉ
**Chứng chỉ** là một tuyên bố có chữ ký, gắn một khóa công khai với một cái tên. Nó chứa tên, khóa công khai, thời hạn hiệu lực và các giới hạn sử dụng, và được ký bởi một **bên phát hành** mà người đọc đã tin sẵn.

Viết bằng ký hiệu, một CA có khóa riêng $sk_{CA}$ công bố

$$\text{cert}=\big(\text{tên},\,pk,\,\text{ngày},\,\text{giới hạn}\big)\ \|\ \mathrm{Sign}_{sk_{CA}}\big(\text{tên},\,pk,\,\text{ngày},\,\text{giới hạn}\big).$$

### So sánh với đời thường

| Hộ chiếu | Chứng chỉ |
|---|---|
| Do nhà nước cấp | Do **nhà cung cấp chứng chỉ** (CA) cấp |
| Ảnh | Khóa công khai |
| Họ tên | Tên miền, người hoặc công ty |
| Ngày hết hạn | `notAfter` |
| Tem chống giả | Chữ ký số của CA |
| Khuôn mặt chứng minh hộ chiếu là của bạn | **Khóa riêng** tương ứng chứng minh chứng chỉ là của bạn |

Chứng chỉ là thứ công khai. Mọi máy chủ web gửi chứng chỉ của mình cho tất cả mọi người. Sao chép nó là vô ích, vì người giữ còn phải ký một thử thách mới bằng khóa riêng, và khóa riêng **không** nằm trong chứng chỉ.

### Ba phép kiểm tra riêng biệt

```mermaid
flowchart TD
  A["Máy chủ gửi chứng chỉ của nó"] --> B{"Có CA đáng tin nào bảo đảm không?"}
  B -->|không| X["Lỗi"]
  B -->|có| C{"Có đúng tên này, còn hạn hôm nay, đúng mục đích này không?"}
  C -->|không| X
  C -->|có| D{"Máy chủ có ký được bằng khóa riêng tương ứng không?"}
  D -->|không| X
  D -->|có| E["Danh tính được xác nhận"]
```

### Điều chứng chỉ không nói

Biểu tượng ổ khóa nghĩa là bạn đang nói chuyện với chủ của cái tên trên thanh địa chỉ và không ai ở giữa nghe được. Nó không có nghĩa người chủ đó trung thực. Tội phạm có thể xin được một chứng chỉ hoàn toàn hợp lệ cho `my-bank-login.example`.

Chứng chỉ cũng không mã hóa lưu lượng của bạn. Nó chứng minh danh tính trong lúc bắt tay, còn dữ liệu được mã hóa bằng các khóa riêng biệt từ [Diffie–Hellman](#tls).

:::check
Khóa riêng của máy chủ có nằm trong chứng chỉ của nó không? Trả lời có hoặc không.
Chứng chỉ được gửi cho mọi khách truy cập.
Không. Nếu khóa riêng nằm bên trong, khách truy cập nào cũng mạo danh được máy chủ.
không|khong|no

:::exercise
Có người sao chép chứng chỉ của ngân hàng bạn từ trang web ngân hàng và cài nó lên máy chủ của họ. Điều gì xảy ra khi bạn truy cập?
Phép kiểm tra nào trong ba phép sẽ thất bại?
Hai phép đầu có thể qua nếu bạn bị chuyển hướng dưới tên của ngân hàng. Phép thứ ba thất bại, vì chứng chỉ sao chép không kèm khóa riêng và máy chủ không ký được cuộc bắt tay.

## Các trường của chứng chỉ X.509 | xfields | The fields of an X.509 certificate | Standard

**X.509** là định dạng đứng sau gần như mọi chứng chỉ trên internet. Nó ra đời từ thế giới điện thoại năm 1988. Phiên bản dùng cho internet được mô tả trong RFC 5280.

### Xem thử một chứng chỉ

```bash
openssl x509 -in server.crt -noout -text
```

| Trường | Ví dụ | Ý nghĩa |
|---|---|---|
| Version | 3 | Phiên bản 3 đưa vào các phần mở rộng |
| Serial number | `67:4c:93:…` | Duy nhất với mỗi bên phát hành, ít nhất 64 bit ngẫu nhiên |
| Issuer | `CN = Example CA` | Ai đã ký |
| Validity | Not Before, Not After | Thời hạn, theo giờ UTC |
| Subject | `CN = www.example.test` | Người giữ. Trình duyệt bỏ qua tên ở đây |
| Public key | P-384, 384 bit | Khóa đang được bảo đảm |
| Extensions | xem bên dưới | Các quy tắc |
| Signature | thuật toán và giá trị | Bao trùm mọi thứ ở trên |

### Các phần mở rộng quan trọng

| Phần mở rộng | Nó quyết định điều gì |
|---|---|
| **Subject Alternative Name** (SAN) | Những tên mà chứng chỉ có hiệu lực: tên DNS, địa chỉ IP, địa chỉ email |
| **Basic Constraints** | `CA:TRUE` cho phép nó ký chứng chỉ khác. `pathlen` giới hạn số tầng CA được theo sau |
| **Key Usage** | `digitalSignature`, `keyCertSign`, `cRLSign`, v.v. |
| **Extended Key Usage** | `serverAuth`, `clientAuth`, `codeSigning`, `emailProtection` |
| **Authority / Subject Key Identifier** | Giúp tìm chứng chỉ của bên phát hành |
| **Authority Information Access** | Nơi tải chứng chỉ của bên phát hành |
| **CRL Distribution Points** | Nơi kiểm tra việc [thu hồi](#revocation) |
| **SCT list** | Bằng chứng đã ghi vào [nhật ký công khai](#revocation) |

Một phần mở rộng có thể được đánh dấu **critical** (bắt buộc). Phần mềm không hiểu một phần mở rộng bắt buộc thì phải từ chối chứng chỉ.

### Tên và ký tự đại diện

Trình duyệt chỉ so địa chỉ với danh sách SAN. Common Name đã bị bỏ qua từ năm 2017. Dấu sao đại diện thay cho đúng một nhãn, ở tận cùng bên trái.

```lab
san
```

:::warning Basic Constraints là một ranh giới an ninh
Nếu không kiểm tra `CA:TRUE`, chủ của bất kỳ chứng chỉ thường nào cũng ký được chứng chỉ cho `google.com`. Các phiên bản đầu của Internet Explorer và iOS từng có lỗi này.

### Vân tay

**Vân tay** (fingerprint) là giá trị băm của cả chứng chỉ. Nó do phần mềm xem chứng chỉ tính ra và không phải là một trường bên trong. Với SHA-256, nó có $256/8=32$ byte. Hai chứng chỉ cho cùng một khóa có vân tay khác nhau.

:::check
`*.example.com` có bao gồm `example.com` không? Trả lời có hoặc không.
Dấu sao thay cho đúng một nhãn.
Không. Vì thế các CA thường đưa cả hai tên vào danh sách SAN.
không|khong|no

:::exercise
Một chứng chỉ chỉ có `Extended Key Usage: clientAuth`, và có người cài nó lên máy chủ web. Tên, ngày và chuỗi đều ổn. Điều gì xảy ra?
Trình duyệt phải tìm thấy gì trong phần mở rộng này?
Trình duyệt đòi hỏi `serverAuth`, nên từ chối với lỗi về mục đích sử dụng không hợp lệ. Chứng chỉ này dùng được để đăng nhập vào máy chủ với tư cách máy khách.

## ASN.1 và DER, từng byte một | der | ASN.1 and DER, byte by byte | Standard

Chữ ký bao trùm chính xác từng byte. Vì vậy hai chương trình phải ghi cùng một chứng chỉ theo đúng cùng một cách. Đó là công việc của ASN.1 và DER.

**ASN.1** mô tả cấu trúc, giống như một lược đồ: “chứng chỉ là một dãy gồm ba thứ”. **DER** quy định mỗi giá trị biến thành byte ra sao, với chỉ một cách được phép.

### Thẻ, độ dài, giá trị

Mỗi phần tử gồm một byte **thẻ** cho biết kiểu, một **độ dài**, và **nội dung**.

| Thẻ | Kiểu |
|---|---|
| `02` | INTEGER |
| `03` | BIT STRING |
| `04` | OCTET STRING |
| `06` | OBJECT IDENTIFIER |
| `0c`, `13` | Văn bản |
| `17` | Thời gian |
| `30` | SEQUENCE, chứa các phần tử khác |
| `31` | SET |

Độ dài dưới 128 chiếm một byte. Nếu không, byte đầu là 128 cộng với số byte dùng để ghi độ dài. Vậy `30 82 02 5d` mở ra một dãy dài $\texttt{025d}_{16}=605$ byte. Trong Base64, tệp mở đầu bằng `30 82` sẽ bắt đầu bằng `MI`, và vì thế các chứng chỉ PEM trông rất giống nhau.

### Khám phá một chứng chỉ thật

Chứng chỉ này được tạo bằng OpenSSL cho khóa học. Kéo thanh trượt và đọc từng phần tử.

```lab
der
```

### Mã định danh đối tượng

Thuật toán và các trường có những con số dùng chung toàn thế giới, như `2.5.4.3` cho common name. Hai số đầu $a.b$ được gói vào một byte là $40a+b$. Các số còn lại được viết ở hệ 128, với bit cao nhất bật ở mọi byte trừ byte cuối.

```python
def oid(content):
    parts, n = [content[0] // 40, content[0] % 40], 0
    for byte in content[1:]:
        n = n * 128 + (byte & 127)
        if byte < 128:
            parts.append(n)
            n = 0
    return ".".join(map(str, parts))

print(oid(bytes.fromhex("550403")))  # 2.5.4.3
print(oid(bytes.fromhex("2a8648ce3d0403" "03")))  # 1.2.840.10045.4.3.3
```

Mã thứ hai nghĩa là ECDSA với SHA-384. Với tệp của chính bạn:

```bash
openssl asn1parse -in server.crt -i
```

:::check
Một phần tử DER bắt đầu bằng `04 20`. Theo sau là bao nhiêu byte nội dung?
`20` là số hệ 16.
$2\cdot16=32$ byte, chẳng hạn một khóa 256 bit.
32

:::exercise
Vì sao sẽ nguy hiểm nếu một chương trình chấp nhận nhiều cách mã hóa cho cùng một giá trị, như độ dài có thêm các byte không?
Nghĩ đến hai chương trình cùng đọc một chứng chỉ.
Chúng có thể đọc ra những thứ khác nhau từ cùng các byte, hoặc chấp nhận một bản mã hóa đã sửa như cùng một chứng chỉ nhưng có vân tay khác. Việc phân tích cẩu thả phần đệm trong chữ ký RSA từng cho phép giả mạo (BERserk, 2014). DER chỉ cho phép một cách mã hóa để ngăn điều này.

## Định dạng tệp | formats | File formats | Standard

Phần lớn rắc rối với chứng chỉ là rắc rối với tệp. Cùng một chứng chỉ có thể xuất hiện dưới dạng `.pem`, `.crt`, `.cer` hoặc `.der`, và phần đuôi không cho biết chắc chắn bên trong là gì. Hãy nhìn vào nội dung.

### Các loại vật chứa

| Định dạng | Trông như | Chứa | Đuôi thường gặp |
|---|---|---|---|
| **DER** | Nhị phân | Một chứng chỉ hoặc một khóa | `.der`, `.cer` |
| **PEM** | Văn bản có `-----BEGIN …-----` | Cùng các byte đó ở dạng Base64, một hoặc nhiều đối tượng | `.pem`, `.crt`, `.cer`, `.key` |
| **PKCS#7** | Nhị phân hoặc PEM | Chỉ chứng chỉ, không bao giờ có khóa riêng | `.p7b`, `.p7c` |
| **PKCS#12** (PFX) | Nhị phân, thường có mật khẩu | Có thể chứa chứng chỉ và khóa riêng. Cần kiểm tra nội dung | `.p12`, `.pfx` |
| **JKS** | Nhị phân, có mật khẩu | Kho khóa cũ của Java. Phiên bản mới dùng PKCS#12 | `.jks` |
| **CSR** (PKCS#10) | PEM | Một yêu cầu, không phải chứng chỉ | `.csr`, `.req` |

PEM là DER ở dạng Base64 đặt giữa hai dòng đánh dấu. Dòng đầu cho biết đó là gì:

| Dòng đầu | Đó là |
|---|---|
| `BEGIN CERTIFICATE` | Một chứng chỉ, công khai |
| `BEGIN CERTIFICATE REQUEST` | Một CSR, công khai |
| `BEGIN PUBLIC KEY` | Một khóa công khai trần |
| `BEGIN PRIVATE KEY` | Một khóa riêng ở dạng PKCS#8. Bí mật |
| `BEGIN ENCRYPTED PRIVATE KEY` | Như trên, có cụm mật khẩu |
| `BEGIN RSA PRIVATE KEY`, `BEGIN EC PRIVATE KEY` | Các định dạng cũ hơn. Bí mật |
| `BEGIN OPENSSH PRIVATE KEY` | Một khóa SSH. Bí mật |

### Nền tảng nào cần gì

| Nền tảng | Cần |
|---|---|
| nginx, Apache, HAProxy | PEM. HAProxy cần chứng chỉ, chuỗi và khóa trong một tệp |
| Windows, IIS, Azure | PFX |
| Java, Tomcat | PKCS#12 hoặc JKS |
| Kubernetes | PEM trong một secret kiểu `kubernetes.io/tls` |

### Chuyển đổi

```bash
openssl x509 -inform DER -in a.cer -out a.pem                 # DER sang PEM
openssl x509 -in a.pem -outform DER -out a.der                # PEM sang DER
openssl pkcs12 -export -in server.crt -inkey server.key \
        -certfile inter.crt -out site.pfx                      # PEM sang PFX
openssl pkcs12 -in site.pfx -out all.pem  # đặt mật khẩu bảo vệ khóa đầu ra
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem       # PKCS#7 sang PEM
```

Nếu lệnh thứ ba tạo ra tệp mà các phiên bản Windows cũ từ chối, hãy thêm `-legacy`. OpenSSL 3 mặc định dùng cách mã hóa mới hơn.

### Tính kích thước

Base64 biến $n$ byte thành $4\lceil n/3\rceil$ ký tự. Một chứng chỉ 1.200 byte trở thành 1.600 ký tự, cộng với các dấu xuống dòng và các dòng đánh dấu.

:::check
Bạn cần chuyển một chứng chỉ cùng với khóa riêng của nó sang một máy chủ Windows. Bạn dùng định dạng nào?
Chỉ một định dạng Windows phổ biến mang theo khóa.
PKCS#12, còn gọi là PFX.
PFX|PKCS#12|PKCS12|.pfx|p12

:::exercise
Một đồng nghiệp gửi email cho bạn tệp `site.p7b` và nói đã kèm khóa. Làm sao bạn biết họ nhầm, và bạn cần xin gì?
PKCS#7 chứa được gì?
Tệp `.p7b` chỉ chứa chứng chỉ. Khóa riêng vẫn nằm ở nơi tạo ra CSR. Hãy xin một tệp PFX, gửi qua kênh an toàn và mật khẩu gửi riêng. Tốt hơn nữa, hãy tạo khóa mới ngay trên máy chủ đích và xin chứng chỉ mới.

## Chuỗi và kho tin cậy | chains | Chains and trust stores | Standard

Ai bảo đảm cho CA? Một CA khác, và ở cuối là một chứng chỉ mà thiết bị của bạn tin mà không cần bằng chứng gì thêm.

:::definition Chuỗi tin cậy
**Chứng chỉ gốc** được ký bằng chính khóa của nó và được tin vì nó nằm trong **kho tin cậy** của thiết bị. **Chứng chỉ trung gian** được ký bởi một chứng chỉ gốc hoặc một chứng chỉ trung gian khác. **Chứng chỉ lá**, hay chứng chỉ thực thể cuối, thuộc về máy chủ. Mỗi chứng chỉ được kiểm tra bằng khóa công khai của chứng chỉ ngay trên nó.

```mermaid
flowchart TD
  R["CA gốc: nằm trong kho tin cậy của bạn, khóa giữ ngoại tuyến"] -->|ký| I["CA trung gian: do máy chủ gửi"]
  I -->|ký| L["www.example.com: do máy chủ gửi"]
  L -->|"khóa riêng ký"| H["Kết nối này"]
```

### Vì sao cần chứng chỉ trung gian?

Mất khóa gốc sẽ là thảm họa, vì thay một chứng chỉ gốc nghĩa là cập nhật mọi thiết bị trên thế giới. Vì vậy khóa gốc nằm ngoại tuyến trong két và mỗi năm có lẽ chỉ ký vài chứng chỉ trung gian. Nếu một chứng chỉ trung gian bị xâm phạm, có thể thu hồi nó.

### Máy chủ phải gửi gì

Máy chủ gửi chứng chỉ của chính nó **và các chứng chỉ trung gian**. Nó không cần gửi chứng chỉ gốc, vì một chứng chỉ gốc do người lạ đưa không chứng minh được gì. Quên chứng chỉ trung gian là lỗi phổ biến nhất trong tất cả.

```lab
chain
```

### Kiểm tra đường dẫn

Với mỗi bước từ lá đi lên, máy khách kiểm tra:

1. Tên bên phát hành khớp với subject ở trên, và **chữ ký** đúng.
2. Chứng chỉ lá và từng chứng chỉ trung gian còn **hiệu lực**. Mốc tin cậy là đầu vào của quá trình xác minh và tuân theo chính sách cục bộ.
3. Mỗi chứng chỉ trung gian có `CA:TRUE`, thỏa giới hạn độ dài đường dẫn và cho phép `keyCertSign` nếu có Key Usage.
4. **Ràng buộc tên**, mục đích sử dụng và chính sách được tôn trọng.
5. Không chứng chỉ nào bị **thu hồi**, trong phạm vi máy khách có kiểm tra.
6. Đường dẫn kết thúc ở một chứng chỉ trong kho tin cậy.

Với một lá và $n$ chứng chỉ trung gian, việc này cần $n+1$ lần kiểm tra chữ ký.

### Nhiều đường dẫn

Một chứng chỉ gốc mới chưa có trên các thiết bị cũ. **Chứng chỉ chéo** giải quyết việc này: một chứng chỉ gốc cũ hơn cũng ký khóa của chứng chỉ gốc mới. Vì vậy cùng một lá có thể có hai đường dẫn hợp lệ, và các thiết bị khác nhau có thể chọn đường khác nhau. Vì thế câu “máy tôi chạy được” chẳng chứng minh được bao nhiêu.

### Ai quyết định chứng chỉ gốc nào đáng tin?

| Kho tin cậy | Dùng bởi |
|---|---|
| Windows (Microsoft) | Edge và phần lớn chương trình Windows |
| Apple | Safari và mọi ứng dụng trên hệ thống Apple |
| Chrome Root Store | Chrome trên phần lớn nền tảng |
| Mozilla (NSS) | Firefox, và qua đó phần lớn bản phân phối Linux |
| `cacerts` của Java | Chương trình Java, tách biệt với hệ thống |
| `certifi` | Nhiều chương trình Python |

Một chứng chỉ gốc do bạn tự cài có thể được hệ thống biết nhưng Java hay Python thì không. Điều này giải thích phần lớn các vấn đề “trình duyệt thì được, script thì lỗi”.

:::check
Chuỗi gồm: lá, hai chứng chỉ trung gian, gốc. Máy chủ nên gửi bao nhiêu chứng chỉ?
Chứng chỉ gốc đã có sẵn trên máy khách.
Lá và cả hai chứng chỉ trung gian.
3

:::exercise
Vì sao chữ ký tự ký trên chứng chỉ gốc không phải bằng chứng cho điều gì cả?
Ai có thể tạo ra nó?
Ai cũng có thể tạo một chứng chỉ với tên bất kỳ và ký nó bằng chính khóa của nó. Chữ ký chỉ cho thấy người tạo có khóa riêng. Lòng tin vào chứng chỉ gốc đến từ vị trí của nó trong kho tin cậy, vốn do nhà sản xuất hệ thống đưa vào sau khi kiểm toán.

## Các loại chứng chỉ | certtypes | Types of certificates | Standard

“Đây là loại chứng chỉ gì?” có nhiều câu trả lời đúng, vì có nhiều cách phân loại độc lập với nhau.

### Theo vị trí

Gốc, trung gian và lá là các vai trò trong [chuỗi](#chains). Khi tên subject và issuer trùng nhau, chứng chỉ được gọi là **tự cấp**. Với chứng chỉ **tự ký**, chữ ký còn phải kiểm tra được bằng chính khóa công khai trên chứng chỉ. Cả hai tính chất đều không tự tạo ra sự tin cậy. Xem [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html).

### Theo mục đích

| Loại | Tên bên trong | Extended key usage | Dùng cho |
|---|---|---|---|
| Máy chủ TLS | Tên miền, địa chỉ IP | `serverAuth` | Trang web, API, máy chủ thư |
| Máy khách TLS | Người, thiết bị hoặc dịch vụ | `clientAuth` | [mTLS](#mutual), VPN, Wi-Fi |
| Ký mã | Công ty | `codeSigning` | Chương trình, trình điều khiển |
| S/MIME | Địa chỉ email | `emailProtection` | Email được ký và mã hóa |
| Ký tài liệu | Người hoặc công ty | tùy trường hợp | Chữ ký PDF, eIDAS ở EU |
| Dấu thời gian | Dịch vụ | `timeStamping` | Chứng minh thời điểm ký |
| Đăng nhập bằng thẻ thông minh | Tài khoản người dùng | Riêng của Microsoft | Đăng nhập Windows |

### Theo mức độ kiểm tra danh tính

| Mức | CA kiểm tra | Khách truy cập thấy |
|---|---|---|
| **DV**, xác thực tên miền | Quyền kiểm soát tên miền, tự động | Biểu tượng ổ khóa |
| **OV**, xác thực tổ chức | Thêm việc công ty có tồn tại | Như trên. Chi tiết chỉ có trong chứng chỉ |
| **EV**, xác thực mở rộng | Thêm giấy tờ và cuộc gọi | Như trên, vì trình duyệt đã bỏ thanh màu xanh lá từ năm 2019 |

Mức mã hóa của cả ba là **giống hệt nhau**. Chứng chỉ DV được Let's Encrypt và một số nơi khác cấp miễn phí.

### Theo các tên được bao gồm

Chứng chỉ một tên, chứng chỉ **nhiều tên miền** (SAN), hoặc **ký tự đại diện** (wildcard). Loại đại diện thì tiện, nhưng khi đó cùng một khóa riêng nằm trên nhiều máy chủ, và nếu một máy bị xâm nhập thì tất cả đều bị ảnh hưởng. Nếu mỗi máy trong $n$ máy chủ bị xâm nhập với xác suất $p$, khóa dùng chung bị lộ với xác suất $1-(1-p)^n\approx np$.

### Theo việc ai tin chúng

Chứng chỉ **công cộng** do một CA có trong kho tin cậy của trình duyệt cấp, phải theo quy định của CA/Browser Forum và xuất hiện trong nhật ký công khai. Chứng chỉ **riêng** do CA của chính bạn cấp và chỉ được tin trên các thiết bị mà bạn đã cài chứng chỉ gốc của nó. Với các tên nội bộ như `db.internal`, CA công cộng hoàn toàn không thể cấp.

### Theo thuật toán

Hôm nay là RSA, ECDSA hoặc Ed25519, ngày mai là ML-DSA. Thuật toán của khóa bên trong và thuật toán của chữ ký trên đó có thể khác nhau: một CA dùng RSA có thể chứng nhận một khóa đường cong elliptic.

:::check
Trong DV, OV và EV, loại nào mã hóa mạnh nhất? Trả lời DV, OV, EV hoặc như nhau.
Việc xác thực là về danh tính.
Cả ba dùng cùng một mức mã hóa.
như nhau|nhu nhau|bằng nhau|giống nhau|same

:::exercise
Một nhân viên bán hàng nói chứng chỉ EV bảo vệ khách hàng của bạn khỏi bị nghe lén tốt hơn chứng chỉ DV miễn phí. Bạn trả lời thế nào?
Tách tính bí mật khỏi việc kiểm tra danh tính.
Khả năng chống nghe lén đến từ TLS và phép trao đổi khóa, và là như nhau. EV ghi nhận rằng công ty đã được kiểm tra. Hầu như không khách nào thấy điều đó, vì trình duyệt không còn làm nổi bật nó.

## Chứng chỉ không theo X.509 | beyondx | Certificates that are not X.509 | Standard

**Chứng chỉ có nhiều định dạng.** Chứng chỉ HTTPS trong trình duyệt dùng X.509. OpenSSH có định dạng riêng. Chứng chỉ người dùng SSH có thể gắn một khóa với nhiều tên được phép, gọi là principal. Hãy hỏi chương trình nào sẽ xác minh, cần nhận diện đối tượng gì và chương trình tin bên cấp nào.

| Định dạng | Ai ký | Dùng ở đâu |
|---|---|---|
| **X.509** | Một CA, theo thứ bậc | Web, email, ký mã, VPN, thẻ thông minh |
| **OpenPGP** | Người dùng nào cũng ký được khóa của người khác | Email mã hóa, gói phần mềm Linux |
| **Chứng chỉ SSH** | Một CA SSH, không có chuỗi | Đăng nhập nhiều máy chủ |
| **Chứng chỉ thẻ kiểm tra được** (CVC) | Cơ quan nhà nước hoặc ngân hàng | Máy đọc hộ chiếu, thẻ căn cước châu Âu |
| **Chứng chỉ EMV** | Tổ chức thẻ, rồi ngân hàng, rồi thẻ | Thẻ thanh toán gắn chip |
| **IEEE 1609.2** | Cơ quan chuyên trách về phương tiện | Tin nhắn giữa các xe |
| **C509** | Một CA. X.509 ở dạng mã hóa gọn | Thiết bị nhỏ, vẫn đang được chuẩn hóa |
| **Merkle Tree Certificates** | Một CA ký cả lô cùng lúc | [Web hậu lượng tử](#pqcerts) đang được lên kế hoạch |

### Nhận diện tệp trước khi dùng

Chứng chỉ, yêu cầu ký và khóa riêng đều có thể ở dạng văn bản. Chỉ nhìn tên tệp rất khó phân biệt. Hãy thử cả sáu mẫu nhãn hoặc cấu trúc giả định dưới đây. Không bao giờ dán khóa thật vào biểu mẫu web.

```lab
credential
```

[Nhãn PEM](https://www.rfc-editor.org/rfc/rfc7468) gợi ý cách phân tích tệp. Một [gói PKCS #12](https://www.rfc-editor.org/rfc/rfc7292) có thể chứa nhiều đối tượng. Phân tích chỉ kiểm tra cấu trúc. Cần xác minh riêng theo mục đích sử dụng trước khi quyết định tin cậy.

### OpenPGP: mạng lưới thay cho cây

Trong OpenPGP không có cơ quan chính thức nào. Alice ký khóa của Bob sau khi gặp Bob. Ai tin sự phán đoán của Alice thì có thể tin khóa của Bob. **Mạng lưới tin cậy** này không cần quyền lực trung tâm, nhưng đòi hỏi nhiều ở người dùng. Ngày nay nhiều người thay vào đó tra khóa ở một nhà cung cấp hoặc so vân tay.

### Chứng chỉ SSH

Khóa máy chủ SSH xác thực máy chủ. Khóa người dùng xác thực người dùng. Với $u$ người dùng và $s$ máy chủ, phân phối từng khóa có thể cần $u\cdot s$ mục. Máy chủ có thể tin CA người dùng SSH qua `TrustedUserCAKeys` rồi kiểm tra tên trên chứng chỉ theo chính sách cục bộ.

Dùng thư mục thực hành riêng mới tạo. Đặt mật khẩu khi được hỏi. Khóa chỉ dùng cục bộ. Kiểm tra tên được cấp quyền và thời hạn mà không thay đổi cấu hình máy chủ.

```bash
umask 077
ssh-keygen -t ed25519 -f ssh_ca
ssh-keygen -t ed25519 -f alice
ssh-keygen -s ssh_ca -I alice -n alice -V +8h alice.pub
ssh-keygen -L -f alice-cert.pub
```

OpenSSL không đọc được tệp này, vì nó không phải X.509. Nó có cách bố trí nhị phân đơn giản riêng, gồm danh sách tên, thời hạn hiệu lực và các quyền.

### Những thứ giống chứng chỉ

- **JSON Web Token** là một tuyên bố có chữ ký về một người dùng, thường có hiệu lực vài phút. Nó thường không gắn với khóa nào.
- **Passkey** là một cặp khóa trần được đăng ký với một trang web. Nó không cần CA, vì trang web nhớ khóa công khai.
- **DANE** công bố khóa trong các bản ghi DNS có chữ ký và dùng DNSSEC làm hệ thứ bậc.

:::check
Với 50 người dùng và 200 máy chủ, SSH cổ điển có thể cần bao nhiêu mục khóa người dùng, nếu ai cũng được đăng nhập mọi nơi?
Làm phép nhân.
$50\cdot200=10000$ mục, so với 200 dòng khi có CA SSH.
10000|10.000

:::exercise
So sánh cách gỡ quyền truy cập của một nhân viên đã thôi việc khi dùng khóa SSH thường và khi dùng chứng chỉ SSH 8 giờ.
Phải thay đổi gì, và ở đâu?
Với khóa thường, bạn phải tìm và xóa khóa trên từng máy chủ. Với chứng chỉ ngắn hạn, bạn ngừng cấp chứng chỉ mới, và quyền truy cập chấm dứt ở mọi nơi trong vòng 8 giờ. Để có hiệu lực ngay, bạn phân phối thêm một danh sách thu hồi.

## Xin chứng chỉ: CSR và ACME | issuing | Getting a certificate: CSR and ACME | Current

CA quyết định thế nào rằng bạn xứng đáng có chứng chỉ cho một tên miền? Bạn chứng minh rằng mình kiểm soát nó, và ngày nay một chương trình làm việc này thay bạn.

### Cách thủ công

```mermaid
sequenceDiagram
  participant Y as Bạn
  participant C as Nhà cung cấp chứng chỉ
  participant D as Tên miền của bạn
  Y->>Y: tạo một cặp khóa
  Y->>C: CSR gồm khóa công khai và các tên
  C->>Y: hãy đặt mã này dưới tên miền
  Y->>D: công bố mã
  C->>D: tìm mã từ nhiều địa điểm
  C->>Y: chứng chỉ đã ký và chứng chỉ trung gian
```

Một **yêu cầu ký chứng chỉ** (CSR) chứa khóa công khai và các tên bạn muốn, được ký bằng khóa riêng của bạn. Khóa riêng ở lại với bạn. Một CA đề nghị tạo khóa giúp bạn thì cũng sẽ biết khóa đó.

```bash
umask 077
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:secp384r1 \
  -keyout server.key -out server.csr -subj "/CN=www.example.com" \
  -addext "subjectAltName=DNS:www.example.com,DNS:example.com"
openssl req -in server.csr -noout -text -verify
```

### ACME: cách tự động

Giao thức ACME (RFC 8555) tự động hóa toàn bộ việc này. Let's Encrypt đã đưa nó ra, và nay phần lớn CA đều hỗ trợ.

| Thử thách | Bạn chứng minh quyền kiểm soát bằng | Phù hợp với |
|---|---|---|
| HTTP-01 | Một tệp dưới `/.well-known/acme-challenge/` ở cổng 80 | Một máy chủ web |
| DNS-01 | Một bản ghi TXT `_acme-challenge` | Wildcard, máy chủ nội bộ |
| TLS-ALPN-01 | Một câu trả lời đặc biệt ở cổng 443 | Máy chủ không mở cổng 80 |

```bash
sudo certbot --nginx -d example.com -d www.example.com \
     --key-type ecdsa --elliptic-curve secp384r1
sudo certbot renew --dry-run        # thử gia hạn ngay bây giờ, đừng đợi đến ngày cần
```

Bản ghi **CAA** trong DNS cho biết CA nào được cấp chứng chỉ cho tên miền: `example.com. CAA 0 issue "letsencrypt.org"`.

### Thời hạn đang ngắn lại

:::claim Thời hạn tối đa của chứng chỉ TLS công cộng
CA/Browser Forum đã quyết định vào tháng 4 năm 2025: **200 ngày** từ 15 tháng 3 năm 2026, **100 ngày** từ 15 tháng 3 năm 2027 và **47 ngày** từ 15 tháng 3 năm 2029. Khi đó một lần kiểm tra tên miền chỉ được dùng lại trong 10 ngày. Let's Encrypt, hiện cấp chứng chỉ 90 ngày, sẽ chuyển mặc định sang 64 ngày vào 10 tháng 2 năm 2027 và 45 ngày vào 16 tháng 2 năm 2028.

```lab
lifetime
```

Với thời hạn $T$ ngày và gia hạn sau hai phần ba thời hạn, một chứng chỉ được gia hạn $\frac{365}{2T/3}$ lần mỗi năm. Với 47 ngày, đó là gần 12 lần. Làm bằng tay không còn là một lựa chọn. Các CA riêng không bị ràng buộc bởi những giới hạn này.

:::check
Một chứng chỉ 90 ngày được gia hạn sau hai phần ba thời hạn. Vào ngày thứ mấy?
$\frac23\cdot90$.
Vào ngày 60, còn lại 30 ngày để phát hiện nếu gia hạn thất bại.
60

:::exercise
Một máy chủ nội bộ `wiki.corp.example.com` không truy cập được từ internet. Làm sao nó vẫn có được chứng chỉ được tin công khai, và điều gì sẽ bị công khai?
Thử thách nào không cần kết nối đến máy chủ?
Dùng DNS-01: chỉ vùng DNS công khai cần một bản ghi TXT. Khi đó cái tên `wiki.corp.example.com` sẽ xuất hiện trong [nhật ký minh bạch](#revocation) công khai. Nếu đó là vấn đề, hãy dùng wildcard cho `*.corp.example.com` hoặc một CA riêng.

## Thu hồi và minh bạch | revocation | Revocation and transparency | Current

Chứng chỉ ghi “có hiệu lực đến tháng 3”. Nếu khóa bị đánh cắp vào tháng 1 thì sao? Và làm sao bạn biết được một CA nào đó đã cấp chứng chỉ cho tên miền của bạn cho người lạ?

### Ba cách nói “không còn hiệu lực”

| Phương pháp | Cách hoạt động | Rắc rối |
|---|---|---|
| **CRL** | CA công bố một danh sách có chữ ký gồm các số sê-ri đã thu hồi | Danh sách ngày càng dài |
| **OCSP** | Máy khách hỏi CA về một chứng chỉ | Chậm, cho CA biết bạn truy cập gì, thường bị bỏ qua khi lỗi |
| **OCSP stapling** | Máy chủ lấy câu trả lời và gửi kèm | Hiếm khi được cấu hình tốt |

Nếu máy khách vẫn tiếp tục khi không nhận được câu trả lời (**soft fail**), kẻ tấn công chỉ cần chặn câu hỏi. Nếu nó dừng lại (**hard fail**), một máy chủ CA hỏng sẽ kéo sập các trang web. Vì lý do này, trình duyệt chuyển sang các danh sách chuẩn bị sẵn: Chrome phân phối **CRLSets** và Firefox dùng **CRLite**, một dạng gọn của toàn bộ các lần thu hồi.

:::claim Tình trạng hiện nay
OCSP đang biến mất khỏi web công cộng. Let's Encrypt ngừng đưa địa chỉ OCSP vào chứng chỉ từ tháng 5 năm 2025 và chỉ công bố CRL. Xu hướng lớn hơn là thời hạn ngắn: một chứng chỉ có hiệu lực một tuần hầu như không cần thu hồi.

Nếu một khóa bị lộ vào thời điểm ngẫu nhiên trong thời hạn $T$ ngày và không ai thu hồi, kẻ tấn công dùng được nó trung bình $T/2$ ngày. Đi từ 398 xuống 47 ngày giảm con số này từ 199 ngày còn khoảng 24.

### Certificate Transparency

Năm 2011, kẻ tấn công đột nhập CA DigiNotar của Hà Lan và cấp một chứng chỉ cho google.com, sau đó dùng nó chống lại người dùng ở Iran. Từ đó web có thêm một sổ ghi công khai.

```mermaid
flowchart LR
  CA["CA"] -->|"nộp chứng chỉ"| L["Nhật ký công khai, cây Merkle chỉ ghi thêm"]
  L -->|"dấu thời gian có chữ ký, SCT"| CA
  CA --> S["Chứng chỉ chứa các SCT"]
  S --> B["Trình duyệt đòi hỏi SCT"]
  L --> M["Bên giám sát và chủ tên miền"]
```

Mọi chứng chỉ công cộng phải được ghi vào các nhật ký mà ai cũng tìm kiếm được. Các nhật ký là [cây Merkle](#hashsignatures), nên không thể lặng lẽ xóa một mục. Hãy tra tên miền của bạn tại [crt.sh](https://crt.sh) và xem những gì đã được cấp cho nó.

### Tự thu hồi

```bash
sudo certbot revoke --cert-name example.com --reason keycompromise
```

:::check
Một chứng chỉ có thời hạn 200 ngày. Một khóa bị lộ vào thời điểm ngẫu nhiên và không ai nhận ra. Trung bình kẻ tấn công dùng được nó bao nhiêu ngày?
Một nửa thời hạn.
100 ngày.
100

:::exercise
Hệ thống giám sát báo có một chứng chỉ mới cho `login.yourcompany.com` mà không ai đặt. Bạn làm gì?
Có những cách giải thích vô hại và có hại.
Tìm bên phát hành và hỏi đồng nghiệp, các dịch vụ đám mây và nhà cung cấp CDN, vì họ thường tự xin chứng chỉ. Nếu không ai biết, hãy giả định có người đang kiểm soát DNS hoặc máy chủ web của bạn: kiểm tra chúng trước, yêu cầu CA thu hồi chứng chỉ và đặt bản ghi CAA.

## Chứng chỉ trong thực tế: TLS | tls | Certificates in action: TLS | Standard

HTTPS truyền HTTP qua TLS. Ví dụ [TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html) này dùng kết nối mới có xác thực máy chủ, phần khóa đầu phù hợp và không yêu cầu chứng chỉ máy khách. Yêu cầu thử lại làm tăng một lượt đi về. Khi nối lại phiên có thể bỏ qua bước trao đổi chứng chỉ.

### Trước thông điệp đầu tiên

Đọc sơ đồ qua ba câu hỏi. **Hai bên có chung bí mật nào?** Mỗi bên gửi phần khóa công khai và giữ phần riêng tạm thời. Trong trao đổi Diffie–Hellman, mỗi bên dùng phần riêng của mình và phần công khai của bên kia để tạo cùng bí mật. **Khóa của ai?** Trình duyệt kiểm tra tên, đường dẫn cấp và chữ ký tạo ngay trong phiên. **Bảo vệ dữ liệu thế nào?** HKDF dẫn xuất khóa riêng cho từng chiều. Mỗi bản ghi được bảo vệ mang một thẻ mà bên nhận kiểm tra trước khi dùng nội dung.

### Cuộc bắt tay

```mermaid
sequenceDiagram
  participant C as Trình duyệt
  participant S as Máy chủ
  C->>S: ClientHello: số ngẫu nhiên, các hệ mã, phần khóa, tên máy chủ (SNI)
  S->>C: ServerHello: số ngẫu nhiên, hệ mã đã chọn, phần khóa
  Note over C,S: hai bên tạo khóa, mọi thứ bên dưới đều được mã hóa
  S->>C: EncryptedExtensions
  S->>C: Certificate: lá và các chứng chỉ trung gian
  S->>C: CertificateVerify: chữ ký trên cuộc bắt tay
  S->>C: Finished: MAC trên cuộc bắt tay
  C->>S: Finished
  C->>S: Yêu cầu HTTP
```

| Công cụ | Nhiệm vụ ở đây |
|---|---|
| [Trao đổi khóa](#keyexchange), nay thường là X25519MLKEM768 | Một bí mật chung mới, có bí mật chuyển tiếp |
| [HKDF](#passwords) | Biến nó thành các khóa riêng biệt |
| [Chứng chỉ](#certificate) | Cho biết khóa công khai này là của ai |
| [Chữ ký](#signatures) trong CertificateVerify | Chứng minh máy chủ đang giữ khóa riêng, ngay lúc này |
| [AEAD](#aead) | Bảo vệ dữ liệu |

Chữ ký bao trùm giá trị băm của mọi thông điệp cho đến lúc đó, gồm cả hai số ngẫu nhiên. Vì vậy bản ghi của một cuộc bắt tay trước đó là vô dụng. Ai can thiệp vào các thông điệp đầu tiên, chẳng hạn để ép dùng hệ mã yếu, sẽ làm thay đổi giá trị băm và bị phát hiện.

Trình duyệt đối chiếu tên yêu cầu với SAN theo [quy tắc xác minh danh tính dịch vụ](https://www.rfc-editor.org/rfc/rfc9525.html). Chữ ký của CA xác thực liên kết tên với khóa. CertificateVerify chứng minh máy chủ đang giữ khóa riêng. Finished xác nhận nội dung bắt tay bằng bí mật dẫn xuất.

### SNI

Nhiều trang web dùng chung một địa chỉ IP. Vì vậy trình duyệt nêu tên trang trong thông điệp đầu tiên, gọi là **chỉ báo tên máy chủ** (SNI), và máy chủ chọn chứng chỉ phù hợp. Thiếu nó, bạn có thể nhận nhầm chứng chỉ, một [lỗi thường gặp](#errors). Encrypted Client Hello giấu tên này khỏi người quan sát.

### Các phiên bản

| Phiên bản | Tình trạng |
|---|---|
| SSL 2, SSL 3 | Đã bị phá, bị tắt ở mọi nơi |
| TLS 1.0, 1.1 | Trình duyệt ngừng hỗ trợ từ năm 2020 |
| TLS 1.2 (2008) | Chấp nhận được với ECDHE và AEAD |
| TLS 1.3 (2018) | Hãy dùng bản này. Các tùy chọn không an toàn không còn tồn tại |

Một bộ mã TLS 1.2 như `ECDHE-RSA-AES256-GCM-SHA384` nêu tên mọi thứ: trao đổi khóa, loại chứng chỉ, hệ mã, hàm băm. Một bộ mã TLS 1.3 như `TLS_AES_256_GCM_SHA384` chỉ nêu hệ mã và hàm băm.

### Chi phí

Cuộc bắt tay TLS 1.3 thêm một lượt đi về vào kết nối TCP, TLS 1.2 thêm hai. Với thời gian đi về $t$, byte đầu tiên của câu trả lời đến sau khoảng $3t$ thay vì $4t$. Kết nối được nối lại có thể gửi dữ liệu ngay (0-RTT), nhưng dữ liệu đó có thể bị phát lại, nên chỉ hợp với những yêu cầu vô hại.

```bash
openssl s_client -connect example.com:443 -servername example.com -tls1_3 </dev/null
curl -v https://example.com -o /dev/null
```

:::check
Một cuộc bắt tay TLS 1.3 đầy đủ cần bao nhiêu lượt đi về trước khi trình duyệt gửi được yêu cầu?
Máy khách có thể gửi yêu cầu cùng với thông điệp Finished của mình.
Một. TLS 1.2 cần hai.
1|một|mot|one

:::exercise
Kẻ tấn công ghi lại lưu lượng TLS 1.3 của bạn hôm nay và tháng sau đánh cắp khóa riêng của máy chủ. Họ đọc được gì?
Khóa của chứng chỉ đã làm gì trong cuộc bắt tay?
Không đọc được gì từ bản ghi. Khóa đó chỉ dùng để ký. Các khóa phiên đến từ những giá trị Diffie–Hellman tạm thời đã bị xóa. Từ giờ kẻ tấn công có thể mạo danh máy chủ, cho đến khi chứng chỉ bị thu hồi hoặc hết hạn. Máy tính lượng tử tương lai là chuyện khác, nếu phép trao đổi thuần cổ điển.

## Một yêu cầu, hai kết nối TLS | proxy | One request, two TLS connections | Established

Trình duyệt hiển thị chứng chỉ hợp lệ cho `shop.example.test` nhưng trang vẫn báo lỗi kết nối đến máy chủ phía sau. Cả hai điều có thể cùng đúng. **Proxy ngược** nhận kết nối của trình duyệt, đọc yêu cầu rồi tự kết nối đến máy chủ gốc.

```mermaid
flowchart LR
  B["Trình duyệt"] -->|"A · shop.example.test"| P["Proxy ngược"]
  P -->|"B · app.internal.test"| O["Máy chủ gốc"]
```

### Xác định máy khách trên từng kết nối

| Câu hỏi | A | B |
|---|---|---|
| Ai kiểm tra chứng chỉ? | Trình duyệt | Proxy |
| Tên DNS cần khớp | shop.example.test | app.internal.test |
| Ai giữ khóa riêng máy chủ? | Proxy | Máy chủ gốc |
| Mốc tin cậy trong ví dụ | Các CA gốc công cộng trong trình duyệt | CA gốc riêng cấu hình trên proxy |

Trong ví dụ này, proxy dùng tên máy chủ gốc đã cấu hình cho cả SNI và xác minh danh tính. Trường Host của HTTP có thể khác. Một yêu cầu đi qua cả hai kết nối sẽ đi qua $2$ phiên TLS độc lập. Proxy đọc được thông điệp HTTP. Cần tính cả người vận hành và nhật ký của proxy khi xác định phạm vi tin cậy.

### Dự đoán trước khi thay đổi từng trường

Giả sử các kết nối đều mới, không dùng bộ nhớ đệm, ngày hợp lệ và chuỗi đầy đủ. Mô phỏng hiển thị lỗi đầu tiên trên mỗi kết nối. Hãy làm cho B thành công. Sau đó bỏ CA gốc tin cậy của B. Cuối cùng làm A thất bại. Thay đổi nào khiến proxy không nhận được yêu cầu HTTP?

```lab
proxy
```

### Đọc bằng chứng

Trình xem chứng chỉ của trình duyệt chỉ cho thấy A. Dùng nhật ký kết nối đến máy chủ gốc của proxy cho B. Ghi lại tên cần khớp, [SAN](#xfields) nhận được, [chuỗi bên cấp](#chains) và lỗi xác minh cụ thể. Chỉ riêng mã HTTP 502 không xác định được nguyên nhân. Sửa kết nối gặp lỗi rồi kiểm tra lại cả hai.

:::check
Trong trình duyệt, bạn trực tiếp xem được bao nhiêu chuỗi chứng chỉ máy chủ cho yêu cầu này?
Kết nối của trình duyệt kết thúc ở đâu?
Một. Proxy mới là máy khách trên B.
1|một|mot

:::exercise
Chứng chỉ máy chủ gốc chỉ có shop.example.test. Proxy cần app.internal.test. Thêm CA gốc riêng có sửa được lỗi tên không?
Tách việc tin bên cấp khỏi việc xác minh danh tính dịch vụ.
Không. Xác minh tên dự kiến của máy chủ gốc trước. Cấp chứng chỉ chứa tên đó hoặc sửa cấu hình proxy nếu đang trỏ đến sai dịch vụ. Luôn kiểm tra cả tên lẫn chuỗi.

## mTLS, thư điện tử, mã nguồn và hơn thế | mutual | Mutual TLS, email, code and more | Standard

Chứng chỉ không chỉ bảo vệ trang web. Bài này đi qua các công dụng khác để bạn nhận ra chúng trong công việc.

### TLS hai chiều

Trong TLS thông thường, chỉ máy chủ đưa ra chứng chỉ. Trong **mTLS**, máy khách cũng vậy, và máy chủ kiểm tra nó với danh sách CA của riêng mình.

```nginx
server {
    listen 443 ssl;
    ssl_certificate         /etc/ssl/fullchain.pem;   # chúng ta là ai
    ssl_certificate_key     /etc/ssl/server.key;
    ssl_client_certificate  /etc/ssl/clients-ca.pem;  # chúng ta chấp nhận ai
    ssl_verify_client       on;
}
```

```bash
curl --cert client.crt --key client.key https://api.example.com/
```

Các service mesh như Istio cấp cho mỗi dịch vụ một chứng chỉ sống vài giờ. Hãy dùng một **CA riêng** cho máy khách. Các CA công cộng đang rời khỏi mảng này: Let's Encrypt đã bỏ `clientAuth` khỏi chứng chỉ của họ trong năm 2026.

### Các công dụng khác

| Công dụng | Chứng chỉ làm gì | Rắc rối thường gặp |
|---|---|---|
| **Wi-Fi với 802.1X** (EAP-TLS) | Thiết bị và mạng nhận diện lẫn nhau | Người dùng chấp nhận mọi chứng chỉ máy chủ |
| **VPN** (IPsec, OpenVPN) | Nhận diện cổng và người dùng | Chứng chỉ máy khách hết hạn |
| **Email, S/MIME** | Ký và mã hóa thư cho một người | Cần khóa cũ để đọc thư cũ |
| **Chuyển thư** (STARTTLS) | Mã hóa giữa các máy chủ thư | Thường không được kiểm tra, trừ khi dùng MTA-STS hoặc DANE |
| **Ký mã** | Cho biết ai phát hành một chương trình | Từ năm 2023 khóa phải nằm trong phần cứng |
| **Tài liệu** | Chữ ký có hiệu lực pháp lý | Chữ ký cần dấu thời gian |
| **Thiết bị, IoT** | Danh tính cài sẵn từ nhà máy | Không có cách gia hạn sau mười năm |
| **Đăng nhập một lần, SAML** | Ký các thông điệp đăng nhập | Hết hạn mà không ai để ý và chặn mọi lượt đăng nhập |

### Vì sao chương trình đã ký sống lâu hơn chứng chỉ của nó

Một chương trình ký năm 2025 vẫn nên cài được vào năm 2030. **Dấu thời gian** của bên thứ ba chứng minh chữ ký đã tồn tại khi chứng chỉ còn hiệu lực. Vậy quy tắc là

$$t_{\text{notBefore}}\le t_{\text{ký}}\le t_{\text{notAfter}},$$

với thời điểm ký thay cho thời điểm hiện tại. Không có dấu thời gian, chữ ký chấm dứt cùng với chứng chỉ. Nếu sau này mới biết khóa đã bị đánh cắp, CA thu hồi chứng chỉ kể từ một ngày nhất định, và mọi thứ ký sau ngày đó trở nên vô hiệu.

### Chứng chỉ mã hóa cần được lưu trữ

Nếu mất khóa ký, bạn tạo khóa mới. Nếu mất khóa **mã hóa** S/MIME, toàn bộ thư cũ không đọc được nữa. Vì vậy các công ty giữ bản sao của khóa mã hóa nhưng không bao giờ giữ bản sao của khóa ký, vì bản sao sẽ cho phép người khác ký thay bạn.

:::check
Trong TLS hai chiều, có bao nhiêu bên chứng minh danh tính bằng chứng chỉ?
Câu trả lời nằm ngay trong tên gọi.
Hai, máy chủ và máy khách.
2|hai|two

:::exercise
Một công ty kiểm tra chứng chỉ máy khách với `ssl_client_certificate` trỏ đến gói chứa tất cả CA công cộng. Vì sao như vậy là sai?
Ai xin được chứng chỉ từ một CA công cộng?
Bất kỳ ai trên thế giới có chứng chỉ máy khách từ một trong các CA này sẽ được cho vào. Danh sách chỉ được chứa CA máy khách của chính công ty, và ứng dụng cũng nên kiểm tra tên ghi trong chứng chỉ.

## Cài đặt chứng chỉ | installing | Installing certificates | Standard

Bạn có một chứng chỉ, một khóa và một chứng chỉ trung gian. Bài này cho biết đặt chúng ở đâu, và cách kiểm tra trước khi người dùng của bạn phát hiện ra lỗi.

### Trước khi cài

Ba tệp phải khớp nhau. Chứng chỉ và khóa phải chứa cùng một khóa công khai:

```bash
openssl x509 -in server.crt -noout -pubkey | openssl sha256
openssl pkey -in server.key -pubout        | openssl sha256   # phải in ra cùng giá trị băm
openssl verify -CAfile root.crt -untrusted inter.crt server.crt
```

Sau đó tạo tệp chuỗi, **chứng chỉ của bạn đứng đầu**:

```bash
cat server.crt inter.crt > fullchain.pem
```

### Máy chủ

```nginx
server {
    listen 443 ssl;
    server_name www.example.com;
    ssl_certificate     /etc/ssl/fullchain.pem;
    ssl_certificate_key /etc/ssl/server.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
}
```

| Máy chủ | Thiết lập | Nạp lại |
|---|---|---|
| nginx | `ssl_certificate` với chuỗi đầy đủ | `nginx -t && systemctl reload nginx` |
| Apache | `SSLCertificateFile` với chuỗi đầy đủ | `apachectl configtest && systemctl reload apache2` |
| IIS | Nhập tệp PFX vào kho của máy, rồi chọn nó trong binding của trang | Có hiệu lực ngay |
| Tomcat | Một kho khóa PKCS#12 trong `server.xml` | Khởi động lại |
| Kubernetes | `kubectl create secret tls web --cert=fullchain.pem --key=server.key` | Tùy ingress controller |

Tiến trình giữ chứng chỉ cũ trong bộ nhớ cho đến khi nó nạp lại. “Tôi đã thay tệp mà chứng chỉ cũ vẫn được gửi ra” hầu như luôn là do điều này.

### Tin một chứng chỉ gốc riêng

| Hệ thống | Cách thêm chứng chỉ gốc |
|---|---|
| Debian, Ubuntu | Chép vào `/usr/local/share/ca-certificates/name.crt`, chạy `update-ca-certificates` |
| Fedora, RHEL | Chép vào `/etc/pki/ca-trust/source/anchors/`, chạy `update-ca-trust` |
| Windows | `certutil -addstore Root root.crt`, hoặc group policy |
| macOS | Keychain Access, rồi đặt thành “Always Trust” |
| Java | `keytool -importcert -cacerts -alias lab -file root.crt` |
| Python `requests` | `REQUESTS_CA_BUNDLE=/path/bundle.pem` |
| Node.js | `NODE_EXTRA_CA_CERTS=/path/root.crt` |

:::warning
Thêm một chứng chỉ gốc là trao cho chủ của nó quyền mạo danh **mọi** trang web đối với máy đó. Đừng bao giờ cài chứng chỉ gốc mà một trang web hay một email yêu cầu bạn cài. Hãy bảo vệ khóa của chứng chỉ gốc của chính bạn tương xứng với điều đó.

### Theo dõi ngày hết hạn

Nếu việc gia hạn diễn ra ở $\frac23$ của thời hạn $T$, một cảnh báo khi còn lại $\frac14T$ chỉ kêu khi quy trình tự động đã thất bại, và vẫn còn thời gian để xử lý.

```bash
openssl x509 -in server.crt -noout -enddate
openssl x509 -in server.crt -noout -checkend 604800 && echo "good for 7 more days"
```

:::check
Các chứng chỉ nằm trong tệp chuỗi theo thứ tự nào? Cái nào đứng đầu: gốc, trung gian hay lá?
Máy chủ tự giới thiệu mình trước.
Lá, rồi các chứng chỉ trung gian. Chứng chỉ gốc thường được bỏ ra.
lá|la|chứng chỉ lá|leaf

:::exercise
nginx báo `key values mismatch`. Chuyện gì đã xảy ra, và làm sao tìm được đúng khóa?
So sánh các khóa công khai.
Chứng chỉ thuộc về một khóa riêng khác, thường vì khóa mới được tạo sau CSR. Hãy so giá trị băm của khóa công khai cho từng tệp khóa trên máy. Nếu không khóa nào khớp, hãy tạo khóa và CSR mới rồi xin cấp lại chứng chỉ.

## Gia hạn, thay khóa và khôi phục | renewal | Renewal, key rotation and recovery | Established

CA báo đã gia hạn thành công. Hệ thống giám sát vẫn báo ba ngày nữa hết hạn. **Cấp chứng chỉ** tạo ra chứng chỉ mới. **Triển khai** đưa nó lên từng điểm cuối. Chỉ khi quan sát từ đúng máy khách bạn mới biết nó nhận phiên bản nào.

### Điều gì thay đổi?

| Thao tác | Điều cần đối chiếu |
|---|---|
| Gia hạn chứng chỉ | Kiểm tra lại bên cấp, số sê-ri, dấu vân tay và thời hạn hiệu lực |
| Thay khóa | Khóa công khai thay đổi. Dấu vân tay của khóa đổi dù tên giữ nguyên |
| Đổi bên cấp | Chuỗi trung gian có thể đổi. Thử với máy khách có kho tin cậy sạch |
| Ngừng dùng khóa đã lộ | Thay khóa, yêu cầu thu hồi chứng chỉ liên quan và điều tra quyền truy cập |

Dấu vân tay chứng chỉ bao phủ toàn bộ chứng chỉ. Dấu vân tay khóa công khai chỉ bao phủ khóa công khai đã mã hóa theo định dạng xác định. Nếu giá trị đầu đổi mà giá trị sau giữ nguyên thì có dấu hiệu chứng chỉ đã được cấp lại với khóa cũ.

### Triển khai có điều kiện dừng

1. Ghi người phụ trách, tên máy chủ, kho tin cậy của máy khách, dấu vân tay hiện tại và hạn gia hạn. Tính cả hai phía của [proxy](#proxy).
2. Chuẩn bị chứng chỉ lá mới, khóa riêng tương ứng và chứng chỉ trung gian thành một bộ. Kiểm tra [khóa có khớp](#installing), SAN, ngày và mục đích trước khi kích hoạt.
3. Cập nhật một máy. Từ máy khách đại diện, kiểm tra chuỗi được gửi, tên máy chủ và dấu vân tay dự kiến. Gửi một yêu cầu ứng dụng bình thường.
4. Dừng nếu có lỗi. Khi gia hạn thông thường, chỉ phục hồi bộ cũ nếu còn hạn, còn được tin cậy và khóa chưa lộ. Nếu lộ khóa, dùng khóa mới và [thu hồi](#revocation) chứng chỉ bị ảnh hưởng.
5. Cập nhật các máy còn lại. Cảnh báo khi tác vụ thất bại và khi chứng chỉ mà máy khách nhận được sắp hết hạn.

### Tính thời hạn

Chứng chỉ có hạn 90 ngày, bắt đầu gia hạn vào ngày 60. Phát hiện lỗi có thể mất hai ngày và khôi phục mất bảy ngày. Thời gian dự phòng còn $90-60-2-7=21$ ngày. Tính cả cuối tuần và thời gian chờ phê duyệt khi ước lượng.

:::check
Với cùng độ trễ, nếu lần thử đầu diễn ra vào ngày 75 thì còn bao nhiêu ngày dự phòng?
Lấy 90 trừ thời gian chờ và hai khoảng trễ.
$90-75-2-7=6$ ngày.
6

:::exercise
Ba máy trả về dấu vân tay mới. Máy thứ tư vẫn trả về giá trị cũ. Có nên đóng yêu cầu thay đổi không?
Khách hàng được chuyển đến máy thứ tư sẽ thấy gì?
Chưa nên đóng. Kiểm tra cấu hình gắn chứng chỉ và kết quả nạp lại trên máy đó, xác minh bằng kết nối mới rồi kiểm tra mọi điểm cuối đã công bố. Lưu bằng chứng trước khi đóng.
