<h1 align="center">錦囊</h1>

<p align="center">和古人一起寫詩的小遊戲，裡面有九萬首詩詞陪你。<br>A classical Chinese poetry game with 93,418 poems to play against.</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/jinnang/"><img alt="直接玩" src="https://img.shields.io/badge/%E7%9B%B4%E6%8E%A5%E7%8E%A9-%E6%89%93%E9%96%8B%E7%B6%B2%E9%A0%81%E5%B0%B1%E5%A5%BD-b3263e?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/jinnang/actions/workflows/test.yml"><img alt="測試" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/jinnang/test.yml?branch=main&style=flat-square&label=%E6%B8%AC%E8%A9%A6"></a>
  <img alt="93,418 首詩詞" src="https://img.shields.io/badge/%E8%A9%A9%E8%A9%9E-93418-2f6b4f?style=flat-square">
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-%E6%B2%92%E6%9C%89%E7%94%A8%E6%A1%86%E6%9E%B6-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="最近更新" src="https://img.shields.io/github/last-commit/h789963321147-sys/jinnang?style=flat-square&label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0">
</p>

<p align="center">繁體中文 ｜ <a href="README.zh-CN.md">简体中文</a> ｜ <a href="README.en.md">English</a></p>

<p align="center"><a href="https://h789963321147-sys.github.io/jinnang/"><img alt="錦囊首頁" src=".github/images/cover.jpg" width="820"></a></p>

## 怎麼玩

打開 <https://h789963321147-sys.github.io/jinnang/>，手機和電腦都可以，不用登入也不用安裝。

<table>
  <tr>
    <td><img alt="寫詩：標出平仄、押韻，找出古人寫過的句子" src=".github/images/write.jpg"></td>
    <td><img alt="飛花令：你說一句，電腦回你一句" src=".github/images/fly.jpg"></td>
  </tr>
  <tr>
    <td align="center">寫詩：標出平仄、押韻，找出古人寫過的句子</td>
    <td align="center">飛花令：你說一句，電腦回你一句</td>
  </tr>
</table>

- **拼句**：把打散的詞拼回一副對句，看和古人重合多少。題目挑的是寫得好、但不在《唐詩三百首》和《千家詩》裡的句子。
- **寫詩**：簡單模式選詞填格子，難的模式自己寫。
- **飛花令**：輪流說出含有某個字的詩句，電腦會查是不是真的古詩。也可以和朋友玩，讓電腦當裁判。
- **錦囊**：收藏喜歡的句子。

詩庫約五百萬字：全唐詩、宋詞、較有名的宋詩，加上詩經、楚辭到六朝。

> [!NOTE]
> iPhone 和 iPad 點開別人傳來的網頁檔案只會看到預覽，不能玩，請直接開網址。

瀏覽器需要 Chrome 或 Edge 80 以上、Firefox 80 以上、Safari 14.1 以上。

## 自己改

```bash
git clone https://github.com/h789963321147-sys/jinnang.git
cd jinnang
python3 -m http.server -d docs      # 打開 http://localhost:8000
```

改完存檔、重新整理就看得到，不用先組合。

### 專案結構

```
jinnang/
├── docs/                   網站本體，GitHub Pages 直接讀這裡
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── puzzle.js       拼句
│   │   ├── write.js        寫詩，自己寫
│   │   ├── write-easy.js   寫詩，選詞填格子
│   │   ├── fly.js          飛花令
│   │   ├── bag.js          收藏的句子
│   │   ├── metre.js        平仄和押韻
│   │   ├── corpus.js       詩庫的搜尋和比對
│   │   ├── loader.js       下載詩庫、核對指紋
│   │   ├── inflate.js      給舊瀏覽器用的解壓縮
│   │   ├── art.js          首頁的圖
│   │   ├── app.js          存檔、簡體顯示、換分頁
│   │   ├── main.js         啟動
│   │   └── tables.js       題目和平仄表（程式產生）
│   ├── data/               壓縮過的詩庫
│   └── fonts/
├── data/picks.txt          拼句的題目，一行一題
├── tools/
│   ├── build.py            包成一個檔案，離線也能玩
│   ├── font.py             重做字型
│   └── data/               從原始資料重做詩庫（平常用不到）
├── tests/                  用瀏覽器自動檢查
└── requirements.txt        測試和工具用到的套件
```

### 工具

需要 **Python 3.11 以上**（用 3.13 測試過）。只跑 `build.py` 的話不用裝套件，其他的用到這些：

| 套件                                                                                            | 用在哪裡                     |
| ----------------------------------------------------------------------------------------------- | ---------------------------- |
| [pytest](https://pytest.org)、[playwright](https://playwright.dev/python/)                      | 測試                         |
| [opencc](https://github.com/yichen0831/opencc-python)                                           | 繁簡轉換，重做字型和詩庫時用 |
| [fonttools](https://github.com/fonttools/fonttools)、[brotli](https://github.com/google/brotli) | 重做字型                     |

```bash
pip install -r requirements.txt     # 安裝套件
playwright install chromium         # 測試用的瀏覽器
pytest                              # 檢查平仄、詩庫、每個玩法和防護
python tools/build.py               # 產生 dist/jinnang.html，單一檔案，約 15 MB
```

想加拼句的題目，改 `data/picks.txt` 以後跑 `sh tools/data/make_data.sh`。它需要 Node.js，會另外下載約 230 MB 的原始資料。

用 VS Code 的話，打開專案時照提示裝推薦的擴充功能，之後按 <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> 就會排好格式。

## 安全

- 沒有帳號、沒有後台、不收集資料。寫的詩和收藏只存在玩的人自己的瀏覽器。
- Content-Security-Policy 只准執行網站自己的程式，不准連到外面。離線版完全不能連線。
- 詩庫的每一份都核對 SHA-256 指紋，被換掉就不會載入。
- 讀回來的存檔會先檢查，格式不對的丟掉。

## 作者與授權

作者：**紫蓮樺**

程式碼用 [MIT](LICENSE) 授權，可以自由使用、修改、散布，請保留作者名字。詩詞來自 [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry)，字型是[朱雀仿宋](https://github.com/TrionesType/zhuque)，各項授權見 [THIRD_PARTY.md](THIRD_PARTY.md)。

發現詩句有錯字，或平仄判斷不對，歡迎開 [issue](https://github.com/h789963321147-sys/jinnang/issues)。
