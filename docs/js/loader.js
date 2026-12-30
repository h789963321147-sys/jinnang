// ---------- 下載詩庫 ----------
// 每一份都附上指紋，內容被換掉的話瀏覽器就不收。這兩個數字由 tools/data/split.py 更新
const POEM_FILES = [
  ['data/poems1.txt', 'sha256-6Qpyjsjew3hZ2so8kKFnbmptvnEL3+cMpFeE1558mfM='],
  ['data/poems2.txt', 'sha256-xVz20uK+Ort/EWHvYOVvEdbqr1/X4nY2ih4jcsJUp28='],
  ['data/poems3.txt', 'sha256-tBE55A7M18ipgwl7P60A7bJSUFbozxWc6VS8cm6EWBc='],
  ['data/poems4.txt', 'sha256-98UxEhbUXEGOyslw7dx1x01FO4K2A4yNdjkbd//EDQU='],
];
const POEM_BYTES = 11213723;

/** 四份同時下載，合起來解開。連線斷掉的那一份會自己重抓，最多四次 */
async function getBig(onProgress) {
  let loaded = 0;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const download = async (url, fingerprint, attempt = 0) => {
    let received = 0;
    try {
      const response = await fetch(url, { integrity: fingerprint });
      if (!response.ok) {
        throw new Error(`${url} ${response.status}`);
      }
      const reader = response.body.getReader();
      const chunks = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        chunks.push(value);
        received += value.length;
        loaded += value.length;
        onProgress(Math.min(99, Math.round((loaded / POEM_BYTES) * 100)));
      }
      return new Blob(chunks).text();
    } catch (error) {
      loaded -= received;
      if (attempt === 3) {
        throw error;
      }
      await wait(800 * (attempt + 1));
      return download(url, fingerprint, attempt + 1);
    }
  };

  const parts = await Promise.all(POEM_FILES.map(([url, mark]) => download(url, mark)));
  return JSON.parse(parts.join(''));
}
