// ---------- 錦囊：收藏的句子 ----------
function drawBag() {
  $('#bagb').innerHTML = ME.kept.length
    ? `<div class="acts"><button id="cp">全部複製</button></div><div class="kept">${ME.kept.map((k, i) => `<article style="${st(k.me ? 3 : i * 3 + 1)}"><p>${esc(k.text).replace(/。(?=.)/g, '。<br>')}</p><small>${esc(k.by)}</small><button data-i="${i}" aria-label="丟掉這張">丟掉</button></article>`).join('')}</div>`
    : '<p class="lead">錦囊還是空的。拼句時看到喜歡的，或是自己寫了一首，都可以丟進來。</p>';
  if ($('#cp')) {
    $('#cp').onclick = (e) =>
      navigator.clipboard.writeText(ME.kept.map((k) => k.text + '　' + k.by).join('\n')).then(
        () => (e.target.textContent = '複製好了'),
        () => (e.target.textContent = '這裡不能複製'),
      );
  }
  $$('.kept button').forEach(
    (b) =>
      (b.onclick = () => {
        ME.kept.splice(+b.dataset.i, 1);
        save();
        drawBag();
      }),
  );
}
