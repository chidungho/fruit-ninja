exports.sliceAt = function (fruit, angle) {
  var index;

  if (state("game-state").isnot("playing")) return;

  if (fruit.type != "boom") {
    fruit.broken(angle);
    if ((index = fruits.indexOf(fruit))) fruits.splice(index, 1);
    updateCombo();
    score.number(getComboScore(++scoreNumber));
    this.applyScore(scoreNumber);
  } else {
    boomSnd.play();
    this.pauseAllFruit();
    background.wobble();
    light.start(fruit);
  }
};
