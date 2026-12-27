/** Binary exercise asset & clip reader (MIT-licensed 3D motion format). */

export class Asset {
  constructor(header, bytes, start = 0) {
    this.header = header;
    this.bytes = bytes;
    this.start = start;
  }

  has(key) {
    return key in this.header.layout;
  }

  array(key, Type) {
    const span = this.header.layout[key];
    if (!span) throw new Error(`Missing section "${key}"`);
    const [offset, size] = span;
    const from = this.start + offset;
    if (offset < 0 || from + size > this.bytes.byteLength || size % Type.BYTES_PER_ELEMENT) {
      throw new Error(`Damaged section "${key}"`);
    }
    return new Type(this.bytes, from, size / Type.BYTES_PER_ELEMENT);
  }

  floats(key) {
    return this.array(key, Float32Array);
  }
}

/** Parses a packed TTF1 clip file into header metadata + typed payload views. */
export function readClip(bytes) {
  const view = new DataView(bytes);
  if (bytes.byteLength < 16 || view.getUint32(0) !== 0x54544631) {
    throw new Error("Not a valid 3D motion clip");
  }
  const start = view.getUint32(4, true);
  if (start < 16 || start % 16 || start >= bytes.byteLength) {
    throw new Error("Damaged 3D motion clip");
  }
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, start - 8)));
  return new Asset(header, bytes, start);
}

async function get(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response;
}

/** Fetches and caches 3D clips, shared rigs, and equipment assets in memory. */
export class Library {
  constructor(base) {
    this.base = base.replace(/\/$/, "");
    this.shared = new Map();
    this.clipCache = new Map();
  }

  async clip(id, sex, signal) {
    const key = `${id}-${sex}`;
    const cached = this.clipCache.get(key);
    if (cached) return cached;
    const response = await get(`${this.base}/clips/${key}.bin`, signal);
    const bytes = await response.arrayBuffer();
    const asset = readClip(bytes);
    this.clipCache.set(key, asset);
    return asset;
  }

  rig(name) {
    return this._pair("rigs", name);
  }

  equipment(name) {
    return this._pair("equipment", name);
  }

  skin(sex) {
    return `${this.base}/skins/${sex}.jpg`;
  }

  _pair(folder, name) {
    const path = `${this.base}/${folder}/${name}`;
    let asset = this.shared.get(path);
    if (!asset) {
      asset = Promise.all([
        get(`${path}.json`).then((r) => r.json()),
        get(`${path}.bin`).then((r) => r.arrayBuffer())
      ]).then(([header, bytes]) => new Asset(header, bytes));
      asset.catch(() => this.shared.delete(path));
      this.shared.set(path, asset);
    }
    return asset;
  }
}
