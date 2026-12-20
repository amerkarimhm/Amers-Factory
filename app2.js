/* =====================================================================
   Amer's Factory — Eng Amer Karim · app2.js (الجزء الثاني)
   الفرن العادي، ورشة الصلب، المعمل، العمال، الإدارة والكشف، التحدي
   ===================================================================== */
(function () {
  'use strict';
  var A = window.AKAPP, AKF = window.AKF, S = A.S;
  var $ = function (id) { return document.getElementById(id); };
  var f = A.f, val = A.val, sign = A.sign, esc = A.esc, err = A.err;
  var STALE = false;

  window.AKSTALE = function () { STALE = true; };

  /* ================= ٣) الفرن العادي ================= */
  var cvSF = $('cv_sf');
  function drawSF(ts) {
    var m = AKF.smallFurnace(S.sf);
    var W = 920, H = 600, c = cvSF.__ctx || A.fit(cvSF, W, H);
    cvSF.__ctx = c;
    var tt = (ts - 0) / 1000;
    c.direction = 'ltr';
    c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H);

    var cx = 460, top = 110, bot = 470, tw = 250, bw = 180;
    /* crucible */
    c.beginPath();
    c.moveTo(cx - tw / 2, top); c.lineTo(cx + tw / 2, top);
    c.lineTo(cx + bw / 2, bot); c.lineTo(cx - bw / 2, bot); c.closePath();
    c.fillStyle = '#f3ede1'; c.fill(); c.strokeStyle = '#cbbfa8'; c.lineWidth = 7; c.stroke();

    c.save();
    c.beginPath();
    c.moveTo(cx - tw / 2 + 12, top + 8); c.lineTo(cx + tw / 2 - 12, top + 8);
    c.lineTo(cx + bw / 2 - 12, bot - 8); c.lineTo(cx - bw / 2 + 12, bot - 8); c.closePath();
    c.clip();

    var fracMolten = Math.min(1, m.molten / Math.max(1, S.sf.m));
    var moltenH = fracMolten * (bot - top - 20);
    /* solid charge (top part) */
    c.fillStyle = '#8a6a3b';
    c.fillRect(cx - tw / 2, top + 8, tw, (bot - top - 20) - moltenH);
    /* molten pool */
    c.fillStyle = m.temp > 1450 ? '#c8501f' : '#a8441f';
    c.fillRect(cx - tw / 2, bot - 8 - moltenH, tw, moltenH);
    /* slag on top of metal */
    if (m.mAsh > 0) {
      c.fillStyle = 'rgba(201,162,39,.85)';
      c.fillRect(cx - tw / 2, bot - 8 - moltenH - 10, tw, 10);
    }
    /* bubbles in metal */
    for (var i = 0; i < 7; i++) {
      var bx = cx - 70 + (i * 29) % 140;
      var by = bot - 20 - ((tt * 26 + i * 40) % Math.max(10, moltenH - 12));
      if (moltenH > 20) {
        c.beginPath(); c.arc(bx, by, 3, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      }
    }
    c.restore();

    /* flame under the crucible */
    var flameH = 26 + Math.min(90, S.sf.coke * 0.9);
    var grd = c.createLinearGradient(0, bot, 0, bot + flameH);
    grd.addColorStop(0, 'rgba(255,179,71,.95)');
    grd.addColorStop(1, 'rgba(255,179,71,0)');
    c.fillStyle = grd;
    c.beginPath();
    c.moveTo(cx - bw / 2 + 10, bot);
    c.quadraticCurveTo(cx, bot + flameH * 1.25, cx + bw / 2 - 10, bot);
    c.closePath(); c.fill();
    for (var k = 0; k < 5; k++) {
      var fx = cx - 60 + k * 30, fh = 18 + Math.abs(Math.sin(tt * 4 + k)) * 26;
      c.beginPath();
      c.moveTo(fx - 9, bot); c.quadraticCurveTo(fx, bot + fh, fx + 9, bot);
      c.fillStyle = 'rgba(255,140,40,.55)'; c.fill();
    }

    /* labels */
    c.textAlign = 'left'; c.font = '600 13px "Segoe UI",Tahoma,sans-serif';
    c.fillStyle = '#6f6759';
    c.fillText('بوتقة فرن', cx + tw / 2 + 18, top + 24);
    c.fillStyle = '#1e1a15'; c.fillText('الشحنة: ' + f(S.sf.m, 0) + ' كجم', cx + tw / 2 + 18, top + 50);
    c.fillStyle = '#6f6759'; c.fillText('كوك: ' + f(S.sf.coke, 0) + ' كجم', cx + tw / 2 + 18, top + 74);
    c.fillStyle = '#a8441f'; c.fillText('مصهور: ' + f(m.molten, 0) + ' كجم', cx + tw / 2 + 18, top + 108);
    c.fillStyle = m.temp > 1500 ? '#a8441f' : '#6f6759';
    c.fillText('الحرارة: ' + f(m.temp, 0) + ' °م', cx + tw / 2 + 18, top + 132);
    c.fillStyle = '#6f6759'; c.fillText('زمن الصهر: ' + f(m.time, 2) + ' ساعة', cx + tw / 2 + 18, top + 156);
    c.fillStyle = '#8a5a2b'; c.font = '700 12px "Segoe UI",Tahoma,sans-serif';
    c.fillText('Amer\'s Factory — Eng Amer Karim', 30, H - 14);
  }
  window.AKDRAW_SF = drawSF;
  window.AKFIT_SF = function () { cvSF.__ctx = A.fit(cvSF, 920, 600); };

  function renderSF() {
    var m = AKF.smallFurnace(S.sf);
    $('ro_sf').innerHTML =
      '<div class="stat hl"><div class="k">الحديد المصهور</div><div class="v">' + val(m.mOut, 1, 'كجم') + '</div><div class="s">من شحنة ' + f(S.sf.m, 0) + ' كجم</div></div>'
      + '<div class="stat"><div class="k">حرارة البوتقة</div><div class="v">' + val(m.temp, 0, '°م') + '</div></div>'
      + '<div class="stat"><div class="k">زمن الصهر</div><div class="v">' + val(m.time, 2, 'ساعة') + '</div><div class="s">' + f(m.prodRate, 0) + ' كجم/ساعة</div></div>'
      + '<div class="stat"><div class="k">استهلاك الكوك</div><div class="v">' + val(m.cokePerT, 0, 'كجم/طن') + '</div></div>'
      + '<div class="stat"><div class="k">حالة الفرن</div><div class="v state ' + (m.warn.length ? 'bad' : 'good') + '">' + esc(m.state) + '</div></div>';
    $('sf_coke_need').innerHTML = 'الكوك اللازم للانصهار الكامل: <b>' + f((S.sf.m * m.qPerKg / 1000) / (AKF.CONST.COKE_LHV * S.sf.eff / 100), 1) + '</b> كجم';

    $('eq_sf').innerHTML = A.eqCard([
      { no: 'R1', eq: 'C<sub>(s)</sub> + O₂<sub>(g)</sub> → CO₂<sub>(g)</sub>', dh: AKF.DH.C_CO2, note: 'احتراق كوك الشحن تحت البوتقة — مصدر الحرارة.' },
      { no: 'R2', eq: 'Fe<sub>(s)</sub> + حرارة → Fe<sub>(l)</sub>', dh: null, note: 'انصهار: طاقة محسوسة + حرارة انصهار كامنة (247 kJ/kg).' },
      { no: 'R3', eq: '2Fe + O₂ → 2FeO (فقد)', dh: null, note: 'فقد أكسدة صغير (٢٪) على سطح المصهور.' }
    ]) + A.refTable();

    $('steps_sf').innerHTML = A.stepsCard([
      { t: 'تسخين الحديد الصلب ٢٥ → ١٥٣٨°م', e: 'q₁ = c_p × ΔT = 0.46 × (1538 − 25)', v: val(m.qSolid, 0, 'kJ/كجم') },
      { t: 'حرارة الانصهار الكامنة', e: 'q₂ = 247', v: val(m.qFusion, 0, 'kJ/كجم') },
      { t: 'التسخين فوق الانصهار لـ ' + f(S.sf.target, 0) + '°م', e: 'q₃ = 0.82 × (' + f(S.sf.target, 0) + ' − 1538)', v: val(m.qSuper, 0, 'kJ/كجم') },
      { t: 'الطاقة اللازمة لكل كجم', e: 'q = q₁ + q₂ + q₃', v: val(m.qPerKg, 0, 'kJ/كجم') },
      { t: 'الطاقة الكلية للشحنة', e: 'Q = m × q / 1000 = ' + f(S.sf.m, 0) + ' × ' + f(m.qPerKg, 0) + ' / 1000', v: val(m.qNeed, 1, 'MJ') },
      { t: 'الطاقة المتاحة من الكوك', e: 'Q = coke × 29.3 × كفاءة = ' + f(S.sf.coke, 0) + ' × 29.3 × ' + f(S.sf.eff / 100, 2), v: val(m.qCoke, 1, 'MJ') },
      { t: 'الحرارة الناتجة', e: 'T = 1538 + (Q_coke − Q_need)×1000 / (m × 0.82)', v: val(m.temp, 0, '°م') },
      { t: 'المصهور الخارج', e: 'm_out = m × (1 − 0.02)', v: val(m.mOut, 1, 'كجم') },
      { t: 'زمن الصهر', e: 't = coke / معدل الحرق = ' + f(S.sf.coke, 0) + ' / ' + f(S.sf.cokeRate, 0), v: val(m.time, 2, 'ساعة') },
      { t: 'الخبث من رماد الكوك', e: 'm_slag = coke × 0.12', v: val(m.mAsh, 1, 'كجم') }
    ], 'الخطوات بالأرقام الحالية');
  }

  A.pair('sf_m', 50, 1500, 'err_sf', 'وزن الشحنة بين ٥٠ و ١٥٠٠ كجم.', function (v) { S.sf.m = v; renderSF(); STALE = true; });
  A.pair('sf_coke', 0, 300, 'err_sf', 'الكوك بين ٠ و ٣٠٠ كجم.', function (v) { S.sf.coke = v; renderSF(); STALE = true; });
  A.pair('sf_eff', 10, 60, 'err_sf', 'الكفاءة بين ١٠ و ٦٠٪.', function (v) { S.sf.eff = v; renderSF(); STALE = true; });
  A.pair('sf_rate', 20, 300, 'err_sf', 'معدل الحرق بين ٢٠ و ٣٠٠ كجم/ساعة.', function (v) { S.sf.cokeRate = v; renderSF(); STALE = true; });
  A.pair("sf_target", 1450, 1700, 'err_sf', 'الحرارة المستهدفة بين ١٤٥٠ و ١٧٠٠.', function (v) { S.sf.target = v; renderSF(); });

  /* ================= ٤) ورشة الصلب ================= */
  var cvST = $('cv_st');
  function drawST(ts) {
    var m = AKF.steel(S.st);
    var W = 920, H = 520, c = cvST.__ctx || A.fit(cvST, W, H);
    cvST.__ctx = c;
    var tt = (ts - 0) / 1000;
    c.direction = 'ltr';
    c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H);

    var cx = 430, top = 110, bot = 390, tw = 190, bw = 130;
    c.beginPath();
    c.moveTo(cx - tw / 2, top); c.lineTo(cx + tw / 2, top);
    c.lineTo(cx + bw / 2, bot); c.lineTo(cx - bw / 2, bot); c.closePath();
    c.fillStyle = '#f3ede1'; c.fill(); c.strokeStyle = '#cbbfa8'; c.lineWidth = 5; c.stroke();

    var frac = Math.min(1, 0.35 + S.st.cTo / 2);
    c.save(); c.beginPath();
    c.moveTo(cx - tw / 2 + 10, top + 8); c.lineTo(cx + tw / 2 - 10, top + 8);
    c.lineTo(cx + bw / 2 - 8, bot - 6); c.lineTo(cx - bw / 2 + 8, bot - 6); c.closePath(); c.clip();
    c.fillStyle = '#a8441f'; c.fillRect(cx - 140, bot - frac * 260, 280, frac * 260);
    c.restore();

    c.strokeStyle = '#6f6759'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(cx, 40); c.lineTo(cx, top - 10); c.stroke();
    c.fillStyle = '#8a5a2b'; c.font = '700 13px "Segoe UI",Tahoma,sans-serif'; c.textAlign = 'center';
    c.fillText('أكسجين', cx, 30);
    for (var i = 0; i < 8; i++) {
      var bx = cx - 50 + (i * 17) % 100, by = bot - 30 - ((tt * 26 + i * 40) % 160);
      c.beginPath(); c.arc(bx, by, 4, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
    }

    var barX = 660, barY = 140, barH = 220;
    c.fillStyle = '#f3ede1'; c.fillRect(barX, barY, 46, barH);
    var hh = barH * Math.min(1, S.st.cTo / S.st.cFrom);
    c.fillStyle = '#1e1a15'; c.fillRect(barX, barY + barH - hh, 46, hh);
    c.strokeStyle = '#cbbfa8'; c.lineWidth = 2; c.strokeRect(barX, barY, 46, barH);
    c.fillStyle = '#6f6759'; c.font = '600 12.5px "Segoe UI",Tahoma,sans-serif'; c.textAlign = 'center';
    c.fillText('كربون', barX + 23, barY - 10);
    c.fillText(f(S.st.cTo, 1) + '%', barX + 23, barY + barH + 20);
    c.fillText(f(S.st.cFrom, 1) + '% قبل', barX + 23, barY + barH + 40);

    var hx = 760;
    function barAt(y, label, v2, color) {
      c.fillStyle = '#f3ede1'; c.fillRect(hx, y, 110, 14);
      c.fillStyle = color; c.fillRect(hx, y, 110 * v2, 14);
      c.fillStyle = '#6f6759'; c.font = '600 12px "Segoe UI",Tahoma,sans-serif'; c.textAlign = 'right';
      c.fillText(label, hx + 150, y + 11);
    }
    var hardness = Math.min(1, S.st.cTo / 1.6);
    barAt(150, 'الصلادة', hardness, '#a8441f');
    barAt(185, 'المطيلية', 1 - hardness * 0.85, '#1f6b45');
    c.fillStyle = '#8a5a2b'; c.font = '700 12px "Segoe UI",Tahoma,sans-serif'; c.textAlign = 'left';
    c.fillText('Amer\'s Factory — Eng Amer Karim', 30, H - 14);
  }
  window.AKDRAW_ST = drawST;
  window.AKFIT_ST = function () { cvST.__ctx = A.fit(cvST, 920, 520); };

  function renderST() {
    var m = AKF.steel(S.st);
    $('ro_st').innerHTML =
      '<div class="stat hl"><div class="k">الصلب الناتج</div><div class="v">' + val(m.out, 1, 'كجم') + '</div><div class="s">' + esc(m.nature) + '</div></div>'
      + '<div class="stat"><div class="k">الكربون المزال</div><div class="v">' + val(m.removed, 2, 'كجم') + '</div></div>'
      + '<div class="stat"><div class="k">الأكسجين اللازم</div><div class="v">' + val(m.o2, 1, 'كجم') + '</div><div class="s">' + f(m.vol, 1) + ' م³ عند STP</div></div>'
      + '<div class="stat"><div class="k">ثاني أكسيد الكربون</div><div class="v">' + val(m.co2, 1, 'كجم') + '</div></div>'
      + '<div class="stat"><div class="k">حرارة التفاعل</div><div class="v">' + val(m.qMJ, 0, 'MJ') + '</div><div class="s">طاقة مُنطلقة (مش مطلوبة)</div></div>';

    $('eq_st').innerHTML = A.eqCard([
      { no: 'R1', eq: 'C<sub>(s)</sub> + O₂<sub>(g)</sub> → CO₂<sub>(g)</sub>', dh: AKF.DH.C_CO2, note: 'إزالة الكربون: الأكسجين بيتحد مع الكربون الذايب في المصهور وبيطلع CO₂.' },
      { no: 'R2', eq: 'Fe + ½O₂ → FeO (فقد)', dh: null, note: 'أكسدة حديد غير مرغوبة لو الأكسجين زاد — عشان كده الورشة بتحسب O₂ بالظبط من فرق الكربون.' }
    ]) + A.refTable();

    $('steps_st').innerHTML = A.stepsCard([
      { t: 'الكربون المطلوب إزالته', e: 'm_C = M × (c₀ − c)/100 = ' + f(S.st.m, 0) + ' × (' + f(S.st.cFrom, 1) + ' − ' + f(S.st.cTo, 1) + ')/100', v: val(m.removed, 2, 'كجم') },
      { t: 'الأكسجين اللازم', e: 'm_O₂ = m_C × 32/12', v: val(m.o2, 2, 'كجم') },
      { t: 'حجم الأكسجين', e: 'V = m_O₂ / 1.429', v: val(m.vol, 2, 'م³') },
      { t: 'الصلب الناتج', e: 'm_steel = M − m_C', v: val(m.out, 1, 'كجم') },
      { t: 'CO₂ الناتج', e: 'm_CO₂ = m_C × 44.01/12', v: val(m.co2, 2, 'كجم') },
      { t: 'الطاقة المنطلقة', e: 'Q = m_C × 393.5/12', v: val(m.qMJ, 0, 'MJ') }
    ], 'الخطوات بالأرقام الحالية');
  }

  A.pair('st_m', 100, 5000, 'err_st', 'الوزن بين ١٠٠ و ٥٠٠٠ كجم.', function (v) { S.st.m = v; renderST(); });
  A.pair('st_from', 2, 5, 'err_st', 'كربون الحديد الداخل بين ٢ و ٥٪.', function (v) { S.st.cFrom = v; renderST(); });
  A.pair('st_to', 0.1, 2, 'err_st', 'الكربون الهدف بين ٠.١ و ٢٪.', function (v) { S.st.cTo = v; renderST(); });
  $('st_from_bf').addEventListener('click', function () {
    var m = AKF.blastFurnace(S.bf);
    var v = Math.max(100, Math.min(5000, Math.round(m.mFe / 50) * 50));
    S.st.m = v; $('st_m_rng').value = v; $('st_m_num').value = v;
    renderST();
    if (window.akBeep) window.akBeep(560, .1);
  });

  /* ================= ٥) المعمل ================= */
  var LAB = {
    'fe2|naoh': { obs: 'راسب أخضر من هيدروكسيد الحديد II', color: '#4f8a4a', eq: 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓' },
    'fe3|naoh': { obs: 'راسب بني محمر من هيدروكسيد الحديد III', color: '#8b4513', eq: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓' },
    'fe2|scn': { obs: 'مفيش تغيّر واضح — SCN⁻ بيكشف Fe³⁺ مش Fe²⁺', color: '#e9e3d5', eq: '—' },
    'fe3|scn': { obs: 'لون أحمر دموي واضح', color: '#a01010', eq: 'Fe³⁺ + SCN⁻ → [FeSCN]²⁺' },
    'fe2|cn': { obs: 'راسب أبيض يميل للأزرق الفاتح، وبيتحول أزرق لو اتأكسد', color: '#bcd3e8', eq: 'Fe²⁺ + [Fe(CN)₆]⁴⁻ → راسب' },
    'fe3|cn': { obs: 'راسب أزرق (أزرق بروسي) — كشف أكيد للحديد III', color: '#1b3f8b', eq: '4Fe³⁺ + 3[Fe(CN)₆]⁴⁻ → Fe₄[Fe(CN)₆]₃↓' },
    'feso4|naoh': { obs: 'راسب أخضر (المحلول فيه Fe²⁺)', color: '#4f8a4a', eq: 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓' },
    'feso4|scn': { obs: 'مفيش تغيّر — FeSO₄ فيه حديد II مش III', color: '#e9e3d5', eq: '—' },
    'feso4|cn': { obs: 'راسب فاتح بيتحول أزرق بالتأكسد', color: '#bcd3e8', eq: 'Fe²⁺ + [Fe(CN)₆]⁴⁻ → راسب' },
    'feso4|heat': { obs: 'الملح بيتحلل: أكسيد حديد III بني محمر + SO₂ + SO₃', color: '#8b3a1f', eq: '2FeSO₄ → Fe₂O₃ + SO₂ + SO₃' },
    'fe2|heat': { obs: 'التسخين بيأكسد الحديد II لـ III — المحلول بيغمق', color: '#6d4a2a', eq: '4Fe²⁺ + O₂ + 4H⁺ → 4Fe³⁺ + 2H₂O' },
    'fe3|heat': { obs: 'المحلول بيتحول لراسب بني محمر بالتسخين', color: '#8b4513', eq: 'Fe³⁺ + 3H₂O → Fe(OH)₃↓ + 3H⁺' }
  };
  function drawLab() {
    var key = S.lab.sample + '|' + S.lab.reagent;
    var r = LAB[key] || { obs: 'مفيش تفاعل معروف في الجدول ده', color: '#e9e3d5', eq: '—' };
    var sampleName = S.lab.sample === 'fe2' ? 'محلول حديد II (Fe²⁺)' : (S.lab.sample === 'fe3' ? 'محلول حديد III (Fe³⁺)' : 'FeSO₄ صلب');
    var reName = { naoh: 'هيدروكسيد الصوديوم NaOH', scn: 'ثيوسيانات الأمونيوم NH₄SCN', cn: 'فيروسيانيد البوتاسيوم K₄[Fe(CN)₆]', heat: 'تسخين بمعزل عن الهواء' }[S.lab.reagent];
    $('lab_view').innerHTML =
      '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">'
      + '<div style="width:130px;height:130px;border-radius:14px;border:1px solid #e3d9c8;background:' + r.color + ';box-shadow:inset 0 0 0 6px #fffdf8"></div>'
      + '<div style="flex:1;min-width:220px">'
      + '<div class="muted small">العينة: ' + sampleName + '</div>'
      + '<div class="muted small" style="margin-bottom:8px">الكاشف: ' + reName + '</div>'
      + '<div style="font-size:17px;font-weight:700;margin-bottom:8px">' + r.obs + '</div>'
      + '<div class="formula" style="margin:0" dir="ltr">' + r.eq + '</div>'
      + '</div></div>';
  }
  window.AKLAB = drawLab;
  A.seg('lab_sample_seg', 's', function (v) { S.lab.sample = v; drawLab(); });
  A.seg('lab_reagent_seg', 'r', function (v) { S.lab.reagent = v; drawLab(); });

  /* ================= ٦) العمال والوردية ================= */
  var ROLE_LIST = [
    { key: 'op', label: 'مشغّل فرن', count: 6 },
    { key: 'mt', label: 'فني صيانة', count: 2 },
    { key: 'st', label: 'أمين مخزن', count: 1 },
    { key: 'sv', label: 'مشرف وردية', count: 1 }
  ];
  S.ops.flags = S.ops.flags || {};
  ROLE_LIST.forEach(function (r) {
    if (!S.ops.flags[r.key]) {
      S.ops.flags[r.key] = [];
      for (var i = 0; i < r.count; i++) S.ops.flags[r.key].push(true);
    }
  });

  function countPresent() {
    var p = {};
    ROLE_LIST.forEach(function (r) {
      p[r.key] = S.ops.flags[r.key].filter(Boolean).length;
    });
    return p;
  }

  function renderRoster() {
    var h = '';
    ROLE_LIST.forEach(function (r) {
      h += '<div class="rolegrp"><div class="rolehdr"><span>' + r.label + '</span><span class="muted small">' + S.ops.flags[r.key].filter(Boolean).length + ' من ' + r.count + ' حاضر</span></div><div class="chipsrow">';
      for (var i = 0; i < r.count; i++) {
        var on = S.ops.flags[r.key][i];
        h += '<button class="wchip ' + (on ? 'on' : 'off') + '" data-role="' + r.key + '" data-i="' + i + '" aria-pressed="' + on + '">'
          + (on ? '✓' : '✕') + ' ' + r.label + ' ' + (i + 1) + '</button>';
      }
      h += '</div></div>';
    });
    $('roster').innerHTML = h;
    Array.prototype.forEach.call($('roster').querySelectorAll('.wchip'), function (b) {
      b.addEventListener('click', function () {
        var role = b.dataset.role, i = +b.dataset.i;
        S.ops.flags[role][i] = !S.ops.flags[role][i];
        if (window.akBeep) window.akBeep(S.ops.flags[role][i] ? 620 : 300, .07, 'square');
        renderRoster(); renderOps(); STALE = true;
      });
    });
  }

  function renderOps() {
    var pres = countPresent();
    var o = AKF.ops({ present: pres, hours: S.ops.hours });
    var sh = AKF.shift({ bf: S.bf, mx: S.mx, sf: S.sf, ops: { present: pres, hours: S.ops.hours, shift: S.ops.shift } });

    $('ro_ops').innerHTML =
      '<div class="stat hl"><div class="k">إنتاج الوردية (حديد)</div><div class="v">' + val(sh.ironTotal, 0, 'كجم') + '</div><div class="s">' + f(sh.ironTotal / 1000, 2) + ' طن</div></div>'
      + '<div class="stat"><div class="k">الحديد الإسفنجي</div><div class="v">' + val(sh.dri, 0, 'كجم') + '</div></div>'
      + '<div class="stat"><div class="k">تكلفة العمال</div><div class="v">' + val(o.cost, 0, 'ج.م') + '</div><div class="s">' + f(o.manHours, 0) + ' ساعة عمل</div></div>'
      + '<div class="stat"><div class="k">إنتاجية العامل</div><div class="v">' + val(sh.prodPerWorkerHour, 1, 'كجم/ساعة') + '</div></div>'
      + '<div class="stat"><div class="k">الحوادث</div><div class="v state ' + (o.incidents ? 'bad' : 'good') + '">' + o.incidents + '</div></div>';

    var h = '<table><thead><tr><th>الوحدة</th><th>طاقم مطلوب</th><th>حاضر</th><th>معامل التشغيل</th><th>دفعات الوردية</th><th>الحالة</th></tr></thead><tbody>';
    o.units.forEach(function (u) {
      var batches = AKF.UNITS.filter(function (x) { return x.key === u.key; })[0].cycle;
      h += '<tr><td>' + u.name + '</td><td class="num">' + u.need + '</td><td class="num">' + u.got + '</td>'
        + '<td class="num">' + f(u.factor * o.factor * 100, 0) + '%</td>'
        + '<td class="num">' + f(S.ops.hours / batches, 2) + '</td>'
        + '<td>' + (u.running ? '<span class="pill ok">شغال</span>' : '<span class="pill bad">واقف</span>') + '</td></tr>';
    });
    h += '</tbody></table>';
    if (o.warn.length) h += '<div class="warnbox" style="margin-top:12px">' + o.warn.map(esc).join('<br>') + '</div>';
    h += '<div class="row" style="margin-top:14px"><button class="btn accent" id="run_shift2">▶ شغّل وردية وسجّلها</button></div>';
    $('ops_view').innerHTML = h;
    $('run_shift2').addEventListener('click', runShift);
  }
  window.AKOPS = function () { renderRoster(); renderOps(); };

  A.seg('ops_shift_seg', 'shift', function (v) { S.ops.shift = v; renderOps(); });
  A.pair('ops_h', 4, 14, 'err_ops', 'ساعات الوردية بين ٤ و ١٤.', function (v) { S.ops.hours = v; renderOps(); });

  /* ================= ٧) الإدارة والكشف ================= */
  var LOGKEY = 'akf_log_v2';
  function loadLog() {
    try {
      var raw = localStorage.getItem(LOGKEY);
      S.log = raw ? JSON.parse(raw) : [];
    } catch (e) { S.log = []; }
  }
  function saveLog() {
    try { localStorage.setItem(LOGKEY, JSON.stringify(S.log)); } catch (e) { }
  }

  function runShift() {
    var pres = countPresent();
    var sh = AKF.shift({ bf: S.bf, mx: S.mx, sf: S.sf, ops: { present: pres, hours: S.ops.hours, shift: S.ops.shift } });
    var d = new Date();
    var row = {
      t: d.toISOString(), when: d.toLocaleString('ar-EG', { hour12: false }),
      shift: S.ops.shift, hours: S.ops.hours, present: pres,
      ore: S.bf.m, oreType: AKF.ORES[S.bf.ore].name, p: S.bf.p,
      coke: S.bf.coke, lime: S.bf.lime, blast: S.bf.blast,
      ironBF: sh.ironBF, slag: sh.slagBF, co2: sh.co2Total,
      dri: sh.dri, gas: sh.gasMX, ironSF: sh.ironSF,
      iron: sh.ironTotal, cost: sh.cost, costPerT: sh.costPerT,
      prod: sh.prodPerWorkerHour, incidents: sh.incidents,
      warn: sh.warn.slice(0, 3)
    };
    S.log.unshift(row);
    if (S.log.length > 60) S.log.length = 60;
    saveLog();
    if (window.akBeep) { window.akBeep(660, .1); setTimeout(function () { window.akBeep(880, .16); }, 120); }
    renderAdmin();
    A.showStation(6);
  }

  function renderAdmin() {
    var tot = { iron: 0, dri: 0, co2: 0, cost: 0, mh: 0, inc: 0, n: S.log.length, steel: 0 };
    S.log.forEach(function (r) {
      tot.iron += r.iron || 0; tot.dri += r.dri || 0; tot.co2 += r.co2 || 0;
      tot.cost += r.cost || 0; tot.mh += (r.present ? Object.keys(r.present).reduce(function (a, k) { return a + r.present[k]; }, 0) * r.hours : 0);
      tot.inc += r.incidents || 0;
    });
    var prod = tot.mh > 0 ? (tot.iron + tot.dri) / tot.mh : 0;
    var costPerT = tot.iron > 0 ? tot.cost / (tot.iron / 1000) : 0;

    $('ro_admin').innerHTML =
      '<div class="stat hl"><div class="k">إجمالي الحديد</div><div class="v">' + val(tot.iron / 1000, 2, 'طن') + '</div><div class="s">' + tot.n + ' وردية مسجلة</div></div>'
      + '<div class="stat"><div class="k">إجمالي DRI</div><div class="v">' + val(tot.dri / 1000, 2, 'طن') + '</div></div>'
      + '<div class="stat"><div class="k">إجمالي CO₂</div><div class="v">' + val(tot.co2 / 1000, 2, 'طن') + '</div></div>'
      + '<div class="stat"><div class="k">تكلفة العمال</div><div class="v">' + val(tot.cost, 0, 'ج.م') + '</div><div class="s">' + f(costPerT, 0) + ' ج.م/طن</div></div>'
      + '<div class="stat"><div class="k">إنتاجية العامل</div><div class="v">' + val(prod, 1, 'كجم/ساعة') + '</div><div class="s">' + f(tot.mh, 0) + ' ساعة عمل</div></div>'
      + '<div class="stat"><div class="k">الحوادث</div><div class="v state ' + (tot.inc ? 'bad' : 'good') + '">' + tot.inc + '</div></div>';

    var B = AKF.blastFurnace(S.bf), X = AKF.midrex(S.mx), F2 = AKF.smallFurnace(S.sf), T = AKF.steel(S.st);
    var cards = [
      { n: 'الفرن العالي', v: f(B.mFe, 0) + ' كجم حديد/شحنة', s: B.state, ok: !B.warn.length, extra: 'خبث ' + f(B.mSlag, 0) + ' كجم · CO₂ ' + f(B.mCO2, 0) + ' كجم' },
      { n: 'فرن مدركس', v: f(X.mDRI, 0) + ' كجم DRI/شحنة', s: X.state, ok: !X.warn.length, extra: 'تمعدن ' + f(X.metPct, 0) + '% · غاز ' + f(S.mx.ch4, 0) + ' Nm³' },
      { n: 'الفرن العادي', v: f(F2.mOut, 0) + ' كجم مصهور/شحنة', s: F2.state, ok: !F2.warn.length, extra: 'حرارة ' + f(F2.temp, 0) + '°م · ' + f(F2.time, 2) + ' ساعة' },
      { n: 'ورشة الصلب', v: f(T.out, 0) + ' كجم صلب', s: T.nature, ok: !T.warn.length, extra: 'O₂ ' + f(T.o2, 0) + ' كجم · CO₂ ' + f(T.co2, 0) + ' كجم' }
    ];
    $('units_view').innerHTML = '<div class="unitgrid">' + cards.map(function (c) {
      return '<div class="unitcard ' + (c.ok ? 'ok' : 'warn') + '">'
        + '<div class="un"><span class="pill ' + (c.ok ? 'ok' : 'bad') + '">' + (c.ok ? 'شغال' : 'تحذير') + '</span>' + c.n + '</div>'
        + '<div class="uv">' + c.v + '</div>'
        + '<div class="us">' + esc(c.s) + '</div>'
        + '<div class="ue">' + c.extra + '</div></div>';
    }).join('') + '</div>';

    if (!S.log.length) {
      $('log_empty').hidden = false; $('log_wrap').hidden = true; return;
    }
    $('log_empty').hidden = true; $('log_wrap').hidden = false;
    var cols = ['#', 'الوقت', 'الوردية', 'ساعات', 'حاضر', 'الخام', 'كوك', 'جير', 'نفخ', 'حديد عالي', 'خبث', 'CO₂', 'DRI', 'غاز Nm³', 'حديد عادي', 'إجمالي حديد', 'تكلفة', 'ج/طن', 'حوادث'];
    var h = '<thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    S.log.forEach(function (r, i) {
      h += '<tr><td class="cno">' + (S.log.length - i) + '</td><td class="small">' + r.when + '</td><td>' + r.shift + '</td>'
        + '<td class="num">' + r.hours + '</td><td class="num">' + (r.present ? Object.keys(r.present).reduce(function (a, k) { return a + r.present[k]; }, 0) : 0) + '</td>'
        + '<td class="num">' + f(r.ore, 0) + '</td><td class="num">' + f(r.coke, 0) + '</td><td class="num">' + f(r.lime, 0) + '</td><td class="num">' + f(r.blast, 0) + '%</td>'
        + '<td class="num">' + f(r.ironBF, 0) + '</td><td class="num">' + f(r.slag, 0) + '</td><td class="num">' + f(r.co2, 0) + '</td>'
        + '<td class="num">' + f(r.dri, 0) + '</td><td class="num">' + f(r.gas, 0) + '</td><td class="num">' + f(r.ironSF, 0) + '</td>'
        + '<td class="num strong">' + f(r.iron, 0) + '</td><td class="num">' + f(r.cost, 0) + '</td><td class="num">' + f(r.costPerT, 0) + '</td>'
        + '<td class="num ' + (r.incidents ? 'bad' : '') + '">' + r.incidents + '</td></tr>';
    });
    $('log_table').innerHTML = h + '</tbody>';
  }
  window.AKADMIN = renderAdmin;

  $('run_shift').addEventListener('click', runShift);
  $('clear_log').addEventListener('click', function () {
    if (!S.log.length) return;
    if (!confirm('تمسح كل الورديات المسجلة؟')) return;
    S.log = []; saveLog(); renderAdmin();
  });
  $('export_csv').addEventListener('click', function () {
    if (!S.log.length) { alert('مفيش ورديات مسجلة بعد.'); return; }
    var head = ['الوقت', 'الوردية', 'ساعات', 'حاضر', 'الخام كجم', 'نوع الخام', 'كوك كجم', 'جير كجم', 'نفخ %', 'حديد الفرن العالي كجم', 'خبث كجم', 'CO2 كجم', 'DRI كجم', 'غاز Nm3', 'حديد الفرن العادي كجم', 'إجمالي الحديد كجم', 'تكلفة ج.م', 'ج.م/طن', 'إنتاجية كجم/ساعة', 'حوادث', 'تحذيرات'];
    var rows = S.log.map(function (r) {
      return [r.when, r.shift, r.hours, (r.present ? Object.keys(r.present).reduce(function (a, k) { return a + r.present[k]; }, 0) : 0),
        r.ore, r.oreType, r.coke, r.lime, r.blast, Math.round(r.ironBF), Math.round(r.slag), Math.round(r.co2),
        Math.round(r.dri), Math.round(r.gas), Math.round(r.ironSF), Math.round(r.iron), Math.round(r.cost),
        Math.round(r.costPerT), Math.round(r.prod), r.incidents, (r.warn || []).join(' | ')];
    });
    var csv = '\uFEFF' + [head].concat(rows).map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'amers-factory-shifts.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('print_shift').addEventListener('click', function () {
    if (!S.log.length) { alert('مفيش ورديات مسجلة بعد.'); return; }
    var r = S.log[0];
    var B = AKF.blastFurnace(S.bf);
    $('printsheet').innerHTML =
      '<h1>Amer\'s Factory — كشف وردية</h1>'
      + '<p class="ph">Eng Amer Karim · ' + r.when + ' · وردية ' + r.shift + ' · ' + r.hours + ' ساعة</p>'
      + '<table><tbody>'
      + '<tr><td>الخام</td><td>' + f(r.ore, 0) + ' كجم ' + r.oreType + ' بنقاوة ' + f(r.p, 0) + '%</td></tr>'
      + '<tr><td>الكوك / الحجر الجيري</td><td>' + f(r.coke, 0) + ' / ' + f(r.lime, 0) + ' كجم</td></tr>'
      + '<tr><td>النفخ</td><td>' + f(r.blast, 0) + '%</td></tr>'
      + '<tr><td>الحديد من الفرن العالي</td><td>' + f(r.ironBF, 0) + ' كجم</td></tr>'
      + '<tr><td>الخبث</td><td>' + f(r.slag, 0) + ' كجم</td></tr>'
      + '<tr><td>ثاني أكسيد الكربون</td><td>' + f(r.co2, 0) + ' كجم</td></tr>'
      + '<tr><td>الحديد الإسفنجي DRI</td><td>' + f(r.dri, 0) + ' كجم</td></tr>'
      + '<tr><td>غاز مدركس</td><td>' + f(r.gas, 0) + ' Nm³</td></tr>'
      + '<tr><td>الفرن العادي</td><td>' + f(r.ironSF, 0) + ' كجم</td></tr>'
      + '<tr><td><b>إجمالي الحديد</b></td><td><b>' + f(r.iron, 0) + ' كجم</b></td></tr>'
      + '<tr><td>تكلفة العمال</td><td>' + f(r.cost, 0) + ' ج.م (' + f(r.costPerT, 0) + ' ج.م/طن)</td></tr>'
      + '<tr><td>إنتاجية العامل</td><td>' + f(r.prod, 1) + ' كجم/ساعة</td></tr>'
      + '<tr><td>الحوادث</td><td>' + r.incidents + '</td></tr>'
      + '</tbody></table>'
      + (r.warn && r.warn.length ? '<p class="pw">تحذيرات: ' + esc(r.warn.join(' · ')) + '</p>' : '')
      + '<p class="pf">Amer\'s Factory — Eng Amer Karim · amers-factory.vercel.app</p>';
    window.print();
  });

  /* ================= ٨) التحدي ================= */
  var CH = [
    {
      t: 'اضبط الحجر الجيري بحيث الخبث يكون متعادل (فرق ٥٪ على الأكثر) في الفرن العالي.',
      test: function () { var m = AKF.blastFurnace(S.bf); return m.limeNeed > 0 && Math.abs(m.limeRatio - 1) <= 0.05; }
    },
    {
      t: 'خلّي الحديد المستخرج من الفرن العالي ٦٠٠ كجم من الهيماتيت (فرق ١٠ كجم).',
      test: function () { var m = AKF.blastFurnace(S.bf); return S.bf.ore === 'hem' && Math.abs(m.mFe - 600) <= 10; }
    },
    {
      t: 'شغّل الفرن العالي بنسبة كربون كوك بين ١٠٠٪ و ١٥٠٪ من النظري ومن غير أي تحذير.',
      test: function () { var m = AKF.blastFurnace(S.bf); return m.cRatio >= 1 && m.cRatio <= 1.5 && m.warn.length === 0; }
    },
    {
      t: 'في مدركس: وصّل التمعدن لـ ٩٥٪ أو أكتر بأقل غاز ممكن (تحت ٣٠٠ Nm³).',
      test: function () { var m = AKF.midrex(S.mx); return m.metPct >= 95 && S.mx.ch4 <= 300; }
    },
    {
      t: 'في الفرن العادي: صب ٥٠٠ كجم على حرارة ١٥٥٠–١٦٢٠°م من غير تحذير.',
      test: function () { var m = AKF.smallFurnace(S.sf); return Math.abs(S.sf.m - 500) < 1 && m.temp >= 1550 && m.temp <= 1620 && m.warn.length === 0; }
    },
    {
      t: 'في ورشة الصلب: خلّي الصلب الناتج ٩٦٥ كجم بالظبط (من ١٠٠٠ كجم).',
      test: function () { var m = AKF.steel(S.st); return Math.abs(m.out - 965) <= 0.6; }
    },
    {
      t: 'شغّل وردية ٨ ساعات بكل الطواقم كاملة ومن غير حوادث ولا تحذير في أي وحدة.',
      test: function () {
        var pres = countPresent();
        var sh = AKF.shift({ bf: S.bf, mx: S.mx, sf: S.sf, ops: { present: pres, hours: S.ops.hours, shift: S.ops.shift } });
        return S.ops.hours === 8 && sh.incidents === 0 && sh.warn.length === 0;
      }
    }
  ];
  var chIdx = 0;
  function renderChallenge() {
    var el = $('ch_text'); if (!el) return;
    el.textContent = CH[chIdx].t;
    var B = AKF.blastFurnace(S.bf), X = AKF.midrex(S.mx), F2 = AKF.smallFurnace(S.sf), T = AKF.steel(S.st);
    $('ch_now').textContent = 'حديد عالي: ' + f(B.mFe, 0) + ' كجم · كوك/نظري: ' + f(B.cRatio * 100, 0) + '% · جير: ' + f(B.limeRatio * 100, 0) + '%'
      + ' · DRI: ' + f(X.mDRI, 0) + ' كجم (تمعدن ' + f(X.metPct, 0) + '%) · فرن عادي: ' + f(F2.mOut, 0) + ' كجم على ' + f(F2.temp, 0) + '°م'
      + ' · صلب: ' + f(T.out, 0) + ' كجم';
    $('ch_panel').innerHTML = '<div class="formula">' + [
      'الكربون النظري = ' + f(B.mCRed, 1) + ' كجم',
      'الحجر الجيري المطلوب = ' + f(B.limeNeed, 1) + ' كجم',
      'الحديد النظري = ' + f(B.mFeTheor, 1) + ' كجم',
      'غاز مدركس النظري = ' + f(X.gasMinPerT, 0) + ' Nm³/طن',
      'الكوك اللازم للفرن العادي = ' + f((S.sf.m * F2.qPerKg / 1000) / (AKF.CONST.COKE_LHV * S.sf.eff / 100), 1) + ' كجم'
    ].join('\n') + '</div>';
  }
  window.AKCH = renderChallenge;
  $('ch_check').addEventListener('click', function () {
    if (CH[chIdx].test()) {
      err('err_ch', ''); $('ch_ok').style.display = 'block';
      if (window.akBeep) { window.akBeep(660, .1); setTimeout(function () { window.akBeep(880, .16); }, 120); }
    } else {
      $('ch_ok').style.display = 'none';
      err('err_ch', 'لسه مش متحقق — بص على القراءات الحالية وعدّل المدخلات.');
    }
  });
  $('ch_new').addEventListener('click', function () {
    chIdx = Math.floor(Math.random() * CH.length);
    $('ch_ok').style.display = 'none'; err('err_ch', ''); renderChallenge();
    if (window.akBeep) window.akBeep(480, .08, 'square');
  });

  /* ================= تشغيل ================= */
  function boot() {
    loadLog();
    renderSF(); renderST(); drawLab(); renderRoster(); renderOps(); renderAdmin(); renderChallenge();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
