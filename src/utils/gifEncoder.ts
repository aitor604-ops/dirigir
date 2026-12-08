// 32768-bin Median Cut Quantizer + LZW GIF89a (NETSCAPE2.0 infinite loop) encoder

export function quantizeRGBA(
  d: Uint8ClampedArray,
  N: number
): { pal: Uint8Array<ArrayBuffer>; idx: Uint8Array<ArrayBuffer> } {
  const h = new Uint32Array(32768);
  for (let i = 0; i < N * 4; i += 4) {
    h[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
  }
  const cols: number[] = [];
  for (let k = 0; k < 32768; k++) if (h[k]) cols.push(k);

  const ch = (k: number, c: number) => (c === 0 ? k >> 10 : c === 1 ? (k >> 5) & 31 : k & 31);
  const mkb = (k: number[]) => {
    let best = -1;
    let bc = 0;
    for (let c = 0; c < 3; c++) {
      let mn = 31;
      let mx = 0;
      for (const q of k) {
        const v = ch(q, c);
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
      if (mx - mn > best) {
        best = mx - mn;
        bc = c;
      }
    }
    return { k, r: k.length > 1 ? best : -1, c: bc };
  };

  const boxes = [mkb(cols)];
  while (boxes.length < 256) {
    let bi = -1;
    let br = 0;
    boxes.forEach((b, i) => {
      if (b.r > br) {
        br = b.r;
        bi = i;
      }
    });
    if (bi < 0) break;
    const b = boxes[bi];
    const k = b.k.slice().sort((x, y) => ch(x, b.c) - ch(y, b.c));
    let tot = 0;
    for (const q of k) tot += h[q];
    let acc = 0;
    let m = 0;
    for (; m < k.length - 2; m++) {
      acc += h[k[m]];
      if (acc >= tot / 2) break;
    }
    boxes.splice(bi, 1, mkb(k.slice(0, m + 1)), mkb(k.slice(m + 1)));
  }

  const pal = new Uint8Array(768);
  const lut = new Uint8Array(32768);
  boxes.forEach((b, i) => {
    let r = 0;
    let g = 0;
    let bl = 0;
    let t = 0;
    for (const q of b.k) {
      const w = h[q];
      r += (q >> 10) * w;
      g += ((q >> 5) & 31) * w;
      bl += (q & 31) * w;
      t += w;
    }
    pal[i * 3] = Math.min(255, (r / t) * 8 + 4);
    pal[i * 3 + 1] = Math.min(255, (g / t) * 8 + 4);
    pal[i * 3 + 2] = Math.min(255, (bl / t) * 8 + 4);
    for (const q of b.k) lut[q] = i;
  });

  const idx = new Uint8Array(N);
  for (let i = 0, p = 0; i < N * 4; i += 4, p++) {
    idx[p] = lut[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)];
  }
  return { pal, idx };
}

export function lzwEncode(idx: Uint8Array): Uint8Array<ArrayBuffer> {
  const bytes: number[] = [];
  let cur = 0;
  let nb = 0;
  let size = 9;
  let next = 258;
  let dict = new Map<number, number>();
  const emit = (c: number) => {
    cur |= c << nb;
    nb += size;
    while (nb >= 8) {
      bytes.push(cur & 255);
      cur >>= 8;
      nb -= 8;
    }
  };
  emit(256);
  let p = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = idx[i];
    const key = (p << 8) | k;
    const v = dict.get(key);
    if (v !== undefined) {
      p = v;
      continue;
    }
    emit(p);
    if (next < 4096) {
      dict.set(key, next++);
      if (next > 1 << size && size < 12) size++;
    } else {
      emit(256);
      dict = new Map();
      next = 258;
      size = 9;
    }
    p = k;
  }
  emit(p);
  emit(257);
  if (nb > 0) bytes.push(cur & 255);
  const out = [8];
  for (let i = 0; i < bytes.length; i += 255) {
    const s = bytes.slice(i, i + 255);
    out.push(s.length, ...s);
  }
  out.push(0);
  return new Uint8Array(out);
}
