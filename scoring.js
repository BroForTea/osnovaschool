// Shared by the learner and teacher views. A unit is optional, but must match the key.
const scoring = (() => {
  function quantity(value) {
    const raw = String(value ?? '').normalize('NFC').trim().toLowerCase().replace(/−/g,'-');
    const match = raw.match(/^(-?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d+)?)\s*(год|грн|см|сторінок|°)?$/u);
    if (!match) return null;
    const number = Number(match[1].replace(/\s/g,'').replace(',','.'));
    return Number.isFinite(number) ? {number, unit:match[2]||''} : null;
  }
  function sameNumber(value, expected) {
    const a = quantity(value), b = quantity(expected);
    return !!a && !!b && a.number === b.number && (!a.unit || a.unit === b.unit);
  }
  function correct(q, value) {
    if (value == null || String(value).trim() === '') return false;
    return q.type === 'numeric' ? sameNumber(value, q.numericAnswer)
      : String(value) === String(q.answer);
  }
  function label(q, value) {
    return q.type === 'numeric' ? (value ?? '—') : (q.options?.[Number(value)] ?? '—');
  }
  return {sameNumber, correct, label, quantity};
})();
