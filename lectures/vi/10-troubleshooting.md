# 10. Xử lý sự cố chứng chỉ | Một phương pháp, các lỗi thường gặp, các lệnh và một phòng thực hành

## Phương pháp xử lý lỗi chứng chỉ | method | A method for certificate errors | Established

Tám giờ sáng thứ hai. Điện thoại reo. "Cửa hàng ngừng chạy rồi, có gì đó về chứng chỉ!" Đa số mọi người lúc này bắt đầu sửa lung tung: gia hạn chứng chỉ, khởi động lại máy chủ, xóa bộ nhớ đệm. Một giờ sau có ba vấn đề thay vì một.

Mọi chuyện dễ hơn nhiều nếu bạn hỏi sáu câu theo một thứ tự cố định. Gần như mọi lỗi chứng chỉ đều được tìm ra ở một trong các câu đó.

### Sáu câu hỏi

Hãy nghĩ lại đến nhân viên kiểm soát hộ chiếu. Họ cũng đi theo một danh sách.

```mermaid
flowchart TD
  A["1. Tôi có đang nói chuyện với đúng máy chủ?"] --> B["2. Nó đưa ra chứng chỉ nào?"]
  B --> C["3. Hôm nay nó còn hiệu lực?"]
  C --> D["4. Tên tôi cần có trên đó?"]
  D --> E["5. Chuỗi có đầy đủ?"]
  E --> F["6. Tôi có tin gốc này?"]
```

1. **Đúng máy chủ chưa?** Có thể DNS vẫn trỏ đến máy cũ. Khi đó mọi sửa chữa trên máy mới đều uổng công.
2. **Chứng chỉ nào?** Không phải cái bạn *nghĩ* là đã cài, mà là cái máy chủ *thật sự* gửi.
3. **Hôm nay còn hiệu lực không?** Và đồng hồ trên máy của chính bạn có đúng không?
4. **Đúng tên chưa?** Hãy nhìn vào [danh sách SAN](#xfields), đừng nhìn Common Name.
5. **Chuỗi thì sao?** Máy chủ có gửi [chứng chỉ trung gian](#chains) không?
6. **Gốc thì sao?** Nó có trong kho tin cậy của *chương trình này* không?

### Một lệnh cho năm câu hỏi

```bash
H=shop.example.com
dig +short $H
openssl s_client -connect $H:443 -servername $H -verify_hostname $H </dev/null 2>/dev/null \
  | grep -E 's:|i:|v:|Verify return code'
```

`dig` hiện địa chỉ, đó là câu hỏi 1. Lệnh thứ hai ghé thăm máy chủ như một trình duyệt và in ra:

- `s:` là *subject*: chứng chỉ này của ai?
- `i:` là *issuer*: ai đã ký nó?
- `v:` là *validity*: từ khi nào đến khi nào?
- `Verify return code`: phán quyết. `0 (ok)` là thứ bạn muốn thấy.

Trong một chuỗi khỏe mạnh, `i:` của chứng chỉ này là `s:` của chứng chỉ kế tiếp. Nếu chỉ có một chứng chỉ và `i:` của nó chẳng dẫn đến đâu, bạn đã tìm ra chứng chỉ trung gian bị thiếu.

### Ai gặp vấn đề, và ai thì không?

Trước khi gõ bất cứ lệnh nào, hãy hỏi qua điện thoại: "Có ai vào được không?" Câu trả lời thường dẫn thẳng đến nguyên nhân.

| Chạy được với | Hỏng với | Nghi ngờ |
|---|---|---|
| Không ai | Tất cả mọi người | Hết hạn, sai tên, hoặc chưa tải lại |
| Trình duyệt | Ứng dụng và chương trình | Thiếu chứng chỉ trung gian |
| Ở nhà | Ở văn phòng | Công ty kiểm tra lưu lượng |
| Thiết bị mới | Thiết bị cũ | Chúng không biết gốc này |
| Gần như mọi người | Một người | Đồng hồ của người đó sai |
| Lúc được | Lúc không | Một trong nhiều máy chủ khác với các máy còn lại |

### Trường hợp khó chịu: "lúc được lúc không"

Bốn máy chủ chia nhau công việc. Ba máy có chứng chỉ mới, một máy bị bỏ quên. Mỗi người ghé thăm được đưa đến một máy ngẫu nhiên. Bạn thử một lần và thấy: mọi thứ đều ổn. Với xác suất $\frac34=75\%$, bạn vừa bỏ lỡ lỗi.

Vì vậy đừng thử cái tên, hãy thử riêng từng địa chỉ:

```bash
for ip in $(dig +short shop.example.com); do
  echo | openssl s_client -connect $ip:443 -servername shop.example.com 2>/dev/null \
    | openssl x509 -noout -enddate -fingerprint -sha256
done
```

:::warning Sai lầm cám dỗ nhất
Trên mạng, bạn sẽ gặp lời khuyên tắt việc kiểm tra: `curl -k`, `verify=False`, `NODE_TLS_REJECT_UNAUTHORIZED=0`. Khi đó thông báo biến mất, và sự bảo vệ cũng vậy. Giờ Eve có thể chen vào giữa mà không ai được báo. Để nhìn một lần trong lúc tìm lỗi thì được. Trong một chương trình thì không bao giờ.

:::check
Hai máy chủ chia nhau công việc, và một máy có chứng chỉ đã hết hạn. Bạn thử một lần. Xác suất bạn *không* nhận ra lỗi là bao nhiêu phần trăm?
Trong hai trường hợp, một trường hợp bạn rơi vào máy tốt.
$\frac12=50\%$.
50

:::exercise
Cửa hàng chạy tốt trong Chrome trên máy tính của bạn. Cũng trên máy đó, `curl` báo `unable to get local issuer certificate`. Trong sáu câu hỏi, bạn xem câu nào trước, và vì sao?
Cùng máy, cùng mạng, cùng đồng hồ. Chrome làm được gì mà curl không làm được?
Câu 5. Chrome tự tải được chứng chỉ trung gian còn thiếu, còn curl thường thì không. Vậy có lẽ máy chủ gửi một chuỗi không đầy đủ. Nếu chuỗi đầy đủ thì đến câu 6: hai chương trình có thể dùng hai kho tin cậy khác nhau.

## Từ điển lỗi | errors | An error dictionary | Standard

`NET::ERR_CERT_COMMON_NAME_INVALID`. Trông như có ai lỡ tay trên bàn phím. Thật ra nó nói một điều đơn giản: "Sai tên rồi." Bài này dịch các thông báo sang lời thường. Khi nào gặp một thông báo, hãy quay lại đây.

### Bốn lỗi lớn

**"Sai ngày."**
Chrome: `NET::ERR_CERT_DATE_INVALID`. OpenSSL: mã 10 (đã hết hạn) hoặc 9 (chưa có hiệu lực).
Chứng chỉ đã hết hạn, hoặc đồng hồ của chính bạn sai. *Cách sửa:* gia hạn **rồi tải lại**, hoặc chỉnh đồng hồ.

**"Sai tên."**
Chrome: `NET::ERR_CERT_COMMON_NAME_INVALID`. OpenSSL: mã 62 (hostname mismatch).
Địa chỉ không có trong danh sách SAN. *Cách sửa:* dùng chứng chỉ có đúng các tên. Hoặc máy chủ đang chọn nhầm một trong nhiều chứng chỉ.

**"Tôi không biết ai đã ký cái này."**
Chrome: `NET::ERR_CERT_AUTHORITY_INVALID`. OpenSSL: các mã 18, 19 và 20.
Chứng chỉ là loại tự ký, hoặc đến từ một CA nội bộ. *Cách sửa:* dùng chứng chỉ từ một CA công cộng, hoặc cài gốc nội bộ lên thiết bị này.

**"Chuỗi bị đứt."**
Chrome: thường chẳng báo lỗi gì. OpenSSL: mã 21 (unable to verify the first certificate).
Thiếu chứng chỉ trung gian. *Cách sửa:* gửi `fullchain.pem`.

Bạn có thể tự gây ra cả bốn lỗi này mà không làm hỏng gì, trong thí nghiệm ở bài [Chuỗi và kho tin cậy](#chains).

### Những lỗi hiếm hơn

| Chrome nói | Nghĩa là | Cách sửa |
|---|---|---|
| `ERR_CERT_REVOKED` | Nó đã bị [tuyên bố vô hiệu](#revocation) | Khóa mới, chứng chỉ mới |
| `ERR_CERT_WEAK_SIGNATURE_ALGORITHM` | Được ký bằng phương pháp lỗi thời như SHA-1 | Xin cấp lại |
| `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | Hai bên không tìm được ngôn ngữ chung | Cho phép TLS 1.2 và 1.3 |
| `ERR_SSL_PROTOCOL_ERROR` | Đó hoàn toàn không phải TLS | Thường là sai cổng |
| `ERR_BAD_SSL_CLIENT_AUTH_CERT` | Máy chủ từ chối chứng chỉ của *bạn* | Xem [TLS hai chiều](#mutual) |

### Một sai lầm, bảy thông báo

Bob quên chứng chỉ trung gian. Các chương trình khác nhau nói thế này:

| Chương trình | Thông báo |
|---|---|
| curl, Git | `unable to get local issuer certificate` |
| Python | `CERTIFICATE_VERIFY_FAILED` |
| Node.js | `UNABLE_TO_VERIFY_LEAF_SIGNATURE` |
| Java | `PKIX path building failed` |
| Go | `x509: certificate signed by unknown authority` |
| .NET | `PartialChain` |

Tất cả đều có nghĩa: "Tôi không tìm được đường từ chứng chỉ này đến một gốc mà tôi tin." Có hai lý do có thể. Hoặc thiếu *đoạn giữa* (lỗi của máy chủ), hoặc thiếu *điểm cuối* (kho tin cậy của bạn không biết gốc đó). Chỉ riêng thông báo thì không phân biệt được. Bạn phải xem máy chủ gửi những gì.

### Cái bẫy đồng hồ

Thời gian trong chứng chỉ được ghi theo **UTC**, giờ quốc tế. Nếu ghi "có hiệu lực đến 23:59 ngày 5 tháng 6" thì ở Melbourne, vào mùa đông sớm hơn 10 giờ, nó ngừng lúc 9:59 sáng ngày 6 tháng 6. Không phải lúc nửa đêm, mà ngay giữa cuộc họp đầu tiên.

Chuyện ngược lại cũng xảy ra. Một chứng chỉ mới tinh là "chưa có hiệu lực" với một thiết bị có đồng hồ chạy chậm. Vì vậy nhiều CA đặt thời điểm bắt đầu lùi về quá khứ một giờ.

Bản thân quy tắc thì đơn giản. Với cả ba thời điểm đều tính theo UTC, điều này phải đúng:

$$\text{notBefore}\le\text{bây giờ}\le\text{notAfter}$$

:::check
OpenSSL báo `Verify return code: 10`. Chứng chỉ bị làm sao? Trả lời ngắn gọn là đủ.
Xem lỗi đầu tiên trong bốn lỗi lớn.
Nó đã hết hạn.
hết hạn|het han|đã hết hạn|da het han|quá hạn|qua han|expired

:::exercise
Bob đã gia hạn chứng chỉ. Mọi thứ đều chạy, trừ một chương trình Java cũ: `PKIX path building failed`. Chứng chỉ mới đến từ một gốc mới. Chuyện gì đang xảy ra?
Java dùng kho tin cậy nào?
Java có danh sách riêng. Phiên bản Java cũ không biết gốc mới. Bob cập nhật Java, hoặc thêm gốc đó bằng `keytool`. Máy chủ thì không sao cả. Vì vậy với mọi người khác nó vẫn chạy.

## Đọc máy chủ từ dòng lệnh | commands | Reading a server from the command line | Standard

Trình duyệt nói "không bảo mật" và hầu như không nói gì thêm. Chỉ với một lệnh, bạn thấy được máy chủ thật sự gửi gì. Bài này chỉ cách đọc câu trả lời. Bạn cần một cửa sổ dòng lệnh có OpenSSL. Trên Linux và macOS nó đã có sẵn, trên Windows nó đi kèm với Git.

### Lệnh quan trọng nhất

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null
```

Từng phần một:

- `s_client`: hãy làm như một trình duyệt đang ghé thăm máy chủ.
- `-connect example.com:443`: hãy đến máy này. 443 là cánh cửa dành cho HTTPS.
- `-servername example.com`: nói rõ bạn muốn trang web nào. Không có nó, bạn có thể nhận [chứng chỉ của hàng xóm](#tls).
- `</dev/null`: đừng chờ tôi gõ gì cả.

Câu trả lời rất dài. Đây là phần quan trọng, lấy từ một máy chủ thử nghiệm nhỏ:

```text
Certificate chain
 0 s:CN = localhost
   i:CN = Lab Intermediate CA
   a:PKEY: id-ecPublicKey, 384 (bit); sigalg: ecdsa-with-SHA384
 1 s:CN = Lab Intermediate CA
   i:CN = Lab Root CA
   a:PKEY: id-ecPublicKey, 384 (bit); sigalg: ecdsa-with-SHA384
...
Verify return code: 0 (ok)
```

Hãy đọc nó từ trên xuống dưới như một cây gia phả:

- Số 0 thuộc về `localhost` và do `Lab Intermediate CA` ký.
- Số 1 *chính là* `Lab Intermediate CA` và do `Lab Root CA` ký.
- Bản thân gốc không có trong danh sách. Như vậy là đúng, vì người ghé thăm đã có nó rồi.
- `a:` cho biết loại khóa: một đường cong elliptic 384 bit.

:::warning Mã 0 không kiểm tra tên
Không có `-verify_hostname example.com`, `s_client` chỉ kiểm tra chuỗi. Bạn có thể nhận được một chuỗi hoàn hảo của một trang web hoàn toàn khác, và nó vẫn nói `0 (ok)`.

### Chỉ những điều cốt lõi

Nếu bạn chỉ muốn cái tên, bên cấp, ngày tháng và danh sách SAN, hãy chuyển câu trả lời sang một lệnh thứ hai:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

### Cho các tình huống đặc biệt

```bash
# A mail server or a database, which only switch to TLS after a greeting
openssl s_client -connect mail.example.com:587 -starttls smtp </dev/null
openssl s_client -connect db.example.com:5432 -starttls postgres </dev/null

# Test a new server before the DNS points to it
curl -v --resolve example.com:443:203.0.113.7 https://example.com/
```

### Đọc một tệp

```bash
openssl x509 -in cert.pem -noout -text
openssl req -in request.csr -noout -text -verify
openssl pkcs12 -in site.pfx -info -nokeys
openssl storeutl -noout -text -certs fullchain.pem | grep -E 'Subject:|Issuer:'
```

Bốn dòng này lần lượt đọc một chứng chỉ, một [đơn xin](#issuing), một tệp PFX (không hiện khóa) và một tệp chứa nhiều chứng chỉ. Dòng cuối quan trọng: `openssl x509` chỉ hiện chứng chỉ **đầu tiên** của tệp. Nếu xem `fullchain.pem` theo cách đó, bạn không thấy được chứng chỉ trung gian có nằm trong đó không.

### Không có OpenSSL

Trên Windows, PowerShell liệt kê các chứng chỉ đã cài cùng ngày hết hạn của chúng:

```powershell
Get-ChildItem Cert:\LocalMachine\My | Select-Object Subject, NotAfter, Thumbprint
```

Với các trang web mở cho công chúng, công cụ kiểm tra miễn phí SSL Labs trên mạng đưa ra một báo cáo chi tiết.

### Để chương trình xem giúp mỗi ngày

Tốt nhất là đừng để bị bất ngờ. Chương trình này tính xem còn bao nhiêu ngày:

```python
import socket, ssl
from datetime import datetime, timezone

def days_left(not_after, now):
    end = datetime.fromtimestamp(ssl.cert_time_to_seconds(not_after), timezone.utc)
    return (end - now).days

def check(host, port=443):
    context = ssl.create_default_context()  # checks chain, date and name
    with socket.create_connection((host, port), timeout=5) as raw:
        with context.wrap_socket(raw, server_hostname=host) as tls:
            return days_left(tls.getpeercert()["notAfter"], datetime.now(timezone.utc))

print(days_left("Mar 15 00:00:00 2027 GMT", datetime(2026, 12, 27, tzinfo=timezone.utc)))  # 78
```

Hãy gọi `check("shop.example.com")` mỗi ngày một lần và báo động nếu chỉ còn dưới một phần tư thời hạn $T$, tức là $r<\frac T4$. Đến lúc đó, việc gia hạn tự động đáng ra đã xong từ lâu. Nếu chuông reo thì nghĩa là nó đã thất bại.

:::check
Nhiều trang web dùng chung một máy chủ. Tùy chọn nào của `s_client` cho nó biết bạn muốn trang nào?
Nó có trong lệnh đầu tiên.
`-servername`. Nó gửi kèm cái tên (SNI).
-servername|servername

:::exercise
Bạn gọi `openssl s_client -connect 203.0.113.7:443` và thấy chứng chỉ của một công ty bạn không biết. Trong trình duyệt thì mọi thứ đều đúng. Máy chủ có bị cài đặt sai không?
Bạn đã không nói cho máy chủ biết điều gì?
Có lẽ không. Bạn chỉ đưa một địa chỉ, không đưa tên. Khi đó máy chủ đưa ra chứng chỉ mặc định của nó. Thêm `-servername www.example.com` thì bạn thấy đúng cái cần xem.

## Vấn đề theo nền tảng | platforms | Problems by platform | Established

"Máy tôi chạy được mà." Với chứng chỉ, câu đó thường đúng mà vẫn chẳng giúp được gì, vì hệ thống nào cũng có quy tắc riêng. Bài này gom những cái bẫy khiến người ta mất nhiều thời gian nhất. Hãy đọc những phần liên quan đến bạn.

### Ở văn phòng: có người bóc thư

Ở nhà, mọi thứ đều chạy. Ở văn phòng, Git, Python và Docker bỗng than phiền về bên cấp không rõ. Trình duyệt thì không.

Lý do: nhiều công ty nhìn vào lưu lượng mã hóa để tìm phần mềm độc hại. Một máy tính của công ty ngồi ở giữa, đúng như [Eve trong quán cà phê](#keyexchange), nhưng được phép. Với mỗi trang web, nó tự cấp một chứng chỉ, do CA của công ty ký. Trình duyệt tin nó vì bộ phận IT đã cài gốc. Git và Python có danh sách riêng và không biết gì về chuyện đó.

Bạn nhận ra điều này qua **bên cấp**. Nếu chứng chỉ của `github.com` do công ty bạn cấp thì đúng là nó. Hãy xin bộ phận IT cái gốc đó và báo cho các công cụ của bạn:

| Công cụ | Cách đặt |
|---|---|
| Git | `git config --global http.sslCAInfo company-root.pem` |
| pip | `pip config set global.cert company-root.pem` |
| Python `requests` | `REQUESTS_CA_BUNDLE=company-root.pem` |
| Node.js, npm | `NODE_EXTRA_CA_CERTS=company-root.pem` |
| Java | Nhập bằng `keytool` |

### Trong container: một phòng hộ chiếu trống không

Một ảnh container tí hon chỉ chứa những thứ cần thiết nhất. Danh sách các gốc thường không nằm trong đó. Khi đó *mọi* kết nối HTTPS đều thất bại, kể cả đến Google. Giải pháp là một gói duy nhất: `ca-certificates`.

### Trên điện thoại

Ứng dụng Android bỏ qua những gốc do bạn tự cài, trừ khi ứng dụng cho phép rõ ràng. Trên iPhone, cài thôi chưa đủ. Bạn còn phải bật sự tin cậy trong Cài đặt, Cài đặt chung, Giới thiệu, Cài đặt tin cậy chứng chỉ.

### Đằng sau một CDN

Nếu có một nhà cung cấp như Cloudflare đứng trước máy chủ của bạn thì có [hai kết nối và hai chứng chỉ](#proxy). Ở đó lỗi 526 nghĩa là chứng chỉ *thứ hai*, cái trên máy chủ của chính bạn, không hợp lệ. Người ghé thăm không thấy gì về nó, chỉ thấy trang báo lỗi.

### `localhost` và các tên nội bộ

Không CA công cộng nào cấp chứng chỉ cho `localhost` hay `server1`. Khi phát triển phần mềm, công cụ `mkcert` tạo cho bạn một CA nhỏ riêng và cài gốc của nó lên máy. Trong công ty, bạn dùng CA nội bộ, hoặc tên thật với [DNS-01](#issuing).

### Hai cách bảo vệ có ý tốt nhưng nhốt bạn ở ngoài

**Ghim khóa (pinning).** Một ứng dụng chỉ chấp nhận một khóa nhất định. Nghe rất an toàn. Nhưng khi máy chủ có khóa mới, ứng dụng ngừng chạy, và không gì trên máy chủ giúp được. Bạn phải chờ đến khi mọi người dùng cập nhật ứng dụng. Nếu buộc phải làm vậy, hãy cài sẵn khóa dự phòng. Nếu mỗi khóa bị mất với xác suất $p$ thì khi có một khóa dự phòng, xác suất mất cả hai chỉ là $p^2$.

**HSTS.** Một trang web nói với trình duyệt: "Chỉ được ghé thăm tôi bằng HTTPS." Nếu khi đó chứng chỉ hỏng thì không có nút "Vẫn tiếp tục". Đó không phải là lỗi. Nó được làm ra để như vậy.

:::check
Trong một container Debian tí hon, không địa chỉ HTTPS nào dùng được. Có lẽ thiếu gói nào?
Nó chứa danh sách các gốc.
`ca-certificates`.
ca-certificates

:::exercise
Ở văn phòng, `git clone` thất bại với lỗi về bên cấp. Một đồng nghiệp nói: "Cứ gõ `git config --global http.sslVerify false` là xong." Vì sao đó là ý tồi, và bạn làm gì thay thế?
Khi đó ai chen vào giữa được?
Từ lúc đó, Git chấp nhận bất kỳ chứng chỉ nào, kể cả trong quán cà phê. Eve có thể tuồn cho bạn mã nguồn đã bị sửa, và bạn sẽ chạy nó. Tốt hơn: xem ai đã cấp chứng chỉ mà Git nhìn thấy. Nếu là công ty, hãy xin gốc từ bộ phận IT và đặt `http.sslCAInfo`.

## Phòng thực hành chứng chỉ với bốn ca lỗi | clinic | Certificate clinic: four failed connections | Established

Giờ đến lượt bạn. Bốn phiếu yêu cầu đang chờ, và phiếu nào cũng nói cùng một câu: "Chứng chỉ không hợp lệ." Phiếu yêu cầu là vậy đó. Bạn nhận các dữ kiện và đưa ra chẩn đoán.

### Bình thường thì trông như thế nào

Trong cả bốn ca, máy khách muốn đến `api.example.test`. Hôm nay là **15 tháng 6 năm 2026**. Chuỗi khỏe mạnh trông như thế này:

$$L\to I\to R$$

**L** là chứng chỉ của máy chủ (đầu cuối), **I** là trung gian, **R** là gốc. **Z** là một gốc nào đó khác, không liên quan gì. Máy khách không lưu sẵn chứng chỉ trung gian nào và cũng không tự tải.

Mỗi ca có đúng **một** lỗi. Với mỗi dòng dữ kiện, hãy hỏi: nó có như đáng phải như vậy không?

- **SAN**: có `api.example.test` trong đó không?
- **notAfter**: có sau ngày 15 tháng 6 năm 2026 không?
- **Đã gửi**: có đủ cả L và I không?
- **Gốc tin cậy**: có R không?

```lab
clinic
```

Hãy quyết định trước khi mở danh sách lựa chọn. Nếu bạn sai, thí nghiệm sẽ cho biết, và không có gì bị hỏng cả.

### Hai ca trông giống nhau

Ca 1 và ca 3 cho gần như cùng một thông báo lỗi: "không rõ bên cấp". Nguyên nhân thì ngược nhau.

- Ở ca 1, *máy chủ* mắc lỗi. Nó không gửi chứng chỉ trung gian. Bạn sửa máy chủ.
- Ở ca 3, máy chủ làm đúng mọi thứ. *Máy khách* không biết gốc đó. Bạn sửa máy khách, với điều kiện gốc đó đúng là cái nó nên tin.

Nếu có người đề nghị: "Vậy cho máy chủ gửi luôn cả gốc đi"? Cách đó vô ích. Một gốc do người lạ mang đến không chứng minh được gì. Nếu không thì Eve cũng mang gốc của mình đến được.

### Đóng một phiếu

"Chạy lại rồi" là chưa đủ. Hãy kiểm tra từ *chính* máy khách đã gặp vấn đề, với mọi phép kiểm tra đều bật. Rồi ghi lại: tên nào, số sê-ri nào, chuỗi nào, có hiệu lực đến khi nào. Nếu ba máy chủ, mỗi máy phục vụ hai tên, thì bạn phải xem $3\cdot2=6$ lần.

:::check
Ở ca nào chuỗi đầy đủ nhưng máy khách không tin gốc?
Máy khách nào chỉ tin Z?
Ca 3.
3

:::exercise
Một trang web chạy trong trình duyệt nhưng không chạy trong một chương trình Java. Một đồng nghiệp muốn nhập chứng chỉ *đầu cuối* của trang web vào kho tin cậy của Java. "Thế là chạy ngay!" Điều đó thậm chí còn đúng. Vì sao đây vẫn là ý tồi?
Chuyện gì xảy ra ở lần gia hạn kế tiếp?
Nó chạy cho đến khi chứng chỉ được gia hạn, có thể là 60 ngày nữa. Rồi nó lại hỏng, và không ai còn nhớ vì sao. Hơn nữa, nguyên nhân thật vẫn còn đó: thiếu chứng chỉ trung gian hoặc một gốc chưa biết. Tốt hơn: tìm ra là cái nào trong hai cái đó rồi sửa.

## Thực hành: tự lập một CA | ownca | Practice: run your own CA | Standard

Bạn hiểu chứng chỉ rõ nhất khi đã tự làm vài cái. Trong nửa giờ tới, bạn sẽ đóng mọi vai cùng lúc: cái gốc trong két, chứng chỉ trung gian, Bob với máy chủ, và Alice với trình duyệt. Tất cả trên máy tính của chính bạn.

Bạn cần một cửa sổ dòng lệnh với Bash, OpenSSL 3 và curl. Mọi thứ diễn ra trong một thư mục mới tên `lab`. Các khóa chỉ để luyện tập: đừng cài gốc này ở bất cứ đâu, và đừng bao giờ dùng các khóa này cho việc thật.

### Bước 1: một gốc

Đây là tổ chức mà ai cũng tin. Trước hết là một khóa riêng, rồi một chứng chỉ tự ký lấy chính nó. `CA:TRUE` nghĩa là: cái này được phép ký cho người khác.

```bash
umask 077
mkdir lab && cd lab
openssl ecparam -name secp384r1 -genkey -noout -out root.key
openssl req -x509 -new -key root.key -sha384 -days 3650 -subj "/CN=Lab Root CA" \
  -addext "basicConstraints=critical,CA:TRUE" \
  -addext "keyUsage=critical,keyCertSign,cRLSign" -out root.crt
```

Giờ bạn có `root.key` (tuyệt mật) và `root.crt` (cho mọi người).

### Bước 2: một chứng chỉ trung gian

Bên trung gian tự tạo khóa và viết một [đơn xin](#issuing), tức CSR. Gốc ký vào đó. Tệp `inter.ext` chứa [những dòng chữ nhỏ](#xfields): nó được phép ký, nhưng `pathlen:0` nói rằng bên dưới nó không được có thêm CA nào nữa.

```bash
openssl ecparam -name secp384r1 -genkey -noout -out inter.key
openssl req -new -key inter.key -subj "/CN=Lab Intermediate CA" -out inter.csr
cat > inter.ext <<'EOF'
basicConstraints=critical,CA:TRUE,pathlen:0
keyUsage=critical,keyCertSign,cRLSign
subjectKeyIdentifier=hash
authorityKeyIdentifier=keyid
EOF
openssl x509 -req -in inter.csr -CA root.crt -CAkey root.key -CAcreateserial \
  -sha384 -days 1825 -extfile inter.ext -out inter.crt
```

### Bước 3: một chứng chỉ cho máy chủ

Lại y như vậy, thấp hơn một tầng. Lần này là `CA:FALSE`, vì máy chủ không được ký cho người khác. Trong danh sách SAN là các tên: `localhost` và địa chỉ `127.0.0.1`, tức là máy tính của chính bạn.

```bash
openssl ecparam -name secp384r1 -genkey -noout -out server.key
openssl req -new -key server.key -subj "/CN=localhost" -out server.csr
cat > server.ext <<'EOF'
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature
extendedKeyUsage=serverAuth
subjectAltName=DNS:localhost,IP:127.0.0.1
subjectKeyIdentifier=hash
authorityKeyIdentifier=keyid
EOF
openssl x509 -req -in server.csr -CA inter.crt -CAkey inter.key -CAcreateserial \
  -sha384 -days 90 -extfile server.ext -out server.crt
openssl verify -CAfile root.crt -untrusted inter.crt server.crt     # server.crt: OK
```

Nếu dòng cuối nói `server.crt: OK` thì chuỗi của bạn đã đầy đủ.

### Bước 4: chạy một máy chủ rồi ghé thăm nó

Giờ bạn là Bob. Lệnh này chạy một máy chủ web nhỏ. Nó sẽ chạy mãi, nên hãy để cửa sổ này mở.

```bash
openssl s_server -accept 127.0.0.1:8443 -cert server.crt -key server.key -cert_chain inter.crt -www
```

Còn giờ bạn là Alice. Mở một cửa sổ thứ hai và vào cùng thư mục đó. Cả hai lệnh đều được dặn: hãy tin gốc này, chỉ một lần này thôi.

```bash
curl --noproxy '*' --resolve localhost:8443:127.0.0.1 --cacert root.crt https://localhost:8443/
openssl s_client -connect 127.0.0.1:8443 -servername localhost -CAfile root.crt \
  -verify_hostname localhost -verify_return_error -brief </dev/null
```

`Verification: OK` chứ? Chúc mừng. Bạn vừa đi qua mọi thứ của chặng trước: chuỗi, tên, ngày, chữ ký.

### Bước 5: cố ý làm hỏng

Ba phép kiểm tra. Trước khi nhấn Enter, hãy đoán xem chuyện gì sẽ xảy ra.

```bash
openssl verify -CAfile root.crt server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname other.test server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname localhost -purpose sslserver server.crt
```

1. Không có chứng chỉ trung gian: thiếu đường đến gốc. Báo lỗi.
2. Sai tên: chuỗi thì ổn, nhưng chứng chỉ không dành cho `other.test`. Báo lỗi.
3. Mọi thứ đều đúng: `server.crt: OK`.

Hãy so các thông báo với [từ điển lỗi](#errors). Lần sau gặp chúng ở chỗ làm, bạn sẽ nhận ra ngay.

### Dọn dẹp

Dừng máy chủ bằng Ctrl+C. Nếu muốn, hãy giữ thư mục lại cho [thí nghiệm với trao đổi khóa mới](#mlkem). Sau đó thì xóa nó đi.

:::check
Chứng chỉ trung gian có `pathlen:0`. Bên dưới nó có được có thêm một CA nữa không? Trả lời có hoặc không. (Con số này đếm số CA còn được phép theo sau, ở đây là $0$.)
Còn được phép có bao nhiêu CA theo sau?
Không. Trình duyệt sẽ từ chối một chuỗi như vậy.
không|khong|no

:::exercise
Hãy tưởng tượng ở bước 3 lỡ ghi `CA:TRUE`. Khi đó Bob làm được gì? Và trong chuỗi này, điều gì vẫn ngăn được Bob?
Hãy nghĩ đến việc chứng chỉ trung gian làm ở bước 2.
Bob có thể ký chứng chỉ cho tên bất kỳ, chẳng hạn cho một ngân hàng. Nhưng chứng chỉ trung gian có `pathlen:0`: không CA nào được đứng sau nó. Trình duyệt sẽ từ chối một chứng chỉ ngân hàng do Bob ký. Vì vậy mới có hai ổ khóa chứ không chỉ một.
