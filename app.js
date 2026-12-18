"use strict";
const app = document.querySelector("#app");
const axes = [
  {
    name: "エネルギー",
    letters: ["E", "B", "I"],
    labels: ["外向", "両向", "内向"],
    desc: [
      "交流から刺激を得やすい",
      "交流と一人の時間を使い分ける",
      "一人で考える時間を大切にする",
    ],
  },
  {
    name: "情報収集",
    letters: ["S", "A", "N"],
    labels: ["感覚", "両刀", "直観"],
    desc: [
      "具体的な事実や体験に注目する",
      "事実と可能性の両方に注目する",
      "可能性や発想のつながりに注目する",
    ],
  },
  {
    name: "判断基準",
    letters: ["T", "C", "F"],
    labels: ["論理", "統合", "感情"],
    desc: [
      "筋道や一貫性を重視する",
      "論理と価値観を両立させる",
      "価値観や人への影響を重視する",
    ],
  },
  {
    name: "行動様式",
    letters: ["J", "D", "P"],
    labels: ["計画", "切替", "柔軟"],
    desc: [
      "予定や決定を明確にする",
      "計画と柔軟性を使い分ける",
      "状況に合わせて選択肢を残す",
    ],
  },
];
const prefix = {
  E: ["躍動する", "社交的な", "外へ広がる"],
  B: ["自在な", "多面的な", "しなやかな"],
  I: ["静かな", "内省的な", "深く考える"],
};
const roles = {
  ST: ["実務家", "探検家", "技術者"],
  SC: ["調整役", "実践者", "橋渡し役"],
  SF: ["守り手", "表現者", "支援者"],
  AT: ["革新者", "冒険家", "設計者"],
  AC: ["統合者", "創造者", "発展家"],
  AF: ["共感者", "物語作家", "育成者"],
  NT: ["戦略家", "発明家", "研究者"],
  NC: ["探究者", "構想家", "調停者"],
  NF: ["理想家", "夢想家", "導き手"],
};
const special = {
  EATP: "革命的冒険家",
  IATP: "万能研究者",
  BNTP: "変幻自在の発明家",
  EACP: "自由な創造者",
  INCD: "深層探究者",
  EATD: "革新的指揮官",
  BSCJ: "調和の管理者",
  BACD: "万能適応者",
};
const types = axes.reduce(
  (a, x) => a.flatMap((s) => x.letters.map((l) => s + l)),
  [""],
);
function name(t) {
  let j = axes[3].letters.indexOf(t[3]);
  return special[t] || prefix[t[0]][j] + roles[t.slice(1, 3)][j];
}
function details(t) {
  return axes.map((a, i) => a.desc[a.letters.indexOf(t[i])]);
}
let answers = Array(items.length).fill(null),
  step = 0,
  last = null;
try {
  last = JSON.parse(localStorage.getItem("type81-result"));
  if (
    !last ||
    !types.includes(last.type) ||
    !Array.isArray(last.scores) ||
    last.scores.length !== 4 ||
    !last.scores.every(
      (v) =>
        Number.isFinite(v) && Math.abs(v) <= (last.version === 6 ? 24 : 12),
    )
  )
    last = null;
  if (
    last?.version === 6 &&
    (!Array.isArray(last.values) ||
      last.values.length !== items.length ||
      !last.values.every((v) => [-2, -1, 0, 1, 2].includes(v)))
  )
    last = null;
  if (last?.version === 6)
    last = { ...assess(last.values), values: last.values };
} catch {
  last = null;
}
function go(hash) {
  location.hash = hash;
}
function home() {
  app.innerHTML = `<section class="hero"><div><div class="eyebrow">PERSONALITY / 81 TYPES</div><h1>16タイプの、<br>その先へ。</h1><p>どちらか一方に決めなくてもいい。4つの指標をそれぞれ3つに分けた、81通りのオリジナル性格診断。</p><div class="actions"><button id="start">無料で診断する</button><a class="btn secondary" href="#atlas">81タイプ図鑑</a>${last ? '<a class="btn secondary" href="#result">前回の結果</a>' : ""}</div><p class="muted">全48問 · ログイン不要 · 途中から再開できます</p></div><div class="mosaic" aria-hidden="true">${types.map((t, i) => `<i style="--c:${["#bba9ea", "#eec3d9", "#a5d8d0", "#f0d29b", "#a9c9ed"][Math.floor(i / 9 + (i % 9)) % 5]}"></i>`).join("")}</div></section><section class="section"><h2>4つの軸を、12の視点から。</h2><div class="grid">${axes.map((a) => `<article class="panel"><h3>${a.name}</h3><div class="axis">${a.letters.map((l, i) => `<span class="chip">${l} · ${a.labels[i]}</span>`).join("")}</div><p>${facets[axes.indexOf(a)].map((f) => f[0]).join("・")}について尋ねます。</p></article>`).join("")}</div></section><section class="section notice"><h2>回答と判定のしくみ</h2><p>ここ数か月の普段の自分を思い出し、自然に選びやすい方へ。左右が同じくらいなら中央を選んでください。</p><p>各軸12問。両端を2点、内側を1点、中央を0点として、両方向の合計の差が8点以上ならその方向、7点以内なら中間とします。中間には、場面によって好みが分かれる場合も含みます。</p>この区分は独自の目安で、信頼性・妥当性は未検証です。心理機能の強さを直接測定するものではなく、医学的・心理学的な評価ではありません。</section>`;
  document.querySelector("#start").onclick = () => {
    answers.fill(null);
    step = 0;
    go("quiz");
  };
}
function quiz() {
  saveDraft();
  const { left, right, flip, prompt } = items[step];
  let a = flip ? right : left,
    b = flip ? left : right;
  app.innerHTML = `<div class="quiz"><div class="between"><span class="eyebrow">QUESTION ${step + 1} / ${items.length}</span><span class="muted">${answers.filter((x) => x !== null).length} / ${items.length} 回答済み</span></div><div class="progress"><i style="width:${(answers.filter((x) => x !== null).length / items.length) * 100}%"></i></div><section class="panel"><p class="muted">ここ数か月の自分に近いのは？</p><h2 class="question" tabindex="-1">${prompt}</h2><div class="choice-labels"><span>${a}</span><span>${b}</span></div><div class="circle-options" role="group" aria-label="左右の選択肢のバランス">${[0, 1, 2, 3, 4].map((i) => `<button class="circle-choice ${answers[step] === (flip ? i - 2 : 2 - i) ? "selected" : ""}" data-choice="${i}" aria-label="${[a + "：左端", a + "：左寄り", "中央", b + "：右寄り", b + "：右端"][i]}" aria-pressed="${answers[step] === (flip ? i - 2 : 2 - i)}"><span class="choice-dot" aria-hidden="true"></span></button>`).join("")}</div><div class="actions between"><button class="secondary" id="back">${step ? "前の質問" : "ホームに戻る"}</button><span class="muted">丸をタップして次へ</span></div></section></div>`;
  app.querySelector(".question").focus({ preventScroll: true });
  app.querySelectorAll("[data-choice]").forEach(
    (el) =>
      (el.onclick = () => {
        answers[step] = flip
          ? Number(el.dataset.choice) - 2
          : 2 - Number(el.dataset.choice);
        if (step < items.length - 1) {
          step++;
          quiz();
        } else {
          if (
            new Set(answers.map((v, i) => (items[i].flip ? -v : v))).size === 1
          ) {
            app.innerHTML =
              '<section class="panel"><h1>回答を見直しますか？</h1><p>全問で同じ位置が選ばれたため、判定を保留しました。左右の並びは質問ごとに変わります。</p><button id="review">最初から見直す</button></section>';
            document.querySelector("#review").onclick = () => {
              step = 0;
              quiz();
            };
            return;
          }
          last = { ...assess(answers), values: answers.slice() };
          clearDraft();
          try {
            localStorage.setItem("type81-result", JSON.stringify(last));
          } catch {}
          go("result");
        }
      }),
  );
  document.querySelector("#back").onclick = () => {
    if (step) {
      step--;
      quiz();
    } else go("home");
  };
}
const profiles = {
  E: ["人との交流から新しい刺激を取り込む", "周囲の反応を追いすぎることがある"],
  B: [
    "交流と一人の作業を場面で切り替える",
    "どちらの時間を優先するか迷うことがある",
  ],
  I: ["一人で考えを深める", "考えを共有する機会を逃すことがある"],
  S: [
    "具体的な情報から実現方法を見つける",
    "未知の可能性を後回しにすることがある",
  ],
  A: [
    "具体的な事実と新しい可能性をつなげる",
    "発想と実践の両方に手を広げすぎることがある",
  ],
  N: ["新しいつながりや可能性を見つける", "細かな実行条件を見落とすことがある"],
  T: [
    "筋道を整理して判断する",
    "相手の受け止め方への配慮が後回しになることがある",
  ],
  C: ["論理と価値観の両面から判断する", "判断基準が競合すると迷うことがある"],
  F: [
    "人への影響や大切な価値観を考慮する",
    "割り切った判断に時間がかかることがある",
  ],
  J: ["目標や段取りを明確にする", "予定外の変更に負担を感じることがある"],
  D: [
    "必要な計画を立てつつ状況に応じて変える",
    "計画と即興の切り替え時を迷うことがある",
  ],
  P: ["変化に合わせて選択肢を広げる", "決定や仕上げを後回しにすることがある"],
};
function profileBody(t) {
  let x = [...t].map((c) => profiles[c]);
  return `<section class="section panel"><h2>タイプの特徴</h2><p>${t === "EATD" ? "人と関わりながら現実と可能性を行き来し、筋道を立てて新しい企画を進めるタイプ。必要に応じて計画と即興を切り替える傾向があります。" : x[0][0] + "ことを好み、" + x[1][0] + "傾向があります。判断では" + x[2][0] + "ことを重視し、行動では" + x[3][0] + "スタイルです。"}</p><div class="grid"><article><h3>活かしやすい強み</h3><ul>${x.map((v) => `<li>${v[0]}</li>`).join("")}</ul></article><article><h3>気をつけたい傾向</h3><ul>${x.map((v) => `<li>${v[1]}</li>`).join("")}</ul></article></div><p class="muted">4軸の組み合わせから作成した独自の解説です。個人の能力や性格を断定するものではありません。</p></section>`;
}
function typeBody(t) {
  return (
    `<section class="panel result"><div class="eyebrow">TYPE 81 PERSONALITY</div><div class="typecode">${t}</div><h1>${name(t)}</h1><p>${details(t).join("。")}。</p><div class="axis" style="justify-content:center">${axes.map((a, i) => `<span class="chip">${t[i]} · ${a.labels[a.letters.indexOf(t[i])]}</span>`).join("")}</div></section><section class="section grid">${axes.map((a, i) => `<article class="panel"><h3>${a.name}：${a.labels[a.letters.indexOf(t[i])]}</h3><p>${details(t)[i]}傾向があります。</p></article>`).join("")}</section>` +
    profileBody(t)
  );
}
function result() {
  if (!last) {
    go("home");
    return;
  }
  let t = last.type,
    limit = last.version === 6 ? 24 : 12;
  app.innerHTML =
    typeBody(t) +
    `<section class="section panel"><h2>あなたのバランス</h2>${axes.map((a, i) => `<div class="meter"><div class="between"><b>${a.name}</b><span class="chip">${a.labels[a.letters.indexOf(t[i])]}</span></div><div class="track"><i style="left:${((limit - last.scores[i]) / (2 * limit)) * 100}%"></i></div><div class="between muted"><span>${a.letters[0]} ${a.labels[0]}</span><span>${a.letters[1]}</span><span>${a.letters[2]} ${a.labels[2]}</span></div>${breakdown(last, i)}</div>`).join("")}<p class="muted">${limit === 24 ? "各軸12問、−24〜＋24点。＋8以上は左、−8以下は右、その間は中間です。" : "旧版の結果です。各軸6問、−12〜＋12点。−3〜＋3点が中間です。"}数値は能力の優劣を示しません。</p></section><div class="actions"><button id="share">結果をコピー / シェア</button><a class="btn secondary" href="#atlas">図鑑を見る</a><button class="secondary" id="retry">もう一度診断</button></div><p id="status" role="status" class="muted"></p>`;
  document.querySelector("#retry").onclick = () => {
    answers.fill(null);
    step = 0;
    go("quiz");
  };
  document.querySelector("#share").onclick = async () => {
    let text = `TYPE 81診断：${t}｜${name(t)}\n16タイプの、その先へ。\nhttps://type81.yuruori.com/#type/${t}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        document.querySelector("#status").textContent = "コピーしました。";
        return;
      }
    } catch {}
    document.querySelector("#status").textContent = text;
  };
}
function atlas() {
  app.innerHTML = `<div class="eyebrow">TYPE ATLAS</div><h1>81タイプ図鑑</h1><p>既存の16通りの文字配列と、新しい65通りの組み合わせ。</p><div class="filters"><input id="search" placeholder="タイプ名・コードで検索" aria-label="タイプを検索"><select id="filter" aria-label="分類"><option value="all">すべて</option><option value="new">新規65タイプ</option><option value="old">既存16配列</option></select></div><p id="count" class="muted"></p><div id="cards" class="atlas"></div>`;
  function draw() {
    let q = document
        .querySelector("#search")
        .value.normalize("NFKC")
        .toLowerCase()
        .trim(),
      f = document.querySelector("#filter").value;
    let ts = types.filter((t) => {
      let isNew = /[BACD]/.test(t);
      return (
        (f === "all" || (f === "new" ? isNew : !isNew)) &&
        `${t} ${name(t)}`.toLowerCase().includes(q)
      );
    });
    document.querySelector("#count").textContent = `${ts.length} / 81 タイプ`;
    document.querySelector("#cards").innerHTML =
      ts
        .map(
          (t) =>
            `<a class="typecard" href="#type/${t}"><strong>${t}</strong><small>${name(t)}</small><small class="muted">${/[BACD]/.test(t) ? "拡張タイプ" : "既存配列"}</small></a>`,
        )
        .join("") || "<p>該当タイプがありません。</p>";
  }
  document.querySelector("#search").oninput = draw;
  document.querySelector("#filter").onchange = draw;
  draw();
}
function route() {
  let h = location.hash.slice(1) || "home";
  if (h === "quiz") quiz();
  else if (h === "atlas") atlas();
  else if (h === "result") result();
  else if (h.startsWith("type/") && types.includes(h.slice(5))) {
    app.innerHTML =
      typeBody(h.slice(5)) +
      '<div class="actions"><a class="btn secondary" href="#atlas">図鑑へ戻る</a><a class="btn" href="#home">診断する</a></div>';
  } else home();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
restoreDraft();
route();

function saveDraft() {
  try {
    localStorage.setItem("draft81-v6", JSON.stringify({ answers, step }));
  } catch {}
}
function clearDraft() {
  try {
    localStorage.removeItem("draft81-v6");
  } catch {}
}
function restoreDraft() {
  try {
    const d = JSON.parse(localStorage.getItem("draft81-v6"));
    if (
      d &&
      Number.isInteger(d.step) &&
      d.step >= 0 &&
      d.step < items.length &&
      Array.isArray(d.answers) &&
      d.answers.length === items.length &&
      d.answers.every(
        (v, i) => (v === null && i >= d.step) || [-2, -1, 0, 1, 2].includes(v),
      )
    ) {
      answers = d.answers;
      step = d.step;
      return true;
    }
  } catch {}
  return false;
}
