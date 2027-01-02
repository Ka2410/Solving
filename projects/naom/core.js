// نُوم — مخطط دورات النوم، بلا أي إرسال.
// المراجع (اطلعت عليها 2026-12-22):
// - National Sleep Foundation, "Sleep time duration recommendations" (Sleep Health, 2015): البالغين 7-9 ساعات.
// - الدورة النومية ≈ 90 دقيقة، وزمن الاستغراق ≈ 15 دقيقة (تقديرات شائعة في أدبيات النوم وحاسبات الدورات مثل Omnicalculator).
// الأداة إرشاد تخطيطي وليست نصيحة طبية ولا تشخيصًا لأي اضطراب نوم.

export const CYCLE_MIN = 90;
export const LATENCY_MIN = 15;
export const ADULT_MIN_HOURS = 7;

export function parseTime(s) {
  const m = /^([0-9]{1,2}):([0-9]{2})$/.exec(String(s).trim());
  if (!m) throw new RangeError('صيغة الوقت يجب أن تكون ساعة:دقيقة مثل 06:30');
  const h = Number(m[1]), min = Number(m[2]);
  if (!(h >= 0 && h < 24 && min >= 0 && min < 60)) throw new RangeError('وقت غير صالح');
  return h * 60 + min;
}

export function fmtTime(totalMin) {
  let m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

export function bedtimesForWake(wake, cycles = [6, 5, 4, 3]) {
  const w = parseTime(wake);
  return cycles.map(c => {
    const hours = (c * CYCLE_MIN) / 60;
    return { cycles: c, bedtime: fmtTime(w - (c * CYCLE_MIN + LATENCY_MIN)), hours, ok: hours >= ADULT_MIN_HOURS };
  });
}

export function wakesForBed(bed, cycles = [3, 4, 5, 6]) {
  const b = parseTime(bed);
  return cycles.map(c => {
    const hours = (c * CYCLE_MIN) / 60;
    return { cycles: c, wake: fmtTime(b + c * CYCLE_MIN + LATENCY_MIN), hours, ok: hours >= ADULT_MIN_HOURS };
  });
}
