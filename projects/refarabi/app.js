import { referenceBook, referenceJournal, referenceWeb, inTextCitation, latinReference } from "./core.js";

const $ = (id) => document.getElementById(id);
const val = (id) => $(id).value.trim();

function splitAuthors(text) {
  return String(text).split(/[,،]/).map(s => s.trim()).filter(Boolean);
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const type = $("f-type").value;
  const authors = splitAuthors(val("f-authors"));
  const year = val("f-year");
  const title = val("f-title");
  try {
    let ref;
    if (type === "book") {
      ref = referenceBook({ authors, year, title, publisher: val("f-src"), edition: val("f-edition") });
    } else if (type === "journal") {
      ref = referenceJournal({ authors, year, title, journal: val("f-src"), volume: val("f-vol"), issue: val("f-issue"), pages: val("f-pages"), url: val("f-url") });
    } else {
      ref = referenceWeb({ authors: authors.length > 0 ? authors : undefined, date: val("f-year"), title, site: val("f-src"), url: val("f-url"), accessDate: val("f-access") });
    }
    $("out-ref").textContent = ref;
    $("out-ref").dir = "auto";
    let intext;
    try {
      intext = type === "web" ? "(المصدر، " + (val("f-year") || "ض.ت") + ")" : inTextCitation(authors, year);
    } catch {
      intext = "—";
    }
    $("out-intext").textContent = intext;

    const famEn = val("f-fam-en");
    const titleEn = val("f-title-en");
    if (famEn && titleEn && type !== "web") {
      try {
        const latin = latinReference({
          familyLatin: famEn,
          givenLatin: val("f-given-en"),
          year,
          titleLatin: titleEn,
          sourceLatin: val("f-src-en"),
        });
        $("out-latin").textContent = latin;
        $("out-latin-box").hidden = false;
      } catch (err) {
        $("out-latin-box").hidden = true;
      }
    } else {
      $("out-latin-box").hidden = true;
    }

    $("out-box").hidden = false;
    $("copy-done").hidden = true;
  } catch (err) {
    alert(err.message);
  }
});

$("btn-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("out-ref").textContent);
    $("copy-done").hidden = false;
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("out-ref"));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
});

$("f-type").addEventListener("change", () => {
  const t = $("f-type").value;
  $("f-edition").disabled = t !== "book";
  $("f-vol").disabled = t === "book";
  $("f-issue").disabled = t === "book";
});
