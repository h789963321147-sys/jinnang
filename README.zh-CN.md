<h1 align="center">錦囊</h1>

<p align="center">和古人一起写诗的小游戏，里面有九万首诗词陪你。</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/jinnang/"><img alt="直接玩" src="https://img.shields.io/badge/%E7%9B%B4%E6%8E%A5%E7%8E%A9-%E6%89%93%E5%BC%80%E7%BD%91%E9%A1%B5%E5%B0%B1%E5%A5%BD-b3263e?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/jinnang/actions/workflows/test.yml"><img alt="测试" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/jinnang/test.yml?branch=main&style=flat-square&label=%E6%B5%8B%E8%AF%95"></a>
  <img alt="93,418 首诗词" src="https://img.shields.io/badge/%E8%AF%97%E8%AF%8D-93418-2f6b4f?style=flat-square">
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-%E6%B2%A1%E6%9C%89%E7%94%A8%E6%A1%86%E6%9E%B6-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="最近更新" src="https://img.shields.io/github/last-commit/h789963321147-sys/jinnang?style=flat-square&label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0">
</p>

<p align="center"><a href="README.md">繁體中文</a> ｜ 简体中文 ｜ <a href="README.en.md">English</a></p>

<p align="center"><a href="https://h789963321147-sys.github.io/jinnang/"><img alt="锦囊首页" src=".github/images/cover.jpg" width="820"></a></p>

## 怎么玩

打开 <https://h789963321147-sys.github.io/jinnang/>，手机和电脑都可以，不用登录也不用安装。浏览器语言是简体中文时会自动显示简体，页面最下面也有切换按钮。直接输入简体字就可以，平仄、押韵和飞花令都认得。

<table>
  <tr>
    <td><img alt="写诗：标出平仄、押韵，找出古人写过的句子" src=".github/images/write.jpg"></td>
    <td><img alt="飞花令：你说一句，电脑回你一句" src=".github/images/fly.jpg"></td>
  </tr>
  <tr>
    <td align="center">写诗：标出平仄、押韵，找出古人写过的句子</td>
    <td align="center">飞花令：你说一句，电脑回你一句</td>
  </tr>
</table>

- **拼句**：把打散的词拼回一副对句，看和古人重合多少。
- **写诗**：简单模式选词填格子，难的模式自己写。
- **飞花令**：轮流说出含有某个字的诗句，电脑会查是不是真的古诗。也可以和朋友玩，让电脑当裁判。
- **锦囊**：收藏喜欢的句子。

诗库约五百万字：全唐诗、宋词、较有名的宋诗，加上诗经、楚辞到六朝。

> [!NOTE]
> iPhone 和 iPad 点开别人发来的网页文件只会看到预览，不能玩，请直接打开网址。

## 自己改

```bash
git clone https://github.com/h789963321147-sys/jinnang.git
cd jinnang
python3 -m http.server -d docs      # 打开 http://localhost:8000
```

改完存盘、刷新就看得到，不用先构建。

### 项目结构

```
jinnang/
├── docs/                   网站本体，GitHub Pages 直接读这里
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── puzzle.js       拼句
│   │   ├── write.js        写诗，自己写
│   │   ├── write-easy.js   写诗，选词填格子
│   │   ├── fly.js          飞花令
│   │   ├── bag.js          收藏的句子
│   │   ├── metre.js        平仄和押韵
│   │   ├── corpus.js       诗库的搜索和比对
│   │   ├── loader.js       下载诗库、核对指纹
│   │   ├── inflate.js      给旧浏览器用的解压缩
│   │   ├── art.js          首页的图
│   │   ├── app.js          存档、简体显示、换标签页
│   │   ├── main.js         启动
│   │   └── tables.js       题目和平仄表（程序生成）
│   ├── data/               压缩过的诗库
│   └── fonts/
├── data/picks.txt          拼句的题目，一行一题
├── tools/
│   ├── build.py            打包成一个文件，离线也能玩
│   ├── font.py             重做字体
│   └── data/               从原始数据重做诗库（平时用不到）
├── tests/                  用浏览器自动检查
└── requirements.txt        测试和工具用到的包
```

### 工具

需要 **Python 3.11 以上**（用 3.13 测试过）。只运行 `build.py` 的话不用装包。

```bash
pip install -r requirements.txt     # 安装依赖
playwright install chromium         # 测试用的浏览器
pytest                              # 检查平仄、诗库、每个玩法和防护
python tools/build.py               # 生成 dist/jinnang.html，单一文件，约 15 MB
```

## 安全

没有账号，没有后台，不收集数据，你写的诗只存在自己的浏览器里。Content-Security-Policy 只允许运行网站自己的程序；诗库会核对 SHA-256 指纹，被换掉就不会加载。

## 作者与许可

作者：**紫蓮樺**

代码以 [MIT](LICENSE) 许可公开，可以自由使用、修改，请保留作者名字。诗词来自 [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry)，字体是[朱雀仿宋](https://github.com/TrionesType/zhuque)，各项许可见 [THIRD_PARTY.md](THIRD_PARTY.md)。
