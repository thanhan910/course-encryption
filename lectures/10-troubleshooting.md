# 10. Troubleshooting certificates | A method, the common errors, the commands and a practice lab

## A method for certificate errors | method | Phương pháp xử lý lỗi chứng chỉ | Established

Certificate errors look mysterious because the message names the symptom and not the cause. A fixed order of questions finds nearly every cause within minutes.

### Six questions, in this order

```mermaid
flowchart TD
  A["1. Do I reach the right server?"] --> B["2. Which certificate does it send?"]
  B --> C["3. Is the date valid, and is my clock right?"]
  C --> D["4. Is the name in the SAN list?"]
  D --> E["5. Is the chain complete?"]
  E --> F["6. Does this client trust the root?"]
  F --> G["Then: protocol versions, ciphers, key usage, client certificates"]
```

| Question | Command |
|---|---|
| 1 | `dig +short example.com`, `curl -v` shows the address |
| 2 to 4 | `openssl s_client … \| openssl x509 -noout -subject -issuer -dates -ext subjectAltName` |
| 5 | `openssl s_client -showcerts …` lists what the server sends |
| 6 | Try another client on the same machine and the same client on another machine |

### One command that answers most of them

```bash
H=example.com
openssl s_client -connect $H:443 -servername $H -verify_hostname $H </dev/null 2>/dev/null \
  | grep -E 's:|i:|a:|v:|Verify return code'
```

The lines `s:` and `i:` show subject and issuer of each certificate, `a:` its key and algorithm, and `v:` its dates. In a healthy chain each `i:` equals the next `s:`.

### Who has the problem?

| Works for | Fails for | Suspect |
|---|---|---|
| Nobody | Everybody | Expired, wrong name, server not reloaded |
| Browsers | Scripts, curl, phones | Missing intermediate |
| Home | Office | A company proxy that inspects traffic |
| New devices | Old devices | Root unknown to the old trust store, or TLS version |
| Most people | One person | Wrong clock, antivirus software, private root missing |
| Some requests | Other requests | One of several servers behind the load balancer has the old certificate |

For the last case test every address on its own. If one server out of $n$ is wrong, a single test misses it with probability $1-\frac1n$.

```bash
for ip in $(dig +short example.com); do
  echo | openssl s_client -connect $ip:443 -servername example.com 2>/dev/null \
    | openssl x509 -noout -enddate -fingerprint -sha256
done
```

:::warning Do not switch off the check
`curl -k`, `verify=False` and `NODE_TLS_REJECT_UNAUTHORIZED=0` make the message disappear along with the protection. Anyone on the path can then read everything. Use them only for a diagnosis, never in a program.

:::check
One of 4 servers behind a load balancer has an expired certificate. With what probability, in percent, does a single random request look healthy?
Three of four are fine.
75%.
75

:::exercise
A site works in Chrome on your laptop, but curl on the same laptop reports `unable to get local issuer certificate`. What do you check first?
Which client can compensate for a server's mistake?
Whether the server sends the intermediate. Chrome can fetch a missing one from the address in the certificate, and curl on most systems does not. If the chain is complete, compare the trust stores that the two programs use.

## An error dictionary | errors | Từ điển lỗi | Standard

Find the message you see, read the cause and apply the fix. The lab in [Chains and trust stores](#chains) lets you produce most of these on purpose.

### What browsers and tools say

| Chrome | OpenSSL code | Meaning | Fix |
|---|---|---|---|
| `NET::ERR_CERT_DATE_INVALID` | 10 expired, 9 not yet valid | Outside the validity period, or your clock is wrong | Renew and reload, or set the clock |
| `NET::ERR_CERT_COMMON_NAME_INVALID` | 62 hostname mismatch | The name is not in the SAN list | Reissue with the right names, or fix the server name setting |
| `NET::ERR_CERT_AUTHORITY_INVALID` | 18, 19, 20 | Self-signed, or the root is not trusted | Public CA, or install the private root |
| Often no error | 21 unable to verify the first certificate | Intermediate missing | Send the full chain |
| `NET::ERR_CERT_REVOKED` | 23 | Revoked | New key, new certificate |
| `NET::ERR_CERT_WEAK_SIGNATURE_ALGORITHM` | 66 to 68, key or digest too weak | SHA-1 or a too small key | Reissue |
| `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | handshake failure | No common version or cipher, or no certificate for this name | Allow TLS 1.2 and 1.3 |
| `ERR_SSL_PROTOCOL_ERROR` | wrong version number | Often plain HTTP on port 443 | Fix port or proxy |
| `ERR_BAD_SSL_CLIENT_AUTH_CERT` | alert bad certificate | The server rejects your client certificate | Right CA, right usage, not expired |

Firefox uses other names: `SEC_ERROR_EXPIRED_CERTIFICATE`, `SSL_ERROR_BAD_CERT_DOMAIN`, `SEC_ERROR_UNKNOWN_ISSUER`.

### The same problem in different languages

A server that forgets its intermediate produces:

| Client | Message |
|---|---|
| curl | `SSL certificate problem: unable to get local issuer certificate` |
| Python | `CERTIFICATE_VERIFY_FAILED … unable to get local issuer certificate` |
| Node.js | `UNABLE_TO_VERIFY_LEAF_SIGNATURE` |
| Java | `PKIX path building failed: … unable to find valid certification path to requested target` |
| Go | `x509: certificate signed by unknown authority` |
| .NET | `The remote certificate is invalid … PartialChain` |
| Git | `SSL certificate problem: unable to get local issuer certificate` |

An issuer error can also mean that the client does not trust the **root**. A server sending only a leaf is a clue. Identify its expected issuer and compare the presented intermediates with the local trust anchors. A leaf issued directly by a root may need no intermediate at all.

### Date arithmetic

A certificate is valid at time $t$ if $\texttt{notBefore}\le t\le\texttt{notAfter}$. Both are in **UTC**. A certificate that ends at 23:59 UTC ends at 09:59 the next morning in Melbourne in winter, when the difference is 10 hours. A fresh certificate can also be "not yet valid" for a device whose clock is slow. Many CAs therefore set the start an hour into the past.

:::check
Which OpenSSL verify return code stands for an expired certificate?
See the first row of the table.
10. Code 9 means that it is not yet valid.
10

:::exercise
After a renewal everything works, except that one Java program reports `PKIX path building failed`. The certificate now comes from a new intermediate and a new root. Explain.
Which trust store does Java use?
Java has its own `cacerts` file. An old Java version does not know the new root. Update Java, or import the root with `keytool`. Also check whether the program pins the old certificate or has its own trust store.

## Reading a server from the command line | commands | Đọc máy chủ từ dòng lệnh | Standard

This is a working collection. Learn the first three commands well and look up the others.

### Ask a server

```bash
# Chain, result, protocol and cipher
openssl s_client -connect example.com:443 -servername example.com </dev/null

# Only the essentials of the leaf certificate
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# Other protocols that start without TLS
openssl s_client -connect mail.example.com:587 -starttls smtp </dev/null
openssl s_client -connect db.example.com:5432 -starttls postgres </dev/null

# Test a new server before changing DNS
curl -v --resolve example.com:443:203.0.113.7 https://example.com/
```

### Read the output

This is what a small test server with a complete chain answers:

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

Number 0 is the leaf. Its issuer equals the subject of number 1. The root is missing from the list, and that is correct.

:::warning `s_client` does not check the name by default
Return code 0 without `-verify_hostname` only says that the chain is good. The certificate may belong to a completely different site.

### Read a file

```bash
openssl x509 -in cert.pem -noout -text               # everything
openssl x509 -in cert.pem -noout -fingerprint -sha256
openssl req  -in request.csr -noout -text -verify    # a CSR
openssl pkcs12 -in site.pfx -info -nokeys            # a PFX, without showing the key
openssl storeutl -noout -text -certs fullchain.pem | grep -E 'Subject:|Issuer:|Public-Key'
```

`openssl x509` reads only the **first** certificate of a file. Use `storeutl` to see all.

### Without OpenSSL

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

For public sites, the SSL Labs server test gives a thorough report.

### Watching many sites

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

If a certificate has $r$ days left of a lifetime $T$, alert when $r<T/4$. Then the threshold adjusts by itself as lifetimes shrink.

:::check
Which `openssl s_client` option sends the server name, so that a shared server picks the right certificate?
SNI stands for server name indication.
The option is `-servername`.
-servername|servername

:::exercise
`openssl s_client -connect 203.0.113.7:443` shows a certificate for a different customer. The browser shows the right one. Is the server misconfigured?
What did the command leave out?
Probably not. Without a name the server does not know which site you mean and sends its default certificate. Add `-servername www.example.com` and test again.

## Problems by platform | platforms | Vấn đề theo nền tảng | Established

The same certificate meets different rules on different systems. This lecture collects the differences that cost people the most time.

### Company networks

Many companies decrypt traffic at a proxy to look for malware. The proxy creates a certificate for each site, signed by the company's own CA. You can recognise it by the **issuer**: if the certificate of a well-known site was issued by your employer or by a firewall vendor, that is the cause. Browsers trust it because the IT department installed the root. Your tools must be told:

| Tool | Setting |
|---|---|
| Git | `git config --global http.sslCAInfo company-root.pem`, on Windows `http.sslBackend schannel` |
| pip | `pip config set global.cert company-root.pem` |
| Python `requests` | `REQUESTS_CA_BUNDLE` |
| npm, Node.js | `NODE_EXTRA_CA_CERTS` |
| Docker | Copy the root into the image, run `update-ca-certificates` |
| Java | Import with `keytool` |

### Containers

Minimal images contain no roots at all, so **every** HTTPS connection fails with "unknown authority". Install the package `ca-certificates`.

### Phones

Android apps ignore roots that a user installed, unless the app allows them. On an iPhone, installing a profile is not enough. You must also switch on full trust under Settings, General, About, Certificate Trust Settings.

### CDNs and load balancers

```mermaid
flowchart LR
  U["Browser"] -->|"certificate 1, at the CDN"| C["CDN"] -->|"certificate 2, at your server"| O["Your server"]
```

There are two TLS connections and two certificates. Error 526 at Cloudflare means that number 2 is invalid. A page that keeps redirecting to itself often means that the CDN speaks HTTP to a server that insists on HTTPS.

### Localhost and internal names

No public CA issues for `localhost`, `server1` or `db.internal`. For development the tool `mkcert` creates a private CA and installs it on your machine. For a company, run a private CA or use real subdomains with [DNS-01](#issuing).

### Pinning

Some apps accept only one particular key. After a renewal with a new key they stop working, and no server setting helps until the app is updated. Pin at most the CA, and always include a spare key. With $k$ independent spare keys, each lost with probability $p$, you are locked out with probability $p^{k+1}$.

### HSTS

A site can tell browsers to use HTTPS only. Then there is no "proceed anyway" button when the certificate is broken. That is intended.

:::check
A Python program in a tiny container cannot open any HTTPS address. Which Debian package is probably missing?
It contains the trusted roots.
The package is `ca-certificates`.
ca-certificates

:::exercise
`git clone` fails at the office with an issuer error and works at home. A colleague suggests `git config --global http.sslVerify false`. What is better?
Find out who issued the certificate that Git sees at the office.
Look at the issuer with `openssl s_client`. If it is the company proxy, get its root from the IT department and set `http.sslCAInfo`. Switching off verification would let anyone on any network slip you manipulated source code.

## Certificate clinic: four failed connections | clinic | Phòng thực hành chứng chỉ với bốn ca lỗi | Established

The support ticket says “the certificate is invalid”. Before changing anything, write down the failing client, hostname, port and time. Collect the chain from that exact connection using the [diagnostic commands](#commands). A successful browser on your laptop may have a different trust store or a cached intermediate.

### Four tickets, one service

The client expects `api.example.test` on 15 June 2026 UTC. Each ticket has exactly one fault. All signatures, key usages, start dates and CA dates are valid. The leaf **L** is issued by intermediate **I**, which is issued by root **R**. **Z** is unrelated. The client has no cached intermediates, no issuer downloads and no alternate path. The server sends only the certificates listed. Select a diagnosis before moving to the next ticket.

```lab
clinic
```

### What distinguishes the two issuer failures?

In case 1 the client trusts R but lacks I. In case 3 the client receives I but has no approved path to R. Both can produce an issuer error. Sending an extra copy of R cannot confer trust. Compare the presented chain and the client's configured anchors independently.

For a name error, compare the requested hostname with the DNS names in the subject alternative name (SAN) extension. Check the [service identity rules](https://www.rfc-editor.org/rfc/rfc9525). A valid signature alone cannot settle that question.

### Close the ticket

Retest with normal verification from the affected client. Record the name, leaf serial, verified issuer path and expiry. If three listeners each serve two names, verify $3\cdot2=6$ combinations with the correct server name on each.

:::check
Which case has the correct intermediate but lacks the intended trust anchor?
Find the client that trusts Z.
Case 3 receives L and I but trusts only Z.
3

:::exercise
The same URL works in a browser but fails in a Java service. Should you import the website leaf into the Java trust store?
Compare the two paths before changing policy.
First compare the actual destination, proxy, sent intermediates and configured roots. Correct the missing chain or deploy an approved trust anchor through policy as appropriate. Retest from Java with verification enabled.

## Practice: run your own CA | ownca | Thực hành: tự lập một CA | Standard

Use Bash with OpenSSL 3 and curl in a new directory. These disposable keys are unencrypted. Keep them private, use only loopback and never install the lab root. Run each step only after the previous one succeeds.

### Step 1: a root

```bash
umask 077
mkdir lab && cd lab
openssl ecparam -name secp384r1 -genkey -noout -out root.key
openssl req -x509 -new -key root.key -sha384 -days 3650 -subj "/CN=Lab Root CA" \
  -addext "basicConstraints=critical,CA:TRUE" \
  -addext "keyUsage=critical,keyCertSign,cRLSign" -out root.crt
```

### Step 2: an intermediate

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

### Step 3: a server certificate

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

### Step 4: serve and check

```bash
openssl s_server -accept 127.0.0.1:8443 -cert server.crt -key server.key -cert_chain inter.crt -www
```

In a second Bash terminal, enter the same `lab` directory. Both clients trust this root only for this command. Look for HTTP success and `Verification: OK`.

```bash
curl --noproxy '*' --resolve localhost:8443:127.0.0.1 --cacert root.crt https://localhost:8443/
openssl s_client -connect 127.0.0.1:8443 -servername localhost -CAfile root.crt \
  -verify_hostname localhost -verify_return_error -brief </dev/null
```

### Step 5: isolate one failure at a time

Run each test independently. The first two should fail. The last should print `server.crt: OK`. Read the error text before looking up the number in the [dictionary](#errors).

```bash
openssl verify -CAfile root.crt server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname other.test server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname localhost -purpose sslserver server.crt
```

With no intermediate the verifier cannot find the issuer. With the wrong hostname it builds a path but rejects the identity. The last command supplies both missing pieces. Stop the server with Ctrl+C.

In a validated path, `pathlen:0` permits zero additional non-self-issued intermediate CAs below this one. A limit of $\ell$ counts such intermediates, excluding the leaf.

### Clean up

After the optional [hybrid handshake](#mlkem), remove only your disposable lab files. Never reuse these keys. If you installed the lab root, remove it from the trust store.

:::check
Can a valid path include another non-self-issued intermediate below a CA with `pathlen:0`? Answer yes or no.
Zero further CA levels are allowed below it.
No. The extra intermediate exceeds the limit. The constraint is enforced during validation.
no

:::exercise
In step 3 the server certificate got `CA:FALSE`. What could the owner of `server.key` do if it said `CA:TRUE` with `keyCertSign`, and what would still stop them here?
Think of step 2.
They could sign certificates for any name, for example a bank. In this chain the `pathlen:0` of the intermediate would still stop them, since no CA may follow it. Two independent limits are better than one.
