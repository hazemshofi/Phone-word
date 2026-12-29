/* =========================================================
   الحالة المركزية للعبة (12 شريحة - Schema v3 | Batch 3)
   ========================================================= */
(function (PW) {
  'use strict';

  var SCHEMA_VERSION = 3;
  var BATCH_BUILT = 3;

  function generateId(prefix) {
    var rand = Math.floor(Math.random() * 1000000).toString(36);
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + rand;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isPlainObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
  }

  function deepMergeSafe(base, override) {
    if (!isPlainObject(base)) return override !== undefined ? deepClone(override) : base;
    var result = deepClone(base);
    if (!isPlainObject(override)) return result;
    var keys = Object.keys(override);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (isPlainObject(result[k]) && isPlainObject(override[k])) {
        result[k] = deepMergeSafe(result[k], override[k]);
      } else if (override[k] !== undefined) {
        result[k] = deepClone(override[k]);
      }
    }
    return result;
  }

  function createDefaultDesign() {
    return {
      lengthMm: 161.0,
      widthMm: 75.2,
      thicknessMm: 8.3,
      edgeProfile: 'micro_curve',
      frameMaterial: 'aluminum',
      backMaterial: 'glass_matte',
      cameraIsland: 'vertical_triple',
      frontCutout: 'punch_center',
      bezelProfile: 'slim',
      backColorId: 'glacier_blue',
      frameColorId: 'graphite'
    };
  }

  function createDefaultHardware() {
    return {
      socId: 'dimensa_v7200',
      memoryId: '8_256_ufs3',
      displayId: 'orient_oled_120',
      mainCamId: 'sensora_108_std',
      secCamId: 'sec_uw12',
      coolingId: 'copper_pipe',
      batteryChemId: 'lipo_std',
      batteryMah: 5000,
      chargingId: '67w',
      wirelessId: 'none',
      ipRatingId: 'ip54'
    };
  }

  function createNewProjectObject(name) {
    return {
      id: generateId('prj'),
      name: String(name || 'نموذج هاتف جديد').trim(),
      formFactor: 'slab',
      stage: 'design',
      createdAt: new Date().toISOString(),
      design: createDefaultDesign(),
      hardware: createDefaultHardware(),
      software: {},
      audio: {},
      business: {},
      boardroom: { conflicts: [], votes: {} },
      extensions: {}
    };
  }

  function createDefaultSettings() {
    return {
      theme: 'dark',
      autosaveQuarterly: true,
      soundEffects: true,
      language: 'ar'
    };
  }

  function createDefaultState() {
    var now = new Date().toISOString();
    return {
      meta: {
        schemaVersion: SCHEMA_VERSION,
        batchBuilt: BATCH_BUILT,
        saveId: generateId('save'),
        createdAt: now,
        updatedAt: now,
        mode: 'solo',
        roomCode: null,
        syncVersion: 0
      },
      clock: {
        year: 2026,
        quarter: 1,
        week: 1,
        day: 1,
        totalDays: 0,
        speed: 0,
        eraLevel: 1.0
      },
      company: {
        founded: false,
        name: '',
        founderName: '',
        logoId: 'chip',
        accentColor: '#38bdf8',
        originId: 'garage',
        specialtyId: 'hardware',
        brandTrust: 20,
        hype: 10,
        officeTier: 1,
        designLanguages: [],
        ecosystem: []
      },
      finance: {
        cash: 250000,
        creditScore: 70,
        weeklyOverhead: 2800,
        loans: [],
        quarterlyReports: [],
        recentLedger: [],
        quarterIncome: 0,
        quarterExpense: 0
      },
      staff: {
        designer: { controller: 'player', playerId: null, aiLevel: 0 },
        hardware: { controller: 'player', playerId: null, aiLevel: 0 },
        software: { controller: 'player', playerId: null, aiLevel: 0 },
        finance: { controller: 'player', playerId: null, aiLevel: 0 }
      },
      projects: {
        activeProjects: [],
        selectedProjectId: null,
        maxConcurrent: 3
      },
      catalog: {
        releasedPhones: []
      },
      supplyChain: {
        reputationBySupplier: {},
        activeContracts: [],
        pendingShipments: [],
        customSoCs: []
      },
      rd: {
        researchPoints: 0,
        unlockedTechIds: ['li_poly_std', 'graphite_sheet', 'frame_plastic', 'frame_alu'],
        activeResearch: null
      },
      market: {
        rivals: [],
        trends: { gaming: 1.0, camera: 1.0, battery: 1.0, slim: 1.0 },
        activeEvents: [],
        awards: []
      },
      office: {
        mapId: 'garage_v1',
        unlockedRooms: ['main_desk', 'design_corner'],
        stationLevels: { design: 1, hardware: 1, software: 1, finance: 1 }
      },
      logs: []
    };
  }

  var state = createDefaultState();
  var settings = createDefaultSettings();

  var runtime = {
    activeRoute: 'dashboard',
    activeModal: null,
    projectWorkspaceMode: 'design', // design | hardware
    studioAngle: 'back',            // back | front | side | internal
    studioSubTab: 'dims',           // dims | materials | style
    hardwareSubTab: 'compute',      // compute | display_cam | power_cool
    officeCamera: { x: 0, y: 0 },
    playersOnline: {},
    livePhysicsCache: {}
  };

  function formatShortDate(clock) {
    return 'سنة ' + clock.year + ' • ربع ' + clock.quarter + ' • أسبوع ' + clock.week;
  }

  function addLog(type, message) {
    state.logs.unshift({
      id: generateId('log'),
      dateText: formatShortDate(state.clock),
      type: type || 'info',
      message: String(message || '')
    });
    if (state.logs.length > 60) state.logs.length = 60;
  }

  function pushLedger(amount, category, label) {
    var entry = {
      id: generateId('tx'),
      dateText: formatShortDate(state.clock),
      amount: amount,
      category: category || 'general',
      label: label || ''
    };
    state.finance.recentLedger.unshift(entry);
    if (state.finance.recentLedger.length > 100) state.finance.recentLedger.length = 100;
    if (amount >= 0) state.finance.quarterIncome += amount;
    else state.finance.quarterExpense += Math.abs(amount);
  }

  function findProject(id) {
    var list = state.projects.activeProjects;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function dispatch(actionType, payload) {
    payload = payload || {};
    var now = new Date().toISOString();

    switch (actionType) {
      case 'COMPANY_FOUND': {
        state = createDefaultState();
        var origin = PW.Presets.getOrigin(payload.originId);
        state.company.founded = true;
        state.company.name = String(payload.name || 'شركتي التقنية').trim();
        state.company.founderName = String(payload.founderName || 'المؤسس').trim();
        state.company.logoId = payload.logoId || 'chip';
        state.company.accentColor = payload.accentColor || '#38bdf8';
        state.company.originId = origin.id;
        state.company.specialtyId = payload.specialtyId || 'hardware';
        state.company.brandTrust = origin.brandTrust;

        state.finance.cash = origin.cash;
        state.finance.weeklyOverhead = origin.weeklyOverhead;

        pushLedger(origin.cash, 'capital', 'رأس المال التأسيسي (' + origin.name + ')');
        addLog('finance', 'تم تأسيس شركة «' + state.company.name + '» برأس مال $' + origin.cash.toLocaleString('en-US') + '.');
        addLog('info', 'قسم التصميم وقسم مهندس العتاد مفتوحان الآن! ابدأ هندسة أول هاتف من تبويب «المشاريع».');

        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        PW.EventBus.emit('company:founded', state.company);
        break;
      }

      case 'PROJECT_CREATE': {
        if (state.projects.activeProjects.length >= state.projects.maxConcurrent) return;
        var prj = createNewProjectObject(payload.name || (state.company.name + ' 1'));
        state.projects.activeProjects.unshift(prj);
        state.projects.selectedProjectId = prj.id;
        addLog('info', 'تم فتح مشروع هاتف جديد «' + prj.name + '» على طاولة التصميم والعتاد.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('project:changed', { project: prj });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_SELECT': {
        state.projects.selectedProjectId = payload.projectId || null;
        PW.EventBus.emit('project:selected', { projectId: state.projects.selectedProjectId });
        break;
      }

      case 'PROJECT_DELETE': {
        var list = state.projects.activeProjects;
        for (var i = list.length - 1; i >= 0; i--) {
          if (list[i].id === payload.projectId) list.splice(i, 1);
        }
        if (state.projects.selectedProjectId === payload.projectId) {
          state.projects.selectedProjectId = list.length ? list[0].id : null;
        }
        state.meta.updatedAt = now;
        PW.EventBus.emit('project:changed', { project: null });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_RENAME': {
        var targetP = findProject(payload.projectId);
        if (!targetP) return;
        targetP.name = String(payload.name || '').trim() || targetP.name;
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: targetP });
        break;
      }

      case 'DESIGN_UPDATE': {
        var proj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!proj) return;
        var patch = payload.patch || {};
        var keys = Object.keys(patch);
        for (var k = 0; k < keys.length; k++) {
          proj.design[keys[k]] = patch[keys[k]];
        }
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: proj });
        break;
      }

      case 'HARDWARE_UPDATE': {
        var hProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!hProj) return;
        if (!hProj.hardware || typeof hProj.hardware !== 'object') {
          hProj.hardware = createDefaultHardware();
        }
        var hPatch = payload.patch || {};
        var hKeys = Object.keys(hPatch);
        for (var hk = 0; hk < hKeys.length; hk++) {
          hProj.hardware[hKeys[hk]] = hPatch[hKeys[hk]];
        }
        state.meta.updatedAt = now;
        PW.EventBus.emit('hardware:updated', { project: hProj });
        break;
      }

      case 'DESIGN_LOCK_STAGE': {
        var lp = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!lp) return;
        if (lp.stage === 'design') lp.stage = 'hardware';
        addLog('info', 'تم اعتماد هيكل «' + lp.name + '» وانتقاله إلى طاولة مهندس العتاد.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('project:changed', { project: lp });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'HARDWARE_LOCK_STAGE': {
        var hp = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!hp) return;
        hp.stage = 'prototype_ready';
        addLog('finance', 'اكتمل تجميع العتاد لمشروع «' + hp.name + '»! النموذج جاهز لمختبر الاختبارات الفيزيائية (الدفعة 4).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('project:changed', { project: hp });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'TIME_SET_SPEED': {
        var spd = Number(payload.speed);
        if ([0, 1, 2, 4].indexOf(spd) === -1) spd = 0;
        state.clock.speed = spd;
        PW.EventBus.emit('time:speed', { speed: spd });
        break;
      }

      case 'TIME_TICK_DAY': {
        var c = state.clock;
        c.totalDays += 1;
        c.day += 1;

        var newWeek = false;
        var newQuarter = false;
        var newYear = false;

        if (c.day > 7) { c.day = 1; c.week += 1; newWeek = true; }
        if (c.week > 12) { c.week = 1; c.quarter += 1; newQuarter = true; }
        if (c.quarter > 4) {
          c.quarter = 1;
          c.year += 1;
          c.eraLevel = Number((c.eraLevel + 0.15).toFixed(2));
          newYear = true;
        }

        if (newWeek && state.company.founded) {
          var cost = state.finance.weeklyOverhead;
          state.finance.cash -= cost;
          pushLedger(-cost, 'overhead', 'مصاريف تشغيل وإيجار المقر الأسبوعية');
          if (state.finance.cash < 25000 && state.finance.cash + cost >= 25000) {
            addLog('warning', 'تحذير سيولة: انخفض الرصيد النقدي تحت $25,000!');
          }
        }

        if (newQuarter && state.company.founded) {
          var prevQ = c.quarter === 1 ? 4 : c.quarter - 1;
          var prevY = c.quarter === 1 ? c.year - 1 : c.year;
          var net = state.finance.quarterIncome - state.finance.quarterExpense;
          state.finance.quarterlyReports.unshift({
            period: 'Q' + prevQ + ' ' + prevY,
            income: state.finance.quarterIncome,
            expense: state.finance.quarterExpense,
            net: net,
            endingCash: state.finance.cash
          });
          if (state.finance.quarterlyReports.length > 40) state.finance.quarterlyReports.length = 40;
          state.finance.quarterIncome = 0;
          state.finance.quarterExpense = 0;
          addLog('finance', 'إغلاق تقرير Q' + prevQ + ' ' + prevY + ' — صافي الربع: ' + (net >= 0 ? '+$' : '-$') + Math.abs(net).toLocaleString('en-US'));
        }

        if (newYear && state.company.founded) {
          addLog('info', 'بداية عام ' + c.year + '! ارتفع معيار السوق التقني إلى المستوى ' + c.eraLevel + '.');
        }

        state.meta.updatedAt = now;
        PW.EventBus.emit('time:day', { clock: c, newWeek: newWeek, newQuarter: newQuarter, newYear: newYear });
        if (newWeek) PW.EventBus.emit('time:week', { clock: c });
        if (newQuarter) PW.EventBus.emit('time:quarter', { clock: c });
        if (newYear) PW.EventBus.emit('time:year', { clock: c });
        break;
      }

      case 'STATE_REPLACE': {
        state = deepMergeSafe(createDefaultState(), payload.state);
        // ضمان وجود كائن hardware كامل في كل المشاريع المحمّلة
        var prjs = state.projects.activeProjects || [];
        for (var pIdx = 0; pIdx < prjs.length; pIdx++) {
          prjs[pIdx].design = deepMergeSafe(createDefaultDesign(), prjs[pIdx].design || {});
          prjs[pIdx].hardware = deepMergeSafe(createDefaultHardware(), prjs[pIdx].hardware || {});
        }
        state.clock.speed = 0;
        PW.EventBus.emit('state:loaded', { state: state });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'SETTINGS_UPDATE': {
        settings = deepMergeSafe(settings, payload);
        PW.EventBus.emit('settings:changed', settings);
        break;
      }

      default:
        break;
    }
  }

  PW.State = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    BATCH_BUILT: BATCH_BUILT,
    createDefaultState: createDefaultState,
    createDefaultSettings: createDefaultSettings,
    createDefaultDesign: createDefaultDesign,
    createDefaultHardware: createDefaultHardware,
    deepClone: deepClone,
    deepMergeSafe: deepMergeSafe,
    getState: function () { return state; },
    getSettings: function () { return settings; },
    getRuntime: function () { return runtime; },
    findProject: findProject,
    dispatch: dispatch
  };
})(window.PW = window.PW || {});
