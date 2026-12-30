/* =========================================================
   محرك السوق والمراجعات وOTA والمنافسين والمواسم والمنظومة والـ CFO (Batch 19A)
   ========================================================= */
(function (PW) {
  'use strict';

  var MARKETING_TIERS = [
    { id: 'none', name: 'إطلاق صامت (بدون حملة)', cost: 0, hype: 18, desc: 'يعتمد كلياً على سمعة شركتك والمراجعات بعد الأسبوع الثاني.' },
    { id: 'social', name: 'حملة سوشيال ومراجعين', cost: 15000, hype: 42, desc: 'تغطية تقنية جيدة ترفع الطلب المسبق في أول أسبوعين.' },
    { id: 'event', name: 'تسريبات ومؤتمر إطلاق', cost: 45000, hype: 72, desc: 'ضجة إعلامية قوية تناسب الهواتف المتوسطة والرائدة.' },
    { id: 'global', name: 'حملة عالمية شاملة', cost: 110000, hype: 98, desc: 'زخم هائل عند الإطلاق؛ مربح للهواتف الممتازة وخطير لو كان الهاتف ضعيفاً!' }
  ];

  var SEGMENTS = [
    { id: 'budget', name: 'الاقتصادي والقيمة', share: 0.42, sweetMin: 110, sweetMax: 290, maxPrice: 430 },
    { id: 'gamers', name: 'عشاق الألعاب', share: 0.18, sweetMin: 260, sweetMax: 780, maxPrice: 1250 },
    { id: 'photographers', name: 'محبو التصوير', share: 0.15, sweetMin: 420, sweetMax: 1150, maxPrice: 1650 },
    { id: 'luxury', name: 'الفخامة والأعمال', share: 0.15, sweetMin: 680, sweetMax: 1450, maxPrice: 2200 },
    { id: 'mainstream', name: 'الاستخدام اليومي', share: 0.10, sweetMin: 220, sweetMax: 680, maxPrice: 1050 }
  ];

  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  function getMarketingTier(id) {
    for (var i = 0; i < MARKETING_TIERS.length; i++) if (MARKETING_TIERS[i].id === id) return MARKETING_TIERS[i];
    return MARKETING_TIERS[0];
  }

  function hasTag(tags, code) {
    if (!Array.isArray(tags)) return false;
    for (var i = 0; i < tags.length; i++) if (tags[i].code === code) return true;
    return false;
  }

  function getRecommendedPrice(bomCost, metrics) {
    var appealBoost = 1 + ((metrics.designAppeal || 60) - 50) * 0.004;
    var foldMult = (metrics && metrics.isFoldable) ? 1.58 : 1.48;
    var fair = Math.round((bomCost * foldMult * appealBoost) / 10) * 10;
    fair = Math.max(bomCost + 45, fair);
    return {
      aggressive: Math.max(bomCost + 25, Math.round((bomCost * (metrics && metrics.isFoldable ? 1.32 : 1.24)) / 10) * 10),
      balanced: fair,
      premium: Math.round((fair * 1.28) / 10) * 10
    };
  }

  function priceFit(price, sweetMin, sweetMax, maxPrice, elasticity) {
    if (price <= 0) return 0;
    if (price >= sweetMin && price <= sweetMax) return 1.0;
    if (price < sweetMin) return clamp(0.85 + (price / sweetMin) * 0.15, 0.7, 1.0);
    if (price > maxPrice) return clamp(0.22 - ((price - maxPrice) / maxPrice) * 0.5, 0.02, 0.22);
    var ratio = (price - sweetMax) / Math.max(1, maxPrice - sweetMax);
    return clamp(1.0 - Math.pow(ratio, 1.15) * 0.78 * elasticity, 0.08, 1.0);
  }

  function evaluateSegments(snapshot, price) {
    var m = snapshot.metrics, lab = snapshot.lab, tags = lab.tags || [];
    var hw = snapshot.hardware, d = snapshot.design;
    var disp = PW.Components.getDisplay(hw.displayId);
    var uxScore = m.uxScore !== undefined ? m.uxScore : 75;
    var updateYears = m.updateYears !== undefined ? m.updateYears : 3;
    var audioScore = m.audioScore !== undefined ? m.audioScore : 65;
    var micScore = m.micScore !== undefined ? m.micScore : 70;
    var hapticsScore = m.hapticsScore !== undefined ? m.hapticsScore : 65;
    var audioHapticsScore = m.audioHapticsScore !== undefined ? m.audioHapticsScore : 67;
    var isFold = m.formFactor === 'fold', isFlip = m.formFactor === 'flip', isFoldable = Boolean(m.isFoldable);

    var qualityIndex = (
      m.sustainedPerfScore * 0.20 + m.enduranceScore * 0.17 + m.cameraScore * 0.16 +
      uxScore * 0.15 + audioHapticsScore * 0.11 + m.displayScore * 0.11 +
      m.rigidityScore * 0.05 + m.ergonomicsScore * 0.05
    );
    var expectedFairPrice = Math.max(120, m.totalBomCost * (isFoldable ? 1.62 : 1.52));
    var valueScore = clamp(100 - (price / expectedFairPrice - 0.82) * 72, 8, 100);

    var gamersAudio = (audioScore * 0.65 + hapticsScore * 0.35);
    var gamersScore = m.stabilityPct * 0.28 + m.peakPerfScore * 0.24 + m.enduranceScore * 0.18 + m.displayScore * 0.12 + gamersAudio * 0.10 + valueScore * 0.08;
    if (hasTag(tags, 'THROTTLE_OVEN')) gamersScore -= 30;
    if (disp.refreshHz < 90) gamersScore -= 24;
    if (m.isStereo === false) gamersScore -= 9;
    if (hasTag(tags, 'ICE_COOL')) gamersScore += 10;
    if (hasTag(tags, 'CINEMA_SOUND')) gamersScore += 6;
    if (hasTag(tags, 'HEADPHONE_JACK_HERO')) gamersScore += 5;
    if (hasTag(tags, 'BUGGY_LAUNCH')) gamersScore -= 12;
    if (isFold && hasTag(tags, 'TABLET_POWERHOUSE')) gamersScore += 11;
    if (hasTag(tags, 'CREASE_GATE')) gamersScore -= 10;
    gamersScore *= priceFit(price, 260, isFold ? 1450 : 780, isFold ? 2100 : 1250, 1.0);

    var photoScore = lab.optics.nightScore * 0.32 + m.cameraScore * 0.13 + m.displayScore * 0.18 + micScore * 0.15 + m.peakPerfScore * 0.12 + m.enduranceScore * 0.10;
    if (hasTag(tags, 'MP_TRAP')) photoScore -= 24;
    if (!lab.optics.ois) photoScore -= 14;
    if (hasTag(tags, 'NIGHT_KING')) photoScore += 11;
    if (hasTag(tags, 'STUDIO_MICS')) photoScore += 6;
    if (hasTag(tags, 'SOFTWARE_RESCUE')) photoScore += 7;
    if (isFlip) photoScore += 5;
    photoScore *= priceFit(price, 420, isFoldable ? 1450 : 1150, isFoldable ? 2100 : 1650, 0.85);

    var budgetScore = valueScore * 0.35 + m.enduranceScore * 0.23 + uxScore * 0.15 + m.designAppeal * 0.12 + audioScore * 0.06 + m.cameraScore * 0.09;
    if (hasTag(tags, 'BATTERY_DRAIN')) budgetScore -= 22;
    if (hasTag(tags, 'BUGGY_LAUNCH')) budgetScore -= 14;
    if (hasTag(tags, 'HEADPHONE_JACK_HERO')) budgetScore += 4;
    budgetScore *= priceFit(price, 100, 290, 440, 1.55);

    var ipBonus = hw.ipRatingId === 'ip68' ? 100 : (hw.ipRatingId === 'ip54' ? (isFoldable ? 90 : 58) : 20);
    var wlBonus = hw.wirelessCharging ? 100 : 40;
    var luxFeatures = (m.displayScore * 0.35 + ipBonus * 0.25 + wlBonus * 0.18 + hapticsScore * 0.22);
    var luxuryScore = m.designAppeal * 0.24 + uxScore * 0.24 + luxFeatures * 0.26 + m.cameraScore * 0.13 + audioScore * 0.06 + m.enduranceScore * 0.07;
    if (d.frameMaterial === 'plastic' || d.backMaterial === 'plastic') luxuryScore -= 32;
    if (hasTag(tags, 'BEND_SNAP')) luxuryScore -= 35;
    if (hasTag(tags, 'BLOATWARE_DRAG')) luxuryScore -= 28;
    if (hasTag(tags, 'BUGGY_LAUNCH')) luxuryScore -= 24;
    if (hasTag(tags, 'CHEAP_BUZZER')) luxuryScore -= 15;
    if (hasTag(tags, 'CREASE_GATE')) luxuryScore -= 22;
    if (hasTag(tags, 'HINGE_FRAGILE')) luxuryScore -= 18;
    if (m.isStereo === false) luxuryScore -= 12;
    if (m.hasAcousticaSeal) luxuryScore += 5;
    if (hasTag(tags, 'TACTILE_BLISS')) luxuryScore += 5;
    if (isFoldable) luxuryScore += (isFold ? 13 : 9);
    if (hasTag(tags, 'INVISIBLE_CREASE')) luxuryScore += 9;
    if (hasTag(tags, 'IRON_HINGE')) luxuryScore += 6;
    if (updateYears >= 5) luxuryScore += 7;
    else if (updateYears <= 1) luxuryScore -= 12;
    if (price < 420) luxuryScore *= 0.45;
    else luxuryScore *= priceFit(price, 650, isFold ? 2100 : (isFlip ? 1350 : 1450), isFold ? 2900 : 2200, 0.65);

    var mainScore = qualityIndex * 0.64 + valueScore * 0.26 + m.designAppeal * 0.10;
    if (hasTag(tags, 'BEND_SNAP') || hasTag(tags, 'THROTTLE_OVEN')) mainScore -= 20;
    if (hasTag(tags, 'BUGGY_LAUNCH')) mainScore -= 18;
    if (hasTag(tags, 'CREASE_GATE')) mainScore -= 12;
    if (hasTag(tags, 'TINNY_AUDIO')) mainScore -= 8;
    if (hasTag(tags, 'SILKY_OS')) mainScore += 7;
    if (hasTag(tags, 'CINEMA_SOUND')) mainScore += 5;
    if (hasTag(tags, 'POCKET_FLIP_GEM')) mainScore += 9;
    mainScore *= priceFit(price, 210, isFlip ? 1050 : (isFold ? 1350 : 680), isFoldable ? 1900 : 1080, 1.15);

    var out = {
      budget: Math.round(clamp(budgetScore, 0, 100)),
      gamers: Math.round(clamp(gamersScore, 0, 100)),
      photographers: Math.round(clamp(photoScore, 0, 100)),
      luxury: Math.round(clamp(luxuryScore, 0, 100)),
      mainstream: Math.round(clamp(mainScore, 0, 100))
    };

    var topId = 'mainstream', topVal = -1, keys = Object.keys(out);
    for (var i = 0; i < keys.length; i++) if (out[keys[i]] > topVal) { topVal = out[keys[i]]; topId = keys[i]; }
    return { scores: out, topSegmentId: topId, valueScore: Math.round(valueScore) };
  }

  function generateReviews(phoneName, snapshot, launchPrice, reviewModOpt) {
    var m = snapshot.metrics, lab = snapshot.lab, tags = lab.tags || [];
    var segEval = evaluateSegments(snapshot, launchPrice);
    var disp = PW.Components.getDisplay(snapshot.hardware.displayId);
    var soc = PW.Components.getSoC(snapshot.hardware.socId);
    var frame = PW.DesignParts.getFrameMat(snapshot.design.frameMaterial);
    var uxScore = m.uxScore !== undefined ? m.uxScore : 75;
    var audioScore = m.audioScore !== undefined ? m.audioScore : 65;
    var hapticsScore = m.hapticsScore !== undefined ? m.hapticsScore : 65;
    var rMod = Number(reviewModOpt) || 0;

    var perfRaw = clamp((m.sustainedPerfScore * 0.52 + m.stabilityPct * 0.28 + m.enduranceScore * 0.14 + hapticsScore * 0.06) / 10 + rMod * 0.5, 1.5, 10);
    if (hasTag(tags, 'THROTTLE_OVEN')) perfRaw = Math.min(perfRaw, 4.9);
    if (hasTag(tags, 'ICE_COOL')) perfRaw = Math.min(10, perfRaw + 0.6);
    var perfText = hasTag(tags, 'THROTTLE_OVEN')
      ? 'تحذير للاعبين! معالج ' + soc.name + ' في «' + phoneName + '» يصل إلى ' + lab.thermal.peakSocC + '°C ويفقد استقراره إلى ' + lab.thermal.finalStabilityPct + '%.'
      : (hasTag(tags, 'ICE_COOL')
          ? 'أداء مرعب بثبات ' + lab.thermal.finalStabilityPct + '% طوال 45 دقيقة! حرارة الشريحة ' + lab.thermal.peakSocC + '°C' + (hasTag(tags, 'CUSTOM_SILICON') ? ' بفضل معالجك الخاص ' + m.customSoCName + '!' : '.')
          : 'أداء مستقر بنسبة ' + lab.thermal.finalStabilityPct + '% وحرارة ظهر مقبولة (' + lab.thermal.peakSkinC + '°C) مع شاشة ' + disp.refreshHz + 'Hz.');

    var buildBase = m.isFoldable
      ? (lab.bend.rigidityScore * 0.22 + (m.creaseScore || 70) * 0.22 + (m.hingeDurabilityScore || 70) * 0.16 + uxScore * 0.26 + m.designAppeal * 0.14)
      : (lab.bend.rigidityScore * 0.36 + uxScore * 0.32 + hapticsScore * 0.14 + m.designAppeal * 0.18);
    var buildRaw = clamp(buildBase / 10 + rMod * 0.5, 1.5, 10);
    if (hasTag(tags, 'BEND_SNAP')) buildRaw = Math.min(buildRaw, 3.8);
    if (hasTag(tags, 'BUGGY_LAUNCH')) buildRaw = Math.min(buildRaw, 4.6);
    if (hasTag(tags, 'CREASE_GATE')) buildRaw = Math.min(buildRaw, 5.2);
    if (hasTag(tags, 'SILKY_OS') || hasTag(tags, 'TACTILE_BLISS') || hasTag(tags, 'INVISIBLE_CREASE')) buildRaw = Math.min(10, buildRaw + 0.45);

    var buildText = '';
    if (hasTag(tags, 'BEND_SNAP')) buildText = 'كارثة في اختبار الانحناء! انكسر هيكل «' + phoneName + '» عند ضغط ' + lab.bend.maxForceN + 'N لأن سمك ' + snapshot.design.thicknessMm.toFixed(1) + ' مم ضعيف على ' + frame.name + '.';
    else if (hasTag(tags, 'CREASE_GATE')) buildText = 'تجعد الشاشة الداخلية فاضح جداً (' + (m.creaseScore || 45) + '/100)! المفصلة وزجاج UTG لم يرقيا لمستوى هاتف قابل للطي حديث.';
    else if (hasTag(tags, 'INVISIBLE_CREASE')) buildText = 'هندسة طي مبهرة! إغلاق صفري الفجوة وتجعد شبه مختفٍ (' + m.creaseScore + '/100) مع عمر مفصلة ' + m.foldCyclesK + 'K طية وواجهة سلسة (' + uxScore + '/100)!';
    else if (hasTag(tags, 'BUGGY_LAUNCH')) buildText = 'النظام يعاني من أعطال وتقطيع واضح (' + (m.bugRiskPct || 30) + '% أخطاء) بسبب التسرع في الإطلاق! ننتظر تحديث OTA عاجلاً.';
    else if (hasTag(tags, 'CHEAP_BUZZER')) buildText = 'الهيكل والنظام مقبولان، لكن محرك الاهتزاز الرخيص (ERM) يفسد الشعور بالفخامة!';
    else if (hasTag(tags, 'TACTILE_BLISS')) buildText = 'تجربة يومية راقية! اهتزاز خطي فوري (' + (m.hapticResponseMs || 6) + 'ms) وواجهة «' + (m.osName || 'النظام') + '» بسلاسة ' + uxScore + '/100.';
    else buildText = 'تصنيع متين بإطار ' + frame.name + ' (' + lab.bend.rigidityScore + '/100) وواجهة «' + (m.osName || 'متوازنة') + '» بسلاسة ' + uxScore + '/100.';

    var camRaw = clamp((lab.optics.nightScore * 0.34 + m.cameraScore * 0.22 + m.displayScore * 0.22 + audioScore * 0.14 + (m.micScore || 70) * 0.08) / 10 + rMod * 0.5, 1.5, 10);
    if (hasTag(tags, 'MP_TRAP')) camRaw = Math.min(camRaw, 5.8);
    if (hasTag(tags, 'TINNY_AUDIO')) camRaw = Math.min(camRaw, 6.4);
    if (hasTag(tags, 'NIGHT_KING') || hasTag(tags, 'CINEMA_SOUND')) camRaw = Math.min(10, camRaw + 0.45);
    var audioSentence = hasTag(tags, 'CINEMA_SOUND')
      ? ' أما الصوت فسينمائي بامتياز (' + (m.loudnessDb || 89) + ' dB وعمق Bass رائع)!'
      : (hasTag(tags, 'TINNY_AUDIO') ? ' لكن السماعة ضعيفة وحادة الصوت (' + audioScore + '/100).' : ' وصوت متوازن بدرجة ' + audioScore + '/100.');
    var camBase = hasTag(tags, 'SOFTWARE_RESCUE')
      ? 'خوارزميات السوفتوير أنقذت الكاميرا ورفعت التصوير الليلي إلى ' + lab.optics.nightScore + '/100!'
      : (hasTag(tags, 'MP_TRAP') ? 'لا تنخدع بالميجابكسل! غياب OIS فضح الصور الليلية (' + lab.optics.nightScore + '/100).' : 'تصوير متوازن (' + lab.optics.daylightScore + ' نهاراً / ' + lab.optics.nightScore + ' ليلاً).');
    var camText = camBase + audioSentence;

    var valRaw = clamp((segEval.valueScore * 0.55 + lab.overallScore * 0.45) / 10 + rMod * 0.5, 1.5, 10);
    if (hasTag(tags, 'SPEC_MISMATCH')) valRaw = Math.min(valRaw, 5.5);
    if (hasTag(tags, 'BLOATWARE_DRAG')) valRaw = Math.min(valRaw, 6.2);
    var valText = hasTag(tags, 'BLOATWARE_DRAG')
      ? 'السعر $' + launchPrice + ' رخيص فعلاً لكن الإعلانات المدمجة داخل الواجهة تفسد التجربة اليومية!'
      : (m.isFoldable && lab.overallScore >= 75
          ? 'هاتف قابل للطي يستحق كل دولار عند $' + launchPrice + '! تجربة شاشة ' + m.screenInches + '" ' + (m.formFactor === 'flip' ? 'بحجم جيب ساحر.' : 'تغنيك عن التابلت.')
          : (segEval.valueScore >= 80 && lab.overallScore >= 72
              ? 'صفقة الموسم بسعر $' + launchPrice + '! يقدم «' + phoneName + '» مواصفات وفيزياء وصوتاً تتفوق بوضوح على السعر.'
              : (segEval.valueScore < 45 ? 'سعر $' + launchPrice + ' مبالغ فيه جداً مقارنة بالتكلفة! تخفيض السعر ضروري لإنقاذ المبيعات.' : 'تسعير منطقي عند $' + launchPrice + ' مع بطارية تصمد ' + lab.battery.sotDaily + ' ساعة ودعم ' + (m.updateYears || 3) + ' سنوات.')));

    var reviews = [
      { channel: 'مختبر الأداء والألعاب', author: 'قناة الضغط الحراري', score: Number(perfRaw.toFixed(1)), text: perfText },
      { channel: 'المتانة والنظام', author: m.isFoldable ? 'اختبار المفصلة والتجعد وOS' : 'التفكيك وسلاسة OS والاهتزاز', score: Number(buildRaw.toFixed(1)), text: buildText },
      { channel: 'عدسة وصوت بلس', author: 'التصوير والشاشة والصوتيات', score: Number(camRaw.toFixed(1)), text: camText },
      { channel: 'بوصلة القيمة', author: 'السعر مقابل الأداء', score: Number(valRaw.toFixed(1)), text: valText }
    ];

    var sum = 0;
    for (var i = 0; i < reviews.length; i++) sum += reviews[i].score;
    var avgScore = Number(clamp(sum / reviews.length + rMod * 0.4, 2.0, 9.9).toFixed(1));

    if (hasTag(tags, 'BEND_SNAP') || hasTag(tags, 'THROTTLE_OVEN')) avgScore = Number(Math.max(2.5, avgScore - 1.1).toFixed(1));
    if (hasTag(tags, 'BUGGY_LAUNCH') || hasTag(tags, 'CREASE_GATE')) avgScore = Number(Math.max(2.8, avgScore - 0.8).toFixed(1));

    return { reviews: reviews, avgScore: avgScore, segments: segEval };
  }

  function applyOTAPatch(phone, patchId, dateText) {
    var patch = PW.Software.getOtaPatch(patchId);
    if (!phone || !patch) return { ok: false, reason: 'تحديث غير صالح.' };

    phone.otaPatches = phone.otaPatches || [];
    for (var i = 0; i < phone.otaPatches.length; i++) {
      if (phone.otaPatches[i].id === patch.id) return { ok: false, reason: 'تم إرسال هذا التحديث مسبقاً!' };
    }

    var snap = phone.launchSnapshot, m = snap.metrics, lab = snap.lab, tags = lab.tags || [];
    var prevBugs = m.bugRiskPct !== undefined ? m.bugRiskPct : 14;
    m.bugRiskPct = Math.max(2, prevBugs - patch.bugReduction);
    m.uxScore = Math.min(100, (m.uxScore || 75) + Math.round(patch.bugReduction * 0.65) + (patch.id === 'ota_major_os' ? 6 : 0));

    if (patch.batteryBoost > 0) {
      m.sotDailyHours = Number((m.sotDailyHours * (1 + patch.batteryBoost)).toFixed(1));
      m.enduranceScore = Math.min(100, Math.round(m.enduranceScore + patch.batteryBoost * 80));
      lab.battery.sotDaily = m.sotDailyHours;
    }
    if (patch.thermalBoost > 0) {
      m.stabilityPct = Math.min(99, m.stabilityPct + patch.thermalBoost);
      m.sustainedPerfScore = Math.min(100, m.sustainedPerfScore + Math.round(patch.thermalBoost * 0.7));
      lab.thermal.finalStabilityPct = m.stabilityPct;
    }
    if (patch.cameraBoost > 0) {
      m.cameraScore = Math.min(100, m.cameraScore + patch.cameraBoost);
      lab.optics.nightScore = Math.min(100, lab.optics.nightScore + patch.cameraBoost);
    }

    var removedBugTag = false;
    if (m.bugRiskPct < 18 && hasTag(tags, 'BUGGY_LAUNCH')) {
      for (var t = tags.length - 1; t >= 0; t--) {
        if (tags[t].code === 'BUGGY_LAUNCH') { tags.splice(t, 1); removedBugTag = true; }
      }
    }

    var scoreGain = patch.reviewBoostBase + (removedBugTag ? 0.65 : 0);
    var oldScore = phone.avgReviewScore;
    phone.avgReviewScore = Number(clamp(oldScore + scoreGain, 2.5, 9.9).toFixed(1));
    phone.marketingHype = Math.min(100, (phone.marketingHype || 30) + (patch.id === 'ota_major_os' ? 24 : 14));

    var segEval = evaluateSegments(snap, phone.currentPrice);
    phone.segmentScores = segEval.scores;
    phone.topSegmentId = segEval.topSegmentId;

    var updateNote = 'تحديث المراجعة (' + patch.name + '): ارتفع التقييم من ' + oldScore + ' إلى ' + phone.avgReviewScore + '/10!';
    phone.reviews.unshift({ channel: 'تحديث هوائي OTA', author: 'مراجعة محدّثة • ' + dateText, score: phone.avgReviewScore, text: updateNote });
    phone.otaPatches.push({ id: patch.id, name: patch.name, dateText: dateText, cost: patch.cost, oldScore: oldScore, newScore: phone.avgReviewScore });

    return { ok: true, patch: patch, oldScore: oldScore, newScore: phone.avgReviewScore, trustBoost: patch.trustBoost + (removedBugTag ? 2 : 0), removedBugTag: removedBugTag };
  }

  function processWeeklySales(state) {
    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    if (!phones.length) return { totalUnits: 0, totalRevenue: 0, events: [] };

    var totalUnits = 0, totalRevenue = 0, events = [];
    var brandFactor = 0.55 + (clamp(state.company.brandTrust || 20, 5, 100) / 100) * 1.15;
    var ecoHaloMult = PW.Ecosystem ? PW.Ecosystem.getPhoneSalesHaloMultiplier(state) : 1.0;
    var cfoSalesMult = (PW.Staff && PW.Staff.getStaffModifiers) ? (PW.Staff.getStaffModifiers(state).salesBonusMult || 1.0) : 1.0;
    var baseMarketUnits = 1150;

    for (var i = 0; i < phones.length; i++) {
      var ph = phones[i];
      if (ph.status !== 'on_sale') continue;
      ph.weeksOnSale = (ph.weeksOnSale || 0) + 1;

      if (ph.activeAdCampaign && ph.activeAdCampaign.weeksLeft > 0) {
        ph.activeAdCampaign.weeksLeft -= 1;
        if (ph.activeAdCampaign.weeksLeft <= 0) ph.activeAdCampaign = null;
      }

      if (ph.inventory <= 0) {
        ph.weeklyHistory.push({ week: ph.weeksOnSale, sold: 0, revenue: 0 });
        if (ph.weeklyHistory.length > 26) ph.weeklyHistory.shift();
        continue;
      }

      var segEval = evaluateSegments(ph.launchSnapshot, ph.currentPrice);
      ph.segmentScores = segEval.scores;
      ph.topSegmentId = segEval.topSegmentId;

      var boostedSegId = (ph.activeAdCampaign && ph.activeAdCampaign.segmentId) || (ph.weeksOnSale <= 8 ? ph.targetSegmentId : null);
      var boostPct = (ph.activeAdCampaign && ph.activeAdCampaign.boostPct) || (ph.weeksOnSale <= 8 ? (ph.targetBoostPct || 0) : 0);

      var weightedAppeal = 0;
      for (var s = 0; s < SEGMENTS.length; s++) {
        var seg = SEGMENTS[s];
        var rawSc = segEval.scores[seg.id] || 0;
        if (boostedSegId && boostedSegId === seg.id && boostPct > 0) rawSc = Math.min(100, rawSc * (1 + boostPct / 100));
        var seasonSegMult = PW.TrendsAwards ? PW.TrendsAwards.getSegmentDemandMultiplier(state, seg.id) : 1.0;
        weightedAppeal += seg.share * seasonSegMult * Math.pow(rawSc / 100, 1.55);
      }

      var hypeBoost = 1.0;
      var reviewNorm = (ph.avgReviewScore || 6.5) / 10;
      if (ph.weeksOnSale <= 2) {
        hypeBoost = (0.75 + (ph.marketingHype / 100) * 1.65) * (0.65 + reviewNorm * 0.55);
      } else {
        var wom = reviewNorm >= 0.78 ? (1.1 + (reviewNorm - 0.78) * 1.8) : (reviewNorm < 0.55 ? 0.35 : 0.75 + reviewNorm * 0.3);
        hypeBoost = wom * (1 + (ph.marketingHype / 100) * 0.25 * Math.exp(-0.20 * (ph.weeksOnSale - 2)));
      }

      var crisisMult = ph.activeCrisisId ? (ph.crisisSalesMultiplier || 0.45) : 1.0;
      var compMult = PW.Rivals ? PW.Rivals.getCompetitiveMultiplier(state, ph, segEval) : 1.0;
      ph.lastCompMult = compMult;

      var trendAwardBonus = PW.TrendsAwards ? PW.TrendsAwards.getPhoneSeasonTrendBonus(state, ph) : 1.0;
      ph.lastTrendMult = trendAwardBonus;
      ph.lastEcoHaloMult = ecoHaloMult;

      var updYears = (ph.launchSnapshot && ph.launchSnapshot.metrics && ph.launchSnapshot.metrics.updateYears) || 3;
      var otaCount = (ph.otaPatches && ph.otaPatches.length) || 0;
      var decayStart = 10 + Math.min(6, Math.floor(updYears / 2) + otaCount * 2);
      var decay = ph.weeksOnSale <= decayStart ? 1.0 : Math.exp(-0.07 * (ph.weeksOnSale - decayStart));

      var jitter = 0.92 + ((ph.weeksOnSale * 37 + i * 19) % 17) * 0.01;
      var demand = Math.max(0, Math.round(baseMarketUnits * weightedAppeal * brandFactor * hypeBoost * decay * crisisMult * compMult * trendAwardBonus * ecoHaloMult * cfoSalesMult * jitter));

      var sold = Math.min(ph.inventory, demand);
      var revenue = sold * ph.currentPrice;

      ph.inventory -= sold;
      ph.totalSold += sold;
      ph.totalRevenue += revenue;
      ph.lastWeekSold = sold;
      ph.weeklyHistory.push({ week: ph.weeksOnSale, sold: sold, revenue: revenue });
      if (ph.weeklyHistory.length > 26) ph.weeklyHistory.shift();

      totalUnits += sold;
      totalRevenue += revenue;

      if (ph.weeksOnSale === 3) {
        if (ph.avgReviewScore >= 8.2) {
          state.company.brandTrust = Math.min(100, state.company.brandTrust + 4);
          events.push({ type: 'finance', text: 'إشادة واسعة بـ «' + ph.name + '» (تقييم ' + ph.avgReviewScore + '/10) ترفع ثقة الجمهور إلى ' + state.company.brandTrust + '%!' });
        } else if (ph.avgReviewScore < 5.5) {
          state.company.brandTrust = Math.max(5, state.company.brandTrust - 5);
          events.push({ type: 'danger', text: 'مراجعات سلبية لـ «' + ph.name + '» (' + ph.avgReviewScore + '/10) أضرت بسمعة الشركة (' + state.company.brandTrust + '%).' });
        }
      }

      if (ph.inventory === 0 && demand > sold) {
        events.push({ type: 'warning', text: 'نفد مخزون «' + ph.name + '» بالكامل! افتح تبويب السوق لتصنيع دفعة إضافية.' });
      }
    }

    return { totalUnits: totalUnits, totalRevenue: totalRevenue, events: events };
  }

  function getSegmentName(id) {
    for (var i = 0; i < SEGMENTS.length; i++) if (SEGMENTS[i].id === id) return SEGMENTS[i].name;
    return 'الاستخدام اليومي';
  }

  PW.Market = {
    MARKETING_TIERS: MARKETING_TIERS,
    SEGMENTS: SEGMENTS,
    getMarketingTier: getMarketingTier,
    getSegmentName: getSegmentName,
    getRecommendedPrice: getRecommendedPrice,
    evaluateSegments: evaluateSegments,
    generateReviews: generateReviews,
    applyOTAPatch: applyOTAPatch,
    processWeeklySales: processWeeklySales
  };
})(window.PW = window.PW || {});
