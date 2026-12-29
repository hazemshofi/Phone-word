/* =========================================================
   نظام الحفظ القابل للترقية (Save Manager)
   5 طبقات أمان: Migration Pipeline + Deep Merge + Pre-Migration Backup
   + Quota Monitor + JSON Export/Import Validator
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

  // ذاكرة بديلة إذا كان المتصفح أو WebView يمنع localStorage
  var memoryStore = Object.create(null);

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
      return true;
    } catch (e) {
      memoryStore[key] = val;
      return false;
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      delete memoryStore[key];
    }
  }

  // جدول دوال الترحيل التسلسلي (جاهز لاستقبال 1->2 ثم 2->3 حتى 30)
  var MIGRATIONS = {
    // مثال جاهز للدفعة 2:
    // 1: function (data) { data.meta.schemaVersion = 2; return data; }
  };

  function validateSave(data) {
    if (!data || typeof data !== 'object') {
      return { ok: false, reason: 'الملف لا يحتوي على بيانات JSON صالحة.' };
    }
    if (!data.meta || typeof data.meta.schemaVersion !== 'number' || data.meta.schemaVersion < 1) {
      return { ok: false, reason: 'رقم إصدار الحفظ (schemaVersion) غير موجود أو تالف.' };
    }
    if (!data.clock || typeof data.clock.year !== 'number' || isNaN(data.clock.year)) {
      return { ok: false, reason: 'بيانات الزمن غير صالحة.' };
    }
    if (!data.finance || typeof data.finance.cash !== 'number' || isNaN(data.finance.cash)) {
      return { ok: false, reason: 'بيانات السيولة المالية تحتوي على قيم غير صالحة.' };
    }
    if (!data.company || typeof data.company !== 'object') {
      return { ok: false, reason: 'بيانات الشركة غير مكتملة.' };
    }
    return { ok: true };
  }

  function migrateIfNeeded(rawData) {
    var data = PW.State.deepClone(rawData);
    var currentTarget = PW.State.SCHEMA_VERSION;
    var ver = data.meta.schemaVersion;

    if (ver < currentTarget) {
      // طبقة أمان 3: حفظ نسخة طوارئ قبل الترحيل
      storageSet(PREFIX + 'backup_v' + ver, JSON.stringify(rawData));

      while (ver < currentTarget) {
        if (typeof MIGRATIONS[ver] === 'function') {
          data = MIGRATIONS[ver](data);
        }
        ver += 1;
        data.meta.schemaVersion = ver;
      }
    }

    // طبقة أمان 2: دمج عميق فوق القيم الافتراضية الحديثة
    var safeState = PW.State.deepMergeSafe(PW.State.createDefaultState(), data);
    safeState.meta.schemaVersion = currentTarget;
    safeState.meta.batchBuilt = PW.State.BATCH_BUILT;
    return safeState;
  }

  function saveToSlot(slotId) {
    var state = PW.State.getState();
    if (!state.company.founded) {
      return { ok: false, reason: 'لا توجد شركة مؤسسة للحفظ بعد.' };
    }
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
    } catch (e) {
      return { ok: false, reason: 'تعذّر قراءة ملف الحفظ (صيغة تالفة).' };
    }
  }

  function deleteSlot(slotId) {
    storageRemove(PREFIX + 'save_' + slotId);
    PW.EventBus.emit('save:deleted', { slotId: slotId });
  }

  function listSlots() {
    var result = [];
    for (var i = 0; i < SLOTS.length; i++) {
      var s = SLOTS[i];
      var raw = storageGet(PREFIX + 'save_' + s.id);
      if (!raw) {
        result.push({ id: s.id, label: s.label, empty: true });
      } else {
        try {
          var parsed = JSON.parse(raw);
          result.push({
            id: s.id,
            label: s.label,
            empty: false,
            companyName: (parsed.company && parsed.company.name) || 'شركة بدون اسم',
            cash: (parsed.finance && parsed.finance.cash) || 0,
            year: (parsed.clock && parsed.clock.year) || 2026,
            quarter: (parsed.clock && parsed.clock.quarter) || 1,
            week: (parsed.clock && parsed.clock.week) || 1,
            updatedAt: (parsed.meta && parsed.meta.updatedAt) || '',
            schemaVersion: (parsed.meta && parsed.meta.schemaVersion) || 1,
            sizeKB: (raw.length / 1024).toFixed(1)
          });
        } catch (e) {
          result.push({ id: s.id, label: s.label, empty: true, corrupted: true });
        }
      }
    }
    return result;
  }

  function hasAnySave() {
    var slots = listSlots();
    for (var i = 0; i < slots.length; i++) {
      if (!slots[i].empty) return true;
    }
    return false;
  }

  function getMostRecentSlotId() {
    var slots = listSlots();
    var bestId = null;
    var bestTime = '';
    for (var i = 0; i < slots.length; i++) {
      if (!slots[i].empty && slots[i].updatedAt >= bestTime) {
        bestTime = slots[i].updatedAt;
        bestId = slots[i].id;
      }
    }
    return bestId;
  }

  function getStorageUsageKB() {
    var totalBytes = 0;
    for (var i = 0; i < SLOTS.length; i++) {
      var raw = storageGet(PREFIX + 'save_' + SLOTS[i].id);
      if (raw) totalBytes += raw.length;
    }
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
    } catch (e) {
      return { ok: false, reason: 'النص المُدخل ليس بصيغة JSON صحيحة.' };
    }
  }

  function saveSettings() {
    storageSet(SETTINGS_KEY, JSON.stringify(PW.State.getSettings()));
  }

  function loadSettings() {
    var raw = storageGet(SETTINGS_KEY);
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      PW.State.dispatch('SETTINGS_UPDATE', parsed);
    } catch (e) {
      // تجاهل الإعدادات التالفة واستخدم الافتراضي
    }
  }

  PW.SaveManager = {
    SLOTS: SLOTS,
    saveToSlot: saveToSlot,
    loadFromSlot: loadFromSlot,
    deleteSlot: deleteSlot,
    listSlots: listSlots,
    hasAnySave: hasAnySave,
    getMostRecentSlotId: getMostRecentSlotId,
    getStorageUsageKB: getStorageUsageKB,
    exportCurrentJSON: exportCurrentJSON,
    importFromJSONString: importFromJSONString,
    saveSettings: saveSettings,
    loadSettings: loadSettings
  };
})(window.PW = window.PW || {});
