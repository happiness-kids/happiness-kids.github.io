/* assets/js/jobs.js
   採用情報一覧の表示制御
   - jobs.json を取得して期間内の求人のみ表示
   - 表示対象がない場合はメッセージを表示
   - jobs.json で showNinyou: true の求人には「児童指導員任用資格とは？」ボタンを付ける。
     押すと parts/ninyou-shikaku.html の文面を説明カード（<dialog>）で開く。
     （showNinyou は tools/job-generator.html のチェックボックスで設定する。
       文面は parts/ninyou-shikaku.html だけで管理し、recruit/index.html には書かない）
*/

const NINYOU_PARTS_URL = "../parts/ninyou-shikaku.html";

// 説明カード（<dialog>）を組み立てる。閉じるボタンは右上の×と下の「閉じる」の2つ
function buildNinyouDialog(contentHtml) {
  const dialog = document.createElement("dialog");
  dialog.id = "ninyou-dialog";
  dialog.className = "ninyou-dialog";
  dialog.setAttribute("aria-labelledby", "ninyou-dialog-title");

  const closeX = document.createElement("button");
  closeX.type = "button";
  closeX.className = "ninyou-close-x";
  closeX.setAttribute("aria-label", "閉じる");
  closeX.textContent = "×";
  closeX.addEventListener("click", () => dialog.close());

  const body = document.createElement("div");
  body.className = "ninyou-body";
  body.innerHTML = contentHtml;

  // 開いた時に見出しから読めるようにする（無いと最初のリンクにフォーカスが移り、下までスクロールしてしまう）
  const title = body.querySelector("h2");
  if (title) {
    title.tabIndex = -1;
    title.autofocus = true;
  }

  const closeArea = document.createElement("div");
  closeArea.className = "ninyou-close-area";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "button-link";
  closeBtn.textContent = "閉じる";
  closeBtn.addEventListener("click", () => dialog.close());
  closeArea.appendChild(closeBtn);

  dialog.append(closeX, body, closeArea);

  // カードの外側（背景）を押しても閉じる
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  document.body.appendChild(dialog);
  return dialog;
}

// showNinyou の求人があれば文面を読み込み、その求人の職種名の下にボタンを差し込む。
// 文面が読み込めない・ブラウザが <dialog> 非対応の場合はボタンを出さない（一覧はそのまま）
function attachNinyouButtons(targets) {
  if (targets.length === 0) return;
  if (typeof HTMLDialogElement !== "function") return;

  fetch(NINYOU_PARTS_URL)
    .then((res) => {
      if (!res.ok) throw new Error("fetch failed");
      return res.text();
    })
    .then((html) => {
      if (!html.trim()) return;
      const dialog = buildNinyouDialog(html);

      targets.forEach(({ li, title }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ninyou-trigger";
        btn.textContent = "児童指導員任用資格とは？";
        btn.setAttribute("aria-haspopup", "dialog");
        btn.addEventListener("click", () => dialog.showModal());
        title.after(btn);
      });
    })
    .catch(() => { /* 補足情報なので、失敗しても何も表示しない */ });
}

document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("recruit-list");
  if (!list) return;

  fetch("../assets/data/jobs.json")
    .then((res) => {
      if (!res.ok) throw new Error("fetch failed");
      return res.json();
    })
    .then((jobs) => {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      const active = jobs.filter((job) => job.start <= today && today <= job.end);

      if (active.length === 0) {
        const li = document.createElement("li");
        li.className = "recruit-empty";
        li.textContent = "現在、募集中の求人はありません。";
        list.appendChild(li);
        return;
      }

      const ninyouTargets = [];

      active.forEach((job) => {
        const href = `${job.filename}.html`;
        const li = document.createElement("li");
        li.className = "recruit-item";

        const title = document.createElement("a");
        title.href      = href;
        title.textContent = job.title;
        title.className = "recruit-title";

        const comment = document.createElement("p");
        comment.className = "recruit-comment";
        comment.textContent = job.comment;

        const btn = document.createElement("a");
        btn.href      = href;
        btn.textContent = "求人詳細ページへ";
        btn.className = "button-link recruit-btn";

        li.appendChild(title);
        li.appendChild(comment);
        li.appendChild(btn);
        list.appendChild(li);

        if (job.showNinyou === true) ninyouTargets.push({ li, title });
      });

      attachNinyouButtons(ninyouTargets);
    })
    .catch(() => {
      const li = document.createElement("li");
      li.className = "recruit-empty";
      li.textContent = "求人情報の読み込みに失敗しました。";
      list.appendChild(li);
    });
});
