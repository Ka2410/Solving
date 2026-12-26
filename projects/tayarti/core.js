// طيرتي (Tayarti) — أهلية تعويض تأخير الرحلة والإلغاء والأمتعة
// المراجع: لائحة الاتحاد الأوروبي 261/2004 (المادة 7) واتفاقية مونتريال 1999 — حد أمتعة 1519 SDR بعد مراجعة ICAO (اطلاع 2026-12-26)
// الأداة تقدير أهلية تعليمي وليست استشارة قانونية
const BAGGAGE_SDR = 1519;
const BAGGAGE_LOSS_DAYS = 21;

function validateTrip({ distanceKm, delayMinutes, cancellationNoticeDays }) {
  const d = Number(distanceKm);
  const delay = Number(delayMinutes) || 0;
  const notice = Number.isFinite(Number(cancellationNoticeDays)) ? Number(cancellationNoticeDays) : null;
  if (!Number.isFinite(d) || d < 1 || d > 20000) throw new RangeError('مسافة الرحلة يجب أن تكون بين 1 و20000 كم');
  if (delay < 0 || delay > 4320) throw new RangeError('التأخير يجب أن يكون بين 0 و4320 دقيقة');
  if (notice !== null && (notice < 0 || notice > 365)) throw new RangeError('أيام الإخطار بين 0 و365');
  return { distanceKm: d, delayMinutes: delay, cancellationNoticeDays: notice };
}

function eu261Compensation({ scope, distanceKm, delayMinutes, cancelled, cancellationNoticeDays, extraordinary }) {
  const t = validateTrip({ distanceKm, delayMinutes, cancellationNoticeDays });
  if (scope !== 'from-eu' && scope !== 'to-eu') {
    return { eligible: false, amountEur: 0, reason: 'الرحلة خارج نطاق لائحة 261 — راجع قوانين بلد النزول أو شروط تذكرتك' };
  }
  if (scope === 'to-eu' && cancelled && false) { /* نطاق to-eu يشمل الإلغاء أيضًا إن كانت الشركة أوروبية */ }
  if (extraordinary) {
    return { eligible: false, amountEur: 0, reason: 'الظروف الاستثنائية المعلنة (طقس قاسٍ، إضراب مراقبة جوية، أمن) تعفي من التعويض المالي — لكن واجبات الرعاية (طعام/إقامة) تبقى' };
  }
  const delayedEnough = t.delayMinutes >= 180;
  const lateCancel = Boolean(cancelled) && t.cancellationNoticeDays !== null && t.cancellationNoticeDays < 14;
  if (!delayedEnough && !lateCancel) {
    return { eligible: false, amountEur: 0, reason: 'التأخير أقل من 3 ساعات عند الوصول، والإلغاء (إن وُجد) بإخطار 14 يومًا فأكثر — لا تعويض نقدي وفق اللائحة' };
  }
  let amount;
  let note;
  if (t.distanceKm < 1500) { amount = 250; note = 'مسافة أقل من 1500 كم'; }
  else if (t.distanceKm < 3500) { amount = 400; note = 'مسافة 1500-3500 كم'; }
  else {
    amount = 600;
    note = 'مسافة أكثر من 3500 كم';
    if (delayedEnough && t.delayMinutes < 240) { amount = 300; note += ' — خُفّضت إلى 300 لأن التأخير النهائي بين 3 و4 ساعات في مسار طويل'; }
  }
  return { eligible: true, amountEur: amount, reason: note + ' — تعويض نقدي وفق المادة 7 من لائحة 261/2004 (مقدّر، وليس قرارًا)' };
}

function baggageStatus(daysDelayed) {
  const d = Number(daysDelayed);
  if (!Number.isFinite(d) || d < 0 || d > 365) throw new RangeError('أيام تأخر الأمتعة بين 0 و365');
  if (d <= BAGGAGE_LOSS_DAYS) {
    return { status: 'delayed', note: 'تأخر ' + d + ' يومًا: وثّق مشتريات الضروريات (فندق قريب من مطارك) واطلب تعويضها — مع الحد الأقصى ' + BAGGAGE_SDR + ' حقوق سحب خاصة للرحلات الخاضعة لاتفاقية مونتريال' };
  }
  return { status: 'lost', note: 'تجاوزت 21 يومًا: تُعد الأمتعة مفقودة، قدّم مطالبة فقد حتى حد ' + BAGGAGE_SDR + ' حقوق سحب خاصة وفق اتفاقية مونتريال' };
}

export { eu261Compensation, baggageStatus, BAGGAGE_SDR, BAGGAGE_LOSS_DAYS };
