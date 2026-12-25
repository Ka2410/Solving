// مقاعدي — الواجهة.
import { parseRoster, parseAvoid, parseLocked, assignSeats, seatGrid, seatNumber, mulberry32 } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG");

$("generate").addEventListener("click", () => {
  try {
    const names = parseRoster($("roster").value);
    const rows = Number($("rows").value);
    const cols = Number($("cols").value);
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1) throw new RangeError("الصفوف والأعمدة أعداد صحيحة موجبة.");
    const avoid = parseAvoid($("avoid").value, names);
    const locked = parseLocked($("locked").value, names);
    const seedRaw = $("seed").value;
    const seed = seedRaw === "" ? Math.floor(Math.random() * 1e9) : Number(seedRaw);
    const rng = mulberry32(seed);
    const assignment = assignSeats(names, { rows, cols, rng, locked, avoid });
    const grid = seatGrid(assignment, rows, cols);
    const board = $("board");
    board.hidden = false;
    $("meta").textContent = "الخطة رقم " + nf.format(seed) + " — " + nf.format(names.length) + " طالبًا في " + nf.format(rows * cols) + " مقعدًا. احفظ رقم الخطة لإعادة نفس التوزيع.";
    const g = $("grid");
    g.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
    g.replaceChildren();
    grid.flat().forEach((name, i) => {
      const seat = document.createElement("div");
      seat.className = "seat" + (name ? "" : " empty") + (name && [...locked.values()].includes(i) ? " locked" : "");
      const number = document.createElement("span");
      number.className = "num";
      number.textContent = seatNumber(i, cols);
      const label = document.createElement("span");
      label.className = "name";
      label.textContent = name || "فارغ";
      seat.append(number, label);
      g.appendChild(seat);
    });
    $("err").textContent = "";
  } catch (err) {
    $("board").hidden = true;
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

$("print").addEventListener("click", () => window.print());
