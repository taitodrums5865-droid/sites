// 経審 W8 の点数(記事の表と同じ規則)。動きは「数字が増えて棒が伸びる」の1つだけ
(() => {
  const PTS = { iso9001: 5, iso14001: 5, ea21: 3 };
  const TO_P = 8.75 * 0.15; // 素点1点 ≈ P点 1.3125(記事の計算と同じ)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const boxes = [...document.querySelectorAll('input[name=cert]')];
  let shown = 0, raf = 0;

  function score(has, inScope) {
    if (!inScope) return 0;
    let s = has.iso9001 ? PTS.iso9001 : 0;
    s += has.iso14001 ? PTS.iso14001 : has.ea21 ? PTS.ea21 : 0; // 14001 と EA21 は高いほうだけ
    return Math.min(s, 10);
  }

  function paint(v) {
    $('raw').textContent = Math.round(v);
    $('p').textContent = (v * TO_P).toFixed(1);
    $('rawbar').style.width = (v / 10) * 100 + '%';
  }

  function update() {
    const has = Object.fromEntries(boxes.map((b) => [b.value, b.checked]));
    const inScope = $('scope').checked;
    const target = score(has, inScope);
    const msg = $('msg');
    msg.classList.toggle('warn', !inScope && boxes.some((b) => b.checked));
    msg.textContent = !boxes.some((b) => b.checked) ? '認証を選ぶと、点数が出ます。取っていなくても減点はありません。'
      : !inScope ? '範囲に建設業かすべての営業所が入っていないと、加点されません。登録証と付属書を見てください。'
      : has.iso14001 && has.ea21 ? 'ISO14001とエコアクション21は、高いほう(ISO14001の5点)だけが数えられます。'
      : target === 10 ? '最高点です。ほかに取りこぼしがないかは「15点の項目」で確かめてください。'
      : 'あと ' + (10 - target) + '点分の余地があります。先に「15点の項目」も見てください。';
    cancelAnimationFrame(raf);
    if (reduce.matches) { shown = target; return paint(target); }
    const from = shown, t0 = performance.now(), dur = 400;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      shown = from + (target - from) * e;
      paint(shown);
      if (k < 1) raf = requestAnimationFrame(step); else shown = target;
    };
    raf = requestAnimationFrame(step);
  }

  boxes.forEach((b) => b.addEventListener('change', update));
  $('scope').addEventListener('change', update);
  update();

  // 自己点検(記事の表と一致するか)
  const t = (h, s) => score(h, s);
  console.assert(t({ iso9001: 1, iso14001: 1 }, true) === 10 && t({ iso9001: 1, ea21: 1 }, true) === 8 &&
    t({ iso14001: 1, ea21: 1 }, true) === 5 && t({ ea21: 1 }, true) === 3 && t({ iso9001: 1 }, false) === 0, 'score rule');
  console.assert((10 * TO_P).toFixed(1) === '13.1' && (8 * TO_P).toFixed(1) === '10.5' && (3 * TO_P).toFixed(1) === '3.9', 'P rule');
  window.__ready = true;
})();
