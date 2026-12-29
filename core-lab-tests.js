/* =========================================================
   محرك مختبر الاختبارات الفيزيائية وكاشف الوسوم (Batch 4A)
   4 اختبارات واقعية + صائد الوسوم الفيزيائية + شهادة الجاهزية للدفعة 5
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  /* ---------------------------------------------------------
     1. اختبار الضغط الحراري وعدم التشتيت (محاكاة 45 دقيقة ألعاب)
     --------------------------------------------------------- */
  function runThermalTest(project, metrics) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var soc = PW.Components.getSoC(hw.socId);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var back = PW.DesignParts.getBackMat(project.design.backMaterial);
    var frame = PW.DesignParts.getFrameMat(project.design.frameMaterial);

    var matThermalK = frame.thermalK * 0.45 + back.thermalK * 0.55;
    var minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45];
    var socTemps = [];
    var skinTemps = [];
    var perfCurve = [];

    var ambientC = 25.0;
    var targetSocC = metrics.socPeakTempC;
    var targetSkinC = metrics.skinTempC;
    var finalStab = metrics.stabilityPct;

    // سرعة صعود الحرارة: البلاستيك يحبس الحرارة داخل الشريحة أسرع
    var heatRate = 0.085 + (1 - matThermalK) * 0.04;

    for (var i = 0; i < minutes.length; i++) {
      var m = minutes[i];
      var progress = 1 - Math.exp(-heatRate * m);
      var socC = ambientC + 10 + (targetSocC - (ambientC + 10)) * progress;
      var skinDelay = 1 - Math.exp(-(0.055 + matThermalK * 0.045) * m);
      var skinC = ambientC + 4 + (targetSkinC - (ambientC + 4)) * skinDelay;

      // الاختناق الحراري يبدأ بوضوح عندما تتجاوز الشريحة 72 درجة مئوية
      var perf = 100;
      if (socC > 70) {
        var throttleFactor = clamp((socC - 70) / Math.max(8, targetSocC - 68), 0, 1);
        perf = 100 - (100 - finalStab) * throttleFactor;
      }

      socTemps.push(round1(socC));
      skinTemps.push(round1(skinC));
      perfCurve.push(Math.round(clamp(perf, 40, 100)));
    }

    var verdict = 'pass';
    var verdictLabel = 'ثبات حراري ممتاز';
    var diagnosis = 'نظام التبريد «' + cooling.name + '» مع خامة «' + back.name + '» ينجح في تشتيت ' + metrics.qDissW + 'W مقابل توليد ' + metrics.qGenW + 'W.';

    if (finalStab < 72 || targetSocC >= 86) {
      verdict = 'fail';
      verdictLabel = 'اختناق حراري حاد (فرن)';
      diagnosis = 'المعالج «' + soc.name + '» يولّد حرارة ' + metrics.qGenW + 'W تفوق قدرة التشتيت (' + metrics.qDissW + 'W)؛ يهبط الأداء إلى ' + finalStab + '% خلال 15 دقيقة لعب.';
    } else if (finalStab < 86 || targetSkinC >= 45.5) {
      verdict = 'warn';
      verdictLabel = 'دفء ملحوظ واختناق طفيف';
      diagnosis = 'الهاتف يحافظ على ' + finalStab + '% من أدائه، لكن حرارة الظهر تصل إلى ' + targetSkinC + '°C؛ ترقية التبريد أو توسيع الهيكل ستحسّن الاستقرار.';
    }

    // شرح الظاهرة الفيزيائية للخامة (معدن مقابل بلاستيك)
    var materialInsight = '';
    if (back.id === 'aluminum_back') {
      materialInsight = 'الظهر المعدني يطرد الحرارة للخارج بكفاءة عالية فيحمي المعالج، لكنه يُشعر اليد بدفء أسرع (' + targetSkinC + '°C).';
    } else if (back.id === 'plastic' || back.id === 'vegan_leather') {
      materialInsight = 'خامة «' + back.name + '» عازلة للحرارة؛ يبدو الظهر أبرد باليد لكن الحرارة تنحبس داخل المعالج (' + targetSocC + '°C).';
    } else {
      materialInsight = 'توازن جيد بين حرارة الشريحة (' + targetSocC + '°C) وحرارة الظهر الملامس لليد (' + targetSkinC + '°C).';
    }

    return {
      minutes: minutes,
      socTemps: socTemps,
      skinTemps: skinTemps,
      perfCurve: perfCurve,
      peakSocC: targetSocC,
      peakSkinC: targetSkinC,
      finalStabilityPct: finalStab,
      qGenW: metrics.qGenW,
      qDissW: metrics.qDissW,
      verdict: verdict,
      verdictLabel: verdictLabel,
      diagnosis: diagnosis,
      materialInsight: materialInsight
    };
  }

  /* ---------------------------------------------------------
     2. اختبار الانحناء والمتانة الهيكلية (Bend Test)
     --------------------------------------------------------- */
  function runBendTest(project, metrics) {
    var d = project.design;
    var frame = PW.DesignParts.getFrameMat(d.frameMaterial);
    var rig = metrics.rigidityScore;

    // القوة القصوى بالنيوتن (المعيار الآمن في اختبارات الانحناء ~340N)
    var maxForceN = Math.round(160 + rig * 5.2);
    var flexMm = round1(clamp(9.2 - rig * 0.082, 0.7, 8.5));

    var verdict = 'pass';
    var verdictLabel = 'صلابة هيكلية ممتازة';
    var advice = 'اجتاز الهاتف ضغطاً حتى ' + maxForceN + ' نيوتن بمرونة آمنة (' + flexMm + ' مم) دون أي تشقق.';

    if (rig < 52) {
      verdict = 'fail';
      verdictLabel = 'انكسار فوري في اختبار الانحناء!';
      advice = 'تحذير BEND_SNAP: سمك ' + d.thicknessMm.toFixed(1) + ' مم مع إطار «' + frame.name + '» ينكسر عند ' + maxForceN + 'N! زد السمك بمقدار 0.6 مم أو انتقل لإطار ألمنيوم/تيتانيوم.';
    } else if (rig < 68) {
      verdict = 'warn';
      verdictLabel = 'انثناء ملحوظ (على الحافة)';
      advice = 'صمد الهاتف بصعوبة عند ' + maxForceN + 'N مع انثناء ' + flexMm + ' مم؛ زيادة السمك قليلاً ستجعله أكثر أماناً في المراجعات.';
    } else if (rig >= 90) {
      verdictLabel = 'متانة دبابة (Tank Build)';
      advice = 'صلابة خارقة (' + maxForceN + 'N)! سيحصد الهاتف إشادة واسعة في قنوات التفكيك والمتانة.';
    }

    return {
      rigidityScore: rig,
      maxForceN: maxForceN,
      flexMm: flexMm,
      frameName: frame.name,
      thicknessMm: d.thicknessMm,
      verdict: verdict,
      verdictLabel: verdictLabel,
      advice: advice
    };
  }

  /* ---------------------------------------------------------
     3. اختبار البطارية وساعات التشغيل والشحن (Endurance Lab)
     --------------------------------------------------------- */
  function runBatteryTest(project, metrics) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var chem = PW.Components.getBatteryChem(hw.batteryChemId);
    var chg = PW.Components.getCharging(hw.chargingId);
    var disp = PW.Components.getDisplay(hw.displayId);

    var sotDaily = metrics.sotDailyHours;
    var sotVideo = round1(sotDaily * 1.24);
    var sotGaming = metrics.sotGamingHours;

    var charge50Min = Math.max(8, Math.round(metrics.chargeFullMinutes * 0.36));
    var charge100Min = metrics.chargeFullMinutes;
    var chargeTempC = round1(33.5 + chg.heatPenalty * 0.72 + (metrics.thermalConductScore < 45 ? 2.5 : 0));

    var verdict = 'pass';
    var verdictLabel = 'عمر بطارية متفوق';
    var note = 'بطارية ' + hw.batteryMah + 'mAh بكيمياء «' + chem.name + '» تمنح ' + sotDaily + ' ساعة شاشة يومياً وشحناً كاملاً خلال ' + charge100Min + ' دقيقة.';

    if (hw.wirelessCharging && !metrics.wirelessSupported) {
      verdict = 'fail';
      verdictLabel = 'فشل الشحن اللاسلكي (ظهر معدني)';
      note = 'المعدن يحجب المجال المغناطيسي؛ أوقف الشحن اللاسلكي أو غيّر خامة الظهر للزجاج أو البلاستيك.';
    } else if (sotDaily < 5.8) {
      verdict = 'fail';
      verdictLabel = 'استنزاف بطارية سريع';
      note = 'الهاتف يصمد ' + sotDaily + ' ساعة فقط بسبب استهلاك «' + disp.name + '» وصغر السعة؛ ارفع البطارية أو استخدم بطارية السيليكون-كربون.';
    } else if (sotDaily < 7.2) {
      verdict = 'warn';
      verdictLabel = 'بطارية متوسطة (يوم واحد بصعوبة)';
      note = 'أداء مقبول (' + sotDaily + ' ساعة) لكن المستخدم الثقيل سيحتاج للشاحن قبل المساء.';
    }

    return {
      batteryMah: hw.batteryMah,
      chemName: chem.name,
      chargingName: chg.name,
      watts: chg.watts,
      sotDaily: sotDaily,
      sotVideo: sotVideo,
      sotGaming: sotGaming,
      charge50Min: charge50Min,
      charge100Min: charge100Min,
      chargeTempC: chargeTempC,
      enduranceScore: metrics.enduranceScore,
      verdict: verdict,
      verdictLabel: verdictLabel,
      note: note
    };
  }

  /* ---------------------------------------------------------
     4. اختبار التصوير والبصريات وتوازن الكاميرا (Optics Lab)
     --------------------------------------------------------- */
  function runOpticsTest(project, metrics) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var auxCam = PW.Components.getAuxCamera(hw.auxCamId);
    var soc = PW.Components.getSoC(hw.socId);
    var island = PW.DesignParts.getCameraIsland(project.design.cameraIsland);

    var lightIntake = mainCam.sensorAreaMm2 / (mainCam.apertureF * mainCam.apertureF);
    var daylightScore = Math.round(clamp(metrics.cameraScore * 1.04, 24, 100));
    var nightScore = Math.round(clamp((Math.log(1 + lightIntake) / Math.log(1 + 46)) * 78 + (mainCam.ois ? 14 : -8) + soc.ispScore * 0.14, 16, 100));
    var zoomScore = Math.round(clamp(32 + auxCam.bonusScore * 2.5 + (mainCam.mp >= 108 ? 10 : 0), 22, 100));

    var wobbleFree = (island.id === 'visor_bar' || metrics.bumpMm <= 1.2);
    var wobbleText = wobbleFree
      ? 'ثبات تام على الطاولة بلا اهتزاز'
      : (metrics.bumpMm >= 3.5 ? 'اهتزاز مزعج على الطاولة (بروز +' + metrics.bumpMm + ' مم)' : 'اهتزاز خفيف مقبول (بروز +' + metrics.bumpMm + ' مم)');

    var verdict = 'pass';
    var verdictLabel = 'بصريات قوية ومتوازنة';
    var note = 'حساس «' + mainCam.name + '» مع معالج صور ISP (' + soc.ispScore + '/100) يحقق ' + nightScore + '/100 في الإضاءة الليلية.';

    if (mainCam.marketingTrap) {
      verdict = 'warn';
      verdictLabel = 'فخ ميجابكسل (ضعف ليلي)';
      note = 'رقم ' + mainCam.mp + 'MP يجذب المبتدئين لكن غياب OIS وصغر الحساس يخفض التصوير الليلي إلى ' + nightScore + '/100.';
    } else if (nightScore < 48) {
      verdict = 'warn';
      verdictLabel = 'تصوير ليلي متواضع';
      note = 'استقبال الضوء محدود؛ مناسب للفئة الاقتصادية فقط ولن ينافس هواتف التصوير.';
    } else if (nightScore >= 85) {
      verdictLabel = 'ملك التصوير الليلي (Night King)';
    }

    return {
      cameraScore: metrics.cameraScore,
      daylightScore: daylightScore,
      nightScore: nightScore,
      zoomScore: zoomScore,
      bumpMm: metrics.bumpMm,
      ois: mainCam.ois,
      mainCamName: mainCam.name,
      auxCamName: auxCam.name,
      wobbleFree: wobbleFree,
      wobbleText: wobbleText,
      marketingTrap: Boolean(mainCam.marketingTrap),
      verdict: verdict,
      verdictLabel: verdictLabel,
      note: note
    };
  }

  /* ---------------------------------------------------------
     5. رادار الوسوم الفيزيائية (تُغذّي مراجعي الدفعة 5 مباشرة)
     --------------------------------------------------------- */
  function extractPhysicsTags(project, metrics, tests) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var d = project.design;
    var soc = PW.Components.getSoC(hw.socId);
    var disp = PW.Components.getDisplay(hw.displayId);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var island = PW.DesignParts.getCameraIsland(d.cameraIsland);

    var tags = [];

    // أ) تعارضات قاتلة تمنع الإطلاق
    for (var c = 0; c < metrics.conflicts.length; c++) {
      tags.push({
        code: metrics.conflicts[c].code,
        type: 'blocker',
        label: 'عائق إنتاج: ' + metrics.conflicts[c].code,
        detail: metrics.conflicts[c].text
      });
    }

    // ب) وسوم سلبية (عيوب سيكشفها المراجعون)
    if (tests.thermal.finalStabilityPct < 72) {
      tags.push({
        code: 'THROTTLE_OVEN',
        type: 'negative',
        label: 'فرن حراري (THROTTLE_OVEN)',
        detail: 'اختناق حراري يخفض الأداء إلى ' + tests.thermal.finalStabilityPct + '%.'
      });
    }
    if (tests.bend.rigidityScore < 52) {
      tags.push({
        code: 'BEND_SNAP',
        type: 'negative',
        label: 'خطر انكسار (BEND_SNAP)',
        detail: 'ينكسر الهاتف في اختبار الانحناء عند ' + tests.bend.maxForceN + 'N.'
      });
    }
    if ((soc.tier === 'flagship' && disp.type === 'LCD') || (soc.tier === 'budget' && mainCam.id === 'solaris_1inch')) {
      tags.push({
        code: 'SPEC_MISMATCH',
        type: 'negative',
        label: 'توليفة غير متوازنة (SPEC_MISMATCH)',
        detail: 'تفاوت حاد بين فئة المعالج وبقية القطع.'
      });
    }
    if (metrics.bumpMm >= 3.5 && island.id !== 'visor_bar') {
      tags.push({
        code: 'WOBBLE_BUMP',
        type: 'negative',
        label: 'بروز مهتز (WOBBLE_BUMP)',
        detail: 'بروز الكاميرا +' + metrics.bumpMm + ' مم يسبب اهتزازاً وثقلاً علوياً.'
      });
    }
    if (tests.battery.sotDaily < 5.8) {
      tags.push({
        code: 'BATTERY_DRAIN',
        type: 'negative',
        label: 'استنزاف سريع (BATTERY_DRAIN)',
        detail: 'عمر الشاشة اليومي ' + tests.battery.sotDaily + ' ساعة فقط.'
      });
    }
    if (tests.optics.marketingTrap) {
      tags.push({
        code: 'MP_TRAP',
        type: 'negative',
        label: 'فخ الميجابكسل (MP_TRAP)',
        detail: 'ميجابكسل مرتفع على حساس متوسط بلا OIS.'
      });
    }
    if (metrics.estTotalWeightG >= 235) {
      tags.push({
        code: 'HEAVY_BRICK',
        type: 'negative',
        label: 'وزن ثقيل (HEAVY_BRICK)',
        detail: 'الوزن ' + metrics.estTotalWeightG + ' غرام يرهق اليد.'
      });
    }

    // ج) وسوم إيجابية (نقاط قوة تسويقية)
    if (tests.thermal.finalStabilityPct >= 92 && (soc.tier === 'flagship' || soc.tier === 'upper_mid')) {
      tags.push({
        code: 'ICE_COOL',
        type: 'positive',
        label: 'ثبات جليدي (ICE_COOL)',
        detail: 'أداء رائد بثبات ' + tests.thermal.finalStabilityPct + '% بلا اختناق!'
      });
    }
    if (d.thicknessMm <= 8.2 && hw.batteryMah >= 5800) {
      tags.push({
        code: 'SLIM_BATTERY_MAGIC',
        type: 'positive',
        label: 'معجزة نحافة وبطارية (SLIM_BATTERY_MAGIC)',
        detail: hw.batteryMah + 'mAh داخل هيكل بسُمك ' + d.thicknessMm.toFixed(1) + ' مم!'
      });
    }
    if (tests.bend.rigidityScore >= 90) {
      tags.push({
        code: 'TANK_BUILD',
        type: 'positive',
        label: 'صلابة فولاذية (TANK_BUILD)',
        detail: 'يتحمل ضغط ' + tests.bend.maxForceN + ' نيوتن بثبات مذهل.'
      });
    }
    if (tests.optics.nightScore >= 85) {
      tags.push({
        code: 'NIGHT_KING',
        type: 'positive',
        label: 'ملك التصوير الليلي (NIGHT_KING)',
        detail: 'تفوق بصري ليلي بدرجة ' + tests.optics.nightScore + '/100.'
      });
    }
    if (tests.optics.wobbleFree) {
      tags.push({
        code: 'ZERO_WOBBLE',
        type: 'positive',
        label: 'ثبات كامل (ZERO_WOBBLE)',
        detail: 'لا يهتز الهاتف أبداً عند وضعه على الطاولة.'
      });
    }
    if (metrics.ergonomicsScore >= 85 && metrics.estTotalWeightG <= 185) {
      tags.push({
        code: 'FEATHER_COMFORT',
        type: 'positive',
        label: 'راحة ريشية (FEATHER_COMFORT)',
        detail: 'وزن خفيف (' + metrics.estTotalWeightG + 'g) ومسكة مريحة بيد واحدة.'
      });
    }

    return tags;
  }

  /* ---------------------------------------------------------
     6. تشغيل الفحص الشامل وإصدار شهادة المختبر
     --------------------------------------------------------- */
  function runAllTests(project, specialtyId, eraLevel) {
    var metrics = PW.Physics.evaluateFullPhone(project, specialtyId, eraLevel);
    var thermal = runThermalTest(project, metrics);
    var bend = runBendTest(project, metrics);
    var battery = runBatteryTest(project, metrics);
    var optics = runOpticsTest(project, metrics);

    var tests = { thermal: thermal, bend: bend, battery: battery, optics: optics };
    var tags = extractPhysicsTags(project, metrics, tests);

    // حساب الدرجة الهندسية الشاملة مع عقوبة العيب القاتل (Dealbreaker Penalty)
    var baseScore = (
      metrics.sustainedPerfScore * 0.22 +
      metrics.enduranceScore * 0.20 +
      metrics.cameraScore * 0.18 +
      metrics.displayScore * 0.14 +
      metrics.rigidityScore * 0.13 +
      metrics.ergonomicsScore * 0.13
    );

    var penalty = 0;
    var blockers = 0;
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].type === 'blocker') { penalty += 22; blockers += 1; }
      else if (tags[i].code === 'BEND_SNAP' || tags[i].code === 'THROTTLE_OVEN') { penalty += 14; }
      else if (tags[i].type === 'negative') { penalty += 5; }
      else if (tags[i].type === 'positive') { baseScore += 2.2; }
    }

    var overallScore = Math.round(clamp(baseScore - penalty, 12, 100));
    var canCertify = blockers === 0;

    return {
      testedAt: new Date().toISOString(),
      overallScore: overallScore,
      canCertify: canCertify,
      blockersCount: blockers,
      thermal: thermal,
      bend: bend,
      battery: battery,
      optics: optics,
      tags: tags,
      bomCost: metrics.totalBomCost,
      weightG: metrics.estTotalWeightG,
      spaceUsagePct: metrics.spaceUsagePct
    };
  }

  PW.LabTests = {
    runThermalTest: runThermalTest,
    runBendTest: runBendTest,
    runBatteryTest: runBatteryTest,
    runOpticsTest: runOpticsTest,
    runAllTests: runAllTests
  };
})(window.PW = window.PW || {});
