/* Runtime for the converted design pages: binds data-on handlers and data-if blocks. */
(function () {
  function SiteLogic() { this.state = {}; this.props = {}; }
  SiteLogic.prototype.setState = function (s) { Object.assign(this.state, s); render(this); };
  function render(c) {
    var v = c.renderVals();
    document.querySelectorAll('[data-if]').forEach(function (el) { el.hidden = !v[el.getAttribute('data-if')]; });
  }
  SiteLogic.mount = function (C) {
    var c = new C();
    document.querySelectorAll('[data-on]').forEach(function (el) {
      el.getAttribute('data-on').split(/\s+/).forEach(function (pair) {
        var p = pair.split(':');
        el.addEventListener(p[0], function (e) {
          var f = c.renderVals()[p[1]];
          if (typeof f === 'function') f.call(c, e);
        });
      });
    });
    render(c);
  };
  window.SiteLogic = SiteLogic;
})();
