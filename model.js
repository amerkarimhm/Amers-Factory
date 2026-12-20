/* =====================================================================
   Amer's Factory — Eng Amer Karim
   model.js — كل الحسابات الكيميائية والهندسية، من غير أي DOM.
   نفس الملف بيشتغل في المتصفح (window.AKF) وفي Node (للاختبار).
   ===================================================================== */
(function (root) {
  'use strict';

  /* ---------- الكتل الذرية القياسية (IUPAC) ---------- */
  var AW = { Fe: 55.85, O: 16.00, C: 12.01, Ca: 40.08, Si: 28.09, S: 32.06, H: 1.008, N: 14.01 };

  /* ---------- الكتل المولية (جم/مول = كجم/كمول) ---------- */
  var M = {
    Fe2O3: 2 * AW.Fe + 3 * AW.O,          // 159.70
    Fe3O4: 3 * AW.Fe + 4 * AW.O,          // 231.55
    FeCO3: AW.Fe + AW.C + 3 * AW.O,       // 115.86
    FeS2: AW.Fe + 2 * AW.S,               // 119.98
    SiO2: AW.Si + 2 * AW.O,               // 60.09
    CaCO3: AW.Ca + AW.C + 3 * AW.O,       // 100.09
    CaO: AW.Ca + AW.O,                    // 56.08
    CaSiO3: AW.Ca + AW.Si + 3 * AW.O,     // 116.17
    CO: AW.C + AW.O,                      // 28.01
    CO2: AW.C + 2 * AW.O,                 // 44.01
    CH4: AW.C + 4 * AW.H,                 // 16.04
    H2: 2 * AW.H,                         // 2.016
    H2O: 2 * AW.H + AW.O,                 // 18.02
    O2: 2 * AW.O,                         // 32.00
    N2: 2 * AW.N                         // 28.02
  };

  /* ---------- حرارة التفاعل القياسية ΔH° (kJ/mol) ---------- */
  var DH = {
    C_CO2: -393.5,        // C + O₂ → CO₂
    C_CO: -110.5,         // C + ½O₂ → CO
    BOUD: 172.5,          // CO₂ + C → 2CO   (Boudouard)
    FE2O3_CO: -24.8,      // Fe₂O₃ + 3CO → 2Fe + 3CO₂
    FE3O4_CO: -13.6,      // Fe₃O₄ + 4CO → 3Fe + 4CO₂
    FEO_CO: -11.0,        // FeO + CO → Fe + CO₂
    FE2O3_H2: 98.8,       // Fe₂O₃ + 3H₂ → 2Fe + 3H₂O(g)
    CACO3: 178.3,         // CaCO₃ → CaO + CO₂
    SLAG: -84.0,          // CaO + SiO₂ → CaSiO₃
    REFORM_DRY: 247.3,    // CH₄ + CO₂ → 2CO + 2H₂
    REFORM_STEAM: 206.1   // CH₄ + H₂O → CO + 3H₂
  };

  /* ---------- خامات الحديد ---------- */
  var ORES = {
    hem: { key: 'hem', name: 'هيماتيت', formula: 'Fe₂O₃', M: M.Fe2O3, fePer: 2, co: 3,
           dH: DH.FE2O3_CO, color: '#8b3a1f', cname: 'بني محمر', reducible: true,
           rxn: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂',
           info: 'Fe₂O₃ — أكسيد الحديد III، بني محمر، نسبة الحديد النظرية 69.94٪ — الخام الأساسي في الفرن العالي.' },
    mag: { key: 'mag', name: 'مجنتيت', formula: 'Fe₃O₄', M: M.Fe3O4, fePer: 3, co: 4,
           dH: DH.FE3O4_CO, color: '#2b2b2b', cname: 'أسود', reducible: true,
           rxn: 'Fe₃O₄ + 4CO → 3Fe + 4CO₂',
           info: 'Fe₃O₄ — أكسيد مزدوج (FeO·Fe₂O₃)، أسود، نسبة الحديد النظرية 72.36٪ — أغنى خام.' },
    sid: { key: 'sid', name: 'سيدريت', formula: 'FeCO₃', M: M.FeCO3, fePer: 1, co: 2,
           dH: DH.FEO_CO, color: '#8a6a3b', cname: 'بني فاتح', reducible: true,
           rxn: 'FeCO₃ → FeO + CO₂  ثم  FeO + CO → Fe + CO₂',
           info: 'FeCO₃ — كربونات الحديد II، بني فاتح، نسبة الحديد النظرية 48.21٪ — أفقر خام، وبتحتاج تحميص قبل الشحن.' },
    pyr: { key: 'pyr', name: 'بيريت', formula: 'FeS₂', M: M.FeS2, fePer: 1, co: 0,
           dH: 0, color: '#c9a227', cname: 'أصفر نحاسي', reducible: false,
           rxn: 'FeS₂ + O₂ → Fe₂O₃ + SO₂ (تحميص) — مش اختزال مباشر',
           info: 'FeS₂ — كبريتيد الحديد، أصفر نحاسي. مش خام حديد في الفرن العالي: الحديد متحد بكبريت، والكبريت بيفسد الصلب.' }
  };

  /* ---------- ثوابت هندسية موثّقة ---------- */
  var CONST = {
    FE_MELT: 1538,          // °C نقطة انصهار الحديد
    CP_SOLID: 0.46,         // kJ/(kg·K) حرارة نوعية للحديد الصلب
    CP_LIQUID: 0.82,        // kJ/(kg·K) حرارة نوعية للحديد السائل
    LATENT: 247,            // kJ/kg حرارة الانصهار الكامنة
    COKE_LHV: 29.3,         // MJ/kg القيمة الحرارية الدنيا للكوك
    COKE_ASH: 0.12,         // نسبة رماد الكوك
    O2_DENS: 1.429,         // kg/m³ كثافة الأكسجين عند STP
    AIR_O2_FRAC: 0.21,      // نسبة الأكسجين في الهواء (حجم)
    VM: 22.414,             // m³/كمول عند STP
    C_IN_HM: 0.043,         // نسبة الكربون في حديد الزهر
    C_IN_DRI: 0.02,         // نسبة الكربون في الحديد الإسفنجي (نموذجي)
    C_IN_SCRAP: 0.043       // كربون الحديد الداخل لورشة الصلب
  };

  function n(x, d) { var p = Math.pow(10, d == null ? 1 : d); return Math.round(x * p) / p; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* =====================================================================
     ١) الفرن العالي — Blast Furnace
     ===================================================================== */
  function blastFurnace(i) {
    var ore = ORES[i.ore] || ORES.hem;
    var mOre = +i.m, p = +i.p / 100, coke = +i.coke, cokeC = +i.cokeC / 100;
    var lime = +i.lime, blast = +i.blast;
    var w = [];

    /* الخطوة ١: الحديد النظري في الخام */
    var mOxide = mOre * p;
    var nOxide = mOxide / ore.M;                       // كمول أكسيد
    var mFeTheor = ore.fePer * nOxide * AW.Fe;         // كجم حديد نظري
    var fePct = (ore.fePer * AW.Fe / ore.M) * 100;

    /* الخطوة ٢: الكربون اللازم للاختزال */
    var nCRed = ore.co * nOxide;                       // كمول كربون (CO)
    var mCRed = nCRed * AW.C;                          // كجم كربون نظري

    /* الخطوة ٣: الكربون المتاح من الكوك */
    var mCokeC = coke * cokeC;                         // كجم كربون في الكوك
    var nCokeC = mCokeC / AW.C;
    var cRatio = mCRed > 0 ? mCokeC / mCRed : 0;       // كربون متاح ÷ نظري

    /* الخطوة ٤: نسبة الاختزال الفعلية */
    var rCarbon = ore.reducible ? Math.min(1, cRatio) : 0;
    var rBlast = blast >= 60 ? Math.min(1, blast / 100) : (blast / 60) * 0.75;
    if (blast >= 100) rBlast = 1;
    var r = Math.min(rCarbon, rBlast);
    var mFe = mFeTheor * r;                            // كجم حديد مستخرج
    var mFeLost = mFeTheor - mFe;

    /* الخطوة ٥: الكربون المحترق و CO₂ */
    var nCDiss = CONST.C_IN_HM * mFe / AW.Fe;          // كربون ذايب في الحديد
    var nCOxAvail = Math.max(0, nCokeC - nCDiss);
    var burnFrac = Math.min(1, blast / 100);
    var nCBurned = nCOxAvail * burnFrac;               // كمول كربون محترق
    var nCLeft = Math.max(0, nCokeC - nCDiss - nCBurned); // كوك غير محترق
    var mCO2Coke = nCBurned * M.CO2;
    var nCaCO3 = lime / M.CaCO3;
    var mCO2Lime = nCaCO3 * M.CO2;
    var mCO2 = mCO2Coke + mCO2Lime;
    var co2PerT = mFe > 0 ? mCO2 / (mFe / 1000) : 0;

    /* الخطوة ٦: الحجر الجيري والخبث */
    var mSiO2 = mOre * (1 - p);
    var nSiO2 = mSiO2 / M.SiO2;
    var limeNeed = nSiO2 * M.CaCO3;                    // كجم CaCO₃ مطلوب
    var nCaO = nCaCO3;
    var nSlag = Math.min(nSiO2, nCaO);
    var mSlag = nSlag * M.CaSiO3;
    var mFreeSiO2 = (nSiO2 - nSlag) * M.SiO2;
    var mFreeCaO = (nCaO - nSlag) * M.CaO;
    var limeRatio = limeNeed > 0 ? lime / limeNeed : 0;

    /* الخطوة ٧: الهواء (احتراق الفوهات C + ½O₂ → CO) */
    var nAirO2 = nCBurned * 0.5;
    var vAir = nAirO2 * CONST.VM / CONST.AIR_O2_FRAC;  // م³
    var vAirPerT = mFe > 0 ? vAir / (mFe / 1000) : 0;

    /* الخطوة ٨: اتزان الطاقة */
    var qBurn = nCBurned * Math.abs(DH.C_CO);          // MJ (كمول × kJ/mol = MJ)
    var qRed = nOxide * r * Math.abs(ore.dH || 24.8);
    var qSlag = nSlag * Math.abs(DH.SLAG);
    var qCalc = nCaCO3 * DH.CACO3;
    var qNet = qBurn + qRed + qSlag - qCalc;
    var qPerKgFe = mFe > 0 ? qNet / mFe : 0;

    /* التحذيرات */
    if (!ore.reducible) w.push('البيريت مش خام حديد للفرن العالي — الحديد مش بيتختزل بالكربون');
    if (cRatio < 0.95 && ore.reducible) w.push('كربون الكوك أقل من النظري — اختزال غير كامل');
    if (cRatio > 3.2) w.push('كوك زيادة — تكلفة و CO₂ عالي');
    if (limeNeed > 0 && limeRatio < 0.9) w.push('سيليكا حرة — خبث حمضي');
    if (limeNeed > 0 && limeRatio > 1.6) w.push('جير زيادة — خبث كتير وحرارة ضايعة');
    if (limeNeed === 0 && lime > 0) w.push('مفيش شوائب سيليكا في الخام — الحجر الجيري مش لازم');
    if (blast < 70) w.push('نفخ ضعيف — الحرارة مش كافية للاختزال');
    if (blast > 130) w.push('نفخ زيادة — أكسدة حديد وتكلفة هواء');
    if (mFe > 0 && qPerKgFe < 3) w.push('الطاقة الصافية أقل من اللازم لتسييل الحديد');

    var state = w.length ? w[0] : 'تشغيل سليم';

    return {
      ore: ore, mOxide: mOxide, nOxide: nOxide, mFeTheor: mFeTheor, fePct: fePct,
      nCRed: nCRed, mCRed: mCRed, mCokeC: mCokeC, nCokeC: nCokeC, cRatio: cRatio,
      rCarbon: rCarbon, rBlast: rBlast, r: r,
      mFe: mFe, mFeLost: mFeLost, nCDiss: nCDiss, nCBurned: nCBurned, nCLeft: nCLeft,
      mCO2Coke: mCO2Coke, mCO2Lime: mCO2Lime, mCO2: mCO2, co2PerT: co2PerT,
      mSiO2: mSiO2, nSiO2: nSiO2, limeNeed: limeNeed, nCaO: nCaO, nSlag: nSlag,
      mSlag: mSlag, mFreeSiO2: mFreeSiO2, mFreeCaO: mFreeCaO, limeRatio: limeRatio,
      nAirO2: nAirO2, vAir: vAir, vAirPerT: vAirPerT,
      qBurn: qBurn, qRed: qRed, qSlag: qSlag, qCalc: qCalc, qNet: qNet, qPerKgFe: qPerKgFe,
      warn: w, state: state
    };
  }

  /* =====================================================================
     ٢) فرن مدركس — Midrex DRI (اختزال مباشر بالغاز)
     ===================================================================== */
  function midrex(i) {
    var ore = ORES[i.ore] || ORES.hem;
    var mOre = +i.m, p = +i.p / 100;
    var ch4 = +i.ch4;                 // Nm³ غاز طبيعي داخل للفرن
    var util = +i.util / 100;         // كفاءة استخدام الغاز
    var mode = i.mode === 'steam' ? 'steam' : 'dry';
    var cDRI = +i.cDRI / 100;
    var w = [];

    /* الخام */
    var mOxide = mOre * p;
    var nOxide = mOxide / ore.M;
    var mFeTheor = ore.fePer * nOxide * AW.Fe;
    var mSiO2 = mOre * (1 - p);

    /* الغاز */
    var nCH4 = ch4 / CONST.VM;                       // كمول CH₄
    var gasPerCH4 = 4;                               // 2CO+2H₂ أو CO+3H₂ = 4 مول غاز مختزل
    var nRedGas = nCH4 * gasPerCH4 * util;           // كمول CO+H₂ متاح فعليًا
    var nRedGasNeed = ore.co * nOxide;               // كمول CO+H₂ للاختزال الكامل
    var met = ore.reducible ? clamp(nRedGas / nRedGasNeed, 0, 1) : 0;   // نسبة التمعدن
    var mFe = mFeTheor * met;

    /* الحديد الإسفنجي: حديد + شوائب + كربون */
    var mDRI = (mFe + mSiO2) / (1 - cDRI);
    var mC = mDRI * cDRI;
    var metPct = met * 100;

    /* الغاز المطلوب لكل طن */
    var gasPerT = mDRI > 0 ? ch4 / (mDRI / 1000) : 0;
    var nCH4NeedFull = nRedGasNeed / (gasPerCH4 * util);
    var vCH4NeedFull = nCH4NeedFull * CONST.VM;
    var gasMinPerT = mFeTheor > 0 ? (nRedGasNeed / gasPerCH4) * CONST.VM / ((mFeTheor + mSiO2) / (1 - cDRI) / 1000) : 0;

    /* الماء/CO₂ الناتج */
    var nH2 = mode === 'steam' ? nCH4 * 3 * util : nCH4 * 2 * util;
    var nCO = mode === 'steam' ? nCH4 * 1 * util : nCH4 * 2 * util;
    var mH2O = mode === 'steam' ? nH2 * M.H2O : 0;
    var mCO2Red = mode === 'dry' ? met * ore.co * nOxide * M.CO2 : 0;

    /* الحرارة */
    var dH = mode === 'steam' ? DH.REFORM_STEAM : DH.REFORM_DRY;
    var qReform = nCH4 * dH;                          // MJ
    var qPerNm3 = ch4 > 0 ? qReform / ch4 : 0;        // MJ لكل Nm³
    var qPerTDRI = mDRI > 0 ? qReform / (mDRI / 1000) : 0;
    var qRed = nRedGas * (mode === 'steam' ? Math.abs(DH.FE2O3_H2) / 3 : Math.abs(DH.FE2O3_CO) / 3);

    if (!ore.reducible) w.push('البيريت مش مناسب للاختزال المباشر');
    if (met < 0.98 && ore.reducible) w.push('الغاز مش كافي للتمعدن الكامل — زوّد الغاز أو الكفاءة');
    if (util < 0.75) w.push('كفاءة استخدام الغاز منخفضة — غاز رايح للوقود');


    return {
      ore: ore, mOxide: mOxide, nOxide: nOxide, mFeTheor: mFeTheor, mSiO2: mSiO2,
      nCH4: nCH4, nRedGas: nRedGas, nRedGasNeed: nRedGasNeed, met: met, metPct: metPct,
      mFe: mFe, mDRI: mDRI, mC: mC, gasPerT: gasPerT, gasMinPerT: gasMinPerT,
      vCH4NeedFull: vCH4NeedFull, nCO: nCO, nH2: nH2, mH2O: mH2O, mCO2Red: mCO2Red,
      mode: mode, qReform: qReform, qPerNm3: qPerNm3, qPerTDRI: qPerTDRI, qRed: qRed,
      dH: dH, warn: w, state: w.length ? w[0] : 'تشغيل سليم'
    };
  }

  /* =====================================================================
     ٣) الفرن العادي — فرن بوتقة للشحنات الصغيرة
     ===================================================================== */
  function smallFurnace(i) {
    var m = +i.m, coke = +i.coke, eff = +i.eff / 100, cokeRate = +i.cokeRate, target = +i.target;
    var w = [];

    /* الطاقة اللازمة لكل كجم */
    var qSolid = CONST.CP_SOLID * (CONST.FE_MELT - 25);      // 0.46 × 1513 = 696
    var qFusion = CONST.LATENT;                               // 247
    var qSuper = CONST.CP_LIQUID * Math.max(0, target - CONST.FE_MELT);
    var qPerKg = qSolid + qFusion + qSuper;                   // kJ/kg
    var qNeed = m * qPerKg / 1000;                            // MJ

    /* الطاقة المتاحة */
    var qCoke = coke * CONST.COKE_LHV * eff;                  // MJ
    var qShort = qNeed - qCoke;

    /* الناتج والحرارة */
    var meltedFrac, temp, molten, solidLeft;
    var qMelt = m * (qSolid + qFusion) / 1000;                 // MJ للوصول للانصهار الكامل
    if (qCoke >= qMelt) {
      meltedFrac = 1; molten = m; solidLeft = 0;
      temp = CONST.FE_MELT + (qCoke - qMelt) * 1000 / (m * CONST.CP_LIQUID);
      if (temp > 1900) temp = 1900;
    } else if (qCoke >= m * qSolid / 1000) {
      temp = CONST.FE_MELT;
      meltedFrac = (qCoke - m * qSolid / 1000) / (m * qFusion / 1000);
      molten = m * meltedFrac; solidLeft = m - molten;
    } else {
      meltedFrac = 0; molten = 0; solidLeft = m;
      temp = 25 + (qCoke * 1000 / m) / CONST.CP_SOLID;
    }

    /* الخبث من رماد الكوك */
    var mAsh = coke * CONST.COKE_ASH;
    var mLoss = molten * 0.02;                                // فقد أكسدة
    var mOut = molten - mLoss;

    /* الزمن */
    var time = cokeRate > 0 ? coke / cokeRate : 0;            // ساعة
    var prodRate = time > 0 ? mOut / time : 0;                // كجم/ساعة

    var cokePerT = mOut > 0 ? coke / (mOut / 1000) : 0;
    var effPct = qNeed > 0 ? Math.min(1, qCoke / qNeed) * 100 : 0;

    if (solidLeft >= m - 0.001) w.push('الكوك مش كافي — الشحنة لسه بتسخن وما وصلتش للانصهار');
    else if (solidLeft > 0.5) w.push('الكوك مش كافي — جزء من الشحنة لسه صلب');
    if (temp < CONST.FE_MELT - 1 && molten > 0) w.push('الحرارة أقل من نقطة انصهار الحديد');
    if (cokePerT > 900) w.push('استهلاك كوك عالي لكل طن');
    if (eff < 0.2) w.push('كفاءة الفرن منخفضة — حرارة ضايعة في العادم');
    if (temp > 1650 && solidLeft === 0) w.push('حرارة عالية جدًا — أكسدة وفقد حديد في الخبث');

    return {
      qSolid: qSolid, qFusion: qFusion, qSuper: qSuper, qPerKg: qPerKg,
      qNeed: qNeed, qCoke: qCoke, qShort: qShort, effPct: effPct,
      meltedFrac: meltedFrac, molten: molten, solidLeft: solidLeft, temp: temp,
      mAsh: mAsh, mLoss: mLoss, mOut: mOut, time: time, prodRate: prodRate,
      cokePerT: cokePerT, warn: w, state: w.length ? w[0] : 'تشغيل سليم'
    };
  }

  /* =====================================================================
     ٤) ورشة الصلب — إزالة الكربون بالأكسجين
     ===================================================================== */
  function steel(i) {
    var m = +i.m, cFrom = +i.cFrom, cTo = +i.cTo;
    var w = [];
    var removed = m * (cFrom - cTo) / 100;                 // كجم كربون
    var o2 = removed * M.O2 / AW.C;                        // كجم أكسجين
    var vol = o2 / CONST.O2_DENS;                          // م³
    var co2 = removed * M.CO2 / AW.C;                      // كجم CO₂
    var out = m - removed;                                 // كجم صلب
    var qKJ = removed * (393.5 / 12) * 1000;               // kJ = كجم × (393.5/12 MJ/kg)
    var nature = cTo < 0.25 ? 'منخفض الكربون — مطيلي وسهل التشكيل'
      : cTo < 0.6 ? 'متوسط الكربون — توازن قوة ومطيلية'
      : cTo < 1.0 ? 'عالي الكربون — قاسي، للسكاكين والسوست'
      : cTo < 2.0 ? 'كربون عالي جدًا — للسكاكين والمواسي، قصيف'
      : 'حديد زهر — قصف وصعب التشكيل';
    if (cTo >= cFrom) w.push('الكربون الهدف لازم يكون أقل من كربون الحديد الداخل');
    if (cTo < 0.05) w.push('كربون أقل من ٠.٠٥٪ مش صلب — حديد مطاوع جدًا');
    return {
      removed: removed, o2: o2, vol: vol, co2: co2, out: out,
      qKJ: qKJ, qMJ: qKJ / 1000, nature: nature, warn: w, state: w.length ? w[0] : 'تشغيل سليم'
    };
  }

  /* =====================================================================
     ٥) العمال والورديات — Operations
     ===================================================================== */
  var ROLES = {
    op: { key: 'op', name: 'مشغّل فرن', wage: 60, need: 5, per: 'وحدة' },
    mt: { key: 'mt', name: 'فني صيانة', wage: 80, need: 2 },
    st: { key: 'st', name: 'أمين مخزن', wage: 45, need: 1 },
    sv: { key: 'sv', name: 'مشرف وردية', wage: 100, need: 1 }
  };
  var UNITS = [
    { key: 'bf', name: 'الفرن العالي', ops: 2, cycle: 2 },
    { key: 'mx', name: 'فرن مدركس', ops: 2, cycle: 4 },
    { key: 'sf', name: 'الفرن العادي', ops: 1, cycle: 1 }
  ];

  function ops(o) {
    // o: {present:{op:n, mt:n, st:n, sv:n}, hours:h}
    var hours = +o.hours;
    var pres = o.present || {};
    var w = [];
    var opP = Math.max(0, +pres.op || 0), mtP = Math.max(0, +pres.mt || 0);
    var stP = Math.max(0, +pres.st || 0), svP = Math.max(0, +pres.sv || 0);

    /* توزيع مشغلي الأفران */
    var left = opP, units = [];
    UNITS.forEach(function (u) {
      var got = Math.min(u.ops, left);
      left -= got;
      var f = got >= u.ops ? 1 : (got > 0 ? 0.55 : 0);
      units.push({ key: u.key, name: u.name, need: u.ops, got: got, factor: f, running: got > 0 });
    });

    var fMaint = mtP >= ROLES.mt.need ? 1 : (mtP === 1 ? 0.93 : 0.85);
    var fStore = stP >= 1 ? 1 : 0.90;
    var fSuper = svP >= 1 ? 1 : 0.90;
    var fFatigue = hours > 12 ? 0.90 : (hours > 10 ? 0.95 : 1);

    if (mtP === 0) w.push('مفيش فني صيانة — أعطال غير مخطط لها');
    if (stP === 0) w.push('مفيش أمين مخزن — تأخير في توريد الخام');
    if (svP === 0) w.push('مفيش مشرف وردية — تنظيم أضعف');
    if (hours > 12) w.push('وردية أطول من ١٢ ساعة — إجهاد وإنتاجية أقل');
    if (opP < ROLES.op.need) w.push('مشغّلين أقل من المطلوب — ' + units.filter(function (u) { return !u.running; }).length + ' وحدة واقفة');

    /* الحوادث */
    var incidents = 0;
    if (mtP === 0 && hours > 10) incidents += 1;
    if (mtP === 0 && svP === 0) incidents += 1;
    if (hours > 12 && opP < ROLES.op.need) incidents += 1;
    var fIncident = incidents > 0 ? Math.pow(0.96, incidents) : 1;

    /* التكلفة */
    var cost = (opP * ROLES.op.wage + mtP * ROLES.mt.wage + stP * ROLES.st.wage + svP * ROLES.sv.wage) * hours;
    var presentTotal = opP + mtP + stP + svP;
    var manHours = presentTotal * hours;

    return {
      units: units, fMaint: fMaint, fStore: fStore, fSuper: fSuper, fFatigue: fFatigue,
      fIncident: fIncident, incidents: incidents, cost: cost, manHours: manHours,
      presentTotal: presentTotal, hours: hours,
      factor: fMaint * fStore * fSuper * fFatigue * fIncident,
      warn: w
    };
  }

  /* =====================================================================
     ٦) وردية كاملة — Shift
     ===================================================================== */
  function shift(s) {
    // s: {bf:{...}, mx:{...}, sf:{...}, st:{...}, ops:{present,hours}}
    var O = ops(s.ops);
    var B = blastFurnace(s.bf);
    var X = midrex(s.mx);
    var F = smallFurnace(s.sf);
    var units = {};

    UNITS.forEach(function (u) {
      var f = O.units.filter(function (x) { return x.key === u.key; })[0].factor;
      var batches = u.cycle > 0 ? O.hours / u.cycle : 0;
      units[u.key] = { factor: f, batches: batches, factorTotal: f * O.factor };
    });

    var ironBF = B.mFe * units.bf.batches * units.bf.factorTotal;
    var slagBF = B.mSlag * units.bf.batches * units.bf.factorTotal;
    var co2BF = B.mCO2 * units.bf.batches * units.bf.factorTotal;
    var dri = X.mDRI * units.mx.batches * units.mx.factorTotal;
    var driFe = X.mFe * units.mx.batches * units.mx.factorTotal;
    var gasMX = (+s.mx.ch4) * units.mx.batches * units.mx.factorTotal;
    var ironSF = F.mOut * units.sf.batches * units.sf.factorTotal;
    var ironTotal = ironBF + ironSF;
    var co2Total = co2BF + (X.mCO2Red * units.mx.batches * units.mx.factorTotal);
    var costPerT = ironTotal > 0 ? O.cost / (ironTotal / 1000) : 0;
    var prodPerWorkerHour = O.manHours > 0 ? (ironTotal + dri) / O.manHours : 0;

    var warns = [];
    if (B.warn.length) warns.push('الفرن العالي: ' + B.warn[0]);
    if (X.warn.length) warns.push('مدركس: ' + X.warn[0]);
    if (F.warn.length) warns.push('الفرن العادي: ' + F.warn[0]);
    O.warn.forEach(function (x) { warns.push('العمال: ' + x); });

    return {
      ops: O, bf: B, mx: X, sf: F, units: units,
      ironBF: ironBF, slagBF: slagBF, co2BF: co2BF, dri: dri, driFe: driFe,
      gasMX: gasMX, ironSF: ironSF, ironTotal: ironTotal, co2Total: co2Total,
      cost: O.cost, costPerT: costPerT, prodPerWorkerHour: prodPerWorkerHour,
      incidents: O.incidents, warn: warns,
      shift: s.ops.shift || 'صباحي', hours: O.hours
    };
  }

  var AKF = {
    AW: AW, M: M, DH: DH, ORES: ORES, CONST: CONST, ROLES: ROLES, UNITS: UNITS,
    blastFurnace: blastFurnace, midrex: midrex, smallFurnace: smallFurnace,
    steel: steel, ops: ops, shift: shift, n: n, clamp: clamp
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AKF;
  root.AKF = AKF;
})(typeof window !== 'undefined' ? window : globalThis);
