import { matchCV } from "./core.js";

const els = {};
for (const id of ["cv", "job", "run", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

function tagList(items, cls) {
  const wrap = document.createElement("div");
  wrap.className = "tags";
  for (const item of items) {
    const span = document.createElement("span");
    span.className = "tag " + cls;
    span.textContent = item.term + (item.jobCount > 1 ? " ×" + item.jobCount : "");
    wrap.appendChild(span);
  }
  return wrap;
}

function run() {
  els.error.hidden = true;
  try {
    const r = matchCV({ cvText: els.cv.value, jobText: els.job.value });
    const wrap = document.createElement("div");
    const scorebox = document.createElement("div");
    scorebox.className = "scorebox";
    const score = document.createElement("span");
    score.className = "score";
    score.textContent = r.score + "%";
    const bar = document.createElement("span");
    bar.className = "bar";
    const fill = document.createElement("i");
    fill.style.width = r.score + "%";
    bar.appendChild(fill);
    scorebox.append(score, bar);
    wrap.appendChild(scorebox);

    const h3a = document.createElement("h2");
    h3a.textContent = "مصطلحات مفقودة (" + r.missing.length + ")";
    wrap.appendChild(h3a);
    wrap.appendChild(tagList(r.missing, "miss"));

    const h3b = document.createElement("h2");
    h3b.style.marginTop = "16px";
    h3b.textContent = "مصطلحات موجودة (" + r.matched.length + ")";
    wrap.appendChild(h3b);
    wrap.appendChild(tagList(r.matched, "hit"));

    if (r.warnings.length) {
      const ul = document.createElement("ul");
      ul.className = "warnings";
      for (const w of r.warnings) { const li = document.createElement("li"); li.textContent = w; ul.appendChild(li); }
      wrap.appendChild(ul);
    }
    if (r.suggestions.length) {
      const h3c = document.createElement("h2");
      h3c.style.marginTop = "16px";
      h3c.textContent = "كيف تسد الفجوة";
      const ol = document.createElement("ol");
      ol.className = "suggest";
      for (const s of r.suggestions) { const li = document.createElement("li"); li.textContent = s; ol.appendChild(li); }
      wrap.append(h3c, ol);
    }
    els.result.hidden = false;
    els.result.replaceChildren(wrap);
  } catch (err) {
    els.result.hidden = true;
    els.result.replaceChildren();
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
}

els.run.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());
