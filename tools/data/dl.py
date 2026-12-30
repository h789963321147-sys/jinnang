# 從 GitHub 抓一個公開檔案
import subprocess
import urllib.parse
import os
import sys


def get(repo, path, out=None):
    out = out or path.replace("/", "__")
    u = f"https://raw.githubusercontent.com/{repo}/master/" + urllib.parse.quote(path)
    c = subprocess.run(
        ["curl", "-sS", "-m", "90", "-o", out + ".part", "-w", "%{http_code}", u],
        capture_output=True,
        text=True,
    ).stdout
    if c == "200":
        os.replace(out + ".part", out)
        return os.path.getsize(out)
    os.path.exists(out + ".part") and os.remove(out + ".part")
    return c
