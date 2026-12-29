/* =========================================================
   محرك الفيزياء الهندسية V2 (Batch 3)
   يربط التصميم الخارجي بالقطع الداخلية: الحجم الصافي، البطارية،
   الاختناق الحراري، بروز الكاميرا الفعلي، وساعات تشغيل الشاشة
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function evaluateFullPhone(design, hardware, specialtyId) {
    var d = design || {};
    var hw = hardware || {};

    var L = clamp(Number(d.lengthMm) || 161, 135, 175);
    var W = clamp(Number(d.widthMm) || 75.2, 64, 82);
    var T = clamp(Number(d.thicknessMm) || 8.2, 5.8, 11.5);

    var edge = PW.DesignParts.getEdge(d.edgeProfile);
    var frame = PW.DesignParts.getFrameMat(d.frameMaterial);
    var back = PW.DesignParts.getBackMat(d.backMaterial);
    var island = PW.DesignParts.getCameraIsland(d.cameraIsland);
    var bezel = PW.DesignParts.getBezel(d.bezelProfile);
    var cutout = PW.DesignParts.getFrontCutout(d.frontCutout);

    var soc = PW.Components.getSoC(hw.socId);
    var mem = PW.Components.getMemory(hw.memoryId);
    var display = PW.Components.getDisplay(hw.displayId);
    var mainCam = PW.Components.getMainCam(hw.mainCamId);
    var secCam = PW.Components.getSecCam(hw.secCamId);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var batChem = PW.Components.getBatteryChem(hw.batteryChemId);
    var charging = PW.Components.getCharging(hw.chargingId);
    var wireless = PW.Components.getWireless(hw.wirelessId);
    var ipRating = PW.Components.getIpRating(hw.ipRatingId);
    var targetBatMah = clamp(Number(hw.batteryMah) || 5000, 2800, 8000);

    // 1. الحجم الخارجي والحجم الداخلي الصافي (سمك الشاشة الفعلي يؤثر مباشرة!)
    var extVolCm3 = (L * W * T * edge.kShape) / 1000;
    var innerL = Math.max(80, L - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerW = Math.max(40, W - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerT = Math.max(1.8, T - display.thicknessMm - back.thicknessMm);
    var layoutEfficiency = 0.87;
    var usableVolCm3 = Math.max(10, ((innerL * innerW * innerT * edge.kShape) / 1000) * layoutEfficiency);

    // 2. تفصيل استهلاك الحجم الداخلي للقطع بالـ cm³
    var boardVolCm3 = 8.8; // اللوحة الأم، المودم، منفذ USB-C، الأسلاك، السماعة الافتراضية
    var socVolCm3 = soc.volumeCm3 + mem.volumeCm3;
    var camVolCm3 = mainCam.volumeCm3 + secCam.volumeCm3 + island.volumeCm3 * 0.30;
    var coolVolCm3 = cooling.volumeCm3;
    var batVolCm3 = (targetBatMah / batChem.densityMahPerCm3) * charging.volumeFactor;
    var extraVolCm3 = wireless.volumeCm3 + ipRating.volumeCm3;

    var usedVolCm3 = boardVolCm3 + socVolCm3 + camVolCm3 + coolVolCm3 + batVolCm3 + extraVolCm3;
    var freeVolCm3 = usableVolCm3 - usedVolCm3;
    var volumeFillPct = (usedVolCm3 / usableVolCm3) * 100;
    var isOvercrowded = usedVolCm3 > usableVolCm3 + 0.05;

    // أقصى بطارية تسع فعلياً في المساحة المتبقية بعد وضع باقي القطع
    var nonBatVol = boardVolCm3 + socVolCm3 + camVolCm3 + coolVolCm3 + extraVolCm3;
    var availForBatCm3 = Math.max(0, usableVolCm3 - nonBatVol);
    var maxFitBatteryMah = Math.floor(((availForBatCm3 / charging.volumeFactor) * batChem.densityMahPerCm3) / 100) * 100;
    maxFitBatteryMah = clamp(maxFitBatteryMah, 0, 8000);

    // 3. حساب الوزن الحقيقي من كل قطعة
    var perimeterMm = 2 * (L + W);
    var frameMetalVolCm3 = (perimeterMm * frame.wallMm * T * 0.62) / 1000;
    var backVolCm3 = (L * W * back.thicknessMm * 0.92) / 1000;
    var frameWeightG = frameMetalVolCm3 * frame.density;
    var backWeightG = backVolCm3 * back.density;
    var batWeightG = (targetBatMah / 1000) * batChem.weightPer1000MahG;
    var boardAndMiscG = 28;
    var totalWeightG = Math.round(
      frameWeightG + backWeightG + display.weightG + boardAndMiscG +
      soc.weightG + mem.weightG + mainCam.weightG + secCam.weightG +
      cooling.weightG + batWeightG + wireless.weightG
    );

    // 4. بروز الكاميرا الحقيقي من عمق الحساس والعدسة الفعلية
    var opticsDepthMm = Math.max(mainCam.depthMm, secCam.depthMm);
    var bumpMm = Math.max(0, Number((opticsDepthMm - (T - display.thicknessMm)).toFixed(1)));

    // 5. معادلة الحرارة والتبريد والاختناق الحراري (Thermals)
    var qGen = soc.peakPowerW * (1 - soc.nodeEff * 0.45);
    var surfaceAreaFactor = clamp((L * W) / 12000, 0.84, 1.24);
    var shellDissW = surfaceAreaFactor * (frame.thermalK * 2.0 + back.thermalK * 2.5);
    var specThermalBonus = specialtyId === 'hardware' ? 0.55 : 0;
    var qDiss = cooling.dissW + shellDissW + specThermalBonus;
    var thermalRatio = qDiss / Math.max(1.5, qGen);
    var thermalStabilityPct = Math.round(clamp(
      thermalRatio >= 1.0
        ? 92 + Math.min(8, (thermalRatio - 1.0) * 16)
        : 36 + thermalRatio * 56,
      32, 100
    ));
    // حرارة الظهر التقديرية تحت الضغط بالدرجة المئوية
    var peakSurfaceTempC = Number(clamp(34 + (qGen / Math.max(2.5, qDiss)) * 10.5 - (back.thermalK < 0.35 ? 1.5 : 0), 33, 55).toFixed(1));

    // 6. معادلة عمر البطارية وساعات تشغيل الشاشة (SoT)
    var batteryWh = (targetBatMah * 3.85) / 1000;
    var avgSystemPowerW = display.avgPowerW + soc.avgPowerW + mem.powerW + 0.48;
    var sotHours = Number(clamp(batteryWh / avgSystemPowerW, 2.5, 22.0).toFixed(1));
    var batteryScore = Math.round(clamp((sotHours / 11.5) * 72 + charging.score * 0.28, 20, 100));

    // 7. الأداء الخام والمستقر + التصوير الحقيقي + الشاشة
    var peakPerfScore = Math.round(clamp(soc.perfScore + mem.perfBonus * 0.65, 20, 100));
    var sustainedPerfScore = Math.round(clamp(peakPerfScore * (thermalStabilityPct / 100), 15, 100));

    var oisFactor = mainCam.hasOis ? 1.06 : 0.90;
    var rawPhoto = (mainCam.lightScore * oisFactor) * 0.60 + soc.ispScore * 0.25 + secCam.versatilityBonus * 0.65;
    var cameraScore = Math.round(clamp(rawPhoto, 18, 100));
    var displayScore = display.qualityScore;

    // 8. المتانة والانحناء وراحة المسكة وجاذبية التصميم
    var rawRigidity = frame.rigidity * (T * T) * 1.32;
    if (back.id === 'aluminum_back' || back.id === 'ceramic') rawRigidity += 6;
    if (L > 166) rawRigidity -= (L - 166) * 1.2;
    var rigidityScore = Math.round(clamp(rawRigidity, 15, 100));

    var thermalConductScore = Math.round(clamp((frame.thermalK * 0.45 + back.thermalK * 0.55) * 100 * surfaceAreaFactor, 18, 100));
    if (specialtyId === 'hardware') thermalConductScore = Math.min(100, thermalConductScore + 4);

    var ergo = 86 + edge.ergoBonus;
    if (W > 75) ergo -= (W - 75) * 2.8;
    if (W < 70) ergo += 4;
    if (totalWeightG > 205) ergo -= (totalWeightG - 205) * 0.45;
    if (T > 9.2) ergo -= (T - 9.2) * 3.5;
    if (bumpMm > 3.2 && island.id !== 'visor_bar') ergo -= (bumpMm - 3.2) * 4.0;
    if (edge.id === 'flat' && totalWeightG > 220) ergo -= 5;
    if (specialtyId === 'design') ergo += 4;
    var ergonomicsScore = Math.round(clamp(ergo, 20, 100));

    var screenW = W - 2 * (frame.wallMm + bezel.bezelMm);
    var screenL = L - 2 * (frame.wallMm + bezel.bezelMm);
    var screenInches = Number((Math.sqrt(screenW * screenW + screenL * screenL) / 25.4).toFixed(2));
    var screenRatio = Number(clamp(((screenW * screenL) / (L * W)) * 100 + cutout.screenRatioBonus, 78, 95.5).toFixed(1));

    var designAppeal = Math.round(clamp(
      frame.prestige * 0.35 + back.prestige * 0.35 + bezel.prestige * 0.22 + (edge.id === 'curved' ? 8 : 5),
      25, 100
    ));
    if (specialtyId === 'design') designAppeal = Math.min(100, designAppeal + 5);

    // 9. تكلفة التصنيع الكاملة BOM ($)
    var chassisCost = Math.round(frame.cost + back.cost + island.cost + bezel.cost + cutout.cost + (L * W > 12500 ? 4 : 0));
    var batteryCost = Math.round((targetBatMah / 1000) * batChem.costPer1000Mah);
    var hardwareCost = Math.round(
      soc.cost + mem.cost + display.cost + mainCam.cost + secCam.cost +
      cooling.cost + batteryCost + charging.cost + wireless.cost + ipRating.cost + 14 // لوحة ومستشعرات وتجميع
    );
    var totalBomCost = chassisCost + hardwareCost;

    // 10. كشف التعارضات الفيزيائية الحقيقية والتحذيرات (Hard Conflicts vs Warnings)
    var hardConflicts = [];
    var flags = [];

    if (isOvercrowded) {
      var excess = (usedVolCm3 - usableVolCm3).toFixed(1);
      var msgOver = 'تعارض حجم داخلي! القطع تتجاوز مساحة الهيكل بـ ' + excess + ' سم³. قلّص البطارية/التبريد أو اطلب من المصمم زيادة السمك.';
      hardConflicts.push(msgOver);
      flags.push({ level: 'danger', text: msgOver });
    }
    if (!back.wirelessOk && wireless.watts > 0) {
      var msgW = 'تعارض فيزيائي: الظهر المعدني يمنع الشحن اللاسلكي (' + wireless.watts + 'W)! ألغِ الشحن اللاسلكي أو غيّر خامة الظهر.';
      hardConflicts.push(msgW);
      flags.push({ level: 'danger', text: msgW });
    }
    if (cooling.blocksIp68 && ipRating.id === 'ip68') {
      var msgFan = 'تعارض هندسي: فتحات المروحة النشطة تمنع شهادة الغمر بالماء IP68! اختر غرفة بخاري أو خفّض المقاومة إلى IP54.';
      hardConflicts.push(msgFan);
      flags.push({ level: 'danger', text: msgFan });
    }
    if (rigidityScore < 48) {
      flags.push({ level: 'danger', text: 'خطر انكسار (BEND_SNAP): صلابة الهيكل ضعيفة جداً (' + rigidityScore + '/100).' });
    }
    if (thermalStabilityPct < 74) {
      flags.push({ level: 'danger', text: 'اختناق حراري (THROTTLE_OVEN): استقرار المعالج هبط إلى ' + thermalStabilityPct + '%! رقِّ نظام التبريد أو خامة التشتيت.' });
    }
    if (display.type === 'LCD' && soc.perfScore >= 85) {
      flags.push({ level: 'warn', text: 'تفاوت مواصفات (SPEC_MISMATCH): معالج رائد مع شاشة LCD سميكة سيثير سخرية المراجعين!' });
    }
    if (bumpMm >= 3.6 && island.id !== 'visor_bar') {
      flags.push({ level: 'warn', text: 'بروز كاميرا كبير (+' + bumpMm + ' مم) بسبب عمق عدسة ' + mainCam.name + '.' });
    }
    if (totalWeightG >= 232) {
      flags.push({ level: 'warn', text: 'الهاتف ثقيل (' + totalWeightG + ' غرام) مما يخفض راحة الاستخدام بيد واحدة.' });
    }
    if (flags.length === 0) {
      flags.push({ level: 'good', text: 'هندسة داخلية وخارجية متوازنة تماماً! لا توجد أي تعارضات فيزيائية.' });
    }

    return {
      // الحجم والتوزيع
      extVolCm3: Number(extVolCm3.toFixed(1)),
      usableVolCm3: Number(usableVolCm3.toFixed(1)),
      usedVolCm3: Number(usedVolCm3.toFixed(1)),
      freeVolCm3: Number(freeVolCm3.toFixed(1)),
      volumeFillPct: Number(volumeFillPct.toFixed(1)),
      isOvercrowded: isOvercrowded,
      maxFitBatteryMah: maxFitBatteryMah,
      maxBatteryEstMah: maxFitBatteryMah,
      volBreakdown: {
        board: Number(boardVolCm3.toFixed(1)),
        soc: Number(socVolCm3.toFixed(1)),
        cam: Number(camVolCm3.toFixed(1)),
        cool: Number(coolVolCm3.toFixed(1)),
        bat: Number(batVolCm3.toFixed(1)),
        extra: Number(extraVolCm3.toFixed(1))
      },
      // الوزن والأبعاد
      estTotalWeightG: totalWeightG,
      totalWeightG: totalWeightG,
      bumpMm: bumpMm,
      screenInches: screenInches,
      screenRatio: screenRatio,
      wirelessSupported: back.wirelessOk,
      // الأداء والفيزياء
      peakPerfScore: peakPerfScore,
      sustainedPerfScore: sustainedPerfScore,
      thermalStabilityPct: thermalStabilityPct,
      peakSurfaceTempC: peakSurfaceTempC,
      qGenW: Number(qGen.toFixed(1)),
      qDissW: Number(qDiss.toFixed(1)),
      sotHours: sotHours,
      batteryScore: batteryScore,
      cameraScore: cameraScore,
      displayScore: displayScore,
      rigidityScore: rigidityScore,
      thermalConductScore: thermalConductScore,
      ergonomicsScore: ergonomicsScore,
      designAppeal: designAppeal,
      // التكلفة
      chassisCost: chassisCost,
      hardwareCost: hardwareCost,
      totalBomCost: totalBomCost,
      // التحذيرات والتعارضات
      hardConflicts: hardConflicts,
      flags: flags
    };
  }

  function evaluateChassis(design, specialtyId) {
    return evaluateFullPhone(design, PW.State.createDefaultHardware(), specialtyId);
  }

  PW.Physics = {
    evaluateFullPhone: evaluateFullPhone,
    evaluateChassis: evaluateChassis
  };
})(window.PW = window.PW || {});
