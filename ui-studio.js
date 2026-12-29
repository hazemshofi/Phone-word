/* =========================================================
   واجهة استوديو التصميم الصناعي V1 (Batch 2)
   ========================================================= */
(function (PW) {
  'use strict';

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function scoreClass(val) {
    if (val >= 75) return 'good';
    if (val >= 52) return 'warn';
    return 'bad';
  }

  function renderProjectList() {
    var st = PW.State.getState();
    var listEl = document.getElementById('studio-projects-list');
    var projects = st.projects.activeProjects;

    if (!projects.length) {
      listEl.innerHTML = '<div class="stat-hint">لا توجد مشاريع قيد التصميم بعد؛ أنشئ أول نموذج هاتف بالأسفل.</div>';
      return;
    }

    var selectedId = st.projects.selectedProjectId || projects[0].id;
    var html = '';
    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      var m = PW.DesignStudio.getLiveMetrics(p);
      var isSel = p.id === selectedId;
      var stageBadge = p.stage === 'design_ready'
        ? '<span class="badge badge-success">جاهز للعتاد (الدفعة 3)</span>'
        : '<span class="badge badge-accent">قيد التصميم</span>';

      html += '<div class="project-card" style="' + (isSel ? 'border-color:var(--accent);background:var(--accent-soft);' : '') + '">' +
        '<div class="project-mini-info">' +
          '<div style="font-weight:800;font-size:0.95rem;">' + esc(p.name) + ' ' + stageBadge + '</div>' +
          '<div class="project-tags">' +
            '<span class="badge badge-info">' + m.usableVolCm3 + ' سم³ داخلي</span>' +
            '<span class="badge badge-info">' + m.estTotalWeightG + ' غرام</span>' +
            '<span class="badge badge-success">هيكل $' + m.chassisCost + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          (isSel ? '' : '<button type="button" class="btn btn-primary btn-sm" data-action="project-select" data-id="' + p.id + '">تحرير</button>') +
          '<button type="button" class="btn btn-danger btn-sm" data-action="project-delete" data-id="' + p.id + '">حذف</button>' +
        '</div>' +
      '</div>';
    }
    listEl.innerHTML = html;
  }

  function renderStudioPreviewAndPhysics(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var angle = PW.State.getRuntime().studioAngle || 'back';

    // تحديث أزرار الزاوية
    var angleBtns = document.querySelectorAll('.angle-btn');
    for (var i = 0; i < angleBtns.length; i++) {
      angleBtns[i].classList.toggle('active', angleBtns[i].getAttribute('data-angle') === angle);
    }

    document.getElementById('studio-svg-stage').innerHTML = PW.PhonePreview.renderSVG(project, metrics, angle);
    document.getElementById('studio-dim-caption').textContent =
      project.design.lengthMm.toFixed(1) + ' × ' + project.design.widthMm.toFixed(1) + ' × ' + project.design.thicknessMm.toFixed(1) + ' mm';

    // بطاقات الفيزياء الفورية
    var physHtml = '' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>الحجم الداخلي الصافي</span><span>للبطارية والتبريد</span></div>' +
        '<div class="phys-val">' + metrics.usableVolCm3 + ' cm³</div>' +
        '<div class="stat-hint">أقصى بطارية متوقعة ~' + metrics.maxBatteryEstMah + ' mAh</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>الوزن التقديري</span><span>تكلفة الهيكل</span></div>' +
        '<div class="phys-val">' + metrics.estTotalWeightG + ' g • $' + metrics.chassisCost + '</div>' +
        '<div class="stat-hint">الشاشة ' + metrics.screenInches + '" • بروز +' + metrics.bumpMm + ' مم</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>صلابة الانحناء</span><span>' + metrics.rigidityScore + '/100</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.rigidityScore) + '" style="width:' + metrics.rigidityScore + '%"></div></div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>راحة المسكة</span><span>' + metrics.ergonomicsScore + '/100</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.ergonomicsScore) + '" style="width:' + metrics.ergonomicsScore + '%"></div></div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>التبديد الحراري</span><span>' + metrics.thermalConductScore + '/100</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.thermalConductScore) + '" style="width:' + metrics.thermalConductScore + '%"></div></div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>جاذبية التصميم</span><span>' + metrics.designAppeal + '/100</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.designAppeal) + '" style="width:' + metrics.designAppeal + '%"></div></div>' +
      '</div>';

    document.getElementById('studio-physics-grid').innerHTML = physHtml;

    // التحذيرات الهندسية
    var flagsHtml = '';
    for (var f = 0; f < metrics.flags.length; f++) {
      var fl = metrics.flags[f];
      flagsHtml += '<div class="flag-alert ' + fl.level + '">' + esc(fl.text) + '</div>';
    }
    document.getElementById('studio-physics-flags').innerHTML = flagsHtml;
  }

  function renderStudioControls(project) {
    var d = project.design;
    var subTab = PW.State.getRuntime().studioSubTab || 'dims';

    var tabBtns = document.querySelectorAll('.studio-tab-btn');
    for (var t = 0; t < tabBtns.length; t++) {
      tabBtns[t].classList.toggle('active', tabBtns[t].getAttribute('data-studio-tab') === subTab);
    }

    document.getElementById('studio-pane-dims').classList.toggle('hidden', subTab !== 'dims');
    document.getElementById('studio-pane-materials').classList.toggle('hidden', subTab !== 'materials');
    document.getElementById('studio-pane-style').classList.toggle('hidden', subTab !== 'style');

    // تحديث اسم المشروع والمنزلقات
    var nameInp = document.getElementById('input-project-name');
    if (document.activeElement !== nameInp) {
      nameInp.value = project.name;
    }

    document.getElementById('range-length').value = d.lengthMm;
    document.getElementById('val-length').textContent = d.lengthMm.toFixed(1) + ' mm';

    document.getElementById('range-width').value = d.widthMm;
    document.getElementById('val-width').textContent = d.widthMm.toFixed(1) + ' mm';

    document.getElementById('range-thickness').value = d.thicknessMm;
    document.getElementById('val-thickness').textContent = d.thicknessMm.toFixed(1) + ' mm';

    // 1. شكل الحواف
    var edgeHtml = '';
    var edges = PW.DesignParts.EDGE_PROFILES;
    for (var e = 0; e < edges.length; e++) {
      var eg = edges[e];
      edgeHtml += '<button type="button" class="part-btn' + (d.edgeProfile === eg.id ? ' selected' : '') + '" data-action="design-set" data-field="edgeProfile" data-value="' + eg.id + '">' +
        '<div class="part-title">' + esc(eg.name) + '</div>' +
        '<div class="part-meta">' + esc(eg.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-edge-grid').innerHTML = edgeHtml;

    // 2. خامة الإطار
    var frameHtml = '';
    var frames = PW.DesignParts.FRAME_MATERIALS;
    for (var fm = 0; fm < frames.length; fm++) {
      var fItem = frames[fm];
      frameHtml += '<button type="button" class="part-btn' + (d.frameMaterial === fItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frameMaterial" data-value="' + fItem.id + '">' +
        '<div class="part-title">' + esc(fItem.name) + ' <span class="badge badge-info">$' + fItem.cost + '</span></div>' +
        '<div class="part-meta">' + esc(fItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-frame-grid').innerHTML = frameHtml;

    // 3. خامة الظهر
    var backHtml = '';
    var backs = PW.DesignParts.BACK_MATERIALS;
    for (var bm = 0; bm < backs.length; bm++) {
      var bItem = backs[bm];
      backHtml += '<button type="button" class="part-btn' + (d.backMaterial === bItem.id ? ' selected' : '') + '" data-action="design-set" data-field="backMaterial" data-value="' + bItem.id + '">' +
        '<div class="part-title">' + esc(bItem.name) + ' <span class="badge badge-info">$' + bItem.cost + '</span></div>' +
        '<div class="part-meta">' + esc(bItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-back-grid').innerHTML = backHtml;

    // 4. جزيرة الكاميرا
    var camHtml = '';
    var cams = PW.DesignParts.CAMERA_ISLANDS;
    for (var ci = 0; ci < cams.length; ci++) {
      var cItem = cams[ci];
      camHtml += '<button type="button" class="part-btn' + (d.cameraIsland === cItem.id ? ' selected' : '') + '" data-action="design-set" data-field="cameraIsland" data-value="' + cItem.id + '">' +
        '<div class="part-title">' + esc(cItem.name) + '</div>' +
        '<div class="part-meta">' + esc(cItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-camera-grid').innerHTML = camHtml;

    // 5. شكل الواجهة والحواف
    var cutHtml = '';
    var cuts = PW.DesignParts.FRONT_CUTOUTS;
    for (var fc = 0; fc < cuts.length; fc++) {
      var cutItem = cuts[fc];
      cutHtml += '<button type="button" class="part-btn' + (d.frontCutout === cutItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frontCutout" data-value="' + cutItem.id + '">' +
        '<div class="part-title">' + esc(cutItem.name) + '</div>' +
        '<div class="part-meta">تكلفة إضافية: $' + cutItem.cost + '</div>' +
        '</button>';
    }
    document.getElementById('studio-cutout-grid').innerHTML = cutHtml;

    var bezHtml = '';
    var bezs = PW.DesignParts.BEZEL_PROFILES;
    for (var bp = 0; bp < bezs.length; bp++) {
      var bzp = bezs[bp];
      bezHtml += '<button type="button" class="part-btn' + (d.bezelProfile === bzp.id ? ' selected' : '') + '" data-action="design-set" data-field="bezelProfile" data-value="' + bzp.id + '">' +
        '<div class="part-title">' + esc(bzp.name) + '</div>' +
        '<div class="part-meta">+$' + bzp.cost + ' • فخامة ' + bzp.prestige + '</div>' +
        '</button>';
    }
    document.getElementById('studio-bezel-grid').innerHTML = bezHtml;

    // 6. ألوان الظهر والإطار
    var colHtml = '';
    var cols = PW.DesignParts.BACK_COLORS;
    for (var bc = 0; bc < cols.length; bc++) {
      var cObj = cols[bc];
      colHtml += '<button type="button" class="swatch-btn' + (d.backColorId === cObj.id ? ' selected' : '') + '" data-action="design-set" data-field="backColorId" data-value="' + cObj.id + '" title="' + esc(cObj.name) + '" style="background:linear-gradient(135deg,' + cObj.hex + ',' + cObj.hex2 + ')"></button>';
    }
    document.getElementById('studio-back-colors').innerHTML = colHtml;

    var fColHtml = '';
    var fCols = PW.DesignParts.FRAME_COLORS;
    for (var fci = 0; fci < fCols.length; fci++) {
      var fcObj = fCols[fci];
      fColHtml += '<button type="button" class="swatch-btn' + (d.frameColorId === fcObj.id ? ' selected' : '') + '" data-action="design-set" data-field="frameColorId" data-value="' + fcObj.id + '" title="' + esc(fcObj.name) + '" style="background:' + fcObj.hex + '"></button>';
    }
    document.getElementById('studio-frame-colors').innerHTML = fColHtml;
  }

  function renderStudio() {
    renderProjectList();
    var project = PW.DesignStudio.getActiveProject();
    var workspace = document.getElementById('studio-workspace');
    var emptyBox = document.getElementById('studio-empty-box');

    if (!project) {
      workspace.classList.add('hidden');
      emptyBox.classList.remove('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    workspace.classList.remove('hidden');
    renderStudioPreviewAndPhysics(project);
    renderStudioControls(project);
  }

  PW.UIStudio = {
    renderStudio: renderStudio,
    renderLiveOnly: function () {
      var project = PW.DesignStudio.getActiveProject();
      if (project) {
        renderStudioPreviewAndPhysics(project);
        renderProjectList();
      }
    }
  };
})(window.PW = window.PW || {});
