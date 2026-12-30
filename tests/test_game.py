"""用真的瀏覽器檢查遊戲。

    pip install -r requirements.txt
    playwright install chromium
    pytest

已經裝了 Chrome 的話可以直接用它：CHROME=/usr/bin/google-chrome pytest
"""

import functools
import http.server
import itertools
import json
import os
import shutil
import sys
import threading
from pathlib import Path

import pytest
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

LOADING = 90_000  # 解開九萬首詩最多等多久（毫秒）
HACK = '<img src=x onerror="window.HACK=1"><script>window.HACK=1</script>'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(folder):
    handler = functools.partial(QuietHandler, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/"


@pytest.fixture(scope="session")
def site():
    """在本機開一個網站，內容就是 docs/。"""
    return serve(ROOT / "docs")


@pytest.fixture(scope="session")
def offline(tmp_path_factory):
    """單一檔案版。"""
    path = tmp_path_factory.mktemp("dist") / "jinnang.html"
    path.write_text(build.build(), encoding="utf-8")
    return path.as_uri()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(
            executable_path=os.environ.get("CHROME"), args=["--no-sandbox"]
        )
        yield chrome
        chrome.close()


@pytest.fixture
def open_page(browser, site):
    """打開遊戲，等詩庫載完。測試結束時，只要網頁報過錯就算失敗。"""
    contexts, errors, requests = [], [], []

    def open_(url=None, save=None, script=None, locale="zh-TW", **options):
        context = browser.new_context(locale=locale, **options)
        contexts.append(context)
        if script:
            context.add_init_script(script)
        if save is not None:
            context.add_init_script(
                "if(!sessionStorage.ready){sessionStorage.ready=1;"
                f"localStorage.setItem('jinnang',{json.dumps(save)})}}"
            )
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: requests.append(r.url))
        page.goto(url or site)
        expect(page.locator("#load")).to_have_text("", timeout=LOADING)
        return page

    open_.errors, open_.requests = errors, requests
    yield open_
    for context in contexts:
        context.close()
    assert not errors


# ---------- 平仄、押韻、題目 ----------


def test_every_puzzle_is_regular(open_page):
    broken = open_page().evaluate(
        "SM.pz.filter((p) => metre([p[0], p[1].replace(/\\//g, '')]).sum > 0).map((p) => p[0])"
    )
    assert broken == []


def test_easy_mode_always_gives_regular_poems(open_page):
    finished, broken = open_page().evaluate("""() => {
        let finished = 0;
        const broken = [];
        for (let round = 0; round < 40; round++) {
            ezNew(round % 2 ? 7 : 5);
            for (let n = 0; n < 30 && EZ.rows.some((r) => r.s.some((s) => !s.w)); n++) {
                const words = ezWords(...EZ.act).slice(0, 14);
                if (!words.length) break;
                ezPut(words[Math.floor(Math.random() * words.length)]);
            }
            const lines = ezText();
            if (lines.some((line) => line.length !== EZ.n)) continue;
            finished++;
            const { bad, dup } = rhyme(lines);
            if (metre(lines).sum || bad.length || dup.length) broken.push(lines.join('，'));
        }
        return [finished, broken];
    }""")
    assert finished > 36
    assert broken == []


@pytest.mark.parametrize(
    ("traditional", "simplified"),
    [
        ("城闕輔三秦", "城阙辅三秦"),
        ("風煙望五津", "风烟望五津"),
        ("舉頭望明月", "举头望明月"),
        ("兩個黃鸝鳴翠柳", "两个黄鹂鸣翠柳"),
        ("一行白鷺上青天", "一行白鹭上青天"),
    ],
)
def test_simplified_input(open_page, traditional, simplified):
    look_up = "(line) => [metre([line]).sum, find(line)]"
    page = open_page()
    assert page.evaluate(look_up, traditional) == page.evaluate(look_up, simplified)


# ---------- 用點的玩一輪 ----------


def test_play_every_mode(open_page, offline):
    page = open_page(offline, locale="zh-CN")
    assert "写诗" in page.inner_text("nav"), "簡體中文的瀏覽器應該自動用簡體"

    for _ in range(3):  # 拼句：挑字數剛好湊滿的詩箋
        sizes = [len(tile.query_selector_all("span")) for tile in page.query_selector_all(".tile")]
        blank = len(page.query_selector_all(".slip.blank span"))
        choices = itertools.chain.from_iterable(
            itertools.combinations(range(len(sizes)), n) for n in range(1, 8)
        )
        for i in next(c for c in choices if sum(sizes[i] for i in c) == blank):
            page.click(f'.tile[data-i="{i}"]')
        page.click("#open")
        page.click("#next")

    page.click("nav [data-k=write]")  # 寫詩，簡單
    page.wait_for_selector(".slot")
    for _ in range(30):
        if page.query_selector("#zh"):
            break
        page.locator(".chip.w").first.click()
    page.click("#zh")
    assert len(page.input_value("#ta")) > 20, "寫好的詩要帶進自己寫的那格"

    page.fill("#ta", "千山鸟飞绝\n万径人踪灭")  # 寫詩，難
    expect(page.locator("main")).to_contain_text("柳宗元")

    page.click("nav [data-k=fly]")  # 飛花令
    page.click('[data-c="雲"]')
    page.fill("#fi", "黄河远上白云间")
    page.press("#fi", "Enter")
    expect(page.locator("main")).to_contain_text("王之涣")

    page.click("#hans")  # 改回繁體，重開要記得
    expect(page.locator("#load")).to_have_text("", timeout=LOADING)
    page.reload()
    expect(page.locator("nav")).to_contain_text("寫詩")


def test_phone_width(open_page):
    page = open_page(viewport={"width": 390, "height": 844})
    for mode in ("write", "fly", "bagp", "play"):
        page.click(f"nav [data-k={mode}]")
        assert page.evaluate("document.documentElement.scrollWidth") <= 390, mode


# ---------- 詩庫 ----------


def test_old_browser_unpacks_the_same_poems(open_page):
    fingerprint = """() => {
        let hash = 0;
        for (const text of [DB.D, DB.F])
            for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
        return [DB.D.length, hash];
    }"""
    old = open_page(script="delete window.DecompressionStream").evaluate(fingerprint)
    assert old == open_page().evaluate(fingerprint)


def test_replaced_poems_are_rejected(browser, tmp_path):
    shutil.copytree(ROOT / "docs", tmp_path / "site")
    with open(tmp_path / "site" / "data" / "poems2.txt", "r+b") as file:
        file.seek(-400, os.SEEK_END)
        file.write(b"AAAA")
    page = browser.new_page()
    page.goto(serve(tmp_path / "site"))
    expect(page.locator("#load")).to_contain_text("沒有載完", timeout=30_000)
    page.close()


# ---------- 防護 ----------


def test_stays_on_its_own_site(open_page, site, offline):
    open_page()
    assert all(url.startswith((site, "data:", "blob:")) for url in open_page.requests)
    open_page.requests.clear()
    open_page(offline)
    assert all(url.startswith(("file:", "data:")) for url in open_page.requests)


@pytest.mark.parametrize("version", ["網站版", "單一檔案版"])
def test_injected_code_never_runs(open_page, offline, version):
    save = {
        "kept": [{"text": HACK, "by": HACK, "me": 1}, 5, None, {"text": 9}],
        "seen": ["a", -1, 1e9, HACK],
        "best": {HACK: 9, "月": HACK},
        "draft": HACK, "lv": HACK, "sc": HACK,
    }  # fmt: skip
    page = open_page(offline if version == "單一檔案版" else None, save=json.dumps(save))
    for mode in ("bagp", "fly", "write"):
        page.click(f"nav [data-k={mode}]")
    page.click("#lv [data-l=hard]")
    page.fill("#ta", HACK)
    page.wait_for_timeout(900)
    page.click("nav [data-k=fly]")
    page.fill("#fi", HACK)
    page.press("#fi", "Enter")
    assert page.evaluate("window.HACK") is None
    assert page.query_selector("main img[src=x], main script") is None

    page.evaluate(
        "() => { const s = document.createElement('script');"
        "s.textContent = 'window.HACK = 2'; document.body.append(s); }"
    )
    assert page.evaluate("window.HACK") is None, "硬插進去的程式不能執行"
    assert page.evaluate("fetch('https://example.com/').then(() => 1, () => 0)") == 0
    open_page.errors.clear()  # 上面兩次被擋下，瀏覽器本來就會報錯


@pytest.mark.parametrize("save", ["null", "[]", '"x"', "{", '{"kept":{},"seen":5,"draft":{}}'])
def test_broken_save(open_page, save):
    assert open_page(save=save).is_visible("#play")


def test_message_when_scripts_are_off(browser, site):
    context = browser.new_context(java_script_enabled=False)
    page = context.new_page()
    page.goto(site)
    assert page.is_visible("#wait")
    context.close()
