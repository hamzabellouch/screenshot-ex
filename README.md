# Screenshot Ex

A modern, lightweight, and high-performance browser extension that captures pixel-perfect screenshots of selected areas, the visible viewport, or entire scrollable webpages at up to 4× resolution—featuring a sleek draggable pill toolbar inspired by Figma's design system, instant keyboard shortcut (`Alt+Shift+S`), DevTools-powered native rendering without upscaling blur, client-side PDF export, smart sticky element suppression, and a non-intrusive floating preview card with instant download and clipboard copy.

<img width="2752" height="1536" alt="Screenshot Ex" src="https://github.com/user-attachments/assets/ba6ab128-0c13-4071-a967-5ddcb9f8fa1f" />

Compatible with all major browsers: **Chrome, Brave, Edge, Opera, Vivaldi (Chromium-based)** and **Mozilla Firefox (and Zen Browser / LibreWolf)**.



### <a name="Features"></a> ⭐ Features

- **Three Versatile Capture Modes:**
  - **Selected Area:** Interactive drag-to-select crosshair overlay with live boundary box, coordinates, and instant `Esc` cancellation.
  - **Visible Area:** One-click instant capture of the current viewport.
  - **Full Page:** Intelligent full-page scrolling capture that primes lazy-loaded images, hides fixed/sticky headers during scrolling to avoid repeating headers across slices, and stitches seamless full-length captures.
- **Up to 4× High-Resolution & Native Rendering:**
  - **True Native Rendering (DevTools Protocol in Chromium):** Uses the Chrome DevTools Protocol (`Page.captureScreenshot` with `Emulation.setDeviceMetricsOverride`) to re-rasterize vectors, typography, and web layouts at the exact requested scale factor (1×, 2×, 3×, 4×)—not artificial canvas upscaling.
  - **Native Mode (0×):** Captures at the screen's own pixel density (`devicePixelRatio`) without attaching the debugger—completely eliminating the browser's "started debugging" warning banner.
  - **Firefox High-DPI Engine:** Utilizes Firefox's native `browser.tabs.captureTab` with scale and clip rectangle parameters.
  - **GPU & Memory Protection:** Smart scale clamping (`clampScale`) against GPU texture limits (16,384px in Chromium, 32,000px in Firefox) and canvas pixel budgets to guarantee reliable captures without memory crashes.
- **Figma-Inspired Draggable Pill Toolbar:**
  - **Sleek Floating Interface:** Built using Figma's exact design tokens, dark palette (`#2c2c2c`), typography, and iconography.
  - **Physics-Based Dragging & Docking:** Drag the brand handle freely across the screen with smooth spring physics snapping to top and bottom dock positions.
  - **Shadow DOM Encapsulation:** Injected into an isolated Shadow DOM container (`screenshot-ex-toolbar-host`), ensuring complete style isolation from host webpages with zero CSS bleed.
  - **Quick Actions & Settings Popover:** Instant buttons for Area, Visible, Full Page, and a settings popover to configure resolution and format on the fly.
- **Non-Intrusive Floating Preview Card:**
  - **Corner Preview Dialog:** Pinned to the top-right corner inside isolated Shadow DOM (`hires-shot-host`), allowing you to continue interacting with the page without a blocking modal backdrop.
  - **Direct HTML5 Canvas Thumbnail:** Rendered safely via `createImageBitmap` directly on canvas, bypassing strict host Content Security Policies (`img-src`).
  - **One-Click Download:** Saves clean filenames formatted with the active domain, mode, scale, and timestamp (e.g. `github.com_full_2x_2026-11-04T16-30-00.png`).
  - **Copy to Clipboard:** Copies lossless PNG images directly to the system clipboard via `navigator.clipboard.write()` for instant pasting into Slack, Figma, Notion, or Discord.
  - **Full-Size Inspection:** Click the thumbnail to open the full-resolution capture in a new tab.
- **Multiple Export Formats (PNG, JPEG, PDF):**
  - **PNG:** Lossless format preserving crisp typography, UI lines, and transparent details.
  - **JPEG:** High-quality 95% compression for compact file sizes.
  - **Standalone PDF Export:** Embedded one-page PDF-1.4 generation executed entirely in pure JavaScript without external libraries, calibrated to true CSS points (96 DPI) for crystal-clear printing and zooming.
- **Dual Browser Architecture (MV3):**
  - **Chromium:** Manifest V3 background service worker, `chrome.debugger` API, `activeTab`, and `chrome.scripting`.
  - **Mozilla Firefox:** Manifest V3 background script, `browser.tabs.captureTab`, `host_permissions: ["<all_urls>"]`, and Gecko ID configuration.
- **100% Local & Zero External Dependencies:**
  - Operates completely client-side in browser memory with zero tracking, telemetry, data collection, analytics, or remote server communications.



### <a name="RepositoryStructure"></a> 📁 Repository Structure

```text

├── chromium/          # Extension build directory for Chrome, Brave, Edge, Opera, Vivaldi, Arc
│   ├── background.js  # Service worker handling DevTools capture, stitching, PDF export, and messaging
│   ├── manifest.json  # Chromium Manifest V3 configuration (with debugger & activeTab permissions)
│   ├── toolbar.js     # Draggable pill toolbar, Shadow DOM injection, and Figma-style UI
│   ├── icons/         # Extension toolbar and store icons (16px, 32px, 48px, 128px)
│   │   ├── icon16.png
│   │   ├── icon32.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── popup/         # Extension action popup menu
│       ├── popup.css
│       ├── popup.html
│       └── popup.js
│
├── firefox/           # Extension build directory for Mozilla Firefox, Zen Browser, LibreWolf
│   ├── background.js  # Background script handling captureTab, stitching, PDF export, and messaging
│   ├── manifest.json  # Firefox Manifest V3 configuration (with Gecko ID & host_permissions)
│   ├── toolbar.js     # Draggable pill toolbar, Shadow DOM injection, and Figma-style UI
│   ├── icons/         # Extension toolbar and store icons (16px, 32px, 48px, 128px)
│   │   ├── icon16.png
│   │   ├── icon32.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── popup/         # Extension action popup menu
│       ├── popup.css
│       ├── popup.html
│       └── popup.js
│
├── .gitignore         # Prevents tracking of OS metadata, archives, and temporary files
├── LICENSE            # Apache License 2.0
├── PRIVACY_POLICY.md  # Privacy policy and local data handling guidelines (English & Arabic)
├── README.md          # Project documentation and setup guide
└── SECURITY.md        # Security policy and vulnerability disclosure guide

```



### <a name="InstallationUsage"></a> ⚙️ Installation & Usage

### <a name="ForChromiumBasedBrowsers"></a> 🌐 For Chromium-Based Browsers (Chrome, Brave, Edge, Opera, Vivaldi)

1. Open your Chromium-based browser and navigate to:
   - **Google Chrome / Brave / Opera:** `chrome://extensions/`
   - **Microsoft Edge:** `edge://extensions/`

2. Enable **Developer mode** (toggle located in the top-right corner).

3. Click **Load unpacked**.

4. Select the `chromium` directory:

```text
chromium/
├── background.js
├── manifest.json
├── toolbar.js
├── icons/
└── popup/
```

5. The extension will be installed and ready to use in your browser.

### <a name="ForMozillaFirefox"></a> 🦊 For Mozilla Firefox (and Zen Browser / LibreWolf)

1. Open **Mozilla Firefox** and navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select the `manifest.json` file inside the `firefox` folder:

```text
firefox/
└── manifest.json
```

4. The extension is now loaded as a temporary add-on.

> [!NOTE]
> For permanent installation in Firefox, the extension can be packaged and signed through [addons.mozilla.org](https://addons.mozilla.org) (e.g. submitted as a self-distributed/unlisted add-on to generate a signed `.xpi`).



### <a name="HowToUse"></a> 🖱️ How to Use

1. **Launching the Toolbar:**
   - Press **`Alt+Shift+S`** on your keyboard on any webpage to immediately toggle the floating toolbar.
   - Or click the **Screenshot Ex** icon in your browser toolbar or extension action menu.
2. **Selecting a Capture Mode:**
   - Click **Selected area**: Drag your cursor to outline any rectangle on the page. Release to capture (press `Esc` to cancel).
   - Click **Visible area**: Instantly captures the currently visible portion of the webpage.
   - Click **Full page**: Automatically scrolls and captures the complete webpage from header to footer, suppressing repetitive sticky elements.
3. **Configuring Resolution & Format:**
   - Click the **Settings (Sliders)** button on the toolbar or open the popup menu.
   - **Resolution:** Choose `Native` (screen DPR without browser debugging banner), `1×`, `2×`, `3×`, or `4×` (ultra-sharp print/design quality).
   - **Format:** Choose `PNG` (lossless), `JPEG` (compact), or `PDF` (vector-aligned one-page document).
4. **Positioning the Toolbar:**
   - Grab the brand handle on the left of the toolbar to drag it anywhere. It will smoothly snap to the top or bottom of your viewport.
   - Press **`Esc`** or click the **`✕`** close button to hide the toolbar.
5. **Managing the Captured Screenshot:**
   - Once capture completes, a floating preview card appears in the top-right corner.
   - Click **Download** to save the screenshot file to your default downloads folder.
   - Click **Copy** to copy the image directly to your clipboard for instant pasting into apps.
   - Click the **thumbnail** to view the full-resolution image or PDF in a new browser tab.
   - Click **`✕`** or press **`Esc`** while focused to dismiss the preview card.



### <a name="Privacy & Safety"></a> 🛡️ Privacy & Safety

- **Strict Local Processing:** All screenshot capturing, cropping, scaling, stitching, and PDF generation occur strictly within your browser's local memory. No images, page contents, URLs, or browsing histories are ever captured, logged, or sent to external servers.
- **Shadow DOM Encapsulation:** Both the floating toolbar (`screenshot-ex-toolbar-host`) and the preview card (`hires-shot-host`) reside in isolated Shadow DOM trees, preventing conflicts with host page stylesheets and protecting webpage integrity.
- **CSP-Resilient Design:** Icons and preview thumbnails are drawn directly onto HTML5 `<canvas>` elements via `createImageBitmap`, ensuring consistent rendering even on websites with strict `img-src` Content Security Policies.

> [!NOTE]
> When capturing at 1× to 4× scale in Chromium browsers, Chrome temporarily attaches the DevTools protocol to re-rasterize vectors and typography at higher DPI, which briefly displays a standard browser notice ("Screenshot Ex started debugging this browser"). To capture without any notice banner, select the **Native** resolution mode in Settings.



### <a name="Copyright©2026"></a> Copyright © 2026

Thank you for engaging with us. For inquiries or collaboration, please contact:  
hamzabellouchcontact@gmail.com

Stay connected and follow us on:  
[WhatsApp](https://whatsapp.com/channel/0029Vb7MArw0LKZMpjjqOk2P) | [Facebook](https://facebook.com/hamzabellouch1) | [Instagram](https://instagram.com/hamzabellouch0) | [Twitter](https://twitter.com/hamzabellouch0) | [Telegram](https://t.me/hammzabellouch) | [LinkedIn](https://www.linkedin.com/in/hamzabellouch)
