# Cryptography and certificates

An interactive course that starts with primes, remainders and classical ciphers and ends at post-quantum certificates. It has 95 lectures in English and Vietnamese in 14 stages, with diagrams, 58 interactive experiments across the reader, runnable code, checks and exercises.

Read it at <https://thanhan910.github.io/course-encryption/>.

| Stages | Topic |
| --- | --- |
| 1 to 3 | Primes, modular arithmetic, classical ciphers, bytes and algebra |
| 4 | Keys, trust and choosing cryptographic tools |
| 5 to 7 | Probability and security, symmetric and public-key cryptography |
| 8 | What the machine does |
| 9 and 10 | Certificates and how to troubleshoot them |
| 11 | The wider family of encryption |
| 12 to 14 | Quantum computing, post-quantum cryptography, what to do now |

Choose one of eight routes in the course map. The full course, certificates and TLS, troubleshooting, modern encryption, inside the computer, classical ciphers, quantum foundations and post-quantum migration each have their own sequence. Progress is shared and saved locally. Preview a route before opening it. Scroll down for the topic graph and stage table. Route definitions and recommended prior reading live in `src/paths.js`.

The code in the lectures is for learning. Do not protect real data with it.

## Reference and practical work

The [reference library](https://thanhan910.github.io/course-encryption/#library) has 100 English and Vietnamese entries in ten categories. Search by standard, name or alias. The [practical labs](https://thanhan910.github.io/course-encryption/#labs) include eight guided cases and a selection of interactive experiments. These pages have stable fragment URLs, bookmarks, reading positions and notes. Their completion never changes the denominator of the 95-lecture course.

Each line of `reference/catalog.txt` has eight pipe-separated fields. They are the title (optionally followed by a Vietnamese title), searchable aliases, source identifier, related lecture ID, English and Vietnamese explanations, and English and Vietnamese examples. `reference/build.js` expands source identifiers to links. Longer entries and lab walkthroughs live in `reference/guides.md`. Each pairs two editions separated by a line containing three hyphens. `src/catalog.js` handles navigation, filtering and lab controls. The existing build embeds these resources for offline reading.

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

### How a lecture teaches

Write for someone who has read only the earlier lectures.

1. Open with a problem the reader can picture. Most come from one story: Alice buys a book from Bob's shop on café Wi-Fi that Eve controls.
2. Work the problem by hand with small numbers and show every step.
3. Only then name the idea, define it and introduce its symbol. Say how to read the symbol aloud.
4. Before or after each experiment, say what to change and what to look for.
5. Explain why it works, first in words, then in a short proof if one helps.
6. Do not use a term before it is explained. If a later topic must be mentioned, say in plain words what it is and link to it.
7. Many people read on a phone. Prefer tables with at most three text columns, `flowchart TD` diagrams and one short formula per line.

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
