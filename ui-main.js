/* =========================================================
   الواجهة الرئيسية (HUD + المعالج + المقر وغرف العمل والفرق — Batch 19B-2)
   ========================================================= */
(function (PW) {
  'use strict';

  var wizardDraft = {
    name: '', founderName: '', logoId: 'chip', accentColor: '#38bdf8', originId: 'garage', specialtyId: 'hardware'
  };

  function escapeHTML(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatMoney(num) {
    var n = Math.round(Number(num) || 0);
    return (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US');
  }

  function formatTimestamp(iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return iso.slice(0, 16); }
  }

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3400);
  }

  function applyTheme(theme) {
    var t = ['dark', 'oled', 'light'].indexOf(theme) !== -1 ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', t === 'oled' ? '#000000' : (t === 'light' ? '#f1f5f9' : '#0b1120'));
    var pills = document.querySelectorAll('.theme-pill');
    for (var i = 0; i < pills.length; i++) pills[i].classList.toggle('active', pills[i].getAttribute('data-theme-choice') === t);
  }

  function showScreen(screenName) {
    var wizardEl = document.getElementById('wizard-screen');
    var appEl = document.getElementById('app-shell');
    if (screenName === 'wizard') {
      wizardEl.classList.remove('hidden'); appEl.classList.add('hidden'); renderWizard();
    } else {
      wizardEl.classList.add('hidden'); appEl.classList.remove('hidden'); renderAllGameViews();
    }
  }

  function renderWizard() {
    var resumeCard = document.getElementById('wizard-resume-card');
    var recentId = PW.SaveManager.getMostRecentSlotId();
    if (recentId) {
      var slots = PW.SaveManager.listSlots(), info = null;
      for (var s = 0; s < slots.length; s++) if (slots[s].id === recentId) { info = slots[s]; break; }
      if (info && !info.empty) {
        resumeCard.classList.remove('hidden');
        document.getElementById('wizard-resume-meta').textContent = info.companyName + ' • سنة ' + info.year + ' (ربع ' + info.quarter + ') • ' + formatMoney(info.cash);
        document.getElementById('btn-wizard-resume').setAttribute('data-slot-id', recentId);
      } else resumeCard.classList.add('hidden');
    } else resumeCard.classList.add('hidden');

    var logoHtml = '';
    for (var i = 0; i < PW.Presets.LOGOS.length; i++) {
      var lg = PW.Presets.LOGOS[i];
      logoHtml += '<button type="button" class="logo-choice' + (lg.id === wizardDraft.logoId ? ' selected' : '') + '" data-action="pick-logo" data-value="' + lg.id + '" title="' + escapeHTML(lg.label) + '" style="color:' + wizardDraft.accentColor + '">' + lg.svg + '</button>';
    }
    document.getElementById('wizard-logo-grid').innerHTML = logoHtml;

    var colHtml = '';
    for (var c = 0; c < PW.Presets.COLORS.length; c++) {
      var col = PW.Presets.COLORS[c];
      colHtml += '<button type="button" class="color-choice' + (col.hex === wizardDraft.accentColor ? ' selected' : '') + '" data-action="pick-color" data-value="' + col.hex + '" title="' + escapeHTML(col.label) + '" style="background:' + col.hex + '"></button>';
    }
    document.getElementById('wizard-color-grid').innerHTML = colHtml;

    var origHtml = '';
    for (var o = 0; o < PW.Presets.ORIGINS.length; o++) {
      var orig = PW.Presets.ORIGINS[o];
      origHtml += '<button type="button" class="option-card' + (orig.id === wizardDraft.originId ? ' selected' : '') + '" data-action="pick-origin" data-value="' + orig.id + '"><div class="option-card-title">' + escapeHTML(orig.name) + '</div><div class="badge badge-success" style="align-self:flex-start;direction:ltr;">' + formatMoney(orig.cash) + '</div><div class="option-card-meta">' + escapeHTML(orig.desc) + '</div></button>';
    }
    document.getElementById('wizard-origin-grid').innerHTML = origHtml;

    var specHtml = '';
    for (var p = 0; p < PW.Presets.SPECIALTIES.length; p++) {
      var sp = PW.Presets.SPECIALTIES[p];
      specHtml += '<button type="button" class="option-card' + (sp.id === wizardDraft.specialtyId ? ' selected' : '') + '" data-action="pick-specialty" data-value="' + sp.id + '"><div class="option-card-title">' + escapeHTML(sp.name) + '</div><div class="option-card-meta">' + escapeHTML(sp.bonus) + '</div></button>';
    }
    document.getElementById('wizard-specialty-grid').innerHTML = specHtml;
    updateWizardPreview();
  }

  function updateWizardPreview() {
    var previewLogo = document.getElementById('wizard-preview-logo');
    var origin = PW.Presets.getOrigin(wizardDraft.originId);
    previewLogo.innerHTML = PW.Presets.getLogoSvg(wizardDraft.logoId);
    previewLogo.style.color = wizardDraft.accentColor;
    previewLogo.style.background = wizardDraft.accentColor + '22';
    previewLogo.style.border = '1px solid ' + wizardDraft.accentColor + '66';
    document.getElementById('wizard-preview-name').textContent = wizardDraft.name.trim() || 'اسم شركتك الجديدة';
    document.getElementById('wizard-preview-meta').textContent = (wizardDraft.founderName.trim() || 'المؤسس') + ' • ' + origin.name + ' • ' + formatMoney(origin.cash);
  }

  function renderHUD() {
    var st = PW.State.getState();
    var logoBox = document.getElementById('hud-logo');
    logoBox.innerHTML = PW.Presets.getLogoSvg(st.company.logoId);
    logoBox.style.color = st.company.accentColor;
    logoBox.style.borderColor = st.company.accentColor + '66';
    document.getElementById('hud-company-name').textContent = st.company.name;

    var tierShort = (PW.OfficeData && PW.OfficeData.getTierDef)
      ? PW.OfficeData.getTierDef(st.company.officeTier || 1).shortName
      : ('مستوى ' + (st.company.officeTier || 1));
    document.getElementById('hud-company-sub').textContent = tierShort + ' (Lv' + (st.company.officeTier || 1) + ') • الثقة ' + st.company.brandTrust + '%';

    var cashEl = document.getElementById('hud-cash');
    cashEl.textContent = formatMoney(st.finance.cash);
    cashEl.classList.toggle('low', st.finance.cash < 25000);
    renderClockOnly();
  }

  function renderClockOnly() {
    var c = PW.State.getState().clock;
    document.getElementById('hud-date-text').textContent = 'السنة ' + c.year + ' • الأسبوع ' + c.week + ' • اليوم ' + c.day;
    document.getElementById('hud-quarter-tag').textContent = 'Q' + c.quarter;
    var btns = document.querySelectorAll('.speed-btn');
    for (var i = 0; i < btns.length; i++) {
      var val = Number(btns[i].getAttribute('data-speed'));
      btns[i].classList.remove('active', 'paused-active');
      if (val === c.speed) btns[i].classList.add(val === 0 ? 'paused-active' : 'active');
    }
  }

  function renderDashboard() {
    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var subTab = rt.dashboardSubTab || 'overview';

    // تحديث شريط التبديل العلوي داخل المقر (نظرة عامة | المقر والغرف | الفرق والمجلس)
    var subBtns = document.querySelectorAll('[data-dash-tab]');
    for (var sb = 0; sb < subBtns.length; sb++) {
      subBtns[sb].classList.toggle('active', subBtns[sb].getAttribute('data-dash-tab') === subTab);
    }

    var roomsBadgeEl = document.getElementById('dash-office-rooms-badge');
    if (roomsBadgeEl && PW.Office && PW.OfficeData) {
      var offSum = PW.Office.getOfficeSummary(st);
      roomsBadgeEl.textContent = offSum.unlockedRoomsCount + '/' + offSum.totalRoomsCatalog;
    }

    var staffBadgeEl = document.getElementById('dash-staff-count-badge');
    if (staffBadgeEl && PW.Staff) {
      var stfMods = PW.Staff.getStaffModifiers(st);
      staffBadgeEl.textContent = stfMods.hiredCount + '/4';
    }

    var overviewPane = document.getElementById('dashboard-overview-pane');
    var officePane = document.getElementById('dashboard-office-pane');
    var staffPane = document.getElementById('dashboard-staff-pane');
    if (overviewPane) overviewPane.classList.toggle('hidden', subTab !== 'overview');
    if (officePane) officePane.classList.toggle('hidden', subTab !== 'office');
    if (staffPane) staffPane.classList.toggle('hidden', subTab !== 'staff');

    var crisisBox = document.getElementById('dashboard-crisis-banner');
    if (crisisBox) {
      var activeCrises = (st.market && st.market.activeCrises) || [];
      if (activeCrises.length > 0 && PW.UIMarket) {
        crisisBox.innerHTML = PW.UIMarket.buildCrisisBannerHTML(activeCrises[0]);
        crisisBox.classList.remove('hidden');
      } else {
        crisisBox.innerHTML = '';
        crisisBox.classList.add('hidden');
      }
    }

    if (subTab === 'office') {
      var offRoot = document.getElementById('dashboard-office-root');
      if (offRoot && PW.UIOffice) offRoot.innerHTML = PW.UIOffice.buildOfficeHTML();
    }

    if (subTab === 'staff') {
      var stfRoot = document.getElementById('dashboard-staff-root');
      if (stfRoot && PW.UIStaff) stfRoot.innerHTML = PW.UIStaff.buildStaffHTML();
    }

    var pulseBox = document.getElementById('dashboard-trends-pulse');
    if (pulseBox && PW.UITrendsAwards) {
      pulseBox.innerHTML = PW.UITrendsAwards.buildDashboardPulseHTML();
    }

    var officeMiniBox = document.getElementById('dashboard-office-mini');
    if (officeMiniBox && PW.UIOffice) {
      officeMiniBox.innerHTML = PW.UIOffice.buildDashboardOfficeMiniCardHTML();
    }

    var staffMiniBox = document.getElementById('dashboard-staff-mini');
    if (staffMiniBox && PW.UIStaff) {
      staffMiniBox.innerHTML = PW.UIStaff.buildDashboardStaffMiniCardHTML();
    }

    document.getElementById('stat-cash').textContent = formatMoney(st.finance.cash);
    var weeklyBurn = PW.Finance ? PW.Finance.getWeeklyBurnBreakdown(st).totalWeeklyBurn : st.finance.weeklyOverhead;
    document.getElementById('stat-overhead').textContent = '-' + formatMoney(weeklyBurn) + ' / أسبوع';
    document.getElementById('stat-trust').textContent = st.company.brandTrust + '%';
    document.getElementById('stat-era').textContent = 'جيل ' + st.clock.eraLevel.toFixed(2);
    document.getElementById('stat-days').textContent = st.clock.totalDays + ' يوم تشغيلي';
    document.getElementById('stat-projects-count').textContent = st.projects.activeProjects.length + ' / ' + st.projects.maxConcurrent;

    var feedEl = document.getElementById('dashboard-feed');
    if (!st.logs.length) {
      feedEl.innerHTML = '<div class="stat-hint">لا توجد أحداث مسجلة بعد.</div>';
    } else {
      var html = '';
      for (var i = 0; i < st.logs.length; i++) {
        var lg = st.logs[i];
        html += '<div class="feed-item ' + escapeHTML(lg.type) + '"><div class="feed-top"><span>' + escapeHTML(lg.dateText) + '</span></div><div class="feed-msg">' + escapeHTML(lg.message) + '</div></div>';
      }
      feedEl.innerHTML = html;
    }

    var rmEl = document.getElementById('dashboard-roadmap');
    var rmHtml = '';
    for (var r = 0; r < PW.Presets.ROADMAP_SUMMARY.length; r++) {
      var item = PW.Presets.ROADMAP_SUMMARY[r];
      var badgeClass = item.status === 'done' ? 'badge-success' : (item.status === 'active' ? 'badge-accent' : (item.status === 'next' ? 'badge-warning' : 'badge-info'));
      var badgeText = item.status === 'done' ? 'مكتملة' : (item.status === 'active' ? 'مفعّلة الآن' : (item.status === 'next' ? 'القادمة' : 'مخطط لها'));
      rmHtml += '<div class="roadmap-item"><div><div style="font-weight:700;font-size:0.86rem;">' + escapeHTML(item.batch) + '</div><div style="font-size:0.78rem;color:var(--text-secondary);">' + escapeHTML(item.title) + '</div></div><span class="badge ' + badgeClass + '">' + badgeText + '</span></div>';
    }
    rmEl.innerHTML = rmHtml;
  }

  function renderFinance() { if (PW.UIFinance) PW.UIFinance.renderFinance(); }

  function renderSaveSlots() {
    var slots = PW.SaveManager.listSlots(), html = '';
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (s.empty) {
        html += '<div class="slot-card"><div class="slot-head"><span class="slot-title">' + escapeHTML(s.label) + '</span><span class="badge badge-info">فارغة</span></div><div class="slot-meta">لا توجد بيانات محفوظة في هذه الخانة.</div><div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-action="slot-save" data-slot="' + s.id + '">حفظ هنا</button></div></div>';
      } else {
        html += '<div class="slot-card"><div class="slot-head"><span class="slot-title">' + escapeHTML(s.label) + '</span><span class="badge badge-success">v' + s.schemaVersion + ' • ' + s.sizeKB + ' KB</span></div><div style="font-weight:700;font-size:0.9rem;">' + escapeHTML(s.companyName) + '</div><div class="slot-meta">السنة ' + s.year + ' (Q' + s.quarter + ' / أسبوع ' + s.week + ') • ' + formatMoney(s.cash) + '</div><div class="slot-meta">آخر تحديث: ' + escapeHTML(formatTimestamp(s.updatedAt)) + '</div><div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-action="slot-save" data-slot="' + s.id + '">تحديث الحفظ</button><button type="button" class="btn btn-secondary btn-sm" data-action="slot-load" data-slot="' + s.id + '">تحميل</button><button type="button" class="btn btn-danger btn-sm" data-action="slot-delete" data-slot="' + s.id + '">حذف</button></div></div>';
      }
    }
    document.getElementById('save-slots-grid').innerHTML = html;
    var usedKB = Number(PW.SaveManager.getStorageUsageKB());
    document.getElementById('storage-usage-text').textContent = usedKB.toFixed(1) + ' KB من أصل ~5000 KB';
    document.getElementById('storage-usage-bar').style.width = Math.min(100, Math.max(2, (usedKB / 5000) * 100)) + '%';
    var autoBtn = document.getElementById('btn-toggle-autosave');
    var enabled = PW.State.getSettings().autosaveQuarterly;
    autoBtn.textContent = enabled ? 'مفعّل (كل ربع سنة)' : 'معطّل';
    autoBtn.className = 'btn btn-sm ' + (enabled ? 'btn-primary' : 'btn-secondary');
  }

  function renderAllGameViews() {
    renderHUD(); renderDashboard(); PW.UIStudio.renderStudio();
    if (PW.UIMarket) PW.UIMarket.renderMarket();
    renderFinance(); renderSaveSlots();
  }

  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    PW.State.getRuntime().activeModal = id;
  }

  function closeModal() {
    var active = PW.State.getRuntime().activeModal;
    if (active) {
      var el = document.getElementById(active);
      if (el) el.classList.add('hidden');
      PW.State.getRuntime().activeModal = null;
    }
  }

  PW.UI = {
    wizardDraft: wizardDraft, showToast: showToast, applyTheme: applyTheme, showScreen: showScreen,
    renderWizard: renderWizard, updateWizardPreview: updateWizardPreview, renderHUD: renderHUD,
    renderClockOnly: renderClockOnly, renderDashboard: renderDashboard, renderFinance: renderFinance,
    renderSaveSlots: renderSaveSlots, renderAllGameViews: renderAllGameViews, openModal: openModal, closeModal: closeModal
  };
})(window.PW = window.PW || {});
