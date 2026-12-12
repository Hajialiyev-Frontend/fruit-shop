"use strict";
const DRAFT_KEY = "sm_price_draft";
const PHOTO_KEY = "sm_photos_v1";
const ADMIN_HASH_KEY = "sm_admin_hash";
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function money(value) {
    return `${value.toFixed(2)} ${SHOP.currency}`;
}
function readJson(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    }
    catch {
        return fallback;
    }
}
function writeJson(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        /* brauzer yadda saxlamağa icazə vermirsə, məlumat yalnız bu səhifədə qalır */
    }
}
/* ---------- Qiymətlər ---------- */
function publishedPrice(id) {
    return PRICES[String(id)] ?? 0;
}
function loadDraft() {
    const draft = readJson(DRAFT_KEY, {});
    return draft && typeof draft === "object" ? draft : {};
}
/** Admin qaralaması (yalnız admin brauzerində) varsa onu, yoxsa dərc olunmuş qiyməti qaytarır. */
function priceOf(id) {
    const draft = loadDraft()[String(id)];
    if (typeof draft === "number" && Number.isFinite(draft) && draft > 0)
        return draft;
    return publishedPrice(id);
}
let photos = {};
function photoOf(id) {
    return photos[String(id)];
}
/** Yadda saxlanmış şəkil ünvanlarını oxuyur. Təzə (7 gündən yeni) və tam olarsa true qaytarır. */
function readPhotoCache() {
    const cached = readJson(PHOTO_KEY, null);
    if (!cached || typeof cached.map !== "object" || !cached.map)
        return false;
    photos = cached.map;
    return Date.now() - cached.t < 7 * 24 * 3600 * 1000 && Object.keys(photos).length > 0;
}
/** Vikipediya-nın rəsmi API-sindən hər məhsul məqaləsinin əsas şəklini götürür. Dəyişiklik olarsa true qaytarır. */
async function refreshPhotos() {
    try {
        const titles = PRODUCTS.map((p) => p.wiki);
        const url = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=640" +
            "&format=json&redirects=1&origin=*&titles=" +
            encodeURIComponent(titles.join("|"));
        const res = await fetch(url);
        if (!res.ok)
            return false;
        const data = (await res.json());
        const q = data.query;
        if (!q?.pages)
            return false;
        const norm = {};
        for (const n of q.normalized ?? [])
            norm[n.from] = n.to;
        const redirect = {};
        for (const r of q.redirects ?? [])
            redirect[r.from] = r.to;
        const byTitle = {};
        for (const page of Object.values(q.pages)) {
            if (page.thumbnail?.source)
                byTitle[page.title] = page.thumbnail.source;
        }
        const map = {};
        for (const p of PRODUCTS) {
            const t1 = norm[p.wiki] ?? p.wiki;
            const t2 = redirect[t1] ?? t1;
            const src = byTitle[t2];
            if (src && src.startsWith("https://"))
                map[String(p.id)] = src;
        }
        if (Object.keys(map).length === 0)
            return false;
        photos = map;
        writeJson(PHOTO_KEY, { t: Date.now(), map });
        return true;
    }
    catch {
        return false;
    }
}
/** Şəkil etiketi. Yüklənməzsə aşağıdakı xəta hadisəsi onu silir və emoji görünür. */
function photoHtml(p) {
    const url = photoOf(p.id);
    return url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(p.name)}" loading="lazy" referrerpolicy="no-referrer" />` : "";
}
document.addEventListener("error", (e) => {
    const t = e.target;
    if (t instanceof HTMLImageElement && t.closest(".ph"))
        t.remove();
}, true);
/* ---------- Admin parolu (SHA-256) ---------- */
function sha256Hex(text) {
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const bytes = new TextEncoder().encode(text);
    const k = [];
    const h = [];
    const composite = {};
    const max = Math.pow(2, 32);
    for (let c = 2; k.length < 64; c++) {
        if (!composite[c]) {
            for (let i = c * c; i < 400; i += c)
                composite[i] = true;
            if (h.length < 8)
                h.push((Math.pow(c, 0.5) * max) | 0);
            k.push((Math.pow(c, 1 / 3) * max) | 0);
        }
    }
    const total = ((bytes.length + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(total);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const dv = new DataView(buf.buffer);
    const bitLen = bytes.length * 8;
    dv.setUint32(total - 8, Math.floor(bitLen / max));
    dv.setUint32(total - 4, bitLen >>> 0);
    for (let off = 0; off < total; off += 64) {
        const w = new Array(64);
        for (let i = 0; i < 16; i++)
            w[i] = dv.getUint32(off + i * 4);
        for (let i = 16; i < 64; i++) {
            const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
            const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        let [a, b, c, d, e, f, g, hh] = h;
        for (let i = 0; i < 64; i++) {
            const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const t1 = (hh + S1 + ch + k[i] + w[i]) | 0;
            const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + maj) | 0;
            hh = g;
            g = f;
            f = e;
            e = (d + t1) | 0;
            d = c;
            c = b;
            b = a;
            a = (t1 + t2) | 0;
        }
        h[0] = (h[0] + a) | 0;
        h[1] = (h[1] + b) | 0;
        h[2] = (h[2] + c) | 0;
        h[3] = (h[3] + d) | 0;
        h[4] = (h[4] + e) | 0;
        h[5] = (h[5] + f) | 0;
        h[6] = (h[6] + g) | 0;
        h[7] = (h[7] + hh) | 0;
    }
    return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
function currentAdminHash() {
    try {
        return localStorage.getItem(ADMIN_HASH_KEY) || SHOP.adminHash;
    }
    catch {
        return SHOP.adminHash;
    }
}
