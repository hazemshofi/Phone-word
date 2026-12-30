/* =========================================================
   كتالوج الشركات الـ 8 المنافسة بالذكاء الاصطناعي (Batch 13A)
   جميعها تعمل بنفس محرك الفيزياء والمختبر والمراجعات الخاص باللاعب
   ========================================================= */
(function (PW) {
  'use strict';

  var RIVALS = [
    {
      id: 'aurora',
      name: 'أورورا',
      englishName: 'Aurora Mobile',
      origin: 'أمريكا الشمالية',
      logoId: 'orbit',
      accentColor: '#cbd5e1',
      specialtyId: 'design',
      focusSegment: 'luxury',
      focusLabel: 'الفخامة والنظام المتكامل',
      pricingMult: 1.88,
      baseTrust: 82,
      baseWeeklyReach: 1.38,
      releaseEveryWeeks: 22,
      seriesNames: ['Aurora Apex', 'Aurora Halo', 'Aurora Nova'],
      desc: 'عملاق الفخامة والتكامل؛ إطارات تيتانيوم وواجهة مستقرة بأسعار مرتفعة جداً وجمهور وفيّ.',
      archetype: {
        design: { lengthMm: 158.0, widthMm: 74.2, thicknessMm: 8.3, edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte', cameraIsland: 'square_matrix', frontCutout: 'dynamic_pill', bezelProfile: 'ultra_slim', backPatternId: 'none', gradientStyleId: 'vert', secondaryColorId: 'silver_mist' },
        hardware: { socId: 'qualtron_d8g1', displayId: 'luminex_ltpo_pro', mainCamId: 'solaris_pro50', auxCamId: 'aux_periscope_5x', coolingId: 'vapor_std', batteryChemId: 'lipo_hd', batteryMah: 4700, chargingId: 'chg_33', wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'luxury_suite', cameraAlgoId: 'cam_cinema_pro', qaLevelId: 'qa_deep', updatePolicyId: 'upd_7y', osCustomName: 'AuroraOS' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_deep', micId: 'mic_studio', hapticId: 'x_linear_pro', tuningId: 'tune_acoustica', headphoneJack: false }
      },
      altArchetype: {
        design: { lengthMm: 148.5, widthMm: 71.0, thicknessMm: 8.1, edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte', cameraIsland: 'square_matrix', frontCutout: 'dynamic_pill', bezelProfile: 'ultra_slim', backPatternId: 'none', gradientStyleId: 'diag', secondaryColorId: 'match' },
        hardware: { socId: 'qualtron_d7s', displayId: 'luminex_amoled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'copper_pipe', batteryChemId: 'lipo_hd', batteryMah: 4300, chargingId: 'chg_33', wirelessCharging: true, memoryId: 'ram8_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'luxury_suite', cameraAlgoId: 'cam_night_ai', qaLevelId: 'qa_deep', updatePolicyId: 'upd_5y', osCustomName: 'AuroraOS' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'x_linear_pro', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'kosmos',
      name: 'كوزموس',
      englishName: 'Kosmos Electronics',
      origin: 'كوريا',
      logoId: 'prism',
      accentColor: '#38bdf8',
      specialtyId: 'hardware',
      focusSegment: 'mainstream',
      focusLabel: 'هواتف شاملة وشاشات AMOLED',
      pricingMult: 1.66,
      baseTrust: 76,
      baseWeeklyReach: 1.32,
      releaseEveryWeeks: 18,
      seriesNames: ['Kosmos S', 'Kosmos A', 'Kosmos Note'],
      desc: 'منافس شامل يهيمن على الشاشات الرائدة والتوازن العالي في الفئتين المتوسطة والعليا.',
      archetype: {
        design: { lengthMm: 162.5, widthMm: 76.0, thicknessMm: 8.6, edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte', cameraIsland: 'vertical_triple', frontCutout: 'punch_center', bezelProfile: 'ultra_slim', backPatternId: 'geometric_grid', gradientStyleId: 'diag', secondaryColorId: 'cyan_glow' },
        hardware: { socId: 'qualtron_d8g1', displayId: 'luminex_ltpo_pro', mainCamId: 'sensora_200', auxCamId: 'aux_periscope_5x', coolingId: 'vapor_xl', batteryChemId: 'lipo_hd', batteryMah: 5100, chargingId: 'chg_67', wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_night_ai', qaLevelId: 'qa_deep', updatePolicyId: 'upd_7y', osCustomName: 'OneKosmos' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_deep', micId: 'mic_enc', hapticId: 'x_linear_pro', tuningId: 'tune_acoustica', headphoneJack: false }
      },
      altArchetype: {
        design: { lengthMm: 161.0, widthMm: 75.5, thicknessMm: 8.4, edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte', cameraIsland: 'vertical_triple', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'none', gradientStyleId: 'horiz', secondaryColorId: 'match' },
        hardware: { socId: 'dimensa_v7100', displayId: 'luminex_amoled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'vapor_std', batteryChemId: 'lipo_std', batteryMah: 5000, chargingId: 'chg_33', wirelessCharging: false, memoryId: 'ram8_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_5y', osCustomName: 'OneKosmos' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'titan',
      name: 'تيتان',
      englishName: 'Titan Value',
      origin: 'شرق آسيا',
      logoId: 'bolt',
      accentColor: '#fb923c',
      specialtyId: 'hardware',
      focusSegment: 'budget',
      focusLabel: 'القيمة العالية وتسعير هجومي',
      pricingMult: 1.32,
      baseTrust: 62,
      baseWeeklyReach: 1.24,
      releaseEveryWeeks: 15,
      seriesNames: ['Titan Turbo', 'Titan Max', 'Titan Prime'],
      desc: 'وحش التسعير الهجومي؛ يضع مواصفات شرسة بأسعار منخفضة مع اعتماد أحياناً على واجهات إعلانية لتقليص التكلفة.',
      archetype: {
        design: { lengthMm: 163.5, widthMm: 75.8, thicknessMm: 8.6, edgeProfile: 'micro_curve', frameMaterial: 'plastic', backMaterial: 'glass_matte', cameraIsland: 'square_matrix', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'diagonal_waves', gradientStyleId: 'diag', secondaryColorId: 'amber_glow' },
        hardware: { socId: 'dimensa_v8300', displayId: 'orient_oled_120', mainCamId: 'sensora_108', auxCamId: 'aux_uw12', coolingId: 'vapor_std', batteryChemId: 'sic_voltex', batteryMah: 5600, chargingId: 'chg_100', wirelessCharging: false, memoryId: 'ram12_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'ad_heavy_ui', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'TitanUI' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: true }
      },
      altArchetype: {
        design: { lengthMm: 164.0, widthMm: 76.2, thicknessMm: 8.7, edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'glass_matte', cameraIsland: 'vertical_triple', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'aurora_split', gradientStyleId: 'vert', secondaryColorId: 'slate_dark' },
        hardware: { socId: 'dimensa_v9200', displayId: 'orient_oled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'vapor_xl', batteryChemId: 'sic_voltex', batteryMah: 6000, chargingId: 'chg_120', wirelessCharging: false, memoryId: 'ram16_512', ipRatingId: 'ip54' },
        software: { osProfileId: 'gaming_os', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'TitanUI' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_deep', micId: 'mic_enc', hapticId: 'x_linear_pro', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'pixela',
      name: 'بيكسلـا',
      englishName: 'Pixela Labs',
      origin: 'أمريكا الشمالية',
      logoId: 'lens',
      accentColor: '#34d399',
      specialtyId: 'software',
      focusSegment: 'photographers',
      focusLabel: 'الذكاء الاصطناعي والنظام الخام',
      pricingMult: 1.62,
      baseTrust: 68,
      baseWeeklyReach: 0.96,
      releaseEveryWeeks: 20,
      seriesNames: ['Pixela Core', 'Pixela AI', 'Pixela Pure'],
      desc: 'أستاذ معالجة الصور الحاسوبية والنظام النظيف؛ ينقذ الحساسات المتوسطة بخوارزميات Neural RAW وتحديثات لـ 7 سنوات.',
      archetype: {
        design: { lengthMm: 159.5, widthMm: 74.5, thicknessMm: 8.5, edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte', cameraIsland: 'visor_bar', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'none', gradientStyleId: 'horiz', secondaryColorId: 'match' },
        hardware: { socId: 'qualtron_d7s', displayId: 'luminex_amoled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw_tele3x', coolingId: 'vapor_std', batteryChemId: 'lipo_hd', batteryMah: 5000, chargingId: 'chg_33', wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'stock_clean', cameraAlgoId: 'cam_cinema_pro', qaLevelId: 'qa_deep', updatePolicyId: 'upd_7y', osCustomName: 'PurePixela' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_std', micId: 'mic_studio', hapticId: 'x_linear_pro', tuningId: 'tune_inhouse', headphoneJack: false }
      },
      altArchetype: {
        design: { lengthMm: 154.0, widthMm: 72.5, thicknessMm: 8.4, edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'plastic', cameraIsland: 'visor_bar', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'micro_dots', gradientStyleId: 'diag', secondaryColorId: 'match' },
        hardware: { socId: 'dimensa_v7100', displayId: 'orient_oled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'copper_pipe', batteryChemId: 'lipo_std', batteryMah: 4900, chargingId: 'chg_33', wirelessCharging: false, memoryId: 'ram8_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'stock_clean', cameraAlgoId: 'cam_night_ai', qaLevelId: 'qa_deep', updatePolicyId: 'upd_5y', osCustomName: 'PurePixela' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'falcon',
      name: 'فالكون جيمينغ',
      englishName: 'Falcon Gaming',
      origin: 'تايوان',
      logoId: 'shield',
      accentColor: '#fb7185',
      specialtyId: 'hardware',
      focusSegment: 'gamers',
      focusLabel: 'هواتف الألعاب المتوحشة',
      pricingMult: 1.54,
      baseTrust: 58,
      baseWeeklyReach: 0.90,
      releaseEveryWeeks: 19,
      seriesNames: ['Falcon Aero', 'Falcon Rage', 'Falcon Zero'],
      desc: 'لا يكترث بالنحافة؛ مراوح توربينية، بطاريات 6600mAh، سماعات رباعية ومنفذ 3.5mm لعشاق الأداء الثابت.',
      archetype: {
        design: { lengthMm: 169.5, widthMm: 78.2, thicknessMm: 9.9, edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'aluminum_back', cameraIsland: 'visor_bar', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'carbon_weave', gradientStyleId: 'radial_glow', secondaryColorId: 'rose_glow' },
        hardware: { socId: 'dimensa_v9200', displayId: 'orient_oled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'active_fan', batteryChemId: 'sic_voltex', batteryMah: 6500, chargingId: 'chg_120', wirelessCharging: false, memoryId: 'ram16_512', ipRatingId: 'ip_none' },
        software: { osProfileId: 'gaming_os', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'FalconPlay' },
        audio: { speakerId: 'quad_cinema', chamberId: 'chamber_sub', micId: 'mic_enc', hapticId: 'dual_x_acoustica', tuningId: 'tune_acoustica', headphoneJack: true }
      },
      altArchetype: {
        design: { lengthMm: 168.0, widthMm: 77.6, thicknessMm: 9.4, edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'aluminum_back', cameraIsland: 'square_matrix', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'carbon_weave', gradientStyleId: 'diag', secondaryColorId: 'violet_glow' },
        hardware: { socId: 'dimensa_v8300', displayId: 'orient_oled_120', mainCamId: 'visionpro_50', auxCamId: 'aux_uw12', coolingId: 'vapor_xl', batteryChemId: 'sic_voltex', batteryMah: 6200, chargingId: 'chg_100', wirelessCharging: false, memoryId: 'ram12_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'gaming_os', cameraAlgoId: 'cam_basic', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'FalconPlay' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_deep', micId: 'mic_enc', hapticId: 'x_linear_pro', tuningId: 'tune_inhouse', headphoneJack: true }
      }
    },
    {
      id: 'lumina',
      name: 'لومينـا',
      englishName: 'Lumina Optics',
      origin: 'شرق آسيا',
      logoId: 'lens',
      accentColor: '#a78bfa',
      specialtyId: 'design',
      focusSegment: 'photographers',
      focusLabel: 'كاميرات 1 بوصة وتصميم أنيق',
      pricingMult: 1.60,
      baseTrust: 64,
      baseWeeklyReach: 1.05,
      releaseEveryWeeks: 17,
      seriesNames: ['Lumina Cinema', 'Lumina Find', 'Lumina Aura'],
      desc: 'خبير الحساسات العملاقة والشحن الفائق؛ يقدّم هواتف نحيفة بجزر دائرية فاخرة وتصوير ليلي مذهل.',
      archetype: {
        design: { lengthMm: 163.0, widthMm: 75.8, thicknessMm: 8.8, edgeProfile: 'curved', frameMaterial: 'aluminum', backMaterial: 'vegan_leather', cameraIsland: 'center_circle', frontCutout: 'punch_center', bezelProfile: 'ultra_slim', backPatternId: 'none', gradientStyleId: 'radial_glow', secondaryColorId: 'violet_glow' },
        hardware: { socId: 'qualtron_d8g1', displayId: 'luminex_amoled_120', mainCamId: 'solaris_1inch', auxCamId: 'aux_periscope_5x', coolingId: 'vapor_xl', batteryChemId: 'sic_voltex', batteryMah: 5400, chargingId: 'chg_100', wirelessCharging: true, memoryId: 'ram16_512', ipRatingId: 'ip68' },
        software: { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_cinema_pro', qaLevelId: 'qa_std', updatePolicyId: 'upd_5y', osCustomName: 'LuminaOS' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_deep', micId: 'mic_studio', hapticId: 'x_linear_pro', tuningId: 'tune_acoustica', headphoneJack: false }
      },
      altArchetype: {
        design: { lengthMm: 160.5, widthMm: 74.6, thicknessMm: 8.2, edgeProfile: 'curved', frameMaterial: 'aluminum', backMaterial: 'glass_matte', cameraIsland: 'center_circle', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'aurora_split', gradientStyleId: 'horiz', secondaryColorId: 'emerald_glow' },
        hardware: { socId: 'qualtron_d7s', displayId: 'orient_oled_120', mainCamId: 'solaris_pro50', auxCamId: 'aux_uw_tele3x', coolingId: 'vapor_std', batteryChemId: 'sic_voltex', batteryMah: 5200, chargingId: 'chg_100', wirelessCharging: false, memoryId: 'ram12_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_night_ai', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'LuminaOS' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'zenix',
      name: 'زينيـكس',
      englishName: 'Zenix Tech',
      origin: 'شرق آسيا',
      logoId: 'chip',
      accentColor: '#fbbf24',
      specialtyId: 'software',
      focusSegment: 'mainstream',
      focusLabel: 'قاتل الفئة الرائدة والسلاسة',
      pricingMult: 1.44,
      baseTrust: 57,
      baseWeeklyReach: 0.94,
      releaseEveryWeeks: 18,
      seriesNames: ['Zenix Speed', 'Zenix R', 'Zenix One'],
      desc: 'متخصص في سلاسة النظام والشحن السريع بتكلفة مدروسة تنافس الهواتف الأغلى سعراً.',
      archetype: {
        design: { lengthMm: 162.5, widthMm: 75.5, thicknessMm: 8.5, edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte', cameraIsland: 'center_circle', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'diagonal_waves', gradientStyleId: 'diag', secondaryColorId: 'emerald_glow' },
        hardware: { socId: 'dimensa_v9200', displayId: 'luminex_amoled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw_tele3x', coolingId: 'vapor_xl', batteryChemId: 'sic_voltex', batteryMah: 5700, chargingId: 'chg_100', wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68' },
        software: { osProfileId: 'stock_clean', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_deep', updatePolicyId: 'upd_5y', osCustomName: 'ZenixOS' },
        audio: { speakerId: 'stereo_sym', chamberId: 'chamber_deep', micId: 'mic_enc', hapticId: 'x_linear_pro', tuningId: 'tune_inhouse', headphoneJack: false }
      },
      altArchetype: {
        design: { lengthMm: 161.5, widthMm: 75.0, thicknessMm: 8.4, edgeProfile: 'flat', frameMaterial: 'plastic', backMaterial: 'glass_matte', cameraIsland: 'vertical_pill', frontCutout: 'punch_center', bezelProfile: 'slim', backPatternId: 'micro_dots', gradientStyleId: 'vert', secondaryColorId: 'match' },
        hardware: { socId: 'dimensa_v8300', displayId: 'orient_oled_120', mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12', coolingId: 'vapor_std', batteryChemId: 'sic_voltex', batteryMah: 5500, chargingId: 'chg_100', wirelessCharging: false, memoryId: 'ram8_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'stock_clean', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: 'ZenixOS' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: false }
      }
    },
    {
      id: 'opex',
      name: 'أوبـكس',
      englishName: 'Opex Mass',
      origin: 'آسيا',
      logoId: 'bolt',
      accentColor: '#2dd4bf',
      specialtyId: 'hardware',
      focusSegment: 'budget',
      focusLabel: 'الفئة الاقتصادية والبطارية العملاقة',
      pricingMult: 1.24,
      baseTrust: 48,
      baseWeeklyReach: 1.18,
      releaseEveryWeeks: 14,
      seriesNames: ['Opex Power', 'Opex Spark', 'Opex Go'],
      desc: 'يهيمن على أسواق الفئة الاقتصادية ببطاريات ضخمة وشاشات 120Hz ومنفذ سماعات 3.5mm بأسعار يصعب منافستها.',
      archetype: {
        design: { lengthMm: 166.5, widthMm: 76.8, thicknessMm: 9.1, edgeProfile: 'flat', frameMaterial: 'plastic', backMaterial: 'plastic', cameraIsland: 'vertical_triple', frontCutout: 'punch_center', bezelProfile: 'standard', backPatternId: 'geometric_grid', gradientStyleId: 'diag', secondaryColorId: 'cyan_glow' },
        hardware: { socId: 'unicore_g40', displayId: 'crystal_lcd_120', mainCamId: 'visionpro_50', auxCamId: 'aux_none', coolingId: 'copper_pipe', batteryChemId: 'lipo_hd', batteryMah: 6000, chargingId: 'chg_33', wirelessCharging: false, memoryId: 'ram8_256', ipRatingId: 'ip54' },
        software: { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_basic', qaLevelId: 'qa_std', updatePolicyId: 'upd_1y', osCustomName: 'OpexUI' },
        audio: { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_basic', hapticId: 'erm_rotor', tuningId: 'tune_none', headphoneJack: true }
      },
      altArchetype: {
        design: { lengthMm: 165.0, widthMm: 76.4, thicknessMm: 8.8, edgeProfile: 'micro_curve', frameMaterial: 'plastic', backMaterial: 'plastic', cameraIsland: 'vertical_pill', frontCutout: 'punch_center', bezelProfile: 'standard', backPatternId: 'micro_dots', gradientStyleId: 'horiz', secondaryColorId: 'match' },
        hardware: { socId: 'unicore_a55', displayId: 'crystal_lcd_60', mainCamId: 'visionpro_50', auxCamId: 'aux_none', coolingId: 'graphite_sheet', batteryChemId: 'lipo_std', batteryMah: 5500, chargingId: 'chg_18', wirelessCharging: false, memoryId: 'ram6_128', ipRatingId: 'ip_none' },
        software: { osProfileId: 'stock_clean', cameraAlgoId: 'cam_basic', qaLevelId: 'qa_std', updatePolicyId: 'upd_1y', osCustomName: 'OpexUI' },
        audio: { speakerId: 'mono_basic', chamberId: 'chamber_micro', micId: 'mic_basic', hapticId: 'erm_rotor', tuningId: 'tune_none', headphoneJack: true }
      }
    }
  ];

  function getRival(id) {
    for (var i = 0; i < RIVALS.length; i++) if (RIVALS[i].id === id) return RIVALS[i];
    return null;
  }

  PW.RivalsData = {
    RIVALS: RIVALS,
    getRival: getRival
  };
})(window.PW = window.PW || {});
