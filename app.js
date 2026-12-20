
/* ---- الصوت: نغمة قصيرة داخل الصفحة (WebAudio) ---- */
(function(){
  var on = true, ctx = null;
  var b = document.getElementById('snd');
  if(!b) return;
  b.addEventListener('click', function(){ on = !on; b.style.opacity = on ? 1 : .4; b.title = on ? 'الصوت: مفتوح' : 'الصوت: مقفول'; });
  window.akBeep = function(freq, dur, type){
    if(!on) return;
    try{
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq || 520;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.12));
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + (dur || 0.12) + 0.02);
    }catch(e){}
  };
  window.akSoundOn = function(){ return on; };
})();

/* ===== AK-L5 — مصنع الحديد ===== */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var N = function(x){ return '\u2066' + (Math.round(x*10)/10).toLocaleString('en-US') + '\u2069'; };
  var N2 = function(x){ return '\u2066' + (Math.round(x*100)/100).toLocaleString('en-US') + '\u2069'; };
  function err(id,msg){ var e=$(id); if(!msg){ e.className='err'; e.textContent=''; } else { e.className='err show'; e.textContent=msg; } }

  var FE = 55.85, O = 16, C = 12, SI = 28.09, CA = 40.08, S = 32.07;

  var ORES = {
    hem: { name:'هيماتيت', formula:'Fe₂O₃', M: 2*FE+3*O, fePer:2, co:3, color:'#8b3a1f', cname:'بني محمر',
           rxn:'Fe₂O₃ + 3CO → 2Fe + 3CO₂',
           info:'Fe₂O₃ — أكسيد الحديد III، لونه بني محمر، نسبة الحديد النظرية 69.94%.' },
    mag: { name:'مجنتيت', formula:'Fe₃O₄', M: 3*FE+4*O, fePer:3, co:4, color:'#2b2b2b', cname:'أسود',
           rxn:'Fe₃O₄ + 4CO → 3Fe + 4CO₂',
           info:'Fe₃O₄ — أكسيد مزدوج (FeO·Fe₂O₃)، لونه أسود، نسبة الحديد النظرية 72.36% — أعلى خام.' },
    sid: { name:'سيدريت', formula:'FeCO₃', M: FE+C+3*O, fePer:1, co:1, color:'#8a6a3b', cname:'بني فاتح',
           rxn:'FeCO₃ → FeO + CO₂   ثم   FeO + CO → Fe + CO₂',
           info:'FeCO₃ — كربونات الحديد II، لونها بني فاتح، نسبة الحديد النظرية 48.21% (أقل خام).' },
    pyr: { name:'بيريت', formula:'FeS₂', M: FE+2*S, fePer:1, co:null, color:'#c9a227', cname:'أصفر نحاسي',
           rxn:'مش خام حديد عملي: الحديد متحد بكبريت، ومحتاج تحميص أول',
           info:'FeS₂ — كبريتيد الحديد، لونه أصفر نحاسي. مش خام حديد في الصناعة: نسبة الحديد 46.55% والكبريت عالي.' }
  };

  var S = { ore:'hem', m:1000, p:95, coke:450, lime:85, blast:100, steelM:1000, steelC:0.8, sample:'fe2', reagent:'naoh' };

  /* ---------- furnace model ---------- */
  function model(){
    var o = ORES[S.ore];
    var oxide = S.m * S.p/100;
    var kmolOx = oxide / o.M;
    var feTotal = o.fePer * kmolOx * FE;
    var cTheory = (o.co||3) * kmolOx * C;
    var co2Red = (o.co||3) * kmolOx * 44;
    var sio2 = S.m * (1 - S.p/100);
    var kmolSi = sio2 / (SI + 2*O);
    var limeNeed = kmolSi * (CA + C + 3*O);
    var slag = kmolSi * (CA + SI + 3*O);
    var limeCo2 = (S.lime/ (CA+C+3*O)) * 44;
    var airNeed = 8.9 * S.coke;

    var cokeRatio = cTheory > 0 ? S.coke / cTheory : 0;
    var reduction = Math.min(1, cokeRatio);
    var blastFactor = Math.min(1.15, S.blast/100);
    if(blastFactor < 0.7) reduction *= 0.8;
    if(!o.co) reduction = 0;
    var feOut = feTotal * reduction;
    var feLost = feTotal - feOut;
    var limeRatio = limeNeed > 0 ? S.lime / limeNeed : 99;
    var airRatio = airNeed > 0 ? (S.blast/100 * airNeed) / airNeed : 0;

    var warn = [];
    if(!o.co) warn.push('البيريت مش خام حديد للفرن العالي');
    if(cokeRatio < 0.95) warn.push('كوك أقل من الكربون النظري — اختزال غير كامل');
    else if(cokeRatio > 4) warn.push('كوك زيادة — تكلفة وCO₂ عالي');
    if(limeRatio < 0.9) warn.push('سيليكا حرة — خبث حمضي');
    else if(limeRatio > 1.6) warn.push('جير زيادة — خبث كتير');
    if(S.blast < 70) warn.push('نفخ ضعيف — حرارة مش كفاية');
    else if(S.blast > 130) warn.push('نفخ زيادة — كوك بيضيع');

    return { o:o, oxide:oxide, kmolOx:kmolOx, feTotal:feTotal, cTheory:cTheory, co2Red:co2Red,
             sio2:sio2, limeNeed:limeNeed, slag:slag, limeCo2:limeCo2, airNeed:airNeed,
             cokeRatio:cokeRatio, reduction:reduction, feOut:feOut, feLost:feLost,
             limeRatio:limeRatio, airRatio:airRatio, warn:warn };
  }

  /* ---------- canvas 1: furnace ---------- */
  var cv1 = $('cv1'), c1 = cv1.getContext('2d');
  var W1=920, H1=600, t0 = 0;
  function fit1(){
    var dpr = window.devicePixelRatio||1, w = cv1.clientWidth||920;
    var h = Math.round(w*H1/W1);
    cv1.width=Math.round(w*dpr); cv1.height=Math.round(h*dpr); cv1.style.height=h+'px';
    c1.setTransform(dpr*w/W1,0,0,dpr*w/W1,0,0);
  }
  function drawFurnace(ts){
    if(!t0) t0 = ts;
    var tt = (ts - t0)/1000;
    var m = model();
    c1.direction='ltr';
    c1.clearRect(0,0,W1,H1); c1.fillStyle='#fffdf8'; c1.fillRect(0,0,W1,H1);

    var cx = 560, topY = 80, botY = 500, topW = 200, botW = 310;
    function edge(y){ var t=(y-topY)/(botY-topY); return topW/2 + (botW-topW)/2*t; }

    /* shell */
    c1.beginPath();
    c1.moveTo(cx-topW/2, topY); c1.lineTo(cx+topW/2, topY);
    c1.lineTo(cx+botW/2, botY); c1.lineTo(cx-botW/2, botY); c1.closePath();
    c1.fillStyle='#f3ede1'; c1.fill();
    c1.strokeStyle='#cbbfa8'; c1.lineWidth=6; c1.stroke();

    /* inner clip */
    c1.save();
    c1.beginPath();
    c1.moveTo(cx-topW/2+14, topY+6); c1.lineTo(cx+topW/2-14, topY+6);
    c1.lineTo(cx+botW/2-14, botY-4); c1.lineTo(cx-botW/2+14, botY-4); c1.closePath();
    c1.clip();

    /* charge layers scrolling down */
    var bandH = 26, off = (tt*10) % (bandH*2);
    for(var y = topY - bandH*2 + off; y < botY; y += bandH){
      var idx = Math.round((y-topY)/bandH);
      c1.fillStyle = (idx % 3 === 0) ? '#6f6759' : (idx % 3 === 1 ? '#8b7a63' : '#a9a094');
      c1.fillRect(cx-200, y, 400, bandH-2);
    }
    /* heat glow near tuyeres */
    var grd = c1.createLinearGradient(0, botY-160, 0, botY);
    grd.addColorStop(0,'rgba(168,68,31,0)');
    grd.addColorStop(1,'rgba(168,68,31,'+(0.18 + (S.blast/100)*0.35)+')');
    c1.fillStyle = grd; c1.fillRect(cx-200, botY-160, 400, 160);

    /* metal pool */
    var feFrac = Math.min(1, m.feOut/800);
    var poolH = 20 + feFrac*70;
    c1.fillStyle = '#a8441f';
    c1.fillRect(cx-200, botY-poolH, 400, poolH);
    /* slag layer */
    var slagH = 12 + Math.min(60, m.slag/8);
    c1.fillStyle = 'rgba(201,162,39,.85)';
    c1.fillRect(cx-200, botY-poolH-slagH, 400, slagH);
    c1.restore();

    /* tuyeres */
    [0.62, 0.78].forEach(function(f){
      var y = topY + (botY-topY)*f;
      var x = cx - edge(y) + 6;
      c1.beginPath(); c1.arc(x, y, 7, 0, Math.PI*2);
      c1.fillStyle = '#c9a227'; c1.fill();
      c1.beginPath(); c1.arc(x, y, 3 + Math.sin(tt*6)*1.2, 0, Math.PI*2);
      c1.fillStyle = '#ffb347'; c1.fill();
      c1.strokeStyle='#8a6a3b'; c1.lineWidth=3;
      c1.beginPath(); c1.moveTo(x-34, y); c1.lineTo(x-8, y); c1.stroke();
    });

    /* labels */
    c1.fillStyle='#6f6759'; c1.font='600 13px "Segoe UI",Tahoma,sans-serif'; c1.textAlign='left';
    c1.fillText('شحنة: خام + كوك + حجر جيري', cx+botW/2+16, topY+30);
    c1.fillText('CO₂ + C → 2CO', cx+botW/2+16, topY+120);
    c1.fillText('Fe₂O₃ + 3CO → 2Fe + 3CO₂', cx+botW/2+16, topY+150);
    c1.fillText('فوهات النفخ (هواء ساخن)', cx+botW/2+16, topY+(botY-topY)*0.62);
    c1.fillStyle='#a8441f'; c1.fillText('حديد سائل', cx+botW/2+16, botY-30);
    c1.fillStyle='#a9861a'; c1.fillText('خبث CaSiO₃', cx+botW/2+16, botY-60);

    /* ore colour chip */
    c1.fillStyle = ORES[S.ore].color;
    c1.fillRect(40, topY+20, 54, 54);
    c1.strokeStyle='#cbbfa8'; c1.lineWidth=2; c1.strokeRect(40, topY+20, 54, 54);
    c1.fillStyle='#1e1a15'; c1.font='700 14px "Segoe UI",Tahoma,sans-serif';
    c1.fillText(ORES[S.ore].name, 40, topY+96);
    c1.fillStyle='#6f6759'; c1.font='600 12.5px "Segoe UI",Tahoma,sans-serif';
    c1.fillText(ORES[S.ore].cname, 40, topY+116);
  }
  function loop(ts){ drawFurnace(ts); requestAnimationFrame(loop); }

  /* ---------- canvas 2: steel ---------- */
  var cv2 = $('cv2'), c2 = cv2.getContext('2d');
  var W2=920, H2=520;
  function fit2(){
    var dpr = window.devicePixelRatio||1, w = cv2.clientWidth||920;
    var h = Math.round(w*H2/W2);
    cv2.width=Math.round(w*dpr); cv2.height=Math.round(h*dpr); cv2.style.height=h+'px';
    c2.setTransform(dpr*w/W2,0,0,dpr*w/W2,0,0);
    draw2();
  }
  function draw2(){
    c2.direction='ltr';
    c2.clearRect(0,0,W2,H2); c2.fillStyle='#fffdf8'; c2.fillRect(0,0,W2,H2);
    var carbon = S.steelM*(4.3-S.steelC)/100;
    /* converter vessel */
    var cx=430, top=110, bot=390, tw=190, bw=130;
    c2.beginPath();
    c2.moveTo(cx-tw/2, top); c2.lineTo(cx+tw/2, top);
    c2.lineTo(cx+bw/2, bot); c2.lineTo(cx-bw/2, bot); c2.closePath();
    c2.fillStyle='#f3ede1'; c2.fill(); c2.strokeStyle='#cbbfa8'; c2.lineWidth=5; c2.stroke();
    /* molten metal fill by remaining carbon */
    var frac = Math.min(1, 0.35 + S.steelC/2);
    c2.save(); c2.beginPath();
    c2.moveTo(cx-tw/2+10, top+8); c2.lineTo(cx+tw/2-10, top+8);
    c2.lineTo(cx+bw/2-8, bot-6); c2.lineTo(cx-bw/2+8, bot-6); c2.closePath(); c2.clip();
    c2.fillStyle='#a8441f'; c2.fillRect(cx-140, bot-frac*260, 280, frac*260);
    c2.restore();
    /* oxygen lance */
    c2.strokeStyle='#6f6759'; c2.lineWidth=8;
    c2.beginPath(); c2.moveTo(cx, 40); c2.lineTo(cx, top-10); c2.stroke();
    c2.fillStyle='#8a5a2b'; c2.font='700 13px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='center';
    c2.fillText('أكسجين', cx, 30);
    /* bubbles */
    for(var i=0;i<8;i++){
      var bx = cx - 50 + (i*17)%100, by = bot-30 - ((Date.now()/40 + i*40)%160);
      c2.beginPath(); c2.arc(bx, by, 4, 0, Math.PI*2);
      c2.fillStyle='rgba(255,255,255,.55)'; c2.fill();
    }
    /* carbon bar */
    var barX=660, barY=140, barH=220;
    c2.fillStyle='#f3ede1'; c2.fillRect(barX, barY, 46, barH);
    var hh = barH*Math.min(1, S.steelC/4.3);
    c2.fillStyle='#1e1a15'; c2.fillRect(barX, barY+barH-hh, 46, hh);
    c2.strokeStyle='#cbbfa8'; c2.lineWidth=2; c2.strokeRect(barX, barY, 46, barH);
    c2.fillStyle='#6f6759'; c2.font='600 12.5px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='center';
    c2.fillText('كربون', barX+23, barY-10);
    c2.fillText(N2(S.steelC)+'%', barX+23, barY+barH+20);
    c2.fillText('٤.٣٪ قبل', barX+23, barY+barH+40);
    /* hardness / ductility */
    var hx=760;
    function barAt(y, label, val, color){
      c2.fillStyle='#f3ede1'; c2.fillRect(hx, y, 120, 14);
      c2.fillStyle=color; c2.fillRect(hx, y, 120*val, 14);
      c2.fillStyle='#6f6759'; c2.font='600 12px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='right';
      c2.fillText(label, hx+150, y+11);
    }
    var hardness = Math.min(1, S.steelC/1.6);
    barAt(150, 'الصلادة', hardness, '#a8441f');
    barAt(185, 'المطيلية', 1-hardness*0.85, '#1f6b45');
  }

  /* ---------- lab ---------- */
  var LAB = {
    'fe2|naoh': { obs:'راسب أخضر من هيدروكسيد الحديد II', color:'#4f8a4a', eq:'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓' },
    'fe3|naoh': { obs:'راسب بني محمر من هيدروكسيد الحديد III', color:'#8b4513', eq:'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓' },
    'fe2|scn':  { obs:'مفيش تغيّر واضح — SCN⁻ بيكشف Fe³⁺ مش Fe²⁺', color:'#e9e3d5', eq:'—' },
    'fe3|scn':  { obs:'لون أحمر دموي واضح', color:'#a01010', eq:'Fe³⁺ + SCN⁻ → [FeSCN]²⁺' },
    'fe2|cn':   { obs:'راسب أبيض يميل للأزرق الفاتح، وبيتحول أزرق لو اتأكسد', color:'#bcd3e8', eq:'Fe²⁺ + [Fe(CN)₆]⁴⁻ → راسب' },
    'fe3|cn':   { obs:'راسب أزرق (أزرق بروسي) — كشف أكيد للحديد III', color:'#1b3f8b', eq:'4Fe³⁺ + 3[Fe(CN)₆]⁴⁻ → Fe₄[Fe(CN)₆]₃↓' },
    'feso4|naoh': { obs:'راسب أخضر (المحلول فيه Fe²⁺)', color:'#4f8a4a', eq:'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓' },
    'feso4|scn':  { obs:'مفيش تغيّر — FeSO₄ فيه حديد II مش III', color:'#e9e3d5', eq:'—' },
    'feso4|cn':   { obs:'راسب فاتح بيتحول أزرق بالتأكسد', color:'#bcd3e8', eq:'Fe²⁺ + [Fe(CN)₆]⁴⁻ → راسب' },
    'feso4|heat': { obs:'الملح بيتحلل: أكسيد حديد III بني محمر + SO₂ + SO₃', color:'#8b3a1f', eq:'2FeSO₄ → Fe₂O₃ + SO₂ + SO₃' },
    'fe2|heat':   { obs:'التسخين بيأكسد الحديد II لـ III — المحلول بيغمق', color:'#6d4a2a', eq:'4Fe²⁺ + O₂ + 4H⁺ → 4Fe³⁺ + 2H₂O' },
    'fe3|heat':   { obs:'المحلول بيتحول لراسب بني محمر بالتسخين', color:'#8b4513', eq:'Fe³⁺ + 3H₂O → Fe(OH)₃↓ + 3H⁺' }
  };
  function drawLab(){
    var key = S.sample + '|' + S.reagent;
    var r = LAB[key] || { obs:'مفيش تفاعل معروف في الجدول ده', color:'#e9e3d5', eq:'—' };
    var sampleName = S.sample==='fe2' ? 'محلول حديد II (Fe²⁺)' : (S.sample==='fe3' ? 'محلول حديد III (Fe³⁺)' : 'FeSO₄ صلب');
    var reName = {naoh:'هيدروكسيد الصوديوم NaOH', scn:'ثيوسيانات الأمونيوم NH₄SCN', cn:'فيروسيانيد البوتاسيوم K₄[Fe(CN)₆]', heat:'تسخين بمعزل عن الهواء'}[S.reagent];
    $('lab_view').innerHTML =
      '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">'
      + '<div style="width:120px;height:120px;border-radius:14px;border:1px solid #e3d9c8;background:'+r.color+';box-shadow:inset 0 0 0 6px #fffdf8"></div>'
      + '<div style="flex:1;min-width:220px">'
      + '<div style="font-size:13px;color:#6f6759">العينة: '+sampleName+'</div>'
      + '<div style="font-size:13px;color:#6f6759;margin-bottom:8px">الكاشف: '+reName+'</div>'
      + '<div style="font-size:17px;font-weight:700;margin-bottom:8px">'+r.obs+'</div>'
      + '<div class="formula" style="margin:0">'+r.eq+'</div>'
      + '</div></div>';
  }

  /* ---------- numbers ---------- */
  function refresh1(){
    var m = model();
    $('o_fe').innerHTML = N(m.feOut)+' <small>كجم</small>';
    $('o_slag').innerHTML = N(m.slag)+' <small>كجم</small>';
    $('o_co2').innerHTML = N(m.co2Red + m.limeCo2)+' <small>كجم</small>';
    $('o_eff').innerHTML = N(m.cokeRatio*100)+' <small>%</small>';
    var st = m.warn.length ? m.warn[0] : 'تشغيل سليم';
    $('o_state').textContent = st;
    $('o_state').style.color = m.warn.length ? '#a8441f' : '#1f6b45';
    $('c_need').textContent = 'الكوك المستخدم مقابل الكربون النظري: ' + N(S.coke) + ' كجم كوك ÷ ' + N(m.cTheory) + ' كجم كربون نظري = ' + N(m.cokeRatio*100) + '% (الزيادة ' + N(Math.max(0,S.coke-m.cTheory)) + ' كجم)';
    $('l_need').textContent = 'الحجر الجيري المطلوب: ' + N(m.limeNeed) + ' كجم — المستخدم ' + N(S.lime) + ' كجم';
    $('live_eq').textContent = ORES[S.ore].rxn
      + '\nالحديد النظري في الخام: ' + N(m.feTotal) + ' كجم   |   المستخرج: ' + N(m.feOut) + ' كجم'
      + '\nمفقود في الخبث: ' + N(m.feLost) + ' كجم'
      + (m.warn.length ? '\nتحذيرات: ' + m.warn.join(' · ') : '\nالفرن شغال بكفاءة.');
    draw2(); renderChallenge();
  }
  function refresh2(){
    var removed = S.steelM*(4.3-S.steelC)/100;
    var o2 = removed*32/12;
    var vol = o2/1.429;
    $('s_carbon').innerHTML = N2(removed)+' <small>كجم</small>';
    $('s_o2').innerHTML = N(o2)+' <small>كجم</small>';
    $('s_o2v').innerHTML = N(vol)+' <small>م³</small>';
    $('s_steel').innerHTML = N(S.steelM - removed)+' <small>كجم</small>';
    var nat = S.steelC < 0.3 ? 'منخفض الكربون — مطيلي وسهل التشكيل'
      : S.steelC < 0.6 ? 'متوسط الكربون — توازن قوة ومطيلية'
      : S.steelC < 1.2 ? 'عالي الكربون — قاسي، للسكاكين والسوست'
      : 'حديد زهر — قصف وصعب التشكيل';
    $('s_nature').textContent = nat;
    $('live_steel').textContent = 'C المحتاج إزالته = ' + N(S.steelM) + ' × (4.3% − ' + N2(S.steelC) + '%) = ' + N2(removed) + ' كجم'
      + '\nO₂ = C × 32/12 = ' + N(o2) + ' كجم'
      + '\nحجم O₂ عند الظروف القياسية = ' + N(vol) + ' م³';
    draw2(); renderChallenge();
  }

  /* ---------- wiring ---------- */
  function bindPair(rngId, numId, apply, min, max, msg, errId){
    var r=$(rngId), n=$(numId);
    function go(raw){
      var v=Number(raw);
      if(raw===''||!isFinite(v)){ err(errId,msg); return false; }
      if(v<min||v>max){ err(errId,msg); return false; }
      err(errId,''); apply(v); r.value=v; n.value=v; return true;
    }
    r.addEventListener('input', function(){ go(this.value); });
    n.addEventListener('change', function(){ if(!go(this.value)) this.value=r.value; });
  }
  bindPair('m_rng','m_num', function(v){ S.m=v; refresh1(); }, 100, 5000, 'كمية الخام لازم تكون بين ١٠٠ و ٥٠٠٠ كجم.', 'err1');
  bindPair('p_rng','p_num', function(v){ S.p=v; refresh1(); }, 60, 100, 'نقاوة الخام لازم تكون بين ٦٠ و ١٠٠٪.', 'err1');
  bindPair('c_rng','c_num', function(v){ S.coke=v; refresh1(); }, 0, 1200, 'الكوك لازم يكون بين ٠ و ١٢٠٠ كجم.', 'err1');
  bindPair('l_rng','l_num', function(v){ S.lime=v; refresh1(); }, 0, 600, 'الحجر الجيري لازم يكون بين ٠ و ٦٠٠ كجم.', 'err1');
  bindPair('b_rng','b_num', function(v){ S.blast=v; refresh1(); }, 0, 150, 'النفخ من ٠ لـ ١٥٠٪.', 'err1');
  bindPair('sm_rng','sm_num', function(v){ S.steelM=v; refresh2(); }, 100, 5000, 'وزن الحديد الخام بين ١٠٠ و ٥٠٠٠ كجم.', 'err2');
  bindPair('sc_rng','sc_num', function(v){ S.steelC=v; refresh2(); }, 0.1, 2, 'الكربون الهدف بين ٠.١ و ٢٪.', 'err2');

  Array.prototype.forEach.call($('ore_seg').children, function(b){
    b.addEventListener('click', function(){
      S.ore = b.dataset.ore;
      Array.prototype.forEach.call($('ore_seg').children, function(x){ x.setAttribute('aria-pressed', String(x===b)); });
      $('ore_info').textContent = ORES[S.ore].info;
      refresh1();
      if(window.akBeep) window.akBeep(420,.07,'square');
    });
  });
  Array.prototype.forEach.call($('sample_seg').children, function(b){
    b.addEventListener('click', function(){
      S.sample = b.dataset.s;
      Array.prototype.forEach.call($('sample_seg').children, function(x){ x.setAttribute('aria-pressed', String(x===b)); });
      drawLab();
    });
  });
  Array.prototype.forEach.call($('reagent_seg').children, function(b){
    b.addEventListener('click', function(){
      S.reagent = b.dataset.r;
      Array.prototype.forEach.call($('reagent_seg').children, function(x){ x.setAttribute('aria-pressed', String(x===b)); });
      drawLab();
    });
  });

  /* ---------- challenge ---------- */
  var CH = [
    { t:'اضبط الحجر الجيري بحيث يكون الخبث متعادل (فرق ٥٪ على الأكثر).', test:function(){
        var m = model(); return Math.abs(m.limeRatio-1) <= 0.05; } },
    { t:'خلّي الحديد المستخرج ٦٠٠ كجم من الهيماتيت (فرق ١٠ كجم).', test:function(){
        var m = model(); return S.ore==='hem' && Math.abs(m.feOut-600) <= 10; } },
    { t:'اضبط الكربون في ورشة الصلب على ٠.٨٪ بالظبط.', test:function(){ return Math.abs(S.steelC-0.8) < 0.001; } },
    { t:'شغّل الفرن بنسبة «الكوك المستخدم مقابل الكربون النظري» بين ١٠٠٪ و ١٥٠٪ ومن غير أي تحذير.', test:function(){
        var m = model(); return m.cokeRatio>=1 && m.cokeRatio<=1.5 && m.warn.length===0; } }
  ];
  var chIdx = 0;
  function renderChallenge(){
    var el = $('ch_text'); if(!el) return;
    el.textContent = CH[chIdx].t;
    var m = model();
    $('ch_now').textContent = 'حديد: ' + N(m.feOut) + ' كجم · خبث: ' + N(m.slag) + ' كجم · كوك/نظري: '
      + N2(m.cokeRatio*100) + '% · جير: ' + N2(m.limeRatio*100) + '% · كربون الصلب: ' + N2(S.steelC) + '%';
    var p = $('ch_panel');
    if(p) p.innerHTML = '<div style="font-size:13px;color:#6f6759;margin-bottom:8px">المهمة بتتحقق على قراءات الفرن والورشة الحالية.</div>'
      + '<div class="formula">الكربون النظري = ' + N(m.cTheory) + ' كجم\nالحجر الجيري المطلوب = ' + N(m.limeNeed) + ' كجم\nالحديد النظري = ' + N(m.feTotal) + ' كجم</div>';
  }
  $('ch_check').addEventListener('click', function(){
    if(CH[chIdx].test()){
      err('err4',''); $('ch_ok').style.display='block';
      if(window.akBeep){ window.akBeep(660,.1); setTimeout(function(){ window.akBeep(880,.16); },120); }
    } else {
      $('ch_ok').style.display='none';
      var m = model();
      err('err4','لسه: حديد ' + N(m.feOut) + ' كجم، كوك/نظري ' + N2(m.cokeRatio*100) + '٪، جير ' + N2(m.limeRatio*100) + '٪.');
    }
  });
  $('ch_new').addEventListener('click', function(){
    chIdx = Math.floor(Math.random()*CH.length);
    $('ch_ok').style.display='none'; err('err4',''); renderChallenge();
    if(window.akBeep) window.akBeep(480,.08,'square');
  });

  /* tabs */
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(t){
    t.addEventListener('click', function(){
      var i = t.dataset.st;
      Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(x){ x.setAttribute('aria-selected', String(x===t)); });
      Array.prototype.forEach.call(document.querySelectorAll('.station'), function(s){ s.hidden = (s.dataset.st !== i); });
      if(i==='0') fit1();
      if(i==='1') fit2();
      if(i==='2') drawLab();
      if(i==='3') renderChallenge();
    });
  });
  window.addEventListener('resize', function(){ fit1(); fit2(); });

  fit1(); fit2(); refresh1(); refresh2(); drawLab(); renderChallenge();
  requestAnimationFrame(loop);
  window.__iron = { S:S, model:model, ORES:ORES };
})();


/* رابط مباشر لتبويب: ?tab=0..3 */
(function(){
  try{
    var m = /[?&]tab=(\d)/.exec(location.search);
    if(!m) return;
    var t = document.querySelector('.tab[data-st="'+m[1]+'"]');
    if(t) setTimeout(function(){ t.click(); }, 80);
  }catch(e){}
})();
