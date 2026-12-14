// 画面以 800 为基准宽度。取景只用本项目的六张分镜，不载入第三方演示脚本。
type Ctx = CanvasRenderingContext2D;
const tau = Math.PI * 2;
export const smooth = (x: number) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};

function frame(c: Ctx, sheet: HTMLImageElement, cell: number, h: number, zoom = 1, x = 0.5, y = 0.5) {
  const width = sheet.naturalWidth / 3;
  const height = sheet.naturalHeight / 2;
  const scale = Math.max(800 / (width - 6), h / (height - 6)) * zoom;
  const w = 800 / scale,
    crop = h / scale;
  c.drawImage(
    sheet,
    (cell % 3) * width + 3 + (width - 6 - w) * x,
    Math.floor(cell / 3) * height + 3 + (height - 6 - crop) * y,
    w,
    crop,
    0,
    0,
    800,
    h,
  );
}

function clip(c: Ctx, path: Path2D, draw: () => void) {
  c.save();
  c.clip(path);
  draw();
  c.restore();
}

const views: Record<number, number> = {
  16: 1,
  25: 3,
  26: 2,
  27: 0,
  28: 5,
  29: 3,
  30: 4,
  31: 4,
  32: 0,
  33: 2,
  34: 0,
  35: 4,
  36: 3,
  37: 5,
  38: 3,
  39: 1,
  40: 3,
  169: 4,
  170: 5,
  171: 3,
  172: 0,
  173: 5,
  174: 0,
  175: 2,
  176: 4,
  177: 2,
  178: 5,
  179: 4,
  180: 0,
  181: 5,
  182: 2,
  183: 1,
  184: 2,
  185: 3,
  191: 0,
};

// 原创透视示意。用实际的机位和景深变化表现环绕、滑动变焦和穿越。
function space(c: Ctx, n: number, t: number, h: number) {
  const angle = n === 30 || n === 191 ? tau * t : 0.38;
  const focus = n === 32 ? 500 + Math.cos(tau * t) * 230 : 550;
  const distance = n === 32 ? focus * 1.6 : 920;
  c.fillStyle = "#17212e";
  c.fillRect(0, 0, 800, h);
  const dots = Array.from({ length: n === 35 ? 120 : 56 }, (_, i) => {
    const a = i * 2.4;
    const radius = (i % 4) * 70 + 140;
    const x = n === 35 ? Math.cos(a) * 185 : Math.cos(a + angle) * radius;
    const y = n === 35 ? Math.sin(a) * 185 : ((i % 8) - 3.5) * 58;
    const z = n === 35 ? ((i / 120 + 1 - t) % 1) * 1800 + 30 : Math.sin(a + angle) * radius + distance;
    return { x, y, z, i };
  });
  if (n !== 35) dots.push({ x: 0, y: 0, z: distance, i: -1 });
  for (const { x, y, z, i } of dots.sort((a, b) => b.z - a.z)) {
    const r = ((i === -1 ? 128 : n === 35 ? 8 : 14) * focus) / z;
    const px = 400 + (x * focus) / z,
      py = h / 2 + (y * focus) / z;
    const fill = c.createRadialGradient(px - r * 0.4, py - r * 0.5, 0, px, py, r);
    fill.addColorStop(0, i === -1 ? "#ffe18c" : "#ffffe6");
    fill.addColorStop(0.65, i === -1 ? "#ff6027" : "#72a8ed");
    fill.addColorStop(1, i === -1 ? "#ca331b" : "#53659c");
    c.fillStyle = fill;
    c.beginPath();
    c.arc(px, py, r, 0, tau);
    c.fill();
  }
}

export function photograph(c: Ctx, sheet: HTMLImageElement, n: number, t: number, h: number) {
  const a = t * tau,
    p = (1 - Math.cos(a)) / 2;
  const view = views[n];
  if ([30, 32, 35, 191].includes(n)) {
    space(c, n, n === 191 ? smooth((t - 0.18) / 0.68) : t, h);
    return;
  }
  if (view === undefined) return cut(c, sheet, n, t, h);
  const scene = (zoom = 1, x = 0.5, y = 0.5) => frame(c, sheet, view, h, zoom, x, y);
  switch (n) {
    case 25:
      scene(1.48, p, 0.58);
      break;
    case 26:
      scene(1.28, 0.5, 1 - p);
      break;
    case 27:
      scene(1 + 0.36 * p, 0.5, 0.62);
      break;
    case 172:
      scene(1.38 - 0.29 * p, 0.1 + 0.7 * p, 0.33 + 0.38 * p);
      break;
    case 173:
      scene(1.28, 0.1 + 0.8 * p, 0.5 + 0.1 * Math.sin(a));
      break;
    case 174:
      scene(1.25 + 0.42 * p, 0.5 + 0.032 * Math.sin(a * 4), 0.64 + 0.018 * Math.cos(a * 6));
      break;
    case 28:
      scene(1 + p * 0.86, 0.38, 0.5);
      break;
    case 29:
      scene(1.18, 0.13 + p * 0.55, 0.64);
      break;
    case 31:
      scene(1.24, 0.48, 1 - p);
      break;
    case 169:
      scene(1.55, 0.5, p);
      break;
    case 33: {
      c.filter = "blur(" + Math.round(p * 8) + "px)";
      scene(1.07);
      c.filter = "blur(" + Math.round((1 - p) * 7) + "px)";
      const circle = new Path2D();
      circle.arc(410, h * 0.39, 150, 0, tau);
      clip(c, circle, () => scene(1.07));
      break;
    }
    case 34:
      scene(1.14, 0.5 + Math.sin(a * 6) * 0.18 + Math.sin(a * 11) * 0.08, 0.55 + Math.cos(a * 7) * 0.05);
      break;
    case 36:
    case 170:
      c.translate(400, h / 2);
      c.rotate(n === 170 ? a : 0.26 + 0.08 * Math.sin(a));
      c.scale(n === 170 ? 2 : 1.6, n === 170 ? 2 : 1.6);
      c.translate(-400, -h / 2);
      scene();
      break;
    case 37:
    case 38:
    case 40:
    case 171:
    case 185: {
      const advance =
        n === 38 ? p ** 3 : n === 40 ? Math.min(p * 2, 1) : n === 171 ? Math.floor(p * 15) / 15 : p;
      scene(
        n === 185 ? (p > 0.56 ? 2.4 : 1) : 1.14 + advance * (n === 37 ? 0.06 : 0.42),
        0.3 + advance * 0.35,
        0.6,
      );
      break;
    }
    case 16:
    case 39:
      scene(1.08, 0.4 + p * 0.15);
      if (n === 39) {
        c.fillStyle = "rgba(14,24,67," + p * 0.68 + ")";
        c.fillRect(0, 0, 800, h);
      } else {
        for (let i = 0; i < 5; i++) {
          const x = ((i * 271 + 70 + p * 150) % 990) - 85;
          c.fillStyle = "#19231e";
          c.beginPath();
          c.moveTo(x - 90, h);
          c.lineTo(x, h * (0.8 - 0.05 * (i % 4)));
          c.lineTo(x + 85, h);
          c.fill();
        }
      }
      break;
    case 175:
      scene();
      c.fillStyle = "rgba(255,240,183," + 0.25 * p + ")";
      c.fillRect(0, 0, 800, h);
      break;
    case 176:
      scene(1 + 2 * p, 0.26, 0.58);
      c.globalAlpha = smooth((p - 0.6) / 0.35);
      frame(c, sheet, 5, h);
      break;
    case 177:
      scene(1.18, 0.44, 0.2 + 0.2 * p);
      break;
    case 178:
      scene(1.32, 0.3, 0.2 + 0.7 * p);
      break;
    case 179:
      scene(1.2 + 0.44 * p, 0.25, 0.55 + 0.03 * Math.sin(a * 5));
      break;
    case 180:
      scene(1.12, 0.3, 0.5);
      c.filter = "blur(10px)";
      c.fillStyle = "#122029";
      c.beginPath();
      c.arc(-108 + 18 * p, h, 340, 0, tau);
      c.arc(8 + 18 * p, 0.52 * h, 156, 0, tau);
      c.fill();
      break;
    case 181:
      scene(1.04, 0.5, 0.45 + p * 0.12);
      break;
    case 182:
      scene(1.05, p, 0.35);
      break;
    case 183:
      scene(1.18 - 0.18 * p);
      break;
    case 184:
      scene(2.8 + 0.8 * p, 0.51, 0.32);
      break;
    default:
      scene();
  }
}

function cut(c: Ctx, sheet: HTMLImageElement, n: number, t: number, h: number) {
  const halfway = t >= 0.5;
  const q = (2 * t) % 1;
  const p = smooth((q - 0.28) / 0.54);
  const pair = n === 45 ? [2, 4] : n === 42 ? [1, 2] : [n % 6, (n + 1 + (n % 4)) % 6];
  if (halfway) pair.reverse();
  const first = () => frame(c, sheet, pair[0], h);
  const next = () => frame(c, sheet, pair[1], h);
  const reveal = new Path2D();
  first();
  switch (n) {
    case 17:
    case 20:
    case 188:
      if (n === 20) frame(c, sheet, pair[0], h, 1 + p * 2.6);
      if (n === 188) {
        c.fillStyle = "#10100f";
        c.fillRect(0, 0, 800, h);
      }
      reveal.arc(400, h / 2, (n === 188 ? (halfway ? p : 1 - p) : p) * 630, 0, tau);
      clip(c, reveal, n === 188 ? (halfway ? next : first) : next);
      break;
    case 18:
    case 19:
      for (let i = 0; i <= 20; i++) {
        const x = i * 40,
          y = h + 110 - p * (h + 230) + Math.sin(i * 0.36 + q * 5) * (n === 19 ? 83 : 0);
        if (i === 0) reveal.moveTo(0, y);
        else reveal.lineTo(x, y);
      }
      reveal.lineTo(800, h);
      reveal.lineTo(0, h);
      reveal.closePath();
      clip(c, reveal, next);
      if (n === 18 && p > 0 && p < 1) {
        c.fillStyle = "#ff572e";
        c.fillRect(0, h + 90 - p * (h + 230), 800, 47);
      }
      break;
    case 21:
    case 139: {
      c.fillStyle = "#202023";
      c.fillRect(0, 0, 800, h);
      if (n === 21) {
        c.translate(400, 0);
        c.scale(Math.abs(Math.cos(Math.PI * p)), 1);
        c.translate(-400, 0);
        (p < 0.5 ? first : next)();
      } else {
        c.save();
        c.transform(1 - p, -0.2 * p, 0, 1, 0, 80 * p);
        first();
        c.restore();
        c.transform(p, 0.2 * (1 - p), 0, 1, 800 * (1 - p), -80 * (1 - p));
        next();
      }
      break;
    }
    case 41:
      frame(c, sheet, 3, h, 1 + Math.floor(t * 4) * 0.16, 0.5, 0.63);
      break;
    case 42:
    case 46:
    case 47:
    case 48:
    case 189:
    case 190: {
      if (n === 190 ? Math.floor(t * 6) % 2 === 1 : n === 189 ? q > 0.35 && q < 0.64 : p > 0.5) next();
      if (n === 47 || n === 48) {
        const split = n === 47 ? 0.34 : 0.76;
        const x = 135,
          w = 530,
          y = h * 0.71;
        for (let i = 0; i < 2; i++) {
          c.fillStyle = "#fff9";
          c.fillRect(x, y + 30 * i, w, 20);
          c.fillStyle = "#fd5025";
          c.fillRect(x, y + 30 * i, w * (i ? split : 0.55), 20);
        }
        c.fillStyle = "#111";
        c.fillRect(x + w * q, y - 4, 4, 60);
      }
      break;
    }
    case 43:
    case 137:
      if (n === 43) c.filter = "blur(" + 12 * Math.sin(p * Math.PI) + "px)";
      c.translate(-800 * p, 0);
      first();
      c.translate(800, 0);
      next();
      break;
    case 45:
    case 140:
      reveal.rect(0, 0, 800 * p, h);
      clip(c, reveal, next);
      if (p > 0 && p < 1) {
        const shade = c.createLinearGradient(p * 800 - 120, 0, p * 800, 0);
        shade.addColorStop(0, "#0000");
        shade.addColorStop(1, "#0006");
        c.fillStyle = n === 140 ? shade : "#fff";
        c.fillRect(p * 800 - (n === 140 ? 120 : 1), 0, n === 140 ? 120 : 2, h);
      }
      break;
    case 138:
      for (let i = 0; i < 10; i++) reveal.rect(i * 80, 0, p * 80, h);
      clip(c, reveal, next);
      break;
    case 141:
      if (p > 0.5) next();
      if (p > 0 && p < 1) {
        const d = Math.max(7, Math.floor(100 - 92 * Math.sin(p * Math.PI)));
        const src = pair[p > 0.5 ? 1 : 0];
        c.imageSmoothingEnabled = false;
        for (let y = 0; y < d; y++)
          for (let x = 0; x < d; x++) {
            c.drawImage(
              sheet,
              (src % 3) * 512 + 2 + (508 * x) / d,
              Math.floor(src / 3) * 512 + 2 + (508 * y) / d,
              1,
              1,
              (x * 800) / d,
              (y * h) / d,
              800 / d + 1,
              h / d + 1,
            );
          }
      }
      break;
    case 142:
      next();
      if (p < 1)
        for (let i = 0; i < 12; i++) {
          const angle = (tau * i) / 12;
          const shard = new Path2D();
          shard.moveTo(400, h / 2);
          shard.arc(400, h / 2, 720, angle, angle + tau / 12);
          shard.closePath();
          c.save();
          c.translate(Math.cos(angle + 0.26) * p * 650, Math.sin(angle + 0.26) * p * 650);
          clip(c, shard, first);
          c.restore();
        }
      break;
    case 144:
      reveal.rect(400 + Math.sin(t * tau) * 160, 0, 800, h);
      clip(c, reveal, next);
      break;
    case 186:
      c.globalAlpha = p;
      frame(c, sheet, pair[1], h, 1.1 - 0.1 * p);
      break;
    case 187:
      c.fillStyle = "rgba(0,0,0," + Math.sin(p * Math.PI) + ")";
      if (p > 0.5) next();
      c.fillRect(0, 0, 800, h);
      break;
    case 192:
      frame(c, sheet, Math.floor(t * 6) % 6, h);
      break;
    default:
      c.globalAlpha = p;
      next();
  }
}
