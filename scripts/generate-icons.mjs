import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

// CRC32 lookup table
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const abLenSq = abx * abx + aby * aby;
  const t = abLenSq === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  const cx = ax + t * abx;
  const cy = ay + t * aby;
  return Math.hypot(px - cx, py - cy);
}

function createIconPNG(size, { maskable = false, radiusRatio = 0.22 } = {}) {
  const raw = Buffer.alloc((size * 4 + 1) * size);

  const cornerR = maskable ? 0 : size * radiusRatio;
  // Soft inner badge circle for maskable safe zone
  const scale = maskable ? 0.62 : 0.72;
  const cx = size / 2;
  const cy = size / 2;

  // Checkmark segments in normalized [-0.5, 0.5] space
  const p1 = { x: cx - size * 0.22 * scale, y: cy + size * 0.02 * scale };
  const p2 = { x: cx - size * 0.05 * scale, y: cy + size * 0.2 * scale };
  const p3 = { x: cx + size * 0.25 * scale, y: cy - size * 0.16 * scale };
  const strokeW = size * 0.075 * scale;

  // Decorative subtle ring around checkmark
  const ringR = size * 0.38 * scale;
  const ringW = size * 0.032 * scale;

  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter None

    for (let x = 0; x < size; x += 1) {
      const idx = rowStart + 1 + x * 4;

      // Rounded rect alpha
      let alpha = 1;
      if (cornerR > 0) {
        const qx = Math.max(cornerR - x, x - (size - 1 - cornerR), 0);
        const qy = Math.max(cornerR - y, y - (size - 1 - cornerR), 0);
        const d = Math.hypot(qx, qy);
        if (d > cornerR) {
          alpha = Math.max(0, 1 - (d - cornerR));
        }
      }

      if (alpha <= 0) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
        continue;
      }

      // Teal-to-emerald diagonal gradient background
      const t = (x + y) / (2 * size);
      let r = Math.round(13 * (1 - t) + 16 * t); // #0d9488 -> #10b981 / deep violet tint
      let g = Math.round(148 * (1 - t) + 185 * t);
      let b = Math.round(136 * (1 - t) + 129 * t);

      // Add subtle glow top-left
      const glow = Math.max(0, 1 - Math.hypot(x - size * 0.25, y - size * 0.2) / (size * 0.65));
      r = Math.min(255, Math.round(r + glow * 26));
      g = Math.min(255, Math.round(g + glow * 30));
      b = Math.min(255, Math.round(b + glow * 24));

      // Subtle translucent white ring
      const dRing = Math.abs(Math.hypot(x - cx, y - cy) - ringR);
      if (dRing < ringW + 1) {
        const ringAlpha = Math.max(0, Math.min(1, ringW + 0.5 - dRing)) * 0.28;
        r = Math.round(r * (1 - ringAlpha) + 255 * ringAlpha);
        g = Math.round(g * (1 - ringAlpha) + 255 * ringAlpha);
        b = Math.round(b * (1 - ringAlpha) + 255 * ringAlpha);
      }

      // Crisp white checkmark
      const d1 = distToSegment(x, y, p1.x, p1.y, p2.x, p2.y);
      const d2 = distToSegment(x, y, p2.x, p2.y, p3.x, p3.y);
      const dCheck = Math.min(d1, d2);
      if (dCheck < strokeW + 1) {
        const checkAlpha = Math.max(0, Math.min(1, strokeW + 0.5 - dCheck));
        r = Math.round(r * (1 - checkAlpha) + 255 * checkAlpha);
        g = Math.round(g * (1 - checkAlpha) + 255 * checkAlpha);
        b = Math.round(b * (1 - checkAlpha) + 255 * checkAlpha);
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = Math.round(alpha * 255);
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = zlib.deflateSync(raw, { level: 9 });
  const iend = Buffer.alloc(0);

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', iend),
  ]);
}

fs.writeFileSync(path.join(outDir, 'icon-192.png'), createIconPNG(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), createIconPNG(512));
fs.writeFileSync(path.join(outDir, 'icon-maskable-512.png'), createIconPNG(512, { maskable: true }));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), createIconPNG(180, { maskable: true }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="142" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="24"/>
  <path d="M174 264 L236 328 L348 196" fill="none" stroke="#ffffff" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
fs.writeFileSync(path.join(outDir, 'icon.svg'), svg, 'utf8');

console.log('Generated icons in public/icons/');
