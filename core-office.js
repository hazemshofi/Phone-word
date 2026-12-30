/* =========================================================
   محرك توسعة المقر وغرف العمل والمحطات (Office Engine — Batch 18A)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureOfficeSlice(state) {
    if (!state.office) state.office = {};
    if (!state.company) state.company = {};
    var tier = clamp(Number(state.company.officeTier) || 1, 1, 4);
    state.company.officeTier = tier;

    var tierDef = PW.OfficeData ? PW.OfficeData.getTierDef(tier) : { mapId: 'garage_v1', maxConcurrentProjects: 3 };
    if (!state.office.mapId) state.office.mapId = tierDef.mapId;

    if (!Array.isArray(state.office.unlockedRooms)) {
      state.office.unlockedRooms = ['main_desk', 'design_corner'];
    }
    if (state.office.unlockedRooms.indexOf('main_desk') === -1) state.office.unlockedRooms.unshift('main_desk');
    if (state.office.unlockedRooms.indexOf('design_corner') === -1) state.office.unlockedRooms.push('design_corner');

    if (!state.office.stationLevels || typeof state.office.stationLevels !== 'object') {
      state.office.stationLevels = {};
    }
    var defaults = { management: 1, design: 1, hardware: 1, software: 1, rd: 1, finance: 1 };
    var keys = Object.keys(defaults);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (typeof state.office.stationLevels[k] !== 'number' || state.office.stationLevels[k] < 1) {
        state.office.stationLevels[k] = defaults[k];
      }
    }

    // مزامنة الحد الأقصى للمشاريع المتزامنة مع مستوى المقر
    if (state.projects) {
      state.projects.maxConcurrent = Math.max(3, tierDef.maxConcurrentProjects || 3);
    }
    return state.office;
  }

  function isRoomUnlocked(state, roomId) {
    var off = ensureOfficeSlice(state);
    return off.unlockedRooms.indexOf(roomId) !== -1;
  }

  function getRoomLevel(state, roomId) {
    if (!PW.OfficeData || !isRoomUnlocked(state, roomId)) return 0;
    var def = PW.OfficeData.getRoomDef(roomId);
    if (!def) return 0;
    var off = ensureOfficeSlice(state);
    return clamp(Number(off.stationLevels[def.stationKey]) || 1, 1, 5);
  }

  function getStationMaxLevel(state) {
    var tier = (state && state.company && state.company.officeTier) || 1;
    var def = PW.OfficeData ? PW.OfficeData.getTierDef(tier) : { maxStationLevel: 2 };
    return def.maxStationLevel || 2;
  }

  /* ---------------------------------------------------------
     حساب كافة المكافآت الفيزيائية والمالية والبحثية من غرف العمل الحالية
     --------------------------------------------------------- */
  function getOfficeModifiers(state) {
    var empty = {
      officeTier: 1, unlockedCount: 2,
      designAppealBonus: 0, ergoBonus: 0, creaseBonus: 0,
      extraDissW: 0, rigidityBonus: 0, bomDiscountMult: 1.0,
      uxBonus: 0, audioBonus: 0, bugRiskMult: 1.0,
      weeklyRpBonus: 0, rdCostDiscountMult: 1.0,
      warehouseDiscountMult: 1.0, loanRateDiscountPct: 0,
      launchHypeBonus: 0, totalRoomUpkeep: 0
    };
    if (!PW.OfficeData || !state || !state.company || !state.company.founded) return empty;

    var off = ensureOfficeSlice(state);
    var tier = state.company.officeTier || 1;
    var tierDef = PW.OfficeData.getTierDef(tier);

    var mgmtLv = getRoomLevel(state, 'main_desk');
    var desLv = getRoomLevel(state, 'design_corner');
    var hwLv = getRoomLevel(state, 'hardware_lab');
    var swLv = getRoomLevel(state, 'software_audio_room');
    var rdLv = getRoomLevel(state, 'rd_server_room');
    var finLv = getRoomLevel(state, 'finance_boardroom');

    // نحسب صيانة المحطات فوق المستوى 1 للغرف المفتوحة فقط
    var extraUpkeep = 0;
    var rooms = PW.OfficeData.WORKROOMS;
    for (var i = 0; i < rooms.length; i++) {
      var rm = rooms[i];
      if (!isRoomUnlocked(state, rm.id)) continue;
      var lv = getRoomLevel(state, rm.id);
      if (!rm.defaultUnlocked) extraUpkeep += rm.weeklyUpkeepPerLv * lv;
      else if (lv > 1) extraUpkeep += rm.weeklyUpkeepPerLv * (lv - 1);
    }

    return {
      officeTier: tier,
      unlockedCount: off.unlockedRooms.length,
      // استوديو التصميم الصناعي (لا يمنح زيادة مجانية عند Lv 1 الافتراضي في بداية الكراج حتى يبدأ اللاعب بالترقية، بل يمنح +2 لكل مستوى فوق 1 و+1 أساسي)
      designAppealBonus: desLv > 0 ? Math.round((desLv - 1) * 2.5 + 1) : 0,
      ergoBonus: desLv > 0 ? Number(((desLv - 1) * 1.5).toFixed(1)) : 0,
      creaseBonus: desLv > 0 ? (desLv * 2) : 0,
      // مختبر العتاد والفيزياء
      extraDissW: hwLv > 0 ? Number((hwLv * 0.35).toFixed(2)) : 0,
      rigidityBonus: hwLv > 0 ? (hwLv * 2) : 0,
      bomDiscountMult: hwLv > 0 ? Number(clamp(1 - hwLv * 0.015, 0.90, 1.0).toFixed(3)) : 1.0,
      // غرفة السوفتوير والصوتيات
      uxBonus: swLv > 0 ? (swLv * 2) : 0,
      audioBonus: swLv > 0 ? (swLv * 2) : 0,
      bugRiskMult: swLv > 0 ? Number(clamp(1 - swLv * 0.07, 0.62, 1.0).toFixed(2)) : 1.0,
      // غرفة السيرفرات وR&D
      weeklyRpBonus: rdLv > 0 ? (rdLv * 2) : 0,
      rdCostDiscountMult: rdLv > 0 ? Number(clamp(1 - rdLv * 0.03, 0.85, 1.0).toFixed(2)) : 1.0,
      // قاعة المالية ومجلس الإدارة
      warehouseDiscountMult: finLv > 0 ? Number(clamp(1 - finLv * 0.08, 0.55, 1.0).toFixed(2)) : 1.0,
      loanRateDiscountPct: finLv > 0 ? Number((finLv * 0.6).toFixed(1)) : 0,
      // مكتب القيادة + هيبة المقر
      launchHypeBonus: (tierDef.hypeBonus || 0) + Math.max(0, (mgmtLv - 1) * 2),
      totalRoomUpkeep: Math.round(extraUpkeep)
    };
  }

  function getWeeklyOfficeRpBonus(state) {
    return getOfficeModifiers(state).weeklyRpBonus || 0;
  }

  function getOfficeValuation(state) {
    if (!PW.OfficeData || !state || !state.company || !state.company.founded) return 0;
    ensureOfficeSlice(state);
    var tierDef = PW.OfficeData.getTierDef(state.company.officeTier || 1);
    var val = tierDef.valuation || 35000;
    var rooms = PW.OfficeData.WORKROOMS;
    for (var i = 0; i < rooms.length; i++) {
      var rm = rooms[i];
      if (!isRoomUnlocked(state, rm.id)) continue;
      var lv = getRoomLevel(state, rm.id);
      val += Math.round(rm.roomValueBase * lv);
    }
    return Math.round(val);
  }

  function syncWeeklyOverhead(state) {
    if (!PW.OfficeData || !state || !state.company || !state.finance) return;
    var origin = PW.Presets ? PW.Presets.getOrigin(state.company.originId) : { weeklyOverhead: 2800 };
    var tier = state.company.officeTier || 1;
    var tierDef = PW.OfficeData.getTierDef(tier);
    var baseOver = tier === 1 ? origin.weeklyOverhead : tierDef.weeklyOverhead;
    var mods = getOfficeModifiers(state);
    state.finance.weeklyOverhead = Math.round(baseOver + mods.totalRoomUpkeep);
  }

  /* ---------------------------------------------------------
     ترقية مستوى المقر الرئيسي (Tier 1 -> 2 -> 3 -> 4)
     --------------------------------------------------------- */
  function canUpgradeOfficeTier(state) {
    if (!PW.OfficeData) return { ok: false, reason: 'بيانات المقر غير محمّلة.' };
    ensureOfficeSlice(state);
    var curTier = state.company.officeTier || 1;
    if (curTier >= 4) return { ok: false, reason: 'وصلت لأعلى مستوى مقر عالمي (البرج العالمي)!' };

    var nextDef = PW.OfficeData.getTierDef(curTier + 1);
    var trust = state.company.brandTrust || 0;
    var releasedCount = (state.catalog && state.catalog.releasedPhones) ? state.catalog.releasedPhones.length : 0;

    if (releasedCount < nextDef.minReleasedPhones) {
      return { ok: false, reason: 'يتطلب إطلاق ' + nextDef.minReleasedPhones + ' هاتف بالسوق أولاً (لديك ' + releasedCount + ').' };
    }
    if (trust < nextDef.minTrust) {
      return { ok: false, reason: 'يتطلب ثقة جمهور ' + nextDef.minTrust + '%+ (ثقتك الحالية ' + trust + '%).' };
    }
    if (state.finance.cash < nextDef.upgradeCost) {
      return { ok: false, reason: 'السيولة غير كافية ($' + nextDef.upgradeCost.toLocaleString('en-US') + ').' };
    }
    return { ok: true, nextTier: nextDef };
  }

  function upgradeOfficeTier(state, pushLedgerFn, dateText) {
    var chk = canUpgradeOfficeTier(state);
    if (!chk.ok) return chk;
    var next = chk.nextTier;

    state.finance.cash -= next.upgradeCost;
    state.company.officeTier = next.tier;
    state.office.mapId = next.mapId;
    state.projects.maxConcurrent = next.maxConcurrentProjects;
    if (next.trustBonusOnUpgrade > 0) {
      state.company.brandTrust = Math.min(100, (state.company.brandTrust || 20) + next.trustBonusOnUpgrade);
    }
    syncWeeklyOverhead(state);
    pushLedgerFn(-next.upgradeCost, 'office_upgrade', 'توسعة والانتقال إلى «' + next.name + '» (مستوى ' + next.tier + ')');

    return { ok: true, tierDef: next, dateText: dateText };
  }

  /* ---------------------------------------------------------
     فتح غرفة عمل جديدة
     --------------------------------------------------------- */
  function canUnlockRoom(state, roomId) {
    if (!PW.OfficeData) return { ok: false, reason: 'بيانات المقر غير محمّلة.' };
    var off = ensureOfficeSlice(state);
    var def = PW.OfficeData.getRoomDef(roomId);
    if (!def) return { ok: false, reason: 'غرفة غير صالحة.' };
    if (isRoomUnlocked(state, roomId)) return { ok: false, reason: 'هذه الغرفة مفتوحة بالفعل!' };

    var curTier = state.company.officeTier || 1;
    var tierDef = PW.OfficeData.getTierDef(curTier);
    if (curTier < def.minOfficeTier) {
      return { ok: false, reason: 'يتطلب ترقية المقر إلى المستوى ' + def.minOfficeTier + ' أولاً.' };
    }
    if (off.unlockedRooms.length >= tierDef.maxRooms) {
      return { ok: false, reason: 'امتلات مساحة المقر الحالي (' + off.unlockedRooms.length + '/' + tierDef.maxRooms + ' غرف) — رقِّ المقر أولاً!' };
    }
    if (state.finance.cash < def.unlockCost) {
      return { ok: false, reason: 'السيولة غير كافية ($' + def.unlockCost.toLocaleString('en-US') + ').' };
    }
    return { ok: true, room: def };
  }

  function unlockRoom(state, roomId, pushLedgerFn) {
    var chk = canUnlockRoom(state, roomId);
    if (!chk.ok) return chk;
    var def = chk.room;

    state.finance.cash -= def.unlockCost;
    state.office.unlockedRooms.push(def.id);
    state.office.stationLevels[def.stationKey] = 1;
    syncWeeklyOverhead(state);
    pushLedgerFn(-def.unlockCost, 'office_room', 'تجهيز وفتح «' + def.name + '» داخل المقر');

    return { ok: true, room: def };
  }

  /* ---------------------------------------------------------
     ترقية محطة عمل داخل غرفة مفتوحة (Lv 1 -> 5)
     --------------------------------------------------------- */
  function canUpgradeStation(state, roomId) {
    if (!PW.OfficeData) return { ok: false, reason: 'بيانات المقر غير محمّلة.' };
    ensureOfficeSlice(state);
    var def = PW.OfficeData.getRoomDef(roomId);
    if (!def) return { ok: false, reason: 'غرفة غير صالحة.' };
    if (!isRoomUnlocked(state, roomId)) return { ok: false, reason: 'افتح هذه الغرفة أولاً.' };

    var curLv = getRoomLevel(state, roomId);
    var maxLv = getStationMaxLevel(state);
    if (curLv >= 5) return { ok: false, reason: 'وصلت لأقصى مستوى هندسي (Lv 5)!' };
    if (curLv >= maxLv) return { ok: false, reason: 'يتطلب ترقية المقر للمستوى ' + ((state.company.officeTier || 1) + 1) + ' لفتح المستوى ' + (curLv + 1) + '.' };

    var cost = PW.OfficeData.getStationUpgradeCost(def, curLv);
    if (state.finance.cash < cost) {
      return { ok: false, reason: 'السيولة غير كافية ($' + cost.toLocaleString('en-US') + ').' };
    }
    return { ok: true, room: def, nextLevel: curLv + 1, cost: cost };
  }

  function upgradeStation(state, roomId, pushLedgerFn) {
    var chk = canUpgradeStation(state, roomId);
    if (!chk.ok) return chk;

    state.finance.cash -= chk.cost;
    state.office.stationLevels[chk.room.stationKey] = chk.nextLevel;
    syncWeeklyOverhead(state);
    pushLedgerFn(-chk.cost, 'office_station', 'ترقية «' + chk.room.name + '» إلى المستوى ' + chk.nextLevel);

    return { ok: true, room: chk.room, newLevel: chk.nextLevel, cost: chk.cost };
  }

  /* ---------------------------------------------------------
     التحديث الأسبوعي للمقر (توليد نقاط RP من غرفة السيرفرات)
     --------------------------------------------------------- */
  function processWeeklyOffice(state) {
    if (!PW.OfficeData || !state || !state.company || !state.company.founded) return { events: [], rpAdded: 0 };
    var mods = getOfficeModifiers(state);
    var rpAdded = mods.weeklyRpBonus || 0;
    if (rpAdded > 0 && state.rd) {
      state.rd.researchPoints = Number(((state.rd.researchPoints || 0) + rpAdded).toFixed(1));
    }
    return { events: [], rpAdded: rpAdded };
  }

  function getOfficeSummary(state) {
    ensureOfficeSlice(state);
    var tier = state.company.officeTier || 1;
    var tierDef = PW.OfficeData.getTierDef(tier);
    var nextTierDef = tier < 4 ? PW.OfficeData.getTierDef(tier + 1) : null;
    var mods = getOfficeModifiers(state);
    return {
      tier: tier,
      tierDef: tierDef,
      nextTierDef: nextTierDef,
      maxStationLevel: tierDef.maxStationLevel,
      unlockedRoomsCount: state.office.unlockedRooms.length,
      maxRoomsInTier: tierDef.maxRooms,
      totalRoomsCatalog: PW.OfficeData.WORKROOMS.length,
      valuation: getOfficeValuation(state),
      mods: mods
    };
  }

  PW.Office = {
    ensureOfficeSlice: ensureOfficeSlice,
    isRoomUnlocked: isRoomUnlocked,
    getRoomLevel: getRoomLevel,
    getStationMaxLevel: getStationMaxLevel,
    getOfficeModifiers: getOfficeModifiers,
    getWeeklyOfficeRpBonus: getWeeklyOfficeRpBonus,
    getOfficeValuation: getOfficeValuation,
    syncWeeklyOverhead: syncWeeklyOverhead,
    canUpgradeOfficeTier: canUpgradeOfficeTier,
    upgradeOfficeTier: upgradeOfficeTier,
    canUnlockRoom: canUnlockRoom,
    unlockRoom: unlockRoom,
    canUpgradeStation: canUpgradeStation,
    upgradeStation: upgradeStation,
    processWeeklyOffice: processWeeklyOffice,
    getOfficeSummary: getOfficeSummary
  };
})(window.PW = window.PW || {});
