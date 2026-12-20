/* WageKeeper / 시급지기 — tolerant Korean payslip & contract reader.
   Reads what it can, leaves the rest for the user to confirm in the form.
   Plain script. Exposes window.WKParse.parse(contractText, payslipText). */
(function () {
  'use strict';

  var SIMPLE_LABOUR = /(단순\s*노무|서빙|계산|진열|포장|청소|주문|대응|배달|음료|커피|매장|판매|분류|조리|주방|설거지|카운터|캐셔|상품\s*정리|홀\s*서빙|포장\s*업무)/;

  function normalize(text) {
    return String(text || '')
      .replace(/\r\n/g, '\n')
      .replace(/\u00a0/g, ' ')
      .replace(/：/g, ':')
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
  }

  function toNum(s) {
    if (s === null || s === undefined) return 0;
    return Number(String(s).replace(/,/g, '').replace(/\s/g, '')) || 0;
  }

  function firstMatch(re, text) {
    var m = re.exec(text);
    return m ? m : null;
  }

  function parse(contractText, payslipText) {
    var contract = normalize(contractText);
    var payslip = normalize(payslipText);
    var both = (payslip + '\n' + contract).trim();

    var res = {
      year: null, month: null,
      hourly: 0, weekly: 0, monthHours: 0,
      overtime: 0, night: 0, holiday: 0, holidayOver8: 0,
      hasFivePlus: null, probationMode: 'none', probationMentioned: false,
      contractMonths: null, probationMonths: null, simpleLabour: false,
      holidayStatus: null,
      paidTotal: 0, payItems: [], deductions: [],
      payKinds: { base: null, holidayPay: null, overtime: null, night: null, holidayPremium: null, allowance: 0 },
      workplace: '', worker: '',
      found: { hourly: false, weekly: false, monthHours: false, paid: false, five: false, probation: false, holiday: false }
    };

    /* ---- year & month (payslip first) ---- */
    var ym = firstMatch(/(20\d{2})\s*년\s*(1[0-2]|0?[1-9])\s*월/, payslip) || firstMatch(/(20\d{2})\s*년\s*(1[0-2]|0?[1-9])\s*월/, contract);
    if (ym) { res.year = Number(ym[1]); res.month = Number(ym[2]); }
    else {
      var yOnly = firstMatch(/(20\d{2})\s*년/, both) || firstMatch(/(20\d{2})[-./]\s*\d{1,2}[-./]\s*\d{1,2}/, payslip);
      if (yOnly) res.year = Number(yOnly[1]);
    }

    /* ---- workplace / worker ---- */
    var w = firstMatch(/근무처\s*:\s*([^\n]+)/, payslip) || firstMatch(/근무처\s*:\s*([^\n]+)/, contract);
    if (w) res.workplace = w[1].replace(/\(.*?\)/g, '').trim();
    var wr = firstMatch(/근로자\s*:\s*([^\n(]+)/, payslip) || firstMatch(/근로자\s*:\s*([^\n(]+)/, contract);
    if (wr) res.worker = wr[1].trim();

    /* ---- payslip lines: pay items, deductions, total ---- */
    var section = null;
    var lines = payslip.split('\n');
    lines.forEach(function (raw) {
      var l = raw.trim();
      if (!l) return;
      if (/^\[?\s*지급\s*(?:항목|내역|사항)\s*\]?$/.test(l)) { section = 'pay'; return; }
      if (/^\[?\s*공제\s*(?:항목|내역|사항)\s*\]?$/.test(l)) { section = 'deduct'; return; }
      if (/^\[?\s*(?:합계|총계|정산|계)\s*\]?$/.test(l)) { section = 'total'; return; }

      var mt = l.match(/(지급\s*계|지급\s*총액|지급\s*합계|급여\s*총액|총\s*지급액|세전\s*급여)\s*:\s*(?:₩)?\s*([\d,]+)\s*원/);
      if (mt) { res.paidTotal = toNum(mt[2]); res.found.paid = true; return; }
      if (/(공제\s*계|공제\s*합계|실\s*지급액|실수령액|차인지급액)/.test(l)) return;

      var mi = l.match(/^(.+?)\s*:\s*(?:₩)?\s*([\d,]+)\s*원?\s*$/);
      if (!mi) return;
      var label = mi[1].trim();
      var amount = toNum(mi[2]);
      var kind = payKind(label);
      var isDeduct = /(국민연금|건강보험|장기요양|고용보험|산재보험|소득세|지방소득세|주민세|지각|결근|공제|유니폼|복장|교육비|배상|변상|보증금|안전교육|식대\s*공제|기숙사)/.test(label);

      if (section === 'deduct' || (section !== 'pay' && isDeduct && !kind)) {
        res.deductions.push({ label: label, amount: amount });
        return;
      }
      if (kind) {
        res.payItems.push({ label: label, amount: amount, kind: kind });
        return;
      }
      if (isDeduct) res.deductions.push({ label: label, amount: amount });
    });

    if (res.paidTotal <= 0) {
      var sum = 0;
      res.payItems.forEach(function (it) { sum += it.amount; });
      if (sum > 0) { res.paidTotal = sum; res.found.paid = true; }
    }

    /* ---- pay item kinds & hours from labels ---- */
    res.payItems.forEach(function (it) {
      var k = it.kind;
      if (k === 'allowance') { res.payKinds.allowance += it.amount; return; }
      if (res.payKinds[k] === null) res.payKinds[k] = it.amount;
      var hm = it.label.match(/(\d+(?:\.\d+)?)\s*시간/);
      if (hm) {
        var h = Number(hm[1]);
        if (k === 'base' && !res.found.monthHours) { res.monthHours = h; res.found.monthHours = true; }
        if (k === 'overtime' && !res.found.overtimeItem) { res.overtime = h; res.found.overtimeItem = true; }
        if (k === 'night' && !res.found.nightItem) { res.night = h; res.found.nightItem = true; }
        if (k === 'holidayPremium' && !res.found.holidayItem) { res.holiday = h; res.found.holidayItem = true; }
      }
    });

    /* ---- hourly ---- */
    var hm = firstMatch(/(?:시급|시간급|기본\s*시급)\s*:\s*(?:₩)?\s*([\d,]+)\s*원?/, payslip)
      || firstMatch(/(?:시급|시간급|기본\s*시급)\s*:\s*(?:₩)?\s*([\d,]+)\s*원?/, contract)
      || firstMatch(/(?:시급|시간급)\s*(?:₩)?\s*([\d,]+)\s*원/, both);
    if (hm) { res.hourly = toNum(hm[1]); res.found.hourly = true; }

    /* ---- weekly scheduled hours ---- */
    var wm = firstMatch(/(?:주\s*(?:소정\s*)?근로\s*시간|주당\s*(?:소정\s*)?근로\s*시간|소정\s*근로\s*시간)\s*:\s*(?:1주\s*|주\s*)?(\d+(?:\.\d+)?)\s*시간/, payslip)
      || firstMatch(/(?:주\s*(?:소정\s*)?근로\s*시간|주당\s*(?:소정\s*)?근로\s*시간|소정\s*근로\s*시간)\s*:\s*(?:1주\s*|주\s*)?(\d+(?:\.\d+)?)\s*시간/, contract)
      || firstMatch(/주\s*(\d+(?:\.\d+)?)\s*시간/, both);
    if (wm) { res.weekly = Number(wm[1]); res.found.weekly = true; }

    /* ---- monthly scheduled hours ---- */
    var mm = firstMatch(/(?:이번\s*달\s*(?:소정\s*)?(?:근로\s*)?시간|월\s*소정\s*근로\s*시간|기본\s*근로\s*시간|총\s*근로\s*시간)\s*:\s*(\d+(?:\.\d+)?)\s*시간/, payslip)
      || firstMatch(/기본급\s*\(\s*(\d+(?:\.\d+)?)\s*시간\s*\)/, payslip)
      || firstMatch(/(?:이번\s*달\s*(?:소정\s*)?(?:근로\s*)?시간|기본\s*근로\s*시간)\s*:\s*(\d+(?:\.\d+)?)\s*시간/, contract);
    if (mm) { res.monthHours = Number(mm[1]); res.found.monthHours = true; }

    /* ---- overtime / night / holiday hours (payslip text, then contract) ---- */
    function hoursOf(reList) {
      for (var i = 0; i < reList.length; i++) {
        var m = firstMatch(reList[i], payslip) || firstMatch(reList[i], contract);
        if (m) return Number(m[1]);
      }
      return null;
    }
    var otH = hoursOf([
      /연장\s*(?:근로)?\s*수당\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/,
      /연장\s*(?:근로)?\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/,
      /(?:월|주)\s*연장\s*(?:근로)?\s*(\d+(?:\.\d+)?)\s*시간/
    ]);
    if (otH !== null && !res.found.overtimeItem) res.overtime = otH;
    var nightH = hoursOf([
      /야간\s*(?:근로)?\s*수당\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/,
      /야간\s*(?:근로)?\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/,
      /(?:월|주)\s*야간\s*(?:근로)?\s*(\d+(?:\.\d+)?)\s*시간/
    ]);
    if (nightH !== null && !res.found.nightItem) res.night = nightH;
    var holH = hoursOf([
      /휴일\s*(?:근로)?\s*수당\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/,
      /휴일\s*(?:근로)?\s*\(?\s*(\d+(?:\.\d+)?)\s*시간/
    ]);
    if (holH !== null && !res.found.holidayItem) res.holiday = holH;
    var over8 = firstMatch(/휴일[^\n]{0,12}?(?:8시간\s*초과|초과분)[^\n\d]{0,6}(\d+(?:\.\d+)?)\s*시간/, both);
    if (over8) res.holidayOver8 = Number(over8[1]);

    /* ---- 5+ employees ---- */
    if (/5\s*인\s*이상/.test(both)) { res.hasFivePlus = true; res.found.five = true; }
    else if (/5\s*인\s*미만|4\s*인\s*이하/.test(both)) { res.hasFivePlus = false; res.found.five = true; }
    else {
      var fm = firstMatch(/상시\s*근로자?\s*(?:수)?\s*:\s*(\d+)\s*명/, both);
      if (fm) { res.hasFivePlus = Number(fm[1]) >= 5; res.found.five = true; }
    }

    /* ---- contract length & probation ---- */
    var cm = null;
    var range = firstMatch(/계약\s*기간\s*:\s*(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\s*[~\-–—]+\s*(20\d{2})[-./](\d{1,2})[-./](\d{1,2})/, contract)
      || firstMatch(/계약\s*기간\s*:\s*(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\s*[~\-–—]+\s*(20\d{2})[-./](\d{1,2})[-./](\d{1,2})/, payslip);
    if (range) {
      var sy = +range[1], sm = +range[2], sd = +range[3], ey = +range[4], em = +range[5], ed = +range[6];
      cm = (ey - sy) * 12 + (em - sm) + (ed >= sd ? 1 : 0);
    }
    if (cm === null) {
      var cm2 = firstMatch(/(?:계약\s*기간|계약기간)[^\n]{0,20}?\(?\s*(\d+)\s*개월/, both)
        || firstMatch(/\((\d+)\s*개월\)/, both);
      if (cm2) cm = Number(cm2[1]);
    }
    res.contractMonths = cm;

    var probLines = both.split('\n').filter(function (line) {
      return /수습/.test(line) && !/수습[^\n]{0,14}(없음|없다|없|해당\s*없|미적용)/.test(line);
    });
    res.probationMentioned = probLines.length > 0;
    if (res.probationMentioned) {
      var pm = firstMatch(/수습\s*(?:기간)?\s*:\s*(?:입사일로부터\s*)?(\d+)\s*개월/, both)
        || firstMatch(/수습[^\n]{0,10}?(\d+)\s*개월/, both);
      var pmN = pm ? Number(pm[1]) : 3;
      res.probationMonths = pmN;
      var upMatch = firstMatch(/업무\s*:\s*([^\n]+)/, contract) || firstMatch(/업무\s*:\s*([^\n]+)/, payslip);
      res.simpleLabour = /단순\s*노무/.test(both) || (upMatch ? SIMPLE_LABOUR.test(upMatch[1]) : false);
      if (cm !== null && cm >= 12 && pmN <= 3 && !res.simpleLabour) res.probationMode = 'eligible';
      else if (cm !== null && (cm < 12 || pmN > 3 || res.simpleLabour)) res.probationMode = 'not_eligible';
      else if (cm === null) res.probationMode = 'none'; // unknown -> let the user choose
      res.found.probation = res.probationMode !== 'none';
    }

    /* ---- weekly-holiday pay status ---- */
    if (/주휴\s*수당[^\n]{0,16}포함|시급[^\n]{0,12}포함/.test(both)) {
      res.holidayStatus = 'included'; res.found.holiday = true;
    } else if (res.payKinds.holidayPay !== null) {
      res.holidayStatus = res.payKinds.holidayPay > 0 ? 'paid' : 'none';
      res.found.holiday = true;
    } else if (/주휴\s*수당\s*(?:없|미지급|지급하지|0\s*원)/.test(both)) {
      res.holidayStatus = 'none'; res.found.holiday = true;
    }

    return res;
  }

  function payKind(label) {
    if (/주휴/.test(label)) return 'holidayPay';
    if (/연장|잔업/.test(label)) return 'overtime';
    if (/야간|심야/.test(label)) return 'night';
    if (/휴일/.test(label)) return 'holidayPremium';
    if (/기본급|기본\s*시급|소정\s*근로|근로\s*임금|일급|시급\s*[×x]/.test(label)) return 'base';
    if (/식대|교통비|상여|성과|직책|야식|명절|복리|수당\s*합계/.test(label)) return 'allowance';
    return null;
  }

  window.WKParse = { parse: parse };
})();
