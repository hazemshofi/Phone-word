/* =========================================================
   موجه الشاشات (Router)
   ========================================================= */
(function (PW) {
  'use strict';

  var VALID_ROUTES = ['dashboard', 'projects', 'market', 'finance', 'settings'];

  function navigate(route) {
    if (VALID_ROUTES.indexOf(route) === -1) route = 'dashboard';
    PW.State.getRuntime().activeRoute = route;

    var sections = document.querySelectorAll('.view-section');
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.toggle('active', sections[i].getAttribute('data-view') === route);
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navBtns.length; j++) {
      navBtns[j].classList.toggle('active', navBtns[j].getAttribute('data-route') === route);
    }

    PW.EventBus.emit('ui:route', { route: route });
  }

  PW.Router = { navigate: navigate };
})(window.PW = window.PW || {});
