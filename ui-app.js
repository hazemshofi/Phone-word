/* =========================================================
   نقطة تشغيل اللعبة (App Controller - Batch 19B-2 — تقسيم العمل ومجلس الإدارة)
   ========================================================= */
(function (PW) {
  'use strict';

  function syncHudHeight() {
    var hud = document.querySelector('.top-hud');
    if (hud && hud.offsetHeight > 0) document.documentElement.style.setProperty('--hud-h', hud.offsetHeight + 'px');
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { PW.UI.showToast('تم نسخ كود الحفظ JSON إلى الحافظة.', 'success'); }).catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); PW.UI.showToast('تم نسخ كود الحفظ JSON بنجاح.', 'success'); }
    catch (e) { PW.UI.showToast('تعذّر النسخ التلقائي؛ انسخ النص يدوياً من المربع.', 'warning'); }
    document.body.removeChild(ta);
  }

  function downloadJSONFile(jsonText, filename) {
    var blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  function bindStudioInputs() {
    var projectNameInp = document.getElementById('input-project-name');
    projectNameInp.addEventListener('input', function () {
      var prj = PW.DesignStudio.getActiveProject();
      if (!prj) return;
      PW.State.dispatch('PROJECT_RENAME', { projectId: prj.id, name: projectNameInp.value });
    });

    var osNameInp = document.getElementById('input-os-name');
    if (osNameInp) {
      osNameInp.addEventListener('input', function () {
        var prj = PW.DesignStudio.getActiveProject();
        if (!prj) return;
        PW.State.dispatch('SOFTWARE_UPDATE', { projectId: prj.id, patch: { osCustomName: osNameInp.value } });
      });
    }

    var sliders = [
      { id: 'range-length', field: 'lengthMm', out: 'val-length' },
      { id: 'range-width', field: 'widthMm', out: 'val-width' },
      { id: 'range-thickness', field: 'thicknessMm', out: 'val-thickness' }
    ];
    for (var i = 0; i < sliders.length; i++) {
      (function (cfg) {
        var el = document.getElementById(cfg.id);
        el.addEventListener('input', function () {
          var prj = PW.DesignStudio.getActiveProject();
          if (!prj) return;
          var val = Number(el.value);
          document.getElementById(cfg.out).textContent = val.toFixed(1) + ' mm';
          var patch = {}; patch[cfg.field] = val;
          PW.State.dispatch('DESIGN_UPDATE', { projectId: prj.id, patch: patch });
        });
      })(sliders[i]);
    }

    var batSlider = document.getElementById('range-battery');
    if (batSlider) {
      batSlider.addEventListener('input', function () {
        var prj = PW.DesignStudio.getActiveProject();
        if (!prj) return;
        var val = Number(batSlider.value);
        document.getElementById('val-battery-mah').textContent = val + ' mAh';
        PW.State.dispatch('HARDWARE_UPDATE', { projectId: prj.id, patch: { batteryMah: val } });
      });
    }

    var launchPriceInp = document.getElementById('input-launch-price');
    if (launchPriceInp) {
      launchPriceInp.addEventListener('input', function () {
        PW.State.getRuntime().launchDraft.price = Math.max(50, Number(launchPriceInp.value) || 100);
        PW.UIMarket.renderLaunchModalBody();
      });
    }

    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'input-soc-name') {
        var rt = PW.State.getRuntime();
        if (!rt.socDraft) rt.socDraft = {};
        rt.socDraft.name = e.target.value;
        if (PW.UICustomSoC) PW.UICustomSoC.renderLiveSummaryOnly();
      }
    });
  }

  function bindGlobalEvents() {
    var nameInput = document.getElementById('input-company-name');
    var founderInput = document.getElementById('input-founder-name');

    nameInput.addEventListener('input', function () { PW.UI.wizardDraft.name = nameInput.value; PW.UI.updateWizardPreview(); });
    founderInput.addEventListener('input', function () { PW.UI.wizardDraft.founderName = founderInput.value; PW.UI.updateWizardPreview(); });

    document.getElementById('form-found-company').addEventListener('submit', function (e) {
      e.preventDefault();
      var companyName = nameInput.value.trim();
      if (companyName.length < 2) { PW.UI.showToast('أدخل اسماً للشركة من حرفين على الأقل.', 'warning'); nameInput.focus(); return; }
      PW.State.dispatch('COMPANY_FOUND', {
        name: companyName, founderName: founderInput.value.trim() || 'المؤسس',
        logoId: PW.UI.wizardDraft.logoId, accentColor: PW.UI.wizardDraft.accentColor,
        originId: PW.UI.wizardDraft.originId, specialtyId: PW.UI.wizardDraft.specialtyId
      });
      PW.SaveManager.saveToSlot('autosave');
      PW.UI.showScreen('game'); PW.Router.navigate('dashboard'); window.setTimeout(syncHudHeight, 30);
      PW.UI.showToast('مبروك! تأسست شركة «' + companyName + '» بنجاح.', 'success');
    });

    var fileInput = document.getElementById('input-import-file');
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = PW.SaveManager.importFromJSONString(reader.result);
        if (res.ok) {
          PW.UI.closeModal(); PW.UI.showScreen('game'); PW.Router.navigate('dashboard'); window.setTimeout(syncHudHeight, 30);
          PW.UI.showToast('تم استيراد ملف الحفظ وترقيته إلى Schema v19 بنجاح!', 'success');
        } else PW.UI.showToast(res.reason, 'danger');
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    window.addEventListener('resize', syncHudHeight);
    bindStudioInputs();

    document.addEventListener('click', function (e) {
      var target = e.target.closest('button, g[data-action], [data-action], [data-route], [data-speed], [data-theme-choice], [data-angle], [data-studio-tab], [data-dash-tab], [data-market-tab], [data-sup-filter], [data-rd-branch], [data-rd-view], [data-rival-filter], [data-eco-cat]');
      if (!target) return;

      if (target.hasAttribute('data-route')) { PW.Router.navigate(target.getAttribute('data-route')); window.setTimeout(syncHudHeight, 20); return; }
      if (target.hasAttribute('data-speed')) { PW.TimeEngine.setSpeed(Number(target.getAttribute('data-speed'))); return; }
      if (target.hasAttribute('data-theme-choice')) { PW.State.dispatch('SETTINGS_UPDATE', { theme: target.getAttribute('data-theme-choice') }); PW.SaveManager.saveSettings(); return; }
      if (target.hasAttribute('data-dash-tab')) {
        PW.State.getRuntime().dashboardSubTab = target.getAttribute('data-dash-tab');
        PW.UI.renderDashboard();
        return;
      }
      if (target.hasAttribute('data-angle')) {
        var rtA = PW.State.getRuntime();
        rtA.studioAngle = target.getAttribute('data-angle');
        if (rtA.studioAngle !== 'xray') rtA.labVisualEffect = null;
        PW.UIStudio.renderLiveOnly();
        return;
      }
      if (target.hasAttribute('data-studio-tab')) {
        var rtT = PW.State.getRuntime();
        rtT.studioSubTab = target.getAttribute('data-studio-tab');
        if (rtT.studioSubTab !== 'lab') rtT.labVisualEffect = null;
        PW.UIStudio.renderStudio();
        return;
      }
      if (target.hasAttribute('data-market-tab')) {
        PW.State.getRuntime().marketSubTab = target.getAttribute('data-market-tab');
        PW.UIMarket.renderMarket();
        return;
      }
      if (target.hasAttribute('data-sup-filter')) {
        PW.State.getRuntime().supplierFilter = target.getAttribute('data-sup-filter');
        PW.UIMarket.renderMarket();
        return;
      }
      if (target.hasAttribute('data-rd-branch')) {
        PW.State.getRuntime().rdBranchFilter = target.getAttribute('data-rd-branch');
        PW.UIMarket.renderMarket();
        return;
      }
      if (target.hasAttribute('data-rd-view')) {
        PW.State.getRuntime().rdViewMode = target.getAttribute('data-rd-view');
        PW.UIMarket.renderMarket();
        return;
      }
      if (target.hasAttribute('data-rival-filter')) {
        PW.State.getRuntime().rivalFilter = target.getAttribute('data-rival-filter');
        PW.UIMarket.renderMarket();
        return;
      }
      if (target.hasAttribute('data-eco-cat')) {
        PW.State.getRuntime().ecoCatFilter = target.getAttribute('data-eco-cat');
        PW.UIMarket.renderMarket();
        return;
      }

      var action = target.getAttribute('data-action');
      if (!action) return;

      switch (action) {
        case 'pick-logo': PW.UI.wizardDraft.logoId = target.getAttribute('data-value'); PW.UI.renderWizard(); break;
        case 'pick-color': PW.UI.wizardDraft.accentColor = target.getAttribute('data-value'); PW.UI.renderWizard(); break;
        case 'pick-origin': PW.UI.wizardDraft.originId = target.getAttribute('data-value'); PW.UI.renderWizard(); break;
        case 'pick-specialty': PW.UI.wizardDraft.specialtyId = target.getAttribute('data-value'); PW.UI.renderWizard(); break;
        case 'resume-recent': {
          var loadRes = PW.SaveManager.loadFromSlot(target.getAttribute('data-slot-id'));
          if (loadRes.ok) { PW.UI.showScreen('game'); PW.Router.navigate('dashboard'); window.setTimeout(syncHudHeight, 30); PW.UI.showToast('أهلاً بعودتك إلى ' + PW.State.getState().company.name, 'success'); }
          else PW.UI.showToast(loadRes.reason, 'danger');
          break;
        }
        case 'new-company': PW.TimeEngine.stop(); PW.UI.showScreen('wizard'); break;

        /* ---------- تقسيم العمل والفرق ومجلس الإدارة (Batch 19B-2) ---------- */
        case 'go-staff':
          PW.State.getRuntime().dashboardSubTab = 'staff';
          PW.Router.navigate('dashboard');
          PW.UI.renderDashboard();
          break;
        case 'staff-hire-ai': {
          var hRole = target.getAttribute('data-role');
          var hLv = Number(target.getAttribute('data-level')) || 1;
          var hChk = PW.Staff ? PW.Staff.canHireOrUpgradeRole(PW.State.getState(), hRole, hLv) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!hChk.ok) { PW.UI.showToast(hChk.reason, 'warning'); return; }
          PW.State.dispatch('STAFF_HIRE_AI', { roleId: hRole, level: hLv });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast(hChk.role.icon + ' تم تعيين/ترقية ' + hChk.role.title + ' (Lv ' + hLv + ') بنجاح!', 'success');
          break;
        }
        case 'staff-set-ally': {
          var aRole = target.getAttribute('data-role');
          var aInp = document.getElementById('input-ally-' + aRole);
          var aName = aInp ? aInp.value.trim() : '';
          if (aName.length < 2) { PW.UI.showToast('أدخل اسم الشريك (حرفين على الأقل) لإسناد القسم له.', 'warning'); if (aInp) aInp.focus(); return; }
          PW.State.dispatch('STAFF_SET_MANUAL', { roleId: aRole, assigneeName: aName });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('تم إسناد القسم إلى الشريك «' + aName + '» (بدون راتب أسبوعي).', 'info');
          break;
        }
        case 'staff-set-player': {
          var pRole = target.getAttribute('data-role');
          PW.State.dispatch('STAFF_SET_MANUAL', { roleId: pRole, assigneeName: '' });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('عاد القسم لإدارتك اليدوية المباشرة وتوقّف راتبه الأسبوعي.', 'info');
          break;
        }
        case 'open-boardroom-modal': {
          var brId = target.getAttribute('data-id') || (PW.DesignStudio && PW.DesignStudio.getActiveProject() ? PW.DesignStudio.getActiveProject().id : null);
          if (PW.UIStaff) PW.UIStaff.openBoardroomModal(brId);
          break;
        }
        case 'boardroom-pick-project': {
          var pickId = target.getAttribute('data-id');
          PW.State.getRuntime().boardroomProjectId = pickId;
          PW.State.dispatch('PROJECT_BOARDROOM_MEETING', { projectId: pickId });
          if (PW.UIStaff) PW.UIStaff.renderBoardroomModalBody();
          break;
        }
        case 'boardroom-run': {
          var runId = target.getAttribute('data-id') || PW.State.getRuntime().boardroomProjectId;
          PW.State.dispatch('PROJECT_BOARDROOM_MEETING', { projectId: runId });
          if (PW.UIStaff) PW.UIStaff.renderBoardroomModalBody();
          PW.UI.showToast('تم تحديث تصويت الأقسام الأربعة في مجلس الإدارة!', 'info');
          break;
        }
        case 'boardroom-auto-optimize': {
          var optPid = target.getAttribute('data-project-id');
          var optRole = target.getAttribute('data-role');
          PW.State.dispatch('PROJECT_AUTO_OPTIMIZE', { projectId: optPid, roleId: optRole });
          PW.SaveManager.saveToSlot('autosave');
          if (PW.UIStaff) PW.UIStaff.renderBoardroomModalBody();
          PW.UI.showToast('✨ طبّق القسم التحسين التلقائي وحدّث تصويت المجلس!', 'success');
          break;
        }

        /* ---------- غرف العمل وتوسعة المقر الحي ---------- */
        case 'go-office':
          PW.State.getRuntime().dashboardSubTab = 'office';
          PW.Router.navigate('dashboard');
          PW.UI.renderDashboard();
          break;
        case 'office-select-room':
          PW.State.getRuntime().selectedRoomId = target.getAttribute('data-id');
          PW.UI.renderDashboard();
          break;
        case 'office-upgrade-tier': {
          var upChk = PW.Office ? PW.Office.canUpgradeOfficeTier(PW.State.getState()) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!upChk.ok) { PW.UI.showToast(upChk.reason, 'warning'); return; }
          PW.State.dispatch('OFFICE_UPGRADE_TIER', {});
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('🏢 مبروك! تم الانتقال إلى «' + upChk.nextTier.name + '»!', 'success');
          break;
        }
        case 'office-unlock-room': {
          var rmId = target.getAttribute('data-id');
          var unChk = PW.Office ? PW.Office.canUnlockRoom(PW.State.getState(), rmId) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!unChk.ok) { PW.UI.showToast(unChk.reason, 'warning'); return; }
          PW.State.getRuntime().selectedRoomId = rmId;
          PW.State.dispatch('OFFICE_UNLOCK_ROOM', { roomId: rmId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast(unChk.room.icon + ' تم فتح «' + unChk.room.name + '» وتفعيل مكافآتها فوراً!', 'success');
          break;
        }
        case 'office-upgrade-station': {
          var stRmId = target.getAttribute('data-id');
          var stChk = PW.Office ? PW.Office.canUpgradeStation(PW.State.getState(), stRmId) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!stChk.ok) { PW.UI.showToast(stChk.reason, 'warning'); return; }
          PW.State.getRuntime().selectedRoomId = stRmId;
          PW.State.dispatch('OFFICE_UPGRADE_STATION', { roomId: stRmId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast(stChk.room.icon + ' تمت ترقية «' + stChk.room.name + '» إلى Lv ' + stChk.nextLevel + '!', 'success');
          break;
        }

        /* ---------- النظام البيئي Ecosystem ---------- */
        case 'go-ecosystem':
          PW.State.getRuntime().marketSubTab = 'ecosystem';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        case 'eco-start': {
          var prodId = target.getAttribute('data-id');
          var chkEco = PW.Ecosystem ? PW.Ecosystem.canStartEcoProject(PW.State.getState(), prodId) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!chkEco.ok) { PW.UI.showToast(chkEco.reason, 'warning'); return; }
          PW.State.dispatch('ECO_START_PROJECT', { productId: prodId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('بدأ تطوير «' + chkEco.product.name + '»! شغّل الزمن لمتابعة الإطلاق.', 'success');
          break;
        }
        case 'eco-cancel':
          PW.State.dispatch('ECO_CANCEL_PROJECT', {});
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('أُلغي تطوير الملحق واستُردت 50% من الميزانية ونقاط البحث.', 'warning');
          break;
        case 'eco-retire':
          PW.State.dispatch('ECO_RETIRE_PRODUCT', { ecoItemId: target.getAttribute('data-id') });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('تم إيقاف بيع المنتج من متجر النظام البيئي.', 'info');
          break;

        /* ---------- الهواتف القابلة للطي Fold & Flip ---------- */
        case 'project-set-form-factor': {
          var ffP = PW.DesignStudio.getActiveProject();
          if (!ffP) return;
          var nextFf = target.getAttribute('data-value') || 'slab';
          PW.State.dispatch('PROJECT_SET_FORM_FACTOR', { projectId: ffP.id, formFactor: nextFf });
          if (nextFf !== 'slab') PW.State.getRuntime().studioSubTab = 'foldable';
          PW.UIStudio.renderStudio();
          var ffObj = PW.FoldablesData ? PW.FoldablesData.getFormFactor(nextFf) : null;
          if (ffObj) PW.UI.showToast('تم تحويل الهيكل إلى: ' + ffObj.name, 'info');
          break;
        }
        case 'foldable-set': {
          var flP = PW.DesignStudio.getActiveProject();
          if (!flP) return;
          var flPatch = {};
          flPatch[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.State.dispatch('FOLDABLE_UPDATE', { projectId: flP.id, patch: flPatch });
          PW.UIStudio.renderStudio();
          break;
        }

        /* ---------- مصنع المعالج الخاص Custom SoC ---------- */
        case 'go-custom-soc': {
          var rtS = PW.State.getRuntime();
          rtS.marketSubTab = 'rd';
          rtS.rdViewMode = 'silicon';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        }
        case 'soc-set-draft': {
          var rtD = PW.State.getRuntime();
          if (!rtD.socDraft) rtD.socDraft = {};
          rtD.socDraft[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.UIMarket.renderMarket();
          break;
        }
        case 'soc-start': {
          var rtGo = PW.State.getRuntime();
          var chkSoc = PW.CustomSoC ? PW.CustomSoC.canStartSoCProject(PW.State.getState(), rtGo.socDraft) : { ok: false, reason: 'المحرك غير متاح.' };
          if (!chkSoc.ok) { PW.UI.showToast(chkSoc.reason, 'warning'); return; }
          PW.State.dispatch('CUSTOM_SOC_START', { blueprint: rtGo.socDraft });
          rtGo.socDraft.name = '';
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('انطلق مشروع تصنيع معالجك الخاص «' + chkSoc.evalData.name + '»! شغّل الزمن لمتابعة الإنجاز.', 'success');
          break;
        }
        case 'soc-cancel':
          PW.State.dispatch('CUSTOM_SOC_CANCEL', {});
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('أُلغي مشروع المعالج الخاص واستُردت 50% من الميزانية ونقاط البحث.', 'warning');
          break;
        case 'soc-delete':
          PW.State.dispatch('CUSTOM_SOC_DELETE', { socId: target.getAttribute('data-id') });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('تمت أرشفة المعالج الخاص.', 'info');
          break;

        /* ---------- المواسم والترندات وحفل الجوائز ---------- */
        case 'go-trends':
          PW.State.getRuntime().marketSubTab = 'trends';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        case 'open-awards-modal':
          if (PW.UITrendsAwards) PW.UITrendsAwards.openAwardsModal(target.getAttribute('data-id'));
          break;

        /* ---------- الشركات الـ 8 المنافسة والمقارنة ---------- */
        case 'go-rivals':
          PW.State.getRuntime().marketSubTab = 'rivals';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        case 'open-rival-compare':
          if (PW.UIRivals) PW.UIRivals.openCompareModal(target.getAttribute('data-id'));
          break;
        case 'compare-pick-player':
          PW.State.getRuntime().comparePlayerKey = target.getAttribute('data-key');
          if (PW.UIRivals) PW.UIRivals.renderCompareModalBody();
          break;

        /* ---------- مختبر البحث والتطوير R&D ---------- */
        case 'go-rd': {
          var rtR = PW.State.getRuntime();
          rtR.marketSubTab = 'rd';
          rtR.rdViewMode = 'tree';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        }
        case 'rd-set-budget': {
          var bId = target.getAttribute('data-id');
          PW.State.dispatch('RD_SET_BUDGET', { budgetTierId: bId });
          PW.SaveManager.saveToSlot('autosave');
          var bObj = PW.RDData ? PW.RDData.getBudgetTier(bId) : null;
          if (bObj) PW.UI.showToast('تم تحديث ميزانية المختبر إلى «' + bObj.name + '» (+' + bObj.weeklyRp + ' RP/أ).', 'info');
          break;
        }
        case 'rd-start-research': {
          var techId = target.getAttribute('data-id');
          var chk = PW.RD ? PW.RD.canStartResearch(PW.State.getState(), techId) : { ok: false, reason: 'المحرك غير جاهز.' };
          if (!chk.ok) { PW.UI.showToast(chk.reason, 'warning'); return; }
          PW.State.dispatch('RD_START_RESEARCH', { techId: techId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('بدأ تطوير «' + chk.tech.name + '»! شغّل الزمن لمتابعة التقدّم.', 'success');
          break;
        }
        case 'rd-cancel-research':
          PW.State.dispatch('RD_CANCEL_RESEARCH', {});
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('أُلغي البحث النشط واستُردت 50% من التكلفة والنقاط.', 'warning');
          break;

        /* ---------- المورّدون والعقود ---------- */
        case 'go-suppliers':
          PW.State.getRuntime().marketSubTab = 'suppliers';
          PW.Router.navigate('market');
          PW.UIMarket.renderMarket();
          break;
        case 'open-supplier-contract':
          if (PW.UISuppliers) PW.UISuppliers.openContractModal(target.getAttribute('data-id'));
          break;
        case 'supply-sign-contract': {
          var supId = target.getAttribute('data-supplier-id'), ctId = target.getAttribute('data-contract-id');
          var ctDef = PW.SuppliersData ? PW.SuppliersData.getContractType(ctId) : null;
          var snapCheck = PW.SupplyChain ? PW.SupplyChain.getSupplierSnapshot(PW.State.getState(), supId) : null;
          if (!ctDef || !snapCheck) return;
          if (snapCheck.reputation < ctDef.minRep) { PW.UI.showToast('سمعتك لدى هذا المورّد غير كافية بعد!', 'warning'); return; }
          if (PW.State.getState().finance.cash < ctDef.signingFee) { PW.UI.showToast('السيولة الحالية لا تكفي لرسوم توقيع العقد!', 'danger'); return; }
          PW.State.dispatch('SUPPLY_SIGN_CONTRACT', { supplierId: supId, contractTypeId: ctId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.closeModal();
          PW.UI.showToast('تم توقيع العقد! طُبّقت الخصومات تلقائياً على أسعار القطع.', 'success');
          break;
        }
        case 'supply-meeting': {
          var mSupId = target.getAttribute('data-id');
          var mSnap = PW.SupplyChain ? PW.SupplyChain.getSupplierSnapshot(PW.State.getState(), mSupId) : null;
          if (!mSnap) return;
          if (mSnap.meetCooldownLeft > 0) { PW.UI.showToast('يمكنك عقد الاجتماع القادم بعد ' + mSnap.meetCooldownLeft + ' أسابيع.', 'warning'); return; }
          if (PW.State.getState().finance.cash < PW.SuppliersData.MEETING_COST) { PW.UI.showToast('السيولة غير كافية لتنظيم اجتماع الشراكة!', 'danger'); return; }
          PW.State.dispatch('SUPPLY_MEETING', { supplierId: mSupId });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('نجح اجتماع الشراكة! ارتفعت سمعتك لدى ' + mSnap.supplier.name + ' بـ +10 نقاط.', 'success');
          break;
        }

        /* ---------- الاستوديو والعتاد والنظام والصوتيات وتصميم V2 ---------- */
        case 'toggle-stage-size': {
          var rt = PW.State.getRuntime(); rt.stageExpanded = !rt.stageExpanded;
          PW.UIStudio.applyStageCompactState(); syncHudHeight(); break;
        }
        case 'project-create': {
          var st = PW.State.getState();
          if (st.projects.activeProjects.length >= st.projects.maxConcurrent) { PW.UI.showToast('وصلت للحد الأقصى للمشاريع المتزامنة (' + st.projects.maxConcurrent + '). رقِّ مقرك لزيادته!', 'warning'); return; }
          var num = st.projects.activeProjects.length + st.catalog.releasedPhones.length + 1;
          PW.State.dispatch('PROJECT_CREATE', { name: st.company.name + ' X' + num });
          PW.SaveManager.saveToSlot('autosave'); PW.Router.navigate('projects'); window.setTimeout(syncHudHeight, 30);
          PW.UI.showToast('تم فتح مشروع هاتف جديد!', 'success'); break;
        }
        case 'project-select': PW.State.dispatch('PROJECT_SELECT', { projectId: target.getAttribute('data-id') }); PW.UIStudio.renderStudio(); break;
        case 'project-delete': PW.State.dispatch('PROJECT_DELETE', { projectId: target.getAttribute('data-id') }); PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم حذف المشروع.', 'warning'); break;
        case 'design-set': {
          var actP = PW.DesignStudio.getActiveProject(); if (!actP) return;
          var patch = {}; patch[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.State.dispatch('DESIGN_UPDATE', { projectId: actP.id, patch: patch }); PW.UIStudio.renderStudio(); break;
        }
        case 'design-lang-save': {
          var dlP = PW.DesignStudio.getActiveProject(); if (!dlP) return;
          var langInp = document.getElementById('input-lang-name');
          var langName = (langInp && langInp.value.trim()) || ('هوية ' + dlP.name);
          PW.State.dispatch('DESIGN_LANGUAGE_SAVE', { projectId: dlP.id, name: langName });
          if (langInp) langInp.value = '';
          PW.SaveManager.saveToSlot('autosave'); PW.UIStudio.renderStudio();
          PW.UI.showToast('تم حفظ لغة التصميم «' + langName + '»!', 'success'); break;
        }
        case 'design-lang-apply': {
          var apP = PW.DesignStudio.getActiveProject(); if (!apP) return;
          PW.State.dispatch('DESIGN_LANGUAGE_APPLY', { projectId: apP.id, langId: target.getAttribute('data-id') });
          PW.UIStudio.renderStudio(); PW.UI.showToast('تم تطبيق لغة التصميم على الهاتف الحالي!', 'info'); break;
        }
        case 'design-lang-delete':
          PW.State.dispatch('DESIGN_LANGUAGE_DELETE', { langId: target.getAttribute('data-id') });
          PW.SaveManager.saveToSlot('autosave'); PW.UIStudio.renderDesignLanguageList(); PW.UI.showToast('تم حذف لغة التصميم.', 'warning'); break;
        case 'hw-set': {
          var hP = PW.DesignStudio.getActiveProject(); if (!hP) return;
          var hPatch = {}; hPatch[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.State.dispatch('HARDWARE_UPDATE', { projectId: hP.id, patch: hPatch }); PW.UIStudio.renderStudio(); break;
        }
        case 'sw-set': {
          var sP = PW.DesignStudio.getActiveProject(); if (!sP) return;
          var sPatch = {}; sPatch[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.State.dispatch('SOFTWARE_UPDATE', { projectId: sP.id, patch: sPatch }); PW.UIStudio.renderStudio(); break;
        }
        case 'au-set': {
          var aP = PW.DesignStudio.getActiveProject(); if (!aP) return;
          var aPatch = {}; aPatch[target.getAttribute('data-field')] = target.getAttribute('data-value');
          PW.State.dispatch('AUDIO_UPDATE', { projectId: aP.id, patch: aPatch }); PW.UIStudio.renderStudio(); break;
        }
        case 'au-toggle-jack': {
          var jP = PW.DesignStudio.getActiveProject(); if (!jP) return;
          PW.State.dispatch('AUDIO_UPDATE', { projectId: jP.id, patch: { headphoneJack: !(jP.audio && jP.audio.headphoneJack) } }); PW.UIStudio.renderStudio(); break;
        }
        case 'hw-toggle-wireless': {
          var wP = PW.DesignStudio.getActiveProject(); if (!wP) return;
          PW.State.dispatch('HARDWARE_UPDATE', { projectId: wP.id, patch: { wirelessCharging: !(wP.hardware && wP.hardware.wirelessCharging) } }); PW.UIStudio.renderStudio(); break;
        }
        case 'hw-fit-battery': {
          var fP = PW.DesignStudio.getActiveProject(); if (!fP) return;
          var newMah = PW.DesignStudio.fitMaxBattery(fP.id); PW.UIStudio.renderStudio();
          if (newMah) PW.UI.showToast('تم ضبط سعة البطارية تلقائياً إلى ' + newMah + ' mAh.', 'info'); break;
        }
        case 'design-preset': {
          var prjP = PW.DesignStudio.getActiveProject(); if (!prjP) return;
          PW.DesignStudio.applyPresetTemplate(prjP.id, target.getAttribute('data-preset'));
          PW.UIStudio.renderStudio(); PW.UI.showToast('تم تطبيق القالب الشامل بنجاح.', 'info'); break;
        }
        case 'design-lock-stage': {
          var lPrj = PW.DesignStudio.getActiveProject(); if (!lPrj) return;
          PW.State.getRuntime().studioSubTab = 'lab'; PW.UIStudio.renderStudio();
          PW.UI.showToast('شغّل الفحص الشامل في المختبر لاعتماد الهاتف!', 'info'); break;
        }

        /* ---------- المختبر ---------- */
        case 'lab-run-all': {
          var labPrj = PW.DesignStudio.getActiveProject(); if (!labPrj) return;
          var rtLab = PW.State.getRuntime(); if (rtLab.labRunning) return;
          rtLab.labRunning = true; rtLab.studioAngle = 'xray'; rtLab.labVisualEffect = 'thermal';
          PW.UIStudio.renderStudio();
          window.setTimeout(function () {
            var curState = PW.State.getState(), freshPrj = PW.State.findProject(labPrj.id);
            rtLab.labRunning = false; if (!freshPrj) return;
            var report = PW.LabTests.runAllTests(freshPrj, curState.company.specialtyId, curState.clock.eraLevel);
            PW.State.dispatch('LAB_SAVE_REPORT', { projectId: freshPrj.id, report: report, certify: false });
            PW.SaveManager.saveToSlot('autosave'); PW.UIStudio.renderStudio();
            PW.UI.showToast('اكتمل الفحص الشامل! الدرجة: ' + report.overallScore + '/100', report.canCertify ? 'success' : 'danger');
          }, 560);
          break;
        }
        case 'lab-preview-effect': {
          var eff = target.getAttribute('data-effect'), rtEff = PW.State.getRuntime();
          rtEff.labVisualEffect = eff; rtEff.studioAngle = eff === 'thermal' ? 'xray' : 'back';
          PW.UIStudio.renderLiveOnly(); break;
        }
        case 'lab-certify': {
          var cPrj = PW.DesignStudio.getActiveProject();
          if (!cPrj || !cPrj.labReport || !cPrj.labReport.canCertify) { PW.UI.showToast('أصلح العوائق القاتلة أولاً!', 'danger'); return; }
          PW.State.dispatch('LAB_SAVE_REPORT', { projectId: cPrj.id, report: cPrj.labReport, certify: true });
          PW.SaveManager.saveToSlot('autosave'); PW.UIStudio.renderStudio();
          PW.UI.showToast('تم اعتماد الشهادة! يمكنك الآن تخطيط المؤتمر وإطلاق «' + cPrj.name + '».', 'success'); break;
        }

        /* ---------- السوق والمؤتمرات وحملات التنشيط والأزمات ---------- */
        case 'open-launch-modal': PW.UIMarket.openLaunchModal(target.getAttribute('data-id')); break;
        case 'launch-set-price': {
          var pVal = Number(target.getAttribute('data-val')) || 299;
          PW.State.getRuntime().launchDraft.price = pVal;
          document.getElementById('input-launch-price').value = pVal;
          PW.UIMarket.renderLaunchModalBody(); break;
        }
        case 'launch-set-units': PW.State.getRuntime().launchDraft.units = Number(target.getAttribute('data-val')) || 500; PW.UIMarket.renderLaunchModalBody(); break;
        case 'launch-set-leak': PW.State.getRuntime().launchDraft.leakId = target.getAttribute('data-val'); PW.UIMarket.renderLaunchModalBody(); break;
        case 'launch-set-keynote': PW.State.getRuntime().launchDraft.keynoteId = target.getAttribute('data-val'); PW.UIMarket.renderLaunchModalBody(); break;
        case 'launch-set-seeding': PW.State.getRuntime().launchDraft.seedingId = target.getAttribute('data-val'); PW.UIMarket.renderLaunchModalBody(); break;
        case 'launch-set-target': PW.State.getRuntime().launchDraft.targetSegmentId = target.getAttribute('data-val'); PW.UIMarket.renderLaunchModalBody(); break;
        case 'confirm-launch': {
          var rtL = PW.State.getRuntime(), dL = rtL.launchDraft;
          PW.State.dispatch('PHONE_LAUNCH', {
            projectId: rtL.launchProjectId, launchPrice: dL.price, initialUnits: dL.units,
            leakId: dL.leakId, keynoteId: dL.keynoteId, seedingId: dL.seedingId, targetSegmentId: dL.targetSegmentId
          });
          PW.SaveManager.saveToSlot('autosave'); PW.UI.closeModal();
          PW.State.getRuntime().marketSubTab = 'catalog';
          PW.Router.navigate('market');
          var newest = PW.State.getState().catalog.releasedPhones[0];
          if (newest) PW.UIMarket.openReviewsModal(newest.id);
          PW.UI.showToast('انطلق المؤتمر وتم طرح الهاتف رسمياً!', 'success'); break;
        }
        case 'open-ad-modal': PW.UIMarket.openAdModal(target.getAttribute('data-id')); break;
        case 'launch-post-ad': {
          var adPhId = target.getAttribute('data-phone-id'), adId = target.getAttribute('data-ad-id');
          var adDef = PW.MarketingData ? PW.MarketingData.getPostAd(adId) : null;
          if (!adDef || adDef.cost > PW.State.getState().finance.cash) { PW.UI.showToast('السيولة غير كافية لهذه الحملة!', 'danger'); return; }
          PW.State.dispatch('PHONE_AD_BOOST', { phoneId: adPhId, adId: adId });
          PW.SaveManager.saveToSlot('autosave'); PW.UI.closeModal();
          PW.UI.showToast('انطلقت الحملة الإعلانية المستهدفة بنجاح لمدة 6 أسابيع!', 'success'); break;
        }
        case 'open-crisis-modal': PW.UIMarket.openCrisisModal(target.getAttribute('data-id')); break;
        case 'resolve-crisis': {
          PW.State.dispatch('CRISIS_RESOLVE', { crisisId: target.getAttribute('data-crisis-id'), choiceId: target.getAttribute('data-choice-id') });
          PW.SaveManager.saveToSlot('autosave'); PW.UI.closeModal();
          PW.UI.showToast('تم تنفيذ قرار إدارة الأزمة ونشر البيان الصحفي!', 'info'); break;
        }
        case 'open-reviews-modal': PW.UIMarket.openReviewsModal(target.getAttribute('data-id')); break;
        case 'open-ota-modal': PW.UIMarket.openOtaModal(target.getAttribute('data-id')); break;
        case 'push-ota-patch': {
          var oPhId = target.getAttribute('data-phone-id'), oPtId = target.getAttribute('data-patch-id');
          var oPt = PW.Software ? PW.Software.getOtaPatch(oPtId) : null;
          if (!oPt || oPt.cost > PW.State.getState().finance.cash) { PW.UI.showToast('السيولة غير كافية!', 'danger'); return; }
          PW.State.dispatch('PHONE_PUSH_OTA', { phoneId: oPhId, patchId: oPtId });
          PW.SaveManager.saveToSlot('autosave'); PW.UIMarket.renderOtaModalBody();
          PW.UI.showToast('تم إرسال التحديث الهوائي OTA وتحديث المراجعات!', 'success'); break;
        }
        case 'phone-set-price': {
          var pid = target.getAttribute('data-id'), inp = document.getElementById('price-input-' + pid);
          if (!inp) return;
          PW.State.dispatch('PHONE_UPDATE_PRICE', { phoneId: pid, newPrice: Number(inp.value) });
          PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم تحديث سعر البيع!', 'success'); break;
        }
        case 'phone-restock': {
          var rId = target.getAttribute('data-id'), rUnits = Number(target.getAttribute('data-units')) || 500;
          var phCheck = PW.State.findReleasedPhone(rId);
          if (!phCheck || rUnits * phCheck.bomCost > PW.State.getState().finance.cash) { PW.UI.showToast('السيولة لا تكفي!', 'danger'); return; }
          PW.State.dispatch('PHONE_RESTOCK', { phoneId: rId, units: rUnits });
          PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم تصنيع ' + rUnits.toLocaleString('en-US') + ' وحدة!', 'success'); break;
        }
        case 'phone-clearance': PW.State.dispatch('PHONE_CLEARANCE_SALE', { phoneId: target.getAttribute('data-id') }); PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تمت تصفية المخزون الراكد!', 'success'); break;
        case 'phone-discontinue': PW.State.dispatch('PHONE_DISCONTINUE', { phoneId: target.getAttribute('data-id') }); PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم إيقاف بيع الهاتف.', 'warning'); break;

        /* ---------- المالية والبنوك ---------- */
        case 'finance-take-loan': PW.State.dispatch('FINANCE_TAKE_LOAN', { offerId: target.getAttribute('data-id') }); PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم إيداع القرض في حساب شركتك!', 'success'); break;
        case 'finance-repay-loan': PW.State.dispatch('FINANCE_REPAY_LOAN', { loanId: target.getAttribute('data-id') }); PW.SaveManager.saveToSlot('autosave'); PW.UI.showToast('تم السداد المبكر بخصم 5%!', 'success'); break;

        /* ---------- الحفظ ---------- */
        case 'slot-save': {
          var res = PW.SaveManager.saveToSlot(target.getAttribute('data-slot'));
          if (res.ok) { PW.UI.renderSaveSlots(); PW.UI.showToast('تم حفظ التقدم.', 'success'); } else PW.UI.showToast(res.reason, 'danger'); break;
        }
        case 'slot-load': {
          var lr = PW.SaveManager.loadFromSlot(target.getAttribute('data-slot'));
          if (lr.ok) { PW.UI.renderAllGameViews(); PW.Router.navigate('dashboard'); window.setTimeout(syncHudHeight, 30); PW.UI.showToast('تم تحميل الشركة.', 'success'); } else PW.UI.showToast(lr.reason, 'danger'); break;
        }
        case 'slot-delete': PW.SaveManager.deleteSlot(target.getAttribute('data-slot')); PW.UI.renderSaveSlots(); PW.UI.showToast('تم حذف الخانة.', 'warning'); break;
        case 'toggle-autosave': {
          PW.State.dispatch('SETTINGS_UPDATE', { autosaveQuarterly: !PW.State.getSettings().autosaveQuarterly });
          PW.SaveManager.saveSettings(); PW.UI.renderSaveSlots(); break;
        }
        case 'open-export-modal': document.getElementById('textarea-export-json').value = PW.SaveManager.exportCurrentJSON(); PW.UI.openModal('modal-backup'); break;
        case 'close-modal': PW.UI.closeModal(); break;
        case 'copy-export-json': copyTextSafe(document.getElementById('textarea-export-json').value); break;
        case 'download-export-json': {
          var cleanName = (PW.State.getState().company.name || 'company').replace(/[^\w\u0600-\u06FF-]+/g, '_');
          downloadJSONFile(PW.SaveManager.exportCurrentJSON(), 'phone-world-' + cleanName + '.json');
          PW.UI.showToast('بدأ تنزيل ملف الحفظ (.json).', 'success'); break;
        }
        case 'import-paste-json': {
          var imp = PW.SaveManager.importFromJSONString(document.getElementById('textarea-import-json').value);
          if (imp.ok) { document.getElementById('textarea-import-json').value = ''; PW.UI.closeModal(); PW.UI.showScreen('game'); PW.Router.navigate('dashboard'); window.setTimeout(syncHudHeight, 30); PW.UI.showToast('تم استعادة الحفظ بنجاح!', 'success'); }
          else PW.UI.showToast(imp.reason, 'danger'); break;
        }
        default: break;
      }
    });
  }

  function bindBusListeners() {
    PW.EventBus.on('settings:changed', function (settings) { PW.UI.applyTheme(settings.theme); });
    PW.EventBus.on('time:speed', function () { PW.UI.renderClockOnly(); });
    PW.EventBus.on('time:day', function (evt) {
      PW.UI.renderClockOnly();
      document.getElementById('stat-days').textContent = evt.clock.totalDays + ' يوم تشغيلي';
      if (evt.newWeek || evt.newQuarter || evt.newYear) PW.UI.renderAllGameViews();
    });
    PW.EventBus.on('design:updated', function () { PW.UIStudio.renderLiveOnly(); });
    PW.EventBus.on('eco:completed', function (evt) {
      if (evt && evt.item) {
        PW.UI.showToast('🌿 أُطلق «' + evt.item.name + '» بالمتجر (+' + evt.item.phoneHaloPct + '% هالة لمبيعات الهواتف)!', 'success');
      }
    });
    PW.EventBus.on('soc:completed', function (evt) {
      if (evt && evt.soc) {
        PW.UI.showToast('★ مبروك! اكتمل تصنيع معالجك الخاص «' + evt.soc.name + '» (' + evt.soc.nodeNm + 'nm) وهو متاح الآن بالاستوديو!', 'success');
      }
    });
    PW.EventBus.on('awards:ceremony', function (evt) {
      if (evt && evt.ceremony) {
        PW.TimeEngine.setSpeed(0);
        PW.UI.showToast('🏆 انطلق حفل جوائز عالم الهواتف لعام ' + evt.ceremony.year + '!', 'success');
        if (PW.UITrendsAwards) PW.UITrendsAwards.openAwardsModal(evt.ceremony.id);
      }
    });
    PW.EventBus.on('rival:launched', function (evt) {
      if (evt && evt.phone) {
        PW.UI.showToast('🚀 أطلقت «' + evt.phone.rivalName + '» هاتف «' + evt.phone.name + '» بسعر $' + evt.phone.price + ' وتقييم ' + evt.phone.avgReviewScore + '/10!', 'info');
      }
    });
    PW.EventBus.on('rd:completed', function (evt) {
      if (evt && evt.tech) {
        PW.UI.showToast('🎉 اكتمل بحث «' + evt.tech.name + '»!' + (evt.tech.patent ? (' (براءة +$' + evt.tech.patent.weeklyRoyalty + '/أ)') : ''), 'success');
      }
    });
    PW.EventBus.on('crisis:spawned', function (evt) {
      if (evt && evt.crisis) {
        PW.UI.showToast('⚠️ أزمة عاجلة: ' + evt.crisis.title + ' (أوقفنا الزمن لاتخاذ قرارك)', 'danger');
        if (PW.UIMarket) PW.UIMarket.openCrisisModal(evt.crisis.id);
      }
    });
    PW.EventBus.on('save:written', function (evt) {
      if (evt.slotId === 'autosave' && PW.State.getRuntime().activeRoute === 'settings') PW.UI.renderSaveSlots();
    });
    PW.EventBus.on('state:changed', function () {
      if (PW.State.getState().company.founded) { PW.UI.renderAllGameViews(); window.setTimeout(syncHudHeight, 20); }
    });
  }

  function boot() {
    PW.SaveManager.loadSettings(); PW.UI.applyTheme(PW.State.getSettings().theme);
    PW.TimeEngine.init(); bindBusListeners(); bindGlobalEvents(); PW.UI.showScreen('wizard');
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window.PW = window.PW || {});
