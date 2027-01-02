var ROOMS = {
  living: { label: 'غرفة جلوس', lux: 150 },
  bedroom: { label: 'غرفة نوم', lux: 150 },
  kids: { label: 'غرفة أطفال ودراسة', lux: 200 },
  kitchen: { label: 'مطبخ (إضاءة عامة)', lux: 300 },
  counter: { label: 'سطح تحضير المطبخ', lux: 450 },
  study: { label: 'مكتب ودراسة', lux: 450 },
  bath: { label: 'حمام (عام)', lux: 200 },
  mirror: { label: 'مرآة الحمام', lux: 400 },
  corridor: { label: 'ممر ودروب', lux: 100 },
  stair: { label: 'سلم', lux: 150 },
};
var EFFICACY = { led: 90, cfl: 55, halogen: 18, incandescent: 12 };
var DEFAULT_UF = 0.65;

function targetLux(roomKey) {
  var r = Object.hasOwn(ROOMS, roomKey) ? ROOMS[roomKey] : null;
  if (!r) return null;
  return { label: r.label, lux: r.lux };
}

function validateInputs(area, uf) {
  var errors = [];
  var a = Number(area);
  if (!isFinite(a) || a < 0.1 || a > 500) errors.push('المساحة بين 0.1 و500 متر مربع');
  var u = Number(uf);
  if (uf != null && String(uf).trim() !== '' && (!isFinite(u) || u < 0.3 || u > 1)) errors.push('معامل الاستخدام بين 0.3 و1');
  return errors;
}

function requiredLumens(lux, area, uf) {
  var l = Number(lux);
  var a = Number(area);
  var u = uf != null && String(uf).trim() !== '' && isFinite(Number(uf)) && Number(uf) >= 0.3 && Number(uf) <= 1 ? Number(uf) : DEFAULT_UF;
  if (!isFinite(l) || !isFinite(a) || a <= 0 || l <= 0) return null;
  var net = l * a;
  return { net: Math.round(net), practical: Math.round(net / u) };
}

function ledWatts(lumens, efficacy) {
  var e = isFinite(Number(efficacy)) && Number(efficacy) > 0 ? Number(efficacy) : EFFICACY.led;
  if (!isFinite(Number(lumens)) || Number(lumens) <= 0) return null;
  return Math.ceil(Number(lumens) / e);
}

function compareTypes(lumens) {
  var out = [];
  var keys = ['incandescent', 'halogen', 'cfl', 'led'];
  var labels = { incandescent: 'متوهج تقليدي', halogen: 'هالوجين', cfl: 'موفر (فلورسنت مدمج)', led: 'LED' };
  for (var i = 0; i < keys.length; i++) {
    var w = ledWatts(lumens, EFFICACY[keys[i]]);
    out.push({ type: labels[keys[i]], watts: w });
  }
  return out;
}

function plan(roomKey, area, uf) {
  var t = targetLux(roomKey);
  if (!t) return { errors: ['نوع الغرفة غير معروف'] };
  var errs = validateInputs(area, uf);
  if (errs.length) return { errors: errs };
  var req = requiredLumens(t.lux, area, uf);
  var led = ledWatts(req.practical);
  return {
    errors: [],
    room: t.label,
    lux: t.lux,
    area: Number(area),
    netLumens: req.net,
    practicalLumens: req.practical,
    ledWatts: led,
    comparison: compareTypes(req.practical),
  };
}

export { targetLux, validateInputs, requiredLumens, ledWatts, compareTypes, plan };
