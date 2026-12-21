// دَوري — الواجهة.
import { roundRobin } from "./core.js";

const $ = (id) => document.getElementById(id);

function render() {
  try {
    const names = $("teams").value.split(/\n+/);
    const r = roundRobin(names);
    $("summary").textContent = r.teamCount + " فريقًا ← " + r.rounds.length + " جولات" + (r.byeUsed ? " (مع راحة كل جولة)" : "") + "، وإجمالي " + r.rounds.flat().filter((p) => p.home).length + " مباراة.";
    $("rounds").innerHTML = r.rounds.map((pairs, i) => {
      const lines = pairs.map((p) => p.home ? "<li>" + p.home + " × " + p.away + "</li>" : "<li><em>راحة: " + p.bye + "</em></li>").join("");
      return '<section class="round panel"><h3>الجولة ' + (i + 1) + '</h3><ul>' + lines + '</ul></section>';
    }).join("");
    $("err").textContent = "";
  } catch (err) {
    $("summary").textContent = "";
    $("rounds").innerHTML = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("teams").addEventListener("input", render);
render();
