const { media, effects } = require("../../src/library/catalog.json");
module.exports = media.length + effects.length +
  require("../../src/library/release.json").length +
  require("../../src/library/pilots.json").length +
  require("../../src/library/styles.json").length;
