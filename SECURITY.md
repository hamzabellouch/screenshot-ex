# Security Policy

## Supported Versions

The following versions of **Screenshot Ex** are currently supported with security and stability updates.

| Version | Supported |
| -------- | --------- |
| 1.0.x (latest release) | ✅ |
| < 1.0.0 | ❌ |

---

## Reporting a Vulnerability

If you discover a security vulnerability, privacy issue, or behavior that could negatively impact users or the extension, please report it responsibly.

### Before Reporting

Please ensure that:

- The issue is reproducible.
- You are using the latest supported version of **Screenshot Ex**.
- The issue is not caused by modified builds, unsupported browser forks, or conflicting third-party extensions.

### How to Report

You can report vulnerabilities through:

- **GitHub Issues:** [hamzabellouch/screenshot-ex/issues](https://github.com/hamzabellouch/screenshot-ex/issues) (for general non-sensitive bugs or security queries)
- **Email Contact:** `hamzabellouchcontact@gmail.com` (for sensitive vulnerabilities, security disclosures, or exploit details)

When submitting a report, please include:

- Browser name and version (e.g., Chrome 130, Firefox 132, Edge 130)
- Operating system and version (e.g., Windows 11, macOS Sequoia, Ubuntu 24.04)
- **Screenshot Ex** version (e.g., v1.0.0)
- Steps to reproduce the issue
- Target webpage URL where the issue occurred (if applicable)
- Screenshots, logs, or console error messages (if available)
- A clear description of the potential security impact

### Response Policy

Security reports are reviewed as quickly as possible.

If a report is confirmed:

- The vulnerability will be investigated and patched promptly.
- A fix will be included in the next update release.
- Credit may be given to the reporter upon request.

If a report cannot be reproduced, lacks sufficient information, or is determined not to be a security issue, it will be closed with a clear explanation.

---

## Security & Architecture Notes

**Screenshot Ex** runs locally within your browser and is designed with strict security principles:

- **Local Client-Side Execution:** All script logic runs locally using Manifest V3 service workers (Chromium) and event-based background scripts (Firefox). No remote code execution (`eval`, external script injection, or remote CDN loading) is used, fully complying with modern browser extension store security standards.
- **Isolated Shadow DOM Architecture:** Both the floating toolbar (`screenshot-ex-toolbar-host`) and the preview card (`hires-shot-host`) are encapsulated inside custom Shadow DOM host elements. This encapsulates component styling, prevents CSS bleeding, and insulates the extension interface from malicious or conflicting page scripts.
- **Scoped DevTools Protocol Usage:** In Chromium, the `debugger` API is used exclusively to control viewport emulation and call `Page.captureScreenshot`. The debugging target is attached on demand and detached immediately after the screenshot data is captured, with zero monitoring of user network traffic, cookies, or credentials.
- **CSP-Resilient Canvas Graphics:** Icons and preview thumbnails are rendered directly to HTML5 canvas elements via `createImageBitmap`, ensuring that strict page Content Security Policies (`img-src`, `connect-src`) cannot break extension graphics or trigger CSP violation alerts.
- **Pure In-Memory PDF Compilation:** Standalone PDF generation is implemented in pure JavaScript with strict byte-level stream construction, avoiding complex or vulnerable third-party parsing dependencies.
- **Secure Local State Storage:** `chrome.storage.local` is used exclusively to persist display preferences (scale, output format). No sensitive user credentials or browsing histories are recorded.
- **Zero Background Telemetry:** The extension contains zero tracking SDKs, analytics beacons, telemetry collectors, or background network calls.

Users are encouraged to:

- Keep **Screenshot Ex** updated to the latest release.
- Install the extension only from the official repository ([hamzabellouch/screenshot-ex](https://github.com/hamzabellouch/screenshot-ex)) or verified store listings.
- Avoid installing modified, repackaged, or unofficial third-party builds.
- Report any unexpected behavior that could affect security or privacy.

Security and user privacy are foundational priorities for this project.
