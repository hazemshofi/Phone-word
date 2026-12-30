/* =========================================================
   الحالة المركزية للعبة (12 شريحة - Schema v19 | Batch 19A)
   ========================================================= */
(function (PW) {
  'use strict';

  var SCHEMA_VERSION = 19;
  var BATCH_BUILT = 19;

  function generateId(prefix) {
    var rand = Math.floor(Math.random() * 1000000).toString(36);
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + rand;
  }

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function isPlainObject(val) { return val !== null && typeof val === 'object' && !Array.isArray(val); }

  function deepMergeSafe(base, override) {
    if (!isPlainObject(base)) return override !== undefined ? deepClone(override) : base;
    var result = deepClone(base);
    if (!isPlainObject(override)) return result;
    var keys = Object.keys(override);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (isPlainObject(result[k]) && isPlainObject(override[k])) result[k] = deepMergeSafe(result[k], override[k]);
      else if (override[k] !== undefined) result[k] = deepClone(override[k]);
    }
    return result;
  }

  function createDefaultDesign() {
    return {
      lengthMm: 161.0, widthMm: 75.2, thicknessMm: 8.2,
      edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte',
      cameraIsland: 'vertical_triple', frontCutout: 'punch_center', bezelProfile: 'slim',
      backColorId: 'glacier_blue', frameColorId: 'graphite',
      backPatternId: 'none', gradientStyleId: 'diag', secondaryColorId: 'match'
    };
  }

  function createDefaultHardware() {
    return {
      socId: 'dimensa_v7100', displayId: 'orient_oled_120',
      mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12',
      coolingId: 'vapor_std', batteryChemId: 'lipo_std',
      batteryMah: 5000, chargingId: 'chg_67',
      wirelessCharging: false, memoryId: 'ram8_256', ipRatingId: 'ip54'
    };
  }

  function createDefaultSoftware() {
    return { osProfileId: 'balanced_ui', cameraAlgoId: 'cam_hdr', qaLevelId: 'qa_std', updatePolicyId: 'upd_3y', osCustomName: '' };
  }

  function createDefaultAudio() {
    return { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', micId: 'mic_enc', hapticId: 'z_linear', tuningId: 'tune_inhouse', headphoneJack: false };
  }

  function createDefaultFoldable() {
    return { hingeId: 'hinge_waterdrop', utgId: 'utg_std', coverDisplayId: 'cover_full' };
  }

  function createNewProjectObject(name) {
    return {
      id: generateId('prj'), name: String(name || 'نموذج هاتف جديد').trim(),
      formFactor: 'slab', stage: 'design', createdAt: new Date().toISOString(),
      design: createDefaultDesign(), hardware: createDefaultHardware(),
      software: createDefaultSoftware(), audio: createDefaultAudio(),
      foldable: createDefaultFoldable(),
      business: {}, labReport: null, boardroom: { conflicts: [], votes: [], lastReport: null }, extensions: {}
    };
  }

  function normalizeProject(p) {
    var base = createNewProjectObject(p && p.name);
    var merged = deepMergeSafe(base, p || {});
    if (['slab', 'flip', 'fold'].indexOf(merged.formFactor) === -1) merged.formFactor = 'slab';
    merged.design = deepMergeSafe(createDefaultDesign(), merged.design);
    merged.hardware = deepMergeSafe(createDefaultHardware(), merged.hardware);
    merged.software = deepMergeSafe(createDefaultSoftware(), merged.software);
    merged.audio = deepMergeSafe(createDefaultAudio(), merged.audio);
    merged.foldable = deepMergeSafe(createDefaultFoldable(), merged.foldable);
    if (!merged.boardroom) merged.boardroom = { conflicts: [], votes: [], lastReport: null };
    return merged;
  }

  function createDefaultSettings() {
    return { theme: 'dark', autosaveQuarterly: true, soundEffects: true, language: 'ar' };
  }

  function createDefaultState() {
    var now = new Date().toISOString();
    return {
      meta: { schemaVersion: SCHEMA_VERSION, batchBuilt: BATCH_BUILT, saveId: generateId('save'), createdAt: now, updatedAt: now, mode: 'solo', roomCode: null, syncVersion: 0 },
      clock: { year: 2026, quarter: 1, week: 1, day: 1, totalDays: 0, speed: 0, eraLevel: 1.0 },
      company: {
        founded: false, name: '', founderName: '', logoId: 'chip', accentColor: '#38bdf8',
        originId: 'garage', specialtyId: 'hardware', brandTrust: 20, hype: 10,
        officeTier: 1, designLanguages: [], ecosystem: [], activeEcoProject: null
      },
      finance: { cash: 250000, creditScore: 70, weeklyOverhead: 2800, loans: [], quarterlyReports: [], recentLedger: [], quarterIncome: 0, quarterExpense: 0 },
      staff: {
        designer: { controller: 'player', playerId: null, assigneeName: '', aiLevel: 0, hiredDateText: '' },
        hardware: { controller: 'player', playerId: null, assigneeName: '', aiLevel: 0, hiredDateText: '' },
        software: { controller: 'player', playerId: null, assigneeName: '', aiLevel: 0, hiredDateText: '' },
        finance: { controller: 'player', playerId: null, assigneeName: '', aiLevel: 0, hiredDateText: '' }
      },
      projects: { activeProjects: [], selectedProjectId: null, maxConcurrent: 3 },
      catalog: { releasedPhones: [] },
      supplyChain: {
        reputationBySupplier: {}, marketPriceIndex: {}, lastMeetingWeek: {},
        activeContracts: [], pendingShipments: [],
        customSoCs: [],
        activeSoCProject: null
      },
      rd: {
        researchPoints: 25,
        budgetTierId: 'minimal',
        unlockedTechIds: [],
        patents: [],
        activeResearch: null
      },
      market: {
        rivals: [],
        playerMarketSharePct: 0,
        trends: { gaming: 1.0, camera: 1.0, battery: 1.0, slim: 1.0 },
        activeTrend: null,
        segmentLeaders: {},
        activeEvents: [],
        activeCrises: [],
        resolvedCrises: [],
        awards: [],
        pendingAwardCeremonyId: null
      },
      office: {
        mapId: 'garage_v1',
        unlockedRooms: ['main_desk', 'design_corner'],
        stationLevels: { management: 1, design: 1, hardware: 1, software: 1, rd: 1, finance: 1 }
      },
      logs: []
    };
  }

  var state = createDefaultState();
  var settings = createDefaultSettings();

  var runtime = {
    activeRoute: 'dashboard', activeModal: null, studioAngle: 'back', studioSubTab: 'dims',
    dashboardSubTab: 'overview', // overview | office | staff (جاهز للدفعة 19B)
    selectedRoomId: 'main_desk',
    boardroomProjectId: null,
    marketSubTab: 'catalog',
    rdViewMode: 'tree',
    rdBranchFilter: 'all',
    ecoCatFilter: 'all',
    supplierFilter: 'all',
    rivalFilter: 'all',
    rivalInspectId: null,
    comparePlayerKey: null,
    activeCeremonyId: null,
    socDraft: { name: '', foundryId: 'node_4nm', cpuId: 'cpu_balanced', gpuId: 'gpu_mid', ispId: 'isp_night_ai', tuningId: 'tune_balanced' },
    stageExpanded: false, labVisualEffect: null, labRunning: false,
    launchProjectId: null,
    launchDraft: {
      price: 399, units: 1000, marketingId: 'social',
      leakId: 'leak_renders', keynoteId: 'keynote_stream', seedingId: 'seed_embargo', targetSegmentId: 'all'
    },
    reviewPhoneId: null, otaPhoneId: null, adPhoneId: null, activeCrisisModalId: null,
    contractSupplierId: null,
    officeCamera: { x: 0, y: 0 }, playersOnline: {}, livePhysicsCache: {}
  };

  function formatShortDate(clock) { return 'سنة ' + clock.year + ' • ربع ' + clock.quarter + ' • أسبوع ' + clock.week; }

  function addLog(type, message) {
    state.logs.unshift({ id: generateId('log'), dateText: formatShortDate(state.clock), type: type || 'info', message: String(message || '') });
    if (state.logs.length > 60) state.logs.length = 60;
  }

  function pushLedger(amount, category, label) {
    state.finance.recentLedger.unshift({ id: generateId('tx'), dateText: formatShortDate(state.clock), amount: amount, category: category || 'general', label: label || '' });
    if (state.finance.recentLedger.length > 100) state.finance.recentLedger.length = 100;
    if (amount >= 0) state.finance.quarterIncome += amount;
    else state.finance.quarterExpense += Math.abs(amount);
  }

  function findProject(id) {
    var list = state.projects.activeProjects;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findReleasedPhone(id) {
    var list = state.catalog.releasedPhones;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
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
        if (PW.Office) PW.Office.ensureOfficeSlice(state);
        if (PW.Staff) PW.Staff.ensureStaffSlice(state);
        if (PW.SupplyChain) PW.SupplyChain.ensureSupplySlice(state);
        if (PW.CustomSoC) PW.CustomSoC.ensureCustomSoCSlice(state);
        if (PW.Ecosystem) PW.Ecosystem.ensureEcosystemSlice(state);
        if (PW.RD) PW.RD.ensureRdSlice(state);
        if (PW.Rivals) PW.Rivals.ensureRivals(state);
        if (PW.TrendsAwards) {
          PW.TrendsAwards.ensureTrendsAwardsSlice(state);
          PW.TrendsAwards.computeSegmentLeaders(state);
        }
        pushLedger(origin.cash, 'capital', 'رأس المال التأسيسي (' + origin.name + ')');
        addLog('finance', 'تم تأسيس شركة «' + state.company.name + '» برأس مال $' + origin.cash.toLocaleString('en-US') + '.');
        addLog('info', 'محرك تقسيم العمل والفرق ومجلس الإدارة (19A) مفعّل الآن!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        PW.EventBus.emit('company:founded', state.company);
        break;
      }

      /* ---------- أوامر تقسيم العمل والفرق ومجلس الإدارة (Batch 19A) ---------- */
      case 'STAFF_HIRE_AI': {
        if (!PW.Staff) return;
        var hRes = PW.Staff.hireOrUpgradeRole(state, payload.roleId, payload.level, pushLedger, formatShortDate(state.clock));
        if (!hRes.ok) return;
        addLog('finance', hRes.role.icon + ' تم تعيين/ترقية ' + hRes.role.title + ': «' + hRes.directorName + '» (مستوى ' + hRes.tier.level + ' • راتب $' + hRes.tier.weeklySalary.toLocaleString('en-US') + '/أ).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('staff:changed', hRes);
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'STAFF_SET_MANUAL': {
        if (!PW.Staff) return;
        var mResS = PW.Staff.setRoleManual(state, payload.roleId, payload.assigneeName);
        if (!mResS.ok) return;
        var rDef = PW.StaffData ? PW.StaffData.getRole(payload.roleId) : null;
        var modeTxt = payload.assigneeName ? ('بقيادة الشريك «' + payload.assigneeName + '»') : 'بإدارتك اليدوية المباشرة (بدون راتب)';
        addLog('info', (rDef ? rDef.icon + ' ' + rDef.title : 'القسم') + ' أصبح الآن ' + modeTxt + '.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('staff:changed', mResS);
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_BOARDROOM_MEETING': {
        if (!PW.Staff) return;
        var brProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!brProj) return;
        var brReport = PW.Staff.evaluateBoardroomMeeting(state, brProj, formatShortDate(state.clock));
        if (!brReport) return;
        brProj.boardroom = {
          conflicts: deepClone(brReport.conflicts),
          votes: deepClone(brReport.votes),
          lastReport: deepClone(brReport)
        };
        addLog(brReport.approved ? 'finance' : 'info', 'اجتماع مجلس الإدارة لـ «' + brProj.name + '»: إجماع ' + brReport.consensusScore + '% (' + brReport.approveCount + '/4 موافقة).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('boardroom:updated', { project: brProj, report: brReport });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_AUTO_OPTIMIZE': {
        if (!PW.Staff) return;
        var optProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!optProj) return;
        var optRes = PW.Staff.applyDepartmentAutoOptimize(state, optProj, payload.roleId);
        if (!optRes.ok) return;
        // إعادة فحص مجلس الإدارة تلقائياً إذا كان هناك تقرير سابق مفتوح
        if (optProj.boardroom && optProj.boardroom.lastReport) {
          var freshRep = PW.Staff.evaluateBoardroomMeeting(state, optProj, formatShortDate(state.clock));
          if (freshRep) {
            optProj.boardroom = { conflicts: deepClone(freshRep.conflicts), votes: deepClone(freshRep.votes), lastReport: deepClone(freshRep) };
          }
        }
        addLog('info', 'تحسين تلقائي لـ «' + optProj.name + '»: ' + optRes.changes.join(' • '));
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: optProj });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'OFFICE_UPGRADE_TIER': {
        if (!PW.Office) return;
        var upRes = PW.Office.upgradeOfficeTier(state, pushLedger, formatShortDate(state.clock));
        if (!upRes.ok) return;
        addLog('finance', '🏢 توسعة كبرى! انتقلت شركتك إلى «' + upRes.tierDef.name + '» (مستوى ' + upRes.tierDef.tier + ' • حتى ' + upRes.tierDef.maxConcurrentProjects + ' مشاريع متزامنة)!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('office:upgraded', { tierDef: upRes.tierDef });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'OFFICE_UNLOCK_ROOM': {
        if (!PW.Office) return;
        var unRes = PW.Office.unlockRoom(state, payload.roomId, pushLedger);
        if (!unRes.ok) return;
        addLog('finance', unRes.room.icon + ' تم تجهيز وفتح «' + unRes.room.name + '» داخل المقر!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('office:room_unlocked', { room: unRes.room });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'OFFICE_UPGRADE_STATION': {
        if (!PW.Office) return;
        var stRes = PW.Office.upgradeStation(state, payload.roomId, pushLedger);
        if (!stRes.ok) return;
        addLog('info', stRes.room.icon + ' تمت ترقية «' + stRes.room.name + '» إلى المستوى ' + stRes.newLevel + '!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('office:station_upgraded', stRes);
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'ECO_START_PROJECT': {
        if (!PW.Ecosystem) return;
        var ecoRes = PW.Ecosystem.startEcoProject(state, payload.productId, payload.customName, pushLedger, formatShortDate(state.clock));
        if (!ecoRes.ok) return;
        addLog('finance', 'بدأ تطوير منتج النظام البيئي «' + ecoRes.project.name + '» (' + ecoRes.project.totalWeeks + ' أسابيع).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('eco:started', { project: ecoRes.project });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'ECO_CANCEL_PROJECT': {
        if (!PW.Ecosystem) return;
        var ecoCan = PW.Ecosystem.cancelEcoProject(state, pushLedger);
        if (!ecoCan.ok) return;
        addLog('warning', 'أُلغي تطوير «' + ecoCan.name + '» واستُرد 50% من الميزانية ونقاط البحث.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'ECO_RETIRE_PRODUCT': {
        if (!PW.Ecosystem) return;
        var ecoRet = PW.Ecosystem.retireEcoProduct(state, payload.ecoItemId);
        if (!ecoRet.ok) return;
        addLog('info', 'تم إيقاف بيع «' + ecoRet.item.name + '» من متجر النظام البيئي.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_SET_FORM_FACTOR': {
        var ffProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!ffProj) return;
        var nextFf = ['slab', 'flip', 'fold'].indexOf(payload.formFactor) !== -1 ? payload.formFactor : 'slab';
        ffProj.formFactor = nextFf;
        if (!ffProj.foldable) ffProj.foldable = createDefaultFoldable();
        if (nextFf !== 'slab') {
          var ffDef = PW.FoldablesData ? PW.FoldablesData.getFormFactor(nextFf) : { defaultThicknessMm: 10.0 };
          if (ffProj.design.thicknessMm < 9.2) ffProj.design.thicknessMm = ffDef.defaultThicknessMm;
          if (ffProj.hardware) {
            var curDisp = PW.Components.getDisplay(ffProj.hardware.displayId);
            if (curDisp && curDisp.type === 'LCD') ffProj.hardware.displayId = 'orient_oled_120';
            if (ffProj.hardware.ipRatingId === 'ip68') ffProj.hardware.ipRatingId = 'ip54';
            if (ffProj.hardware.coolingId === 'active_fan') ffProj.hardware.coolingId = 'vapor_std';
            if (nextFf === 'flip' && ffProj.hardware.batteryMah > 4400) ffProj.hardware.batteryMah = 4200;
          }
        }
        ffProj.labReport = null;
        if (ffProj.stage === 'lab_certified') ffProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: ffProj });
        break;
      }

      case 'FOLDABLE_UPDATE': {
        var flProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!flProj) return;
        if (!flProj.foldable) flProj.foldable = createDefaultFoldable();
        var flPatch = payload.patch || {}, flKeys = Object.keys(flPatch);
        for (var fk = 0; fk < flKeys.length; fk++) flProj.foldable[flKeys[fk]] = flPatch[flKeys[fk]];
        flProj.labReport = null;
        if (flProj.stage === 'lab_certified') flProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: flProj });
        break;
      }

      case 'CUSTOM_SOC_START': {
        if (!PW.CustomSoC) return;
        var csRes = PW.CustomSoC.startSoCProject(state, payload.blueprint, pushLedger, formatShortDate(state.clock));
        if (!csRes.ok) return;
        addLog('finance', 'بدأ مشروع تصميم وتصنيع معالجك الخاص «' + csRes.project.name + '» بدقة ' + csRes.project.nodeNm + 'nm (' + csRes.project.totalWeeks + ' أسابيع).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('soc:started', { project: csRes.project });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'CUSTOM_SOC_CANCEL': {
        if (!PW.CustomSoC) return;
        var canRes = PW.CustomSoC.cancelSoCProject(state, pushLedger);
        if (!canRes.ok) return;
        addLog('warning', 'أُلغي مشروع المعالج «' + canRes.name + '» وتم استرداد 50% من الميزانية ونقاط البحث.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'CUSTOM_SOC_DELETE': {
        if (!PW.CustomSoC) return;
        var delRes = PW.CustomSoC.deleteCustomSoC(state, payload.socId);
        if (!delRes.ok) return;
        var apList = state.projects.activeProjects || [];
        for (var ai = 0; ai < apList.length; ai++) {
          if (apList[ai].hardware && apList[ai].hardware.socId === payload.socId) {
            apList[ai].hardware.socId = 'dimensa_v7100';
            apList[ai].labReport = null;
          }
        }
        addLog('info', 'تمت أرشفة وحذف المعالج الخاص «' + delRes.removed.name + '» من خط الإنتاج.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'AWARDS_MARK_SEEN': {
        if (state.market) state.market.pendingAwardCeremonyId = null;
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_CREATE': {
        if (state.projects.activeProjects.length >= state.projects.maxConcurrent) return;
        var prj = createNewProjectObject(payload.name || (state.company.name + ' 1'));
        state.projects.activeProjects.unshift(prj);
        state.projects.selectedProjectId = prj.id;
        addLog('info', 'بدأ العمل الهندسي على مشروع «' + prj.name + '».');
        state.meta.updatedAt = now;
        PW.EventBus.emit('project:changed', { project: prj });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PROJECT_SELECT':
        state.projects.selectedProjectId = payload.projectId || null;
        runtime.labVisualEffect = null;
        PW.EventBus.emit('project:selected', { projectId: state.projects.selectedProjectId });
        break;

      case 'PROJECT_DELETE': {
        var list = state.projects.activeProjects;
        for (var i = list.length - 1; i >= 0; i--) if (list[i].id === payload.projectId) list.splice(i, 1);
        if (state.projects.selectedProjectId === payload.projectId) state.projects.selectedProjectId = list.length ? list[0].id : null;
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
        var patch = payload.patch || {}, keys = Object.keys(patch);
        for (var k = 0; k < keys.length; k++) proj.design[keys[k]] = patch[keys[k]];
        proj.labReport = null;
        if (proj.stage === 'lab_certified') proj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: proj });
        break;
      }

      case 'DESIGN_LANGUAGE_SAVE': {
        var dlProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!dlProj) return;
        var d = dlProj.design;
        if (!Array.isArray(state.company.designLanguages)) state.company.designLanguages = [];
        var lang = {
          id: generateId('lang'), name: String(payload.name || ('لغة ' + (state.company.designLanguages.length + 1))).trim(),
          edgeProfile: d.edgeProfile, frameMaterial: d.frameMaterial, backMaterial: d.backMaterial,
          cameraIsland: d.cameraIsland, frontCutout: d.frontCutout, bezelProfile: d.bezelProfile,
          backColorId: d.backColorId, frameColorId: d.frameColorId,
          backPatternId: d.backPatternId || 'none', gradientStyleId: d.gradientStyleId || 'diag',
          secondaryColorId: d.secondaryColorId || 'match'
        };
        state.company.designLanguages.unshift(lang);
        if (state.company.designLanguages.length > 8) state.company.designLanguages.length = 8;
        addLog('info', 'تم حفظ لغة التصميم «' + lang.name + '».');
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: dlProj });
        break;
      }

      case 'DESIGN_LANGUAGE_APPLY': {
        var apProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!apProj) return;
        var langs = state.company.designLanguages || [], chosenLang = null;
        for (var li = 0; li < langs.length; li++) if (langs[li].id === payload.langId) { chosenLang = langs[li]; break; }
        if (!chosenLang) return;
        apProj.design = deepMergeSafe(apProj.design, {
          edgeProfile: chosenLang.edgeProfile, frameMaterial: chosenLang.frameMaterial, backMaterial: chosenLang.backMaterial,
          cameraIsland: chosenLang.cameraIsland, frontCutout: chosenLang.frontCutout, bezelProfile: chosenLang.bezelProfile,
          backColorId: chosenLang.backColorId, frameColorId: chosenLang.frameColorId,
          backPatternId: chosenLang.backPatternId, gradientStyleId: chosenLang.gradientStyleId, secondaryColorId: chosenLang.secondaryColorId
        });
        apProj.labReport = null;
        if (apProj.stage === 'lab_certified') apProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: apProj });
        break;
      }

      case 'DESIGN_LANGUAGE_DELETE': {
        var dlList = state.company.designLanguages || [];
        for (var di = dlList.length - 1; di >= 0; di--) if (dlList[di].id === payload.langId) dlList.splice(di, 1);
        state.meta.updatedAt = now;
        PW.EventBus.emit('design:updated', { project: findProject(state.projects.selectedProjectId) });
        break;
      }

      case 'HARDWARE_UPDATE': {
        var hProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!hProj) return;
        if (!hProj.hardware) hProj.hardware = createDefaultHardware();
        var hPatch = payload.patch || {}, hKeys = Object.keys(hPatch);
        for (var hk = 0; hk < hKeys.length; hk++) hProj.hardware[hKeys[hk]] = hPatch[hKeys[hk]];
        hProj.labReport = null;
        if (hProj.stage === 'lab_certified') hProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('hardware:updated', { project: hProj });
        PW.EventBus.emit('design:updated', { project: hProj });
        break;
      }

      case 'SOFTWARE_UPDATE': {
        var sProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!sProj) return;
        if (!sProj.software) sProj.software = createDefaultSoftware();
        var sPatch = payload.patch || {}, sKeys = Object.keys(sPatch);
        for (var sk = 0; sk < sKeys.length; sk++) sProj.software[sKeys[sk]] = sPatch[sKeys[sk]];
        sProj.labReport = null;
        if (sProj.stage === 'lab_certified') sProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('software:updated', { project: sProj });
        PW.EventBus.emit('design:updated', { project: sProj });
        break;
      }

      case 'AUDIO_UPDATE': {
        var aProj = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!aProj) return;
        if (!aProj.audio) aProj.audio = createDefaultAudio();
        var aPatch = payload.patch || {}, aKeys = Object.keys(aPatch);
        for (var ak = 0; ak < aKeys.length; ak++) aProj.audio[aKeys[ak]] = aPatch[aKeys[ak]];
        aProj.labReport = null;
        if (aProj.stage === 'lab_certified') aProj.stage = 'design';
        state.meta.updatedAt = now;
        PW.EventBus.emit('audio:updated', { project: aProj });
        PW.EventBus.emit('design:updated', { project: aProj });
        break;
      }

      case 'LAB_SAVE_REPORT': {
        var labP = findProject(payload.projectId || state.projects.selectedProjectId);
        if (!labP || !payload.report) return;
        labP.labReport = deepClone(payload.report);
        if (payload.certify && payload.report.canCertify) {
          labP.stage = 'lab_certified';
          addLog('info', 'اجتاز مشروع «' + labP.name + '» مختبر الفيزياء بدرجة ' + payload.report.overallScore + '/100 وهو جاهز للإطلاق!');
        }
        state.meta.updatedAt = now;
        PW.EventBus.emit('lab:updated', { project: labP });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'RD_SET_BUDGET': {
        if (!PW.RD || !PW.RDData) return;
        var rdSlice = PW.RD.ensureRdSlice(state);
        var tier = PW.RDData.getBudgetTier(payload.budgetTierId);
        rdSlice.budgetTierId = tier.id;
        addLog('info', 'تم ضبط تمويل مختبر البحث والتطوير R&D إلى «' + tier.name + '» (+' + tier.weeklyRp + ' RP/أسبوع).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'RD_START_RESEARCH': {
        if (!PW.RD) return;
        var rRes = PW.RD.startResearch(state, payload.techId, pushLedger, formatShortDate(state.clock));
        if (!rRes.ok) return;
        addLog('finance', 'بدأ فريق R&D العمل على تقنية «' + rRes.research.name + '» (المدة: ' + rRes.research.totalWeeks + ' أسابيع).');
        state.meta.updatedAt = now;
        PW.EventBus.emit('rd:updated', { research: rRes.research });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'RD_CANCEL_RESEARCH': {
        if (!PW.RD) return;
        var cRes = PW.RD.cancelResearch(state, pushLedger);
        if (!cRes.ok) return;
        addLog('warning', 'أُلغي بحث «' + cRes.name + '» وتم استرداد 50% من الميزانية ونقاط البحث.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'SUPPLY_SIGN_CONTRACT': {
        if (!PW.SupplyChain) return;
        var sRes = PW.SupplyChain.signContract(state, payload.supplierId, payload.contractTypeId, pushLedger, formatShortDate(state.clock));
        if (!sRes.ok) return;
        addLog('finance', 'تم توقيع «' + sRes.contract.typeName + '» مع ' + sRes.supplier.name + ' لمدة ' + sRes.contract.totalWeeks + ' أسبوعاً!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('supply:updated', { contract: sRes.contract });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'SUPPLY_MEETING': {
        if (!PW.SupplyChain) return;
        var mRes = PW.SupplyChain.holdSupplierMeeting(state, payload.supplierId, pushLedger);
        if (!mRes.ok) return;
        addLog('info', 'عقدت شركتك اجتماع شراكة مع ' + mRes.supplier.name + ' — ارتفعت سمعتك لديهم إلى ' + mRes.newRep + '/100.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('supply:updated', { supplierId: payload.supplierId });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_LAUNCH': {
        var srcP = findProject(payload.projectId);
        if (!srcP || !srcP.labReport || !srcP.labReport.canCertify) return;

        var metrics = PW.Physics.evaluateFullPhone(srcP, state.company.specialtyId, state.clock.eraLevel);
        var price = Math.max(50, Math.round(Number(payload.launchPrice) || 350));
        var units = Math.max(100, Math.round(Number(payload.initialUnits) || 500));

        var plan = PW.Marketing
          ? PW.Marketing.calculateLaunchPlan(payload, srcP.labReport.overallScore)
          : { totalCost: PW.Market.getMarketingTier(payload.marketingId).cost, totalHype: PW.Market.getMarketingTier(payload.marketingId).hype, trustDelta: 0, reviewMod: 0, targetSegmentId: 'all', targetBoostPct: 0, summaryLabel: 'حملة إطلاق' };

        var cfoLaunchDisc = (PW.Staff && PW.Staff.getStaffModifiers) ? PW.Staff.getStaffModifiers(state).launchCostDiscountMult : 1.0;
        var effMarketingCost = Math.round(plan.totalCost * cfoLaunchDisc);
        var mfgCost = units * metrics.totalBomCost;
        var totalUpfront = mfgCost + effMarketingCost;
        if (totalUpfront > state.finance.cash) return;

        var snapshot = {
          formFactor: srcP.formFactor || 'slab',
          foldable: deepClone(PW.Physics.normalizeFoldable(srcP.foldable)),
          design: deepClone(srcP.design),
          hardware: deepClone(PW.Physics.normalizeHardware(srcP.hardware)),
          software: deepClone(PW.Physics.normalizeSoftware(srcP.software)),
          audio: deepClone(PW.Physics.normalizeAudio(srcP.audio)),
          metrics: deepClone(metrics),
          lab: deepClone(srcP.labReport)
        };

        var revBundle = PW.Market.generateReviews(srcP.name, snapshot, price, plan.reviewMod);
        var boardHype = (srcP.boardroom && srcP.boardroom.lastReport && srcP.boardroom.lastReport.boardroomHypeBonus) || 0;
        var totalHypeWithBonuses = Math.min(100, plan.totalHype + (metrics.exclusiveHypeBonus || 0) + (metrics.customSoCHypeBonus || 0) + (metrics.officeHypeBonus || 0) + boardHype + (metrics.isFoldable ? 8 : 0));

        var released = {
          id: generateId('phn'), name: srcP.name,
          formFactor: srcP.formFactor || 'slab',
          launchedDateText: formatShortDate(state.clock),
          launchedTotalDays: state.clock.totalDays, status: 'on_sale', bomCost: metrics.totalBomCost,
          launchPrice: price, currentPrice: price,
          marketingId: payload.keynoteId || payload.marketingId || 'keynote_stream',
          marketingSummary: plan.summaryLabel, marketingHype: totalHypeWithBonuses,
          targetSegmentId: plan.targetSegmentId, targetBoostPct: plan.targetBoostPct,
          usedSupplierIds: metrics.usedSupplierIds || [],
          awardsWon: [],
          activeAdCampaign: null, activeCrisisId: null, crisisSalesMultiplier: 1.0, triggeredCrises: [],
          inventory: units, totalProduced: units, totalSold: 0, lastWeekSold: 0, totalRevenue: 0,
          totalSpent: totalUpfront, weeksOnSale: 0, weeklyHistory: [], avgReviewScore: revBundle.avgScore,
          reviews: revBundle.reviews, segmentScores: revBundle.segments.scores,
          topSegmentId: revBundle.segments.topSegmentId, otaPatches: [], launchSnapshot: snapshot
        };

        state.finance.cash -= mfgCost;
        pushLedger(-mfgCost, 'manufacturing', 'تصنيع الدفعة الأولى: ' + units.toLocaleString('en-US') + ' وحدة من «' + released.name + '»');
        if (effMarketingCost > 0) { state.finance.cash -= effMarketingCost; pushLedger(-effMarketingCost, 'marketing', 'إطلاق «' + released.name + '»: ' + plan.summaryLabel); }
        if (plan.trustDelta !== 0) state.company.brandTrust = Math.max(5, Math.min(100, state.company.brandTrust + plan.trustDelta));
        if (PW.SupplyChain && released.usedSupplierIds.length) PW.SupplyChain.recordOrderReputation(state, released.usedSupplierIds, units);

        state.catalog.releasedPhones.unshift(released);
        var pList = state.projects.activeProjects;
        for (var ri = pList.length - 1; ri >= 0; ri--) if (pList[ri].id === srcP.id) pList.splice(ri, 1);
        state.projects.selectedProjectId = pList.length ? pList[0].id : null;
        if (PW.TrendsAwards) PW.TrendsAwards.computeSegmentLeaders(state);

        addLog('finance', 'أُطلق «' + released.name + '» (' + plan.summaryLabel + ') بسعر $' + price + ' وتقييم ' + released.avgReviewScore + '/10!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('phone:launched', { phone: released });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_AD_BOOST': {
        var adPh = findReleasedPhone(payload.phoneId);
        var adDef = PW.MarketingData ? PW.MarketingData.getPostAd(payload.adId) : null;
        if (!adPh || !adDef || adPh.status !== 'on_sale' || adDef.cost > state.finance.cash) return;
        state.finance.cash -= adDef.cost;
        adPh.totalSpent += adDef.cost;
        adPh.marketingHype = Math.min(100, (adPh.marketingHype || 25) + adDef.hypeAdd);
        adPh.activeAdCampaign = { id: adDef.id, name: adDef.name, segmentId: adDef.segmentId, boostPct: adDef.boostPct, weeksLeft: adDef.weeks };
        pushLedger(-adDef.cost, 'marketing', 'حملة تنشيط لـ «' + adPh.name + '»: ' + adDef.name);
        addLog('finance', 'انطلقت حملة «' + adDef.name + '» لهاتف «' + adPh.name + '»!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'CRISIS_RESOLVE': {
        if (!PW.Marketing) return;
        var resCr = PW.Marketing.resolveCrisis(state, payload.crisisId, payload.choiceId, pushLedger, formatShortDate(state.clock));
        if (!resCr.ok) return;
        addLog(resCr.choice.trustDelta >= 0 ? 'finance' : 'danger', 'قرار أزمة «' + resCr.crisis.phoneName + '»: ' + resCr.choice.outcome);
        state.meta.updatedAt = now;
        PW.EventBus.emit('crisis:resolved', resCr);
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'FINANCE_TAKE_LOAN': {
        if (!PW.Finance) return;
        var built = PW.Finance.buildLoanRecord(state, payload.offerId, formatShortDate(state.clock));
        if (!built.ok) return;
        state.finance.loans.push(built.loan);
        state.finance.cash += built.loan.principal;
        pushLedger(built.loan.principal, 'loan_in', 'تمويل بنكي: ' + built.loan.name);
        addLog('finance', 'تم استلام قرض «' + built.loan.name + '» بقيمة $' + built.loan.principal.toLocaleString('en-US') + '.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'FINANCE_REPAY_LOAN': {
        if (!PW.Finance) return;
        var lList = state.finance.loans || [], idx = -1;
        for (var li = 0; li < lList.length; li++) if (lList[li].id === payload.loanId) { idx = li; break; }
        if (idx === -1) return;
        var targetLoan = lList[idx], payoff = PW.Finance.getEarlyPayoffAmount(targetLoan);
        if (payoff > state.finance.cash) return;
        state.finance.cash -= payoff;
        lList.splice(idx, 1);
        state.finance.creditScore = Math.min(100, (state.finance.creditScore || 70) + 6);
        pushLedger(-payoff, 'loan_repay', 'سداد مبكر كامل لقرض «' + targetLoan.name + '»');
        addLog('finance', 'سداد مبكر ناجح لقرض «' + targetLoan.name + '»!');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_CLEARANCE_SALE': {
        var phC = findReleasedPhone(payload.phoneId);
        if (!phC || phC.status !== 'on_sale' || phC.inventory <= 0) return;
        var ratio = PW.FinanceData ? PW.FinanceData.CLEARANCE_RECOVERY_RATIO : 0.72;
        var clearedUnits = phC.inventory, recoveredCash = Math.round(clearedUnits * phC.bomCost * ratio);
        phC.inventory = 0; phC.totalRevenue += recoveredCash; state.finance.cash += recoveredCash;
        pushLedger(recoveredCash, 'clearance', 'تصفية جملة لـ ' + clearedUnits.toLocaleString('en-US') + ' وحدة من «' + phC.name + '»');
        addLog('finance', 'تمت تصفية مخزون «' + phC.name + '» واسترداد $' + recoveredCash.toLocaleString('en-US') + '.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_PUSH_OTA': {
        var otaPh = findReleasedPhone(payload.phoneId);
        var otaDef = PW.Software ? PW.Software.getOtaPatch(payload.patchId) : null;
        if (!otaPh || !otaDef || otaPh.status !== 'on_sale' || otaDef.cost > state.finance.cash) return;
        var resOta = PW.Market.applyOTAPatch(otaPh, otaDef.id, formatShortDate(state.clock));
        if (!resOta.ok) return;
        state.finance.cash -= otaDef.cost; otaPh.totalSpent += otaDef.cost;
        state.company.brandTrust = Math.min(100, state.company.brandTrust + resOta.trustBoost);
        pushLedger(-otaDef.cost, 'software_ota', 'تحديث هوائي OTA لـ «' + otaPh.name + '»');
        addLog('finance', 'أُطلق تحديث OTA لـ «' + otaPh.name + '»! التقييم الآن ' + resOta.newScore + '/10.');
        state.meta.updatedAt = now;
        PW.EventBus.emit('phone:ota', { phone: otaPh, result: resOta });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_UPDATE_PRICE': {
        var phP = findReleasedPhone(payload.phoneId);
        if (!phP || phP.status !== 'on_sale') return;
        phP.currentPrice = Math.max(40, Math.round(Number(payload.newPrice) || phP.currentPrice));
        var reEval = PW.Market.evaluateSegments(phP.launchSnapshot, phP.currentPrice);
        phP.segmentScores = reEval.scores; phP.topSegmentId = reEval.topSegmentId;
        if (PW.TrendsAwards) PW.TrendsAwards.computeSegmentLeaders(state);
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_RESTOCK': {
        var phR = findReleasedPhone(payload.phoneId);
        if (!phR || phR.status !== 'on_sale') return;
        var addUnits = Math.max(100, Math.round(Number(payload.units) || 500)), restockCost = addUnits * phR.bomCost;
        if (restockCost > state.finance.cash) return;
        state.finance.cash -= restockCost; phR.inventory += addUnits; phR.totalProduced += addUnits; phR.totalSpent += restockCost;
        if (PW.SupplyChain && phR.usedSupplierIds && phR.usedSupplierIds.length) PW.SupplyChain.recordOrderReputation(state, phR.usedSupplierIds, addUnits);
        pushLedger(-restockCost, 'manufacturing', 'تصنيع دفعة إضافية: ' + addUnits.toLocaleString('en-US') + ' وحدة من «' + phR.name + '»');
        state.meta.updatedAt = now;
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'PHONE_DISCONTINUE': {
        var phD = findReleasedPhone(payload.phoneId);
        if (!phD || phD.status !== 'on_sale') return;
        phD.status = 'retired';
        var salvage = Math.round(phD.inventory * phD.bomCost * 0.25);
        phD.inventory = 0;
        if (salvage > 0) { state.finance.cash += salvage; phD.totalRevenue += salvage; pushLedger(salvage, 'salvage', 'تصفية المخزون المتبقي من «' + phD.name + '»'); }
        if (PW.TrendsAwards) PW.TrendsAwards.computeSegmentLeaders(state);
        state.meta.updatedAt = now;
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
        c.totalDays += 1; c.day += 1;
        var newWeek = false, newQuarter = false, newYear = false;
        if (c.day > 7) { c.day = 1; c.week += 1; newWeek = true; }
        if (c.week > 12) { c.week = 1; c.quarter += 1; newQuarter = true; }
        if (c.quarter > 4) { c.quarter = 1; c.year += 1; c.eraLevel = Number((c.eraLevel + 0.15).toFixed(2)); newYear = true; }

        if (newWeek && state.company.founded) {
          if (PW.TrendsAwards) {
            var taRes = PW.TrendsAwards.processWeeklyTrendsAndEvents(state, formatShortDate(c));
            for (var tae = 0; tae < taRes.events.length; tae++) addLog(taRes.events[tae].type, taRes.events[tae].text);
          }

          if (PW.Market && state.catalog.releasedPhones.length) {
            var salesRes = PW.Market.processWeeklySales(state);
            if (salesRes.totalRevenue > 0) { state.finance.cash += salesRes.totalRevenue; pushLedger(salesRes.totalRevenue, 'sales', 'مبيعات أسبوعية (' + salesRes.totalUnits.toLocaleString('en-US') + ' هاتف)'); }
            for (var ev = 0; ev < salesRes.events.length; ev++) addLog(salesRes.events[ev].type, salesRes.events[ev].text);
          }

          if (PW.Ecosystem) {
            var ecoTick = PW.Ecosystem.processWeeklyEcosystem(state, pushLedger, formatShortDate(c));
            for (var ece = 0; ece < ecoTick.events.length; ece++) addLog(ecoTick.events[ece].type, ecoTick.events[ece].text);
            if (ecoTick.completedItem) PW.EventBus.emit('eco:completed', { item: ecoTick.completedItem });
          }

          if (PW.Rivals) {
            var rvRes = PW.Rivals.processWeeklyRivals(state, formatShortDate(c));
            for (var rve = 0; rve < rvRes.events.length; rve++) addLog(rvRes.events[rve].type, rvRes.events[rve].text);
            if (rvRes.launched.length > 0) PW.EventBus.emit('rival:launched', { phone: rvRes.launched[0] });
          }

          if (PW.Finance) {
            var finRes = PW.Finance.processWeeklyFinance(state, pushLedger);
            for (var fe = 0; fe < finRes.events.length; fe++) addLog(finRes.events[fe].type, finRes.events[fe].text);
          } else {
            state.finance.cash -= state.finance.weeklyOverhead;
            pushLedger(-state.finance.weeklyOverhead, 'overhead', 'مصاريف تشغيل وإيجار المقر الأسبوعية');
          }

          if (PW.SupplyChain) {
            var supRes = PW.SupplyChain.processWeeklySupplyChain(state);
            for (var se = 0; se < supRes.events.length; se++) addLog(supRes.events[se].type, supRes.events[se].text);
          }

          if (PW.CustomSoC) {
            var csTick = PW.CustomSoC.processWeeklyCustomSoC(state, formatShortDate(c));
            for (var cse = 0; cse < csTick.events.length; cse++) addLog(csTick.events[cse].type, csTick.events[cse].text);
            if (csTick.completedSoC) PW.EventBus.emit('soc:completed', { soc: csTick.completedSoC });
          }

          if (PW.RD) {
            var rdRes = PW.RD.processWeeklyRd(state, formatShortDate(c));
            for (var re = 0; re < rdRes.events.length; re++) addLog(rdRes.events[re].type, rdRes.events[re].text);
            if (rdRes.completedTech) PW.EventBus.emit('rd:completed', { tech: rdRes.completedTech });
          }

          if (PW.Office) PW.Office.processWeeklyOffice(state);

          if (PW.Marketing) {
            var spawnedCrises = PW.Marketing.checkWeeklyCrises(state, formatShortDate(c));
            if (spawnedCrises.length > 0) {
              state.clock.speed = 0;
              addLog('danger', 'أزمة عاجلة لـ «' + spawnedCrises[0].phoneName + '»: ' + spawnedCrises[0].title);
              PW.EventBus.emit('time:speed', { speed: 0 });
              PW.EventBus.emit('crisis:spawned', { crisis: spawnedCrises[0] });
            }
          }
        }

        if (newQuarter && state.company.founded) {
          var prevQ = c.quarter === 1 ? 4 : c.quarter - 1;
          var prevY = c.quarter === 1 ? c.year - 1 : c.year;
          var net = state.finance.quarterIncome - state.finance.quarterExpense;
          state.finance.quarterlyReports.unshift({ period: 'Q' + prevQ + ' ' + prevY, income: state.finance.quarterIncome, expense: state.finance.quarterExpense, net: net, endingCash: state.finance.cash });
          if (state.finance.quarterlyReports.length > 40) state.finance.quarterlyReports.length = 40;
          state.finance.quarterIncome = 0; state.finance.quarterExpense = 0;
          addLog('finance', 'إغلاق تقرير Q' + prevQ + ' ' + prevY + ' — صافي الربع: ' + (net >= 0 ? '+$' : '-$') + Math.abs(net).toLocaleString('en-US'));

          if (PW.TrendsAwards) {
            var qShift = PW.TrendsAwards.processQuarterlyTrendShift(state);
            for (var qs = 0; qs < qShift.events.length; qs++) addLog(qShift.events[qs].type, qShift.events[qs].text);
          }
        }

        if (newYear && state.company.founded) {
          addLog('info', 'بداية عام ' + c.year + '! ارتفع معيار السوق التقني إلى المستوى ' + c.eraLevel + '.');
          if (PW.TrendsAwards) {
            var ceremony = PW.TrendsAwards.runAnnualAwardsCeremony(state, c.year - 1, pushLedger);
            if (ceremony) {
              if (ceremony.playerWinsCount > 0) {
                addLog('finance', '🏆 حفل جوائز ' + ceremony.year + ': حصدت شركتك ' + ceremony.playerWinsCount + ' جوائز ومكافآت بقيمة +$' + ceremony.totalPlayerCashPrize.toLocaleString('en-US') + '!');
              } else {
                var goty = ceremony.winners[0];
                addLog('info', '🏆 حفل جوائز ' + ceremony.year + ': فاز «' + (goty ? goty.phoneName : '—') + '» (' + (goty ? goty.companyName : '') + ') بلقب هاتف العام!');
              }
              PW.EventBus.emit('awards:ceremony', { ceremony: ceremony });
            }
          }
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
        state.clock.speed = 0;
        if (PW.Office) PW.Office.ensureOfficeSlice(state);
        if (PW.Staff) PW.Staff.ensureStaffSlice(state);
        if (PW.SupplyChain) PW.SupplyChain.ensureSupplySlice(state);
        if (PW.CustomSoC) PW.CustomSoC.ensureCustomSoCSlice(state);
        if (PW.Ecosystem) PW.Ecosystem.ensureEcosystemSlice(state);
        if (PW.RD) PW.RD.ensureRdSlice(state);
        if (PW.Rivals) PW.Rivals.ensureRivals(state);
        if (PW.TrendsAwards) {
          PW.TrendsAwards.ensureTrendsAwardsSlice(state);
          PW.TrendsAwards.computeSegmentLeaders(state);
        }
        if (Array.isArray(state.projects.activeProjects)) {
          for (var pi = 0; pi < state.projects.activeProjects.length; pi++) state.projects.activeProjects[pi] = normalizeProject(state.projects.activeProjects[pi]);
        }
        PW.EventBus.emit('state:loaded', { state: state });
        PW.EventBus.emit('state:changed', { action: actionType });
        break;
      }

      case 'SETTINGS_UPDATE':
        settings = deepMergeSafe(settings, payload);
        PW.EventBus.emit('settings:changed', settings);
        break;

      default: break;
    }
  }

  PW.State = {
    SCHEMA_VERSION: SCHEMA_VERSION, BATCH_BUILT: BATCH_BUILT,
    createDefaultState: createDefaultState, createDefaultSettings: createDefaultSettings,
    createDefaultDesign: createDefaultDesign, createDefaultHardware: createDefaultHardware,
    createDefaultSoftware: createDefaultSoftware, createDefaultAudio: createDefaultAudio,
    createDefaultFoldable: createDefaultFoldable,
    deepClone: deepClone, deepMergeSafe: deepMergeSafe,
    getState: function () { return state; }, getSettings: function () { return settings; },
    getRuntime: function () { return runtime; },
    findProject: findProject, findReleasedPhone: findReleasedPhone, dispatch: dispatch
  };
})(window.PW = window.PW || {});
