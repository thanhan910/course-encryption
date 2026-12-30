# 10. Troubleshooting certificates | A method, the common errors, the commands and a practice lab

## A method for certificate errors | method | Phương pháp xử lý lỗi chứng chỉ | Established

Monday, 8 a.m. The phone rings. "The shop is down, something about a certificate!" Most people now start changing things: renew the certificate, restart the server, clear the cache. An hour later there are three problems instead of one.

It is much easier if you ask six questions in a fixed order. Nearly every certificate error is found at one of them.

### Six questions

Think of the officer at passport control again. They also go through a list.

```mermaid
flowchart TD
  A["1. Am I talking to the right server?"] --> B["2. Which certificate does it show?"]
  B --> C["3. Is it valid today?"]
  C --> D["4. Is my name on it?"]
  D --> E["5. Is the chain complete?"]
  E --> F["6. Do I trust the root?"]
```

1. **The right server?** Perhaps the DNS still points to the old machine. Then all repairs on the new one are in vain.
2. **Which certificate?** Not the one you *think* is installed, but the one the server *really* sends.
3. **Valid today?** And is the clock of your own computer right?
4. **The right name?** Look into the [SAN list](#xfields), not at the Common Name.
5. **The chain?** Did the server send the [intermediate](#chains)?
6. **The root?** Is it in the trust store of *this* program?

### One command for five questions

```bash
H=shop.example.com
dig +short $H
openssl s_client -connect $H:443 -servername $H -verify_hostname $H </dev/null 2>/dev/null \
  | grep -E 's:|i:|v:|Verify return code'
```

`dig` shows the address, that is question 1. The second command visits the server like a browser and prints:

- `s:` for *subject*: whose certificate is it?
- `i:` for *issuer*: who signed it?
- `v:` for *validity*: from when until when?
- `Verify return code`: the verdict. `0 (ok)` is what you want.

In a healthy chain, the `i:` of one certificate is the `s:` of the next. If there is only one certificate and its `i:` leads nowhere, you have found your missing intermediate.

### Who has the problem, and who does not?

Before you type a single command, ask on the phone: "Does it work for anyone?" The answer often leads straight to the cause.

| It works for | It fails for | Suspicion |
|---|---|---|
| Nobody | Everyone | Expired, wrong name, or not reloaded |
| Browsers | Apps and programs | Missing intermediate |
| At home | In the office | The company inspects the traffic |
| New devices | Old devices | They do not know the root |
| Almost everyone | One person | Their clock is wrong |
| Sometimes | Sometimes | One of several servers is different |

### The nasty case: "sometimes"

Four servers share the work. Three have the new certificate, one was forgotten. Each visitor is sent to one of them at random. You test once and see: all good. With a probability of $\frac34=75\%$, you just missed the fault.

So do not test the name, test each address by itself:

```bash
for ip in $(dig +short shop.example.com); do
  echo | openssl s_client -connect $ip:443 -servername shop.example.com 2>/dev/null \
    | openssl x509 -noout -enddate -fingerprint -sha256
done
```

:::warning The most tempting mistake
On the internet, you will find the advice to switch off the check: `curl -k`, `verify=False`, `NODE_TLS_REJECT_UNAUTHORIZED=0`. Then the message is gone, and so is the protection. Now Eve can put herself in the middle, and nobody will be told. For one look during the search, that is fine. In a program, never.

:::check
Two servers share the work, and one of them has an expired certificate. You test once. With what probability, in percent, do you *not* notice the fault?
You land on the good one in one of two cases.
$\frac12=50\%$.
50

:::exercise
The shop works in Chrome on your laptop. On the same laptop, `curl` says `unable to get local issuer certificate`. Which of the six questions do you look at first, and why?
Same computer, same network, same clock. What can Chrome do that curl cannot?
Question 5. Chrome can fetch a missing intermediate itself, curl usually cannot. So the server probably sends an incomplete chain. If the chain is complete, question 6 comes next: the two programs may use different trust stores.

## An error dictionary | errors | Từ điển lỗi | Standard

`NET::ERR_CERT_COMMON_NAME_INVALID`. That looks like an accident on the keyboard. In fact it says something simple: "The name is wrong." This lesson translates the messages into plain language. Come back here when you see one.

### The big four

**"The date is wrong."**
Chrome: `NET::ERR_CERT_DATE_INVALID`. OpenSSL: code 10 (expired) or 9 (not yet valid).
The certificate has expired, or your own clock is wrong. *Fix:* renew **and reload**, or set the clock.

**"The name is wrong."**
Chrome: `NET::ERR_CERT_COMMON_NAME_INVALID`. OpenSSL: code 62 (hostname mismatch).
The address is not in the SAN list. *Fix:* a certificate with the right names. Or the server picks the wrong one of several certificates.

**"I don't know who signed this."**
Chrome: `NET::ERR_CERT_AUTHORITY_INVALID`. OpenSSL: codes 18, 19 and 20.
The certificate is self-signed, or it comes from a private CA. *Fix:* a certificate from a public CA, or install the private root on this device.

**"The chain has a hole."**
Chrome: often no error at all. OpenSSL: code 21 (unable to verify the first certificate).
The intermediate is missing. *Fix:* serve `fullchain.pem`.

You can trigger all four yourself, without breaking anything, in the lab in [Chains and trust stores](#chains).

### The rarer ones

| Chrome says | It means | Fix |
|---|---|---|
| `ERR_CERT_REVOKED` | It has been [declared invalid](#revocation) | New key, new certificate |
| `ERR_CERT_WEAK_SIGNATURE_ALGORITHM` | Signed with an outdated method such as SHA-1 | Have it reissued |
| `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | Both sides found no common language | Allow TLS 1.2 and 1.3 |
| `ERR_SSL_PROTOCOL_ERROR` | That was not TLS at all | Usually the wrong port |
| `ERR_BAD_SSL_CLIENT_AUTH_CERT` | The server rejects *your* certificate | See [mutual TLS](#mutual) |

### One mistake, seven messages

Bob forgets the intermediate. This is what the different programs say:

| Program | Message |
|---|---|
| curl, Git | `unable to get local issuer certificate` |
| Python | `CERTIFICATE_VERIFY_FAILED` |
| Node.js | `UNABLE_TO_VERIFY_LEAF_SIGNATURE` |
| Java | `PKIX path building failed` |
| Go | `x509: certificate signed by unknown authority` |
| .NET | `PartialChain` |

They all mean: "I cannot find a way from this certificate to a root I trust." There are two possible reasons for that. Either the *middle* is missing (the server's fault), or the *end* is missing (your trust store does not know the root). The message alone does not distinguish between them. You have to look at what the server sends.

### The clock trap

The times in a certificate are in **UTC**, world time. If it says "valid until 23:59 on 5 June", then in Melbourne, 10 hours ahead in winter, it stops at 9:59 a.m. on 6 June. Not at midnight, but during the first meeting.

It also happens the other way round. A brand-new certificate is "not yet valid" for a device whose clock is slow. Many CAs therefore set the start one hour into the past.

The rule itself is simple. With all three times in UTC, this must be true:

$$\text{notBefore}\le\text{now}\le\text{notAfter}$$

:::check
OpenSSL reports `Verify return code: 10`. What is wrong with the certificate? One word is enough.
Look at the first of the big four.
It has expired.
expired|expiry|date

:::exercise
Bob has renewed his certificate. Everything works, except for one old Java program: `PKIX path building failed`. The new certificate comes from a new root. What is going on?
Which trust store does Java use?
Java has its own list. The old Java version does not know the new root. Bob updates Java, or adds the root with `keytool`. The server is fine. That is why it works for everyone else.

## Reading a server from the command line | commands | Đọc máy chủ từ dòng lệnh | Standard

A browser says "not secure" and little else. With one command, you can see what the server really sends. This lesson shows how to read the answer. You need a terminal with OpenSSL. On Linux and macOS it is there already, on Windows it comes with Git.

### The most important command

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null
```

Word by word:

- `s_client`: behave like a browser that visits a server.
- `-connect example.com:443`: go to this computer. 443 is the door for HTTPS.
- `-servername example.com`: say which website you want. Without it, you may get the [certificate of a neighbour](#tls).
- `</dev/null`: do not wait for me to type anything.

The answer is long. This is the important part, here from a small test server:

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

Read it from top to bottom like a family tree:

- Number 0 belongs to `localhost` and was signed by `Lab Intermediate CA`.
- Number 1 *is* `Lab Intermediate CA` and was signed by `Lab Root CA`.
- The root itself is not in the list. That is correct, since the visitor has it already.
- `a:` shows the kind of key: an elliptic curve with 384 bits.

:::warning Code 0 does not check the name
Without `-verify_hostname example.com`, `s_client` only checks the chain. You could get a perfect chain for a completely different website, and it would still say `0 (ok)`.

### Only the essentials

If you want just the name, the issuer, the dates and the SAN list, send the answer on to a second command:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

### For special situations

```bash
# A mail server or a database, which only switch to TLS after a greeting
openssl s_client -connect mail.example.com:587 -starttls smtp </dev/null
openssl s_client -connect db.example.com:5432 -starttls postgres </dev/null

# Test a new server before the DNS points to it
curl -v --resolve example.com:443:203.0.113.7 https://example.com/
```

### Reading a file

```bash
openssl x509 -in cert.pem -noout -text
openssl req -in request.csr -noout -text -verify
openssl pkcs12 -in site.pfx -info -nokeys
openssl storeutl -noout -text -certs fullchain.pem | grep -E 'Subject:|Issuer:'
```

The four lines read a certificate, an [application](#issuing), a PFX (without showing the key) and a file with several certificates. The last one matters: `openssl x509` shows only the **first** certificate of a file. If you look at `fullchain.pem` that way, you do not see whether the intermediate is in there.

### Without OpenSSL

On Windows, PowerShell lists the installed certificates with their expiry dates:

```powershell
Get-ChildItem Cert:\LocalMachine\My | Select-Object Subject, NotAfter, Thumbprint
```

For websites that are open to the public, the free SSL Labs test on the internet gives a detailed report.

### Let a program look every day

Best of all is not to be surprised. This program calculates how many days are left:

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

Call `check("shop.example.com")` once a day and raise the alarm if less than a quarter of the lifetime $T$ is left, $r<\frac T4$. By then, the automatic renewal should have happened long ago. If the alarm rings, it has failed.

:::check
Many websites share one server. Which option of `s_client` tells it which one you want?
It is in the first command.
`-servername`. It sends the name along (SNI).
-servername|servername

:::exercise
You call `openssl s_client -connect 203.0.113.7:443` and see the certificate of a company you do not know. In the browser, everything is right. Is the server set up wrongly?
What did you not tell the server?
Probably not. You only gave an address, not a name. Then the server shows its default certificate. With `-servername www.example.com` you see the right one.

## Problems by platform | platforms | Vấn đề theo nền tảng | Established

"It works on my computer." With certificates, that is often true and still no help, because every system has its own rules. This lesson collects the traps that cost people the most time. Read the parts that concern you.

### In the office: somebody opens the letters

At home, everything works. In the office, Git, Python and Docker suddenly complain about unknown issuers. The browser does not.

The reason: many companies look into encrypted traffic to find malware. A company computer sits in the middle, exactly like [Eve in the café](#keyexchange), but with permission. For each website, it issues a certificate of its own, signed by the company's CA. The browser trusts it because the IT department has installed the root. Git and Python have their own lists and know nothing about it.

You recognise it by the **issuer**. If the certificate of `github.com` was issued by your employer, that is it. Ask the IT department for the root and tell your tools:

| Tool | Setting |
|---|---|
| Git | `git config --global http.sslCAInfo company-root.pem` |
| pip | `pip config set global.cert company-root.pem` |
| Python `requests` | `REQUESTS_CA_BUNDLE=company-root.pem` |
| Node.js, npm | `NODE_EXTRA_CA_CERTS=company-root.pem` |
| Java | Import with `keytool` |

### In a container: an empty passport office

A tiny container image contains only the most necessary things. The list of roots is often not among them. Then *every* HTTPS connection fails, even to Google. The solution is one package: `ca-certificates`.

### On the phone

Android apps ignore roots that you have installed yourself, unless the app expressly allows them. On the iPhone, installing is not enough. You also have to switch on trust under Settings, General, About, Certificate Trust Settings.

### Behind a CDN

If a provider such as Cloudflare stands in front of your server, there are [two connections and two certificates](#proxy). Error 526 there means that the *second* certificate, the one on your own server, is invalid. The visitor sees nothing of it, only the error page.

### `localhost` and internal names

No public CA issues certificates for `localhost` or `server1`. For development, the tool `mkcert` creates a small CA of your own and installs its root on your computer. In a company, you use a private CA or real names with [DNS-01](#issuing).

### Two well-meant protections that lock you out

**Pinning.** An app accepts only one particular key. That sounds very secure. But when the server gets a new key, the app stops working, and nothing on the server can help. You have to wait until all users have updated the app. If you must do it, put in spare keys. If each is lost with probability $p$, then with one spare both are lost with only $p^2$.

**HSTS.** A website tells the browser: "Only ever visit me with HTTPS." If the certificate is then broken, the button "Proceed anyway" is missing. That is not a fault. It is supposed to be like that.

:::check
In a tiny Debian container, no HTTPS address works at all. Which package is probably missing?
It contains the list of roots.
`ca-certificates`.
ca-certificates

:::exercise
In the office, `git clone` fails with an issuer error. A colleague says: "Just type `git config --global http.sslVerify false`." Why is that a bad idea, and what do you do instead?
Who could then put themselves in the middle?
From then on, Git accepts any certificate, also in the café. Eve could slip you manipulated program code, and you would run it. Better: look at who issued the certificate that Git sees. If it is the company, get the root from the IT department and set `http.sslCAInfo`.

## Certificate clinic: four failed connections | clinic | Phòng thực hành chứng chỉ với bốn ca lỗi | Established

Now it is your turn. Four tickets are waiting, and all of them say the same: "The certificate is invalid." That is what tickets are like. You get the evidence and make the diagnosis.

### What is normal here

In all four cases, the client wants to go to `api.example.test`. Today is **15 June 2026**. The healthy chain looks like this:

$$L\to I\to R$$

**L** is the certificate of the server (leaf), **I** the intermediate, **R** the root. **Z** is some other root that has nothing to do with it. The client has no intermediates stored and does not fetch any.

Each case has exactly **one** fault. For each line of the evidence, ask: is this as it should be?

- **SAN**: is `api.example.test` in it?
- **notAfter**: is that after 15 June 2026?
- **Sent**: are both L and I there?
- **Trusted roots**: is R there?

```lab
clinic
```

Decide before you open the menu. If you are wrong, the lab tells you, and nothing breaks.

### The two that look alike

Cases 1 and 3 give almost the same error message: "issuer unknown". The causes are opposite.

- In case 1, the *server* made a mistake. It did not send the intermediate. You repair the server.
- In case 3, the server did everything right. The *client* does not know the root. You repair the client, provided the root really is the one it should trust.

What if somebody suggests: "Then let the server simply send the root as well"? That does not help. A root that a stranger brings along proves nothing. Otherwise Eve could bring hers.

### Closing a ticket

"Works again" is not enough. Check from the *same* client that had the problem, with all checks switched on. Then write down: which name, which serial number, which chain, valid until when. If three servers each serve two names, you have to look $3\cdot2=6$ times.

:::check
In which case is the chain complete, but the client does not trust the root?
Which client only trusts Z?
Case 3.
3

:::exercise
A website works in the browser but not in a Java program. A colleague wants to import the website's *leaf* certificate into the Java trust store. "Then it works at once!" That is even true. Why is it still a bad idea?
What happens at the next renewal?
It works until the certificate is renewed, perhaps in 60 days. Then it fails again, and nobody remembers why. Moreover, the real cause stays: a missing intermediate or an unknown root. Better: find out which of the two it is and repair that.

## Practice: run your own CA | ownca | Thực hành: tự lập một CA | Standard

You understand certificates best when you have made some yourself. In the next half hour, you will be everybody at once: the root in the vault, the intermediate, Bob with his server, and Alice with her browser. All of it on your own computer.

You need a terminal with Bash, OpenSSL 3 and curl. Everything happens in one new folder called `lab`. The keys are for practice only: do not install the root anywhere, and never use the keys for anything real.

### Step 1: a root

Here is the authority that everybody trusts. First a private key, then a certificate that signs itself. `CA:TRUE` means: this one may sign others.

```bash
umask 077
mkdir lab && cd lab
openssl ecparam -name secp384r1 -genkey -noout -out root.key
openssl req -x509 -new -key root.key -sha384 -days 3650 -subj "/CN=Lab Root CA" \
  -addext "basicConstraints=critical,CA:TRUE" \
  -addext "keyUsage=critical,keyCertSign,cRLSign" -out root.crt
```

You now have `root.key` (top secret) and `root.crt` (for everyone).

### Step 2: an intermediate

The intermediate makes its own key and writes an [application](#issuing), a CSR. The root signs it. The file `inter.ext` contains the [fine print](#xfields): it may sign, but `pathlen:0` says that below it, there may be no further CA.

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

### Step 3: a certificate for the server

The same again, one level lower. Now `CA:FALSE`, because a server must not sign for others. In the SAN list are the names: `localhost` and the address `127.0.0.1`, that is, your own computer.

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

If the last line says `server.crt: OK`, your chain is complete.

### Step 4: start a server and visit it

Now you are Bob. This command starts a small web server. It will keep running, so leave this window open.

```bash
openssl s_server -accept 127.0.0.1:8443 -cert server.crt -key server.key -cert_chain inter.crt -www
```

And now you are Alice. Open a second window and go to the same folder. Both commands are told: trust this root, only this once.

```bash
curl --noproxy '*' --resolve localhost:8443:127.0.0.1 --cacert root.crt https://localhost:8443/
openssl s_client -connect 127.0.0.1:8443 -servername localhost -CAfile root.crt \
  -verify_hostname localhost -verify_return_error -brief </dev/null
```

`Verification: OK`? Congratulations. You have just run through everything in the last stage: chain, name, date, signature.

### Step 5: break it on purpose

Three checks. Before you press Enter, predict what will happen.

```bash
openssl verify -CAfile root.crt server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname other.test server.crt
openssl verify -CAfile root.crt -untrusted inter.crt -verify_hostname localhost -purpose sslserver server.crt
```

1. No intermediate: the way to the root is missing. Error.
2. Wrong name: the chain is fine, but the certificate is not for `other.test`. Error.
3. Everything is right: `server.crt: OK`.

Compare the messages with the [error dictionary](#errors). Next time you see them at work, you will recognise them.

### Tidy up

Stop the server with Ctrl+C. If you want, keep the folder for the [experiment with the new key exchange](#mlkem). After that, delete it.

:::check
The intermediate has `pathlen:0`. May it have another CA below it? Answer yes or no. (The number counts the CAs that may still follow, $0$ here.)
How many may still follow?
No. The browser would reject such a chain.
no

:::exercise
Imagine that in step 3 it had said `CA:TRUE` by mistake. What could Bob do then? And what would still stop him in this chain?
Think of what the intermediate does in step 2.
He could sign certificates for any name, for example for a bank. But the intermediate has `pathlen:0`: no CA may come after it. Browsers would reject a bank certificate signed by Bob. That is why there are two locks and not just one.
