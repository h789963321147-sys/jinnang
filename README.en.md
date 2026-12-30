<h1 align="center">錦囊</h1>

<p align="center"><b>Jinnang</b> (<i>The Brocade Pouch</i>): a classical Chinese poetry game with 93,418 poems to play against.</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/jinnang/"><img alt="Play" src="https://img.shields.io/badge/play-in%20your%20browser-b3263e?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/jinnang/actions/workflows/test.yml"><img alt="tests" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/jinnang/test.yml?branch=main&style=flat-square&label=tests"></a>
  <img alt="93,418 poems" src="https://img.shields.io/badge/poems-93418-2f6b4f?style=flat-square">
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-no%20framework-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="last commit" src="https://img.shields.io/github/last-commit/h789963321147-sys/jinnang?style=flat-square&label=last%20commit">
</p>

<p align="center"><a href="README.md">繁體中文</a> ｜ <a href="README.zh-CN.md">简体中文</a> ｜ English</p>

<p align="center"><a href="https://h789963321147-sys.github.io/jinnang/"><img alt="Title screen" src=".github/images/cover.jpg" width="820"></a></p>

The Tang poet Li He carried a pouch on his donkey rides and dropped every good line he thought of into it. This game gives you one of your own.

The game is in Chinese (Traditional and Simplified).

## Play

Open <https://h789963321147-sys.github.io/jinnang/> on a phone or a computer. There is nothing to install and no account.

<table>
  <tr>
    <td><img alt="Write: tones, rhymes and lines the ancients already used" src=".github/images/write.jpg"></td>
    <td><img alt="Flying flowers: you give a line, the computer answers" src=".github/images/fly.jpg"></td>
  </tr>
  <tr>
    <td align="center">Write: tones, rhymes and lines the ancients already used</td>
    <td align="center">Flying flowers: you give a line, the computer answers</td>
  </tr>
</table>

- **Couplets**: rebuild the second line of a couplet from word slips and compare it with the original.
- **Write**: fill in a poem from suggested words, or write freely. The game marks tonal metre and rhyme, and finds earlier poems that share your lines.
- **Flying flowers** (飛花令): take turns quoting lines that contain a given character. The computer checks that each one is real.
- **Pouch**: keep the lines you like.

The corpus holds about five million characters, from the _Classic of Poetry_ to the Song dynasty.

## Development

```bash
git clone https://github.com/h789963321147-sys/jinnang.git
cd jinnang
python3 -m http.server -d docs      # open http://localhost:8000
```

There is no build step. Edit a file and reload.

```
jinnang/
├── docs/                   the website, served by GitHub Pages
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── puzzle.js       couplets
│   │   ├── write.js        writing, free form
│   │   ├── write-easy.js   writing, guided
│   │   ├── fly.js          flying flowers
│   │   ├── bag.js          saved lines
│   │   ├── metre.js        tones and rhymes
│   │   ├── corpus.js       searching the poems
│   │   ├── loader.js       downloads and verifies the poems
│   │   ├── inflate.js      decompression for older browsers
│   │   ├── art.js          title artwork
│   │   ├── app.js          saves, Simplified display, tabs
│   │   ├── main.js         start-up
│   │   └── tables.js       puzzles and tone tables (generated)
│   ├── data/               compressed poems
│   └── fonts/
├── data/picks.txt          couplet puzzles, one per line
├── tools/
│   ├── build.py            bundles everything into one offline file
│   ├── font.py             rebuilds the font subset
│   └── data/               rebuilds the corpus from source data
├── tests/                  automated browser tests
└── requirements.txt        packages used by the tests and tools
```

The tools need **Python 3.11 or later** (tested with 3.13). `build.py` uses the standard library only.

```bash
pip install -r requirements.txt     # test and data tools
playwright install chromium         # browser for the tests
pytest                              # metre, corpus, every game mode and security
python tools/build.py               # writes dist/jinnang.html, a single offline file (15 MB)
```

In VS Code, install the recommended extensions when prompted. <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> then formats any file the same way.

## Privacy and security

Nothing is collected, and your poems stay in your browser. The Content-Security-Policy only allows the site's own scripts and blocks outside connections. Each part of the corpus is checked against its SHA-256 fingerprint before it is loaded.

## License

Written by **紫蓮樺**. Code is released under the [MIT License](LICENSE). Poems come from [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry) and the typeface is [Zhuque Fangsong](https://github.com/TrionesType/zhuque). See [THIRD_PARTY.md](THIRD_PARTY.md) for all licenses.
