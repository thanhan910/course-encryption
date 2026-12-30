# 9. Chứng chỉ | Chứng chỉ là gì, bên trong có gì, ai bảo đảm cho nó, và cách xin, cài đặt, gia hạn chứng chỉ

## Chứng chỉ là gì | certificate | What is a certificate? | Established

Alice mở cửa hàng của Bob trong trình duyệt. Máy chủ của Bob gửi khóa công khai của nó. Giờ trình duyệt của Alice có thể [thống nhất một bí mật](#keyexchange) và mã hóa mọi thứ một cách hoàn hảo. Chỉ có một vấn đề, và ta đã gặp nó hết lần này đến lần khác: đây là khóa của Bob hay của Eve?

Khóa công khai chỉ là một con số dài. Nó không nói mình là của ai. Phải có người nói cho Alice biết, một người mà Alice đã tin sẵn.

### Trong đời thường bạn giải quyết thế nào

Ở sân bay, nhân viên kiểm soát muốn biết bạn là ai. Bạn có thể nói ra, nhưng ai cũng nói được. Vì vậy bạn đưa hộ chiếu. Nhân viên chưa từng gặp bạn. Nhưng họ biết nhà nước đã cấp hộ chiếu đó, và họ kiểm tra được hộ chiếu là thật.

Chứng chỉ là hộ chiếu của một khóa công khai.

| Hộ chiếu | Chứng chỉ |
|---|---|
| Ảnh của bạn | Một khóa công khai |
| Tên của bạn | Một cái tên, chẳng hạn `shop.example.com` |
| Có giá trị đến | Có giá trị đến |
| Do nhà nước cấp | Do **tổ chức cấp chứng chỉ** (CA) cấp |
| Tem chống giả | [Chữ ký số](#signatures) của CA |

:::definition Chứng chỉ
**Chứng chỉ** là một tuyên bố có chữ ký: "Khóa công khai này thuộc về cái tên này." Một tổ chức cấp chứng chỉ ký vào đó. Ai biết khóa công khai của tổ chức đó thì kiểm tra được.

Viết bằng ký hiệu, với $\|$ nghĩa là "tiếp theo là":

$$\begin{gathered}\text{chứng chỉ}=\\\text{tuyên bố}\ \|\ \text{chữ ký trên tuyên bố}\end{gathered}$$

Nếu Eve sửa dù chỉ một chữ cái, chữ ký không còn khớp. Và Eve không tạo được chữ ký mới, vì không có khóa riêng của tổ chức đó.

### Sao chép cũng vô ích

Chứng chỉ là thứ công khai. Máy chủ của Bob đưa nó cho mọi người ghé thăm. Eve có thể cứ thế chép lại rồi tự đưa ra không?

Ở sân bay, hộ chiếu ăn cắp thất bại vì tấm ảnh: khuôn mặt không khớp. Với chứng chỉ, *khóa riêng* đóng vai khuôn mặt. Trình duyệt của Alice nói: "Hãy ký thông điệp mới này cho tôi." Chỉ máy chủ của Bob làm được. Eve có chứng chỉ nhưng không có khóa riêng đi cùng nó.

Vậy trình duyệt hỏi ba câu:

```mermaid
flowchart TD
  A["Máy chủ của Bob đưa ra chứng chỉ"] --> B{"Do tổ chức mà tôi tin ký?"}
  B -->|có| C{"Đúng tên này, và còn hạn?"}
  C -->|có| D{"Máy chủ ký được bằng khóa riêng tương ứng?"}
  D -->|có| E["Đây đúng là shop.example.com"]
  B -->|không| X["Cảnh báo"]
  C -->|không| X
  D -->|không| X
```

Cả ba câu đều phải được trả lời là có. Hầu như mọi lỗi chứng chỉ bạn sẽ gặp đều là một câu "không" cho một trong ba câu hỏi này.

### Điều chứng chỉ không hứa

**Nó không nói rằng Bob trung thực.** Nó nói rằng bạn đang nói chuyện với chủ nhân của `shop.example.com`. Kẻ lừa đảo có thể đăng ký cái tên `my-bank-login.example` và nhận một chứng chỉ hoàn toàn hợp lệ cho nó. Vì vậy bạn phải đọc cái tên trong thanh địa chỉ.

**Nó không mã hóa gì cả.** Nó chỉ chứng minh ai đang ở đó. Các khóa mã hóa đến từ [trao đổi khóa](#keyexchange). Bài về [TLS](#tls) cho thấy cả hai phối hợp với nhau thế nào.

### Hãy xem thử

Bấm vào biểu tượng bên trái địa chỉ của một trang web bất kỳ, rồi vào phần thông tin kết nối. Trình duyệt sẽ cho bạn xem chứng chỉ: cái tên, tổ chức cấp, ngày tháng. Trong bài sau ta đi qua từng trường.

:::check
Khóa riêng của Bob có nằm trong chứng chỉ của Bob không? Trả lời có hoặc không.
Những ai được nhìn thấy chứng chỉ?
Không. Mọi người ghé thăm đều nhận được chứng chỉ. Khóa riêng ở lại trên máy chủ của Bob.
không|khong|no

:::exercise
Eve chép chứng chỉ của ngân hàng bạn và cài lên máy chủ của mình. Eve còn chuyển hướng được bạn đến đó. Câu nào trong ba câu hỏi bảo vệ bạn?
Hãy đi qua từng câu một.
Câu thứ ba. Chứng chỉ là thật, và cái tên khớp. Nhưng trình duyệt đòi một chữ ký mới, và không có khóa riêng của ngân hàng thì Eve không tạo ra được. Kết nối bị ngắt.

## Các trường của chứng chỉ X.509 | xfields | The fields of an X.509 certificate | Standard

Hộ chiếu ở đâu cũng trông giống nhau, để nhân viên nào trên thế giới cũng đọc được. Chứng chỉ cho trang web cũng vậy. Mẫu chung đã thống nhất tên là **X.509**. Nó ra đời năm 1988, trong thế giới của các công ty điện thoại, và điều đó giải thích vài góc kỳ lạ của nó.

### Bên trong viết gì

Chứng chỉ của Bob có thể chứa những thứ này:

| Trường | Ví dụ | Nó nói gì |
|---|---|---|
| Subject | `CN = shop.example.com` | Khóa này của ai |
| Issuer | `CN = Example CA` | Ai đã ký |
| Not Before, Not After | 1 tháng 3 đến 29 tháng 5 | Có hiệu lực khi nào, theo giờ quốc tế (UTC) |
| Public key | P-384, một con số dài | Thứ mà tất cả nói về |
| Serial number | `67:4c:93:…` | Con số để CA tìm lại nó |
| Extensions | vài mục | Những dòng chữ nhỏ, xem bên dưới |
| Signature | một con số dài | Bao trùm mọi thứ ở trên |

Lệnh này cho bạn xem nội dung của bất kỳ tệp chứng chỉ nào:

```bash
openssl x509 -in server.crt -noout -text
```

### Những dòng chữ nhỏ

Năm 1988 chưa ai nghĩ đến trang web. Về sau phải thêm vào những điều quan trọng, và chúng được đặt trong các **phần mở rộng**. Bốn phần trong số đó quyết định một chứng chỉ có dùng được không:

**Subject Alternative Name (SAN): cho những tên nào?** Đây là danh sách mà trình duyệt thật sự nhìn vào. Nó bỏ qua cái tên trong trường Subject. Nếu địa chỉ không có trong danh sách SAN thì sẽ có lỗi, dù chứng chỉ còn nói gì đi nữa.

**Basic Constraints: nó có được ký cho người khác không?** Với Bob, ở đó ghi `CA:FALSE`. Không có dòng này, Bob có thể dùng chứng chỉ của mình để cấp một chứng chỉ cho `google.com`. Những phiên bản đầu của Internet Explorer và iPhone đã quên kiểm tra, và khi đó đúng là làm được như vậy.

**Key Usage và Extended Key Usage: cho mục đích gì?** `serverAuth` nghĩa là "để nhận diện một trang web", `clientAuth` là "để nhận diện một người ghé thăm", `codeSigning` là "để ký chương trình".

**Authority Information Access và CRL Distribution Points: hỏi ở đâu?** Đây là các địa chỉ web nơi tìm được chứng chỉ của bên cấp và biết được chứng chỉ này đã bị [tuyên bố vô hiệu](#revocation) chưa.

Một phần mở rộng có thể được đánh dấu "critical" (tối quan trọng). Nghĩa là: nếu bạn không hiểu phần này, bạn phải từ chối chứng chỉ.

### Tên có dấu sao

Bob còn có `mail.example.com` và `blog.example.com`. Bob có thể liệt kê mọi tên. Hoặc Bob dùng một **chứng chỉ đại diện** (wildcard): `*.example.com`. Dấu sao thay cho đúng một phần của tên, ở ngay đầu.

```lab
san
```

Hãy thử lần lượt các địa chỉ này: `api.example.com`, `example.com`, `api.eu.example.com`. Vì sao địa chỉ cuối thất bại? Vì dấu sao sẽ phải thay cho hai phần, `api` và `eu`. Giờ hãy xóa `example.com` khỏi danh sách tên rồi thử lại nó.

### Dấu vân tay không nằm bên trong

Các công cụ xem chứng chỉ còn hiện một **dấu vân tay**. Đó là [giá trị băm](#hashes) của cả chứng chỉ, do công cụ xem tự tính. Với SHA-256, nó dài $256/8=32$ byte. Nó giúp kiểm tra xem hai chứng chỉ có phải là một không.

:::check
`*.example.com` có bao gồm `example.com` không? Trả lời có hoặc không.
Dấu sao thay cho đúng một phần. Ở đây có phần đó không?
Không. Vì vậy đa số chứng chỉ chứa cả hai tên.
không|khong|no

:::exercise
Một chứng chỉ có đúng tên, đúng ngày, và do một CA đáng tin ký. Ở mục Extended Key Usage chỉ ghi `clientAuth`. Có người cài nó lên một trang web. Chuyện gì xảy ra?
Chứng chỉ được phép dùng vào việc gì?
Trình duyệt từ chối. Nó đòi `serverAuth`. Chứng chỉ này giống như bằng lái xe ở chỗ kiểm tra hộ chiếu: thật, nhưng không dành cho việc này.

## ASN.1 và DER, từng byte một | der | ASN.1 and DER, byte by byte | Standard

Chữ ký bao trùm chính xác từng byte. Nếu chương trình của CA viết ngày tháng theo một cách, còn trình duyệt của Alice đọc rồi viết lại hơi khác đi, thì chữ ký không còn khớp, dù cả hai có cùng ý nghĩa. Vì vậy phải có đúng **một** cách biến chứng chỉ thành byte. Chỉ sau vài phút bạn sẽ hiểu nó, và khi đó bạn đọc được chứng chỉ bằng mắt thường.

### Những chiếc hộp có nhãn

Quy tắc này tên là **DER**. Mọi thứ được đóng vào hộp, và mỗi hộp có ba phần:

1. Một **thẻ loại** (tag): một byte cho biết bên trong là gì.
2. Một **độ dài**: nội dung có bao nhiêu byte.
3. Chính **nội dung** đó.

Lấy các byte `02 01 05`. Thẻ loại `02` nghĩa là số nguyên. Độ dài `01` nghĩa là theo sau có một byte. Nội dung là `05`. Vậy chiếc hộp này nói: số 5.

Chiếc hộp thứ hai: `0c 02 68 69`. Thẻ loại `0c` nghĩa là văn bản. Độ dài 2. Nội dung là `68 69`, và theo [UTF-8](#bits) đó là "hi".

Hộp có thể chứa hộp. Thẻ loại `30` nghĩa là "một dãy các thứ". Hãy đóng cả hai hộp vào một hộp:

`30 07 02 01 05 0c 02 68 69`

Số 7 là độ dài của mọi thứ bên trong, $3+4$ byte. Cả một chứng chỉ là một chiếc hộp lớn có hộp trong hộp.

| Thẻ loại | Nội dung |
|---|---|
| `02` | Một số nguyên |
| `03`, `04` | Các bit hoặc byte thô |
| `06` | Mã định danh của một thứ, xem bên dưới |
| `0c`, `13` | Văn bản |
| `17` | Một thời điểm |
| `30`, `31` | Một hộp chứa các hộp khác |

### Nội dung dài

Một byte cho độ dài không đủ khi vượt quá 127. Khi đó byte đầu cho biết theo sau có bao nhiêu byte độ dài. `82` nghĩa là "hai byte tiếp theo là độ dài". Một chứng chỉ có thể bắt đầu bằng `30 82 02 5d`: một dãy có độ dài $\texttt{025d}$ theo hex, tức $2\cdot256+93=605$ byte.

Nhân tiện, các byte `30 82` thành các chữ `MII`, `MIH` hoặc tương tự trong [Base64](#bits). Vì vậy gần như mọi tệp chứng chỉ đều bắt đầu bằng `MI`.

### Dạo qua một chứng chỉ thật

Đây là một chứng chỉ thật, được làm riêng cho khóa học này. Hãy dùng thanh trượt đi qua nó.

```lab
der
```

Phần tử 1 là chiếc hộp lớn ngoài cùng. Hãy tìm: số sê-ri (một số nguyên), cái tên `www.example.test` (văn bản), và hai thời điểm. Dòng chữ "2.5.4.3 = commonName" báo rằng theo sau là một cái tên.

### Con số cho mọi thứ

2.5.4.3 là gì vậy? Mỗi thuật toán và mỗi loại trường có một con số dùng chung trên toàn thế giới, gọi là **mã định danh đối tượng**, hay OID. Nó giống như địa chỉ: trước hết là nước, rồi thành phố, rồi con đường. Nhờ vậy không ai phải tranh cãi về chính tả hay ngôn ngữ.

Dưới dạng byte, 2.5.4.3 được viết là `55 04 03`. Hai số đầu dùng chung một byte: $2\cdot40+5=85$, và đó là 55 theo hex. Những số trên 127 cần nhiều byte. Chương trình cho thấy cách làm:

```python
def oid(content):
    parts, n = [content[0] // 40, content[0] % 40], 0
    for byte in content[1:]:
        n = n * 128 + (byte & 127)
        if byte < 128:  # the last byte of this number
            parts.append(n)
            n = 0
    return ".".join(map(str, parts))

print(oid(bytes.fromhex("550403")))  # 2.5.4.3
print(oid(bytes.fromhex("2a8648ce3d040303")))  # 1.2.840.10045.4.3.3
```

Mã thứ hai nghĩa là "ECDSA với SHA-384". Với tệp của bạn, OpenSSL liệt kê được mọi chiếc hộp:

```bash
openssl asn1parse -in server.crt -i
```

Bạn cũng sẽ gặp từ **ASN.1**. Đó là ngôn ngữ của bản thiết kế: "một chứng chỉ gồm ba hộp này theo thứ tự này". DER là quy tắc biến bản thiết kế thành byte.

:::check
Một hộp bắt đầu bằng `04 20`. Theo sau có bao nhiêu byte nội dung? Trả lời bằng số thập phân.
`20` là số hex.
$2\cdot16=32$ byte. Đó có thể là một khóa 256 bit.
32

:::exercise
Giả sử một chương trình dễ dãi và chấp nhận cả độ dài 5 viết là `82 00 05`. Điều gì có thể hỏng?
Hãy nghĩ đến hai chương trình đọc cùng những byte đó, hoặc cùng một chứng chỉ được viết theo hai cách.
Khi đó cùng một chứng chỉ có nhiều dạng byte, mỗi dạng một dấu vân tay khác nhau. Có thể lách được một danh sách chặn theo dấu vân tay. Tệ hơn nữa là khi hai chương trình đọc ra nội dung khác nhau từ cùng những byte. Năm 2014, việc đọc cẩu thả các độ dài như vậy đã cho phép làm giả chữ ký RSA. Vì thế DER chỉ cho phép đúng một dạng.

## Định dạng tệp | formats | File formats | Standard

Bob đã mua một chứng chỉ và nhận được thư điện tử với các tệp đính kèm: `shop.crt`, `shop.p7b`, `ca-bundle.pem`. Máy chủ web của Bob lại đòi một tệp `.pfx`. Một nửa rắc rối với chứng chỉ trông như thế này. Tin tốt: chỉ có vài định dạng, và chúng hầu như chứa cùng một thứ trong những bao bì khác nhau.

### Hai dạng cơ bản

**DER** là dạng thuần túy, tức những chiếc hộp trong [bài trước](#der). Nhìn bằng mắt, nó là dữ liệu nhị phân không đọc được.

**PEM** là cũng thứ đó dưới dạng văn bản: các byte DER viết bằng [Base64](#bits), nằm giữa hai dòng đánh dấu. Nhờ vậy có thể sao chép và dán một chứng chỉ.

```text
-----BEGIN CERTIFICATE-----
MIICXTCCAeOgAwIBAgIUZ0yTqIGwMnUpU/SVuuFXeddg4RswCgYIKoZIzj0EAwMw
...
-----END CERTIFICATE-----
```

Một tệp PEM có thể chứa nhiều thứ nối tiếp nhau. Dòng đầu của mỗi đoạn cho bạn biết đó là gì:

| Sau `BEGIN` ghi là | Đó là | Bí mật? |
|---|---|---|
| `CERTIFICATE` | Một chứng chỉ | Không |
| `CERTIFICATE REQUEST` | Một [đơn xin](#issuing) chứng chỉ | Không |
| `PUBLIC KEY` | Chỉ một khóa công khai | Không |
| `PRIVATE KEY` | Một khóa riêng | **Có** |
| `ENCRYPTED PRIVATE KEY` | Một khóa riêng có mật khẩu | **Có** |
| `RSA PRIVATE KEY`, `EC PRIVATE KEY` | Khóa riêng, dạng cũ | **Có** |
| `OPENSSH PRIVATE KEY` | Một khóa riêng cho SSH | **Có** |

Nếu thấy chữ PRIVATE, đừng gửi tệp đó cho bất kỳ ai.

### Các gói

Đôi khi bạn muốn chuyển nhiều thứ trong một tệp.

- **PKCS#12**, còn gọi là **PFX** (`.p12`, `.pfx`): chứng chỉ, khóa riêng và các chứng chỉ trung gian trong một tệp, được bảo vệ bằng mật khẩu. Windows thích dạng này.
- **PKCS#7** (`.p7b`): chỉ có chứng chỉ, *không bao giờ* có khóa riêng.
- **JKS** (`.jks`): một loại gói cũ chỉ Java dùng. Các phiên bản Java mới dùng PKCS#12.

### Đuôi tệp không đáng tin

`.crt` và `.cer` có thể là PEM hoặc DER. Hãy mở tệp bằng trình soạn thảo văn bản. Nếu thấy `-----BEGIN` thì đó là PEM. Nếu thấy ký tự lộn xộn thì có lẽ là DER hoặc PKCS#12.

Ai muốn dạng nào?

| Chương trình | Muốn |
|---|---|
| nginx, Apache, HAProxy, Kubernetes | PEM |
| Windows, IIS, Azure | PFX |
| Java, Tomcat | PKCS#12 hoặc JKS |

### Chuyển đổi

OpenSSL đổi được mọi dạng sang mọi dạng. Bạn không cần học thuộc các dòng này. Khi nào cần thì quay lại xem.

```bash
# DER to PEM, and back
openssl x509 -inform DER -in a.cer -out a.pem
openssl x509 -in a.pem -outform DER -out a.der

# PEM files into one PFX for Windows
openssl pkcs12 -export -in server.crt -inkey server.key -certfile inter.crt -out site.pfx

# Unpack a PFX, or a P7B
openssl pkcs12 -in site.pfx -out all.pem
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem
```

Nếu một phiên bản Windows cũ từ chối tệp PFX, hãy thêm `-legacy` vào lệnh thứ ba. Các phiên bản OpenSSL mới dùng một cách mã hóa mà Windows cũ không biết.

:::check
Một chứng chỉ DER dài 1.200 byte. Base64 biến mỗi 3 byte thành 4 ký tự. Như vậy là bao nhiêu ký tự, không tính các dòng đánh dấu và dấu xuống dòng?
Có bao nhiêu nhóm ba byte?
400 nhóm, mỗi nhóm 4 ký tự. $400\cdot4=1600$.
1600

:::exercise
Một đồng nghiệp gửi cho bạn `site.p7b` và viết: "Khóa riêng nằm trong đó." Làm sao bạn biết điều đó sai? Bạn xin thứ gì?
Tệp P7B chứa được những gì?
Chỉ chứng chỉ. Khóa riêng vẫn nằm trên máy đã tạo đơn xin. Bạn có thể xin một tệp PFX, với mật khẩu gửi riêng. Tốt hơn: tạo khóa mới trên máy chủ mới và xin một chứng chỉ mới cho nó. Khi đó không khóa riêng nào phải di chuyển cả.

## Chuỗi và kho tin cậy | chains | Chains and trust stores | Standard

Chứng chỉ là hộ chiếu của một khóa, và một tổ chức ký vào đó. Nhưng làm sao trình duyệt của Alice biết tổ chức đó? Nó cần khóa công khai của tổ chức. Và nó lấy khóa *đó* ở đâu?

Câu hỏi này không thể kéo dài mãi. Phải có một điểm khởi đầu nào đó mà bạn đơn giản là tin.

### Danh sách trong thiết bị của bạn

Điểm khởi đầu đã nằm sẵn trong điện thoại của bạn. Nhà sản xuất đặt vào đó một danh sách khoảng 150 tổ chức, mỗi tổ chức kèm khóa công khai. Danh sách này gọi là **kho tin cậy**. Các mục trong đó gọi là **chứng chỉ gốc**.

Ai được vào danh sách? Các tổ chức phải tuân theo những quy định nghiêm ngặt và được kiểm toán hằng năm. Ai vi phạm thì bị loại, và chuyện đó đã xảy ra với cả những công ty lớn.

### Vì sao có một tầng ở giữa

Khóa gốc vô cùng quý giá. Ai đánh cắp được nó thì cấp được chứng chỉ cho cả thế giới, và muốn thay nó thì phải cập nhật mọi thiết bị trên đời. Vì vậy nó nằm trong két, trên một máy tính không nối mạng.

Cho công việc hằng ngày, gốc ký một chứng chỉ thứ hai, gọi là **chứng chỉ trung gian**. Khóa của nó làm những việc thường nhật. Nếu nó bị đánh cắp, người ta tuyên bố nó vô hiệu và gốc ký một cái mới. Chứng chỉ của Bob ở cuối cùng gọi là chứng chỉ **đầu cuối** (leaf, nghĩa là chiếc lá).

```mermaid
flowchart TD
  R["Gốc: có trong thiết bị của bạn, khóa cất trong két"] -->|ký| I["Trung gian: do máy chủ của Bob gửi"]
  I -->|ký| L["shop.example.com: do máy chủ của Bob gửi"]
```

:::definition Chuỗi chứng chỉ
Một chuỗi dẫn từ chứng chỉ đầu cuối qua một hoặc nhiều chứng chỉ trung gian đến một gốc. Mỗi chứng chỉ được kiểm tra bằng khóa công khai của cái ngay phía trên nó. Gốc thì không được kiểm tra. Nó được tin vì có trong kho tin cậy.

### Leo lên theo chuỗi

Trình duyệt của Alice bắt đầu từ dưới cùng:

1. Chứng chỉ đầu cuối ghi "do Trung gian X cấp". Máy chủ của Bob đã gửi kèm X. Khóa công khai của X có khớp với chữ ký trên chứng chỉ đầu cuối không? Có.
2. X ghi "do Gốc Y cấp". Y có trong kho tin cậy của tôi không? Có. Khóa công khai của Y có khớp với chữ ký trên X không? Có.
3. Ở mỗi bước: hôm nay nó còn hiệu lực không? Chứng chỉ trung gian có được phép ký, với `CA:TRUE`, không? Nó đã bị tuyên bố vô hiệu chưa?

Với $n$ chứng chỉ trung gian, có $n+1$ chữ ký phải kiểm tra.

### Sai lầm thường gặp nhất

Máy chủ của Bob phải gửi chứng chỉ đầu cuối **và chứng chỉ trung gian**. Thiếu chứng chỉ trung gian thì chuỗi bị đứt. Gốc thì không cần gửi: hoặc Alice đã có nó, hoặc đằng nào cũng không tin nó.

```lab
chain
```

Hãy đi qua mọi trường hợp. Đặc biệt chú ý trường hợp chứng chỉ trung gian không được gửi. Nhiều trình duyệt biết sẵn các chứng chỉ trung gian phổ biến hoặc tự tải cái còn thiếu. Khi đó trang web chạy tốt trong trình duyệt, còn một ứng dụng hay một chương trình trên máy chủ thì thất bại. Bob nói "Máy tôi chạy được mà!" và Bob sai.

### Không phải chương trình nào cũng dùng cùng một danh sách

| Kho tin cậy | Ai dùng |
|---|---|
| Windows, Apple | Đa số chương trình trên các hệ thống này |
| Chrome Root Store | Chrome |
| Mozilla | Firefox và đa số hệ thống Linux |
| Java `cacerts` | Các chương trình Java |
| `certifi` | Nhiều chương trình Python |

Nếu công ty bạn có tổ chức cấp chứng chỉ riêng và gốc của nó được cài vào Windows, thì Java và Python vẫn không biết gì về nó. Điều này giải thích phần lớn các trường hợp "chạy trong trình duyệt, hỏng trong chương trình".

Cũng có thể có hai đường đi lên đều hợp lệ. Nếu một gốc còn mới và các thiết bị cũ chưa biết nó, một gốc cũ sẽ ký cả khóa của nó. Đây gọi là **chứng chỉ chéo**. Khi đó các thiết bị khác nhau đi đường khác nhau, và một đường có thể hỏng trong khi đường kia vẫn chạy.

:::check
Một chuỗi gồm một chứng chỉ đầu cuối, hai chứng chỉ trung gian và một gốc. Máy chủ của Bob nên gửi bao nhiêu chứng chỉ?
Alice đã có sẵn cái nào?
Chứng chỉ đầu cuối và cả hai chứng chỉ trung gian, vậy là 3.
3

:::exercise
Chứng chỉ gốc được ký bằng chính khóa của nó. Chữ ký này chứng minh điều gì?
Bạn có tự làm được một chứng chỉ như vậy với tên "CA gốc tốt nhất thế giới" không?
Gần như chẳng chứng minh gì. Ai cũng tạo được một chứng chỉ mang tên bất kỳ rồi tự ký. Chữ ký chỉ cho thấy người làm ra nó có khóa riêng. Một gốc được tin vì nó có trong danh sách ở thiết bị của bạn, ngoài ra không vì lý do nào khác.

## Các loại chứng chỉ | certtypes | Types of certificates | Standard

"Tôi cần loại chứng chỉ nào?" Hỏi ba người, bạn được ba câu trả lời: "loại đại diện", "loại EV", "chứng chỉ máy khách". Cả ba có thể đều đúng, vì họ trả lời những câu hỏi khác nhau. Cũng giống như hỏi chiếc xe thuộc loại nào: màu đỏ, chạy điện, hay xe tải nhỏ?

Đây là các câu hỏi đó, từng câu một.

### Câu 1: Ở vị trí nào trong chuỗi?

Gốc, trung gian hay đầu cuối. Ta [vừa mới xem](#chains). Khi người ta nói "tôi cần một chứng chỉ" thì ý họ là chứng chỉ đầu cuối.

### Câu 2: Để làm gì?

| Loại | Thuộc về | Dùng cho |
|---|---|---|
| TLS máy chủ | Một trang web | Ổ khóa trên trình duyệt |
| TLS máy khách | Một người, thiết bị hoặc chương trình | Đăng nhập không cần mật khẩu |
| Ký mã nguồn | Một công ty phần mềm | Chương trình, ứng dụng, trình điều khiển |
| Thư điện tử (S/MIME) | Một địa chỉ thư | Thư có chữ ký và được mã hóa |
| Ký tài liệu | Một người hoặc công ty | Tệp PDF có chữ ký |
| Đóng dấu thời gian | Một dịch vụ thời gian | Bằng chứng về lúc một thứ được ký |

Mục đích được ghi trong chứng chỉ, ở [Extended Key Usage](#xfields). Không thể dùng loại này thay cho loại kia.

### Câu 3: Chủ nhân được kiểm tra kỹ đến đâu?

- **DV**, xác minh tên miền: một chương trình kiểm tra rằng bạn kiểm soát tên miền. Chỉ mất vài giây và thường miễn phí.
- **OV**, xác minh tổ chức: có người kiểm tra thêm rằng công ty tồn tại.
- **EV**, xác minh mở rộng: nhiều giấy tờ hơn, nhiều kiểm tra hơn, nhiều tiền hơn.

Và đây là phần quan trọng: **cả ba loại mã hóa giống hệt nhau.** Khác biệt chỉ nằm ở những gì chứng chỉ ghi về chủ nhân. Trước đây trình duyệt hiện tên công ty bằng màu xanh lá với EV. Họ bỏ điều đó vào năm 2019, vì hầu như không ai để ý. Với gần như mọi trang web, DV là lựa chọn đúng.

### Câu 4: Bao nhiêu tên?

Một tên, một danh sách tên, hoặc loại đại diện như `*.example.com`. Loại đại diện tiện lợi, nhưng khi đó cùng một khóa riêng thường nằm trên nhiều máy chủ. Nếu một máy bị đột nhập, tất cả đều bị ảnh hưởng. Nếu mỗi máy trong $n$ máy chủ bị đột nhập với xác suất nhỏ $p$ thì khóa bị lộ với xác suất khoảng $n\cdot p$.

### Câu 5: Ai cần phải tin nó?

- **Công cộng**: do một CA có mặt trong mọi trình duyệt cấp. Dành cho mọi thứ mà người lạ ghé thăm.
- **Nội bộ**: do CA của chính bạn cấp. Chỉ những thiết bị đã cài gốc của bạn mới tin nó. Với máy chủ công ty có tên như `db.internal`, đây là cách duy nhất, vì CA công cộng không được cấp cho những tên như vậy.
- **Tự ký**: ký bằng chính khóa của nó, không cần CA. Dùng để thử trên máy của bạn. Người ghé thăm nào cũng nhận cảnh báo.

### Câu 6: Loại khóa nào?

Hiện nay là RSA hoặc [đường cong elliptic](#curve-crypto), sắp tới có thêm [ML-DSA](#pqcerts) để chống máy tính lượng tử. Khóa ở bên trong và chữ ký ở trên nó có thể thuộc hai loại khác nhau.

### Ghép các câu hỏi lại

Cửa hàng của Bob: một chứng chỉ đầu cuối, cho máy chủ TLS, DV, cho hai tên, công cộng, với khóa đường cong. Đó là một chứng chỉ duy nhất, và mọi thuật ngữ đều đúng cùng lúc.

:::check
Loại nào bảo vệ khỏi nghe lén tốt nhất: DV, OV, EV, hay chúng như nhau?
Cái gì được kiểm tra kỹ hơn, việc mã hóa hay chủ nhân?
Chúng như nhau. Chỉ việc kiểm tra chủ nhân là khác.
như nhau|nhu nhau|giống nhau|giong nhau|same|the same

:::exercise
Một nhân viên bán hàng nói với Bob: "Với chứng chỉ EV giá 400 đô la của chúng tôi, dữ liệu khách hàng của anh được mã hóa tốt hơn loại miễn phí." Bob trả lời thế nào?
Việc mã hóa đến từ đâu?
Từ trao đổi khóa và AES, và điều đó không liên quan đến loại chứng chỉ. EV ghi nhận rằng có người đã kiểm tra giấy tờ công ty của Bob. Khách hàng hầu như không thấy điều đó. Nếu nó quan trọng với một đối tác kinh doanh thì có thể đáng tiền. Nó không làm việc mã hóa tốt hơn.

## Chứng chỉ không theo X.509 | beyondx | Certificates that are not X.509 | Standard

Mọi chứng chỉ đều theo định dạng X.509 sao? **Không.** Mọi chứng chỉ cho trang web thì đúng. Nhưng ý tưởng "có người ký vào tuyên bố rằng khóa này thuộc về cái tên này" cũng tồn tại dưới những dạng khác. Bạn đang mang vài cái trong túi.

| Định dạng | Ai ký | Ở đâu |
|---|---|---|
| X.509 | Một CA | Web, thư điện tử, chương trình, VPN |
| OpenPGP | Bất kỳ người dùng nào | Thư mã hóa, phần mềm Linux |
| Chứng chỉ SSH | CA SSH của chính bạn | Đăng nhập máy chủ |
| CVC | Các quốc gia | Máy đọc hộ chiếu |
| EMV | Công ty thẻ, rồi ngân hàng | Con chip trên thẻ ngân hàng |
| IEEE 1609.2 | Các cơ quan về phương tiện | Xe cảnh báo lẫn nhau |
| Chứng chỉ cây Merkle | Một CA, cho nhiều cái cùng lúc | Dự kiến cho [web thời hậu lượng tử](#pqcerts) |

Hai dạng trong số đó đáng xem kỹ hơn, vì chúng cho những câu trả lời khác nhau cho câu hỏi "tôi tin ai?"

### OpenPGP: bạn bè thay cho tổ chức

Ở đây không có tổ chức nào. Alice gặp Bob, đối chiếu khóa của Bob rồi ký vào đó. Carol không quen Bob, nhưng quen Alice và tin vào sự cẩn thận của Alice. Vì vậy Carol chấp nhận khóa của Bob. Đây gọi là **mạng lưới tin cậy**.

Đó là một ý tưởng đẹp: không có quyền lực trung tâm. Trong thực tế, nó đòi hỏi người dùng rất nhiều, và đa số không bao giờ làm nổi.

### Chứng chỉ SSH: một tổ chức của riêng bạn

Giờ Bob có 50 nhân viên và 200 máy chủ. Để đăng nhập bằng [SSH](#families), cách thông thường là lưu khóa công khai của từng nhân viên trên từng máy chủ. Vậy là $50\cdot200=10000$ mục. Nếu có người nghỉ việc, phải sửa 200 danh sách.

Với chứng chỉ thì dễ hơn. Bob tạo một CA SSH. Mỗi máy chủ nhận một dòng duy nhất: "hãy tin mọi thứ CA này đã ký". Mỗi sáng, nhân viên nhận một chứng chỉ có hiệu lực 8 giờ. Nếu ai đó nghỉ việc thì đơn giản là không nhận được cái mới.

Bạn có thể thử việc này trong một thư mục trống. Hệ thống của bạn không thay đổi gì:

```bash
umask 077
ssh-keygen -t ed25519 -f ssh_ca
ssh-keygen -t ed25519 -f alice
ssh-keygen -s ssh_ca -I alice -n alice -V +8h alice.pub
ssh-keygen -L -f alice-cert.pub
```

Dòng 2 tạo CA, dòng 3 tạo khóa của Alice. Dòng 4 ký khóa của Alice cho tên người dùng `alice`, trong 8 giờ. Dòng 5 hiện chứng chỉ đã hoàn thành. OpenSSL không đọc được nó, vì nó không phải X.509.

### Trước mặt tôi là cái gì?

Có người đưa cho bạn một tệp. Đó là chứng chỉ, đơn xin, hay khóa riêng? Hãy luyện tập với sáu mẫu này:

```lab
credential
```

Hãy đọc hết cái nhãn, đừng chỉ đọc từ đầu tiên. `CERTIFICATE REQUEST` không phải là chứng chỉ.

### Những thứ trông giống nhưng là thứ khác

- **Passkey** chỉ là một cặp khóa cho một trang web. Nó không cần chứng chỉ, vì chính trang web ghi nhớ khóa công khai của bạn khi bạn đăng ký.
- **JSON Web Token** (JWT) là một tuyên bố có chữ ký, kiểu như "người dùng này được đăng nhập đến 3 giờ chiều". Thường bên trong không có khóa.

:::check
Bob có 50 nhân viên và 200 máy chủ. Với một CA SSH, Bob cần tổng cộng bao nhiêu mục tin cậy, mỗi máy chủ một mục?
Mỗi máy chủ chỉ cần biết CA.
200 thay vì 10.000.
200

:::exercise
Một nhân viên bị cho nghỉ việc vào buổi trưa. Người đó còn đăng nhập được bao lâu với chứng chỉ SSH 8 giờ nhận lúc sáng? Nếu Bob không thể chờ lâu như vậy thì sao?
Khi nào chứng chỉ hết hạn?
Cho đến khi hết 8 giờ. Với trường hợp thông thường thì vậy là đủ tốt. Trong trường hợp khẩn cấp, Bob gửi một danh sách chứa số sê-ri của chứng chỉ này đến mọi máy chủ. SSH gọi nó là danh sách thu hồi khóa.

## Xin chứng chỉ: CSR và ACME | issuing | Getting a certificate: CSR and ACME | Current

Bob muốn có chứng chỉ cho `shop.example.com`. Bob đến một tổ chức cấp chứng chỉ và nói: "Cái tên này là của tôi." Eve cũng nói vậy được. Tổ chức đó kiểm tra bằng cách nào, khi không quen Bob và chỉ có vài giây?

### Chứng minh rằng bạn kiểm soát cái tên

Tổ chức đó giao cho Bob một bài tập nhỏ: "Hãy đặt một tệp có nội dung `x7Kq…` tại `shop.example.com/.well-known/…`." Rồi họ đến xem. Nếu tệp có ở đó thì người nộp đơn kiểm soát trang web. Eve không làm được, vì không có quyền vào máy chủ của Bob.

```mermaid
sequenceDiagram
  participant B as Bob
  participant C as Tổ chức cấp
  B->>B: tạo một cặp khóa
  B->>C: đơn xin với khóa công khai và tên
  C->>B: "Hãy đặt tệp này lên trang web"
  B->>B: đặt tệp vào đó
  C->>C: xem từ nhiều nơi trên thế giới
  C->>B: chứng chỉ đã ký và chứng chỉ trung gian
```

Họ xem từ nhiều nơi để Eve không thể đánh lừa bằng cách can thiệp vào chỉ một tuyến mạng.

### Đơn xin

Đơn xin gọi là **CSR**, yêu cầu ký chứng chỉ. Nó chứa cái tên và khóa **công khai**, được ký bằng khóa riêng. Khóa riêng ở lại với Bob. Nếu một nhà cung cấp đề nghị "tạo khóa giùm bạn" thì nhà cung cấp đó cũng có khóa.

Làm bằng tay thì như thế này:

```bash
umask 077
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:secp384r1 \
  -keyout server.key -out server.csr -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com"
openssl req -in server.csr -noout -text -verify
```

Lệnh đầu tạo một khóa riêng và một đơn xin. Lệnh thứ hai cho xem trong đơn có gì, để bạn kiểm tra các tên trước khi gửi.

### Để chương trình làm

Từ năm 2015, không ai còn phải làm bằng tay nữa. Tổ chức miễn phí Let's Encrypt đưa ra một giao thức tên là **ACME**. Một chương trình trên máy chủ của Bob tạo khóa, gửi đơn, giải bài tập, cài chứng chỉ, rồi lặp lại tất cả kịp trước khi nó hết hạn.

```bash
sudo certbot --nginx -d shop.example.com --key-type ecdsa --elliptic-curve secp384r1
sudo certbot renew --dry-run
```

Dòng thứ hai chỉ diễn tập việc gia hạn. Hãy làm điều đó ngay ngày đầu, đừng đợi đến lúc gấp.

Có ba kiểu bài tập:

| Bài tập | Bob đưa ra | Hợp với |
|---|---|---|
| HTTP-01 | Một tệp trên trang web | Máy chủ web thông thường |
| DNS-01 | Một mục trong DNS | Chứng chỉ đại diện, máy chủ không ra được internet |
| TLS-ALPN-01 | Một câu trả lời đặc biệt ở cổng 443 | Các trường hợp đặc biệt |

Với một mục **CAA** trong DNS, Bob còn quy định được những tổ chức nào được phép cấp chứng chỉ cho tên miền của mình. Mọi tổ chức khác phải từ chối.

### Thời hạn ngày càng ngắn

:::claim Thời hạn tối đa của chứng chỉ web công cộng
Các tổ chức cấp chứng chỉ và các hãng trình duyệt quyết định vào tháng 4 năm 2025: **200 ngày** kể từ 15 tháng 3 năm 2026, **100 ngày** từ 15 tháng 3 năm 2027, **47 ngày** từ 15 tháng 3 năm 2029. Bản thân Let's Encrypt còn đi xa hơn: từ 90 ngày hiện nay xuống 64 ngày vào 10 tháng 2 năm 2027 và 45 ngày vào 16 tháng 2 năm 2028.

Vì sao? Khi đó một khóa bị đánh cắp chỉ có ích trong thời gian ngắn hơn, và thông tin sai biến mất sớm hơn. Cái giá: ai còn làm bằng tay sẽ bận rộn.

```lab
lifetime
```

Đặt số chứng chỉ bằng số bạn có ở chỗ làm hay ở nhà, rồi so 398 ngày với 47 ngày. Nếu gia hạn sau hai phần ba thời gian, 47 ngày nghĩa là $365/(47\cdot\tfrac23)\approx11.6$ lần gia hạn mỗi năm cho mỗi chứng chỉ. Chỉ chương trình mới làm nổi việc đó.

Với CA nội bộ của chính bạn, các giới hạn này không áp dụng.

:::check
Một chứng chỉ có hiệu lực 90 ngày và được gia hạn sau hai phần ba thời gian đó. Vào ngày thứ mấy?
$\frac23\cdot90$.
Ngày thứ 60. Như vậy còn 30 ngày để nhận ra nếu có gì trục trặc.
60

:::exercise
Bob có một máy chủ nội bộ `wiki.corp.example.com` mà từ internet không vào được. Nó vẫn có được chứng chỉ công cộng không? Và người lạ sẽ biết được gì từ đó?
Trong ba bài tập, bài nào không cần máy chủ phải vào được?
Có, với DNS-01: chỉ DNS công cộng cần thêm một mục. Nhưng mọi chứng chỉ công cộng đều xuất hiện trong [nhật ký công khai](#revocation), nên ai cũng tìm được cái tên `wiki.corp.example.com`. Nếu ngại điều đó, Bob dùng chứng chỉ đại diện hoặc CA nội bộ.

## Thu hồi và minh bạch | revocation | Revocation and transparency | Current

Chứng chỉ của Bob có hiệu lực đến cuối tháng 5. Tháng 3, máy chủ bị đột nhập và khóa riêng bị đánh cắp. Chứng chỉ không biết gì về chuyện đó. Nó vẫn cứ nói "còn hiệu lực". Giờ sao đây?

Nếu mất thẻ ngân hàng, bạn gọi cho ngân hàng để khóa thẻ. Với chứng chỉ, việc này gọi là **thu hồi**. Bob báo cho CA, và CA tuyên bố chứng chỉ vô hiệu. Phần khó đến sau đó: làm sao trình duyệt của Alice biết được?

### Ba lần thử

**Một danh sách.** CA công bố một danh sách có chữ ký gồm số sê-ri của mọi chứng chỉ đã thu hồi, gọi là **CRL**. Cách này dùng được, nhưng danh sách trở nên khổng lồ. Không ai muốn tải hàng megabyte trước khi mở một trang.

**Hỏi từng lần.** Trình duyệt hỏi CA: "Số 4711 còn tốt không?" Đây gọi là **OCSP**. Nhưng khi đó CA biết Alice ghé thăm những trang nào. Và nếu CA không trả lời thì sao? Nếu trình duyệt bỏ cuộc thì mỗi lần CA trục trặc, nửa thế giới web ngừng chạy. Nếu trình duyệt cứ tiếp tục thì Eve chỉ cần chặn câu hỏi. Thực tế là các trình duyệt đã tiếp tục, nên việc kiểm tra gần như vô giá trị.

**Danh sách do hãng trình duyệt chuẩn bị.** Ngày nay Chrome và Firefox gom danh sách của mọi CA, nén thật chặt rồi gửi trước đến các trình duyệt. Khi đó không cần hỏi ai cả.

:::claim Tình hình hiện nay
OCSP đang biến mất khỏi web công cộng. Let's Encrypt không còn hỗ trợ nó từ năm 2025 và chỉ công bố danh sách. Xu hướng chính là thời hạn ngắn: một chứng chỉ chỉ có hiệu lực vài ngày hầu như không bao giờ cần thu hồi.

Thời hạn ngắn giúp được bao nhiêu? Nếu khóa bị đánh cắp vào một lúc nào đó và không ai hay, trung bình Eve dùng được nó trong *một nửa* thời hạn. Với 398 ngày, đó là 199 ngày. Với 47 ngày thì khoảng 24 ngày.

### Một chứng chỉ không ai đặt

Giờ xét chiều ngược lại. Năm 2011, kẻ tấn công đột nhập vào CA Hà Lan DigiNotar và khiến nó cấp một chứng chỉ cho `google.com`. Chữ ký trên đó là thật. Với nó, người dùng internet ở Iran bị theo dõi. Google không hề biết. Làm sao mà biết được?

Câu trả lời là một sổ đăng ký công khai, **Certificate Transparency** (minh bạch chứng chỉ). Mọi chứng chỉ công cộng phải được ghi vào những nhật ký mà ai trên thế giới cũng tra cứu được. Trình duyệt chỉ chấp nhận chứng chỉ có biên nhận từ các nhật ký này, gọi là **SCT**.

```mermaid
flowchart TD
  C["CA muốn cấp một chứng chỉ"] --> L["Ghi nó vào nhật ký công khai"]
  L --> S["Nhật ký trả về biên nhận"]
  S --> B["Trình duyệt chỉ chấp nhận khi có biên nhận"]
  L --> M["Bob tra cứu tên của mình trong nhật ký"]
```

Các nhật ký được xây như những [cây băm](#hashsignatures), nên không ai lén xóa được một mục.

Điều này cho Bob một khả năng mới. Bob có thể được báo tin mỗi khi có người nhận chứng chỉ cho tên miền của mình. Hãy tự thử: tìm một tên miền bạn biết tại [crt.sh](https://crt.sh). Có lẽ bạn sẽ ngạc nhiên vì có nhiều đến thế.

### Tự mình thu hồi

```bash
sudo certbot revoke --cert-name shop.example.com --reason keycompromise
```

Sau đó hãy tạo một khóa **mới**. Một chứng chỉ mới cho khóa đã bị đánh cắp thì vô nghĩa.

:::check
Một chứng chỉ có hiệu lực 200 ngày. Khóa bị đánh cắp vào một lúc ngẫu nhiên và không ai hay. Trung bình Eve dùng được nó trong bao nhiêu ngày?
Một nửa thời hạn.
$200/2=100$ ngày.
100

:::exercise
Bob nhận được tin: "Có chứng chỉ mới cho login.example.com." Bob không hề đặt. Bob làm gì?
Cũng có những lời giải thích vô hại. Bạn sẽ hỏi ai trước, và kiểm tra gì nếu không ai biết?
Trước hết Bob xem ai đã cấp nó rồi hỏi đồng nghiệp và các nhà cung cấp. Các dịch vụ đám mây thường tự đặt chứng chỉ. Nếu không ai biết, có lẽ kẻ nào đó đang kiểm soát DNS hoặc một máy chủ của Bob, vì nếu không thì đã không [giải được bài tập](#issuing). Bob bảo vệ những thứ đó trước, rồi yêu cầu thu hồi chứng chỉ và đặt một mục CAA.

## Chứng chỉ trong thực tế: TLS | tls | Certificates in action: TLS | Standard

Bây giờ mọi thứ ghép lại với nhau. Alice gõ `https://shop.example.com` rồi nhấn Enter. Trong chưa đến một phần mười giây, trình duyệt của Alice và máy chủ của Bob, vốn chưa từng gặp nhau, thiết lập một kết nối an toàn. Giao thức cho việc này tên là **TLS**. Bạn đã biết từng công cụ của nó.

### Cuộc trò chuyện bằng lời thường

**Trình duyệt của Alice:** "Xin chào. Tôi muốn đến `shop.example.com`. Tôi biết những hệ mã này. Đây là nửa của tôi trong [trao đổi khóa](#keyexchange)."

**Máy chủ của Bob:** "Xin chào. Ta dùng AES-256-GCM nhé. Đây là nửa của tôi."

Đến lúc này, cả hai tính được bí mật chung. Từ đây trở đi, mọi thứ đều được mã hóa. Nhưng trình duyệt chưa biết nó đang có chung bí mật *với ai*.

**Máy chủ của Bob:** "Đây là [chứng chỉ](#certificate) của tôi, và đây là chứng chỉ trung gian."

**Máy chủ của Bob:** "Còn đây là [chữ ký](#signatures) của tôi trên mọi điều ta đã nói với nhau từ đầu đến giờ."

Trình duyệt kiểm tra: chuỗi có dẫn đến một gốc mà tôi tin không? Tên có đúng không, ngày có đúng không? Chữ ký có khớp với khóa công khai trong chứng chỉ không? Nếu có thì bí mật đúng là chung với Bob.

**Cả hai:** "Xong. Đây là [giá trị kiểm tra](#macs) của toàn bộ cuộc trò chuyện."

**Trình duyệt của Alice:** "Vậy cho tôi xin trang `/`."

```mermaid
sequenceDiagram
  participant C as Trình duyệt
  participant S as Máy chủ
  C->>S: ClientHello: tên, các hệ mã, nửa khóa
  S->>C: ServerHello: hệ mã đã chọn, nửa khóa
  Note over C,S: từ đây mọi thứ được mã hóa
  S->>C: Chứng chỉ và chứng chỉ trung gian
  S->>C: Chữ ký trên cuộc trò chuyện
  S->>C: Finished
  C->>S: Finished
  C->>S: Yêu cầu đầu tiên
```

### Vì sao chữ ký bao trùm cả cuộc trò chuyện

Eve có thể đã ghi lại một chữ ký trước đó của Bob rồi phát lại. Cách đó vô ích: cuộc trò chuyện chứa các giá trị ngẫu nhiên mới, nên chữ ký cũ không khớp.

Eve cũng có thể xóa các hệ mã tốt khỏi thông điệp đầu tiên, để hai bên thống nhất dùng một hệ mã tồi. Khi đó Alice và Bob đã thấy hai cuộc trò chuyện khác nhau. Chữ ký sẽ không khớp, và kết nối bị ngắt.

Còn việc đứng ở giữa, như trong [trao đổi khóa không có chữ ký](#keyexchange)? Eve sẽ phải ký nửa khóa của mình với tư cách Bob. Eve không làm được.

### Ai làm việc gì

| Công cụ | Việc của nó |
|---|---|
| Trao đổi khóa | Tạo ra bí mật. Lần nào cũng mới, nên các bản ghi cũ vẫn an toàn |
| Chứng chỉ | Cho biết khóa công khai này của ai |
| Chữ ký | Chứng minh máy chủ có khóa riêng, ngay lúc này |
| [Dẫn xuất khóa](#passwords) | Tạo từ bí mật mỗi chiều một khóa |
| [AEAD](#aead) | Mã hóa dữ liệu và nhận ra thay đổi |

Nhiều người tưởng chứng chỉ mã hóa dữ liệu. Giờ bạn biết rõ hơn: nó chỉ dùng để nhận diện.

### Nhiều trang web trên một máy

Hàng trăm trang web thường dùng chung một máy chủ. Vì vậy trình duyệt nêu cái tên ngay trong thông điệp đầu tiên. Việc này gọi là **SNI**, chỉ định tên máy chủ. Máy chủ dựa vào đó để chọn đúng chứng chỉ. Nếu nó thiếu hoặc sai, máy chủ đưa ra nhầm chứng chỉ, một [nguồn lỗi phổ biến](#errors).

### Các phiên bản

| Phiên bản | Đánh giá |
|---|---|
| SSL 2 và 3, TLS 1.0 và 1.1 | Lỗi thời, đã bị tắt |
| TLS 1.2 | Ổn nếu cấu hình tốt |
| TLS 1.3 | Hãy dùng bản này. Các lựa chọn tồi không còn nữa |

Cái tên cũ SSL vẫn còn được dùng, chẳng hạn trong "chứng chỉ SSL". Ý người ta là TLS.

Bạn có thể tự xem cuộc trò chuyện:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null
curl -v https://example.com -o /dev/null
```

Quy tắc chính xác nằm trong [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html).

### Mất bao lâu?

Thứ tốn thời gian là quãng đường. Nếu một thông điệp đi đến máy chủ rồi về mất $t$, TLS 1.3 cần một chuyến như vậy trước khi yêu cầu được gửi đi, còn TLS 1.2 cần hai. Giữa Sydney và London, với $t$ khoảng một phần tư giây, bạn nhận ra điều đó.

:::check
TLS 1.3 cần bao nhiêu chuyến khứ hồi trước khi trình duyệt gửi được yêu cầu đầu tiên?
Trình duyệt gửi yêu cầu cùng lúc với thông điệp "Finished" của nó.
Một. TLS 1.2 cần hai.
1|một|mot|one

:::exercise
Hôm nay Eve ghi lại kết nối của Alice. Tháng sau Eve đánh cắp khóa riêng của Bob. Eve làm được gì với nó?
Trong cuộc trò chuyện, khóa riêng được dùng để làm gì?
Eve không đọc được bản ghi. Khóa riêng chỉ dùng để ký. Bí mật đến từ trao đổi khóa, và những con số tạm thời đó đã bị xóa. Nhưng từ giờ, Eve giả làm Bob được cho đến khi chứng chỉ hết hạn hoặc bị thu hồi. (Với một máy tính lượng tử lớn, sau này Eve còn phá được cả trao đổi khóa. Vì vậy mới có [các phương pháp mới](#mlkem).)

## Một yêu cầu, hai kết nối TLS | proxy | One request, two TLS connections | Established

Cửa hàng của Bob đã lớn. Giữa Alice và chương trình bán hàng thật sự, giờ có một máy tính thứ hai đón mọi người ghé thăm và chuyển tiếp yêu cầu của họ. Máy như vậy gọi là **proxy ngược**. Nhiều công ty thuê nó từ các nhà cung cấp như Cloudflare.

Một hôm, Alice thấy ổ khóa đàng hoàng và một chứng chỉ hoàn hảo, nhưng trang web báo "502 Bad Gateway". Chứng chỉ không sao cả, vậy mà vẫn có lỗi chứng chỉ. Sao lại thế?

### Có hai kết nối

TLS bảo vệ đường đi giữa hai máy tính. Ở đây có hai đường:

```mermaid
flowchart TD
  B["Trình duyệt của Alice"] -->|"A: shop.example.test"| P["Proxy"]
  P -->|"B: app.internal.test"| O["Chương trình bán hàng"]
```

Proxy giải mã yêu cầu của Alice, xem nó, rồi gửi tiếp qua một kết nối TLS *mới*. Trên đường thứ hai, proxy đóng vai trình duyệt. Nó kiểm tra chứng chỉ của chương trình bán hàng, giống như trình duyệt của Alice đã kiểm tra chứng chỉ của nó.

| | Kết nối A | Kết nối B |
|---|---|---|
| Ai kiểm tra? | Trình duyệt của Alice | Proxy |
| Chờ đợi tên nào? | `shop.example.test` | `app.internal.test` |
| Tin những gốc nào? | Những gốc trong trình duyệt | Những gốc Bob đã nhập vào proxy |

Nếu B thất bại, Alice không thấy được vì sao. Trình duyệt của Alice chỉ biết A, mà A thì ổn. (Ở đây các tên kết thúc bằng `.test` vì thí nghiệm dùng chúng. Phần đuôi này được dành riêng cho việc thử nghiệm.)

### Làm hỏng nó theo nhiều cách

```lab
proxy
```

Ba bài tập nhỏ:

1. Làm cho cả hai kết nối đều chạy.
2. Bỏ gốc nội bộ đi. Giờ B thất bại, vì proxy không biết tổ chức cấp.
3. Chọn sai chứng chỉ cho proxy. Giờ A thất bại, và B còn chưa được thử. Alice thấy cảnh báo của trình duyệt thay vì lỗi 502.

Từ đó bạn đã có một quy tắc: **cảnh báo của trình duyệt nghĩa là kết nối A. Lỗi 502 phía sau một ổ khóa đàng hoàng có thể là kết nối B.**

### Nhìn vào đâu

Với A, hãy nhìn trong trình duyệt. Với B, hãy nhìn trong nhật ký của proxy. Ở đó có dòng kiểu như "certificate verify failed" kèm lý do. Bản thân lỗi 502 không cho biết lý do. Cũng có thể chương trình bán hàng chỉ đơn giản là đã bị sập.

Và còn một điều cần biết: proxy thấy mọi thứ ở dạng đọc được. Ai vận hành nó thì đọc được. Nếu nó là proxy đi thuê thì đó là chuyện lòng tin, như trong bài [ai đọc được gì](#boundaries).

:::check
Yêu cầu của Alice đi qua một proxy. Có bao nhiêu kết nối TLS riêng biệt?
Hãy đếm các đoạn đường.
$1+1=2$.
2|hai|two

:::exercise
Chương trình bán hàng đưa ra chứng chỉ cho `shop.example.test`. Proxy chờ đợi `app.internal.test`. Một đồng nghiệp đề nghị: "Ta thêm gốc nội bộ vào proxy đi." Cách đó có giúp được không?
Vấn đề nằm ở tổ chức cấp hay ở cái tên?
Không. Gốc trả lời câu hỏi "ai đã ký?" Ở đây cái sai là *tên*. Hoặc chương trình bán hàng cần một chứng chỉ có tên `app.internal.test`, hoặc proxy đang được cài đặt để chờ sai tên. Tắt luôn việc kiểm tra là giải pháp tệ nhất: khi đó proxy cũng sẽ chấp nhận Eve.

## mTLS, thư điện tử, mã nguồn và hơn thế | mutual | Mutual TLS, email, code and more | Standard

Đến giờ, chứng chỉ dùng để nhận diện trang web. Cũng ý tưởng đó dùng được ở mọi nơi có người phải chứng minh mình là ai. Bạn gặp những ứng dụng này ở chỗ làm, thường là khi có thứ gì đó vừa hết hạn.

### Khi người ghé thăm cũng đưa hộ chiếu

Trên một trang web bình thường, chỉ máy chủ tự nhận diện. Sau đó Alice đăng nhập bằng mật khẩu. Nhưng khi cửa hàng của Bob nói chuyện với máy tính của ngân hàng thì không có người nào ngồi gõ mật khẩu. Vì vậy chương trình của Bob cũng đưa ra một chứng chỉ. Hai bên kiểm tra lẫn nhau. Đây là **TLS hai chiều**, hay mTLS.

Ngân hàng có thể cài đặt nó trong nginx như sau:

```nginx
server {
    listen 443 ssl;
    ssl_certificate         /etc/ssl/fullchain.pem;   # who we are
    ssl_certificate_key     /etc/ssl/server.key;
    ssl_client_certificate  /etc/ssl/clients-ca.pem;  # whose visitors we accept
    ssl_verify_client       on;
}
```

Và chương trình của Bob gọi như thế này:

```bash
curl --cert client.crt --key client.key https://api.example.com/
```

Với chứng chỉ máy khách, bạn dùng **CA nội bộ của chính mình**. Chỉ các đối tác của bạn được vào, không phải bất cứ ai có một chứng chỉ nào đó. Đằng nào thì các tổ chức công cộng cũng đang rút khỏi mảng này.

### Chương trình sống lâu hơn chứng chỉ của nó

Alice tải ứng dụng của Bob về. Windows hiện "Nhà phát hành đã xác minh: Bob's Shop". Đằng sau là một chứng chỉ **ký mã nguồn**.

Có một câu đố ở đây. Bob ký ứng dụng năm 2026, và chứng chỉ của Bob hết hạn năm 2027. Năm 2028 ứng dụng có nên ngừng cài được không? Không, vì chữ ký được tạo khi chứng chỉ còn hiệu lực. Nhưng làm sao Windows biết nó được tạo *khi nào*? Bob ghi ngày nào chẳng được.

Vì vậy Bob xin thêm một **dấu thời gian** từ một dịch vụ độc lập, dịch vụ này ký vào câu "tôi đã thấy chữ ký này ngày 5 tháng 5 năm 2026". Khi đó quy tắc là:

$$\text{Not Before}\le\text{dấu thời gian}\le\text{Not After}$$

Nếu thiếu dấu thời gian, chữ ký chết cùng chứng chỉ. Đây là một lỗi phổ biến mà một năm sau mới lộ ra.

### Thư điện tử: hai khóa, hai quy tắc

Với **S/MIME**, Alice ký và mã hóa được thư điện tử. Nếu mất khóa *ký*, Alice tạo khóa mới, thế là xong. Nếu mất khóa *giải mã*, Alice không bao giờ đọc lại được thư cũ.

Vì vậy các công ty giữ bản sao của khóa giải mã. Còn khóa ký thì họ **không** được giữ bản sao, vì ai có nó thì ký được dưới tên Alice.

### Chứng chỉ còn ẩn ở đâu

| Ở đâu | Để làm gì | Trục trặc nào |
|---|---|---|
| Wi-Fi công ty | Máy tính và mạng nhận diện lẫn nhau | Người dùng bấm bỏ qua cảnh báo |
| VPN | Cổng vào và người dùng | Chứng chỉ của người dùng đã hết hạn |
| Giữa các máy chủ thư | Vận chuyển có mã hóa | Chứng chỉ thường không hề được kiểm tra |
| Đăng nhập một lần (SAML) | Ký câu "Alice đã đăng nhập" | Hết hạn mà không ai hay, và không ai đăng nhập được |
| Máy móc, camera, ô tô | Danh tính từ nhà máy | Không ai nghĩ đến việc gia hạn |

Nếu "bỗng dưng không ai đăng nhập được nữa", hãy nghĩ đến dòng thứ tư.

:::check
Với TLS hai chiều, có bao nhiêu bên đưa ra chứng chỉ?
Cụm từ "hai chiều" đã nói lên điều đó.
Hai.
2|hai|two

:::exercise
Ngân hàng nhập danh sách mọi tổ chức công cộng vào `ssl_client_certificate`. "Ít ra như vậy chắc chắn mọi chứng chỉ đều là thật." Sai ở đâu?
Ai xin được chứng chỉ từ một tổ chức công cộng?
Bất kỳ ai. Eve có thể xin một chứng chỉ thật cho tên của chính mình, và ngân hàng sẽ cho Eve vào. Thật không có nghĩa là được mời. Ở đó chỉ được đặt CA riêng mà ngân hàng dành cho đối tác. Và sau đó, chương trình vẫn nên xem *đối tác nào* đang gọi.

## Cài đặt chứng chỉ | installing | Installing certificates | Standard

Bob có ba tệp: `server.crt` (chứng chỉ của Bob), `inter.crt` (chứng chỉ trung gian) và `server.key` (khóa riêng của Bob). Giờ phải đưa chúng lên máy chủ. Trong bài này ta đi từng bước một, kèm những phép kiểm tra giúp bạn khỏi bị gọi dậy lúc ba giờ sáng.

### Bước 1: Các tệp có đi cùng nhau không?

Chứng chỉ chứa một khóa công khai. Khóa riêng có một khóa công khai tương ứng. Hai cái phải là một. Hãy so dấu vân tay của chúng:

```bash
openssl x509 -in server.crt -noout -pubkey | openssl sha256
openssl pkey -in server.key -pubout | openssl sha256
```

Hai dòng hiện giống nhau chứ? Tốt. Nếu không, lát nữa máy chủ sẽ không chịu khởi động, với một thông báo như `key values mismatch`.

### Bước 2: Ghép chuỗi

Máy chủ phải [gửi cả chứng chỉ trung gian](#chains). Muốn vậy, hãy đặt cả hai chứng chỉ vào một tệp, **của Bob đứng trước**:

```bash
cat server.crt inter.crt > fullchain.pem
openssl verify -CAfile root.crt -untrusted inter.crt server.crt
```

Dòng thứ hai kiểm tra xem chuỗi có dẫn đến gốc không. Nó phải trả lời `server.crt: OK`.

### Bước 3: Báo cho máy chủ

Với nginx:

```nginx
server {
    listen 443 ssl;
    server_name shop.example.com;
    ssl_certificate     /etc/ssl/fullchain.pem;
    ssl_certificate_key /etc/ssl/server.key;
}
```

Ở đây là `fullchain.pem`, không phải `server.crt`. Đây chính là chỗ xảy ra sai lầm thường gặp nhất.

### Bước 4: Tải lại

Máy chủ đã đọc các tệp khi khởi động. Nếu bạn thay chúng, nó không nhận ra. Bạn phải bảo nó:

```bash
nginx -t && systemctl reload nginx
```

`nginx -t` trước hết kiểm tra lỗi trong phần cài đặt. "Tôi thay tệp rồi mà vẫn hiện chứng chỉ cũ!" gần như lúc nào cũng là do quên bước 4.

| Máy chủ | Đặt vào đâu | Sau đó |
|---|---|---|
| Apache | `SSLCertificateFile` | `systemctl reload apache2` |
| IIS | Nhập tệp PFX, chọn nó trong phần binding | Có tác dụng ngay |
| Tomcat | Tệp PKCS#12 trong `server.xml` | Khởi động lại |
| Kubernetes | Một secret loại `tls` | Tùy hệ thống |

### Bước 5: Kiểm tra từ bên ngoài

Hãy nhìn từ một máy khác, như người ghé thăm nhìn thấy:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null
```

Ở cuối phải có dòng `Verify return code: 0 (ok)`. Chặng sau giải thích mọi thứ khác mà nó hiện ra.

### Phía bên kia: tin một CA nội bộ

Nếu công ty bạn có CA riêng, thiết bị nào cũng cần gốc của nó:

| Hệ thống | Cách làm |
|---|---|
| Debian, Ubuntu | Chép vào `/usr/local/share/ca-certificates/`, rồi `update-ca-certificates` |
| Fedora, Red Hat | Chép vào `/etc/pki/ca-trust/source/anchors/`, rồi `update-ca-trust` |
| Windows | `certutil -addstore Root root.crt` |
| macOS | Keychain Access, "Always Trust" |
| Java | `keytool -importcert -cacerts -alias lab -file root.crt` |
| Python `requests` | `REQUESTS_CA_BUNDLE=/path/bundle.pem` |
| Node.js | `NODE_EXTRA_CA_CERTS=/path/root.crt` |

:::warning Chứng chỉ gốc là chìa khóa vạn năng
Ai sở hữu một gốc trên thiết bị của bạn thì giả làm được **bất kỳ** trang web nào trước mặt bạn, kể cả ngân hàng của bạn. Đừng bao giờ cài một gốc vì một trang web hay một thư điện tử bảo bạn làm vậy.

### Để mắt đến ngày hết hạn

```bash
openssl x509 -in server.crt -noout -enddate
openssl x509 -in server.crt -noout -checkend 604800 && echo "good for 7 more days"
```

604.800 là số giây trong một tuần: $7\cdot24\cdot3600$.

:::check
Bob đặt hai chứng chỉ vào `fullchain.pem`. Cái nào đứng trước: gốc, trung gian hay đầu cuối?
Máy chủ tự giới thiệu mình trước.
Chứng chỉ đầu cuối, `server.crt`. Sau nó là chứng chỉ trung gian.
đầu cuối|dau cuoi|leaf

:::exercise
nginx báo `key values mismatch`. Bob thấy ba tệp `.key` khác nhau trên máy chủ. Làm sao tìm được đúng tệp? Và nếu không tệp nào khớp thì sao?
Bước 1.
Bob tính dấu vân tay của khóa công khai cho từng tệp trong ba tệp rồi so với dấu vân tay của chứng chỉ. Nếu không tệp nào khớp thì khóa đúng đã mất hoặc nằm ở máy khác. Khi đó cách nhanh nhất là tạo khóa mới, đơn xin mới và chứng chỉ mới.

## Gia hạn, thay khóa và khôi phục | renewal | Renewal, key rotation and recovery | Established

Tối thứ sáu. Thư của CA viết: "Chứng chỉ của bạn đã được gia hạn thành công." Thứ hai, cửa hàng ngừng hoạt động: "Chứng chỉ đã hết hạn." Cả hai đều đúng. Sao lại thế?

### Gia hạn chưa phải là đã cài đặt

Hãy nghĩ đến một quyển hộ chiếu mới. Cơ quan đã in xong, và nó đang nằm trong ngăn kéo. Ở sân bay, bạn đưa quyển cũ.

Với chứng chỉ, có ba bước riêng biệt, và mỗi bước có thể hỏng riêng:

```mermaid
flowchart TD
  A["1. Đã cấp: CA đã ký chứng chỉ mới"] --> B["2. Đã cài: nó có trên mọi máy chủ và đã được nạp"]
  B --> C["3. Đã thấy: người ghé thăm thật sự nhận được nó"]
```

CA chỉ biết về bước 1. Chỉ khi nhìn từ bên ngoài bạn mới biết về bước 3. Vậy một hệ thống báo động tốt không hỏi "chương trình gia hạn đã chạy chưa?" mà hỏi "người ghé thăm thấy ngày nào?"

### Tôi đang nhìn cái nào?

Sau khi thay đổi, bạn muốn biết mình đang thấy chứng chỉ cũ hay mới. Hãy so các [dấu vân tay](#xfields). Có hai loại, và chúng nói hai điều khác nhau:

- Dấu vân tay của **chứng chỉ** thay đổi sau mỗi lần gia hạn.
- Dấu vân tay của **khóa công khai** chỉ thay đổi khi khóa là khóa mới.

Nếu cái đầu đã đổi mà cái sau thì chưa, bạn có một chứng chỉ mới cho khóa cũ. Với một lần gia hạn bình thường thì được phép. Sau một vụ đột nhập thì đó là thảm họa, vì Eve có khóa cũ.

### Cách thay đổi bình tĩnh

1. **Chuẩn bị.** Kiểm tra các tệp mới như trong [bài trước](#installing), trước khi động vào bất cứ thứ gì.
2. **Một máy chủ trước.** Thay một máy rồi nhìn từ bên ngoài: tên, ngày, chuỗi, dấu vân tay.
3. **Có gì sai? Dừng lại.** Đặt chứng chỉ cũ trở lại, nếu nó còn hiệu lực và khóa không bị đánh cắp.
4. **Rồi đến các máy khác.** Tất cả, kể cả cái máy bị bỏ quên trong góc.
5. **Nhìn lại lần nữa** từ bên ngoài, ở từng máy một.

Nếu khóa bị đánh cắp thì thứ tự khác: tạo khóa *mới* ngay, xin chứng chỉ mới, cài ở mọi nơi, rồi yêu cầu [thu hồi](#revocation) cái cũ.

### Bạn có bao nhiêu thời gian?

Một chứng chỉ 90 ngày được gia hạn vào ngày thứ 60. Giả sử việc gia hạn thất bại. Mất 2 ngày mới có người nhận ra, và 7 ngày mới sửa xong, vì người phụ trách đang nghỉ phép. Khi đó vẫn còn chừng này thời gian:

$$90-60-2-7=21\text{ ngày}$$

Thế là thoải mái. Giờ hãy tính với thời hạn 47 ngày và gia hạn vào ngày thứ 31: $47-31-2-7=7$ ngày. Thế là sát nút. Thời hạn ngắn hơn đòi hỏi báo động nhanh hơn.

:::check
Cũng các khoảng chậm trễ đó, chứng chỉ 90 ngày, nhưng đến ngày thứ 75 Bob mới gia hạn. Còn lại bao nhiêu ngày?
$90-75-2-7$.
6 ngày.
6

:::exercise
Bob có bốn máy chủ đằng sau một địa chỉ. Ba máy đưa ra chứng chỉ mới, một máy đưa ra cái cũ. Bob thử ba lần từ nhà, lần nào cũng thấy cái mới, rồi đóng phiếu công việc. Bob bỏ sót điều gì, và nên làm thế nào cho tốt hơn?
Mỗi người ghé thăm rơi vào một máy ngẫu nhiên trong bốn máy.
Bob gặp may. Với ba lần thử, xác suất bỏ lỡ máy chủ cũ là $(3/4)^3\approx42\%$. Thay vì thử hú họa, Bob nên hỏi thẳng từng máy trong bốn máy, qua địa chỉ IP riêng của nó. Bài về [phương pháp](#method) chỉ cách làm.
