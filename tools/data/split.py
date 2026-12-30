"""把詩庫切成四份放進 docs/data/，網頁可以同時下載；再把新的指紋寫進 docs/js/loader.js。"""

import base64
import hashlib
import re
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parents[2] / "docs"
PARTS = 4

text = Path(sys.argv[1]).read_text(encoding="utf-8")
size = -(-len(text) // PARTS)
rows, total = [], 0
for i in range(PARTS):
    name = f"data/poems{i + 1}.txt"
    data = text[i * size : (i + 1) * size].encode("utf-8")
    (DOCS / name).write_bytes(data)
    digest = base64.b64encode(hashlib.sha256(data).digest()).decode()
    rows.append(f"  ['{name}', 'sha256-{digest}'],\n")
    total += len(data)

loader = DOCS / "js" / "loader.js"
code = loader.read_text(encoding="utf-8")
code = re.sub(
    r"const POEM_FILES = \[\n.*?\];", f"const POEM_FILES = [\n{''.join(rows)}];", code, flags=re.S
)
code = re.sub(r"const POEM_BYTES = \d+;", f"const POEM_BYTES = {total};", code)
loader.write_text(code, encoding="utf-8", newline="\n")
print(f"{PARTS} 份，共 {total / 1e6:.1f} MB")
