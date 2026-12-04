const api = globalThis.browser ?? globalThis.chrome;
const state = { v: 2, scale: '0', format: 'png' };

function paint(id, value) {
  document.querySelectorAll(`#${id} button`).forEach(b =>
    b.setAttribute('aria-checked', String(b.dataset.v === value)));
}

for (const id of ['scale', 'format']) {
  document.getElementById(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state[id] = b.dataset.v; paint(id, state[id]);
    api.storage.local.set({ shotPrefs: state });
  });
}

document.getElementById('close').onclick = () => window.close();

document.querySelectorAll('.pill').forEach(btn => btn.addEventListener('click', async () => {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  api.runtime.sendMessage({
    type: 'capture', tabId: tab.id, mode: btn.dataset.mode,
    scale: Number(state.scale), format: state.format
  });
  window.close();
}));

(async () => {
  const { shotPrefs } = await api.storage.local.get('shotPrefs');
  if (shotPrefs) {
    if (shotPrefs.v === 2 && shotPrefs.scale !== undefined) state.scale = String(shotPrefs.scale);
    if (shotPrefs.format) state.format = shotPrefs.format;
  }
  paint('scale', state.scale); paint('format', state.format);
})();
