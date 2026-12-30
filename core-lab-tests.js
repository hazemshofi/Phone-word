/* =========================================================
   محرك مختبر الاختبارات الشامل (Batch 16A: 6 اختبارات + اختبار المفصلة والطي السابع)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }
  function round1(n) { return Math.round(n * 10) / 10; }

  function runThermalTest(project, metrics) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var soc = PW.Components.getSoC(hw.socId);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var back = PW.DesignParts.getBackMat(project.design.backMaterial);
    var frame = PW.DesignParts.getFrameMat(project.design.frameMaterial);

    var matThermalK = frame.thermalK * 0.45 + back.thermalK * 0.55;
    var minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45];
    var socTemps = [], skinTemps = [], perfCurve = [];

    var ambientC = 25.0;
    var targetSocC = metrics.socPeakTempC;
    var targetSkinC = metrics.skinTempC;
    var finalStab = metrics.stabilityPct;
    var heatRate = 0.085 + (1 - matThermalK) * 0.04;

    for (var i = 0; i < minutes.length; i++) {
      var m = minutes[i];
      var progress = 1 - Math.exp(-heatRate * m);
      var socC = ambientC + 10 + (targetSocC - (ambientC + 10)) * progress;
      var skinDelay = 1 - Math.exp(-(0.055 + matThermalK * 0.045) * m);
      var skinC = ambientC + 4 + (targetSkinC - (ambientC + 4)) * skinDelay;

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
    var diagnosis = 'نظام التبريد «' + cooling.name + '» مع خامة «' + back.name + '» يشتّت ' + metrics.qDissW + 'W مقابل توليد ' + metrics.qGenW + 'W.';

    if (finalStab < 72 || targetSocC >= 86) {
      verdict = 'fail';
      verdictLabel = 'اختناق حراري حاد (فرن)';
      diagnosis = 'المعالج «' + soc.name + '» يولّد ' + metrics.qGenW + 'W تفوق قدرة التشتيت (' + metrics.qDissW + 'W)؛ يهبط الأداء إلى ' + finalStab + '% خلال 15 دقيقة.';
    } else if (finalStab < 86 || targetSkinC >= 45.5) {
      verdict = 'warn';
      verdictLabel = 'دفء ملحوظ واختناق طفيف';
      diagnosis = 'يحافظ الهاتف على ' + finalStab + '% من أدائه لكن حرارة الظهر تصل إلى ' + targetSkinC + '°C.';
    }

    var materialInsight = back.id === 'aluminum_back'
      ? 'الظهر المعدني يطرد الحرارة للخارج بكفاءة فيحمي المعالج، لكنه يُشعر اليد بدفء أسرع (' + targetSkinC + '°C).'
      : ((back.id === 'plastic' || back.id === 'vegan_leather')
          ? 'خامة «' + back.name + '» عازلة للحرارة؛ يبدو الظهر أبرد باليد لكن الحرارة تنحبس داخل المعالج (' + targetSocC + '°C).'
          : 'توازن جيد بين حرارة الشريحة (' + targetSocC + '°C) وحرارة الظهر الملامس لليد (' + targetSkinC + '°C).');

    return {
      minutes: minutes, socTemps: socTemps, skinTemps: skinTemps, perfCurve: perfCurve,
      peakSocC: targetSocC, peakSkinC: targetSkinC, finalStabilityPct: finalStab,
      qGenW: metrics.qGenW, qDissW: metrics.qDissW,
      verdict: verdict, verdictLabel: verdictLabel, diagnosis: diagnosis, materialInsight: materialInsight
    };
  }

  function runBendTest(project, metrics) {
    var d = project.design;
    var frame = PW.DesignParts.getFrameMat(d.frameMaterial);
    var rig = metrics.rigidityScore;
    var maxForceN = Math.round(160 + rig * 5.2);
    var flexMm = round1(clamp(9.2 - rig * 0.082, 0.7, 8.5));

    var verdict = 'pass';
    var verdictLabel = 'صلابة هيكلية ممتازة';
    var advice = 'اجتاز الهاتف ضغطاً حتى ' + maxForceN + ' نيوتن بمرونة آمنة (' + flexMm + ' مم).';

    if (rig < 52) {
      verdict = 'fail';
      verdictLabel = 'انكسار فوري في اختبار الانحناء!';
      advice = 'تحذير BEND_SNAP: سمك ' + d.thicknessMm.toFixed(1) + ' مم مع إطار «' + frame.name + '» ينكسر عند ' + maxForceN + 'N!';
    } else if (rig < 68) {
      verdict = 'warn';
      verdictLabel = 'انثناء ملحوظ (على الحافة)';
      advice = 'صمد بصعوبة عند ' + maxForceN + 'N مع انثناء ' + flexMm + ' مم؛ زيادة السمك قليلاً ستجعله أكثر أماناً.';
    } else if (rig >= 90) {
      verdictLabel = 'متانة دبابة (Tank Build)';
      advice = 'صلابة خارقة (' + maxForceN + 'N)! سيحصد الهاتف إشادة واسعة في قنوات التفكيك.';
    }

    return {
      rigidityScore: rig, maxForceN: maxForceN, flexMm: flexMm,
      frameName: frame.name, thicknessMm: d.thicknessMm,
      verdict: verdict, verdictLabel: verdictLabel, advice: advice
    };
  }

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
    var note = 'بطارية ' + hw.batteryMah + 'mAh بكيمياء «' + chem.name + '» تمنح ' + sotDaily + ' ساعة شاشة يومياً.';

    if (hw.wirelessCharging && !metrics.wirelessSupported) {
      verdict = 'fail'; verdictLabel = 'فشل الشحن اللاسلكي (ظهر معدني)';
      note = 'المعدن يحجب المجال المغناطيسي؛ أوقف الشحن اللاسلكي أو غيّر خامة الظهر.';
    } else if (sotDaily < 5.8) {
      verdict = 'fail'; verdictLabel = 'استنزاف بطارية سريع';
      note = 'الهاتف يصمد ' + sotDaily + ' ساعة فقط بسبب استهلاك «' + disp.name + '»؛ ارفع البطارية أو خفف واجهة النظام.';
    } else if (sotDaily < 7.2) {
      verdict = 'warn'; verdictLabel = 'بطارية متوسطة (يوم واحد بصعوبة)';
      note = 'أداء مقبول (' + sotDaily + ' ساعة) لكن المستخدم الثقيل سيحتاج للشاحن قبل المساء.';
    }

    return {
      batteryMah: hw.batteryMah, chemName: chem.name, chargingName: chg.name, watts: chg.watts,
      sotDaily: sotDaily, sotVideo: sotVideo, sotGaming: sotGaming,
      charge50Min: charge50Min, charge100Min: charge100Min, chargeTempC: chargeTempC,
      enduranceScore: metrics.enduranceScore, verdict: verdict, verdictLabel: verdictLabel, note: note
    };
  }

  function runOpticsTest(project, metrics) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var auxCam = PW.Components.getAuxCamera(hw.auxCamId);
    var soc = PW.Components.getSoC(hw.socId);
    var island = PW.DesignParts.getCameraIsland(project.design.cameraIsland);

    var lightIntake = mainCam.sensorAreaMm2 / (mainCam.apertureF * mainCam.apertureF);
    var daylightScore = Math.round(clamp(metrics.cameraScore * 1.04, 24, 100));
    var nightBoost = metrics.camNightSoftwareBoost || 0;
    var nightScore = Math.round(clamp((Math.log(1 + lightIntake) / Math.log(1 + 46)) * 74 + (mainCam.ois ? 12 : -8) + soc.ispScore * 0.12 + nightBoost * 0.72, 16, 100));
    var zoomScore = Math.round(clamp(32 + auxCam.bonusScore * 2.5 + (mainCam.mp >= 108 ? 10 : 0), 22, 100));

    var wobbleFree = (island.id === 'visor_bar' || metrics.bumpMm <= 1.2);
    var wobbleText = wobbleFree
      ? 'ثبات تام على الطاولة بلا اهتزاز'
      : (metrics.bumpMm >= 3.5 ? 'اهتزاز مزعج على الطاولة (بروز +' + metrics.bumpMm + ' مم)' : 'اهتزاز خفيف مقبول (بروز +' + metrics.bumpMm + ' مم)');

    var verdict = 'pass';
    var verdictLabel = 'بصريات قوية ومتوازنة';
    var note = 'حساس «' + mainCam.name + '» مع معالجة الصور (+' + nightBoost + ' ليلي) يحقق ' + nightScore + '/100 ليلاً.';

    if (metrics.softwareCameraRescue && nightScore >= 72) {
      verdictLabel = 'إنقاذ برمجي مذهل للكاميرا!';
      note = 'خوارزميات المعالجة الليلية أنقذت الحساس المتوسط ورفعت التصوير الليلي إلى ' + nightScore + '/100!';
    } else if (mainCam.marketingTrap && nightBoost < 15) {
      verdict = 'warn'; verdictLabel = 'فخ ميجابكسل (ضعف ليلي)';
      note = 'رقم ' + mainCam.mp + 'MP يجذب المبتدئين لكن غياب OIS يخفض الليلي إلى ' + nightScore + '/100.';
    } else if (nightScore < 48) {
      verdict = 'warn'; verdictLabel = 'تصوير ليلي متواضع';
      note = 'استقبال الضوء محدود؛ مناسب للفئة الاقتصادية فقط.';
    } else if (nightScore >= 85) {
      verdictLabel = 'ملك التصوير الليلي (Night King)';
    }

    return {
      cameraScore: metrics.cameraScore, daylightScore: daylightScore, nightScore: nightScore, zoomScore: zoomScore,
      bumpMm: metrics.bumpMm, ois: mainCam.ois, mainCamName: mainCam.name, auxCamName: auxCam.name,
      wobbleFree: wobbleFree, wobbleText: wobbleText, marketingTrap: Boolean(mainCam.marketingTrap && nightBoost < 15),
      verdict: verdict, verdictLabel: verdictLabel, note: note
    };
  }

  function runSoftwareTest(project, metrics) {
    var verdict = 'pass';
    var verdictLabel = 'نظام سلس وخالٍ من الأعطال';
    var note = 'واجهة «' + metrics.osName + '» تحقق سلاسة ' + metrics.uxScore + '/100 مع ' + metrics.freeRamGb + 'GB رام حرة ودعم ' + metrics.updateYears + ' سنوات.';

    if (metrics.bugRiskPct >= 28) {
      verdict = 'fail'; verdictLabel = 'أخطاء برمجية قاتلة (' + metrics.bugRiskPct + '%)';
      note = 'التسرع في QA ترك أعطالاً خطيرة ستضرب المراجعات (أو ستضطر لإطلاق تحديث OTA عاجل بعد البيع)!';
    } else if (metrics.freeRamGb < 2.2 || metrics.osProfileId === 'ad_heavy_ui') {
      verdict = 'warn'; verdictLabel = metrics.osProfileId === 'ad_heavy_ui' ? 'إعلانات وتثقيل للواجهة' : 'ضغط على الذاكرة العشوائية';
      note = metrics.osProfileId === 'ad_heavy_ui'
        ? 'الإعلانات المدمجة توفّر التكلفة لكنها تنفّر المستخدمين وتخفض السلاسة إلى ' + metrics.uxScore + '/100.'
        : 'الرام المتبقية للتطبيقات (' + metrics.freeRamGb + 'GB) ضيقة؛ رقّ الرام أو اختر واجهة أخف.';
    }

    return {
      osName: metrics.osName, uxScore: metrics.uxScore, bugRiskPct: metrics.bugRiskPct,
      freeRamGb: metrics.freeRamGb, ramFootprintGb: metrics.ramFootprintGb, updateYears: metrics.updateYears,
      verdict: verdict, verdictLabel: verdictLabel, note: note
    };
  }

  function runAudioHapticsTest(project, metrics) {
    var au = PW.Physics.normalizeAudio(project.audio);
    var sp = PW.AudioParts.getSpeaker(au.speakerId);
    var ch = PW.AudioParts.getChamber(au.chamberId);
    var hp = PW.AudioParts.getHaptic(au.hapticId);

    var verdict = 'pass';
    var verdictLabel = 'صوتيات واهتزاز متقنان';
    var note = 'نظام «' + sp.name + '» مع «' + ch.name + '» يعطي علوّاً ' + metrics.loudnessDb + ' dB وعمق Bass ' + metrics.bassDepthScore + '/100، واستجابة اهتزاز ' + hp.responseMs + 'ms.';

    if (metrics.audioScore < 45) {
      verdict = 'fail'; verdictLabel = 'صوت حاد وضعيف (Tinny Audio)';
      note = 'السماعة الأحادية أو حجرة الرنين المصغّرة تجعل الصوت باهتاً ومشوشاً! وسّع حجرة الرنين أو انتقل للستيريو.';
    } else if (hp.isCheapBuzzer && metrics.totalBomCost >= 220) {
      verdict = 'warn'; verdictLabel = 'محرك اهتزاز رخيص لا يليق بالهاتف';
      note = 'الصوت جيد (' + metrics.audioScore + '/100) لكن محرك ERM البطيء (' + hp.responseMs + 'ms) يفسد الإحساس اليومي.';
    } else if (metrics.audioScore >= 86 && metrics.hapticsScore >= 88) {
      verdictLabel = 'تجربة سينمائية ولمسية خارقة!';
      note = 'مزيج مذهل من الصوت المحيطي (' + metrics.loudnessDb + ' dB) واهتزاز خطي فوري (' + hp.responseMs + 'ms)!';
    }

    return {
      speakerName: sp.name, chamberName: ch.name, hapticName: hp.name,
      audioScore: metrics.audioScore, bassDepthScore: metrics.bassDepthScore, loudnessDb: metrics.loudnessDb,
      micScore: metrics.micScore, hapticsScore: metrics.hapticsScore, hapticResponseMs: hp.responseMs,
      hasHeadphoneJack: au.headphoneJack, hasAcousticaSeal: metrics.hasAcousticaSeal,
      verdict: verdict, verdictLabel: verdictLabel, note: note
    };
  }

  /* ---------------------------------------------------------
     7. اختبار المفصلة والتجعد والطي المتكرر (NEW IN BATCH 16A)
     --------------------------------------------------------- */
  function runFoldableTest(project, metrics) {
    if (!metrics.isFoldable || !PW.FoldablesData) return null;
    var fl = PW.Physics.normalizeFoldable(project.foldable);
    var hinge = PW.FoldablesData.getHinge(fl.hingeId);
    var utg = PW.FoldablesData.getUtg(fl.utgId);
    var cover = PW.FoldablesData.getCoverDisplay(fl.coverDisplayId);

    var verdict = 'pass';
    var verdictLabel = 'مفصلة متقنة وتجعد شبه مخفي';
    var note = 'صمدت مفصلة «' + hinge.name + '» مع «' + utg.name + '» حتى ' + metrics.foldCyclesK + ' ألف طية مع درجة إخفاء تجعد ' + metrics.creaseScore + '/100.';

    if (metrics.creaseScore < 55 || metrics.hingeDurabilityScore < 55) {
      verdict = 'fail';
      verdictLabel = 'تجعد فاضح أو مفصلة هشة!';
      note = 'تحذير CREASE_GATE: يظهر خط طي عميق بالمنتصف (' + metrics.creaseScore + '/100) مع عمر ' + metrics.foldCyclesK + 'K طية فقط؛ رقّ المفصلة أو زجاج UTG!';
    } else if (hinge.gapMm > 0 || metrics.creaseScore < 75) {
      verdict = 'warn';
      verdictLabel = 'فجوة طي أو تجعد ملحوظ';
      note = hinge.gapMm > 0
        ? 'تترك المفصلة فجوة ' + hinge.gapMm + ' مم عند الإغلاق مما يسمح بدخول الغبار؛ مفصلة قطرة الماء ستلغيها.'
        : 'متانة جيدة (' + metrics.foldCyclesK + 'K طية) مع تجعد خفيف ملموس تحت الإصبع.';
    } else if (metrics.creaseScore >= 88 && metrics.foldCyclesK >= 400) {
      verdictLabel = 'معجزة طي بلا تجعد (Zero-Crease)!';
      note = 'إغلاق صفري الفجوة ومتانة خارقة (' + metrics.foldCyclesK + 'K طية) مع شاشة غلاف ' + metrics.coverScreenInches + '"!';
    }

    return {
      formFactor: metrics.formFactor,
      formFactorName: metrics.formFactorName,
      hingeName: hinge.name,
      utgName: utg.name,
      coverName: cover.name,
      foldCyclesK: metrics.foldCyclesK,
      creaseScore: metrics.creaseScore,
      hingeDurabilityScore: metrics.hingeDurabilityScore,
      hingeGapMm: hinge.gapMm,
      foldedThicknessMm: metrics.foldedThicknessMm,
      unfoldedThicknessMm: metrics.unfoldedThicknessMm,
      innerScreenInches: metrics.screenInches,
      coverScreenInches: metrics.coverScreenInches,
      verdict: verdict,
      verdictLabel: verdictLabel,
      note: note
    };
  }

  function extractPhysicsTags(project, metrics, tests) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var d = project.design;
    var soc = PW.Components.getSoC(hw.socId);
    var disp = PW.Components.getDisplay(hw.displayId);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var island = PW.DesignParts.getCameraIsland(d.cameraIsland);

    var tags = [];

    for (var c = 0; c < metrics.conflicts.length; c++) {
      tags.push({ code: metrics.conflicts[c].code, type: 'blocker', label: 'عائق إنتاج: ' + metrics.conflicts[c].code, detail: metrics.conflicts[c].text });
    }

    // وسوم سلبية
    if (tests.thermal.finalStabilityPct < 72) tags.push({ code: 'THROTTLE_OVEN', type: 'negative', label: 'فرن حراري (THROTTLE_OVEN)', detail: 'اختناق حراري يخفض الأداء إلى ' + tests.thermal.finalStabilityPct + '%.' });
    if (tests.bend.rigidityScore < 52) tags.push({ code: 'BEND_SNAP', type: 'negative', label: 'خطر انكسار (BEND_SNAP)', detail: 'ينكسر الهاتف في اختبار الانحناء عند ' + tests.bend.maxForceN + 'N.' });
    if (metrics.bugRiskPct >= 28) tags.push({ code: 'BUGGY_LAUNCH', type: 'negative', label: 'أخطاء برمجية (BUGGY_LAUNCH)', detail: 'نسبة الأعطال ' + metrics.bugRiskPct + '%؛ يحتاج QA أعلى أو تحديث OTA!' });
    if (metrics.osProfileId === 'ad_heavy_ui') tags.push({ code: 'BLOATWARE_DRAG', type: 'negative', label: 'إعلانات وثقل نظام (BLOATWARE_DRAG)', detail: 'الواجهة الإعلانية تضعف السلاسة وتُغضب شريحة الفخامة.' });
    if (metrics.freeRamGb < 2.2) tags.push({ code: 'RAM_CHOKE', type: 'negative', label: 'اختناق رام (RAM_CHOKE)', detail: 'يتبقى ' + metrics.freeRamGb + 'GB فقط للتطبيقات.' });
    if (metrics.audioScore < 45) tags.push({ code: 'TINNY_AUDIO', type: 'negative', label: 'صوت باهت وحاد (TINNY_AUDIO)', detail: 'جودة السماعة وحجرة الرنين (' + metrics.audioScore + '/100) ضعيفة جداً.' });
    if (metrics.isCheapBuzzer && metrics.totalBomCost >= 220) tags.push({ code: 'CHEAP_BUZZER', type: 'negative', label: 'اهتزاز رخيص (CHEAP_BUZZER)', detail: 'محرك ERM يقلل من هيبة الهاتف في الاستخدام اليومي.' });
    if ((soc.tier === 'flagship' && disp.type === 'LCD') || (soc.tier === 'budget' && mainCam.id === 'solaris_1inch')) tags.push({ code: 'SPEC_MISMATCH', type: 'negative', label: 'توليفة غير متوازنة (SPEC_MISMATCH)', detail: 'تفاوت حاد بين فئة المعالج وبقية القطع.' });
    if (metrics.bumpMm >= 3.5 && island.id !== 'visor_bar') tags.push({ code: 'WOBBLE_BUMP', type: 'negative', label: 'بروز مهتز (WOBBLE_BUMP)', detail: 'بروز الكاميرا +' + metrics.bumpMm + ' مم يسبب اهتزازاً وثقلاً علوياً.' });
    if (tests.battery.sotDaily < 5.8) tags.push({ code: 'BATTERY_DRAIN', type: 'negative', label: 'استنزاف سريع (BATTERY_DRAIN)', detail: 'عمر الشاشة اليومي ' + tests.battery.sotDaily + ' ساعة فقط.' });
    if (tests.optics.marketingTrap) tags.push({ code: 'MP_TRAP', type: 'negative', label: 'فخ الميجابكسل (MP_TRAP)', detail: 'ميجابكسل مرتفع على حساس متوسط بلا OIS.' });
    if (metrics.estTotalWeightG >= (metrics.formFactor === 'fold' ? 275 : 235)) tags.push({ code: 'HEAVY_BRICK', type: 'negative', label: 'وزن ثقيل (HEAVY_BRICK)', detail: 'الوزن ' + metrics.estTotalWeightG + ' غرام يرهق اليد.' });

    // وسوم القابل للطي السلبية (Batch 16A)
    if (metrics.isFoldable && metrics.creaseScore < 55) tags.push({ code: 'CREASE_GATE', type: 'negative', label: 'تجعد فاضح (CREASE_GATE)', detail: 'خط طي عميق بالمنتصف (' + metrics.creaseScore + '/100) يفسد تجربة الشاشة المرنة.' });
    if (metrics.isFoldable && metrics.hingeDurabilityScore < 58) tags.push({ code: 'HINGE_FRAGILE', type: 'negative', label: 'مفصلة هشة (HINGE_FRAGILE)', detail: 'تصمد ' + metrics.foldCyclesK + 'K طية فقط؛ عرضة للأعطال المبكرة.' });
    if (metrics.isFoldable && metrics.hingeGapMm > 0) tags.push({ code: 'FOLD_GAP', type: 'negative', label: 'فجوة عند الطي (FOLD_GAP)', detail: 'فراغ ' + metrics.hingeGapMm + ' مم بين نصفي الشاشة يسمح بدخول الغبار.' });

    // وسوم إيجابية
    if (metrics.isCustomSoC) tags.push({ code: 'CUSTOM_SILICON', type: 'positive', label: 'سيليكون خاص (CUSTOM_SILICON)', detail: 'يعمل بمعالج شركتك «' + metrics.customSoCName + '» بتكامل بطارية وسلاسة فريد!' });
    if (tests.thermal.finalStabilityPct >= 92 && (soc.tier === 'flagship' || soc.tier === 'upper_mid')) tags.push({ code: 'ICE_COOL', type: 'positive', label: 'ثبات جليدي (ICE_COOL)', detail: 'أداء رائد بثبات ' + tests.thermal.finalStabilityPct + '% بلا اختناق!' });
    if (!metrics.isFoldable && d.thicknessMm <= 8.2 && hw.batteryMah >= 5800) tags.push({ code: 'SLIM_BATTERY_MAGIC', type: 'positive', label: 'معجزة نحافة وبطارية (SLIM_BATTERY_MAGIC)', detail: hw.batteryMah + 'mAh داخل هيكل بسُمك ' + d.thicknessMm.toFixed(1) + ' مم!' });
    if (metrics.uxScore >= 88 && metrics.bugRiskPct <= 10) tags.push({ code: 'SILKY_OS', type: 'positive', label: 'نظام حريري (SILKY_OS)', detail: 'سلاسة ' + metrics.uxScore + '/100 وخلوّ شبه تام من الأخطاء.' });
    if (metrics.audioScore >= 86 && metrics.bassDepthScore >= 78) tags.push({ code: 'CINEMA_SOUND', type: 'positive', label: 'صوت سينمائي (CINEMA_SOUND)', detail: 'ستيريو قوي (' + metrics.loudnessDb + ' dB) مع Bass عميق!' });
    if (metrics.hapticsScore >= 90) tags.push({ code: 'TACTILE_BLISS', type: 'positive', label: 'اهتزاز خطي فائق (TACTILE_BLISS)', detail: 'استجابة فورية (' + metrics.hapticResponseMs + 'ms) ترفع متعة اللمس واللعب.' });
    if (metrics.micScore >= 90) tags.push({ code: 'STUDIO_MICS', type: 'positive', label: 'ميكروفونات استوديو (STUDIO_MICS)', detail: 'تسجيل صوتي احترافي وعزل ضوضاء فائق لصنّاع المحتوى.' });
    if (metrics.hasHeadphoneJack) tags.push({ code: 'HEADPHONE_JACK_HERO', type: 'positive', label: 'منفذ سماعات 3.5mm (HEADPHONE_JACK_HERO)', detail: 'ميزة محبوبة جداً لعشاق الألعاب والصوت السلكي!' });
    if (metrics.softwareCameraRescue && tests.optics.nightScore >= 72) tags.push({ code: 'SOFTWARE_RESCUE', type: 'positive', label: 'إنقاذ برمجي للكاميرا (SOFTWARE_RESCUE)', detail: 'خوارزميات السوفتوير رفعت حساساً متوسطاً إلى ' + tests.optics.nightScore + '/100 ليلاً!' });
    if (tests.bend.rigidityScore >= 90) tags.push({ code: 'TANK_BUILD', type: 'positive', label: 'صلابة فولاذية (TANK_BUILD)', detail: 'يتحمل ضغط ' + tests.bend.maxForceN + ' نيوتن بثبات مذهل.' });
    if (tests.optics.nightScore >= 85) tags.push({ code: 'NIGHT_KING', type: 'positive', label: 'ملك التصوير الليلي (NIGHT_KING)', detail: 'تفوق بصري ليلي بدرجة ' + tests.optics.nightScore + '/100.' });
    if (tests.optics.wobbleFree) tags.push({ code: 'ZERO_WOBBLE', type: 'positive', label: 'ثبات كامل (ZERO_WOBBLE)', detail: 'لا يهتز الهاتف أبداً عند وضعه على الطاولة.' });
    if (metrics.ergonomicsScore >= 85 && metrics.estTotalWeightG <= 185) tags.push({ code: 'FEATHER_COMFORT', type: 'positive', label: 'راحة ريشية (FEATHER_COMFORT)', detail: 'وزن خفيف (' + metrics.estTotalWeightG + 'g) ومسكة مريحة بيد واحدة.' });

    // وسوم القابل للطي الإيجابية (Batch 16A)
    if (metrics.isFoldable && metrics.creaseScore >= 88 && metrics.hingeGapMm === 0) tags.push({ code: 'INVISIBLE_CREASE', type: 'positive', label: 'شاشة بلا تجعد (INVISIBLE_CREASE)', detail: 'إغلاق صفري الفجوة مع إخفاء مذهل لخط الطي (' + metrics.creaseScore + '/100)!' });
    if (metrics.isFoldable && metrics.foldCyclesK >= 450) tags.push({ code: 'IRON_HINGE', type: 'positive', label: 'مفصلة فولاذية (IRON_HINGE)', detail: 'صمود خارق حتى ' + metrics.foldCyclesK + 'K طية متواصلة!' });
    if (metrics.formFactor === 'flip' && metrics.ergonomicsScore >= 82) tags.push({ code: 'POCKET_FLIP_GEM', type: 'positive', label: 'جوهرة الجيب (POCKET_FLIP_GEM)', detail: 'تصميم صدفي فائق الأناقة والراحة داخل الجيب.' });
    if (metrics.formFactor === 'fold' && metrics.screenInches >= 7.5 && metrics.uxScore >= 80) tags.push({ code: 'TABLET_POWERHOUSE', type: 'positive', label: 'لوحي الجيب الخارق (TABLET_POWERHOUSE)', detail: 'شاشة داخلية ' + metrics.screenInches + '" لتعدد المهام والألعاب الاحترافية!' });

    return tags;
  }

  function runAllTests(project, specialtyId, eraLevel) {
    var metrics = PW.Physics.evaluateFullPhone(project, specialtyId, eraLevel);
    var thermal = runThermalTest(project, metrics);
    var bend = runBendTest(project, metrics);
    var battery = runBatteryTest(project, metrics);
    var optics = runOpticsTest(project, metrics);
    var software = runSoftwareTest(project, metrics);
    var audio = runAudioHapticsTest(project, metrics);
    var foldable = runFoldableTest(project, metrics);

    var tests = { thermal: thermal, bend: bend, battery: battery, optics: optics, software: software, audio: audio, foldable: foldable };
    var tags = extractPhysicsTags(project, metrics, tests);

    var baseScore = (
      metrics.sustainedPerfScore * 0.18 +
      metrics.enduranceScore * 0.16 +
      metrics.cameraScore * 0.15 +
      metrics.uxScore * 0.14 +
      metrics.audioHapticsScore * 0.12 +
      metrics.displayScore * 0.11 +
      metrics.rigidityScore * 0.07 +
      metrics.ergonomicsScore * 0.07
    );

    if (metrics.isFoldable && foldable) {
      baseScore = baseScore * 0.86 + (metrics.creaseScore * 0.55 + metrics.hingeDurabilityScore * 0.45) * 0.14;
    }

    var penalty = 0;
    var blockers = 0;
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].type === 'blocker') { penalty += 22; blockers += 1; }
      else if (tags[i].code === 'BEND_SNAP' || tags[i].code === 'THROTTLE_OVEN' || tags[i].code === 'BUGGY_LAUNCH' || tags[i].code === 'CREASE_GATE') { penalty += 12; }
      else if (tags[i].type === 'negative') { penalty += 4.5; }
      else if (tags[i].type === 'positive') { baseScore += 1.8; }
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
      software: software,
      audio: audio,
      foldable: foldable,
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
    runSoftwareTest: runSoftwareTest,
    runAudioHapticsTest: runAudioHapticsTest,
    runFoldableTest: runFoldableTest,
    runAllTests: runAllTests
  };
})(window.PW = window.PW || {});
