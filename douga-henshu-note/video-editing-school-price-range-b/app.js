// 総額タイムライン: 横軸は金額（0〜50万円）。数字は元記事（2026年11月時点・公式）のまま。
const COMBOS = [
  { fee: 110000, adobe: 78720, back: 0, sub: "studio US 動画編集コース＋Premiere・After Effects単体（通常価格・12か月）" },
  { fee: 220000, adobe: 108960, back: 44000, sub: "studio US 動画クリエイター総合コース＋Creative Cloud Pro、一般教育訓練給付（受講料の20%）を引いた額" },
  { fee: 248000, adobe: 39360, back: 0, sub: "デジハク 6ヶ月プラン＋Premiere単体（通常価格・12か月）" },
  { fee: 448000, adobe: 39360, back: 0, sub: "デジハク 12ヶ月プラン＋Premiere単体（通常価格・12か月）" },
];
const MAX = 500000;
const $ = (s) => document.querySelector(s);
const lane = $(".lane"), fee = $("#c-fee"), adobe = $("#c-adobe"), back = $("#c-back"), ph = $("#ph"), tnum = $("#tnum"), tsub = $("#tsub");
const yen = (n) => Math.round(n).toLocaleString("ja-JP");
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// 目盛り
const ruler = $(".ruler");
for (let v = 0; v <= MAX; v += 100000) {
  const i = document.createElement("i");
  i.style.left = (v / MAX) * 100 + "%";
  i.textContent = v === 0 ? "0" : v / 10000 + "万円";
  ruler.appendChild(i);
}

// 表示中の値。p は出てくる順番の進み具合（0〜1）
const s = { ...COMBOS[0], p: 1 };
function render() {
  const f = s.fee * clamp01(s.p / 0.4);
  const a = s.adobe * clamp01((s.p - 0.4) / 0.35);
  const b = s.back * clamp01((s.p - 0.75) / 0.25);
  const pct = (x) => (x / MAX) * 100 + "%";
  fee.style.width = pct(f);
  adobe.style.left = pct(s.fee); adobe.style.width = pct(a);
  back.style.left = pct(s.fee + s.adobe - b); back.style.width = pct(b);
  fee.firstChild.textContent = f > 0 ? yen(f) + "円" : "";
  adobe.firstChild.textContent = a > 0 ? yen(a) + "円" : "";
  back.firstChild.textContent = b > 0 ? "−" + yen(b) + "円" : "";
  const total = f + a - b;
  ph.style.transform = `translateX(${(total / MAX) * lane.clientWidth}px)`;
  tnum.textContent = yen(total);
}

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 768px)").matches;
const animate = !reduce && wide && window.gsap;

document.querySelectorAll(".combo button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const c = COMBOS[+btn.dataset.i];
    document.querySelectorAll(".combo button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    tsub.textContent = c.sub;
    if (!reduce && window.gsap) {
      gsap.to(s, { fee: c.fee, adobe: c.adobe, back: c.back, p: 1, duration: 0.6, ease: "power2.inOut", onUpdate: render });
    } else {
      Object.assign(s, c, { p: 1 }); render();
    }
  });
});
addEventListener("resize", render);

if (animate) {
  gsap.registerPlugin(ScrollTrigger);
  // 場面を止めて、スクロールで再生ヘッドを総額まで進める（見出しは動かさない）
  s.p = 0; render();
  gsap.to(s, {
    p: 1, ease: "none", onUpdate: render,
    scrollTrigger: { trigger: ".tl-scene", start: "top top", end: "+=900", pin: true, scrub: 0.6 },
  });
  // 写真はゆっくり寄るだけ
  gsap.to(".hero-img", { scale: 1.08, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
} else {
  render();
}
window.__ready = true;
