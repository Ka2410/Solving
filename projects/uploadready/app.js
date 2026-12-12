import { compressionSummary, fitWithinBounds, formatBytes, validateFile } from "./core.js";

const copy = {
  en: {
    private:"Your files stay on this device",eyebrow:"THE LAST STEP BEFORE UPLOAD",headline:"Make every image",headlineAccent:"fit the first time.",subhead:"Set the limit your form asks for. Prepare a whole batch in one go, right here in your browser.",proof:"No account. No upload. No guesswork.",step:"YOUR IMAGES",workspaceTitle:"Start with your files",noFiles:"0 files",files:n=>`${n} ${n===1?"file":"files"}`,dropTitle:"Drop images here, or",browse:"browse files",dropHelp:"JPG, PNG or WebP · Up to 20 MB each",step2:"SET THE DESTINATION LIMIT",settingsTitle:"What does the form allow?",sizeLabel:"Maximum file size",sizeHelp:"Choose the limit shown by the upload form",edgeLabel:"Longest image edge",edgeHelp:"Keeps the original shape, never stretches",edgeOriginal:"Up to 4000 px",outputNote:"JPEG output · Transparent areas become white",prepare:"Prepare images",preparing:"Preparing…",queueTitle:"Ready to prepare",clear:"Clear all",remove:"Remove",step3:"YOUR RESULTS",resultsTitle:"Made for the upload form",downloadAll:"Download all",download:"Download",review:"Image quality can change during compression. Review each preview before you upload it.",simple:"SIMPLE BY DESIGN",howTitle:"One small fix. One less roadblock.",howOneTitle:"Add once",howOne:"Select all the photos your form needs. They never leave your device.",howTwoTitle:"Set the limit",howTwo:"Enter the maximum file size and dimensions from the form.",howThreeTitle:"Upload with confidence",howThree:"See which files fit and download each ready-to-use copy.",openSource:"Open source on GitHub",footer:"A small tool from Solving",unsupported:"{name}: choose a JPG, PNG, or WebP image.",tooLarge:"{name}: this file is over 20 MB.",noneAdded:"No supported images were added.",sizeRange:"Choose a maximum size from 10 to 20,000 KB.",working:"{name}: preparing…",ready:"Fits your limit",over:"Over limit · smallest available copy",unchanged:"Already within your limits · original kept",saved:"smaller",larger:"larger",original:"Original",output:"Ready copy",error:"Could not read this image. It may be damaged or unsupported.",prepared:n=>`Finished preparing ${n} ${n===1?"image":"images"}.`,downloadStarted:"Downloads started.",unit:"KB",fitDetail:"{bytes} · {dimensions}",target:"Limit {bytes}",switchLanguage:"العربية",switchLabel:"Switch to Arabic",genericName:"image",couldNotMake:"This browser could not make a smaller copy.",dropRejected:"Some files were skipped. Add JPG, PNG, or WebP images up to 20 MB each.",noResults:"Prepare at least one image first."
  },
  ar: {
    private:"صورك تفضل على جهازك",eyebrow:"آخر خطوة قبل رفع الصور",headline:"خلّي كل صورة",headlineAccent:"مناسبة من أول مرة.",subhead:"اكتب الحد اللي طلبه منك الموقع، وجهّز صورك كلها مرة واحدة من المتصفح.",proof:"من غير حساب. من غير رفع. ومن غير تخمين.",step:"صورك",workspaceTitle:"ابدأ باختيار الصور",noFiles:"لا توجد صور",files:n=>`${n} ${n===1?"صورة":"صور"}`,dropTitle:"اسحب الصور هنا أو",browse:"اختر الملفات",dropHelp:"JPG أو PNG أو WebP · بحد أقصى 20 ميجابايت للصورة",step2:"حدد شروط الموقع",settingsTitle:"ما الحدود التي يسمح بها النموذج؟",sizeLabel:"أقصى حجم للملف",sizeHelp:"اختر الحد الظاهر في نموذج الرفع",edgeLabel:"أقصى طول للصورة",edgeHelp:"يحافظ على أبعاد الصورة ولا يمددها",edgeOriginal:"حتى 4000 بكسل",outputNote:"الناتج JPEG · المناطق الشفافة تصبح بيضاء",prepare:"جهّز الصور",preparing:"جاري التجهيز…",queueTitle:"صور جاهزة للتجهيز",clear:"مسح الكل",remove:"إزالة",step3:"النتائج",resultsTitle:"صور مناسبة للرفع",downloadAll:"تنزيل الكل",download:"تنزيل",review:"قد تتغير جودة الصورة أثناء الضغط. راجع كل معاينة قبل رفعها.",simple:"ببساطة",howTitle:"حل صغير يزيل عقبة مزعجة.",howOneTitle:"أضف الصور",howOne:"اختر كل الصور المطلوبة. لن تغادر جهازك.",howTwoTitle:"حدد القيود",howTwo:"اكتب أقصى حجم وأبعاد يسمح بها النموذج.",howThreeTitle:"ارفع بثقة",howThree:"شاهد الصور المطابقة ونزّل كل نسخة جاهزة.",openSource:"المصدر مفتوح على GitHub",footer:"أداة صغيرة من Solving",unsupported:"{name}: اختر صورة JPG أو PNG أو WebP.",tooLarge:"{name}: حجم الملف أكبر من 20 ميجابايت.",noneAdded:"لم تتم إضافة صور مدعومة.",sizeRange:"اختر حجمًا بين 10 و20,000 كيلوبايت.",working:"{name}: جاري التجهيز…",ready:"ضمن الحد المطلوب",over:"أكبر من الحد · أصغر نسخة ممكنة",unchanged:"مناسبة بالفعل · احتفظنا بالأصل",saved:"أصغر",larger:"أكبر",original:"الأصل",output:"النسخة الجاهزة",error:"تعذرت قراءة الصورة. قد تكون تالفة أو غير مدعومة.",prepared:n=>`انتهى تجهيز ${n} ${n===1?"صورة":"صور"}.`,downloadStarted:"بدأ التنزيل.",unit:"كيلوبايت",fitDetail:"{bytes} · {dimensions}",target:"الحد {bytes}",switchLanguage:"English",switchLabel:"التبديل إلى الإنجليزية",genericName:"صورة",couldNotMake:"لم يتمكن المتصفح من إنشاء نسخة أصغر.",dropRejected:"تم تجاهل بعض الملفات. أضف صور JPG أو PNG أو WebP لا يتجاوز حجمها 20 ميجابايت.",noResults:"جهّز صورة واحدة على الأقل أولًا."
  }
};

const $ = (selector) => document.querySelector(selector);
const input = $("#file-input");
const dropzone = $("#dropzone");
const queue = $("#queue");
const sizeInput = $("#size-limit");
const edgeInput = $("#edge-limit");
const prepareButton = $("#prepare-button");
const files = [];
const results = [];
let language = "en";
let processing = false;

function clearResults() {
  results.forEach((result) => URL.revokeObjectURL(result.previewUrl));
  results.length = 0;
  renderResults();
}

function tr(key, values = {}) {
  const value = copy[language][key];
  const text = typeof value === "function" ? value(values.count ?? 0) : (value ?? key);
  return String(text).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (key === "dropTitle") {
      node.replaceChildren(document.createTextNode(`${tr("dropTitle")} `));
      const link = document.createElement("span");
      link.className = "browse-link";
      link.textContent = tr("browse");
      node.append(link);
    } else if (key === "files") node.textContent = tr("files", { count: files.length });
    else node.textContent = tr(key);
  });
  const button = $("#language-toggle");
  button.textContent = tr("switchLanguage");
  button.setAttribute("aria-label", tr("switchLabel"));
  renderQueue();
  renderResults();
}

function showMessage(selector, message) {
  const node = $(selector);
  node.textContent = message;
  node.hidden = !message;
}

function announce(message) { $("#announcer").textContent = message; }

function updateCount() {
  $("#file-count").textContent = files.length ? tr("files", { count: files.length }) : tr("noFiles");
  $("#queue-wrap").hidden = files.length === 0;
  prepareButton.disabled = files.length === 0 || processing;
}

function renderQueue() {
  queue.replaceChildren();
  files.forEach((entry) => {
    const item = document.createElement("div");
    item.className = "queue-item";
    const status = document.createElement("i");
    status.className = "queue-status";
    status.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = entry.file.name;
    name.title = entry.file.name;
    const size = document.createElement("span");
    size.className = "queue-size";
    size.textContent = formatBytes(entry.file.size);
    const remove = document.createElement("button");
    remove.className = "text-button";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `${tr("remove")} ${entry.file.name}`);
    remove.disabled = processing;
    remove.addEventListener("click", () => {
      clearResults();
      files.splice(files.indexOf(entry), 1);
      renderQueue();
      updateCount();
    });
    item.append(status, name, size, remove);
    queue.append(item);
  });
  updateCount();
}

function addFiles(fileList) {
  if (processing) return;
  showMessage("#input-error", "");
  if ([...fileList].some((file) => validateFile(file) === null)) clearResults();
  let rejected = false;
  for (const file of fileList) {
    const reason = validateFile(file);
    if (reason) {
      rejected = true;
      const message = reason === "too-large" ? tr("tooLarge", { name: file.name }) : tr("unsupported", { name: file.name });
      const existing = $("#input-error").textContent;
      showMessage("#input-error", existing ? `${existing} ${message}` : message);
      continue;
    }
    files.push({ id: crypto.randomUUID(), file });
  }
  if (rejected && !files.length) showMessage("#input-error", tr("noneAdded"));
  renderQueue();
}

function fileFromBlob(blob, name) { return new File([blob], name, { type: blob.type, lastModified: Date.now() }); }

function canvasBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Image encoding failed")), "image/jpeg", quality);
  });
}

async function encodeAtQuality(canvas, targetBytes) {
  let low = 0.12;
  let high = 0.94;
  let best = null;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const quality = attempt === 0 ? high : (low + high) / 2;
    const blob = await canvasBlob(canvas, quality);
    if (blob.size <= targetBytes) {
      best = { blob, quality };
      low = quality;
    } else high = quality;
    if (high - low < 0.012) break;
  }
  if (best) return best;
  return { blob: await canvasBlob(canvas, 0.12), quality: 0.12 };
}

async function prepareImage(file, maxBytes, maxEdge) {
  if (file.size <= maxBytes) {
    const bitmap = await createImageBitmap(file);
    const withinDimensions = Math.max(bitmap.width, bitmap.height) <= maxEdge;
    const dimensions = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    if (withinDimensions) return { blob: file, unchanged: true, fits: true, dimensions };
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) { bitmap.close(); throw new Error("Canvas is unavailable"); }
  let edge = maxEdge;
  let smallest = null;
  try {
    for (let resize = 0; resize < 12; resize += 1) {
      const dimensions = fitWithinBounds(bitmap.width, bitmap.height, edge);
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const candidate = await encodeAtQuality(canvas, maxBytes);
      candidate.dimensions = dimensions;
      if (!smallest || candidate.blob.size < smallest.blob.size) smallest = candidate;
      if (candidate.blob.size <= maxBytes) return { ...candidate, fits: true, unchanged: false };
      if (Math.max(dimensions.width, dimensions.height) <= 160) break;
      edge = Math.max(160, Math.floor(edge * 0.82));
    }
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
  if (!smallest) throw new Error("No output was produced");
  return { ...smallest, fits: smallest.blob.size <= maxBytes, unchanged: false };
}

function renderResults() {
  const list = $("#result-list");
  list.replaceChildren();
  results.forEach((result) => {
    const card = document.createElement("article");
    card.className = "result-card";
    const preview = document.createElement("div");
    preview.className = "preview-wrap";
    if (result.error) preview.textContent = "!";
    else {
      const image = document.createElement("img");
      image.src = result.previewUrl;
      image.alt = "";
      preview.append(image);
    }
    const main = document.createElement("div");
    main.className = "result-main";
    const name = document.createElement("p");
    name.className = "result-name";
    name.textContent = result.name;
    name.title = result.name;
    const stats = document.createElement("div");
    stats.className = "result-stats";
    const inputSize = document.createElement("span");
    inputSize.textContent = `${tr("original")}: ${formatBytes(result.sourceBytes)}`;
    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.textContent = "→";
    const outputSize = document.createElement("span");
    const dimensionText = result.dimensions ? ` · ${result.dimensions.width}×${result.dimensions.height}px` : "";
    outputSize.textContent = `${tr("output")}: ${formatBytes(result.blob.size)}${dimensionText}`;
    const summary = result.error ? null : compressionSummary(result.sourceBytes, result.blob.size);
    const change = document.createElement("span");
    change.textContent = !summary || result.unchanged ? "" : `${Math.abs(summary.percent)}% ${summary.saved ? tr("saved") : tr("larger")}`;
    stats.append(inputSize, arrow, outputSize, ...(change.textContent ? [change] : []));
    const badge = document.createElement("span");
    badge.className = `status-pill${result.fits && !result.error ? "" : " over"}${result.unchanged && !result.error ? " unchanged" : ""}`;
    badge.textContent = result.error ? tr("error") : result.unchanged ? tr("unchanged") : result.fits ? `${tr("ready")} · ${tr("target", { bytes: formatBytes(result.targetBytes) })}` : tr("over");
    main.append(name, stats, badge);
    const download = document.createElement("button");
    download.className = "download-button";
    download.type = "button";
    download.textContent = tr("download");
    download.disabled = result.error === true;
    if (!result.error) download.addEventListener("click", () => downloadResult(result));
    card.append(preview, main, download);
    list.append(card);
  });
  $("#results").hidden = results.length === 0;
}

function downloadResult(result) {
  const anchor = document.createElement("a");
  anchor.href = result.previewUrl;
  anchor.download = result.outputName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

function safeOutputName(name, unchanged) {
  const base = name.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "-").slice(0, 100) || tr("genericName");
  return unchanged ? name : `${base}-ready.jpg`;
}

function uniqueOutputName(name, unchanged) {
  const proposed = safeOutputName(name, unchanged);
  if (!results.some((result) => result.outputName === proposed)) return proposed;
  const dot = proposed.lastIndexOf(".");
  const stem = dot > 0 ? proposed.slice(0, dot) : proposed;
  const extension = dot > 0 ? proposed.slice(dot) : "";
  let index = 2;
  while (results.some((result) => result.outputName === `${stem}-${index}${extension}`)) index += 1;
  return `${stem}-${index}${extension}`;
}

async function processFiles() {
  if (processing) return;
  const sizeKB = Number(sizeInput.value);
  if (!Number.isFinite(sizeKB) || sizeKB < 10 || sizeKB > 20000) {
    showMessage("#limit-error", tr("sizeRange"));
    sizeInput.focus();
    return;
  }
  showMessage("#limit-error", "");
  if (!files.length) { announce(tr("noResults")); return; }
  processing = true;
  prepareButton.disabled = true;
  prepareButton.classList.add("is-busy");
  prepareButton.querySelector("[data-i18n]").textContent = tr("preparing");
  $("#clear-button").disabled = true;
  results.forEach((result) => URL.revokeObjectURL(result.previewUrl));
  results.length = 0;
  const maxBytes = Math.floor(sizeKB * 1000);
  const maxEdge = Number(edgeInput.value);
  for (const entry of files) {
    announce(tr("working", { name: entry.file.name }));
    try {
      const prepared = await prepareImage(entry.file, maxBytes, maxEdge);
      const blob = prepared.blob;
      const previewUrl = URL.createObjectURL(blob);
      results.push({ name: entry.file.name, sourceBytes: entry.file.size, blob, previewUrl, targetBytes: maxBytes, fits: prepared.fits, unchanged: prepared.unchanged, dimensions: prepared.dimensions, outputName: uniqueOutputName(entry.file.name, prepared.unchanged) });
      renderResults();
    } catch (error) {
      console.error("UploadReady could not prepare an image", error);
      results.push({ name: entry.file.name, sourceBytes: entry.file.size, blob: entry.file, previewUrl: URL.createObjectURL(entry.file), targetBytes: maxBytes, fits: false, unchanged: true, outputName: uniqueOutputName(entry.file.name, true), error: true });
      renderResults();
    }
  }
  processing = false;
  prepareButton.classList.remove("is-busy");
  prepareButton.querySelector("[data-i18n]").textContent = tr("prepare");
  $("#clear-button").disabled = false;
  updateCount();
  announce(tr("prepared", { count: results.length }));
  $("#results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

dropzone.addEventListener("click", () => { if (!processing) input.click(); });
dropzone.addEventListener("keydown", (event) => {
  if (!processing && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); input.click(); }
});
input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
$("#language-toggle").addEventListener("click", () => setLanguage(language === "en" ? "ar" : "en"));
$("#clear-button").addEventListener("click", () => {
  if (processing) return;
  files.length = 0;
  clearResults();
  renderQueue();
  showMessage("#input-error", "");
});
prepareButton.addEventListener("click", processFiles);
for (const control of [sizeInput, edgeInput]) control.addEventListener("input", () => {
  if (results.length) clearResults();
});
for (const type of ["dragenter", "dragover"]) dropzone.addEventListener(type, (event) => { event.preventDefault(); dropzone.classList.add("is-over"); });
for (const type of ["dragleave", "drop"]) dropzone.addEventListener(type, (event) => { event.preventDefault(); dropzone.classList.remove("is-over"); });
dropzone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));
window.addEventListener("beforeunload", () => results.forEach((result) => URL.revokeObjectURL(result.previewUrl)));

setLanguage("en");
updateCount();
