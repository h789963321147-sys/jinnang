#!/usr/bin/env python3
"""把 docs/ 裡的網頁、樣式、程式、字型和詩庫包成一個檔案，離線也能玩。

用法：
    python3 tools/build.py              產生 dist/jinnang.html（約 15 MB）

平常不用跑：docs/ 本身就是網站。
"""

import base64
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"
OUTPUT = ROOT / "dist" / "jinnang.html"

# 離線版的詩庫直接放在網頁裡，不用下載
OFFLINE_LOADER = """
async function getBig() {
  const element = document.getElementById('big');
  const data = JSON.parse(element.textContent);
  element.remove();
  return data;
}
"""


def read(path):
    return path.read_text(encoding="utf-8")


def base64_of(path):
    return base64.b64encode(path.read_bytes()).decode()


def inline_css(path):
    """讀進樣式表，把裡面的 url('…') 換成 data: 網址。"""

    def embed(match):
        return "url(data:font/woff2;base64,%s)" % base64_of(path.parent / match.group(1))

    return re.sub(r"url\('([^')]+\.woff2)'\)", embed, read(path))


def license_notice():
    """授權全文。HTML 註解裡不能出現連續的減號，所以換成破折號。"""
    text = read(ROOT / "LICENSE") + "\n" + read(ROOT / "THIRD_PARTY.md")
    return "<!--\n錦囊\n\n" + re.sub("-{2,}", "—", text) + "\n-->\n"


def content_security_policy(script):
    """只准執行這一段程式，不准連到任何地方。"""
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    return (
        "default-src 'none'; "
        f"script-src 'sha256-{digest}'; "
        "style-src 'unsafe-inline'; font-src data:; img-src data:; "
        "base-uri 'none'; form-action 'none'"
    )


def build():
    html = read(SITE / "index.html")

    script_tag = re.compile(r' *<script src="([^"]+)"></script>\n')
    script = "\n" + "\n".join(
        OFFLINE_LOADER if src == "js/loader.js" else read(SITE / src)
        for src in script_tag.findall(html)
    )
    html = script_tag.sub("", html)

    icon = "data:image/svg+xml;base64," + base64_of(SITE / "favicon.svg")
    html = html.replace('href="favicon.svg"', f'href="{icon}"')
    html = re.sub(
        r' *<link rel="stylesheet" href="([^"]+)" />',
        lambda m: license_notice() + "<style>\n" + inline_css(SITE / m.group(1)) + "</style>",
        html,
    )
    html = re.sub(
        r'(http-equiv="Content-Security-Policy"\s+content=")[^"]*',
        lambda m: m.group(1) + content_security_policy(script),
        html,
    )

    poems = "".join(read(SITE / "data" / f"poems{i}.txt") for i in (1, 2, 3, 4))
    data = f'<script type="application/json" id="big">{poems}</script>'
    return html.replace("</body>", f"  {data}\n    <script>{script}</script>\n  </body>")


if __name__ == "__main__":
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(build(), encoding="utf-8", newline="\n")
    print(f"{OUTPUT.relative_to(ROOT)}　{OUTPUT.stat().st_size / 1e6:.1f} MB")
    print("SHA-256", hashlib.sha256(OUTPUT.read_bytes()).hexdigest())
