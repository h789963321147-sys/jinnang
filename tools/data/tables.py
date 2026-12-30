"""把 small.json（題目、平仄表、簡繁對照）包成網頁讀得到的 docs/js/tables.js。"""

import sys
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[2] / "docs" / "js" / "tables.js"
NOTE = "// 題目、平仄表和簡繁對照，由 tools/data 產生，不要直接改\n"

table = Path(sys.argv[1]).read_text(encoding="utf-8").strip()
OUTPUT.write_text(f"{NOTE}const SM = {table};\n", encoding="utf-8", newline="\n")
