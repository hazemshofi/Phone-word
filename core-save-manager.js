/* =========================================================
   نظام الحفظ القابل للترقية (Save Manager — Migration v1 -> v19)
   ========================================================= */
(function (PW) {
  'use strict';

  var PREFIX = 'pw_v1_';
  var SETTINGS_KEY = PREFIX + 'settings';
  var SLOTS = [
    { id: 'autosave', label: 'الحفظ التلقائي (Autosave)' },
    { id: 'slot_1', label: 'خانة الحفظ 1' },
    { id: 'slot_2', label: 'خانة الحفظ 2' },
    { id: 'slot_3', label: 'خانة الحفظ 3' }
  ];

  var memoryStore = Object.create(null);
  function storageGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(memoryStore, k) ? memoryStore[k] : null; } }
  function storageSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { memoryStore[k] = v; return false; } }
  function storageRemove(k) { try { window.localStorage.removeItem(k); } catch (e) { delete memoryStore[k]; } }

  var MIGRATIONS = {
    1: function (d) { if (!d.projects) d.projects = { activeProjects: [], selectedProjectId: null, maxConcurrent: 3 }; d.meta.schemaVersion = 2; return d; },
    2: function (d) { d.meta.schemaVersion = 3; return d; },
    3: function (d) { d.meta.schemaVersion = 4; return d; },
    4: function (d) { if (!d.catalog) d.catalog = { releasedPhones: [] }; d.meta.schemaVersion = 5; return d; },
    5: function (d) { d.meta.schemaVersion = 6; return d; },
    6: function (d) { d.meta.schemaVersion = 7; return d; },
    7: function (d) { if (!d.finance) d.finance = { loans: [] }; if (!Array.isArray(d.finance.loans)) d.finance.loans = []; d.meta.schemaVersion = 8; return d; },
    8: function (d) { if (d.company && !Array.isArray(d.company.designLanguages)) d.company.designLanguages = []; d.meta.schemaVersion = 9; return d; },
    9: function (d) { if (!d.market) d.market = {}; if (!Array.isArray(d.market.activeCrises)) d.market.activeCrises = []; if (!Array.isArray(d.market.resolvedCrises)) d.market.resolvedCrises = []; d.meta.schemaVersion = 10; return d; },
    10: function (d) {
      if (!d.supplyChain) d.supplyChain = {};
      if (!d.supplyChain.reputationBySupplier) d.supplyChain.reputationBySupplier = {};
      if (!d.supplyChain.marketPriceIndex) d.supplyChain.marketPriceIndex = {};
      if (!d.supplyChain.lastMeetingWeek) d.supplyChain.lastMeetingWeek = {};
      if (!Array.isArray(d.supplyChain.activeContracts)) d.supplyChain.activeContracts = [];
      d.meta.schemaVersion = 11;
      return d;
    },
    11: function (d) {
      if (!d.rd) d.rd = {};
      if (typeof d.rd.researchPoints !== 'number' || d.rd.researchPoints < 25) d.rd.researchPoints = 25;
      if (!d.rd.budgetTierId) d.rd.budgetTierId = 'minimal';
      if (!Array.isArray(d.rd.unlockedTechIds)) d.rd.unlockedTechIds = [];
      if (!Array.isArray(d.rd.patents)) d.rd.patents = [];
      if (d.rd.activeResearch === undefined) d.rd.activeResearch = null;
      d.meta.schemaVersion = 12;
      return d;
    },
    12: function (d) {
      if (!d.market) d.market = {};
      if (!Array.isArray(d.market.rivals)) d.market.rivals = [];
      if (typeof d.market.playerMarketSharePct !== 'number') d.market.playerMarketSharePct = 0;
      d.meta.schemaVersion = 13;
      return d;
    },
    13: function (d) {
      if (!d.market) d.market = {};
      if (!Array.isArray(d.market.activeEvents)) d.market.activeEvents = [];
      if (!Array.isArray(d.market.awards)) d.market.awards = [];
      if (!d.market.segmentLeaders) d.market.segmentLeaders = {};
      if (d.market.pendingAwardCeremonyId === undefined) d.market.pendingAwardCeremonyId = null;
      if (d.catalog && Array.isArray(d.catalog.releasedPhones)) {
        for (var i = 0; i < d.catalog.releasedPhones.length; i++) {
          if (!Array.isArray(d.catalog.releasedPhones[i].awardsWon)) d.catalog.releasedPhones[i].awardsWon = [];
        }
      }
      d.meta.schemaVersion = 14;
      return d;
    },
    14: function (d) {
      if (!d.supplyChain) d.supplyChain = {};
      if (!Array.isArray(d.supplyChain.customSoCs)) d.supplyChain.customSoCs = [];
      if (d.supplyChain.activeSoCProject === undefined) d.supplyChain.activeSoCProject = null;
      d.meta.schemaVersion = 15;
      return d;
    },
    15: function (d) {
      if (d.projects && Array.isArray(d.projects.activeProjects)) {
        for (var p = 0; p < d.projects.activeProjects.length; p++) {
          var prj = d.projects.activeProjects[p];
          if (!prj.formFactor) prj.formFactor = 'slab';
          if (!prj.foldable) prj.foldable = { hingeId: 'hinge_waterdrop', utgId: 'utg_std', coverDisplayId: 'cover_full' };
        }
      }
      if (d.catalog && Array.isArray(d.catalog.releasedPhones)) {
        for (var r = 0; r < d.catalog.releasedPhones.length; r++) {
          if (!d.catalog.releasedPhones[r].formFactor) d.catalog.releasedPhones[r].formFactor = 'slab';
        }
      }
      d.meta.schemaVersion = 16;
      return d;
    },
    16: function (d) {
      if (!d.company) d.company = {};
      if (!Array.isArray(d.company.ecosystem)) d.company.ecosystem = [];
      if (d.company.activeEcoProject === undefined) d.company.activeEcoProject = null;
      d.meta.schemaVersion = 17;
      return d;
    },
    17: function (d) {
      if (!d.office) d.office = {};
      if (!d.office.mapId) d.office.mapId = 'garage_v1';
      if (!Array.isArray(d.office.unlockedRooms)) d.office.unlockedRooms = ['main_desk', 'design_corner'];
      if (!d.office.stationLevels || typeof d.office.stationLevels !== 'object') d.office.stationLevels = {};
      var keys = ['management', 'design', 'hardware', 'software', 'rd', 'finance'];
      for (var k = 0; k < keys.length; k++) {
        if (typeof d.office.stationLevels[keys[k]] !== 'number') d.office.stationLevels[keys[k]] = 1;
      }
      d.meta.schemaVersion = 18;
      return d;
    },
    18: function (d) {
      if (!d.staff || typeof d.staff !== 'object') d.staff = {};
      var rIds = ['designer', 'hardware', 'software', 'finance'];
      for (var i = 0; i < rIds.length; i++) {
        var r = d.staff[rIds[i]] || {};
        d.staff[rIds[i]] = {
          controller: r.controller || 'player',
          playerId: r.playerId || null,
          assigneeName: r.assigneeName || '',
          aiLevel: typeof r.aiLevel === 'number' ? r.aiLevel : 0,
          hiredDateText: r.hiredDateText || ''
        };
      }
      d.meta.schemaVersion = 19;
      return d;
    }
  };

  function validateSave(data) {
    if (!data || typeof data !== 'object') return { ok: false, reason: 'الملف لا يحتوي على بيانات JSON صالحة.' };
    if (!data.meta || typeof data.meta.schemaVersion !== 'number' || data.meta.schemaVersion < 1) return { ok: false, reason: 'رقم إصدار الحفظ غير صالح.' };
    if (!data.clock || typeof data.clock.year !== 'number' || isNaN(data.clock.year)) return { ok: false, reason: 'بيانات الزمن غير صالحة.' };
    if (!data.finance || typeof data.finance.cash !== 'number' || isNaN(data.finance.cash)) return { ok: false, reason: 'بيانات السيولة غير صالحة.' };
    if (!data.company || typeof data.company !== 'object') return { ok: false, reason: 'بيانات الشركة غير مكتملة.' };
    return { ok: true };
  }

  function migrateIfNeeded(rawData) {
    var data = PW.State.deepClone(rawData);
    var currentTarget = PW.State.SCHEMA_VERSION;
    var ver = data.meta.schemaVersion;
    if (ver < currentTarget) {
      storageSet(PREFIX + 'backup_v' + ver, JSON.stringify(rawData));
      while (ver < currentTarget) {
        if (typeof MIGRATIONS[ver] === 'function') data = MIGRATIONS[ver](data);
        ver += 1;
        data.meta.schemaVersion = ver;
      }
    }
    var safeState = PW.State.deepMergeSafe(PW.State.createDefaultState(), data);
    safeState.meta.schemaVersion = currentTarget;
    safeState.meta.batchBuilt = PW.State.BATCH_BUILT;
    return safeState;
  }

  function saveToSlot(slotId) {
    var state = PW.State.getState();
    if (!state.company.founded) return { ok: false, reason: 'لا توجد شركة مؤسسة للحفظ بعد.' };
    var copy = PW.State.deepClone(state);
    copy.meta.updatedAt = new Date().toISOString();
    copy.clock.speed = 0;
    var payload = JSON.stringify(copy);
    storageSet(PREFIX + 'save_' + slotId, payload);
    PW.EventBus.emit('save:written', { slotId: slotId, bytes: payload.length });
    return { ok: true, bytes: payload.length };
  }

  function loadFromSlot(slotId) {
    var raw = storageGet(PREFIX + 'save_' + slotId);
    if (!raw) return { ok: false, reason: 'هذه الخانة فارغة.' };
    try {
      var parsed = JSON.parse(raw);
      var check = validateSave(parsed);
      if (!check.ok) return check;
      var migrated = migrateIfNeeded(parsed);
      PW.State.dispatch('STATE_REPLACE', { state: migrated });
      return { ok: true, state: migrated };
    } catch (e) { return { ok: false, reason: 'تعذّر قراءة ملف الحفظ.' }; }
  }

  function deleteSlot(slotId) { storageRemove(PREFIX + 'save_' + slotId); PW.EventBus.emit('save:deleted', { slotId: slotId }); }

  function listSlots() {
    var result = [];
    for (var i = 0; i < SLOTS.length; i++) {
      var s = SLOTS[i];
      var raw = storageGet(PREFIX + 'save_' + s.id);
      if (!raw) result.push({ id: s.id, label: s.label, empty: true });
      else {
        try {
          var parsed = JSON.parse(raw);
          result.push({
            id: s.id, label: s.label, empty: false,
            companyName: (parsed.company && parsed.company.name) || 'شركة بدون اسم',
            cash: (parsed.finance && parsed.finance.cash) || 0,
            year: (parsed.clock && parsed.clock.year) || 2026,
            quarter: (parsed.clock && parsed.clock.quarter) || 1,
            week: (parsed.clock && parsed.clock.week) || 1,
            updatedAt: (parsed.meta && parsed.meta.updatedAt) || '',
            schemaVersion: (parsed.meta && parsed.meta.schemaVersion) || 1,
            sizeKB: (raw.length / 1024).toFixed(1)
          });
        } catch (e) { result.push({ id: s.id, label: s.label, empty: true, corrupted: true }); }
      }
    }
    return result;
  }

  function getMostRecentSlotId() {
    var slots = listSlots();
    var bestId = null, bestTime = '';
    for (var i = 0; i < slots.length; i++) if (!slots[i].empty && slots[i].updatedAt >= bestTime) { bestTime = slots[i].updatedAt; bestId = slots[i].id; }
    return bestId;
  }

  function getStorageUsageKB() {
    var totalBytes = 0;
    for (var i = 0; i < SLOTS.length; i++) { var raw = storageGet(PREFIX + 'save_' + SLOTS[i].id); if (raw) totalBytes += raw.length; }
    var setRaw = storageGet(SETTINGS_KEY);
    if (setRaw) totalBytes += setRaw.length;
    return (totalBytes / 1024).toFixed(1);
  }

  function exportCurrentJSON() {
    var copy = PW.State.deepClone(PW.State.getState());
    copy.meta.updatedAt = new Date().toISOString();
    copy.clock.speed = 0;
    return JSON.stringify(copy, null, 2);
  }

  function importFromJSONString(jsonText) {
    try {
      var parsed = JSON.parse(String(jsonText || '').trim());
      var check = validateSave(parsed);
      if (!check.ok) return check;
      var migrated = migrateIfNeeded(parsed);
      PW.State.dispatch('STATE_REPLACE', { state: migrated });
      saveToSlot('autosave');
      return { ok: true };
    } catch (e) { return { ok: false, reason: 'النص المُدخل ليس بصيغة JSON صحيحة.' }; }
  }

  function saveSettings() { storageSet(SETTINGS_KEY, JSON.stringify(PW.State.getSettings())); }
  function loadSettings() {
    var raw = storageGet(SETTINGS_KEY);
    if (!raw) return;
    try { PW.State.dispatch('SETTINGS_UPDATE', JSON.parse(raw)); } catch (e) {}
  }

  PW.SaveManager = {
    SLOTS: SLOTS, saveToSlot: saveToSlot, loadFromSlot: loadFromSlot, deleteSlot: deleteSlot,
    listSlots: listSlots, getMostRecentSlotId: getMostRecentSlotId, getStorageUsageKB: getStorageUsageKB,
    exportCurrentJSON: exportCurrentJSON, importFromJSONString: importFromJSONString,
    saveSettings: saveSettings, loadSettings: loadSettings
  };
})(window.PW = window.PW || {});
