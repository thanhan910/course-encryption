# 10. Xử lý sự cố chứng chỉ | Một phương pháp, các lỗi thường gặp, các lệnh và một bài thực hành

## Phương pháp xử lý lỗi chứng chỉ | method | A method for certificate errors | Established

Lỗi chứng chỉ trông bí ẩn vì thông báo nêu triệu chứng chứ không nêu nguyên nhân. Một thứ tự câu hỏi cố định tìm ra gần như mọi nguyên nhân trong vài phút.

### Sáu câu hỏi, theo đúng thứ tự này

```mermaid
flowchart TD
  A["1. Tôi có đến đúng máy chủ không?"] --> B["2. Nó gửi chứng chỉ nào?"]
  B --> C["3. Ngày còn hiệu lực không, và đồng hồ của tôi có đúng không?"]
  C --> D["4. Tên có trong danh sách SAN không?"]
  D --> E["5. Chuỗi có đầy đủ không?"]
  E --> F["6. Máy khách này có tin chứng chỉ gốc không?"]
  F --> G["Sau đó: phiên bản giao thức, hệ mã, mục đích khóa, chứng chỉ máy khách"]
```

| Câu hỏi | Lệnh |
|---|---|
| 1 | `dig +short example.com`, `curl -v` cho thấy địa chỉ |
| 2 đến 4 | `openssl s_client … \| openssl x509 -noout -subject -issuer -dates -ext subjectAltName` |
| 5 | `openssl s_client -showcerts …` liệt kê những gì máy chủ gửi |
| 6 | Thử một máy khách khác trên cùng máy và cùng máy khách đó trên một máy khác |

### Một lệnh trả lời gần hết các câu hỏi

```bash
H=example.com
openssl s_client -connect $H:443 -servername $H -verify_hostname $H </dev/null 2>/dev/null \
  | grep -E 's:|i:|a:|v:|Verify return code'
```

Các dòng `s:` và `i:` cho biết subject và issuer của mỗi chứng chỉ, `a:` là khóa và thuật toán, và `v:` là ngày tháng. Trong một chuỗi lành mạnh, mỗi `i:` bằng `s:` tiếp theo.

### Ai gặp vấn đề?

| Chạy được với | Lỗi với | Nghi ngờ |
|---|---|---|
| Không ai | Mọi người | Hết hạn, sai tên, máy chủ chưa nạp lại |
| Trình duyệt | Script, curl, điện thoại | Thiếu chứng chỉ trung gian |
| Ở nhà | Ở văn phòng | Proxy công ty kiểm tra lưu lượng |
| Thiết bị mới | Thiết bị cũ | Kho tin cậy cũ không biết chứng chỉ gốc, hoặc do phiên bản TLS |
| Hầu hết mọi người | Một người | Đồng hồ sai, phần mềm diệt virus, thiếu chứng chỉ gốc riêng |
| Một số yêu cầu | Các yêu cầu khác | Một trong các máy chủ sau bộ cân bằng tải có chứng chỉ cũ |

Với trường hợp cuối, hãy kiểm tra riêng từng địa chỉ. Nếu một trong $n$ máy chủ bị sai, một lần kiểm tra bỏ sót nó với xác suất $1-\frac1n$.

```bash
for ip in $(dig +short example.com); do
  echo | openssl s_client -connect $ip:443 -servername example.com 2>/dev/null \
    | openssl x509 -noout -enddate -fingerprint -sha256
done
```

:::warning Đừng tắt việc kiểm tra
`curl -k`, `verify=False` và `NODE_TLS_REJECT_UNAUTHORIZED=0` làm thông báo biến mất cùng với sự bảo vệ. Khi đó bất kỳ ai trên đường truyền đều đọc được mọi thứ. Chỉ dùng chúng để chẩn đoán, không bao giờ dùng trong chương trình.

:::check
Một trong 4 máy chủ sau bộ cân bằng tải có chứng chỉ hết hạn. Một yêu cầu ngẫu nhiên trông bình thường với xác suất bao nhiêu phần trăm?
Ba trong bốn máy vẫn ổn.
75%.
75|75%

:::exercise
Một trang chạy được trong Chrome trên máy tính của bạn, nhưng curl trên cùng máy báo `unable to get local issuer certificate`. Bạn kiểm tra gì trước?
Máy khách nào bù được lỗi của máy chủ?
Kiểm tra máy chủ có gửi chứng chỉ trung gian không. Chrome có thể tải chứng chỉ còn thiếu từ địa chỉ ghi trong chứng chỉ, còn curl trên phần lớn hệ thống thì không. Nếu chuỗi đầy đủ, hãy so các kho tin cậy mà hai chương trình dùng.

## Từ điển lỗi | errors | An error dictionary | Standard

Tìm thông báo bạn thấy, đọc nguyên nhân và áp dụng cách sửa. Thí nghiệm trong bài [Chuỗi và kho tin cậy](#chains) cho bạn cố ý tạo ra phần lớn các lỗi này.

### Trình duyệt và công cụ nói gì

| Chrome | Mã OpenSSL | Ý nghĩa | Cách sửa |
|---|---|---|---|
| `NET::ERR_CERT_DATE_INVALID` | 10 hết hạn, 9 chưa có hiệu lực | Ngoài thời hạn hiệu lực, hoặc đồng hồ của bạn sai | Gia hạn và nạp lại, hoặc chỉnh đồng hồ |
| `NET::ERR_CERT_COMMON_NAME_INVALID` | 62 hostname mismatch | Tên không có trong danh sách SAN | Cấp lại với đúng tên, hoặc sửa thiết lập tên máy chủ |
| `NET::ERR_CERT_AUTHORITY_INVALID` | 18, 19, 20 | Tự ký, hoặc chứng chỉ gốc không được tin | Dùng CA công cộng, hoặc cài chứng chỉ gốc riêng |
| Thường không báo lỗi | 21 unable to verify the first certificate | Thiếu chứng chỉ trung gian | Gửi chuỗi đầy đủ |
| `NET::ERR_CERT_REVOKED` | 23 | Đã bị thu hồi | Khóa mới, chứng chỉ mới |
| `NET::ERR_CERT_WEAK_SIGNATURE_ALGORITHM` | 66 đến 68, khóa hoặc hàm băm quá yếu | SHA-1 hoặc khóa quá nhỏ | Cấp lại |
| `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | handshake failure | Không có phiên bản hay hệ mã chung, hoặc không có chứng chỉ cho tên này | Cho phép TLS 1.2 và 1.3 |
| `ERR_SSL_PROTOCOL_ERROR` | wrong version number | Thường là HTTP không mã hóa ở cổng 443 | Sửa cổng hoặc proxy |
| `ERR_BAD_SSL_CLIENT_AUTH_CERT` | alert bad certificate | Máy chủ từ chối chứng chỉ máy khách của bạn | Đúng CA, đúng mục đích, chưa hết hạn |

Firefox dùng các tên khác: `SEC_ERROR_EXPIRED_CERTIFICATE`, `SSL_ERROR_BAD_CERT_DOMAIN`, `SEC_ERROR_UNKNOWN_ISSUER`.

### Cùng một vấn đề qua nhiều ngôn ngữ

Một máy chủ quên gửi chứng chỉ trung gian sẽ gây ra:

| Máy khách | Thông báo |
|---|---|
| curl | `SSL certificate problem: unable to get local issuer certificate` |
| Python | `CERTIFICATE_VERIFY_FAILED … unable to get local issuer certificate` |
| Node.js | `UNABLE_TO_VERIFY_LEAF_SIGNATURE` |
| Java | `PKIX path building failed: … unable to find valid certification path to requested target` |
| Go | `x509: certificate signed by unknown authority` |
| .NET | `The remote certificate is invalid … PartialChain` |
| Git | `SSL certificate problem: unable to get local issuer certificate` |

Lỗi bên cấp cũng có thể do máy khách không tin **gốc**. Chỉ nhận một chứng chỉ đầu cuối chưa đủ để kết luận thiếu trung gian. Xác định bên cấp dự kiến và đối chiếu với các CA máy chủ gửi và mốc tin cậy cục bộ. Nếu gốc ký trực tiếp chứng chỉ đầu cuối thì có thể không cần trung gian.

### Tính ngày tháng

Một chứng chỉ có hiệu lực tại thời điểm $t$ nếu $\texttt{notBefore}\le t\le\texttt{notAfter}$. Cả hai đều theo giờ **UTC**. Vào mùa đông, khi Melbourne lệch 10 giờ, một chứng chỉ kết thúc lúc 23:59 UTC sẽ hết hạn lúc 09:59 sáng hôm sau ở Melbourne. Một chứng chỉ mới cũng có thể “chưa có hiệu lực” với thiết bị có đồng hồ chạy chậm. Vì vậy nhiều CA đặt thời điểm bắt đầu lùi về trước một giờ.

:::check
Mã trả về nào của OpenSSL verify ứng với chứng chỉ hết hạn?
Xem hàng đầu của bảng.
10. Mã 9 nghĩa là chưa có hiệu lực.
10

:::exercise
Sau khi gia hạn, mọi thứ đều chạy, trừ một chương trình Java báo `PKIX path building failed`. Chứng chỉ nay đến từ một chứng chỉ trung gian mới và một chứng chỉ gốc mới. Hãy giải thích.
Java dùng kho tin cậy nào?
Java có tệp `cacerts` riêng. Phiên bản Java cũ không biết chứng chỉ gốc mới. Hãy cập nhật Java, hoặc nhập chứng chỉ gốc bằng `keytool`. Cũng kiểm tra xem chương trình có ghim chứng chỉ cũ hoặc có kho tin cậy riêng không.

## Đọc máy chủ từ dòng lệnh | commands | Reading a server from the command line | Standard

Đây là một bộ sưu tập để dùng trong công việc. Hãy học kỹ ba lệnh đầu và tra cứu các lệnh còn lại.

### Hỏi một máy chủ

```bash
# Chuỗi, kết quả, giao thức và hệ mã
openssl s_client -connect example.com:443 -servername example.com </dev/null

# Chỉ những điều cốt yếu của chứng chỉ lá
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# Các giao thức khác bắt đầu khi chưa có TLS
openssl s_client -connect mail.example.com:587 -starttls smtp </dev/null
openssl s_client -connect db.example.com:5432 -starttls postgres </dev/null

# Thử máy chủ mới trước khi đổi DNS
curl -v --resolve example.com:443:203.0.113.7 https://example.com/
```

### Đọc kết quả

Đây là câu trả lời của một máy chủ thử nghiệm nhỏ có chuỗi đầy đủ:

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

Số 0 là lá. Bên phát hành của nó bằng subject của số 1. Chứng chỉ gốc không có trong danh sách, và như vậy là đúng.

:::warning Mặc định `s_client` không kiểm tra tên
Mã trả về 0 khi không có `-verify_hostname` chỉ nói rằng chuỗi hợp lệ. Chứng chỉ có thể thuộc về một trang hoàn toàn khác.

### Đọc một tệp

```bash
openssl x509 -in cert.pem -noout -text               # mọi thứ
openssl x509 -in cert.pem -noout -fingerprint -sha256
openssl req  -in request.csr -noout -text -verify    # một CSR
openssl pkcs12 -in site.pfx -info -nokeys            # một PFX, không hiện khóa
openssl storeutl -noout -text -certs fullchain.pem | grep -E 'Subject:|Issuer:|Public-Key'
```

`openssl x509` chỉ đọc chứng chỉ **đầu tiên** của tệp. Dùng `storeutl` để xem tất cả.

### Khi không có OpenSSL

```powershell
# Windows PowerShell
Get-ChildItem Cert:\LocalMachine\My | Select-Object Subject, NotAfter, Thumbprint
certutil -verify -urlfetch server.crt
```

```bash
nmap --script ssl-cert,ssl-enum-ciphers -p 443 example.com
testssl.sh example.com
keytool -list -v -keystore keystore.p12
```

Với trang công khai, bài kiểm tra máy chủ của SSL Labs cho một báo cáo kỹ lưỡng.

### Theo dõi nhiều trang

```python
import socket, ssl
from datetime import datetime, timezone

def days_left(not_after, now):
    end = datetime.fromtimestamp(ssl.cert_time_to_seconds(not_after), timezone.utc)
    return (end - now).days

def check(host, port=443):
    context = ssl.create_default_context()  # verifies chain, date and name
    with socket.create_connection((host, port), timeout=5) as raw:
        with context.wrap_socket(raw, server_hostname=host) as tls:
            return days_left(tls.getpeercert()["notAfter"], datetime.now(timezone.utc))

print(days_left("Mar 15 00:00:00 2027 GMT", datetime(2026, 12, 27, tzinfo=timezone.utc)))  # 78
```

Nếu một chứng chỉ còn $r$ ngày trong thời hạn $T$, hãy cảnh báo khi $r<T/4$. Khi đó ngưỡng tự điều chỉnh khi thời hạn ngắn lại.

:::check
Tùy chọn nào của `openssl s_client` gửi tên máy chủ, để máy chủ dùng chung chọn đúng chứng chỉ?
SNI là viết tắt của server name indication.
Tùy chọn là `-servername`.
-servername|servername

:::exercise
`openssl s_client -connect 203.0.113.7:443` hiện chứng chỉ của một khách hàng khác. Trình duyệt hiện đúng chứng chỉ. Máy chủ có bị cấu hình sai không?
Lệnh đó đã thiếu gì?
Có lẽ không. Không có tên, máy chủ không biết bạn muốn trang nào và gửi chứng chỉ mặc định của nó. Hãy thêm `-servername www.example.com` rồi thử lại.

## Vấn đề theo nền tảng | platforms | Problems by platform | Established

Cùng một chứng chỉ gặp những quy tắc khác nhau trên các hệ thống khác nhau. Bài này gom lại những khác biệt làm người ta mất nhiều thời gian nhất.

### Mạng công ty

Nhiều công ty giải mã lưu lượng tại một proxy để tìm mã độc. Proxy tạo một chứng chỉ cho mỗi trang, do CA của chính công ty ký. Bạn nhận ra nó qua **bên phát hành**: nếu chứng chỉ của một trang nổi tiếng do công ty bạn hoặc một hãng tường lửa cấp, đó là nguyên nhân. Trình duyệt tin nó vì phòng IT đã cài chứng chỉ gốc. Các công cụ của bạn thì cần được báo:

| Công cụ | Thiết lập |
|---|---|
| Git | `git config --global http.sslCAInfo company-root.pem`, trên Windows `http.sslBackend schannel` |
| pip | `pip config set global.cert company-root.pem` |
| Python `requests` | `REQUESTS_CA_BUNDLE` |
| npm, Node.js | `NODE_EXTRA_CA_CERTS` |
| Docker | Chép chứng chỉ gốc vào image, chạy `update-ca-certificates` |
| Java | Nhập bằng `keytool` |

### Container

Các image tối giản hoàn toàn không chứa chứng chỉ gốc nào, nên **mọi** kết nối HTTPS đều lỗi “unknown authority”. Hãy cài gói `ca-certificates`.

### Điện thoại

Ứng dụng Android bỏ qua chứng chỉ gốc do người dùng cài, trừ khi ứng dụng cho phép. Trên iPhone, cài hồ sơ là chưa đủ. Bạn còn phải bật tin cậy hoàn toàn trong Settings, General, About, Certificate Trust Settings.

### CDN và bộ cân bằng tải

```mermaid
flowchart LR
  U["Trình duyệt"] -->|"chứng chỉ 1, ở CDN"| C["CDN"] -->|"chứng chỉ 2, ở máy chủ của bạn"| O["Máy chủ của bạn"]
```

Có hai kết nối TLS và hai chứng chỉ. Lỗi 526 của Cloudflare nghĩa là chứng chỉ số 2 không hợp lệ. Một trang cứ chuyển hướng về chính nó thường có nghĩa là CDN nói HTTP với một máy chủ đòi hỏi HTTPS.

### Localhost và tên nội bộ

Không CA công cộng nào cấp cho `localhost`, `server1` hay `db.internal`. Khi phát triển phần mềm, công cụ `mkcert` tạo một CA riêng và cài nó vào máy bạn. Với công ty, hãy chạy một CA riêng hoặc dùng tên miền con thật với [DNS-01](#issuing).

### Ghim chứng chỉ

Một số ứng dụng chỉ chấp nhận đúng một khóa cụ thể. Sau khi gia hạn với khóa mới, chúng ngừng hoạt động, và không thiết lập nào ở máy chủ giúp được cho đến khi ứng dụng được cập nhật. Tối đa chỉ nên ghim CA, và luôn kèm một khóa dự phòng. Với $k$ khóa dự phòng độc lập, mỗi khóa mất với xác suất $p$, bạn bị khóa ngoài với xác suất $p^{k+1}$.

### HSTS

Một trang có thể yêu cầu trình duyệt chỉ dùng HTTPS. Khi đó không có nút “vẫn tiếp tục” nếu chứng chỉ bị hỏng. Đó là chủ ý.

:::check
Một chương trình Python trong container tí hon không mở được địa chỉ HTTPS nào. Có lẽ đang thiếu gói Debian nào?
Nó chứa các chứng chỉ gốc được tin.
Gói đó là `ca-certificates`.
ca-certificates

:::exercise
`git clone` lỗi ở văn phòng với thông báo về bên phát hành và chạy được ở nhà. Một đồng nghiệp gợi ý `git config --global http.sslVerify false`. Cách nào tốt hơn?
Tìm xem ai cấp chứng chỉ mà Git thấy ở văn phòng.
Xem bên phát hành bằng `openssl s_client`. Nếu đó là proxy công ty, hãy lấy chứng chỉ gốc của nó từ phòng IT và đặt `http.sslCAInfo`. Tắt kiểm tra sẽ cho phép bất kỳ ai trên bất kỳ mạng nào tuồn cho bạn mã nguồn đã bị sửa.

## Phòng thực hành chứng chỉ với bốn ca lỗi | clinic | Certificate clinic: four failed connections | Established

Phiếu hỗ trợ ghi “chứng chỉ không hợp lệ”. Trước khi sửa, hãy ghi máy khách gặp lỗi, tên máy chủ, cổng và thời điểm. Dùng [lệnh chẩn đoán](#commands) để thu chuỗi từ đúng kết nối đó. Trình duyệt trên máy bạn có thể dùng kho tin cậy khác hoặc đã lưu chứng chỉ trung gian.

### Bốn phiếu, một dịch vụ

Máy khách cần `api.example.test` ngày 15 tháng 6 năm 2026 UTC. Mỗi phiếu có đúng một lỗi. Chữ ký, mục đích dùng khóa, ngày bắt đầu và thời hạn CA đều hợp lệ. Chứng chỉ đầu cuối **L** do CA trung gian **I** cấp, còn I do gốc **R** cấp. **Z** không liên quan. Máy khách không lưu sẵn chứng chỉ trung gian, không tải thêm và không có đường dẫn khác. Máy chủ chỉ gửi các chứng chỉ được liệt kê. Chọn chẩn đoán trước khi sang phiếu tiếp.

```lab
clinic
```

### Phân biệt hai lỗi về bên cấp

Ở ca 1, máy khách tin R nhưng thiếu I. Ở ca 3, máy khách nhận I nhưng không có đường tin cậy đến R. Cả hai đều có thể báo lỗi bên cấp. Gửi thêm bản sao R không làm máy khách tin nó. Hãy kiểm tra riêng chuỗi được gửi và các mốc tin cậy đã cấu hình.

Với lỗi tên, đối chiếu tên yêu cầu với các tên DNS trong phần mở rộng SAN. Xem [quy tắc xác minh danh tính dịch vụ](https://www.rfc-editor.org/rfc/rfc9525). Chữ ký hợp lệ chưa đủ để xác nhận tên.

### Đóng phiếu

Thử lại từ máy gặp lỗi với chế độ xác minh bình thường. Ghi tên, số sê-ri chứng chỉ đầu cuối, chuỗi đã xác minh và hạn dùng. Nếu ba điểm cuối mỗi nơi phục vụ hai tên, hãy kiểm tra $3\cdot2=6$ tổ hợp với đúng tên máy chủ.

:::check
Ca nào có đúng chứng chỉ trung gian nhưng thiếu mốc tin cậy cần thiết?
Tìm máy khách tin Z.
Ca 3 nhận L và I nhưng chỉ tin Z.
3

:::exercise
Cùng URL chạy trong trình duyệt nhưng dịch vụ Java báo lỗi. Có nên nhập chứng chỉ đầu cuối vào kho tin cậy Java?
So sánh hai đường dẫn trước khi đổi chính sách.
Trước hết đối chiếu đích thực tế, proxy, chứng chỉ trung gian đã gửi và các gốc đã cấu hình. Sửa chuỗi thiếu hoặc triển khai mốc được phê duyệt theo chính sách khi thích hợp. Kiểm tra lại từ Java với xác minh được bật.

## Thực hành: tự lập một CA | ownca | Practice: run your own CA | Standard

Dùng Bash với OpenSSL 3 và curl trong thư mục mới. Các khóa thực hành dùng một lần này không được mã hóa. Giữ chúng riêng tư, chỉ dùng kết nối cục bộ và không cài CA gốc này. Chỉ tiếp tục nếu bước trước thành công.

### Bước 1: chứng chỉ gốc

```bash
umask 077
mkdir lab && cd lab
openssl ecparam -name secp384r1 -genkey -noout -out root.key
openssl req -x509 -new -key root.key -sha384 -days 3650 -subj "/CN=Lab Root CA" \
  -addext "basicConstraints=critical,CA:TRUE" \
  -addext "keyUsage=critical,keyCertSign,cRLSign" -out root.crt
```

### Bước 2: chứng chỉ trung gian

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

### Bước 3: chứng chỉ máy chủ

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

### Bước 4: phục vụ và kiểm tra

```bash
openssl s_server -accept 127.0.0.1:8443 -cert server.crt -key server.key -cert_chain inter.crt -www
```

Mở cửa sổ Bash thứ hai và vào cùng thư mục `lab`. Hai máy khách chỉ tin CA gốc này trong phạm vi từng lệnh. Tìm phản hồi HTTP thành công và dòng `Verification: OK`.

```bash
curl --noproxy '*' --resolve localhost:8443:127.0.0.1 --cacert root.crt https://localhost:8443/
openssl s_client -connect 127.0.0.1:8443 -servername localhost -CAfile root.crt \
  -verify_hostname localhost -verify_return_error -brief </dev/null
```

### Bước 5. Tách riêng từng lỗi

Chạy từng phép thử độc lập. Hai lệnh đầu dự kiến thất bại. Lệnh cuối phải in `server.crt: OK`. Đọc mô tả lỗi trước khi tra mã trong [từ điển](#errors).

```bash
openssl verify -CAfile root.crt server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname other.test server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname localhost -purpose sslserver server.crt
```

Thiếu chứng chỉ trung gian khiến máy khách không tìm được bên cấp. Khi sai tên, máy khách dựng được đường dẫn nhưng từ chối danh tính. Lệnh cuối đáp ứng cả hai điều kiện. Dừng máy chủ bằng Ctrl+C.

Trong đường dẫn hợp lệ, `pathlen:0` không cho phép bên dưới có thêm CA trung gian không tự cấp. Giới hạn $\ell$ đếm các CA trung gian như vậy, không tính chứng chỉ lá.

### Dọn dẹp

Sau phần [bắt tay lai](#mlkem) tùy chọn, chỉ xóa tệp tạm của bài thực hành. Không dùng lại các khóa này. Nếu đã cài chứng chỉ gốc thực hành thì hãy gỡ khỏi kho tin cậy.

:::check
Đường dẫn hợp lệ có thể chứa thêm một CA trung gian không tự cấp dưới CA có `pathlen:0` không? Trả lời có hoặc không.
Dưới nó được phép có không tầng CA nào nữa.
Không. CA trung gian này vượt giới hạn. Máy khách kiểm tra ràng buộc trong quá trình xác minh.
không|khong|no

:::exercise
Ở bước 3, chứng chỉ máy chủ có `CA:FALSE`. Chủ của `server.key` làm được gì nếu nó ghi `CA:TRUE` cùng với `keyCertSign`, và điều gì vẫn ngăn họ ở đây?
Nghĩ đến bước 2.
Họ có thể ký chứng chỉ cho bất kỳ tên nào, chẳng hạn một ngân hàng. Trong chuỗi này, `pathlen:0` của chứng chỉ trung gian vẫn sẽ ngăn họ, vì không CA nào được theo sau nó. Hai giới hạn độc lập tốt hơn một.
