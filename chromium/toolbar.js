// Screenshot — Floating Pill Toolbar
// Built in the exact style, tokens, and architecture of Figma's h2d_toolbar

(() => {
  const HOST_ID = 'screenshot-ex-toolbar-host';
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    if (existing.style.display === 'none') {
      existing.style.removeProperty('display');
      existing.dispatchEvent(new CustomEvent('screenshot-ex-reset'));
    } else {
      existing.remove();
    }
    return;
  }

  const api = globalThis.browser ?? globalThis.chrome;

  // Figma's exact design tokens
  const g = {
    bg: "#2c2c2c",
    captureBadgeBg: "rgba(0, 0, 0, 0.5)",
    text: "rgba(255, 255, 255, 0.9)",
    textSecondary: "rgba(255, 255, 255, 0.5)",
    textOnBrand: "#fff",
    textOnInverse: "#2c2c2c",
    brand: "#0d99ff",
    brandBg: "rgba(13, 153, 255, 0.15)",
    brandHover: "#3db8ff",
    brandPressed: "#0d99ff",
    error: "#f24822",
    border: "rgba(255, 255, 255, 0.1)",
    brandDivider: "#444",
    buttonSecondary: "rgba(255, 255, 255, 0.1)",
    secondaryHover: "rgba(255, 255, 255, 0.1)",
    secondaryPressed: "rgba(255, 255, 255, 0.15)",
    shadow: "0 1px 3px 0 rgba(0,0,0,.15),0 0 .5px 0 rgba(0,0,0,.3),0 8px 32px rgba(0,0,0,0.45)",
    tooltipShadow: "0 2px 8px rgba(0,0,0,0.3)",
    fontFamily: '"Inter",ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif',
    fontSize: "12px",
    fontWeight: "500",
    lineHeight: "16px",
    letterSpacing: "0.005em",
    toolbarHeight: "40px",
    toolbarBorderRadius: "13px",
    buttonHeight: "24px",
    buttonBorderRadius: "5px",
    tooltipBorderRadius: "4px",
    highlightBorderRadius: "4px",
    easing: "cubic-bezier(0.15, 1, 0.4, 1)",
    durationFastMs: 150,
    durationMediumMs: 300,
    durationFadeMs: 200,
    durationSlowMs: 600
  };

  // Exact icon definitions from Figma 24px grid
  const ICONS = {
    camera: {
      path: "M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
      size: 24,
      fillRule: "evenodd"
    },
    pick: {
      path: "M16.5 7h-9a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 6 16.5v-9A1.5 1.5 0 0 1 7.5 6h9A1.5 1.5 0 0 1 18 7.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5m-.582 8.917 1.215-.374.072-.022.309-.095.251-.077a.33.33 0 0 0 .024-.623l-.245-.096-.3-.118-.07-.027-3.158-1.241-.022-.009-.213-.083-.33-.13a.33.33 0 0 0-.429.428l.13.33.084.213.009.022 1.24 3.158.028.07.118.3.096.245a.33.33 0 0 0 .622-.023l.078-.252.095-.308.022-.072zm2.141.388-1.341.412-.413 1.342c-.37 1.202-2.049 1.266-2.509.095l-1.704-4.339c-.425-1.08.643-2.149 1.724-1.724l4.338 1.704c1.172.46 1.108 2.14-.095 2.51",
      size: 24,
      fillRule: "evenodd"
    },
    browser: {
      path: "M17 6a2 2 0 0 1 2 2v8l-.01.204a2 2 0 0 1-1.786 1.785L17 18H7l-.204-.01a2 2 0 0 1-1.785-1.786L5 16V8a2 2 0 0 1 2-2zM6 16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5H6zm1-9a1 1 0 0 0-.995.897L6 8v2h12V8a1 1 0 0 0-1-1zm.5 1a.5.5 0 1 1 0 1 .5.5 0 0 1 0-1m2 0a.5.5 0 1 1 0 1 .5.5 0 0 1 0-1",
      size: 24
    },
    "code-layer": {
      path: "M10 5.5a.5.5 0 0 1 0 1H9A1.5 1.5 0 0 0 7.5 8v2.5a.5.5 0 0 1-.147.354L6.207 12l1.146 1.146a.5.5 0 0 1 .147.354V16A1.5 1.5 0 0 0 9 17.5h1a.5.5 0 0 1 0 1H9A2.5 2.5 0 0 1 6.5 16v-2.293l-1.354-1.354a.5.5 0 0 1 0-.707L6.5 10.294V8A2.5 2.5 0 0 1 9 5.5zm5 0A2.5 2.5 0 0 1 17.5 8v2.293l1.353 1.354a.5.5 0 0 1 0 .707L17.5 13.707V16a2.5 2.5 0 0 1-2.5 2.5h-1a.5.5 0 1 1 0-1h1a1.5 1.5 0 0 0 1.5-1.5v-2.5a.5.5 0 0 1 .146-.354L17.793 12l-1.147-1.146a.5.5 0 0 1-.146-.354V8A1.5 1.5 0 0 0 15 6.5h-1a.5.5 0 1 1 0-1z",
      size: 24
    },
    close: {
      path: "M17.354 6.646a.5.5 0 0 1 0 .708L12.707 12l4.647 4.646a.5.5 0 0 1-.708.708L12 12.707l-4.646 4.647a.5.5 0 0 1-.708-.708L11.293 12 6.646 7.354a.5.5 0 0 1 .708-.707L12 11.293l4.646-4.647a.5.5 0 0 1 .708 0",
      size: 24,
      fillRule: "evenodd"
    },
    spinner: {
      path: "M15.333 7.011a6 6 0 0 0-2.834-.99A.534.534 0 0 1 12 5.5c0-.276.224-.502.5-.482A7 7 0 1 1 5.017 12.5.473.473 0 0 1 5.5 12c.276 0 .498.224.52.5a6 6 0 1 0 9.313-5.489",
      size: 24,
      fillRule: "evenodd"
    },
    sliders: {
      // Outline style to match the other toolbar icons (1px line weight, 24px grid)
      stroke: true,
      path: "M6 8h6.25M15.75 8H18M15.75 8a1.75 1.75 0 1 0-3.5 0 1.75 1.75 0 1 0 3.5 0M6 12h2.25M11.75 12H18M11.75 12a1.75 1.75 0 1 0-3.5 0 1.75 1.75 0 1 0 3.5 0M6 16h7.25M16.75 16H18M16.75 16a1.75 1.75 0 1 0-3.5 0 1.75 1.75 0 1 0 3.5 0",
      size: 24
    },
    settings: {
      path: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
      size: 24
    }
  };

  function createSvg(iconName, color = g.text, isSpinning = false) {
    const icon = ICONS[iconName];
    if (!icon) return document.createElement('span');
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${icon.size} ${icon.size}`);
    svg.setAttribute("fill", "none");
    Object.assign(svg.style, {
      width: `${icon.size}px`,
      height: `${icon.size}px`,
      flexShrink: "0"
    });
    if (isSpinning) {
      svg.style.animation = "spin 1s linear infinite";
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", icon.path);
    if (icon.stroke) {
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", "1");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    } else {
      path.setAttribute("fill", color);
    }
    if (icon.fillRule) {
      path.setAttribute("fill-rule", icon.fillRule);
      path.setAttribute("clip-rule", icon.fillRule);
    }
    svg.appendChild(path);
    return svg;
  }


  // Extension logo (same artwork as the toolbar-button icon). Drawn on a canvas via createImageBitmap
  // so strict page CSP rules (img-src) cannot block it.
  const LOGO_B64 = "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";
  async function makeLogo() {
    const bin = atob(LOGO_B64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bm = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = document.createElement('canvas');
    c.width = bm.width; c.height = bm.height;
    c.getContext('2d').drawImage(bm, 0, 0);
    Object.assign(c.style, { width: '22px', height: '22px', display: 'block', flexShrink: '0' });
    return c;
  }

  // Preferences state
  const state = { v: 2, scale: '0', format: 'png' };

  // Host and Shadow DOM setup
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'open' });

  // Physics constants for docking spring
  const SPRING_K = 400;
  const SPRING_DAMP = 28;
  const FLING_VELOCITY = 500;
  const TOP_DOCK_Y = 16;
  const BOTTOM_MARGIN = 16;

  let currentDock = 'bottom';   // always start at the bottom
  let animationFrame = null;

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        display: block;
        visibility: visible;
        position: fixed !important;
        inset: 0 !important;
        pointer-events: none !important;
        z-index: 2147483647 !important;
      }
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        -webkit-font-smoothing: antialiased;
      }
      @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
      @keyframes pop { from { opacity: 0; transform: scale(.8) } to { opacity: 1; transform: scale(1) } }
      @keyframes fade { to { opacity: 0; transform: scale(.8) } }

      .h2d-wrapper {
        position: fixed;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2147483647;
        user-select: none;
        pointer-events: auto;
      }
      .h2d-toolbar {
        display: flex;
        align-items: stretch;
        width: max-content;
        min-width: 0;
        max-width: calc(100vw - 32px);
        height: ${g.toolbarHeight};
        min-height: ${g.toolbarHeight};
        padding: 0;
        border-radius: ${g.toolbarBorderRadius};
        background: ${g.bg};
        box-shadow: ${g.shadow};
        outline: none;
        overflow: visible;
        position: relative;
        animation: pop .3s ease-out;
        color: ${g.text};
        font-family: ${g.fontFamily};
        font-size: ${g.fontSize};
        font-weight: ${g.fontWeight};
        line-height: ${g.lineHeight};
        letter-spacing: ${g.letterSpacing};
        border: 1px solid ${g.border};
      }
      .h2d-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 100%;
        padding: 0 12px;
        border-right: 1px solid ${g.border};
        box-sizing: border-box;
        flex-shrink: 0;
        cursor: grab;
      }
      .h2d-brand:active {
        cursor: grabbing;
      }
      .h2d-brand-title {
        color: ${g.text};
        font-size: ${g.fontSize};
        font-weight: ${g.fontWeight};
        line-height: ${g.lineHeight};
        white-space: nowrap;
      }
      .h2d-tools {
        display: flex;
        align-items: center;
        flex: 0 1 auto;
        gap: 4px;
        min-width: 0;
        padding: 8px;
        box-sizing: border-box;
        position: relative;
      }
      button.h2d-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        max-width: 100%;
        height: ${g.buttonHeight};
        padding: 0 8px 0 4px;
        border: none;
        border-radius: ${g.buttonBorderRadius};
        background: transparent;
        color: ${g.text};
        font-family: inherit;
        font-size: inherit;
        font-weight: inherit;
        line-height: inherit;
        letter-spacing: inherit;
        white-space: nowrap;
        cursor: pointer;
        transition: background 100ms;
      }
      button.h2d-btn:hover {
        background: ${g.secondaryHover} !important;
      }
      button.h2d-btn:active {
        background: ${g.secondaryPressed} !important;
      }
      button.h2d-btn span.lbl {
        margin-left: 6px;
      }
      .h2d-close-seg {
        display: flex;
        align-items: center;
        height: 100%;
        padding: 0 8px;
        border-left: 1px solid ${g.border};
        box-sizing: border-box;
        flex-shrink: 0;
      }
      button.h2d-close-btn {
        width: ${g.buttonHeight};
        height: ${g.buttonHeight};
        padding: 0;
        border: none;
        border-radius: ${g.buttonBorderRadius};
        background: transparent;
        color: ${g.text};
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background 100ms;
      }
      button.h2d-close-btn:hover {
        background: ${g.secondaryHover} !important;
      }
      button.h2d-btn-settings {
        padding: 0 8px;
        background: ${g.buttonSecondary};
        border: 1px solid ${g.border};
      }
      button.h2d-btn-settings:hover {
        background: ${g.secondaryHover} !important;
      }
      button.h2d-btn-settings .val {
        color: ${g.brand};
        font-weight: 600;
      }

      /* Compact Status View (Busy / Selecting) */
      .h2d-status-view {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 100%;
        padding: 0 12px;
        white-space: nowrap;
      }
      .h2d-status-msg {
        color: ${g.text};
        font-size: ${g.fontSize};
        font-weight: ${g.fontWeight};
      }
      .h2d-kbd {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        min-width: 16px;
        height: 18px;
        padding: 0 5px;
        background: ${g.buttonSecondary};
        border: 1px solid ${g.border};
        border-radius: 4px;
        color: ${g.text};
        font-family: ${g.fontFamily};
        font-size: 11px;
        font-weight: ${g.fontWeight};
        line-height: 1;
        box-sizing: border-box;
      }
      .h2d-divider {
        width: 1px;
        height: 16px;
        background: ${g.border};
      }

      /* Settings Popover */
      .h2d-popover {
        position: absolute;
        top: calc(100% + 8px);
        right: 40px;
        width: 264px;
        background: ${g.bg};
        border: 1px solid ${g.border};
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        padding: 14px;
        display: none;
        flex-direction: column;
        gap: 8px;
        z-index: 10;
        animation: pop 0.15s ease-out;
        font-family: ${g.fontFamily};
        font-size: ${g.fontSize};
        line-height: ${g.lineHeight};
        letter-spacing: ${g.letterSpacing};
        color: ${g.text};
        -webkit-font-smoothing: antialiased;
      }
      .h2d-popover.dock-bottom {
        top: auto;
        bottom: calc(100% + 8px);
      }
      .h2d-popover.open {
        display: flex;
      }
      .h2d-pop-title {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: ${g.textSecondary};
        margin-top: 2px;
      }
      .h2d-pop-title:first-child {
        margin-top: 0;
      }
      .h2d-seg-group {
        display: flex;
        background: rgba(0, 0, 0, 0.28);
        padding: 3px;
        border-radius: 8px;
        gap: 2px;
        margin-bottom: 6px;
      }
      .h2d-seg-btn {
        flex: 1;
        height: 28px;
        padding: 0 4px;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: rgba(255, 255, 255, 0.7);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        line-height: 16px;
        letter-spacing: inherit;
        white-space: nowrap;
        cursor: pointer;
        transition: background 100ms, color 100ms;
      }
      .h2d-seg-btn:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.08);
      }
      .h2d-seg-btn:focus-visible {
        outline: 2px solid ${g.brand};
        outline-offset: 1px;
      }
      .h2d-seg-btn[aria-checked="true"] {
        background: ${g.brand};
        color: #ffffff;
        font-weight: 600;
      }
      .h2d-pop-hint {
        margin: 0;
        font-size: 11px;
        color: rgba(255, 255, 255, 0.55);
        line-height: 1.45;
      }
    </style>

    <div class="h2d-wrapper" id="wrapper">
      <div class="h2d-toolbar" id="toolbar" role="toolbar" aria-label="Screenshot Toolbar">
        <!-- Main Actions View -->
        <div id="view-actions" style="display: flex; align-items: stretch; width: 100%; height: 100%;">
          <!-- Brand Segment -->
          <div class="h2d-brand" id="brand-handle" title="Drag to move. It snaps to the top or bottom.">
            <span id="brand-icon"></span>
            <span class="h2d-brand-title">Screenshot</span>
          </div>

          <!-- Tools Segment -->
          <div class="h2d-tools">
            <button class="h2d-btn" id="btn-area" title="Select custom area on page">
              <span id="icon-area"></span>
              <span class="lbl">Selected area</span>
            </button>
            <button class="h2d-btn" id="btn-visible" title="Capture current visible area">
              <span id="icon-visible"></span>
              <span class="lbl">Visible area</span>
            </button>
            <button class="h2d-btn" id="btn-full" title="Capture full page">
              <span id="icon-full"></span>
              <span class="lbl">Full page</span>
            </button>

            <!-- Settings Button -->
            <button class="h2d-btn" id="btn-settings" title="Settings">
              <span id="icon-settings"></span>
              <span class="lbl">Settings</span>
            </button>
          </div>

          <!-- Close Segment -->
          <div class="h2d-close-seg">
            <button class="h2d-close-btn" id="btn-close" aria-label="Close" title="Close (Esc)">
              <span id="icon-close"></span>
            </button>
          </div>
        </div>

        <!-- Status View (Busy / Selecting) -->
        <div id="view-status" style="display: none; align-items: center; width: 100%; height: 100%;">
          <div class="h2d-status-view">
            <span id="status-icon"></span>
            <span class="h2d-status-msg" id="status-text">Capturing...</span>
            <span class="h2d-divider" id="status-div"></span>
            <span id="status-cancel-wrap">
              <button class="h2d-btn" id="btn-status-cancel" style="padding: 0 8px;">
                <span class="h2d-kbd">Esc</span> <span style="margin-left: 4px;">Cancel</span>
              </button>
            </span>
          </div>
        </div>
      </div>

      <!-- Settings Popover -->
      <div class="h2d-popover" id="popover">
        <span class="h2d-pop-title">Resolution</span>
        <div class="h2d-seg-group" role="radiogroup" aria-label="Resolution" id="group-scale">
          <button class="h2d-seg-btn" data-v="0" title="Screen's own resolution. No browser debugging banner.">Native</button>
          <button class="h2d-seg-btn" data-v="1">1×</button>
          <button class="h2d-seg-btn" data-v="2">2×</button>
          <button class="h2d-seg-btn" data-v="3">3×</button>
          <button class="h2d-seg-btn" data-v="4">4×</button>
        </div>

        <span class="h2d-pop-title">Format</span>
        <div class="h2d-seg-group" role="radiogroup" aria-label="Format" id="group-format">
          <button class="h2d-seg-btn" data-v="png" aria-checked="true">PNG</button>
          <button class="h2d-seg-btn" data-v="jpeg">JPEG</button>
          <button class="h2d-seg-btn" data-v="pdf" title="Saves the screenshot inside a one-page PDF">PDF</button>
        </div>

        <p class="h2d-pop-hint">Native uses your screen's resolution. 1× to 4× are sharper, but the browser shows a debugging banner while capturing.</p>
      </div>
    </div>
  `;

  document.documentElement.appendChild(host);

  const $ = sel => shadow.querySelector(sel);
  const wrapper = $('#wrapper');
  const toolbar = $('#toolbar');
  const viewActions = $('#view-actions');
  const viewStatus = $('#view-status');
  const statusIcon = $('#status-icon');
  const statusText = $('#status-text');
  const popover = $('#popover');
  const btnSettings = $('#btn-settings');

  // Populate Icons
  const brandSlot = $('#brand-icon');
  brandSlot.style.display = 'flex';
  makeLogo().then(c => brandSlot.appendChild(c))
            .catch(() => brandSlot.appendChild(createSvg('camera', g.brand)));
  $('#icon-area').appendChild(createSvg('pick', g.text));
  $('#icon-visible').appendChild(createSvg('browser', g.text));
  $('#icon-full').appendChild(createSvg('code-layer', g.text));
  $('#icon-settings').appendChild(createSvg('sliders', g.text));
  $('#icon-close').appendChild(createSvg('close', g.text));

  function updateSettingsUI() {
    // Current choice is shown as a tooltip and inside the Settings panel, not on the button.
    btnSettings.title = `Settings: ${state.scale === '0' ? 'Native' : state.scale + '×'} • ${state.format.toUpperCase()}`;

    shadow.querySelectorAll('#group-scale .h2d-seg-btn').forEach(b => {
      b.setAttribute('aria-checked', String(b.dataset.v === state.scale));
    });
    shadow.querySelectorAll('#group-format .h2d-seg-btn').forEach(b => {
      b.setAttribute('aria-checked', String(b.dataset.v === state.format));
    });
  }

  // Load preferences
  api.storage.local.get(['shotPrefs', 'dockPosition']).then(res => {
    if (res.shotPrefs) {
      // Older saved preferences (before the "Native" option existed) kept 2x, which shows the
      // browser's debugging banner. Only trust a saved resolution once it was saved by this version.
      if (res.shotPrefs.v === 2 && res.shotPrefs.scale !== undefined) state.scale = String(res.shotPrefs.scale);
      if (res.shotPrefs.format) state.format = res.shotPrefs.format;
    }
    updateSettingsUI();
    applyDockPosition();
  }).catch(() => {
    updateSettingsUI();
    applyDockPosition();
  });

  // Settings popover toggle
  btnSettings.onclick = (e) => {
    e.stopPropagation();
    const isOpen = popover.classList.toggle('open');
    if (currentDock === 'bottom') {
      popover.classList.add('dock-bottom');
    } else {
      popover.classList.remove('dock-bottom');
    }
  };

  shadow.querySelectorAll('#group-scale .h2d-seg-btn').forEach(b => {
    b.onclick = (e) => {
      e.stopPropagation();
      state.scale = b.dataset.v;
      updateSettingsUI();
      api.storage.local.set({ shotPrefs: state });
    };
  });

  shadow.querySelectorAll('#group-format .h2d-seg-btn').forEach(b => {
    b.onclick = (e) => {
      e.stopPropagation();
      state.format = b.dataset.v;
      updateSettingsUI();
      api.storage.local.set({ shotPrefs: state });
    };
  });

  // View state switcher (busy, selecting, actions)
  function showView(kind, message = '') {
    if (kind === 'actions') {
      viewActions.style.display = 'flex';
      viewStatus.style.display = 'none';
    } else if (kind === 'busy') {
      viewActions.style.display = 'none';
      viewStatus.style.display = 'flex';
      statusIcon.innerHTML = '';
      statusIcon.appendChild(createSvg('spinner', g.brand, true));
      statusText.textContent = message || 'Capturing...';
      $('#status-div').style.display = 'none';
      $('#status-cancel-wrap').style.display = 'none';
    } else if (kind === 'selecting') {
      viewActions.style.display = 'none';
      viewStatus.style.display = 'flex';
      statusIcon.innerHTML = '';
      statusIcon.appendChild(createSvg('pick', g.brand));
      statusText.textContent = 'Drag to select area';
      $('#status-div').style.display = 'inline-block';
      $('#status-cancel-wrap').style.display = 'inline-block';
    }
  }

  // Clean up all window listeners and observers when toolbar is closed or removed externally
  let cleanedUp = false;
  let removalObserver = null;
  const onResize = () => {
    if (!isDragging) applyDockPosition();
  };
  function cleanup() {
    if (cleanedUp) return;
    cleanedUp = true;
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('mousedown', onDocClick, true);
    window.removeEventListener('resize', onResize);
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
    removalObserver?.disconnect();
    removalObserver = null;
  }

  // Close toolbar with fade animation
  const closeToolbar = () => {
    cleanup();
    toolbar.style.animation = `fade ${g.durationFadeMs}ms ease-out forwards`;
    setTimeout(() => host.remove(), g.durationFadeMs);
  };

  $('#btn-close').onclick = closeToolbar;
  $('#btn-status-cancel').onclick = () => {
    showView('actions');
  };

  // Actions
  function triggerCapture(mode) {
    popover.classList.remove('open');
    showView('busy', mode === 'full' ? 'Capturing full page...' : 'Capturing...');

    // Small delay to allow morph animation, then hide toolbar before screenshot capture
    setTimeout(() => {
      host.style.display = 'none';
      api.runtime.sendMessage({
        type: 'capture',
        mode,
        scale: Number(state.scale),
        format: state.format
      }).catch(err => {
        host.style.removeProperty('display');
        showView('actions');
        console.error('Screenshot: could not reach the extension background', err);
      });
    }, 120);
  }

  $('#btn-area').onclick = () => {
    popover.classList.remove('open');
    showView('selecting');
    // Hide toolbar immediately so selection area covers entire page cleanly
    host.style.display = 'none';
    api.runtime.sendMessage({
      type: 'capture',
      mode: 'area',
      scale: Number(state.scale),
      format: state.format
    }).catch(err => {
      host.style.removeProperty('display');
      showView('actions');
      console.error('Screenshot: could not reach the extension background', err);
    });
  };

  $('#btn-visible').onclick = () => triggerCapture('visible');
  $('#btn-full').onclick = () => triggerCapture('full');

  // Keydown handling
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (popover.classList.contains('open')) {
        popover.classList.remove('open');
        e.stopPropagation();
      } else if (viewStatus.style.display === 'flex') {
        showView('actions');
        e.stopPropagation();
      } else {
        closeToolbar();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown, true);

  const onDocClick = (e) => {
    if (popover.classList.contains('open') && !e.composedPath().includes(wrapper)) {
      popover.classList.remove('open');
    }
  };
  window.addEventListener('mousedown', onDocClick, true);

  // Drag anywhere; on release the bar springs to the top or bottom edge (whichever half it was dropped in)
  let isDragging = false;
  let dragStartX = 0, dragStartY = 0;
  let startLeft = 0, startTop = 0;
  let currentX = 0, currentY = 0;
  let barW = 0, barH = 0;

  function getDockY(dock) {
    return dock === 'top' ? TOP_DOCK_Y : Math.max(TOP_DOCK_Y, window.innerHeight - barHeightNow() - BOTTOM_MARGIN);
  }

  function barHeightNow() {
    return wrapper.getBoundingClientRect().height || 40;
  }

  function applyDockPosition() {
    wrapper.style.left = '50%';
    wrapper.style.transform = 'translateX(-50%)';
    if (currentDock === 'top') {
      wrapper.style.top = `${TOP_DOCK_Y}px`;
      wrapper.style.bottom = 'auto';
    } else {
      wrapper.style.top = 'auto';
      wrapper.style.bottom = `${BOTTOM_MARGIN}px`;
    }
  }

  // Spring both axes: Y to the chosen edge, X back to the horizontal centre.
  function animateToDock(targetY, startYPos, startXPos) {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    const targetX = window.innerWidth / 2;
    let curY = startYPos, velY = 0;
    let curX = startXPos, velX = 0;
    let lastT = performance.now();

    const spring = (cur, vel, target, dt) => {
      const force = -SPRING_K * (cur - target) - SPRING_DAMP * vel;
      vel += force * dt;
      return [cur + vel * dt, vel];
    };

    const step = (now) => {
      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;
      [curY, velY] = spring(curY, velY, targetY, dt);
      [curX, velX] = spring(curX, velX, targetX, dt);

      wrapper.style.left = `${curX}px`;
      wrapper.style.top = `${curY}px`;
      wrapper.style.bottom = 'auto';

      const settled = Math.abs(curY - targetY) < 0.5 && Math.abs(velY) < 10 &&
                      Math.abs(curX - targetX) < 0.5 && Math.abs(velX) < 10;
      if (settled) {
        applyDockPosition();
        animationFrame = null;
      } else {
        animationFrame = requestAnimationFrame(step);
      }
    };
    animationFrame = requestAnimationFrame(step);
  }

  const brandHandle = $('#brand-handle');
  brandHandle.style.touchAction = 'none';

  brandHandle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    isDragging = true;
    popover.classList.remove('open');
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    const rect = wrapper.getBoundingClientRect();
    barW = rect.width;
    barH = rect.height;
    startLeft = rect.left + rect.width / 2;   // wrapper.left is the horizontal centre (translateX(-50%))
    startTop = rect.top;
    currentX = startLeft;
    currentY = startTop;

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    wrapper.style.left = `${currentX}px`;
    wrapper.style.top = `${currentY}px`;
    wrapper.style.bottom = 'auto';
    wrapper.style.transform = 'translateX(-50%)';
    wrapper.style.transition = 'none';

    // Pointer capture keeps the drag alive over iframes and outside the window edges
    try { brandHandle.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });

  brandHandle.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const margin = 8;
    const minX = Math.min(barW / 2 + margin, window.innerWidth / 2);
    const maxX = Math.max(window.innerWidth - barW / 2 - margin, window.innerWidth / 2);
    currentX = Math.max(minX, Math.min(maxX, startLeft + (e.clientX - dragStartX)));
    currentY = Math.max(0, Math.min(window.innerHeight - barH, startTop + (e.clientY - dragStartY)));
    wrapper.style.left = `${currentX}px`;
    wrapper.style.top = `${currentY}px`;
  });

  function onDragEnd(e) {
    if (!isDragging) return;
    isDragging = false;
    try { brandHandle.releasePointerCapture(e.pointerId); } catch {}

    // Upper half of the screen -> top edge, lower half -> bottom edge (judged by the bar's centre)
    currentDock = (currentY + barH / 2) < window.innerHeight / 2 ? 'top' : 'bottom';
    animateToDock(getDockY(currentDock), currentY, currentX);
  }
  brandHandle.addEventListener('pointerup', onDragEnd);
  brandHandle.addEventListener('pointercancel', onDragEnd);

  window.addEventListener('resize', onResize);

  removalObserver = new MutationObserver(() => {
    if (!host.isConnected) cleanup();
  });
  removalObserver.observe(document.documentElement, { childList: true });

  // Background asks the toolbar to leave the 'Capturing...' view (after a failure or a cancelled selection)
  host.addEventListener('screenshot-ex-reset', () => showView('actions'));

  // Always start docked at the bottom
  applyDockPosition();
})();
