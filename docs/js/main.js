// ---------- 啟動 ----------
if (ME.sc) {
  const at = ['placeholder', 'aria-label', 'title'];
  const go = (n) => {
    if (n.nodeType === 3) {
      const v = zh(n.data);
      if (v !== n.data) {
        n.data = v;
      }
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.nodeName)) {
      for (const a of at) {
        const v = n.getAttribute(a);
        if (v && zh(v) !== v) {
          n.setAttribute(a, zh(v));
        }
      }
      n.childNodes.forEach(go);
    }
  };
  document.documentElement.lang = 'zh-Hans';
  document.title = zh(document.title);
  go(document.body);
  const onto = new MutationObserver((l) =>
    l.forEach((m) => (m.type === 'characterData' ? go(m.target) : m.addedNodes.forEach(go))),
  );
  onto.observe(document.body, { childList: true, subtree: true, characterData: true });
}
$('#hans').textContent = ME.sc ? '改用繁體' : '简体';
$('#hans').onclick = () => {
  ME.sc = !ME.sc;
  save();
  location.reload();
};
$('#sc').innerHTML = A.scene();
$('#pet').innerHTML = A.petals();
$$('nav button').forEach((b) => (b.onclick = () => tab(b.dataset.k)));
$('#ta').value = ME.draft || '';
$('#ta').oninput = check;
$('#ib').onclick = idea;
$$('#lv button').forEach((b) => (b.onclick = () => level(b.dataset.l)));
save();
round();
const say = (t) => {
  $('#load').textContent = t;
};
(async () => {
  let on = 1;
  say('正在打開九萬首詩');
  try {
    const B = await getBig((p) => on && say(`正在打開九萬首詩，${p}%`));
    say('正在打開九萬首詩');
    await new Promise((r) => setTimeout(r, 30));
    await openDB(B);
    say('');
    if (!$('#write').hidden) {
      level(ME.lv || 'easy');
    }
    if (!$('#fly').hidden) {
      flyDraw();
    }
  } catch (e) {
    on = 0;
    say(
      '詩庫沒有載完，所以比對古人和飛花令暫時不能用。請重新整理網頁再試一次。拼句和平仄可以照玩。',
    );
  }
})();
