# Cryptography and certificates

An interactive course that starts with bytes, keys and prime numbers and ends at post-quantum certificates. It has 89 short lectures in 14 stages, with diagrams, interactive experiments, runnable code, checks and exercises.

Read it at <https://thanhan910.github.io/course-encryption/>.

| Stages | Topic |
| --- | --- |
| 1 to 3 | Goals, bytes, trust, primes, modular arithmetic, algebra |
| 4 | Classical ciphers |
| 5 to 7 | Probability and security, symmetric and public-key cryptography |
| 8 | What the machine does |
| 9 and 10 | Certificates and how to troubleshoot them |
| 11 | The wider family of encryption |
| 12 to 14 | Quantum computing, post-quantum cryptography, what to do now |

Choose one of seven routes in the course map. The full course, certificates and TLS, troubleshooting, modern encryption, classical ciphers, quantum foundations and post-quantum migration each have their own sequence. Progress is shared and saved locally. Use the Stages and Topic map views to explore outside a route. Route definitions and recommended prior reading live in `src/paths.js`.

The code in the lectures is for learning. Do not protect real data with it.

## Run it

Install Node.js, then:

```sh
npm ci --ignore-scripts
npm start
```

On Windows you can open `Open lectures.cmd` instead.

## Edit a lecture

Lectures are Markdown files in `lectures/`. Each lecture starts with one line:

```
## Title | lecture-id | Vietnamese title | Level
```

Level is `Established`, `Proved here`, `Standard`, `Current` or `Open question`. Use `Current` for facts that change, such as certificate lifetimes, and update the check date when you verify them again.

Interactive experiments are in `src/labs.js`, with their Vietnamese text in `src/labs.vi.js`. The cryptography they use is in `src/crypto.js`.

The course exists in English (`lectures/`) and Vietnamese (`lectures/vi/`, same file names and ids). The EN/VI switch changes both the interface and the lectures. When you change one edition, change the other. The tests compare their formulas, experiments, diagrams and callouts.

## Test

```sh
npm test
npm run test:python
```

The second command runs every Python example in the lectures and compares its output.

## Publish

Every push to `main` tests, builds and publishes the site through GitHub Actions. The repository needs **Settings → Pages → Source: GitHub Actions** once.

`npm run build:site` writes the same site to `site/`. The page is one self-contained file and works offline.

## Credits

The reader and its design come from [math-atg](https://github.com/thanhan910/math-atg). Fonts and libraries keep their own licences, which are published with the site.
