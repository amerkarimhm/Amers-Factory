/* =====================================================================
   Amer's Factory — Eng Amer Karim · app.js (الجزء الأول)
   الحالة، الربط، التبويبات، عرض المعادلات، الفرن العالي، مدركس
   ===================================================================== */
(function () {
  'use strict';
  var AKF = window.AKF;
  var $ = function (id) { return document.getElementById(id); };
  var nf = new Intl.NumberFormat('en-US');

  function f(x, d) {
    if (x === null || x === undefined || !isFinite(x)) return '—';
    d = d == null ? 0 : d;
    return nf.format(Number(Number(x).toFixed(d)));
  }
  function val(x, d, unit) { return '<b>' + f(x, d) + '</b> <small>' + unit + '</small>'; }
  function sign(x, d) {
    var v = Number(x).toFixed(d == null ? 1 : d);
    return (x > 0 ? '+' : x < 0 ? '−' : '') + nf.format(Math.abs(Number(v)));
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }); }

  /* ---------------- الصوت ---------------- */
  (function () {
    var on = true, ctx = null, b = $('snd');
    if (b) b.addEventListener('click', function () {
      on = !on; b.style.opacity = on ? 1 : .4;
      b.title = on ? 'الصوت: مفتوح' : 'الصوت: مقفول';
    });
    window.akBeep = function (freq, dur, type) {
      if (!on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine'; o.frequency.value = freq || 520;
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.12));
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + (dur || 0.12) + 0.02);
      } catch (e) { }
    };
  })();

  /* ---------------- الحالة ---------------- */
  var S = {
    bf: { ore: 'hem', m: 1000, p: 95, coke: 450, cokeC: 87, lime: 85, blast: 100 },
    mx: { ore: 'hem', m: 1000, p: 95, mode: 'dry', ch4: 400, util: 90, cDRI: 2 },
    sf: { m: 500, coke: 48, eff: 35, cokeRate: 60, target: 1500 },
    st: { m: 1000, cFrom: 4.3, cTo: 0.8 },
    lab: { sample: 'fe2', reagent: 'naoh' },
    ops: {
      shift: 'صباحي', hours: 8,
      staff: { op: 6, mt: 2, st: 1, sv: 1 },
      present: { op: 6, mt: 2, st: 1, sv: 1 }
    },
    log: []
  };
  window.AKSTATE = S;

  function err(id, msg) {
    var e = $(id); if (!e) return;
    if (!msg) { e.className = 'err'; e.textContent = ''; }
    else { e.className = 'err show'; e.textContent = msg; }
  }

  /* ---------------- ربط الأزواج (سلايدر + رقم) ---------------- */
  var REFRESH = {};
  function pair(id, min, max, errId, msg, apply) {
    var r = $(id + '_rng'), n = $(id + '_num');
    if (!r || !n) return;
    function go(raw) {
      var v = Number(raw);
      if (raw === '' || !isFinite(v)) { err(errId, msg); return false; }
      if (v < min || v > max) { err(errId, msg); return false; }
      err(errId, ''); apply(v); r.value = v; n.value = v; return true;
    }
    r.addEventListener('input', function () { go(this.value); });
    n.addEventListener('change', function () { if (!go(this.value)) this.value = r.value; });
  }
  function seg(id, attr, apply) {
    var box = $(id); if (!box) return;
    Array.prototype.forEach.call(box.children, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply(b.dataset[attr]);
        if (window.akBeep) window.akBeep(420, .07, 'square');
      });
    });
  }

  /* ---------------- عرض المعادلات ---------------- */
  function eqCard(rows) {
    var h = '<div class="eqcard">';
    rows.forEach(function (r) {
      h += '<div class="eqrow">'
        + '<span class="eqno">' + r.no + '</span>'
        + '<span class="eq" dir="ltr">' + r.eq + '</span>'
        + (r.dh != null ? '<span class="dh">ΔH° = ' + sign(r.dh, 1) + ' kJ/mol</span>' : '')
        + '</div>';
      if (r.note) h += '<div class="eqnote">' + r.note + '</div>';
    });
    return h + '</div>';
  }

  function stepsCard(rows, title) {
    var h = '<div class="card">' + (title ? '<h3 style="margin-top:0">' + title + '</h3>' : '')
      + '<div class="tablewrap"><table class="calc"><thead><tr><th>#</th><th>الخطوة</th><th>الحساب</th><th>الناتج</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      h += '<tr><td class="cno">' + (i + 1) + '</td><td>' + r.t + '</td>'
        + '<td class="cexpr" dir="ltr">' + r.e + '</td><td class="cval">' + r.v + '</td></tr>';
    });
    return h + '</tbody></table></div></div>';
  }

  function refTable() {
    var M = AKF.M, D = AKF.DH;
    return '<details class="ref"><summary>جدول الكتل المولية و ΔH المستخدمة في الحساب</summary>'
      + '<div class="tablewrap"><table><thead><tr><th>المركب</th><th>الكتلة المولية (جم/مول)</th><th>المركب</th><th>الكتلة المولية</th></tr></thead><tbody>'
      + '<tr><td>Fe₂O₃</td><td class="num">' + f(M.Fe2O3, 2) + '</td><td>CaCO₃</td><td class="num">' + f(M.CaCO3, 2) + '</td></tr>'
      + '<tr><td>Fe₃O₄</td><td class="num">' + f(M.Fe3O4, 2) + '</td><td>CaO</td><td class="num">' + f(M.CaO, 2) + '</td></tr>'
      + '<tr><td>FeCO₃</td><td class="num">' + f(M.FeCO3, 2) + '</td><td>CaSiO₃</td><td class="num">' + f(M.CaSiO3, 2) + '</td></tr>'
      + '<tr><td>FeS₂</td><td class="num">' + f(M.FeS2, 2) + '</td><td>SiO₂</td><td class="num">' + f(M.SiO2, 2) + '</td></tr>'
      + '<tr><td>CO</td><td class="num">' + f(M.CO, 2) + '</td><td>CO₂</td><td class="num">' + f(M.CO2, 2) + '</td></tr>'
      + '<tr><td>CH₄</td><td class="num">' + f(M.CH4, 2) + '</td><td>H₂</td><td class="num">' + f(M.H2, 2) + '</td></tr>'
      + '<tr><td>H₂O</td><td class="num">' + f(M.H2O, 2) + '</td><td>O₂</td><td class="num">' + f(M.O2, 2) + '</td></tr>'
      + '</tbody></table></div>'
      + '<div class="tablewrap"><table><thead><tr><th>التفاعل</th><th>ΔH° (kJ/mol)</th></tr></thead><tbody>'
      + '<tr><td>C + ½O₂ → CO</td><td class="num">' + sign(D.C_CO, 1) + '</td></tr>'
      + '<tr><td>C + O₂ → CO₂</td><td class="num">' + sign(D.C_CO2, 1) + '</td></tr>'
      + '<tr><td>Fe₂O₃ + 3CO → 2Fe + 3CO₂</td><td class="num">' + sign(D.FE2O3_CO, 1) + '</td></tr>'
      + '<tr><td>Fe₃O₄ + 4CO → 3Fe + 4CO₂</td><td class="num">' + sign(D.FE3O4_CO, 1) + '</td></tr>'
      + '<tr><td>Fe₂O₃ + 3H₂ → 2Fe + 3H₂O</td><td class="num">' + sign(D.FE2O3_H2, 1) + '</td></tr>'
      + '<tr><td>CaCO₃ → CaO + CO₂</td><td class="num">' + sign(D.CACO3, 1) + '</td></tr>'
      + '<tr><td>CaO + SiO₂ → CaSiO₃</td><td class="num">' + sign(D.SLAG, 1) + '</td></tr>'
      + '<tr><td>CH₄ + CO₂ → 2CO + 2H₂</td><td class="num">' + sign(D.REFORM_DRY, 1) + '</td></tr>'
      + '<tr><td>CH₄ + H₂O → CO + 3H₂</td><td class="num">' + sign(D.REFORM_STEAM, 1) + '</td></tr>'
      + '</tbody></table></div>'
      + '<p class="muted small">الكتل الذرية: Fe 55.85 · O 16.00 · C 12.01 · Ca 40.08 · Si 28.09 · S 32.06 · H 1.008 · N 14.01 (IUPAC). قيم ΔH° من جداول الديناميكا الحرارية القياسية (NIST/CRC).</p>'
      + '</details>';
  }

  /* ---------------- الكانفس ---------------- */
  function fit(cv, W, H) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || W;
    var h = Math.round(w * H / W);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    var c = cv.getContext('2d');
    c.setTransform(dpr * w / W, 0, 0, dpr * w / W, 0, 0);
    return c;
  }
  var T0 = 0;

  /* ---------- ١) رسم الفرن العالي ---------- */
  var cvBF = $('cv_bf');
  function drawBF(ts) {
    var m = AKF.blastFurnace(S.bf);
    var W = 920, H = 600, c = cvBF.__ctx || fit(cvBF, W, H);
    cvBF.__ctx = c;
    var tt = (ts - T0) / 1000;
    c.direction = 'ltr';
    c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H);

    var cx = 520, topY = 70, botY = 500, topW = 210, botW = 320;
    function edge(y) { var t = (y - topY) / (botY - topY); return topW / 2 + (botW - topW) / 2 * t; }

    /* body */
    c.beginPath();
    c.moveTo(cx - topW / 2, topY); c.lineTo(cx + topW / 2, topY);
    c.lineTo(cx + botW / 2, botY); c.lineTo(cx - botW / 2, botY); c.closePath();
    c.fillStyle = '#f3ede1'; c.fill();
    c.strokeStyle = '#cbbfa8'; c.lineWidth = 6; c.stroke();

    c.save();
    c.beginPath();
    c.moveTo(cx - topW / 2 + 14, topY + 6); c.lineTo(cx + topW / 2 - 14, topY + 6);
    c.lineTo(cx + botW / 2 - 14, botY - 4); c.lineTo(cx - botW / 2 + 14, botY - 4); c.closePath();
    c.clip();

    /* charge bands */
    var bandH = 26, off = (tt * 9) % (bandH * 2);
    for (var y = topY - bandH * 2 + off; y < botY; y += bandH) {
      var idx = Math.round((y - topY) / bandH);
      c.fillStyle = (idx % 3 === 0) ? '#6f6759' : (idx % 3 === 1 ? '#8b7a63' : '#a9a094');
      c.fillRect(cx - 200, y, 400, bandH - 2);
    }
    /* heat glow */
    var grd = c.createLinearGradient(0, botY - 170, 0, botY);
    grd.addColorStop(0, 'rgba(168,68,31,0)');
    grd.addColorStop(1, 'rgba(168,68,31,' + (0.15 + (S.bf.blast / 100) * 0.35) + ')');
    c.fillStyle = grd; c.fillRect(cx - 200, botY - 170, 400, 170);

    /* metal pool + slag */
    var poolH = 18 + Math.min(1, m.mFe / 700) * 62;
    c.fillStyle = '#a8441f'; c.fillRect(cx - 200, botY - poolH, 400, poolH);
    var slagH = 10 + Math.min(55, m.mSlag / 8);
    c.fillStyle = 'rgba(201,162,39,.88)'; c.fillRect(cx - 200, botY - poolH - slagH, 400, slagH);
    c.restore();

    /* tuyeres */
    [0.60, 0.76].forEach(function (fr) {
      var yy = topY + (botY - topY) * fr;
      var xx = cx - edge(yy) + 8;
      c.strokeStyle = '#8a6a3b'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(xx - 40, yy); c.lineTo(xx - 10, yy); c.stroke();
      c.beginPath(); c.arc(xx, yy, 8, 0, Math.PI * 2); c.fillStyle = '#c9a227'; c.fill();
      c.beginPath(); c.arc(xx, yy, 3 + Math.abs(Math.sin(tt * 6)) * 2.5, 0, Math.PI * 2); c.fillStyle = '#ffb347'; c.fill();
    });

    /* labels (right side, LTR canvas with Arabic) */
    c.textAlign = 'left'; c.font = '600 13px "Segoe UI",Tahoma,sans-serif'; c.fillStyle = '#6f6759';
    c.fillText('شحنة: خام + كوك + حجر جيري', cx + botW / 2 + 14, topY + 26);
    c.fillText('CO₂ + C → 2CO', cx + botW / 2 + 14, topY + 108);
    c.fillStyle = '#1e1a15';
    c.fillText('Fe₂O₃ + 3CO → 2Fe + 3CO₂', cx + botW / 2 + 14, topY + 136);
    c.fillStyle = '#6f6759';
    c.fillText('فوهات النفخ (هواء ساخن)', cx + botW / 2 + 14, topY + (botY - topY) * 0.60);
    c.fillStyle = '#a8441f'; c.fillText('حديد سائل ' + f(m.mFe, 0) + ' كجم', cx + botW / 2 + 14, botY - 26);
    c.fillStyle = '#a9861a'; c.fillText('خبث CaSiO₃ ' + f(m.mSlag, 0) + ' كجم', cx + botW / 2 + 14, botY - 52);

    /* ore chip + identity */
    c.fillStyle = m.ore.color; c.fillRect(36, topY + 16, 54, 54);
    c.strokeStyle = '#cbbfa8'; c.lineWidth = 2; c.strokeRect(36, topY + 16, 54, 54);
    c.fillStyle = '#1e1a15'; c.font = '700 14px "Segoe UI",Tahoma,sans-serif';
    c.fillText(m.ore.name, 36, topY + 92);
    c.fillStyle = '#6f6759'; c.font = '600 12.5px "Segoe UI",Tahoma,sans-serif';
    c.fillText(m.ore.cname + ' · ' + f(m.fePct, 2) + '% Fe', 36, topY + 112);
    c.fillText('اختزال: ' + f(m.r * 100, 0) + '%', 36, topY + 132);
    c.fillStyle = '#8a5a2b'; c.font = '700 12px "Segoe UI",Tahoma,sans-serif';
    c.fillText('Amer\'s Factory — Eng Amer Karim', 36, H - 14);
  }

  function renderBF() {
    var m = AKF.blastFurnace(S.bf);
    $('ro_bf').innerHTML =
      '<div class="stat hl"><div class="k">الحديد الناتج</div><div class="v">' + val(m.mFe, 1, 'كجم') + '</div><div class="s">' + f(m.r * 100, 1) + '% من ' + f(m.mFeTheor, 1) + ' كجم نظري</div></div>'
      + '<div class="stat"><div class="k">الخبث CaSiO₃</div><div class="v">' + val(m.mSlag, 1, 'كجم') + '</div></div>'
      + '<div class="stat"><div class="k">ثاني أكسيد الكربون</div><div class="v">' + val(m.mCO2, 0, 'كجم') + '</div><div class="s">' + f(m.co2PerT, 0) + ' كجم/طن حديد</div></div>'
      + '<div class="stat"><div class="k">هواء الاحتراق</div><div class="v">' + val(m.vAir, 0, 'م³') + '</div></div>'
      + '<div class="stat"><div class="k">حالة الفرن</div><div class="v state ' + (m.warn.length ? 'bad' : 'good') + '">' + esc(m.state) + '</div></div>';

    $('bf_ore_info').textContent = m.ore.info;
    $('bf_c_need').innerHTML = 'كربون الكوك المتاح <b>' + f(m.mCokeC, 1) + '</b> كجم مقابل نظري <b>' + f(m.mCRed, 1) + '</b> كجم = <b>' + f(m.cRatio * 100, 0) + '%</b>';
    $('bf_l_need').innerHTML = 'الحجر الجيري المطلوب <b>' + f(m.limeNeed, 1) + '</b> كجم — المستخدم <b>' + f(S.bf.lime, 0) + '</b> كجم (' + f(m.limeRatio * 100, 0) + '%)';

    $('eq_bf').innerHTML = eqCard([
      { no: 'R1', eq: 'C<sub>(s)</sub> + O₂<sub>(g)</sub> → CO₂<sub>(g)</sub>', dh: AKF.DH.C_CO2, note: 'احتراق الكوك عند الفوهات — مصدر الحرارة الأساسي.' },
      { no: 'R2', eq: 'CO₂<sub>(g)</sub> + C<sub>(s)</sub> → 2CO<sub>(g)</sub>', dh: AKF.DH.BOUD, note: 'في العمود: ثاني أكسيد الكربون بيتفاعل مع الكوك السخن ويكوّن العامل المختزل CO.' },
      { no: 'R3', eq: m.ore.key === 'mag' ? 'Fe₃O₄<sub>(s)</sub> + 4CO<sub>(g)</sub> → 3Fe<sub>(l)</sub> + 4CO₂<sub>(g)</sub>' : 'Fe₂O₃<sub>(s)</sub> + 3CO<sub>(g)</sub> → 2Fe<sub>(l)</sub> + 3CO₂<sub>(g)</sub>', dh: m.ore.dH, note: 'الاختزال الرئيسي للخام المختار.' },
      { no: 'R4', eq: 'CaCO₃<sub>(s)</sub> → CaO<sub>(s)</sub> + CO₂<sub>(g)</sub>', dh: AKF.DH.CACO3, note: 'تحلل الحجر الجيري عند حرارة عالية — ماص للحرارة.' },
      { no: 'R5', eq: 'CaO<sub>(s)</sub> + SiO₂<sub>(s)</sub> → CaSiO₃<sub>(l)</sub>', dh: AKF.DH.SLAG, note: 'تكوين الخبث — بيطفو فوق الحديد السائل وبيتصرف من فتحة الخبث.' }
    ]) + refTable();

    $('steps_bf').innerHTML = stepsCard([
      { t: 'كتلة الأكسيد الداخلة', e: 'm_oxide = m × p/100 = ' + f(S.bf.m, 0) + ' × ' + f(S.bf.p, 0) + '/100', v: val(m.mOxide, 1, 'كجم') },
      { t: 'عدد الكيلومولات', e: 'n = m_oxide / M(' + m.ore.formula + ') = ' + f(m.mOxide, 1) + ' / ' + f(m.ore.M, 2), v: val(m.nOxide, 3, 'كمول') },
      { t: 'الحديد النظري في الخام', e: 'm_Fe = n × ' + m.ore.fePer + ' × 55.85', v: val(m.mFeTheor, 1, 'كجم') },
      { t: 'الكربون النظري للاختزال', e: 'm_C = ' + m.ore.co + ' × n × 12 = ' + m.ore.co + ' × ' + f(m.nOxide, 3) + ' × 12', v: val(m.mCRed, 1, 'كجم') },
      { t: 'الكربون المتاح من الكوك', e: 'm_C(coke) = ' + f(S.bf.coke, 0) + ' × ' + f(S.bf.cokeC, 0) + '/100', v: val(m.mCokeC, 1, 'كجم') },
      { t: 'نسبة الاختزال (كربون × نفخ)', e: 'r = min(m_C(coke)/m_C , f(blast)) = min(' + f(m.rCarbon, 2) + ' , ' + f(m.rBlast, 2) + ')', v: val(m.r * 100, 1, '%') },
      { t: 'الحديد المستخرج', e: 'm_Fe(out) = m_Fe × r = ' + f(m.mFeTheor, 1) + ' × ' + f(m.r, 3), v: val(m.mFe, 1, 'كجم') },
      { t: 'الكربون المحترق', e: 'n_C(burn) = (m_C(coke)/12 − 0.043·m_Fe/55.85) × min(1, blast/100)', v: val(m.nCBurned, 3, 'كمول') },
      { t: 'CO₂ من الكوك', e: 'm_CO₂ = n_C(burn) × 44.01', v: val(m.mCO2Coke, 1, 'كجم') },
      { t: 'CO₂ من الحجر الجيري', e: 'm_CO₂ = (' + f(S.bf.lime, 0) + '/100.09) × 44.01', v: val(m.mCO2Lime, 1, 'كجم') },
      { t: 'إجمالي CO₂', e: 'm_CO₂(total)', v: val(m.mCO2, 1, 'كجم') },
      { t: 'السيليكا في الخام', e: 'm_SiO₂ = m × (1 − p/100) = ' + f(S.bf.m, 0) + ' × ' + f(1 - S.bf.p / 100, 2), v: val(m.mSiO2, 1, 'كجم') },
      { t: 'الحجر الجيري المطلوب', e: 'm_CaCO₃ = (m_SiO₂/60.09) × 100.09', v: val(m.limeNeed, 1, 'كجم') },
      { t: 'الخبث المتكون', e: 'm_CaSiO₃ = min(n_SiO₂ , n_CaO) × 116.17', v: val(m.mSlag, 1, 'كجم') },
      { t: 'هواء الاحتراق (C + ½O₂ → CO)', e: 'V_air = n_C(burn) × 0.5 × 22.414 / 0.21', v: val(m.vAir, 0, 'م³') },
      { t: 'الطاقة الصافية', e: 'Q = Q(احتراق) + Q(اختزال) + Q(خبث) − Q(تحلل)', v: val(m.qNet, 0, 'MJ') }
    ], 'الخطوات بالأرقام الحالية');
  }

  /* ---------- ٢) رسم مدركس ---------- */
  var cvMX = $('cv_mx');
  function drawMX(ts) {
    var m = AKF.midrex(S.mx);
    var W = 920, H = 600, c = cvMX.__ctx || fit(cvMX, W, H);
    cvMX.__ctx = c;
    var tt = (ts - T0) / 1000;
    c.direction = 'ltr';
    c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H);

    var cx = 470, top = 70, bot = 470, w = 190;
    /* shaft */
    c.beginPath();
    c.moveTo(cx - w / 2, top); c.lineTo(cx + w / 2, top);
    c.lineTo(cx + w / 2 - 14, bot); c.lineTo(cx - w / 2 + 14, bot); c.closePath();
    c.fillStyle = '#f3ede1'; c.fill(); c.strokeStyle = '#cbbfa8'; c.lineWidth = 6; c.stroke();

    /* pellets / DRI column */
    c.save();
    c.beginPath();
    c.moveTo(cx - w / 2 + 10, top + 6); c.lineTo(cx + w / 2 - 10, top + 6);
    c.lineTo(cx + w / 2 - 20, bot - 6); c.lineTo(cx - w / 2 + 20, bot - 6); c.closePath();
    c.clip();
    var metFrac = m.met;
    for (var y = top + 10; y < bot - 8; y += 16) {
      var prog = (y - top) / (bot - top);           // 0 فوق (خام) → 1 تحت (DRI)
      var reduced = prog < (1 - metFrac * 0.9);
      for (var x = cx - w / 2 + 16; x < cx + w / 2 - 16; x += 15) {
        var jitter = Math.sin((x + y) * 0.7 + tt * 1.2) * 1.6;
        c.beginPath();
        c.arc(x + jitter, y + jitter, 4.6, 0, Math.PI * 2);
        c.fillStyle = reduced ? '#3a3a3a' : '#8b7a63';
        c.fill();
      }
    }
    c.restore();

    /* bustle gas ring + arrows */
    var by = bot - 90;
    c.strokeStyle = '#c46b1b'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(cx - w / 2 - 40, by); c.lineTo(cx - w / 2 + 6, by); c.stroke();
    c.beginPath(); c.moveTo(cx + w / 2 + 40, by); c.lineTo(cx + w / 2 - 6, by); c.stroke();
    [1, -1].forEach(function (s, k) {
      for (var i = 0; i < 3; i++) {
        var ax = cx + s * (w / 2 + 14 + i * 10), ay = by - 6 - ((tt * 40 + i * 22) % 70);
        c.beginPath(); c.arc(ax, ay, 2.6, 0, Math.PI * 2);
        c.fillStyle = 'rgba(196,107,27,.55)'; c.fill();
      }
    });

    /* top gas out */
    c.strokeStyle = '#1f6b45'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx - 40, top - 6); c.lineTo(cx - 40, 34); c.lineTo(cx - 150, 34); c.stroke();
    c.fillStyle = '#1f6b45'; c.font = '600 12.5px "Segoe UI",Tahoma,sans-serif'; c.textAlign = 'right';
    c.fillText('غاز العادم', cx - 158, 30);

    /* feed in */
    c.strokeStyle = '#8b7a63'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx + 60, top - 6); c.lineTo(cx + 60, 34); c.lineTo(cx + 150, 34); c.stroke();
    c.fillStyle = '#8b7a63'; c.textAlign = 'left';
    c.fillText('خام + غاز', cx + 158, 30);

    /* DRI out */
    c.strokeStyle = '#3a3a3a'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx, bot - 4); c.lineTo(cx, bot + 46); c.stroke();
    c.fillStyle = '#3a3a3a'; c.textAlign = 'center';
    c.fillText('DRI ' + f(m.mDRI, 0) + ' كجم', cx, bot + 66);

    /* readouts on canvas */
    c.textAlign = 'left'; c.font = '600 13px "Segoe UI",Tahoma,sans-serif';
    c.fillStyle = '#6f6759';
    c.fillText('تمعدن ' + f(m.metPct, 1) + '%', cx + w / 2 + 90, by + 20);
    c.fillText('غاز ' + f(S.mx.ch4, 0) + ' Nm³', cx + w / 2 + 90, by + 42);
    c.fillText('حرارة الإصلاح ' + f(m.qReform, 0) + ' MJ', cx + w / 2 + 90, by + 64);
    c.fillStyle = '#8a5a2b'; c.font = '700 12px "Segoe UI",Tahoma,sans-serif';
    c.fillText('Amer\'s Factory — Eng Amer Karim', 30, H - 14);
  }

  function renderMX() {
    var m = AKF.midrex(S.mx);
    $('ro_mx').innerHTML =
      '<div class="stat hl"><div class="k">الحديد الإسفنجي DRI</div><div class="v">' + val(m.mDRI, 1, 'كجم') + '</div><div class="s">كربون ' + f(m.mC, 1) + ' كجم</div></div>'
      + '<div class="stat"><div class="k">نسبة التمعدن</div><div class="v">' + val(m.metPct, 1, '%') + '</div><div class="s">' + f(m.mFe, 1) + ' كجم حديد مختزل</div></div>'
      + '<div class="stat"><div class="k">الغاز الطبيعي المستهلك</div><div class="v">' + val(m.gasPerT, 0, 'Nm³/طن') + '</div><div class="s">الحد الأدنى النظري ' + f(m.gasMinPerT, 0) + '</div></div>'
      + '<div class="stat"><div class="k">حرارة الإصلاح</div><div class="v">' + val(m.qReform, 0, 'MJ') + '</div><div class="s">' + f(m.qPerNm3, 2) + ' MJ لكل Nm³</div></div>'
      + '<div class="stat"><div class="k">حالة الفرن</div><div class="v state ' + (m.warn.length ? 'bad' : 'good') + '">' + esc(m.state) + '</div></div>';

    $('mx_mode_hint').textContent = S.mx.mode === 'steam'
      ? 'CH₄ + H₂O → CO + 3H₂ — غاز غني بالهيدروجين، والاختزال بيدي بخار ماء بدل CO₂.'
      : 'CH₄ + CO₂ → 2CO + 2H₂ — غاز مختزل نصه CO ونصه H₂.';

    $('eq_mx').innerHTML = eqCard([
      { no: 'R1', eq: 'CH₄<sub>(g)</sub> + CO₂<sub>(g)</sub> → 2CO<sub>(g)</sub> + 2H₂<sub>(g)</sub>', dh: AKF.DH.REFORM_DRY, note: 'إصلاح جاف: الغاز الطبيعي بيتفاعل مع CO₂ في المُصلح ليكوّن الغاز المختزل.' },
      { no: 'R2', eq: 'CH₄<sub>(g)</sub> + H₂O<sub>(g)</sub> → CO<sub>(g)</sub> + 3H₂<sub>(g)</sub>', dh: AKF.DH.REFORM_STEAM, note: 'إصلاح بخاري: بيدي غاز أغنى بالهيدروجين.' },
      { no: 'R3', eq: 'Fe₂O₃<sub>(s)</sub> + 3CO<sub>(g)</sub> → 2Fe<sub>(s)</sub> + 3CO₂<sub>(g)</sub>', dh: AKF.DH.FE2O3_CO, note: 'الاختزال بغاز CO جوه العمود عند ٨٠٠–٩٠٠°م.' },
      { no: 'R4', eq: 'Fe₂O₃<sub>(s)</sub> + 3H₂<sub>(g)</sub> → 2Fe<sub>(s)</sub> + 3H₂O<sub>(g)</sub>', dh: AKF.DH.FE2O3_H2, note: 'الاختزال بالهيدروجين — ماص للحرارة، والناتج بخار ماء.' }
    ]) + refTable();

    $('steps_mx').innerHTML = stepsCard([
      { t: 'كتلة الأكسيد', e: 'm_oxide = m × p/100 = ' + f(S.mx.m, 0) + ' × ' + f(S.mx.p, 0) + '/100', v: val(m.mOxide, 1, 'كجم') },
      { t: 'عدد الكيلومولات', e: 'n = m_oxide / ' + f(m.ore.M, 2), v: val(m.nOxide, 3, 'كمول') },
      { t: 'الحديد النظري', e: 'm_Fe = n × ' + m.ore.fePer + ' × 55.85', v: val(m.mFeTheor, 1, 'كجم') },
      { t: 'الغاز المختزل المتاح', e: 'n_gas = (CH₄/22.414) × 4 × كفاءة = (' + f(S.mx.ch4, 0) + '/22.414) × 4 × ' + f(S.mx.util / 100, 2), v: val(m.nRedGas, 2, 'كمول') },
      { t: 'الغاز اللازم للاختزال الكامل', e: 'n_need = ' + m.ore.co + ' × n = ' + m.ore.co + ' × ' + f(m.nOxide, 3), v: val(m.nRedGasNeed, 2, 'كمول') },
      { t: 'نسبة التمعدن', e: 'met = min(1, n_gas/n_need) = min(1, ' + f(m.nRedGas, 2) + '/' + f(m.nRedGasNeed, 2) + ')', v: val(m.metPct, 1, '%') },
      { t: 'الحديد المختزل', e: 'm_Fe(out) = m_Fe × met', v: val(m.mFe, 1, 'كجم') },
      { t: 'كتلة DRI', e: '(m_Fe + m_SiO₂) / (1 − c_DRI)', v: val(m.mDRI, 1, 'كجم') },
      { t: 'الكربون في DRI', e: 'm_C = m_DRI × ' + f(S.mx.cDRI, 1) + '/100', v: val(m.mC, 2, 'كجم') },
      { t: 'الغاز لكل طن DRI', e: 'CH₄ / (m_DRI/1000)', v: val(m.gasPerT, 0, 'Nm³/طن') },
      { t: 'حرارة الإصلاح', e: 'Q = (CH₄/22.414) × ΔH = ' + f(m.nCH4, 2) + ' × ' + f(m.dH, 1), v: val(m.qReform, 0, 'MJ') },
      { t: 'CO₂ من الاختزال (جاف)', e: 'm_CO₂ = met × ' + m.ore.co + ' × n × 44.01', v: val(m.mCO2Red, 1, 'كجم') }
    ], 'الخطوات بالأرقام الحالية');
  }

  /* ---------- التبويبات ---------------- */
  var DRAW = { 0: drawBF, 1: drawMX };
  function showStation(i) {
    Array.prototype.forEach.call(document.querySelectorAll('.station'), function (s) { s.hidden = (s.dataset.st !== String(i)); });
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.setAttribute('aria-selected', String(t.dataset.st === String(i))); });
    if (i === 0 && cvBF) cvBF.__ctx = fit(cvBF, 920, 600);
    if (i === 1 && cvMX) cvMX.__ctx = fit(cvMX, 920, 600);
    if (i === 2 && window.AKFIT_SF) window.AKFIT_SF();
    if (i === 3 && window.AKFIT_ST) window.AKFIT_ST();
    if (i === 4) window.AKLAB && window.AKLAB();
    if (i === 5) window.AKOPS && window.AKOPS();
    if (i === 6) window.AKADMIN && window.AKADMIN();
    if (i === 7) window.AKCH && window.AKCH();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.addEventListener('click', function () { showStation(+t.dataset.st); });
  });

  /* ---------- الربط ---------- */
  pair('bf_m', 100, 5000, 'err_bf', 'كمية الخام لازم تكون بين ١٠٠ و ٥٠٠٠ كجم.', function (v) { S.bf.m = v; renderBF(); window.AKSTALE && window.AKSTALE(); });
  pair('bf_p', 60, 100, 'err_bf', 'نقاوة الخام لازم تكون بين ٦٠ و ١٠٠٪.', function (v) { S.bf.p = v; renderBF(); window.AKSTALE && window.AKSTALE(); });
  pair('bf_coke', 0, 1200, 'err_bf', 'الكوك لازم يكون بين ٠ و ١٢٠٠ كجم.', function (v) { S.bf.coke = v; renderBF(); window.AKSTALE && window.AKSTALE(); });
  pair('bf_cokeC', 70, 98, 'err_bf', 'كربون الكوك بين ٧٠ و ٩٨٪.', function (v) { S.bf.cokeC = v; renderBF(); });
  pair('bf_lime', 0, 600, 'err_bf', 'الحجر الجيري لازم يكون بين ٠ و ٦٠٠ كجم.', function (v) { S.bf.lime = v; renderBF(); window.AKSTALE && window.AKSTALE(); });
  pair('bf_blast', 0, 150, 'err_bf', 'النفخ من ٠ لـ ١٥٠٪.', function (v) { S.bf.blast = v; renderBF(); window.AKSTALE && window.AKSTALE(); });

  seg('bf_ore_seg', 'ore', function (v) { S.bf.ore = v; renderBF(); window.AKSTALE && window.AKSTALE(); });

  pair('mx_m', 100, 5000, 'err_mx', 'كمية الخام بين ١٠٠ و ٥٠٠٠ كجم.', function (v) { S.mx.m = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  pair('mx_p', 60, 100, 'err_mx', 'النقاوة بين ٦٠ و ١٠٠٪.', function (v) { S.mx.p = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  pair('mx_ch4', 0, 2000, 'err_mx', 'الغاز بين ٠ و ٢٠٠٠ Nm³.', function (v) { S.mx.ch4 = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  pair('mx_util', 50, 98, 'err_mx', 'كفاءة الغاز بين ٥٠ و ٩٨٪.', function (v) { S.mx.util = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  pair('mx_cDRI', 0, 4, 'err_mx', 'كربون DRI بين ٠ و ٤٪.', function (v) { S.mx.cDRI = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  seg('mx_ore_seg', 'ore', function (v) { S.mx.ore = v; renderMX(); window.AKSTALE && window.AKSTALE(); });
  seg('mx_mode_seg', 'mode', function (v) { S.mx.mode = v; renderMX(); window.AKSTALE && window.AKSTALE(); });

  /* ---------- حلقة الرسم ---------- */
  function loop(ts) {
    if (!T0) T0 = ts;
    var st = document.querySelector('.station:not([hidden])');
    var k = st ? +st.dataset.st : 0;
    if (k === 0 && cvBF) drawBF(ts);
    if (k === 1 && cvMX) drawMX(ts);
    if (k === 2 && window.AKDRAW_SF) window.AKDRAW_SF(ts);
    if (k === 3 && window.AKDRAW_ST) window.AKDRAW_ST(ts);
    requestAnimationFrame(loop);
  }

  window.AKAPP = { S: S, f: f, val: val, sign: sign, esc: esc, err: err, pair: pair, seg: seg, eqCard: eqCard, stepsCard: stepsCard, refTable: refTable, fit: fit, showStation: showStation, renderBF: renderBF, renderMX: renderMX };

  function boot() {
    fit(cvBF, 920, 600); fit(cvMX, 920, 600);
    renderBF(); renderMX();
    requestAnimationFrame(loop);
    try {
      var mm = /[?&]tab=(\d)/.exec(location.search);
      if (mm) showStation(+mm[1]);
    } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
