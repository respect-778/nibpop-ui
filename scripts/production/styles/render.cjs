const fs = require("node:fs");
const path = require("node:path");
const { rect, escape } = require("./drawing.cjs");
const styles = require("../../../src/library/styles.json");
const { sampleSvg } = require("../../../src/library/style-sample.mjs");
const { interfaceCovers } = require("../../../src/library/interface-art.mjs");
const { interfaceExample } = require("./interfaces.cjs");
const layouts = {
  ...require("./posters.cjs"),
  ...require("./objects.cjs"),
  ...require("./places.cjs"),
  ...require("./systems.cjs"),
};
const { portrait } = require("./portrait.cjs");
const stages = ["intro", "body", "outro", "portrait"];
const stories = {
  neo: ["PLAY/LOUD!/STREET SOUND", "TURN/IT UP/FEEL THE BASS", "STAY/LOUD!/ONE MORE TRACK"],
  swiss: ["Form/Space/Design in motion", "Type/Scale/One grid, three sizes", "Less/More/Keep the essential"],
  glass: ["Aura/Audio/SPATIAL SOUND", "Stereo/Field/TWO CHANNELS", "Listen/Closer/FULL SPECTRUM"],
  contour: ["High/Ground/TRAIL NOTES", "North/Ridge/ALONG THE CREST", "Return/Route/BACK TO BASE"],
  bauhaus: ["Bau/form/STUDIES IN SHAPE", "Axis/90°/QUARTER TURN", "One/Unit/SHAPES IN BALANCE"],
  press: ["DEEP/BLUE/OCEAN PRINTS", "INK/PASS/LAYER TWO", "LAST/PRINT/EDITION COMPLETE"],
  pixel: ["CLOUD/RUN/SKY ARCADE", "JUMP/HIGH/COLLECT THE STARS", "LEVEL/CLEAR/NEXT WORLD"],
  editorial: ["Wild/Garden/Botanical journal", "Spring/Bloom/Notes on petals", "In/Season/Until next spring"],
  bento: ["Daily/Flow/ACTIVITY REPORT", "Track/Pace/DAILY DISTANCE", "Goal/Met/KEEP MOVING"],
  blueprint: ["AXIS/DRIVE/ASSEMBLY STUDY", "GEAR/SET/ALIGN THE SHAFT", "TEST/FIT/ASSEMBLY COMPLETE"],
  physical: ["WAVE/FM/ANALOG RADIO", "FINE/TUNE/ADJUST FREQUENCY", "ON/AIR/SIGNAL LOCKED"],
  scrap: ["SEA/POST/ISLAND LETTERS", "PORT/DAY/WALK THE COAST", "HOME/SOON/POSTED AT DUSK"],
  terminal: ["Signal/Path/SYSTEM ROUTES", "Node/Sync/RESOLVE ROUTE", "Link/Ready/ALL NODES ONLINE"],
  clay: ["Soft/Time/SLOW MORNING", "Deep/Breath/TAKE A MOMENT", "Feel/Good/READY TO GO"],
  minimal: ["Less./FORM/Type specimen", "Light./TYPE/Change the weight", "Still/END/Only the essential"],
  deco: ["GALA/NIGHT/THE WINTER SEASON", "ACT/II/THE ORCHESTRA", "FIN/ALE/UNTIL NEXT TIME"],
  product: ["SONIC/ONE/STUDIO HEADPHONES", "EAR/CUPS/OVER EAR DESIGN", "PURE/TONE/LISTEN CLOSER"],
  iso: ["Open/House/ROOM STUDIES", "Soft/Light/READING CORNER", "After/Dark/LIGHTS OUT"],
  ink: ["Sunny/Side/Breakfast club", "Fry/Slow/Keep the yolk soft", "All/Done/Time to eat"],
  studio: ["FRAME/LAB/MOTION EDIT", "TRIM/CUT/CLOSE THE GAP", "FINAL/MIX/OUTPUT READY"],
  lunar: ["Moon/Atlas/CELESTIAL NOTES", "Light/Phase/THE TERMINATOR", "Night/Falls/END OF OBSERVATION"],
  flip: ["NORTH/BOUND/RAIL SERVICE", "NORTH/PORT/CHANGE AT HARBOR", "LAST/CALL/END OF THE LINE"],
  chart: ["Fruit/Mix/JUICE COUNTER", "Daily/Sales/CUPS SOLD", "Top/Pick/ORANGE LEADS"],
  memphis: ["POP/WAVE/PLAY IN COLOR", "MIX/IT UP/PATTERN PLAY", "MAKE/NOISE/OUT OF THE BOX"],
  synth: ["NIGHT/RIDE/AFTER HOURS", "HIGH/WAY/THE OPEN ROAD", "DAWN/BREAK/END OF THE DRIVE"],
  paper: ["Wild/Coast/NATURE JOURNAL", "River/Bend/FOLLOW THE WATER", "Still/Waters/AT THE SHORE"],
  op: ["OPTIC/WAVE/MOTION STUDY", "SHIFT/PHASE/CHANGE THE ANGLE", "ZERO/POINT/BACK IN LINE"],
  wash: ["山水/之间/远山入画", "云深/不知处/循水入林", "余韵/未尽/暮色归山"],
};

function render(style, index, copy) {
  const key = style.id.slice(6);
  if (Object.hasOwn(interfaceCovers, key)) return interfaceExample(style, index, copy);
  if (stages[index] === "portrait") return portrait(style, copy);
  const [a, b, c] = (copy || stories[key][index]).split("/");
  const [bg, ink, accent, alt, tint] = style.colors;
  const scene = layouts[key]({ a, b, c, bg, ink, accent, alt, tint, k: index });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1200 675" stroke-linejoin="round" stroke-linecap="round">
<title>${style.name} · ${["片头", "正文", "片尾"][index]} · ${escape(a + " " + b)}</title>
${rect(0, 0, 1200, 675, bg)}
${scene}
</svg>\n`;
}
if (require.main === module) {
  for (const style of styles.flatMap(s => s.examples)) {
    const dir = path.resolve(__dirname, "../../../public/library/styles", style.id);
    fs.mkdirSync(dir, { recursive: true });
    stages.forEach((name, index) => fs.writeFileSync(path.join(dir, name + ".svg"), render(style, index)));
  }
  for (const style of styles) {
    const dir = path.resolve(__dirname, "../../../public/library/styles", style.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "sample.svg"), sampleSvg(style));
  }
}
module.exports = { render, stages };
