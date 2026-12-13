// Scrolling-capture stitcher: joins frames of a fixed region by finding the vertical overlap.
// Frames are raw 4-byte-per-pixel bitmaps of identical width/height.
class Stitcher {
  constructor(w, h, maxH = 30000) {
    this.w = w; this.h = h; this.maxH = maxH;
    this.S = Math.min(160, w); this.chunks = []; this.rows = 0;
    this.A = null; this.As = null; this.offA = 0; this.have = 0; this.frames = 0;
  }
  sig(buf) {
    const { w, h, S } = this, st = w / S, o = new Float32Array(h * S);
    for (let y = 0; y < h; y++) { const r = y * w * 4; for (let i = 0; i < S; i++) { const p = r + Math.floor(i * st + st / 2) * 4; o[y * S + i] = (buf[p] + buf[p + 1] + buf[p + 2]) / 3; } }
    return o;
  }
  rd(a, ra, b, rb) { const S = this.S; let s = 0; for (let i = 0; i < S; i++) s += Math.abs(a[ra * S + i] - b[rb * S + i]); return s / S; }
  rowVar(a, r) { const S = this.S; let m = 0, v = 0; for (let i = 0; i < S; i++) m += a[r * S + i]; m /= S; for (let i = 0; i < S; i++) v += Math.abs(a[r * S + i] - m); return v / S; }
  push(buf, from, to) {
    if (to <= from) return;
    const n = Math.min(to - from, this.maxH - this.rows); if (n <= 0) return;
    this.chunks.push(Buffer.from(buf.subarray(from * this.w * 4, (from + n) * this.w * 4))); this.rows += n;
  }
  // returns {dy} (0 = unchanged, null = no reliable match, >0 = scrolled down by dy)
  add(buf) {
    const h = this.h, s = this.sig(buf);
    if (!this.A) { this.A = buf; this.As = s; this.frames = 1; return { dy: 0, height: h }; }
    const A = this.As, lim = Math.floor(h / 3);
    let st = 0; while (st < lim && this.rd(A, st, s, st) < 1) st++;
    if (st >= lim) { let same = true; for (let r = lim; r < h; r += 3) if (this.rd(A, r, s, r) >= 1) { same = false; break; } if (same) return { dy: 0, height: this.height() }; }
    let sb = 0; while (sb < lim && this.rd(A, h - 1 - sb, s, h - 1 - sb) < 1) sb++;
    const top = st, bot = h - sb, H = bot - top, minOv = Math.max(12, Math.floor(H * 0.08));
    // textured rows of the new frame inside the moving band
    const cand = []; for (let r = top; r < bot; r++) { const v = this.rowVar(s, r); if (v > 2) cand.push([v, r]); }
    cand.sort((a, b) => b[0] - a[0]);
    const pick = cand.slice(0, 400).map(c => c[1]).sort((a, b) => a - b);
    let best = null, bc = 1e9, second = 1e9;
    for (let dy = 1; dy <= H - minOv; dy++) {
      let c = 0, n = 0;
      for (const r of pick) { if (r >= bot - dy) break; c += this.rd(s, r, A, r + dy); n++; if (n >= 70) break; if (n > 8 && c / n > bc * 1.5 + 4) break; }
      if (n < 4) continue;
      c /= n;
      if (c < bc) { second = bc; bc = c; best = dy; } else if (c < second) second = c;
    }
    if (best == null || bc > 10) return { dy: null, height: this.height() };
    // append the previous frame's content up to its bottom band, then advance
    this.push(this.A, Math.max(0, this.have - this.offA), bot);
    this.have = Math.max(this.have, this.offA + bot);
    this.offA += best; this.A = buf; this.As = s; this.frames++;
    return { dy: best, height: this.height() };
  }
  height() { return this.rows + (this.A ? this.h - Math.max(0, this.have - this.offA) : 0); }
  result() {
    if (!this.A) return null;
    this.push(this.A, Math.max(0, this.have - this.offA), this.h);
    this.A = null;
    return { width: this.w, height: this.rows, data: Buffer.concat(this.chunks) };
  }
}
module.exports = { Stitcher };
