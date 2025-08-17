define("scripts/object/knife.js", function (exports) {
  var timeline = require("scripts/timeline");
  var layer = require("scripts/layer").getLayer("knife");
  var Ucren = require("scripts/lib/ucren");

  var lastX = null,
    lastY = null;
  var abs = Math.abs;

  var life = 200;
  var stroke = 10;
  var color = "#cbd3db";
  var anims = [];
  var switchState = true;
  var knifes = [];

  function ClassKnifePart(conf) {
    this.sx = conf.sx;
    this.sy = conf.sy;
    this.ex = conf.ex;
    this.ey = conf.ey;

    knifes.push(this);
  }

  ClassKnifePart.prototype.set = function () {
    var sx, sy, ex, ey;

    sx = this.sx;
    sy = this.sy;
    ex = this.ex;
    ey = this.ey;

    this.line = layer.path("M" + sx + "," + sy + "L" + ex + "," + ey).attr({
      stroke: color,
      "stroke-width": stroke + "px",
      "stroke-linecap": "round",
      "stroke-opacity": 0.8,
    });

    timeline.createTask({
      start: 0,
      duration: life,
      object: this,
      onTimeUpdate: this.update,
      onTimeEnd: this.end,
      recycle: anims,
      force: true, // Force immediate cleanup
    });
    return this;
  };

  ClassKnifePart.prototype.update = function (time) {
    var opacity = 1 - time / life;
    this.line.attr({
      "stroke-width": stroke * opacity + "px",
      "stroke-opacity": opacity * 0.8,
    });
  };

  ClassKnifePart.prototype.end = function () {
    if (this.line && this.line.remove) {
      this.line.remove();
      this.line = null;
    }

    var index = knifes.indexOf(this);
    if (index > -1) {
      knifes.splice(index, 1);
    }
  };

  exports.newKnife = function () {
    lastX = lastY = null;
    this.endAll();
  };

  exports.through = function (x, y) {
    if (!switchState) return;
    var ret = null;

    if (lastX !== null) {
      var dx = x - lastX;
      var dy = y - lastY;
      var distance = Math.sqrt(dx * dx + dy * dy);

      // Only create new knife part if there's enough movement
      if (distance > 5) {
        var part = new ClassKnifePart({ sx: lastX, sy: lastY, ex: x, ey: y });
        part.set();
        ret = [lastX, lastY, x, y];
        lastX = x;
        lastY = y;
      }
    } else {
      lastX = x;
      lastY = y;
    }

    return ret;
  };

  exports.pause = function () {
    anims.clear();
    this.endAll();
    this.switchOff();
  };

  exports.switchOff = function () {
    switchState = false;
  };

  exports.switchOn = function () {
    switchState = true;
    this.endAll();
  };

  exports.endAll = function () {
    for (var i = knifes.length - 1; i >= 0; i--) {
      if (knifes[i] && knifes[i].end) {
        knifes[i].end();
      }
    }
    knifes = [];
    layer.clear(); // Clear all paths in the layer
  };

  return exports;
});
