/* =========================================================
   محرك الفيزياء الهندسية V1 (Batch 2: الهيكل، الحجم الداخلي، المتانة، والراحة)
   سيُوسّع في الدفعة 3 و4 ليشمل القطع الداخلية والتبريد والاختناق الحراري
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function evaluateChassis(design, specialtyId) {
    var L = clamp(Number(design.lengthMm) || 160, 135, 175);
    var W = clamp(Number(design.widthMm) || 75, 64, 82);
    var T = clamp(Number(design.thicknessMm) || 8.2, 5.8, 11.5);

    var edge = PW.DesignParts.getEdge(design.edgeProfile);
    var frame = PW.DesignParts.getFrameMat(design.frameMaterial);
    var back = PW.DesignParts.getBackMat(design.backMaterial);
    var island = PW.DesignParts.getCameraIsland(design.cameraIsland);
    var bezel = PW.DesignParts.getBezel(design.bezelProfile);
    var cutout = PW.DesignParts.getFrontCutout(design.frontCutout);

    // 1. الحجم الخارجي الكلي بالـ cm^3
    var extVolCm3 = (L * W * T * edge.kShape) / 1000;

    // 2. الحجم الداخلي الصافي المتاح للقطع بالـ cm^3
    // افتراض شاشة OLED متوسطة السمك 1.15mm قبل اختيار الشاشة في الدفعة 3
    var displayThickMm = 1.15;
    var innerL = Math.max(80, L - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerW = Math.max(40, W - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerT = Math.max(2.2, T - displayThickMm - back.thicknessMm);
    var layoutEfficiency = 0.84;
    var usableVolCm3 = Math.max(12, ((innerL * innerW * innerT * edge.kShape) / 1000) * layoutEfficiency);

    // المساحة التي تستهلكها جزيرة/وحدة الكاميرا التقديرية
    var estCameraReservedCm3 = island.volumeCm3;
    var estBoardReservedCm3 = 12.5; // لوحة أم ومودم وموصلات أساسية
    var freeForBatteryAndCoolingCm3 = Math.max(6, usableVolCm3 - estCameraReservedCm3 - estBoardReservedCm3);

    // تقدير سعة البطارية القصوى الممكنة في هذا الهيكل (بكيمياء Li-Po قياسية 195 mAh/cm3 وبحجز 65% من الفراغ للبطارية)
    var maxBatteryEstMah = Math.round(freeForBatteryAndCoolingCm3 * 0.68 * 195);
    maxBatteryEstMah = Math.round(maxBatteryEstMah / 50) * 50;

    // 3. حساب الوزن (كتلة الإطار + الظهر + الشاشة والقطع الأساسية التقديرية)
    var perimeterMm = 2 * (L + W);
    var frameMetalVolCm3 = (perimeterMm * frame.wallMm * T * 0.62) / 1000;
    var backVolCm3 = (L * W * back.thicknessMm * 0.92) / 1000;
    var frameWeightG = frameMetalVolCm3 * frame.density;
    var backWeightG = backVolCm3 * back.density;
    var displayGlassG = ((L * W * 0.65) / 1000) * 2.5;
    var chassisWeightG = frameWeightG + backWeightG + displayGlassG;

    // وزن تقديري شامل عند امتلاء الهاتف بالبطارية والقطع
    var estInternalWeightG = 48 + (maxBatteryEstMah / 1000) * 14.5 + island.lenses * 3.5;
    var estTotalWeightG = Math.round(chassisWeightG + estInternalWeightG);

    // 4. بروز الكاميرا التقديري (عدسة معيارية بعمق 9.2mm تقريباً)
    var optDepthMm = 8.4 + island.lenses * 0.4;
    var bumpMm = Math.max(0, Number((optDepthMm - (T - displayThickMm)).toFixed(1)));

    // 5. معادلة مقاومة الانحناء (Rigidity ~ E_frame * T^2)
    // معايرة بحيث ألمنيوم بسمك 8.2 مم يعطي ~82 نقطة
    var rawRigidity = frame.rigidity * (T * T) * 1.32;
    if (back.id === 'aluminum_back' || back.id === 'ceramic') rawRigidity += 6;
    if (L > 166) rawRigidity -= (L - 166) * 1.2; // الهواتف الطويلة أسهل للانحناء
    var rigidityScore = Math.round(clamp(rawRigidity, 15, 100));

    // 6. معادلة التوصيل الحراري للهيكل (نسبة من 0 إلى 100)
    var surfaceAreaFactor = clamp((L * W) / 12000, 0.85, 1.22);
    var materialThermal = (frame.thermalK * 0.45 + back.thermalK * 0.55) * 100;
    var thermalConductScore = Math.round(clamp(materialThermal * surfaceAreaFactor, 18, 100));
    if (specialtyId === 'hardware') {
      thermalConductScore = Math.min(100, thermalConductScore + 4);
    }

    // 7. معادلة راحة المسكة (Ergonomics)
    var ergo = 86 + edge.ergoBonus;
    if (W > 75) ergo -= (W - 75) * 2.8;
    if (W < 70) ergo += 4;
    if (estTotalWeightG > 205) ergo -= (estTotalWeightG - 205) * 0.45;
    if (T > 9.2) ergo -= (T - 9.2) * 3.5;
    if (bumpMm > 3.2 && island.id !== 'visor_bar') ergo -= (bumpMm - 3.2) * 4.0;
    if (edge.id === 'flat' && estTotalWeightG > 220) ergo -= 5;
    if (specialtyId === 'design') ergo += 4;
    var ergonomicsScore = Math.round(clamp(ergo, 20, 100));

    // 8. حجم الشاشة بالبوصة ونسبة الشاشة للهيكل
    var screenW = W - 2 * (frame.wallMm + bezel.bezelMm);
    var screenL = L - 2 * (frame.wallMm + bezel.bezelMm);
    var screenInches = Number((Math.sqrt(screenW * screenW + screenL * screenL) / 25.4).toFixed(2));
    var screenRatio = Number(clamp(((screenW * screenL) / (L * W)) * 100 + cutout.screenRatioBonus, 78, 95.5).toFixed(1));

    // 9. جاذبية التصميم والفخامة + تكلفة الهيكل BOM
    var designAppeal = Math.round(clamp(
      frame.prestige * 0.35 + back.prestige * 0.35 + bezel.prestige * 0.22 + (edge.id === 'curved' ? 8 : 5),
      25, 100
    ));
    if (specialtyId === 'design') designAppeal = Math.min(100, designAppeal + 5);

    var chassisCost = Math.round(frame.cost + back.cost + island.cost + bezel.cost + cutout.cost + (L * W > 12500 ? 4 : 0));

    // 10. استخراج التحذيرات والميزات الهندسية الحية (Flags)
    var flags = [];
    if (rigidityScore < 52) {
      flags.push({ level: 'danger', text: 'خطر انكسار (BEND_SNAP): الهيكل نحيف جداً على هذه الخامة! زد السمك أو استخدم إطاراً أقوى.' });
    }
    if (!back.wirelessOk) {
      flags.push({ level: 'warn', text: 'قيد فيزيائي: الظهر المعدني يمنع الشحن اللاسلكي تماماً لكنه يعطيك أفضل تبديد حراري.' });
    }
    if (bumpMm >= 3.5 && island.id !== 'visor_bar') {
      flags.push({ level: 'warn', text: 'بروز كاميرا واضح (' + bumpMm + ' مم): قد يهتز الهاتف على الطاولة ويثقل الجزء العلوي.' });
    }
    if (usableVolCm3 < 32) {
      flags.push({ level: 'warn', text: 'مساحة داخلية ضيقة جداً (' + usableVolCm3.toFixed(1) + ' سم³): ستقيّد حجم البطارية والتبريد في الدفعة 3.' });
    }
    if (estTotalWeightG >= 230) {
      flags.push({ level: 'warn', text: 'وزن مرتفع (' + estTotalWeightG + ' غرام): سينخفض تقييم راحة اليد لدى الاستخدام الطويل.' });
    }
    if (flags.length === 0) {
      flags.push({ level: 'good', text: 'توازن هندسي ممتاز! الهيكل جاهز لاستقبال القطع الداخلية دون تعارضات.' });
    }

    return {
      extVolCm3: Number(extVolCm3.toFixed(1)),
      usableVolCm3: Number(usableVolCm3.toFixed(1)),
      freeForBatteryAndCoolingCm3: Number(freeForBatteryAndCoolingCm3.toFixed(1)),
      maxBatteryEstMah: maxBatteryEstMah,
      chassisWeightG: Math.round(chassisWeightG),
      estTotalWeightG: estTotalWeightG,
      bumpMm: bumpMm,
      rigidityScore: rigidityScore,
      thermalConductScore: thermalConductScore,
      ergonomicsScore: ergonomicsScore,
      designAppeal: designAppeal,
      screenInches: screenInches,
      screenRatio: screenRatio,
      wirelessSupported: back.wirelessOk,
      chassisCost: chassisCost,
      flags: flags
    };
  }

  PW.Physics = {
    evaluateChassis: evaluateChassis
  };
})(window.PW = window.PW || {});
