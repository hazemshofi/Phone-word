/* =========================================================
   موجه الشاشات (Router)
   ========================================================= */
(function (PW) {
  'use strict';

  var VALID_ROUTES = ['dashboard', 'projects', 'market', 'finance', 'settings'];

  function navigate(route) {
    if (VALID_ROUTES.indexOf(route) === -1) route = 'dashboard';
    var runtime = PW.State.getRuntime();
    runtime.activeRoute = route;

    var sections = document.querySelectorAll('.view-section');
    for (var i = 0; i < sections.length; i++) {
      var isTarget = sections[i].getAttribute('data-view') === route;
      sections[i].classList.toggle('active', isTarget);
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navBtns.length; j++) {
      var isBtn = navBtns[j].getAttribute('data-route') === route;
      navBtns[j].classList.toggle('active', isBtn);
    }

    PW.EventBus.emit('ui:route', { route: route });
  }

  PW.Router = {
    navigate: navigate
  };
})(window.PW = window.PW || {});
