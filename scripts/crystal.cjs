// 双音玻璃提示音。无录音采样，左右声道使用不同的早期反射。
const fs = require("node:fs");
const path = require("node:path");
const rate = 48000,
  length = 46080;
const ch = [new Float64Array(length), new Float64Array(length)];
const tau = 2 * Math.PI;
function strike(start, hz, gain, pan) {
  for (let i = Math.round(start * rate); i < length; i++) {
    const t = i / rate - start;
    const phase = tau * hz * (t + 0.00055 * (1 - Math.exp(-100 * t)));
    const attack = (1 - Math.exp(-1200 * t)) ** 2;
    const tone =
      Math.sin(phase) * Math.exp(-7.9 * t) +
      0.37 * Math.sin(phase * 2.006) * Math.exp(-13 * t) +
      0.16 * Math.sin(phase * 3.91) * Math.exp(-30 * t) +
      0.45 * Math.sin(phase / 2) * Math.exp(-19 * t);
    const v = gain * attack * tone;
    ch[0][i] += v * Math.sqrt(1 - pan);
    ch[1][i] += v * Math.sqrt(pan);
  }
}
strike(0.006, 587.33, 0.74, 0.41);
strike(0.152, 880, 1, 0.58);
let peak = 0;
for (let s = 0; s < 2; s++) {
  for (let i = 0; i < length; i++) {
    const a = ch[s];
    for (const [delay, mix] of [
      [943 + s * 137, 0.13],
      [1674 - s * 181, 0.083],
      [3020 + s * 204, 0.074],
    ]) {
      if (i >= delay) a[i] += a[i - delay] * mix;
    }
    a[i] *= Math.min(1, (length - i - 1) / 2800);
    peak = Math.max(peak, Math.abs(a[i]));
  }
}
const data = Buffer.alloc(44 + length * 6);
data.write("RIFF");
data.writeUInt32LE(data.length - 8, 4);
data.write("WAVEfmt ", 8);
data.writeUInt32LE(16, 16);
data.writeUInt16LE(1, 20);
data.writeUInt16LE(2, 22);
data.writeUInt32LE(rate, 24);
data.writeUInt32LE(6 * rate, 28);
data.writeUInt16LE(6, 32);
data.writeUInt16LE(24, 34);
data.write("data", 36);
data.writeUInt32LE(length * 6, 40);
for (let i = 0; i < length; i++)
  for (let s = 0; s < 2; s++) {
    data.writeIntLE(Math.round(ch[s][i] * (0.5 / peak) * 8388607), 44 + 6 * i + s * 3, 3);
  }
fs.writeFileSync(path.join(__dirname, "../public/library/media/sfx/crystal.wav"), data);
