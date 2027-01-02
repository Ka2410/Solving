var MAX_PHASES = 12;
var MAX_OBJECTIVES = 8;

function sumPhaseMinutes(phases) {
  if (!Array.isArray(phases)) return 0;
  var s = 0;
  for (var i = 0; i < phases.length; i++) {
    var m = Number(phases[i] && phases[i].minutes);
    if (isFinite(m) && m > 0) s += m;
  }
  return s;
}

function validateLesson(lesson) {
  var errors = [];
  if (!lesson || typeof lesson !== 'object') return ['بيانات الحصة غير صحيحة'];
  if (typeof lesson.subject !== 'string' || lesson.subject.trim() === '') errors.push('المادة مطلوبة');
  if (typeof lesson.grade !== 'string' || lesson.grade.trim() === '') errors.push('الصف مطلوب');
  if (!Array.isArray(lesson.objectives) || lesson.objectives.length < 1) errors.push('أضف هدفًا تعليميًا واحدًا على الأقل');
  if (Array.isArray(lesson.objectives) && lesson.objectives.length > MAX_OBJECTIVES) errors.push('الحد الأقصى 8 أهداف');
  if (Array.isArray(lesson.objectives)) {
    for (var i = 0; i < lesson.objectives.length; i++) {
      if (typeof lesson.objectives[i] !== 'string' || lesson.objectives[i].trim() === '') errors.push('الهدف رقم ' + (i + 1) + ' فارغ');
    }
  }
  if (!Array.isArray(lesson.phases) || lesson.phases.length < 1) errors.push('أضف مرحلة واحدة على الأقل');
  if (Array.isArray(lesson.phases) && lesson.phases.length > MAX_PHASES) errors.push('الحد الأقصى 12 مرحلة');
  if (Array.isArray(lesson.phases)) {
    for (var j = 0; j < lesson.phases.length; j++) {
      var p = lesson.phases[j];
      if (!p || typeof p.name !== 'string' || p.name.trim() === '') errors.push('اسم المرحلة رقم ' + (j + 1) + ' مطلوب');
      var m = Number(p && p.minutes);
      if (!isFinite(m) || m < 5 || m > 60) errors.push('مدة المرحلة رقم ' + (j + 1) + ' بين 5 و60 دقيقة');
    }
  }
  var dur = Number(lesson.duration);
  if (!isFinite(dur) || dur < 20 || dur > 180) errors.push('مدة الحصة بين 20 و180 دقيقة');
  return errors;
}

function fitCheck(lesson) {
  var sum = sumPhaseMinutes(lesson && lesson.phases);
  var duration = Number(lesson && lesson.duration) || 0;
  var left = duration - sum;
  var state = left === 0 ? 'ok' : (left > 0 ? 'under' : 'over');
  var message = '';
  if (state === 'ok') message = 'المراحل تملأ مدة الحصة تمامًا.';
  if (state === 'under') message = 'متبقٍ ' + left + ' دقيقة بلا مرحلة.';
  if (state === 'over') message = 'المراحل تتجاوز مدة الحصة بـ ' + (-left) + ' دقيقة.';
  return { sum: sum, duration: duration, left: left, state: state, message: message };
}

function toText(lesson) {
  var nl = String.fromCharCode(10);
  var lines = [];
  lines.push('تحضير حصة: ' + (lesson.subject || '—') + ' — ' + (lesson.grade || '—'));
  if (lesson.date) lines.push('التاريخ: ' + lesson.date);
  if (lesson.duration) lines.push('المدة: ' + lesson.duration + ' دقيقة');
  lines.push('الأهداف التعليمية:');
  (lesson.objectives || []).forEach(function (o, i) { lines.push((i + 1) + '. ' + o); });
  lines.push('المراحل:');
  var acc = 0;
  (lesson.phases || []).forEach(function (p) {
    acc += Number(p.minutes) || 0;
    lines.push('- ' + p.name + ' (' + p.minutes + ' دقيقة، حتى الدقيقة ' + acc + '): ' + (p.description || ''));
  });
  if (lesson.materials) lines.push('الوسائل: ' + lesson.materials);
  if (lesson.assessment) lines.push('التقويم: ' + lesson.assessment);
  if (lesson.homework) lines.push('الواجب: ' + lesson.homework);
  return lines.join(nl);
}

function safeParseJSON(text) {
  try {
    var v = JSON.parse(text);
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : null;
  } catch (e) { return null; }
}

export { sumPhaseMinutes, validateLesson, fitCheck, toText, safeParseJSON };
