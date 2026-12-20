/* WageKeeper / 시급지기 — rendering & interactions.
   Plain script, no dependencies, no network. Exposes window.WKApp for tests. */
(function () {
  'use strict';

  var t = window.t;
  var WK = window.WK;
  var esc = WK.escapeHtml;

  var state = {
    lang: 'ko',
    contractText: '',
    payslipText: '',
    parsed: null,
    ran: false,
    input: null,
    calc: null,
    findings: [],
    extras: [],
    deductions: []
  };

  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value; }
  function numVal(id) { return Number($(id).value) || 0; }
  function chk(id) { return $(id).checked; }
  function setVal(id, v) { $(id).value = (v === null || v === undefined) ? '' : v; }

  function lang() { return state.lang; }
  function isEn() { return state.lang === 'en'; }
  function pick(obj) { return isEn() ? (obj.en || obj.ko) : (obj.ko || obj.en); }

  /* ------------------------------------------------------------------ */
  /* Static strings                                                      */
  /* ------------------------------------------------------------------ */

  function applyLanguage() {
    document.documentElement.setAttribute('data-lang', state.lang);
    document.documentElement.setAttribute('lang', state.lang === 'ko' ? 'ko' : 'en');
    document.title = t('doc_title');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var s = t(key);
      if (el.tagName === 'OPTION') el.textContent = s;
      else el.innerHTML = s;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    var btn = $('lang-toggle');
    btn.textContent = t('lang_btn');
    btn.setAttribute('aria-label', t('lang_aria'));
  }

  /* ------------------------------------------------------------------ */
  /* Samples                                                             */
  /* ------------------------------------------------------------------ */

  function renderSamples() {
    var box = $('sample-row');
    box.innerHTML = '';
    window.WKSamples.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sample-chip';
      b.setAttribute('data-sample', s.id);
      b.innerHTML = '<span class="sample-num">' + (i + 1) + '</span>' +
        '<span class="sample-text"><strong>' + esc(t(s.nameKey)) + '</strong>' +
        '<small>' + esc(t(s.descKey)) + '</small></span>';
      b.addEventListener('click', function () { loadSample(s.id, true); });
      box.appendChild(b);
    });
  }

  function loadSample(id, autoRun) {
    var s = window.WKSamples.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    $('contract-text').value = s.contract;
    $('payslip-text').value = s.payslip;
    if (autoRun) runCheck();
  }

  /* ------------------------------------------------------------------ */
  /* Parse -> fill form -> compute                                       */
  /* ------------------------------------------------------------------ */

  function runCheck() {
    var c = $('contract-text').value;
    var p = $('payslip-text').value;
    state.contractText = c;
    state.payslipText = p;

    if (!c.trim() && !p.trim()) {
      $('parse-status').textContent = t('parse_none');
      $('parse-status').className = 'parse-status warn';
      return;
    }

    var parsed = window.WKParse.parse(c, p);
    state.parsed = parsed;
    fillForm(parsed);

    var foundCount = ['hourly', 'weekly', 'monthHours', 'paid', 'five', 'holiday'].filter(function (k) { return parsed.found[k]; }).length;
    $('parse-status').textContent = foundCount >= 4 ? t('parse_ok') : t('parse_partial');
    $('parse-status').className = 'parse-status ' + (foundCount >= 4 ? 'ok' : 'warn');

    state.ran = true;
    $('step-verify').hidden = false;
    $('step-result').hidden = false;
    $('step-act').hidden = false;

    recompute(true);
    if (window.scrollTo) {
      var y = $('step-verify').getBoundingClientRect().top + window.pageYOffset - 14;
      window.scrollTo(0, y);
    }
  }

  function fillForm(p) {
    $('f-year').value = String(p.year || 2026);
    setVal('f-hourly', p.hourly || '');
    setVal('f-weekly', p.weekly || '');
    setVal('f-month-hours', p.monthHours || '');
    setVal('f-ot', p.overtime || '');
    setVal('f-night', p.night || '');
    setVal('f-holiday', p.holiday || '');
    setVal('f-holiday-over8', p.holidayOver8 || '');
    $('f-five').checked = p.hasFivePlus === true;
    $('f-holiday-status').value = p.holidayStatus || 'none';
    $('f-attended').checked = true;
    $('f-probation').value = p.probationMode || 'none';
    setVal('f-paid', p.paidTotal || '');
    setVal('f-months', '');
    $('f-contract-delivered').checked = true;
    $('f-statement-delivered').checked = true;
    $('f-insured').checked = true;
    if (p.worker) $('f-worker').value = p.worker;
    if (p.workplace) $('f-workplace').value = p.workplace;
  }

  function readForm() {
    var parsed = state.parsed || { payKinds: {}, payItems: [], deductions: [] };
    var pk = parsed.payKinds || {};
    return {
      year: Number(val('f-year')) || 2026,
      hourly: numVal('f-hourly'),
      weekly: numVal('f-weekly'),
      monthHours: numVal('f-month-hours'),
      overtimeHours: numVal('f-ot'),
      nightHours: numVal('f-night'),
      holidayHours: numVal('f-holiday'),
      holidayOver8: numVal('f-holiday-over8'),
      hasFivePlus: chk('f-five'),
      holidayStatus: val('f-holiday-status'),
      attended: chk('f-attended'),
      probation: val('f-probation'),
      paidTotal: numVal('f-paid'),
      months: numVal('f-months'),
      contractDelivered: chk('f-contract-delivered'),
      statementDelivered: chk('f-statement-delivered'),
      insured: chk('f-insured'),
      worker: val('f-worker').trim(),
      workplace: val('f-workplace').trim(),
      lang: state.lang,
      payslipItems: {
        base: pk.base === undefined ? null : pk.base,
        holidayPay: pk.holidayPay === undefined ? null : pk.holidayPay,
        overtime: pk.overtime === undefined ? null : pk.overtime,
        night: pk.night === undefined ? null : pk.night,
        holidayPremium: pk.holidayPremium === undefined ? null : pk.holidayPremium
      }
    };
  }

  function recompute(scroll) {
    if (!state.ran) return;
    var input = readForm();
    var calc = WK.computeChecks(input);
    var parsed = state.parsed || { deductions: [] };
    var findings = WK.buildFindings(input, calc, state.contractText, input.payslipItems);
    var extras = WK.buildExtras(input, calc);
    var deductions = WK.classifyDeductions(parsed.deductions);

    state.input = input;
    state.calc = calc;
    state.findings = findings;
    state.extras = extras;
    state.deductions = deductions;

    updateFormHints(input, calc);
    renderVerdict(input, calc, findings, extras, deductions);
    renderBreakdown(input, calc);
    renderFindings(findings);
    renderDeductions(deductions);
    renderExtras(extras);
    renderLetters();
    if (state.ran && !scroll) {
      // keep letters fresh only
    }
  }

  function updateFormHints(input, calc) {
    var yh = $('f-year-hint');
    yh.textContent = isEn()
      ? (calc.year + ' minimum ' + WK.won(calc.minWage) + '/h · monthly ' + WK.won(calc.minWageMonth) + ' (209 h)')
      : (calc.year + '년 최저임금 ' + WK.wonPlain(calc.minWage) + '/시간 · 월 환산 ' + WK.wonPlain(calc.minWageMonth));
    var note = $('five-note');
    if (!calc.five) {
      note.hidden = false;
      note.textContent = t('note_five_below');
    } else {
      note.hidden = true;
      note.textContent = '';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: verdict                                                 */
  /* ------------------------------------------------------------------ */

  function kpi(label, value, sub, tone) {
    return '<div class="kpi' + (tone ? ' ' + tone : '') + '">' +
      '<span class="kpi-label">' + esc(label) + '</span>' +
      '<span class="kpi-value">' + value + '</span>' +
      '<span class="kpi-sub">' + sub + '</span></div>';
  }

  function renderVerdict(input, calc, findings, extras, deductions) {
    var box = $('verdict');
    var owed = calc.shortfall > 0;
    var risks = findings.filter(function (f) { return f.sev !== 'info'; }).length;
    var reviews = deductions.filter(function (d) { return !d.lawful; }).length;
    var checkCount = risks + extras.length + reviews;

    var bigTitle = owed ? t('verdict_owed') : t('verdict_none');
    var bigSub = owed ? t('verdict_sub_owed') : t('verdict_sub_none');
    var bigAmount = WK.won(calc.shortfall);
    var more = checkCount > 0 ? '<p class="verdict-checks">' + esc(t('verdict_with_checks', { n: checkCount })) + '</p>' : '';

    var hourlySub, hourlyTone = 'ok';
    if (calc.included && calc.hourly > 0) {
      hourlySub = esc(t('kpi_hourly_included', { eff: WK.won(calc.includedReal) }));
      hourlyTone = calc.includedReal < calc.floor ? 'low' : 'ok';
    } else if (calc.belowMin) {
      hourlySub = esc(t('kpi_hourly_low', { diff: WK.wonPlain(calc.hourlyDiff) }));
      hourlyTone = 'low';
    } else {
      hourlySub = esc(t('kpi_hourly_ok'));
    }

    var minSub = calc.probation === 'eligible'
      ? (isEn() ? 'probation 90% → ' + WK.won(calc.floor) + '/h' : '수습 90% 적용 → ' + WK.won(calc.floor) + '/시간')
      : (isEn() ? 'monthly ' + WK.won(calc.minWageMonth) + ' (209 h)' : '월 환산 ' + WK.won(calc.minWageMonth) + ' (209시간)');

    var effTone = calc.effectiveHourly > 0 && calc.effectiveHourly < calc.floor ? 'low' : 'ok';
    var effSub = calc.effectiveHourly > 0
      ? esc(t(effTone === 'low' ? 'kpi_effective_low' : 'kpi_effective_ok'))
      : esc(t('kpi_effective_na'));

    var html = '' +
      '<div class="verdict-card ' + (owed ? 'is-owed' : 'is-ok') + '">' +
        '<div class="verdict-main">' +
          '<span class="verdict-tag">' + esc(bigTitle) + '</span>' +
          '<strong class="verdict-amount" id="verdict-amount">' + bigAmount + '</strong>' +
          '<span class="verdict-sub">' + esc(bigSub) + '</span>' +
          more +
        '</div>' +
        '<div class="verdict-stamp" aria-hidden="true">' + (owed ? '!' : '✓') + '</div>' +
      '</div>' +
      '<div class="kpi-grid">' +
        kpi(t('kpi_hourly'), WK.won(calc.hourly), hourlySub, hourlyTone) +
        kpi(t('kpi_minimum', { year: calc.year }), WK.won(calc.minWage), esc(minSub)) +
        kpi(t('kpi_owed'), '<span id="kpi-owed">' + WK.won(calc.owedTotal) + '</span>',
          esc(isEn() ? 'base ' + WK.won(calc.owedBase) + ' + holiday ' + WK.won(calc.owedHoliday) : '기본 ' + WK.won(calc.owedBase) + ' + 주휴 ' + WK.won(calc.owedHoliday))) +
        kpi(t('kpi_paid'), '<span id="kpi-paid">' + WK.won(calc.paidTotal) + '</span>', esc(t('note_tax_free'))) +
        kpi(t('kpi_effective'), calc.effectiveHourly > 0 ? WK.won(calc.effectiveHourly) : '—', effSub, effTone) +
        kpi(t('kpi_risks'), esc(t('kpi_risks_unit', { n: risks })), esc(isEn() ? reviews + ' deduction(s) to review' : '공제 검토 ' + reviews + '건'), risks > 0 ? 'low' : 'ok') +
      '</div>';
    box.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: breakdown                                               */
  /* ------------------------------------------------------------------ */

  function rowHtml(item, calcTxt, owed, payslipAmt, opts) {
    opts = opts || {};
    var gap = null;
    if (payslipAmt !== null && payslipAmt !== undefined) gap = owed - payslipAmt;
    var payslipTxt = opts.payslipText !== undefined ? opts.payslipText : (payslipAmt === null || payslipAmt === undefined ? '—' : WK.won(payslipAmt));
    var gapTxt = opts.payslipText !== undefined ? '—' : (gap === null ? '' : (gap === 0 ? WK.won(0) : (gap > 0 ? WK.won(gap) : '−' + WK.won(-gap))));
    var gapClass = gap === null ? '' : (gap > 0 ? 'gap-owed' : (gap < 0 ? 'gap-over' : 'gap-zero'));
    return '<tr class="' + (opts.muted ? 'row-muted' : '') + '">' +
      '<th scope="row">' + esc(item) + (opts.note ? '<span class="row-note">' + esc(opts.note) + '</span>' : '') + '</th>' +
      '<td class="calc-cell">' + esc(calcTxt) + '</td>' +
      '<td class="num">' + WK.won(owed) + '</td>' +
      '<td class="num">' + payslipTxt + '</td>' +
      '<td class="num ' + gapClass + '">' + gapTxt + '</td>' +
      '</tr>';
  }

  function renderBreakdown(input, calc) {
    var box = $('breakdown');
    var pk = input.payslipItems || {};
    var rows = '';

    rows += rowHtml(t('row_base'), t('calc_base', { rate: WK.won(calc.rate), hours: WK.round1(calc.baseHours) }),
      calc.owedBase, pk.base);
    rows += rowHtml(t('row_holiday'),
      calc.holidayEligible ? t('calc_holiday', { hw: WK.round1(calc.holidayHoursPerWeek), weeks: WK.round1(calc.weeks), rate: WK.won(calc.rate) }) : '—',
      calc.owedHoliday, calc.holidayStatus === 'included' ? null : pk.holidayPay,
      { muted: !calc.holidayEligible || calc.owedHoliday === 0, payslipText: calc.holidayStatus === 'included' ? (isEn() ? 'included in rate' : '시급에 포함') : undefined });
    rows += rowHtml(t('row_ot'), calc.five ? t('calc_ot', { hours: WK.round1(calc.ot), rate: WK.won(calc.rate) }) : '—',
      calc.owedOT, pk.overtime, { muted: !calc.five || calc.owedOT === 0 });
    rows += rowHtml(t('row_night'), calc.five ? t('calc_night', { hours: WK.round1(calc.night), rate: WK.won(calc.rate) }) : '—',
      calc.owedNight, pk.night, { muted: !calc.five || calc.owedNight === 0 });
    rows += rowHtml(t('row_holiday_premium'),
      calc.five ? t('calc_holiday_premium', { h1: WK.round1(calc.hol - calc.hol8), h2: WK.round1(calc.hol8), rate: WK.won(calc.rate) }) : '—',
      calc.owedHolidayPremium, pk.holidayPremium, { muted: !calc.five || calc.owedHolidayPremium === 0 });

    var totalRow = '<tr class="row-total">' +
      '<th scope="row">' + esc(t('row_total')) + '</th><td></td>' +
      '<td class="num">' + WK.won(calc.owedTotal) + '</td>' +
      '<td class="num">' + WK.won(calc.paidTotal) + '</td>' +
      '<td class="num ' + (calc.shortfall > 0 ? 'gap-owed' : 'gap-zero') + '">' + WK.won(calc.shortfall) + '</td></tr>';

    var notes = [];
    if (!calc.five) notes.push(t('note_five_below'));
    if (!calc.holidayEligible) notes.push(t('note_holiday_ineligible'));
    if (calc.included && calc.hourly > 0) notes.push(t('note_holiday_included', { eff: WK.wonPlain(calc.includedReal), need: WK.wonPlain(calc.includedNeed) }));
    if (calc.probation === 'eligible') notes.push(t('note_probation_eligible', { year: calc.year, min: WK.wonPlain(calc.minWage), floor: WK.wonPlain(calc.floor) }));
    else if (calc.probation === 'not_eligible') notes.push(t('note_probation_not', { min: WK.wonPlain(calc.minWage) }));
    else notes.push(t('note_probation_none', { min: WK.wonPlain(calc.minWage) }));
    if (calc.belowMin) notes.push(t('note_hourly_shortfall', { hourly: WK.wonPlain(calc.contractWorkedHourly), min: WK.wonPlain(calc.minWage), diff: WK.wonPlain(calc.hourlyDiff) }));
    notes.push(t('note_rate_used', { rate: WK.wonPlain(calc.rate) }));
    notes.push(t('note_tax_free'));

    box.innerHTML = '<div class="panel">' +
      '<h3 class="panel-title">' + esc(t('breakdown_title')) + '</h3>' +
      '<div class="table-wrap"><table class="breakdown-table">' +
      '<thead><tr><th scope="col">' + esc(t('col_item')) + '</th><th scope="col">' + esc(t('col_calc')) + '</th>' +
      '<th scope="col" class="num">' + esc(t('col_owed')) + '</th><th scope="col" class="num">' + esc(t('col_payslip')) + '</th>' +
      '<th scope="col" class="num">' + esc(t('col_gap')) + '</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '<tfoot>' + totalRow + '</tfoot></table></div>' +
      '<ul class="calc-notes">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: findings / deductions / extras                          */
  /* ------------------------------------------------------------------ */

  function highlight(quote, hit) {
    var eq = esc(quote);
    if (!hit) return eq;
    var eh = esc(hit);
    var i = eq.indexOf(eh);
    if (i < 0) return eq;
    return eq.slice(0, i) + '<mark>' + eh + '</mark>' + eq.slice(i + eh.length);
  }

  function renderFindings(findings) {
    var box = $('findings');
    var head = '<div class="panel-head"><h3 class="panel-title">' + esc(t('findings_title')) + '</h3>' +
      '<p class="panel-sub">' + esc(t('findings_sub')) + '</p></div>';
    if (!findings.length) {
      box.innerHTML = '<div class="panel">' + head + '<p class="empty-note">' + esc(t('findings_none')) + '</p></div>';
      return;
    }
    var cards = findings.map(function (f) {
      var L = pick(f);
      var sevLabel = t('sev_' + (f.sev === 'high' ? 'high' : f.sev === 'mid' ? 'mid' : 'info'));
      var quoteBlock = f.quote
        ? '<blockquote class="quote"><span class="quote-label">' + esc(t('quote_label')) + '</span><span class="quote-text">' + highlight(f.quote, f.hit) + '</span></blockquote>'
        : '';
      return '<article class="finding sev-' + f.sev + '" data-finding="' + esc(f.id) + '">' +
        '<div class="finding-head"><span class="sev-badge">' + esc(sevLabel) + '</span><h4 class="finding-title">' + esc(L.title) + '</h4></div>' +
        quoteBlock +
        '<p class="finding-why">' + esc(L.why) + '</p>' +
        '<dl class="finding-meta">' +
          '<div><dt>' + esc(t('basis_label')) + '</dt><dd>' + esc(L.basis) + '</dd></div>' +
          '<div><dt>' + esc(t('ask_label')) + '</dt><dd>' + esc(L.ask) + '</dd></div>' +
        '</dl>' +
        '</article>';
    }).join('');
    box.innerHTML = '<div class="panel">' + head + '<div class="findings-list">' + cards + '</div></div>';
  }

  function renderDeductions(deductions) {
    var box = $('deductions-out');
    if (!deductions.length) {
      box.innerHTML = '<div class="panel"><h3 class="panel-title">' + esc(t('ded_title')) + '</h3><p class="empty-note">' + esc(t('ded_none')) + '</p></div>';
      return;
    }
    var items = deductions.map(function (d) {
      return '<li class="ded-item ' + (d.lawful ? 'lawful' : 'review') + '">' +
        '<span class="ded-label">' + esc(d.label) + '</span>' +
        '<span class="ded-badge">' + esc(t(d.lawful ? 'ded_lawful' : 'ded_review')) + '</span>' +
        '<span class="ded-amount">' + WK.won(d.amount) + '</span></li>';
    }).join('');
    var reviewTotal = deductions.filter(function (d) { return !d.lawful; }).reduce(function (a, d) { return a + d.amount; }, 0);
    var totalLine = reviewTotal > 0 ? '<p class="ded-total">' + esc(t('ded_unlawful_total', { amt: WK.won(reviewTotal) })) + '</p>' : '';
    box.innerHTML = '<div class="panel"><h3 class="panel-title">' + esc(t('ded_title')) + '</h3>' +
      '<ul class="ded-list">' + items + '</ul>' + totalLine +
      '<p class="calc-note">' + esc(t('ded_note')) + '</p></div>';
  }

  function renderExtras(extras) {
    var box = $('extras-out');
    if (!extras.length) { box.innerHTML = ''; return; }
    var items = extras.map(function (e) {
      var txt = t(e.id, e.amount ? { amt: e.amount } : null);
      return '<li>' + esc(txt) + '</li>';
    }).join('');
    box.innerHTML = '<div class="panel"><h3 class="panel-title">' + esc(t('extra_title')) + '</h3><ul class="extras-list">' + items + '</ul></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Letters, evidence, steps, contacts                                 */
  /* ------------------------------------------------------------------ */

  function renderLetters() {
    if (!state.calc) return;
    $('message-out').textContent = WK.buildEmployerMessage(state.input, state.calc);
    $('complaint-out').textContent = WK.buildComplaint(state.input, state.calc, state.findings);
  }

  function evidenceKey(id) { return 'wk-evidence-' + id; }

  function renderEvidence() {
    var ul = $('evidence-list');
    ul.innerHTML = '';
    WK.EVIDENCE.forEach(function (ev) {
      var li = document.createElement('li');
      var id = 'ev-' + ev.id;
      var saved = false;
      try { saved = localStorage.getItem(evidenceKey(ev.id)) === '1'; } catch (e) {}
      li.innerHTML = '<label class="check"><input type="checkbox" id="' + id + '"' + (saved ? ' checked' : '') + '>' +
        '<span>' + esc(isEn() ? ev.en : ev.ko) + '</span></label>';
      ul.appendChild(li);
      li.querySelector('input').addEventListener('change', function (e) {
        try { localStorage.setItem(evidenceKey(ev.id), e.target.checked ? '1' : '0'); } catch (err) {}
      });
    });
  }

  function renderSteps() {
    var ol = $('steps-list');
    ol.innerHTML = WK.STEPS.map(function (s) {
      var c = isEn() ? s.en : s.ko;
      return '<li><span class="step-badge">' + esc(s.n) + '</span><div><strong>' + esc(c[0]) + '</strong><p>' + esc(c[1]) + '</p></div></li>';
    }).join('');
  }

  function renderContacts() {
    var ul = $('contacts-list');
    ul.innerHTML = WK.CONTACTS.map(function (c) {
      var label = isEn() ? c.labelEn : c.label;
      var value = isEn() ? c.valueEn : c.value;
      return '<li><span class="contact-label">' + esc(label) + '</span>' +
        '<a href="' + esc(c.href) + '"' + (/^https?:/.test(c.href) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(value) + '</a></li>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Utilities                                                          */
  /* ------------------------------------------------------------------ */

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); el.hidden = true; }, 1600);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (e) { reject(e); }
    });
  }

  function downloadText(filename, text) {
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  /* ------------------------------------------------------------------ */
  /* Events & init                                                      */
  /* ------------------------------------------------------------------ */

  function bind() {
    $('lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      try { localStorage.setItem('wk-lang', state.lang); } catch (e) {}
      applyLanguage();
      renderSamples();
      renderEvidence();
      renderSteps();
      renderContacts();
      if (state.ran) recompute(true);
    });

    $('run-btn').addEventListener('click', runCheck);
    $('hero-demo-btn').addEventListener('click', function () { loadSample('s1', true); });
    $('hero-scroll-btn').addEventListener('click', function () {
      var y = $('step-input').getBoundingClientRect().top + window.pageYOffset - 14;
      window.scrollTo(0, y);
    });

    $('clear-contract').addEventListener('click', function () { $('contract-text').value = ''; });
    $('clear-payslip').addEventListener('click', function () { $('payslip-text').value = ''; });

    ['f-year', 'f-hourly', 'f-weekly', 'f-month-hours', 'f-ot', 'f-night', 'f-holiday', 'f-holiday-over8',
      'f-five', 'f-holiday-status', 'f-attended', 'f-probation', 'f-paid', 'f-months',
      'f-contract-delivered', 'f-statement-delivered', 'f-insured', 'f-worker', 'f-workplace'
    ].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () { recompute(true); });
      el.addEventListener('change', function () { recompute(true); });
    });

    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = $(btn.getAttribute('data-copy'));
        if (!el) return;
        copyText(el.textContent).then(function () {
          toast(t('act_copied'));
        }).catch(function () {
          var r = document.createRange();
          r.selectNodeContents(el);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          toast(t('act_copied'));
        });
      });
    });

    $('download-complaint').addEventListener('click', function () {
      if (!state.calc) return;
      downloadText(isEn() ? 'labour_complaint_draft.txt' : '진정서_초안.txt', $('complaint-out').textContent);
    });
    $('print-btn').addEventListener('click', function () { window.print(); });
  }

  function init() {
    try {
      var saved = localStorage.getItem('wk-lang');
      if (saved === 'en' || saved === 'ko') state.lang = saved;
    } catch (e) {}
    applyLanguage();
    renderSamples();
    renderEvidence();
    renderSteps();
    renderContacts();
    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.WKApp = {
    state: state,
    runCheck: runCheck,
    loadSample: loadSample,
    recompute: recompute,
    setLang: function (l) { state.lang = l; applyLanguage(); renderSamples(); renderEvidence(); renderSteps(); renderContacts(); if (state.ran) recompute(true); }
  };
})();
