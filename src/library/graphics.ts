import { photograph, smooth } from "./photography";

type Ctx = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
const palette = [
  ["#ffe5cb", "#e84114", "#3e2324"],
  ["#241e32", "#d4baff", "#ff7f56"],
  ["#c5dec9", "#083e39", "#fffbc7"],
  ["#f9dbe8", "#fe4720", "#36142a"],
  ["#1b2b84", "#b0dfef", "#fbfdab"],
  ["#222a24", "#edea9b", "#96c7a2"],
  ["#f7efdd", "#191915", "#fe5828"],
  ["#fde366", "#1b211e", "#ff501a"],
];
function disc(c: Ctx, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function word(c: Ctx, s: string, size: number, ink: string, x = 0, y = 0, font = "bold") {
  c.fillStyle = ink;
  c.font = font + " " + size + "px Arial, sans-serif";
  c.fillText(s, x, y);
}
function kinetic(c: Ctx, t: number) {
  const a = t * tau;
  c.rotate(-0.16 + 0.06 * Math.sin(a));
  c.font = "900 italic 181px Arial, sans-serif";
  c.letterSpacing = "-11px";
  c.lineWidth = 1.7;
  for (let i = 16; i > 0; i--) {
    const f = i / 16;
    c.save();
    c.translate(98 * Math.sin(a + f * 3) * f, 291 * f);
    c.scale(1 - f * 0.18, 1 - f * 0.15);
    c.strokeStyle = "rgba(207,222,255," + (1 - f * 0.74) + ")";
    c.strokeText("Motion", 0, -126);
    c.restore();
  }
  c.fillStyle = "#fcfcf1";
  c.fillText("Motion", 0, -126);
}

export function paint(c: Ctx, sheet: HTMLImageElement, n: number, t: number, h: number) {
  const a = t * tau,
    p = 0.5 - 0.5 * Math.cos(a);
  const [bg, ink, alt] = palette[n % palette.length];
  c.fillStyle = n === 8 ? "#2148ea" : bg;
  c.fillRect(0, 0, 800, h);
  if ((n >= 16 && n <= 21) || (n >= 25 && n <= 48) || (n >= 137 && n <= 142) || n === 144 || n >= 169) {
    photograph(c, sheet, n, t, h);
    return;
  }
  c.translate(400, h / 2);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.lineCap = "round";
  const spring = 1 - Math.exp(-t * 10) * Math.cos(t * 23);
  const bounce = 1 - Math.abs(Math.cos(t * 12)) * (1 - t) ** 2;
  switch (n) {
    case 1:
    case 10:
    case 121: {
      const s = n === 121 ? 1 - 0.25 * Math.sin(Math.min(1, t * 3) * Math.PI) : spring;
      if (n === 10) c.translate((spring - 1) * 470, 0);
      if (n === 121)
        c.translate(0, 54 * (1 - s) - Math.sin((Math.max(0, t - 0.3) * Math.PI) / 0.7) * 136 + 50);
      c.scale(s, s);
      c.fillStyle = ink;
      c.beginPath();
      c.roundRect(-102, -102, 204, 204, 53);
      c.fill();
      disc(c, -37, -16, 13, bg);
      disc(c, 37, -16, 13, bg);
      c.strokeStyle = bg;
      c.lineWidth = 10;
      c.beginPath();
      c.arc(0, 8, 45, 0.25, Math.PI - 0.25);
      c.stroke();
      break;
    }
    case 2:
    case 122:
    case 127: {
      for (let i = 0; i < 8; i++) {
        const y = n === 2 ? 200 * (1 - smooth(t * 3 - i * 0.21)) : Math.cos(a - i * 0.42) * 85;
        c.fillStyle = i % 3 ? ink : alt;
        c.beginPath();
        c.roundRect(-267 + i * 68, y - 104, 58, 208, 32);
        c.fill();
      }
      break;
    }
    case 3:
    case 125:
    case 134:
    case 135: {
      const count = n === 3 ? 18 : n === 135 ? 12 : 28;
      const progress = n === 3 ? Math.min(1.15, spring) * (0.92 + p * 0.08) : 1;
      c.scale(progress, progress);
      c.rotate((a / count) * 2);
      for (let i = 0; i < count; i++) {
        c.rotate(tau / count);
        if (n === 3) {
          const r = 180 + 23 * Math.sin(a + i * 2.8);
          c.fillStyle = ink;
          c.beginPath();
          c.roundRect(-11, -r, 22, r - 64, 12);
          c.fill();
          disc(c, 0, -r - 28, 9, alt);
        } else if (n === 125) {
          disc(c, 0, -108 - 40 * p, 35 + 16 * p, ink);
        } else {
          c.save();
          c.translate(0, 89);
          c.rotate(a * 0.5);
          c.strokeStyle = i % 3 ? ink : alt;
          c.lineWidth = 4;
          c.beginPath();
          c.ellipse(0, 0, 53, 135, 0, 0, tau);
          c.stroke();
          c.restore();
        }
      }
      if (n === 3) disc(c, 0, 0, 36, ink);
      break;
    }
    case 4:
    case 126:
    case 136: {
      c.lineWidth = n === 126 ? 4 : 13;
      c.strokeStyle = ink;
      c.beginPath();
      const end = n === 4 ? Math.min(1, t * 1.6) : 1;
      for (let i = 0; i <= 320 * end; i++) {
        const k = (i / 320) * tau,
          jitter = n === 136 ? Math.sin(i * 4 + Math.round(t * 18)) * 4 : 0;
        c.lineTo(Math.sin(k) * 235, Math.sin(k * 2) * 120 + jitter);
      }
      c.stroke();
      disc(c, 235 * Math.sin(a), 120 * Math.sin(a * 2), n === 126 ? 29 : 11, alt);
      break;
    }
    case 5:
    case 6:
    case 129:
    case 130:
    case 131:
    case 132:
    case 133: {
      const title =
        n === 130
          ? "Waves"
          : n === 131
            ? "Around · Around · "
            : n === 133
              ? "SEA"
              : n === 132
                ? "Flex"
                : n === 129
                  ? "Decode"
                  : "Nibpop";
      if (n === 5) {
        c.beginPath();
        c.rect(-376, -110, 752, 200);
        c.clip();
        c.translate(0, 210 * (1 - smooth(3 * t)));
      }
      if (n === 6) {
        word(c, title.slice(0, Math.ceil(t * 8)) + ((t * 10) % 2 > 1 ? "|" : ""), 155, ink);
        break;
      }
      if (n === 129) {
        word(
          c,
          [...title].map((v, i) => (t * 9 > i ? v : "012#%/?@"[Math.floor(t * 30 + i) % 8])).join(""),
          142,
          ink,
        );
        break;
      }
      if (n === 130 || n === 131) {
        for (const [i, v] of Array.from(title).entries()) {
          c.save();
          if (n === 131) {
            c.rotate((i * tau) / title.length + a);
            c.translate(0, -162);
          } else {
            c.translate((i - 2) * 121, 64 * Math.sin(a + i * 1.17));
            c.rotate(0.24 * Math.cos(a + i * 1.17));
          }
          word(c, v, n === 131 ? 56 : 190, ink, 0, 0, "bold italic");
          c.restore();
        }
        break;
      }
      if (n === 133) {
        const pattern = c.createPattern(sheet, "no-repeat");
        if (pattern) {
          pattern.setTransform(new DOMMatrix().translate(-400 - 1024 * 2, -1024 - 302 - p * 242).scale(2));
          c.font = "900 296px Arial";
          c.fillStyle = pattern;
          c.fillText(title, 0, 12);
        }
        break;
      }
      c.lineWidth = 1 + 26 * p;
      c.strokeStyle = ink;
      word(c, title, n === 132 ? 235 : 154, ink);
      if (n === 132) c.strokeText(title, 0, 0);
      break;
    }
    case 7:
      word(c, String(Math.round(100 * smooth(t * 1.3))).padStart(2, "0") + "%", 198, ink);
      break;
    case 8: {
      const fit = Math.min(1, h / 640);
      c.scale(fit, fit);
      kinetic(c, t);
      break;
    }
    case 9:
    case 11:
    case 23:
    case 24:
    case 123:
    case 124:
    case 128: {
      const flick = Math.sin(73 * a) * Math.pow(1 - p, 6);
      if (n === 23) {
        for (let i = 0; i < 3; i++)
          word(c, "Glitch", 174, [alt, "#fc7d78", ink][i], (2 - i) * (10 + flick * 43), 0, "bold italic");
        break;
      }
      if (n === 9 || n === 128) {
        const f = n === 9 ? p : Math.round(p * 8) / 8;
        c.strokeStyle = alt;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-248, 0);
        c.lineTo(248, 0);
        c.stroke();
        disc(c, -222 + 444 * f, 0, 54, ink);
        break;
      }
      if (n === 124) c.translate(Math.sin(13 * a) * 16, Math.cos(a * 17) * 14);
      if (n === 24) c.translate(0, Math.sin(a * 20) * 14 * (1 - smooth(Math.abs(t - 0.38) * 5)));
      const b = n === 24 ? smooth(t * 2.8) : bounce;
      if (n !== 124) c.translate(0, (b - 0.5) * h * 0.55);
      const squeeze = n === 11 ? Math.pow(b, 6) * 0.38 : 0;
      c.scale(1 + squeeze, 1 - squeeze);
      const gradient = c.createRadialGradient(-32, -28, 3, 0, 0, 94);
      gradient.addColorStop(0, alt);
      gradient.addColorStop(1, ink);
      disc(c, 0, 0, 91, gradient);
      break;
    }
    case 12:
    case 13:
    case 14:
    case 15: {
      if (n === 12) {
        c.rotate(a / 2);
        c.fillStyle = ink;
        c.beginPath();
        c.roundRect(-142, -142, 284, 284, 142 * p);
        c.fill();
        disc(c, 45, -48, 44, alt);
      } else if (n === 13) {
        for (let i = 0; i < 5; i++) {
          const x = Math.cos(a + i * 2) * 139,
            y = Math.sin(2 * a + i) * 69;
          disc(c, x, y, 76 + 32 * Math.sin(i + a), ink);
        }
      } else if (n === 14) {
        for (let i = 30; i >= 0; i--) {
          c.globalAlpha = 1 - i / 32;
          disc(c, 225 * Math.sin(a - i * 0.06), 116 * Math.cos(a - i * 0.06), 56 - i, ink);
        }
      } else {
        for (let i = 0; i < 96; i++) {
          const r = ((i % 13) * 24 + 64) * (1 - (1 - t) ** 3);
          disc(
            c,
            r * Math.sin(i * 4.8),
            r * 0.75 * Math.cos(i * 4.8) + t * t * 195 - 65,
            4 + (i % 11),
            i % 2 ? alt : ink,
          );
        }
      }
      break;
    }
    case 22: {
      const x = 1020 * t - 510;
      const grad = c.createLinearGradient(x - 144, 0, x + 144, -65);
      grad.addColorStop(0, "#a29380");
      grad.addColorStop(0.5, "#fff");
      grad.addColorStop(1, "#756552");
      c.fillStyle = grad;
      c.font = "italic bold 172px Georgia";
      c.fillText("Shine", 0, 0);
      break;
    }
    case 143:
      c.scale(1, 0.45);
      for (let i = 0; i < 5; i++) {
        const y = (i - 2) * (15 + p * 127);
        disc(c, 0, y, 168 - i * 8, i % 2 ? alt : ink);
        disc(c, 0, y, 57, bg);
      }
  }
}
