/* =========================================================
   محرك تقسيم العمل والفرق ومجلس الإدارة (Staff & Boardroom — Batch 19A)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureStaffSlice(state) {
    if (!state.staff || typeof state.staff !== 'object') state.staff = {};
    var roleIds = ['designer', 'hardware', 'software', 'finance'];
    for (var i = 0; i < roleIds.length; i++) {
      var rid = roleIds[i];
      if (!state.staff[rid] || typeof state.staff[rid] !== 'object') {
        state.staff[rid] = { controller: 'player', playerId: null, assigneeName: '', aiLevel: 0, hiredDateText: '' };
      } else {
        var r = state.staff[rid];
        if (['player', 'ai', 'ally'].indexOf(r.controller) === -1) r.controller = 'player';
        if (typeof r.aiLevel !== 'number' || r.aiLevel < 0) r.aiLevel = 0;
        if (r.controller !== 'ai') r.aiLevel = 0;
        if (typeof r.assigneeName !== 'string') r.assigneeName = '';
        if (typeof r.hiredDateText !== 'string') r.hiredDateText = '';
      }
    }
    return state.staff;
  }

  function getRoleState(state, roleId) {
    var stf = ensureStaffSlice(state);
    return stf[roleId] || { controller: 'player', assigneeName: '', aiLevel: 0 };
  }

  function getWeeklyStaffSalaries(state) {
    if (!PW.StaffData || !state || !state.company || !state.company.founded) return 0;
    var stf = ensureStaffSlice(state);
    var total = 0;
    var roles = PW.StaffData.ROLES;
    for (var i = 0; i < roles.length; i++) {
      var rs = stf[roles[i].id];
      if (rs && rs.controller === 'ai' && rs.aiLevel > 0) {
        var tier = PW.StaffData.getAiTier(rs.aiLevel);
        if (tier) total += tier.weeklySalary;
      }
    }
    return Math.round(total);
  }

  /* ---------------------------------------------------------
     حساب كافة المكافآت الفعلية للأدوار الـ 4 المعيّنة بالذكاء الاصطناعي
     --------------------------------------------------------- */
  function getStaffModifiers(state) {
    var empty = {
      hiredCount: 0, weeklySalaries: 0,
      designAppealBonus: 0, ergoBonus: 0, creaseBonus: 0,
      extraDissW: 0, rigidityBonus: 0, bomDiscountMult: 1.0,
      uxBonus: 0, audioBonus: 0, cameraNightBonus: 0, bugRiskMult: 1.0,
      salesBonusPct: 0, salesBonusMult: 1.0,
      launchCostDiscountMult: 1.0, overheadDiscountMult: 1.0
    };
    if (!PW.StaffData || !state || !state.company || !state.company.founded) return empty;

    var stf = ensureStaffSlice(state);
    var dLv = stf.designer.controller === 'ai' ? clamp(stf.designer.aiLevel, 0, 4) : 0;
    var hLv = stf.hardware.controller === 'ai' ? clamp(stf.hardware.aiLevel, 0, 4) : 0;
    var sLv = stf.software.controller === 'ai' ? clamp(stf.software.aiLevel, 0, 4) : 0;
    var fLv = stf.finance.controller === 'ai' ? clamp(stf.finance.aiLevel, 0, 4) : 0;

    var hiredCount = (dLv > 0 ? 1 : 0) + (hLv > 0 ? 1 : 0) + (sLv > 0 ? 1 : 0) + (fLv > 0 ? 1 : 0);
    var salesPct = Number((fLv * 2.5).toFixed(1));

    return {
      hiredCount: hiredCount,
      weeklySalaries: getWeeklyStaffSalaries(state),
      // المصمم الصناعي
      designAppealBonus: Math.round(dLv * 2.5),
      ergoBonus: dLv * 2,
      creaseBonus: dLv * 3,
      // مهندس العتاد
      extraDissW: Number((hLv * 0.45).toFixed(2)),
      rigidityBonus: Math.round(hLv * 2.5),
      bomDiscountMult: Number(clamp(1 - hLv * 0.015, 0.92, 1.0).toFixed(3)),
      // مهندس السوفتوير والصوت
      uxBonus: Math.round(sLv * 2.5),
      audioBonus: sLv * 2,
      cameraNightBonus: sLv * 2,
      bugRiskMult: Number(clamp(1 - sLv * 0.08, 0.64, 1.0).toFixed(2)),
      // المدير المالي CFO
      salesBonusPct: salesPct,
      salesBonusMult: Number((1 + salesPct / 100).toFixed(3)),
      launchCostDiscountMult: Number(clamp(1 - fLv * 0.06, 0.74, 1.0).toFixed(2)),
      overheadDiscountMult: Number(clamp(1 - fLv * 0.03, 0.86, 1.0).toFixed(2))
    };
  }

  /* ---------------------------------------------------------
     تعيين أو ترقية مدير ذكاء اصطناعي لأحد الأقسام الأربعة
     --------------------------------------------------------- */
  function canHireOrUpgradeRole(state, roleId, targetLevel) {
    if (!PW.StaffData) return { ok: false, reason: 'بيانات الفرق غير محمّلة.' };
    var role = PW.StaffData.getRole(roleId);
    var tier = PW.StaffData.getAiTier(Number(targetLevel));
    if (!role || !tier) return { ok: false, reason: 'دور أو مستوى غير صالح.' };

    var stf = ensureStaffSlice(state);
    var cur = stf[roleId];
    if (cur.controller === 'ai' && cur.aiLevel >= tier.level) {
      return { ok: false, reason: 'هذا القسم لديه مدير بالمستوى ' + cur.aiLevel + ' بالفعل.' };
    }

    // التحقق من فتح غرفة العمل المرتبطة ومستواها
    if (PW.Office && PW.OfficeData) {
      var rmDef = PW.OfficeData.getRoomDef(role.roomId);
      if (!PW.Office.isRoomUnlocked(state, role.roomId)) {
        return { ok: false, reason: 'افتح «' + (rmDef ? rmDef.name : 'غرفة القسم') + '» داخل المقر أولاً!' };
      }
      var curRoomLv = PW.Office.getRoomLevel(state, role.roomId);
      if (curRoomLv < tier.minRoomLevel) {
        return { ok: false, reason: 'يتطلب ترقية «' + (rmDef ? rmDef.name : 'الغرفة') + '» إلى Lv ' + tier.minRoomLevel + ' (حالياً Lv ' + curRoomLv + ').' };
      }
      var curOfficeTier = (state.company && state.company.officeTier) || 1;
      if (curOfficeTier < tier.minOfficeTier) {
        return { ok: false, reason: 'يتطلب ترقية المقر إلى المستوى ' + tier.minOfficeTier + '.' };
      }
    }

    if (state.finance.cash < tier.hireCost) {
      return { ok: false, reason: 'السيولة غير كافية لرسوم التعيين ($' + tier.hireCost.toLocaleString('en-US') + ').' };
    }

    return { ok: true, role: role, tier: tier };
  }

  function hireOrUpgradeRole(state, roleId, targetLevel, pushLedgerFn, dateText) {
    var chk = canHireOrUpgradeRole(state, roleId, targetLevel);
    if (!chk.ok) return chk;
    var stf = ensureStaffSlice(state);
    var role = chk.role;
    var tier = chk.tier;

    state.finance.cash -= tier.hireCost;
    var directorName = role.defaultAiNames[(tier.level - 1) % role.defaultAiNames.length] || role.title;

    stf[roleId] = {
      controller: 'ai',
      playerId: null,
      assigneeName: directorName,
      aiLevel: tier.level,
      hiredDateText: dateText || ''
    };

    pushLedgerFn(-tier.hireCost, 'staff_hire', 'تعيين/ترقية ' + role.title + ': ' + directorName + ' (Lv ' + tier.level + ')');
    return { ok: true, role: role, tier: tier, directorName: directorName };
  }

  function setRoleManual(state, roleId, customAssigneeOpt) {
    var stf = ensureStaffSlice(state);
    if (!stf[roleId]) return { ok: false, reason: 'دور غير صالح.' };
    var cleanName = String(customAssigneeOpt || '').trim();
    stf[roleId] = {
      controller: cleanName ? 'ally' : 'player',
      playerId: null,
      assigneeName: cleanName,
      aiLevel: 0,
      hiredDateText: ''
    };
    return { ok: true, roleId: roleId, roleState: stf[roleId] };
  }

  /* ---------------------------------------------------------
     التحسين التلقائي الذكي حسب القسم (Auto-Optimize by Department)
     --------------------------------------------------------- */
  function applyDepartmentAutoOptimize(state, project, roleId) {
    if (!project || !PW.Physics) return { ok: false, reason: 'لا يوجد مشروع نشط.' };
    var m = PW.Physics.evaluateFullPhone(project, state.company.specialtyId, state.clock.eraLevel);
    var changes = [];

    if (roleId === 'designer') {
      if (m.isFoldable && project.design.thicknessMm < 9.4) {
        project.design.thicknessMm = 9.8;
        changes.push('رفع سمك الطي إلى 9.8 مم لحماية المفصلة');
      } else if (!m.isFoldable && m.rigidityScore < 65) {
        project.design.thicknessMm = Number(Math.min(9.2, project.design.thicknessMm + 0.6).toFixed(1));
        changes.push('زيادة السمك لتقوية الصلابة ضد الانحناء');
      }
      if (m.ergonomicsScore < 72) {
        project.design.edgeProfile = 'micro_curve';
        if (project.design.widthMm > 75.6) project.design.widthMm = 74.8;
        changes.push('تنعيم الحواف وضبط العرض لراحة اليد');
      }
      if (m.isFoldable && project.foldable && m.creaseScore < 76) {
        project.foldable.hingeId = 'hinge_waterdrop';
        project.foldable.utgId = 'utg_std';
        changes.push('ترقية المفصلة إلى قطرة الماء والزجاج إلى UTG Gen 2');
      }
      if (!changes.length) {
        project.design.bezelProfile = 'ultra_slim';
        changes.push('تنحيف حواف الشاشة لرفع الجاذبية البصرية');
      }
    } else if (roleId === 'hardware') {
      if (m.isFoldable && PW.Components.getDisplay(project.hardware.displayId).type === 'LCD') {
        project.hardware.displayId = 'orient_oled_120';
        changes.push('تبديل الشاشة إلى OLED 120Hz مرنة');
      }
      if (m.isFoldable && project.hardware.ipRatingId === 'ip68') {
        project.hardware.ipRatingId = 'ip54';
        changes.push('ضبط مقاومة الماء إلى IP54 لتناسب المفصلة');
      }
      if (project.hardware.wirelessCharging && !m.wirelessSupported) {
        project.hardware.wirelessCharging = false;
        changes.push('إيقاف الشحن اللاسلكي المتعارض مع الظهر المعدني');
      }
      if (m.stabilityPct < 84) {
        if (project.hardware.coolingId === 'graphite_sheet' || project.hardware.coolingId === 'copper_pipe') {
          project.hardware.coolingId = 'vapor_std';
          changes.push('ترقية التبريد إلى غرفة بخارية Vapor Chamber');
        } else if (project.hardware.coolingId === 'vapor_std') {
          project.hardware.coolingId = 'vapor_xl';
          changes.push('ترقية التبريد إلى غرفة بخارية XL');
        }
      }
      // إعادة التقييم لضبط البطارية تلقائياً داخل الغرفة المغلقة
      var m2 = PW.Physics.evaluateFullPhone(project, state.company.specialtyId, state.clock.eraLevel);
      if (m2.isOvercrowded || m2.spaceUsagePct > 98) {
        var safeMah = clamp(Math.floor((m2.maxBatteryEstMah * 0.96) / 100) * 100, 3200, 7500);
        project.hardware.batteryMah = safeMah;
        changes.push('ملاءمة البطارية تلقائياً إلى ' + safeMah + 'mAh لمنع الامتلاء الزائد');
      }
      if (!changes.length) changes.push('العتاد والتبريد والحجم الداخلي متوازنة بالفعل');
    } else if (roleId === 'software') {
      if (m.bugRiskPct >= 18) {
        project.software.qaLevelId = 'qa_deep';
        changes.push('تفعيل اختبار QA العميق لتقليص الأعطال');
      }
      if (m.freeRamGb < 2.5) {
        project.software.osProfileId = 'stock_clean';
        changes.push('تخفيف الواجهة إلى نظام خام لتوفير الرام');
      } else if (project.software.osProfileId === 'ad_heavy_ui') {
        project.software.osProfileId = 'balanced_ui';
        changes.push('إزالة الإعلانات المدمجة لحماية سمعة العلامة');
      }
      if (m.audioScore < 65) {
        project.audio.speakerId = 'stereo_hybrid';
        project.audio.chamberId = 'chamber_std';
        changes.push('تحسين السماعات إلى ستيريو وحجرة رنين قياسية');
      }
      if (!changes.length) {
        project.software.cameraAlgoId = 'cam_night_ai';
        changes.push('ترقية خوارزميات الكاميرا إلى المعالجة الليلية الذكية');
      }
    } else if (roleId === 'finance') {
      var cash = (state.finance && state.finance.cash) || 0;
      if (m.totalBomCost * 500 > cash * 0.75) {
        if (project.design.frameMaterial === 'titanium') { project.design.frameMaterial = 'aluminum'; changes.push('تبديل الإطار للألمنيوم لخفض التكلفة'); }
        if (project.hardware.memoryId === 'ram16_512') { project.hardware.memoryId = 'ram12_256'; changes.push('ضبط الذاكرة إلى 12/256 لحماية السيولة'); }
        if (project.hardware.displayId === 'luminex_ltpo_pro') { project.hardware.displayId = 'orient_oled_120'; changes.push('اختيار شاشة OLED 120Hz عالية القيمة'); }
      }
      if (!changes.length) changes.push('التكلفة متناسبة مع السيولة الحالية — ركّز على التسعير المتوازن عند الإطلاق');
    }

    project.labReport = null;
    if (project.stage === 'lab_certified') project.stage = 'design';
    return { ok: true, roleId: roleId, changes: changes };
  }

  /* ---------------------------------------------------------
     انعقاد اجتماع مجلس الإدارة (Boardroom Review) لمراجعة المشروع
     الأقسام الـ 4 تصوّت وترصد التضاربات الهندسية والمالية بينها!
     --------------------------------------------------------- */
  function evaluateBoardroomMeeting(state, project, dateText) {
    if (!project || !PW.Physics) return null;
    var stf = ensureStaffSlice(state);
    var m = PW.Physics.evaluateFullPhone(project, state.company.specialtyId, state.clock.eraLevel);
    var rec = PW.Market ? PW.Market.getRecommendedPrice(m.totalBomCost, m) : { balanced: Math.round(m.totalBomCost * 1.5) };
    var cash = (state.finance && state.finance.cash) || 0;
    var votes = [];
    var conflicts = [];

    // 1. صوت مدير التصميم الصناعي
    var desState = stf.designer;
    var desName = desState.assigneeName || (desState.controller === 'ai' ? 'مدير التصميم AI' : 'قسم التصميم (بإدارتك)');
    var desVote = 'approve';
    var desComment = 'تصميم متناسق بجاذبية ' + m.designAppeal + '/100 وراحة يد ' + m.ergonomicsScore + '/100.';
    if (m.rigidityScore < 52 || (m.isFoldable && m.creaseScore < 55)) {
      desVote = 'reject';
      desComment = m.rigidityScore < 52
        ? 'أعترض! السمك نحيف جداً والهيكل سينكسر في اختبار الانحناء (' + m.rigidityScore + '/100).'
        : 'أعترض! تجعد الشاشة الداخلية فاضح (' + m.creaseScore + '/100) وسيسيء لهوية العلامة.';
    } else if (m.ergonomicsScore < 66 || m.bumpMm >= 3.5) {
      desVote = 'caution';
      desComment = 'ملاحظة تصميمية: الوزن (' + m.estTotalWeightG + 'g) أو بروز الكاميرا (+' + m.bumpMm + 'مم) يقلّلان راحة اليد.';
    }
    votes.push({ roleId: 'designer', roleTitle: 'التصميم الصناعي', icon: '🎨', speaker: desName, aiLevel: desState.aiLevel, vote: desVote, comment: desComment });

    // 2. صوت كبير مهندسي العتاد والفيزياء
    var hwState = stf.hardware;
    var hwName = hwState.assigneeName || (hwState.controller === 'ai' ? 'مهندس العتاد AI' : 'قسم العتاد (بإدارتك)');
    var hwVote = 'approve';
    var hwComment = 'فيزياء سليمة: الامتلاء ' + m.spaceUsagePct + '%، الثبات الحراري ' + m.stabilityPct + '%، وبطارية ' + m.sotDailyHours + ' ساعة.';
    if (m.hasBlockingConflict || m.stabilityPct < 72) {
      hwVote = 'reject';
      hwComment = m.hasBlockingConflict
        ? 'فيتو هندسي! يوجد ' + m.conflicts.length + ' تعارض فيزيائي قاتل يمنع التصنيع (' + m.conflicts[0].code + ').'
        : 'فيتو حراري! المعالج يختنق إلى ' + m.stabilityPct + '% ويصل إلى ' + m.socPeakTempC + '°C.';
    } else if (m.spaceUsagePct >= 95 || m.stabilityPct < 84 || m.sotDailyHours < 6.5) {
      hwVote = 'caution';
      hwComment = 'تحذير هندسي: المساحة ضيقة (' + m.spaceUsagePct + '%) أو التبريد/البطارية على الحافة.';
    }
    votes.push({ roleId: 'hardware', roleTitle: 'العتاد والفيزياء', icon: '🔬', speaker: hwName, aiLevel: hwState.aiLevel, vote: hwVote, comment: hwComment });

    // 3. صوت مدير السوفتوير والصوتيات
    var swState = stf.software;
    var swName = swState.assigneeName || (swState.controller === 'ai' ? 'مدير السوفتوير AI' : 'قسم السوفتوير (بإدارتك)');
    var swVote = 'approve';
    var swComment = 'الواجهة «' + m.osName + '» سلسة (' + m.uxScore + '/100) بأخطاء ' + m.bugRiskPct + '% وجودة صوت ' + m.audioScore + '/100.';
    if (m.bugRiskPct >= 28 || m.freeRamGb < 2.0) {
      swVote = 'reject';
      swComment = m.bugRiskPct >= 28
        ? 'أرفض الإطلاق الآن! نسبة الأعطال ' + m.bugRiskPct + '% ستفجّر أزمة سمعة ومراجعات سلبية.'
        : 'اختناق رام حاد (' + m.freeRamGb + 'GB متبقية)! خفّف الواجهة أو ارفع الذاكرة.';
    } else if (m.bugRiskPct >= 18 || m.audioScore < 52 || m.osProfileId === 'ad_heavy_ui') {
      swVote = 'caution';
      swComment = 'تحفظ برمجي: يُفضّل رفع QA أو إزالة الإعلانات وتحسين الصوتيات قبل الشحن.';
    }
    votes.push({ roleId: 'software', roleTitle: 'السوفتوير والصوتيات', icon: '💻', speaker: swName, aiLevel: swState.aiLevel, vote: swVote, comment: swComment });

    // 4. صوت المدير المالي CFO
    var finState = stf.finance;
    var finName = finState.assigneeName || (finState.controller === 'ai' ? 'المدير المالي AI' : 'القسم المالي (بإدارتك)');
    var minBatchCost = 500 * m.totalBomCost;
    var finVote = 'approve';
    var finComment = 'تكلفة الوحدة $' + m.totalBomCost + ' ممتازة (السعر المقترح $' + rec.balanced + ' بهامش +$' + (rec.balanced - m.totalBomCost) + ').';
    if (minBatchCost > cash) {
      finVote = 'reject';
      finComment = 'إنذار سيولة! تكلفة أقل دفعة تصنيع (500 وحدة = $' + minBatchCost.toLocaleString('en-US') + ') تتجاوز رصيدك النقدي الحالي!';
    } else if (minBatchCost > cash * 0.72 || (m.totalBomCost > 460 && state.company.brandTrust < 35)) {
      finVote = 'caution';
      finComment = 'تحذير مالي: التصنيع سيستهلك معظم سيولتك أو أن الهاتف غالٍ على سمعة العلامة الحالية (' + state.company.brandTrust + '%).';
    }
    votes.push({ roleId: 'finance', roleTitle: 'المالية والتسعير', icon: '📊', speaker: finName, aiLevel: finState.aiLevel, vote: finVote, comment: finComment });

    // رصد التضاربات الحية بين الأقسام (Cross-Department Conflicts)
    if (m.isOvercrowded) {
      conflicts.push({ code: 'DES_VS_HW_SPACE', title: 'تضارب التصميم × العتاد (الغرفة المغلقة)', text: 'قسم التصميم يريد هيكلاً نحيفاً بينما قطع العتاد تجاوزت الحجم المتاح (' + m.spaceUsagePct + '%).' });
    }
    if (m.stabilityPct < 78 && project.design.thicknessMm <= 8.0) {
      conflicts.push({ code: 'DES_VS_HW_HEAT', title: 'تضارب النحافة × التبريد', text: 'النحافة المفرطة مع معالج قوي تسببت باختناق حراري؛ زِد السمك أو رقِّ التبريد.' });
    }
    if (minBatchCost > cash * 0.75) {
      conflicts.push({ code: 'HW_VS_FIN_BOM', title: 'تضارب العتاد × المالية (تكلفة BOM)', text: 'اختيار خامات وقطع رائدة رفع تكلفة الدفعة الأولى فوق حدود السيولة الآمنة.' });
    }
    if (m.osProfileId === 'ad_heavy_ui' && m.designAppeal >= 75) {
      conflicts.push({ code: 'SW_VS_DES_BRAND', title: 'تضارب السوفتوير × التصميم', text: 'هاتف بخامات فاخرة لكنه محمّل بواجهة إعلانات ستُغضب المشترين!' });
    }

    var approveCount = 0, cautionCount = 0, rejectCount = 0;
    for (var v = 0; v < votes.length; v++) {
      if (votes[v].vote === 'approve') approveCount += 1;
      else if (votes[v].vote === 'caution') cautionCount += 1;
      else rejectCount += 1;
    }

    var consensusScore = Math.round(clamp(approveCount * 25 + cautionCount * 14, 0, 100));
    var approved = (rejectCount === 0 && approveCount >= 3);
    var boardroomHypeBonus = approved ? (4 + Math.min(4, getStaffModifiers(state).hiredCount)) : (rejectCount === 0 ? 2 : 0);

    var verdictText = approved
      ? '✅ إجماع مجلس الإدارة! المشروع معتمد إدارياً ويكسب +' + boardroomHypeBonus + '% حماس إطلاق إضافي.'
      : (rejectCount > 0
          ? '⛔ اعتراض داخل المجلس (' + rejectCount + ' رفض)! عالج الملاحظات أو استخدم «التحسين التلقائي» للأقسام.'
          : '⚠️ موافقة مشروطة بتحفظات (' + cautionCount + ' تحذير) — يمكنك الإطلاق أو التحسين لرفع الإجماع.');

    return {
      heldDateText: dateText || '',
      projectId: project.id,
      projectName: project.name,
      votes: votes,
      conflicts: conflicts,
      approveCount: approveCount,
      cautionCount: cautionCount,
      rejectCount: rejectCount,
      consensusScore: consensusScore,
      approved: approved,
      boardroomHypeBonus: boardroomHypeBonus,
      verdictText: verdictText
    };
  }

  PW.Staff = {
    ensureStaffSlice: ensureStaffSlice,
    getRoleState: getRoleState,
    getWeeklyStaffSalaries: getWeeklyStaffSalaries,
    getStaffModifiers: getStaffModifiers,
    canHireOrUpgradeRole: canHireOrUpgradeRole,
    hireOrUpgradeRole: hireOrUpgradeRole,
    setRoleManual: setRoleManual,
    applyDepartmentAutoOptimize: applyDepartmentAutoOptimize,
    evaluateBoardroomMeeting: evaluateBoardroomMeeting
  };
})(window.PW = window.PW || {});
