/* WageKeeper / 시급지기 — the rule book.
   Minimum-wage table, pay calculation, deduction classifier, clause scanner,
   extra duty checks, and the employer message / labour-office complaint drafts.
   Plain script. Exposes window.WK. */
(function () {
  'use strict';

  var MIN_WAGE = { 2024: 9860, 2025: 10030, 2026: 10320, 2027: 10700 };
  var MIN_WAGE_MONTH = { 2024: 2060740, 2025: 2096270, 2026: 2156880, 2027: 2236300 };
  var WEEKS_PER_MONTH = 4.345;

  function num(v) {
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }
  function r(n) { return Math.round(num(n)); }
  function won(n) {
    var s = Math.round(num(n)).toLocaleString('en-US');
    return '₩' + s;
  }
  function wonPlain(n) { return Math.round(num(n)).toLocaleString('en-US') + '원'; }

  /* ------------------------------------------------------------------ */
  /* Pay calculation                                                     */
  /* ------------------------------------------------------------------ */

  function computeChecks(input) {
    var year = Number(input.year) || 2026;
    if (!MIN_WAGE[year]) year = 2026;
    var minWage = MIN_WAGE[year];

    var probation = input.probation || 'none';
    var floor = probation === 'eligible' ? Math.round(minWage * 0.9) : minWage;

    var holidayStatus = input.holidayStatus || 'none';
    var hourly = num(input.hourly);

    // When the contract says "holiday pay included in the hourly rate", the
    // worked-hour equivalent is hourly / 1.2 (8 holiday hours per 40 worked).
    var included = holidayStatus === 'included';
    var contractWorkedHourly = (included && hourly > 0) ? hourly / 1.2 : hourly;
    var belowMin = contractWorkedHourly > 0 && contractWorkedHourly < floor;
    var hourlyDiff = belowMin ? (floor - contractWorkedHourly) : 0;
    var rate = Math.max(contractWorkedHourly || 0, floor); // the rate the law enforces

    var weekly = num(input.weekly);
    var monthHours = num(input.monthHours);
    if (monthHours <= 0 && weekly > 0) monthHours = weekly * WEEKS_PER_MONTH;
    if (weekly <= 0 && monthHours > 0) weekly = monthHours / WEEKS_PER_MONTH;
    var weeks = weekly > 0 ? Math.min(6, Math.max(0, monthHours / weekly)) : WEEKS_PER_MONTH;

    var ot = Math.max(0, num(input.overtimeHours));
    var night = Math.max(0, num(input.nightHours));
    var hol = Math.max(0, num(input.holidayHours));
    var hol8 = Math.min(hol, Math.max(0, num(input.holidayOver8)));
    var holWithin8 = Math.max(0, hol - hol8);

    var five = !!input.hasFivePlus;
    var attended = input.attended !== false;

    var holidayEligible = weekly >= 15 && attended;
    var holidayHoursPerWeek = holidayEligible ? (Math.min(weekly, 40) / 40) * 8 : 0;
    var holidayHoursMonth = holidayHoursPerWeek * weeks;

    var baseHours = monthHours + ot + hol;
    var owedBase = rate * baseHours;
    var owedHoliday = holidayHoursMonth * rate;
    var owedOT = five ? ot * rate * 0.5 : 0;
    var owedNight = five ? night * rate * 0.5 : 0;
    var owedHolidayPremium = five ? (holWithin8 * 0.5 + hol8 * 1.0) * rate : 0;

    var owedTotal = owedBase + owedHoliday + owedOT + owedNight + owedHolidayPremium;
    var paidTotal = num(input.paidTotal);
    var shortfall = Math.max(0, owedTotal - paidTotal);

    var totalPaidHours = baseHours + holidayHoursMonth;
    var effectiveHourly = totalPaidHours > 0 ? paidTotal / totalPaidHours : 0;
    var includedReal = included && hourly > 0 ? hourly / 1.2 : 0;

    return {
      year: year, minWage: minWage, minWageMonth: MIN_WAGE_MONTH[year],
      probation: probation, floor: floor, hourly: hourly,
      included: included, contractWorkedHourly: contractWorkedHourly,
      includedReal: includedReal, includedNeed: Math.round(minWage * 1.2),
      belowMin: belowMin, hourlyDiff: hourlyDiff, rate: rate,
      weekly: weekly, monthHours: monthHours, weeks: weeks,
      ot: ot, night: night, hol: hol, hol8: hol8,
      five: five, attended: attended,
      holidayStatus: holidayStatus, holidayEligible: holidayEligible,
      holidayHoursPerWeek: holidayHoursPerWeek, holidayHoursMonth: holidayHoursMonth,
      baseHours: baseHours,
      owedBase: r(owedBase), owedHoliday: r(owedHoliday), owedOT: r(owedOT),
      owedNight: r(owedNight), owedHolidayPremium: r(owedHolidayPremium),
      owedTotal: r(owedTotal), paidTotal: r(paidTotal), shortfall: r(shortfall),
      effectiveHourly: r(effectiveHourly), totalPaidHours: totalPaidHours
    };
  }

  /* ------------------------------------------------------------------ */
  /* Deductions                                                          */
  /* ------------------------------------------------------------------ */

  var LAWFUL_DEDUCTION = /(국민연금|건강보험|장기요양|노인장기요양|고용보험|산재보험|근로소득세|소득세|지방소득세|주민세)/;

  function classifyDeductions(list) {
    return (list || []).map(function (d) {
      var lawful = LAWFUL_DEDUCTION.test(d.label || '');
      return { label: d.label, amount: num(d.amount), lawful: lawful };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Clause scanner (text rules)                                         */
  /* ------------------------------------------------------------------ */

  var CLAUSE_RULES = [
    {
      id: 'holiday_included', sev: 'high',
      re: /(주휴\s*수당[^\n]{0,16}(포함|별도\s*없|지급하지|지급\s*안|없)|시급[^\n]{0,12}포함)/,
      ko: {
        title: '“주휴수당 포함” 문구가 있습니다',
        why: '주휴수당을 시급에 포함해 지급하려면 그 포함 시급이 최저임금 × 1.2 이상이어야 합니다. 보통의 최저시급에 “포함”이라고만 적었다면 실제 근로시간 기준 시급이 최저임금에 미달합니다.',
        basis: '근로기준법 제55조①·제18조③, 시행령 제30조 · 최저임금법 제6조③',
        ask: '명세서에 주휴수당을 별도 항목으로 표시하고, 포함 시급이라면 최저임금의 1.2배 이상으로 다시 계산해 달라고 요청하세요.'
      },
      en: {
        title: 'A "holiday pay included" clause',
        why: 'If holiday pay is folded into the hourly rate, the inclusive rate must be at least minimum wage × 1.2. Writing "included" next to the ordinary minimum rate leaves the real worked-hour rate below the minimum.',
        basis: 'Lab. Stds. Act art. 55①, 18③; Enforcement Decree art. 30; Min. Wage Act art. 6③',
        ask: 'Ask for weekly-holiday pay as a separate payslip line, or for the inclusive rate to be recalculated at 1.2 × minimum wage.'
      }
    },
    {
      id: 'late_fine', sev: 'high',
      re: /(지각|지연|조퇴)[^\n]{0,20}(공제|삭감|감급|벌금|위약|1분|분당|회당)/,
      ko: {
        title: '지각·조퇴에 대한 공제 조항',
        why: '법령이나 단체협약에 근거하지 않은 공제는 임금 전액 지급 원칙에 어긋납니다. 설령 취업규칙에 두더라도 1회 평균임금 1일분의 1/2, 월 임금총액의 1/10을 넘을 수 없습니다.',
        basis: '근로기준법 제43조①, 제95조',
        ask: '지각 공제를 빼고 실제 일한 시간만큼 전액 지급해 달라고 요청하세요.'
      },
      en: {
        title: 'A clause deducting pay for lateness',
        why: 'A deduction without a statute or collective agreement breaks the full-wage principle. Even in workplace rules, a penalty cannot exceed half a day\'s average wage per event or 1/10 of a month\'s wages.',
        basis: 'Lab. Stds. Act art. 43①, 95',
        ask: 'Ask for the lateness deduction to be removed and hours actually worked to be paid in full.'
      }
    },
    {
      id: 'absence_penalty', sev: 'high',
      re: /(무단\s*결근|결근|태만)[^\n]{0,20}(공제|삭감|감급|배제|2배|3배|징계|1일분|하루치)/,
      ko: {
        title: '결근·태만에 대한 과도한 공제 조항',
        why: '결근한 시간에 임금을 주지 않는 것은 가능하지만, 추가로 벌금처럼 급여를 깎는 것은 임금 전액 지급 원칙과 감급 한도에 어긋날 수 있습니다.',
        basis: '근로기준법 제43조①, 제95조',
        ask: '결근한 시간만 빼고 계산해 달라고 요청하고, 추가 공제는 근거를 확인하세요.'
      },
      en: {
        title: 'A clause deducting extra pay for absence',
        why: 'Not paying for hours not worked is fine, but taking extra pay as a penalty can break the full-wage principle and the statutory cap on fines.',
        basis: 'Lab. Stds. Act art. 43①, 95',
        ask: 'Ask for the calculation to exclude only the hours not worked, and check the basis for any extra deduction.'
      }
    },
    {
      id: 'forfeit_on_quitting', sev: 'high',
      re: /((3\s*개월|한\s*달|1\s*개월|2\s*개월|최소)[^\n]{0,25}(퇴사|그만두|중도|조기)[^\n]{0,25}(반환|공제|지급하지|지급\s*않|없|몰수|포기)|(퇴사|중도\s*퇴사)[^\n]{0,20}(급여|임금)[^\n]{0,12}(공제|반환|몰수|지급하지))/,
      ko: {
        title: '중도 퇴사 시 급여를 깎는 조항',
        why: '근로자가 그만둔 것을 이유로 이미 일한 급여를 깎거나 돌려받는 것은 위약금 예정 금지(제20조)와 임금 전액 지급 원칙(제43조①)에 어긋나 무효입니다.',
        basis: '근로기준법 제20조, 제43조①',
        ask: '“근무 기간을 채우지 않으면 급여를 공제한다”는 조항은 효력이 없다고 알리고, 일한 만큼 전액 지급을 요청하세요.'
      },
      en: {
        title: 'A clause cutting pay if you quit early',
        why: 'Withholding or clawing back wages already earned because you resigned is a prohibited penalty (art. 20) and breaks the full-wage principle (art. 43①). It is void.',
        basis: 'Lab. Stds. Act art. 20, 43①',
        ask: 'Tell them the "no early resignation or forfeit pay" clause has no effect, and ask for all hours worked to be paid.'
      }
    },
    {
      id: 'penalty', sev: 'mid',
      re: /(위약금|손해배상)[^\n]{0,20}(예정|공제|청구|배상|선지급|포기)/,
      ko: {
        title: '위약금·손해배상 예정 조항',
        why: '근로계약에 위약금이나 손해배상 예정을 정하는 것은 금지됩니다. 손해가 실제로 생기면 실제 손해만 다툴 수 있을 뿐, 급여에서 미리 빼는 것은 무효입니다.',
        basis: '근로기준법 제20조',
        ask: '위약금 조항을 삭제하고, 공제가 있었다면 돌려 달라고 요청하세요.'
      },
      en: {
        title: 'A liquidated-damages / penalty clause',
        why: 'Fixing a penalty or pre-agreed damages in a contract of employment is prohibited. Only real, proven loss can be claimed — not taken from wages in advance.',
        basis: 'Lab. Stds. Act art. 20',
        ask: 'Ask for the clause to be removed and any deduction refunded.'
      }
    },
    {
      id: 'inclusive_wage', sev: 'high',
      re: /(포괄\s*임금|제\s*수당\s*포함|수당\s*일체\s*포함|제수당은\s*기본급에\s*포함|기본급에\s*포함)/,
      ko: {
        title: '“제수당 포함” 포괄임금 문구',
        why: '알바처럼 근로시간을 정확히 계산할 수 있는 사업장에서는 연장·야간·휴일 수당을 “포함”으로 뭉뚱그리기 어렵습니다. 실제 근로시간에 비해 빠진 수당이 없는지 계산해야 합니다.',
        basis: '근로기준법 제56조, 제48조②',
        ask: '연장·야간·휴일 근로시간을 명세서에 적고, 가산수당을 별도로 계산해 달라고 요청하세요.'
      },
      en: {
        title: 'An "all allowances included" clause',
        why: 'Where hours can be measured exactly — as with part-time shifts — overtime, night and holiday premiums cannot simply be bundled into a fixed sum. Check what the real hours should earn.',
        basis: 'Lab. Stds. Act art. 56, 48②',
        ask: 'Ask for the premium hours to be listed on the payslip and the premiums calculated separately.'
      }
    },
    {
      id: 'no_premiums', sev: 'high',
      re: /((연장|야간|휴일)[^\n]{0,12}(근로)?\s*수당[^\n]{0,10}(없|지급하지|지급\s*않|별도\s*없|미지급|0원))/,
      ko: {
        title: '가산수당을 지급하지 않는다는 문구',
        why: '상시 5인 이상 사업장은 연장·야간·휴일 근로에 통상임금의 50%(휴일 8시간 초과는 100%) 이상을 가산해 지급해야 합니다.',
        basis: '근로기준법 제56조, 제11조①',
        ask: '상시 근로자 수를 확인하고, 5인 이상이면 가산수당을 다시 계산해 달라고 요청하세요.'
      },
      en: {
        title: 'A clause saying premiums are not paid',
        why: 'Workplaces with 5 or more employees must add at least 50% (100% for holiday work over 8 h) to overtime, night and holiday hours.',
        basis: 'Lab. Stds. Act art. 56, 11①',
        ask: 'Confirm the number of regular employees; if 5 or more, ask for the premiums to be recalculated.'
      }
    },
    {
      id: 'no_annual', sev: 'high',
      re: /연차[^\n]{0,14}(없|미부여|지급하지|지급\s*않|포기|안\s*줌)/,
      ko: {
        title: '연차 유급휴가를 주지 않는다는 문구',
        why: '상시 5인 이상 사업장에서는 1년 미만은 1개월 개근 시 1일, 1년 이상 80% 출근 시 15일의 연차 유급휴가가 법으로 정해져 있습니다. 이를 0으로 정하는 조항은 효력이 없습니다.',
        basis: '근로기준법 제60조, 제11조①',
        ask: '상시 근로자 수를 확인하고, 5인 이상이면 연차 일수와 미사용 수당을 요청하세요.'
      },
      en: {
        title: 'A clause denying annual leave',
        why: 'With 5+ employees the law gives 1 paid leave day per month of full attendance in the first year and 15 days after a year at 80% attendance. A clause setting this to zero has no effect.',
        basis: 'Lab. Stds. Act art. 60, 11①',
        ask: 'Confirm the workplace size; if 5+, ask for your annual-leave days and unused-leave pay.'
      }
    },
    {
      id: 'no_severance', sev: 'mid',
      re: /퇴직금[^\n]{0,14}(없|지급하지|지급\s*않|포기|미지급)/,
      ko: {
        title: '퇴직금을 주지 않는다는 문구',
        why: '1년 이상 계속 근로하고 4주 평균 1주 15시간 이상 일했다면 퇴직금은 법정 권리입니다. 포기 각서도 효력이 없습니다.',
        basis: '근로자퇴직급여 보장법 제4조, 제2조',
        ask: '1년 이상 근무할 예정이라면 퇴직금 적립·지급 방식을 확인하세요.'
      },
      en: {
        title: 'A clause denying severance pay',
        why: 'After 12 months of continuous work with 15+ hours a week, severance pay is a statutory right and a waiver has no effect.',
        basis: 'Guarantee of Retirement Benefits Act art. 4, 2',
        ask: 'If you expect to stay 12+ months, check how severance will be accrued and paid.'
      }
    },
    {
      id: 'four_insurances', sev: 'mid',
      re: /((4대\s*보험|사대\s*보험|국민연금|건강보험)[^\n]{0,22}(나중|추후|미가입|제외|없|근로자\s*부담|전액|않)|(3\.3\s*%|프리랜서|사업소득))/,
      ko: {
        title: '4대보험 가입을 피하거나 근로자를 부담시키는 문구',
        why: '근로자로 일하면 요건에 따라 4대보험이 의무 적용되고 사업주가 가입·신고해야 합니다. “알바는 해당 없음”, “3.3% 프리랜서” 처리는 실제 근무 형태와 다르면 문제가 됩니다.',
        basis: '국민연금법 제6조, 국민건강보험법 제6조, 고용보험법 제10조, 산업재해보상보험법 제6조',
        ask: '실제 근무 형태(지휘·감독, 정해진 시간)를 기준으로 4대보험 가입 여부를 확인해 달라고 요청하세요.'
      },
      en: {
        title: 'A clause avoiding social insurance or shifting it to you',
        why: 'Employees must be enrolled in Korea\'s four social insurances once the conditions are met, and the employer registers them. "Part-timers are exempt" or "3.3% freelancer" can be wrong if you work under direction and fixed hours.',
        basis: 'National Pension Act art. 6; National Health Insurance Act art. 6; Employment Insurance Act art. 10; Industrial Accident Act art. 6',
        ask: 'Ask for enrolment to be reviewed against how you actually work (under direction, fixed hours).'
      }
    },
    {
      id: 'uniform_fee', sev: 'mid',
      re: /(유니폼|복장|명찰|교육비|보증금|장비|안전화)[^\n]{0,16}(공제|구입|부담|예치|차감|회수)/,
      ko: {
        title: '유니폼·교육비·보증금 명목의 공제 조항',
        why: '사업 운영에 필요한 복장·교육·장비 비용을 근로자 급여에서 공제하는 것은 원칙적으로 임금 전액 지급 원칙에 어긋납니다. 보증금 예치도 금지됩니다.',
        basis: '근로기준법 제43조①, 제20조',
        ask: '이 항목을 공제하지 말고 사업주가 부담해야 한다고 요청하세요.'
      },
      en: {
        title: 'Deductions for uniform, training or deposit',
        why: 'Taking the cost of uniforms, training or equipment needed for the business out of wages breaks the full-wage principle, and deposits from workers are prohibited.',
        basis: 'Lab. Stds. Act art. 43①, 20',
        ask: 'Ask for these items not to be deducted — they are the employer\'s cost.'
      }
    },
    {
      id: 'substitute_forced', sev: 'mid',
      re: /대타[^\n]{0,22}(의무|반드시|못\s*구하면|강요|구해야|책임)|(못\s*구하면)[^\n]{0,16}(결근|징계|공제)/,
      ko: {
        title: '대타를 못 구하면 불이익을 주는 문구',
        why: '대타를 구하는 것은 근로자의 의무가 아닙니다. 대타를 못 구했다는 이유로 결근 처리하거나 급여를 공제하면 임금 전액 지급 원칙 위반입니다.',
        basis: '근로기준법 제43조①, 제20조',
        ask: '대타 실패를 이유로 한 공제·징계 조항은 받아들이지 말고 삭제를 요청하세요.'
      },
      en: {
        title: 'A clause punishing you if you cannot find a cover',
        why: 'Finding someone to cover a shift is not a legal duty of the worker; deducting pay or marking absence for failing to do so breaks the full-wage principle.',
        basis: 'Lab. Stds. Act art. 43①, 20',
        ask: 'Ask for the clause to be removed; do not accept pay deductions for failed cover.'
      }
    },
    {
      id: 'break_none', sev: 'mid',
      re: /휴게\s*시간[^\n]{0,14}(없|미부여|별도\s*없|제외|지급하지)|(식사\s*시간[^\n]{0,10}(없|제외))/,
      ko: {
        title: '휴게시간을 주지 않는다는 문구',
        why: '근로시간이 4시간이면 30분 이상, 8시간이면 1시간 이상의 휴게시간을 근로 도중에 주어야 합니다(2026.12.10 개정으로 4시간 근로 시 근로자가 명시적으로 원할 때만 생략 가능).',
        basis: '근로기준법 제54조',
        ask: '휴게시간을 실제로 쉴 수 있게 해 달라고 요청하세요.'
      },
      en: {
        title: 'A clause giving no rest break',
        why: 'A worker gets at least 30 minutes\' rest during 4 hours of work and 1 hour during 8 hours (from 10 Dec 2026, a 4-hour shift may skip the break only at the worker\'s explicit request).',
        basis: 'Lab. Stds. Act art. 54',
        ask: 'Ask for the break to be actually given during the shift.'
      }
    },
    {
      id: 'contract_later', sev: 'mid',
      re: /(계약서|근로계약)[^\n]{0,16}(나중|추후|작성하지|없|생략|구두)/,
      ko: {
        title: '근로계약서를 나중에 쓰거나 구두로만 정한다는 문구',
        why: '사용자는 근로계약을 맺을 때 임금·소정근로시간·휴일·연차를 적은 서면을 바로 교부해야 합니다. 어기면 과태료 대상입니다.',
        basis: '근로기준법 제17조, 제116조',
        ask: '계약서를 서면으로 받고, 시급·근무시간·주휴·수당을 적어 달라고 요청하세요.'
      },
      en: {
        title: 'A clause saying the contract comes later or is oral',
        why: 'The employer must hand over the wage, hours, holidays and leave in writing at the time of hiring. Breach carries a fine.',
        basis: 'Lab. Stds. Act art. 17, 116',
        ask: 'Ask for a written contract stating the rate, hours, holiday pay and premiums.'
      }
    },
    {
      id: 'statement_none', sev: 'mid',
      re: /(명세서|급여\s*내역)[^\n]{0,12}(없|안\s*주|미교부|생략|구두)/,
      ko: {
        title: '임금명세서를 주지 않는다는 문구',
        why: '사용자는 임금을 줄 때마다 구성항목·계산방법·공제 내역을 적은 임금명세서를 교부해야 합니다. 사업장 규모와 관계없이 의무입니다.',
        basis: '근로기준법 제48조②, 제116조②',
        ask: '매 급여일마다 임금명세서를 문자·이메일 등으로 받을 수 있게 해 달라고 요청하세요.'
      },
      en: {
        title: 'A clause saying no pay statement is given',
        why: 'A pay statement listing each item, its calculation and deductions must be given on every payday, regardless of workplace size.',
        basis: 'Lab. Stds. Act art. 48②, 116②',
        ask: 'Ask to receive a pay statement each payday by message or email.'
      }
    },
    {
      id: 'damage_liability', sev: 'mid',
      re: /(파손|분실|사고|훼손)[^\n]{0,20}(배상|변상|공제|책임|전액)/,
      ko: {
        title: '파손·분실을 이유로 한 배상·공제 조항',
        why: '근로자의 고의나 중대한 과실이 아닌 한, 사업장 물건의 파손을 이유로 급여에서 자동으로 빼는 것은 위법입니다.',
        basis: '근로기준법 제43조①, 제20조',
        ask: '고의·중과실이 없다면 공제하지 말라고 요청하세요.'
      },
      en: {
        title: 'A clause charging you for damage or loss',
        why: 'Unless the worker acted intentionally or with gross negligence, taking the cost of broken items out of wages automatically is unlawful.',
        basis: 'Lab. Stds. Act art. 43①, 20',
        ask: 'If it was not intentional or grossly negligent, ask for the deduction to be cancelled.'
      }
    }
  ];

  // Computed, non-text findings. Text lives here so ko/en stay together.
  var COMPUTED_TEXT = {
    min_wage_below: {
      sev: 'high',
      ko: {
        title: '계약 시급이 최저임금보다 낮습니다',
        why: '계약 시급 {hourly}원은 {year}년 최저임금 {min}원보다 시간당 {diff}원 낮습니다. 최저임금에 미치지 못하는 계약 부분은 무효이고, 최저임금액으로 지급하기로 한 것으로 봅니다. 위반 사업주는 3년 이하 징역 또는 2천만원 이하 벌금에 처해질 수 있습니다.',
        basis: '최저임금법 제6조①③, 제28조',
        ask: '시급을 {min}원 이상으로 올려 다시 계산해 달라고 요청하세요.'
      },
      en: {
        title: 'The contract rate is below the minimum wage',
        why: 'The contract rate of {hourly} is {diff} per hour below the {year} minimum of {min}. The shortfall is void and the minimum wage is deemed agreed. An employer who pays less can face up to 3 years in prison or a ₩20 million fine.',
        basis: 'Minimum Wage Act art. 6①③, 28',
        ask: 'Ask for the rate to be raised to at least {min} and the pay recalculated.'
      }
    },
    probation_unlawful: {
      sev: 'high',
      ko: {
        title: '수습 90% 감액 요건을 갖추지 못했습니다',
        why: '최저임금 90% 감액은 ① 1년 이상의 기간을 정한 근로계약, ② 수습 시작 후 3개월 이내, ③ 단순노무업무가 아닌 경우를 모두 갖춰야 합니다. 하나라도 빠지면 최저임금 전액({min}원)을 지급해야 합니다.',
        basis: '최저임금법 제5조②, 시행령 제3조',
        ask: '최저임금 전액 기준으로 시급과 이번 달 급여를 다시 계산해 달라고 요청하세요.'
      },
      en: {
        title: 'The probation discount conditions are not met',
        why: 'The 90% minimum-wage discount needs all three: a contract of 12 months or more, the first 3 months of probation, and work that is not simple labour. If one is missing, the full minimum ({min}) applies.',
        basis: 'Minimum Wage Act art. 5②; Enforcement Decree art. 3',
        ask: 'Ask for the hourly rate and this month\'s pay to be recalculated at the full minimum wage.'
      }
    },
    holiday_missing: {
      sev: 'high',
      ko: {
        title: '주휴수당이 지급되지 않았습니다',
        why: '주 {weekly}시간(4주 평균 15시간 이상)을 일하고 소정근로일을 개근했다면 매주 유급휴일(주휴수당)이 발생합니다. 5인 미만 사업장에도 적용됩니다. 이번 달 기준 약 {amount}원입니다.',
        basis: '근로기준법 제55조①, 제18조③, 시행령 제30조',
        ask: '주휴수당을 별도 항목으로 계산해 지급해 달라고 요청하세요.'
      },
      en: {
        title: 'Weekly-holiday pay is missing',
        why: 'Working {weekly} hours a week (15+ on a 4-week average) with full attendance earns one paid holiday day per week — even in workplaces under 5 staff. About {amount} this month.',
        basis: 'Lab. Stds. Act art. 55①, 18③; Enforcement Decree art. 30',
        ask: 'Ask for weekly-holiday pay to be calculated and paid as a separate item.'
      }
    },
    holiday_included_short: {
      sev: 'high',
      ko: {
        title: '“주휴수당 포함 시급”이 최저임금에 미달합니다',
        why: '시급 {hourly}원을 주휴수당 포함으로 보면 실제 근로시간 기준 시급은 {eff}원으로, 최저임금 {min}원보다 낮습니다. 2026년 기준 주휴 포함 시급은 최저임금 × 1.2 = {need}원 이상이어야 합니다.',
        basis: '근로기준법 제55조①, 최저임금법 제6조①③',
        ask: '주휴수당을 별도로 지급하거나, 포함 시급을 {need}원 이상으로 올려 달라고 요청하세요.'
      },
      en: {
        title: '"Holiday pay included" rate is below the minimum wage',
        why: 'Reading {hourly} as holiday-inclusive leaves a worked-hour rate of {eff}, below the {min} minimum. For 2026 an inclusive rate must be at least minimum × 1.2 = {need}.',
        basis: 'Lab. Stds. Act art. 55①; Minimum Wage Act art. 6①③',
        ask: 'Ask for holiday pay separately, or for the inclusive rate to be raised to at least {need}.'
      }
    },
    night_missing: {
      sev: 'high',
      ko: {
        title: '야간근로 가산수당이 지급되지 않았습니다',
        why: '상시 5인 이상 사업장에서 오후 10시부터 오전 6시 사이에 일하면 통상임금의 50% 이상을 가산해야 합니다. 이번 달 야간근로 {hours}시간 기준 약 {amount}원입니다.',
        basis: '근로기준법 제56조③',
        ask: '야간근로 가산수당을 계산해 지급해 달라고 요청하세요.'
      },
      en: {
        title: 'Night-work premium was not paid',
        why: 'With 5 or more employees, work between 22:00 and 06:00 earns at least a 50% premium. About {amount} for {hours} night hours this month.',
        basis: 'Lab. Stds. Act art. 56③',
        ask: 'Ask for the night-work premium to be calculated and paid.'
      }
    },
    overtime_missing: {
      sev: 'high',
      ko: {
        title: '연장근로 가산수당이 지급되지 않았습니다',
        why: '상시 5인 이상 사업장에서 소정근로시간을 넘겨 일하면 통상임금의 50% 이상을 가산해야 합니다. 이번 달 연장근로 {hours}시간 기준 약 {amount}원입니다.',
        basis: '근로기준법 제56조①',
        ask: '연장근로 가산수당을 계산해 지급해 달라고 요청하세요.'
      },
      en: {
        title: 'Overtime premium was not paid',
        why: 'With 5 or more employees, hours beyond the agreed schedule earn at least a 50% premium. About {amount} for {hours} overtime hours this month.',
        basis: 'Lab. Stds. Act art. 56①',
        ask: 'Ask for the overtime premium to be calculated and paid.'
      }
    },
    holiday_premium_missing: {
      sev: 'high',
      ko: {
        title: '휴일근로 가산수당이 지급되지 않았습니다',
        why: '상시 5인 이상 사업장에서 휴일에 일하면 8시간 이내는 50%, 8시간 초과는 100%를 가산해야 합니다. 이번 달 휴일근로 {hours}시간 기준 약 {amount}원입니다.',
        basis: '근로기준법 제56조②',
        ask: '휴일근로 가산수당을 계산해 지급해 달라고 요청하세요.'
      },
      en: {
        title: 'Holiday-work premium was not paid',
        why: 'With 5 or more employees, holiday work earns 50% extra up to 8 hours and 100% beyond that. About {amount} for {hours} holiday hours this month.',
        basis: 'Lab. Stds. Act art. 56②',
        ask: 'Ask for the holiday-work premium to be calculated and paid.'
      }
    },
    five_below_note: {
      sev: 'info',
      ko: {
        title: '상시 5인 미만 사업장입니다',
        why: '상시 5인 미만이면 연장·야간·휴일 가산수당과 연차 유급휴가 규정은 적용되지 않습니다. 다만 최저임금·주휴수당·퇴직금·근로계약서·임금명세서 의무는 그대로 적용됩니다.',
        basis: '근로기준법 제11조①, 제55조①',
        ask: '가산수당은 청구할 수 없지만, 최저임금과 주휴수당은 꼭 확인하세요.'
      },
      en: {
        title: 'Workplace with fewer than 5 employees',
        why: 'Overtime, night and holiday premiums and annual leave do not apply under 5 employees. Minimum wage, weekly-holiday pay, severance, the written contract and the pay statement still do.',
        basis: 'Lab. Stds. Act art. 11①, 55①',
        ask: 'Premiums are not owed here, but check the minimum wage and holiday pay.'
      }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function scanClauses(text) {
    var out = [];
    if (!text) return out;
    var lines = String(text).split(/\r?\n/);
    CLAUSE_RULES.forEach(function (rule) {
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(rule.re);
        if (m) {
          out.push({
            id: rule.id, sev: rule.sev, ko: rule.ko, en: rule.en,
            quote: lines[i].trim(), hit: m[0]
          });
          break;
        }
      }
    });
    return out;
  }

  function fill(str, p) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return p[k] === undefined ? '' : p[k];
    });
  }

  /* ------------------------------------------------------------------ */
  /* Findings + extras                                                   */
  /* ------------------------------------------------------------------ */

  function buildFindings(input, calc, contractText, payslipItems) {
    var findings = [];
    var pi = payslipItems || {};

    function pushComputed(id, params) {
      var t = COMPUTED_TEXT[id];
      if (!t) return;
      findings.push({
        id: id, sev: t.sev,
        ko: { title: fill(t.ko.title, params), why: fill(t.ko.why, params), basis: t.ko.basis, ask: fill(t.ko.ask, params) },
        en: { title: fill(t.en.title, params), why: fill(t.en.why, params), basis: t.en.basis, ask: fill(t.en.ask, params) },
        quote: '', hit: ''
      });
    }

    if (calc.belowMin) {
      pushComputed('min_wage_below', {
        hourly: wonPlain(calc.contractWorkedHourly), year: calc.year,
        min: wonPlain(calc.minWage), diff: wonPlain(calc.hourlyDiff)
      });
    }
    if (input.probation === 'not_eligible') {
      pushComputed('probation_unlawful', { min: wonPlain(calc.minWage) });
    }
    if (calc.holidayStatus === 'included' && calc.hourly > 0 && calc.includedReal < calc.floor) {
      pushComputed('holiday_included_short', {
        hourly: wonPlain(calc.hourly), eff: wonPlain(calc.includedReal),
        min: wonPlain(calc.floor), need: wonPlain(calc.includedNeed)
      });
    }
    if (calc.holidayEligible && calc.holidayStatus === 'none' && calc.owedHoliday > 0) {
      pushComputed('holiday_missing', { weekly: calc.weekly, amount: wonPlain(calc.owedHoliday) });
    }
    if (calc.five && calc.owedNight > 0 && (pi.night === 0 || pi.night === null || pi.night === undefined)) {
      pushComputed('night_missing', { hours: calc.night, amount: wonPlain(calc.owedNight) });
    }
    if (calc.five && calc.owedOT > 0 && (pi.overtime === 0 || pi.overtime === null || pi.overtime === undefined)) {
      pushComputed('overtime_missing', { hours: calc.ot, amount: wonPlain(calc.owedOT) });
    }
    if (calc.five && calc.owedHolidayPremium > 0 && (pi.holidayPremium === 0 || pi.holidayPremium === null || pi.holidayPremium === undefined)) {
      pushComputed('holiday_premium_missing', { hours: calc.hol, amount: wonPlain(calc.owedHolidayPremium) });
    }
    if (!calc.five) {
      pushComputed('five_below_note', {});
    }

    var textual = scanClauses(contractText);
    // avoid duplicate topics (e.g. computed probation + text probation mention handled separately)
    textual.forEach(function (f) { findings.push(f); });

    var order = { high: 0, mid: 1, info: 2 };
    findings.sort(function (a, b) { return order[a.sev] - order[b.sev]; });
    return findings;
  }

  function buildExtras(input, calc) {
    var extras = [];
    if (input.contractDelivered === false) extras.push({ id: 'extra_contract' });
    if (input.statementDelivered === false) extras.push({ id: 'extra_statement' });
    if (input.insured === false) extras.push({ id: 'extra_uninsured' });
    if (calc.five) {
      var m = num(input.months);
      if (m > 0 && m < 12) extras.push({ id: 'extra_annual_under1' });
      else if (m >= 12) extras.push({ id: 'extra_annual_over1' });
      else extras.push({ id: 'extra_annual_unknown' });
    }
    if (calc.probation === 'eligible') extras.push({ id: 'extra_probation_ok' });
    if (!calc.five) extras.push({ id: 'extra_five_below' });
    var months = num(input.months);
    if (months >= 12 && calc.weekly >= 15 && calc.paidTotal > 0) {
      var yearly = calc.paidTotal * 12;
      var severance = Math.round((yearly / 365) * 30);
      extras.push({ id: 'extra_severance', amount: wonPlain(severance) });
    } else if (months > 0 && months < 12 && calc.weekly >= 15) {
      extras.push({ id: 'extra_severance_short' });
    }
    return extras;
  }

  /* ------------------------------------------------------------------ */
  /* Letters                                                             */
  /* ------------------------------------------------------------------ */

  function shortfallItems(calc) {
    var items = [];
    if (calc.belowMin) {
      items.push({ ko: '최저임금 미달분 (시급 차액 포함)', en: 'Minimum-wage shortfall in the hourly rate', amount: calc.belowMin ? Math.max(0, calc.owedBase - calc.hourly * calc.baseHours) : 0 });
    }
    if (calc.owedHoliday > 0 && calc.holidayStatus !== 'included') {
      items.push({ ko: '주휴수당', en: 'Weekly-holiday pay', amount: calc.owedHoliday });
    }
    if (calc.owedOT > 0) items.push({ ko: '연장근로 가산수당', en: 'Overtime premium', amount: calc.owedOT });
    if (calc.owedNight > 0) items.push({ ko: '야간근로 가산수당', en: 'Night-work premium', amount: calc.owedNight });
    if (calc.owedHolidayPremium > 0) items.push({ ko: '휴일근로 가산수당', en: 'Holiday-work premium', amount: calc.owedHolidayPremium });
    // Remove zero lines, and cap the displayed items so the list never exceeds the total.
    items = items.filter(function (x) { return x.amount > 0; });
    return items;
  }

  function buildEmployerMessage(state, calc) {
    var en = state.lang === 'en';
    var L = function (ko, enText) { return en ? enText : ko; };
    var year = state.year || calc.year;
    var month = state.month || '';
    var workplace = state.workplace || L('(사업장 이름)', '(workplace name)');
    var worker = state.worker || L('(내 이름)', '(your name)');
    var items = shortfallItems(calc);
    var itemLines = items.map(function (it) {
      return '- ' + (en ? it.en : it.ko) + ': ' + won(it.amount);
    }).join('\n');

    var head = en
      ? 'Hello, this is ' + worker + ', who works at ' + workplace + '.\nI was checking my ' + (month ? month + ' ' : '') + year + ' payslip and have a question.\n\nBy my calculation the legal minimum pay for this month is ' + won(calc.owedTotal) + ', but the amount paid was ' + won(calc.paidTotal) + ', a difference of ' + won(calc.shortfall) + '.\n\nItems I could not find in full:\n'
      : '안녕하세요, ' + workplace + '에서 근무하고 있는 ' + worker + '입니다.\n' + year + '년 ' + (month ? month + '월 ' : '') + '급여명세서를 확인하다가 궁금한 점이 있어 연락드립니다.\n\n제가 계산해 보니 이번 달 법정 최소 임금은 ' + won(calc.owedTotal) + '인데, 지급된 금액은 ' + won(calc.paidTotal) + '이어서 ' + won(calc.shortfall) + '이 부족한 것으로 보입니다.\n\n부족한 항목:\n';
    var tail = en
      ? '\n\nMinimum wage (' + wonPlain(calc.minWage) + '/hour for ' + year + '), weekly-holiday pay (Labour Standards Act art. 55) and premium pay are statutory minimums. Could you please check the calculation once more? If I have made a mistake, please let me know.\n\nThank you,\n' + worker
      : '\n\n최저임금(' + year + '년 ' + wonPlain(calc.minWage) + '/시간), 주휴수당(근로기준법 제55조), 가산수당은 법에서 정한 기준입니다. 한 번 더 확인해 주시면 감사하겠습니다. 혹시 제가 잘못 계산한 부분이 있다면 알려 주세요.\n\n번거로우시겠지만 확인 부탁드립니다. 감사합니다.\n' + worker + ' 드림';
    return head + itemLines + tail;
  }

  function buildComplaint(state, calc, findings) {
    var en = state.lang === 'en';
    var L = function (ko, enText) { return en ? enText : ko; };
    var year = state.year || calc.year;
    var month = state.month || '';
    var workplace = state.workplace || L('(사업장명)', '(workplace)');
    var worker = state.worker || L('(성명)', '(name)');

    var violations = [];
    findings.forEach(function (f) {
      if (f.sev === 'info') return;
      var txt = en ? f.en : f.ko;
      violations.push('- ' + txt.title + ' [' + txt.basis + ']');
    });
    if (!violations.length) {
      violations.push(en ? '- Statutory minimum pay was not fully paid.' : '- 법정 최저 임금이 전액 지급되지 않았습니다.');
    }

    var lines = [];
    lines.push(L('고용노동부 진정서 (초안)', 'Complaint to the Ministry of Employment and Labor (draft)'));
    lines.push('');
    lines.push(L('1. 진정인', '1. Complainant'));
    lines.push(L('성명: ', 'Name: ') + worker);
    lines.push(L('연락처: (전화번호를 적어 주세요)', 'Phone: (fill in)'));
    lines.push(L('주소: (주소를 적어 주세요)', 'Address: (fill in)'));
    lines.push(L('직업: 학생 · 아르바이트', 'Occupation: student · part-time worker'));
    lines.push('');
    lines.push(L('2. 피진정인', '2. Respondent'));
    lines.push(L('사업장명: ', 'Workplace: ') + workplace);
    lines.push(L('대표자: (성명을 적어 주세요)', 'Representative: (fill in)'));
    lines.push(L('소재지: (사업장 주소를 적어 주세요)', 'Address: (fill in)'));
    lines.push(L('상시 근로자 수: ', 'Regular employees: ') + L(calc.five ? '5명 이상' : '5명 미만', calc.five ? '5 or more' : 'fewer than 5'));
    lines.push('');
    lines.push(L('3. 진정 취지', '3. Relief sought'));
    lines.push(L(
      '피진정인은 진정인에게 ' + year + '년 ' + (month ? month + '월 ' : '') + '분 임금 중 ' + wonPlain(calc.shortfall) + '을 지급하지 않았습니다. 진정인에게 미지급 임금을 지급하고, 관련 법령 위반을 시정하도록 지도하여 주시기 바랍니다.',
      'The respondent has not paid ' + wonPlain(calc.shortfall) + ' of the pay due for ' + (month ? month + ' ' : '') + year + '. Please direct the respondent to pay the outstanding amount and correct the breaches below.'
    ));
    lines.push('');
    lines.push(L('4. 진정 이유', '4. Grounds'));
    lines.push(L(
      '가. 근로 조건: 계약 시급 ' + wonPlain(calc.hourly) + ', 주 소정근로시간 ' + calc.weekly + '시간, 이번 달 소정근로 ' + calc.monthHours + '시간' + (calc.ot ? ', 연장 ' + calc.ot + '시간' : '') + (calc.night ? ', 야간 ' + calc.night + '시간' : '') + (calc.hol ? ', 휴일 ' + calc.hol + '시간' : '') + '.',
      'A. Working terms: contract rate ' + wonPlain(calc.hourly) + ', ' + calc.weekly + ' scheduled hours a week, ' + calc.monthHours + ' scheduled hours this month' + (calc.ot ? ', ' + calc.ot + ' overtime hours' : '') + (calc.night ? ', ' + calc.night + ' night hours' : '') + (calc.hol ? ', ' + calc.hol + ' holiday hours' : '') + '.'
    ));
    lines.push(L('나. 확인된 위반 사항', 'B. Breaches identified'));
    violations.forEach(function (v) { lines.push(v); });
    lines.push(L('다. 미지급 임금 계산', 'C. Calculation of the shortfall'));
    lines.push(' - ' + L('기본 근로 임금', 'Base pay for hours worked') + ': ' + L(wonPlain(calc.rate) + ' × ' + calc.baseHours + '시간 = ' + wonPlain(calc.owedBase), wonPlain(calc.rate) + ' × ' + calc.baseHours + ' h = ' + wonPlain(calc.owedBase)));
    if (calc.owedHoliday > 0) lines.push(' - ' + L('주휴수당', 'Weekly-holiday pay') + ': ' + L('주 ' + round1(calc.holidayHoursPerWeek) + '시간 × ' + round1(calc.weeks) + '주 = ' + wonPlain(calc.owedHoliday), round1(calc.holidayHoursPerWeek) + ' h/wk × ' + round1(calc.weeks) + ' wks = ' + wonPlain(calc.owedHoliday)));
    if (calc.owedOT > 0) lines.push(' - ' + L('연장근로 가산수당', 'Overtime premium') + ': ' + wonPlain(calc.owedOT));
    if (calc.owedNight > 0) lines.push(' - ' + L('야간근로 가산수당', 'Night-work premium') + ': ' + wonPlain(calc.owedNight));
    if (calc.owedHolidayPremium > 0) lines.push(' - ' + L('휴일근로 가산수당', 'Holiday-work premium') + ': ' + wonPlain(calc.owedHolidayPremium));
    lines.push(' - ' + L('받아야 할 합계', 'Total owed') + ': ' + wonPlain(calc.owedTotal));
    lines.push(' - ' + L('지급받은 금액(지급계)', 'Amount paid (gross)') + ': ' + wonPlain(calc.paidTotal));
    lines.push(' - ' + L('차액', 'Shortfall') + ': ' + wonPlain(calc.shortfall));
    lines.push('');
    lines.push(L('5. 증빙자료', '5. Evidence'));
    lines.push(L('1. 근로계약서 사본\n2. 급여명세서 사본\n3. 급여 통장 입금 내역\n4. 출퇴근 기록(근무표·스케줄·메신저 캡처)\n5. 사업주와 주고받은 메시지', '1. Copy of the employment contract\n2. Copy of payslips\n3. Bank statement showing wage deposits\n4. Attendance records (rosters, schedules, message captures)\n5. Messages exchanged with the employer'));
    lines.push('');
    lines.push(L('위와 같이 진정합니다.', 'I hereby file this complaint.'));
    lines.push('');
    lines.push('                         ' + L('년      월      일', 'Date: ____ / ____ / ______'));
    lines.push('                         ' + L('진정인: ', 'Complainant: ') + worker + '  (서명 또는 인)');
    lines.push('');
    lines.push(L('※ 이 초안은 시급지기(WageKeeper)가 계산 결과를 바탕으로 자동 생성했습니다. 제출 전 사실관계를 확인하고 연락처·주소를 채워 넣으세요.', 'Note: this draft was generated by WageKeeper from your figures. Check the facts and fill in your contact details before filing.'));
    return lines.join('\n');
  }

  function round1(n) {
    return Math.round(num(n) * 10) / 10;
  }

  var EVIDENCE = [
    { id: 'ev1', ko: '근로계약서 사진 또는 파일', en: 'Photo or file of the employment contract' },
    { id: 'ev2', ko: '급여명세서 (문자·이메일·앱 캡처 포함)', en: 'Payslips (including SMS, email, app captures)' },
    { id: 'ev3', ko: '급여가 입금된 통장 내역', en: 'Bank statement showing wage deposits' },
    { id: 'ev4', ko: '출퇴근 기록 — 근무표, 알바 앱 스케줄, 메신저', en: 'Attendance records — rosters, shift-app schedules, messages' },
    { id: 'ev5', ko: '사장님과 나눈 메시지 (시급·시간·수당 이야기)', en: 'Messages with the employer about pay, hours and premiums' },
    { id: 'ev6', ko: '같이 일하는 동료의 연락처', en: 'Contact of a co-worker who can confirm the facts' },
    { id: 'ev7', ko: '사업장 이름·주소·대표자 (간판 사진)', en: 'Workplace name, address and owner (a photo of the sign helps)' }
  ];

  var STEPS = [
    { n: '1', ko: ['대화로 시정 요청', '문자나 메신저로 보내 기록을 남기세요. 1번 초안을 그대로 복사해 사업장 이름과 내 이름만 바꾸면 됩니다.'], en: ['Ask for a correction in writing', 'Send it by SMS or messenger so there is a record. Copy draft 1 and change only the workplace and your name.'] },
    { n: '2', ko: ['1350 상담', '고용노동부 고객상담센터 1350(평일 09:00~18:00)에서 무료로 상담하고, 관할 지방고용노동청과 진정 절차를 안내받으세요.'], en: ['Call 1350', 'The Ministry\'s free helpline (weekdays 09:00–18:00) explains your case, the local labour office and the complaint process.'] },
    { n: '3', ko: ['온라인 진정', '노동포털(labor.moel.go.kr) → 민원신청 → 진정서. 2번 초안을 붙여넣고 증빙을 첨부하세요. 관할 지방고용노동청 방문 접수도 됩니다.'], en: ['File a complaint online', 'labor.moel.go.kr → complaint (진정서). Paste draft 2 and attach your evidence. You can also visit the local employment and labour office.'] },
    { n: '4', ko: ['근로감독·시정', '근로감독관이 사실을 확인해 시정을 요구합니다. 최저임금 미지급은 3년 이하 징역 또는 2천만원 이하 벌금 대상입니다(최저임금법 제28조).'], en: ['Inspection and correction', 'A labour inspector verifies the facts and orders correction. Paying below the minimum wage carries up to 3 years in prison or a ₩20 million fine (Min. Wage Act art. 28).'] },
    { n: '5', ko: ['기한을 기억하세요', '임금청구권 소멸시효는 3년입니다(근로기준법 제49조). 재직 중에도 청구할 수 있으니 증거를 먼저 모아 두세요.'], en: ['Remember the deadline', 'Wage claims expire after 3 years (Lab. Stds. Act art. 49). You can claim while still employed — collect evidence first.'] }
  ];

  var CONTACTS = [
    { label: '고용노동부 고객상담센터', labelEn: 'Ministry of Employment and Labor helpline', value: '1350 (평일 09:00–18:00)', valueEn: '1350 (weekdays 09:00–18:00)', href: 'tel:1350' },
    { label: '노동포털 온라인 진정', labelEn: 'Labor portal — file online', value: 'labor.moel.go.kr', valueEn: 'labor.moel.go.kr', href: 'https://labor.moel.go.kr' },
    { label: '고용노동부 민원마당', labelEn: 'Ministry civil-service portal', value: 'minwon.moel.go.kr', valueEn: 'minwon.moel.go.kr', href: 'https://minwon.moel.go.kr' },
    { label: '최저임금위원회', labelEn: 'Minimum Wage Council', value: 'minimumwage.go.kr', valueEn: 'minimumwage.go.kr', href: 'https://www.minimumwage.go.kr' }
  ];

  window.WK = {
    MIN_WAGE: MIN_WAGE,
    MIN_WAGE_MONTH: MIN_WAGE_MONTH,
    computeChecks: computeChecks,
    classifyDeductions: classifyDeductions,
    scanClauses: scanClauses,
    buildFindings: buildFindings,
    buildExtras: buildExtras,
    shortfallItems: shortfallItems,
    buildEmployerMessage: buildEmployerMessage,
    buildComplaint: buildComplaint,
    EVIDENCE: EVIDENCE,
    STEPS: STEPS,
    CONTACTS: CONTACTS,
    won: won,
    wonPlain: wonPlain,
    round1: round1,
    escapeHtml: escapeHtml
  };
})();
