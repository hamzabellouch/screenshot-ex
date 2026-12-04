// HiRes Screenshot — Chromium (Chrome / Brave / Edge)
// Uses the DevTools protocol so the image is rendered at the requested scale (not upscaled).

const MAX_DIM = 16384;       // GPU texture limit
const MAX_AREA = 140e6;      // conservative pixel budget

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type === 'capture') {
    const tabId = msg.tabId ?? sender?.tab?.id;
    if (tabId) run({ ...msg, tabId });
  }
});

chrome.action.onClicked.addListener(async tab => {
  if (!tab?.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('edge://') || tab.url?.startsWith('about:')) {
    badge(tab?.id, '!', '#dc2626');
    setTimeout(() => badge(tab?.id, ''), 2500);
    return;
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['toolbar.js']
    });
  } catch (e) {
    console.error('Failed to inject toolbar:', e);
    badge(tab?.id, '!', '#dc2626');
    setTimeout(() => badge(tab?.id, ''), 2500);
  }
});

const sleep = ms => new Promise(r => setTimeout(r, ms));
const activeTabs = new Set();
const badgeTimers = new Map();

async function exec(tabId, func, args = []) {
  const [res] = await chrome.scripting.executeScript({ target: { tabId }, func, args });
  return res?.result;
}

function badge(tabId, text, color = '#2563eb') {
  if (!tabId) return;
  const prev = badgeTimers.get(tabId);
  if (prev) { clearTimeout(prev); badgeTimers.delete(tabId); }
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({ tabId, text });
}

function clearBadgeLater(tabId, ms = 3500) {
  if (!tabId) return;
  const prev = badgeTimers.get(tabId);
  if (prev) clearTimeout(prev);
  badgeTimers.set(tabId, setTimeout(() => {
    badgeTimers.delete(tabId);
    chrome.action.setBadgeText({ tabId, text: '' });
  }, ms));
}

async function run({ tabId, mode, scale, format }) {
  if (activeTabs.has(tabId)) return;
  activeTabs.add(tabId);
  const capFormat = format === 'pdf' ? 'jpeg' : format;   // PDF embeds a high-quality JPEG
  try {
    badge(tabId, '…');
    // Hide toolbar (and any previous preview card) so they are never captured
    await exec(tabId, hideToolbar);

    let data, n;

    if (scale === 0) {
      // Native mode: no debugger, so no browser "debugging" banner.
      const res = await captureNative(tabId, mode, capFormat);
      if (!res) {
        await exec(tabId, restoreToolbar);
        return badge(tabId, '');
      }
      ({ data, n } = res);
    } else {
      let rect, info;

      if (mode === 'area') {
        rect = await exec(tabId, selectArea);
        if (!rect) {
          // Restore toolbar if area selection was cancelled
          await exec(tabId, restoreToolbar);
          return badge(tabId, '');
        }
        await sleep(150);
        info = await exec(tabId, getPageInfo);
      } else if (mode === 'full') {
        await exec(tabId, primePage);
        info = await exec(tabId, getPageInfo);
        rect = { x: 0, y: 0, width: info.fullW, height: info.fullH };
      } else {
        info = await exec(tabId, getPageInfo);
        rect = { x: info.sx, y: info.sy, width: info.vw, height: info.vh };
      }

      n = clampScale(scale, rect.width, rect.height);
      data = await capture(tabId, rect, info, n, capFormat);
    }

    const tab = await chrome.tabs.get(tabId);
    await save(data, tab, mode, n, format);
    badge(tabId, '✓', '#16a34a');
  } catch (e) {
    console.error(e);
    chrome.action.setTitle({ tabId, title: 'Failed: ' + e.message });
    badge(tabId, '!', '#dc2626');
    try { await exec(tabId, restoreToolbar); } catch {}
    try { await exec(tabId, showError, [e?.message || String(e)]); } catch {}   // show the real reason on the page
  } finally {
    activeTabs.delete(tabId);
  }
  clearBadgeLater(tabId, 3500);
}

function clampScale(req, w, h) {
  const byDim = MAX_DIM / Math.max(w, h);
  const byArea = Math.sqrt(MAX_AREA / (w * h));
  return Math.max(0.1, Math.min(req, byDim, byArea));
}

async function capture(tabId, rect, info, n, format) {
  const target = { tabId };
  const send = (m, p) => chrome.debugger.sendCommand(target, m, p);
  await chrome.debugger.attach(target, '1.3');
  try {
    await send('Emulation.setDeviceMetricsOverride', {
      width: info.innerW, height: info.innerH, deviceScaleFactor: n, mobile: false
    });
    // Let the compositor re-raster at the new scale before capturing (avoids tiled/garbled output).
    await sleep(350);
    try {
      await send('Runtime.evaluate', {
        expression: 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
        awaitPromise: true
      });
    } catch {}
    const params = {
      format, fromSurface: true, captureBeyondViewport: true,
      clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1 }
    };
    if (format === 'jpeg') params.quality = 95;
    const res = await send('Page.captureScreenshot', params);
    return res.data; // base64
  } finally {
    try { await send('Emulation.clearDeviceMetricsOverride'); } catch {}
    try { await chrome.debugger.detach(target); } catch {}
  }
}

/* ---------- "Native" mode: no debugger, so Chrome/Brave shows no "started debugging" banner ---------- */
// Output is at the screen's own pixel density (devicePixelRatio). Full page is stitched from slices.

let lastCap = 0;
async function capVis(windowId, format) {
  const wait = 600 - (Date.now() - lastCap);   // captureVisibleTab is rate limited (~2 calls/sec)
  if (wait > 0) await sleep(wait);
  lastCap = Date.now();
  return chrome.tabs.captureVisibleTab(windowId, { format, quality: 95 });
}

const round2 = v => Math.round(v * 100) / 100;
const toBitmap = async url => createImageBitmap(await (await fetch(url)).blob());

async function canvasToB64(cv, mime) {
  const blob = await cv.convertToBlob({ type: mime, quality: 0.95 });
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function captureNative(tabId, mode, format) {
  const tab = await chrome.tabs.get(tabId);
  const winId = tab.windowId;
  const mime = (format === 'jpeg' || format === 'pdf') ? 'image/jpeg' : 'image/png';

  if (mode === 'visible') {
    const info = await exec(tabId, getPageInfo);
    await sleep(250);                                   // let the toolbar disappear
    const url = await capVis(winId, format);
    return { data: url.slice(url.indexOf(',') + 1), n: round2(info.dpr) };
  }

  if (mode === 'area') {
    const rect = await exec(tabId, selectArea);
    if (!rect) return null;
    await sleep(250);
    const info = await exec(tabId, getPageInfo);
    const bm = await toBitmap(await capVis(winId, 'png'));
    try {
      const k = bm.width / info.innerW;
      const x0 = Math.max(0, Math.min(bm.width - 1, Math.round((rect.x - info.sx) * k)));
      const y0 = Math.max(0, Math.min(bm.height - 1, Math.round((rect.y - info.sy) * k)));
      const w = Math.max(1, Math.min(bm.width - x0, Math.round(rect.width * k)));
      const h = Math.max(1, Math.min(bm.height - y0, Math.round(rect.height * k)));
      const cv = new OffscreenCanvas(w, h);
      cv.getContext('2d').drawImage(bm, x0, y0, w, h, 0, 0, w, h);
      return { data: await canvasToB64(cv, mime), n: round2(k) };
    } finally {
      bm.close?.();
    }
  }

  // Full page: scroll and stitch.
  await exec(tabId, lockScroll);
  try {
    await sleep(250);
    const info = await exec(tabId, getPageInfo);
    const vh = info.innerH, fullH = info.fullH;
    if (!(vh > 0) || !(fullH > 0)) throw new Error('Page has no visible dimensions');
    const slices = Math.max(1, Math.ceil(fullH / vh));
    let cv = null, ctx = null, k = 1, s = 1;

    for (let i = 0; i < slices; i++) {
      const target = Math.min(i * vh, Math.max(0, fullH - vh));
      const y = await exec(tabId, scrollToY, [target]);
      if (i === 1) await exec(tabId, hideFixed);        // avoid repeating sticky headers on every slice
      badge(tabId, `${i + 1}/${slices}`);
      const bm = await toBitmap(await capVis(winId, 'png'));
      if (!cv) {
        k = bm.width / info.innerW;
        const W = bm.width, H = Math.round(fullH * k);
        s = Math.min(1, MAX_DIM / Math.max(W, H), Math.sqrt(MAX_AREA / (W * H)));
        cv = new OffscreenCanvas(Math.max(1, Math.round(W * s)), Math.max(1, Math.round(H * s)));
        ctx = cv.getContext('2d');
      }
      ctx.drawImage(bm, 0, y * k * s, bm.width * s, bm.height * s);
      bm.close?.();
    }
    return { data: await canvasToB64(cv, mime), n: round2(k * s) };
  } finally {
    await exec(tabId, restoreAfterFull);
  }
}

/* ---------- PDF export: wraps the captured JPEG in a one-page PDF (no external library) ---------- */

function b64ToBytes(b64) {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}

function bytesToB64(u) {
  let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}

function jpegInfo(u) {
  let i = 2;
  while (i + 9 < u.length) {
    if (u[i] !== 0xFF) { i++; continue; }
    const m = u[i + 1];
    if (m === 0xFF) { i++; continue; }
    if (m === 0x01 || (m >= 0xD0 && m <= 0xD8)) { i += 2; continue; }
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { h: (u[i + 5] << 8) | u[i + 6], w: (u[i + 7] << 8) | u[i + 8], comps: u[i + 9] };
    }
    i += 2 + ((u[i + 2] << 8) | u[i + 3]);
  }
  throw new Error('Could not read JPEG size');
}

// n = pixels per CSS pixel of the capture. The page is sized to the page's CSS size (96 dpi -> points),
// so the picture shows at its natural size and stays sharp when zoomed. Acrobat's page limit is 14400 pt.
function buildPdfB64(jpegB64, n) {
  const jpg = b64ToBytes(jpegB64);
  const { w, h, comps } = jpegInfo(jpg);
  let pw = (w / n) * 0.75, ph = (h / n) * 0.75;
  const f = Math.min(1, 14400 / Math.max(pw, ph));
  pw = +(pw * f).toFixed(2); ph = +(ph * f).toFixed(2);

  const enc = new TextEncoder();
  const parts = [], offsets = [];
  let pos = 0;
  const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); pos += u.length; };
  const obj = (id, body) => { offsets[id] = pos; push(`${id} 0 obj\n${body}\nendobj\n`); };

  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`);
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  obj(4, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const cs = comps === 1 ? '/DeviceGray' : comps === 4 ? '/DeviceCMYK' : '/DeviceRGB';
  offsets[5] = pos;
  push(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
  push(jpg);
  push('\nendstream\nendobj\n');

  const xref = pos;
  let x = 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const out = new Uint8Array(pos);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return bytesToB64(out);
}
/* ---------- end PDF export ---------- */

async function save(b64, tab, mode, n, format) {
  let host = 'page';
  try { host = new URL(tab.url).hostname.replace(/^www\./, ''); } catch {}
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ext = format === 'jpeg' ? 'jpg' : format === 'pdf' ? 'pdf' : 'png';
  const mime = (format === 'jpeg' || format === 'pdf') ? 'image/jpeg' : 'image/png';
  const name = `${host}_${mode}_${+n.toFixed(2)}x_${stamp}.${ext}`;
  // Always show the preview dialog; the user picks Download or Copy.
  const meta = { scale: +n.toFixed(2) };
  if (format === 'pdf') meta.pdfB64 = buildPdfB64(b64, n);
  await exec(tab.id, showPreview, [b64, mime, name, meta]);
  await exec(tab.id, removeToolbar);
}

/* ---------- functions injected into the page (must be self-contained) ---------- */

function lockScroll() {
  const d = document.documentElement;
  window.__hiresShot = { x: scrollX, y: scrollY, overflow: d.style.overflow, behavior: d.style.scrollBehavior };
  d.style.overflow = 'hidden';          // hides scrollbars so slices line up
  d.style.scrollBehavior = 'auto';
}

async function scrollToY(y) {
  scrollTo({ top: y, left: 0, behavior: 'instant' });
  await new Promise(r => setTimeout(r, 350));   // let lazy content render
  return scrollY;
}

function hideFixed() {
  document.querySelectorAll('*').forEach(el => {
    if (el.id === 'screenshot-ex-toolbar-host' || el.id === 'hires-shot-host') return;
    const p = getComputedStyle(el).position;
    if (p !== 'fixed' && p !== 'sticky') return;
    el.setAttribute('data-hires-style', el.getAttribute('style') ?? '\u0000');
    el.style.setProperty('visibility', 'hidden', 'important');
  });
}

function restoreAfterFull() {
  document.querySelectorAll('[data-hires-style]').forEach(el => {
    const v = el.getAttribute('data-hires-style');
    if (v === '\u0000') el.removeAttribute('style'); else el.setAttribute('style', v);
    el.removeAttribute('data-hires-style');
  });
  const st = window.__hiresShot, d = document.documentElement;
  if (st) {
    d.style.overflow = st.overflow; d.style.scrollBehavior = st.behavior;
    scrollTo({ top: st.y, left: st.x, behavior: 'instant' });
    delete window.__hiresShot;
  }
}

function hideToolbar() {
  document.getElementById('hires-shot-host')?.remove();
  const tb = document.getElementById('screenshot-ex-toolbar-host');
  if (tb) tb.style.setProperty('display', 'none', 'important');
}

function restoreToolbar() {
  const tb = document.getElementById('screenshot-ex-toolbar-host');
  if (tb) {
    tb.style.removeProperty('display');
    tb.dispatchEvent(new CustomEvent('screenshot-ex-reset'));   // toolbar returns to its normal buttons
  }
}

function showError(msg) {
  const el = document.createElement('div');
  el.textContent = 'Screenshot: ' + msg;
  el.style.cssText = 'all:initial;position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(90vw,560px);padding:10px 16px;border-radius:10px;background:#2c2c2c;color:#fff;border:1px solid #f24822;font:13px/1.4 system-ui,sans-serif;z-index:2147483647;box-shadow:0 8px 32px rgba(0,0,0,.45);';
  document.documentElement.appendChild(el);
  setTimeout(() => el.remove(), 8000);
}

function removeToolbar() {
  document.getElementById('screenshot-ex-toolbar-host')?.remove();
}

function getPageInfo() {
  const d = document.documentElement, b = document.body;
  return {
    fullW: Math.max(d.scrollWidth, b ? b.scrollWidth : 0, d.clientWidth),
    fullH: Math.max(d.scrollHeight, b ? b.scrollHeight : 0, d.clientHeight),
    sx: window.scrollX, sy: window.scrollY,
    vw: d.clientWidth, vh: d.clientHeight,
    innerW: window.innerWidth, innerH: window.innerHeight,
    dpr: window.devicePixelRatio
  };
}

// Scroll through the page once so lazy-loaded images/sections render, then restore position.
async function primePage() {
  const startX = scrollX, startY = scrollY;
  const step = Math.max(300, innerHeight * 0.8);
  const t0 = Date.now();
  for (let y = 0; y < document.documentElement.scrollHeight && Date.now() - t0 < 8000; y += step) {
    scrollTo(0, y);
    await new Promise(r => setTimeout(r, 90));
  }
  scrollTo(startX, startY);
  await new Promise(r => setTimeout(r, 150));
}

function selectArea() {
  return new Promise(resolve => {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(0,0,0,.35);';
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;display:none;box-sizing:border-box;border:2px solid #0d99ff;background:rgba(13,153,255,.14);pointer-events:none;';
    const tip = document.createElement('div');
    tip.textContent = 'Drag to select an area. Press Esc to cancel.';
    tip.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:13px;background:#2c2c2c;color:rgba(255,255,255,0.9);border:1px solid rgba(255,255,255,0.1);font:500 12px "Inter",system-ui,sans-serif;pointer-events:none;box-shadow:0 8px 32px rgba(0,0,0,0.45);';
    ov.append(box, tip);
    document.documentElement.appendChild(ov);

    let sx = 0, sy = 0, dragging = false, r = null;
    const finish = result => {
      window.removeEventListener('keydown', onKey, true);
      ov.remove();
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(result)));
    };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); finish(null); } };
    window.addEventListener('keydown', onKey, true);

    ov.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      dragging = true; sx = e.clientX; sy = e.clientY; ov.setPointerCapture(e.pointerId);
      box.style.display = 'block'; ov.style.background = 'transparent';
      box.style.boxShadow = '0 0 0 100vmax rgba(0,0,0,.35)';
    });
    ov.addEventListener('pointermove', e => {
      if (!dragging) return;
      const x = Math.min(sx, e.clientX), y = Math.min(sy, e.clientY);
      const w = Math.abs(e.clientX - sx), h = Math.abs(e.clientY - sy);
      Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      r = { x: x + scrollX, y: y + scrollY, width: w, height: h };
    });
    ov.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      finish(r && r.width > 4 && r.height > 4 ? r : null);
    });
    ov.addEventListener('pointercancel', () => {
      if (!dragging) return;
      dragging = false;
      finish(null);
    });
  });
}

// Compact "Screenshot preview" card, pinned to the top-right corner of the page.
// Shadow DOM keeps site CSS out; the image is drawn on a <canvas> so strict page CSP can't block it.
// It is non-modal: no backdrop, the page underneath stays usable.
function showPreview(b64, mime, filename, meta) {
  document.getElementById('hires-shot-host')?.remove();

  const toBlob = (s, type) => {
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type });
  };
  const blob = toBlob(b64, mime);                                          // the picture (preview + copy)
  const pdfBlob = meta.pdfB64 ? toBlob(meta.pdfB64, 'application/pdf') : null;  // what Download saves for PDF

  const host = document.createElement('div');
  host.id = 'hires-shot-host';
  host.style.cssText = 'all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
  <style>
    *{box-sizing:border-box}
    .card{width:min(280px,calc(100vw - 32px));aspect-ratio:1/1;display:flex;flex-direction:column;gap:8px;padding:10px 10px 12px;
      background:#1a1d23;color:#e8ebf2;border:1px solid #2c3340;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.5);
      font:13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:in .18s ease-out}
    @keyframes in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:reduce){.card{animation:none}}
    header{display:flex;align-items:center;justify-content:space-between;padding:0 2px 0 4px}
    h2{margin:0;font-size:13px;font-weight:600}
    .x{background:none;border:0;color:#aab1bf;cursor:pointer;padding:3px;border-radius:6px;display:flex}
    .x:hover{color:#fff;background:rgba(255,255,255,.08)}
    .thumb{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#12151a;border-radius:10px;overflow:hidden;cursor:zoom-in}
    canvas{max-width:100%;max-height:100%;object-fit:contain;display:block}
    .info{text-align:center;color:#8b93a3;font-size:11px;min-height:14px}
    .row{display:flex;gap:8px}
    button.b{flex:1;height:34px;border-radius:17px;font:500 13px inherit;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
    .primary{background:#a9c4ff;color:#10203f;border:1px solid #a9c4ff}
    .primary:hover{background:#bfd2ff}
    .ghost{background:transparent;color:#a9c4ff;border:1px solid #2c5a9e}
    .ghost:hover{background:rgba(70,110,190,.18)}
    button:focus-visible{outline:2px solid #fff;outline-offset:2px}
  </style>
  <div class="card" role="dialog" aria-label="Screenshot preview">
    <header>
      <h2>Screenshot preview</h2>
      <button class="x" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></button>
    </header>
    <div class="thumb" title="Click to open full size"><canvas></canvas></div>
    <div class="info"></div>
    <div class="row">
      <button class="b primary dl" title="Download">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span>Download</span>
      </button>
      <button class="b ghost cp" title="Copy to clipboard">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg><span>Copy</span>
      </button>
    </div>
  </div>`;
  document.documentElement.appendChild(host);

  const $ = s => root.querySelector(s);
  const canvas = $('canvas'), info = $('.info'), dl = $('.dl'), cp = $('.cp');
  let bitmap = null;
  const close = () => { bitmap?.close?.(); bitmap = null; host.remove(); };
  $('.x').onclick = close;
  // Esc closes the card only while focus is inside it, so the page's own Esc handling is untouched.
  root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });

  const bitmapReady = createImageBitmap(blob).then(bm => {
    if (!host.isConnected) { bm.close?.(); return null; }
    bitmap = bm;
    canvas.width = bm.width; canvas.height = bm.height;
    canvas.getContext('2d').drawImage(bm, 0, 0);
    info.textContent = `${bm.width} × ${bm.height} px · ${meta.scale}×${pdfBlob ? ' · PDF' : ''}`;
    return bm;
  }).catch(() => { info.textContent = 'Preview unavailable. Download still works.'; return null; });

  $('.thumb').onclick = () => {
    const url = URL.createObjectURL(pdfBlob || blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  dl.onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(pdfBlob || blob);
    a.download = filename;
    root.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    flash(dl, 'Saved ✓');
  };

  async function pngBlob() {
    if (mime === 'image/png') return blob;
    const bm = bitmap || await bitmapReady;
    if (!bm) throw new Error('Image not ready');
    const c = document.createElement('canvas');
    c.width = bm.width; c.height = bm.height;
    c.getContext('2d').drawImage(bm, 0, 0);
    return new Promise((resolve, reject) => c.toBlob(b => b ? resolve(b) : reject(new Error('PNG encode failed')), 'image/png'));
  }
  cp.onclick = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob() })]);
      flash(cp, 'Copied ✓');
    } catch (e) { flash(cp, 'Failed'); }
  };
  function flash(btn, text) {
    const label = btn.querySelector('span');
    const old = btn.dataset.label || label.textContent;
    btn.dataset.label = old; label.textContent = text;
    if (btn._flashTimer) clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(() => { label.textContent = old; btn._flashTimer = null; }, 1600);
  }
  dl.focus();
}
