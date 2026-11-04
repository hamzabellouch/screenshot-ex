# Privacy Policy - Screenshot Ex

Last Updated: November 04, 2026


### 0. Rule 0: Disclaimer on Modified Builds, External Packages & Unofficial Forks:

- **Original Source Integrity:** This privacy policy, safety guarantees, and security features apply strictly and exclusively to the official, unmodified extension binaries and source code distributed directly through this official repository ([hamzabellouch/screenshot-ex](https://github.com/hamzabellouch/screenshot-ex)) and its verified official releases.
- **Zero Liability for Modified / External Builds:** We (the publisher and maintainer) assume **no responsibility or liability whatsoever** for any modified extensions, third-party forks, repackaged `.crx` / `.xpi` / `.zip` archives, unofficial distribution channels, or altered projects not originating directly from this official repository. Any installation or use of modified, tampered, or third-party builds is entirely at your own risk, and the publisher assumes no responsibility for any consequences, damages, security compromises, or data breaches that may occur.


### 1. Executive Summary & Overview:

Screenshot Ex is a modern, lightweight, and high-performance browser extension designed to capture pixel-perfect screenshots of selected areas, the visible viewport, or entire scrollable webpages at up to 4× resolution—featuring a draggable floating pill toolbar inspired by Figma's design tokens, instant keyboard shortcut (`Alt+Shift+S`), DevTools-powered native rendering, client-side PDF export, smart sticky header suppression, and a non-intrusive floating preview card with instant download and clipboard copy.

#### Core Privacy Commitment:
Screenshot Ex operates **100% locally on your device**. We do **not** collect, store, transmit, share, or sell any personal data, captured images, URLs, webpage contents, browsing history, device identifiers, or IP addresses to external servers, analytics providers, or third parties.


### 2. Information Processed On-Device:

To deliver its core screenshot capture, high-resolution rendering, and export capabilities, Screenshot Ex processes operations **strictly locally within your browser**:

- **On-Demand Screenshot Capture:** When you initiate a capture (via the floating toolbar or action menu), the extension processes the visible viewport, selected bounding box, or full webpage strictly in local client memory. Captured image buffers are never uploaded, logged, or exposed to external services.
- **DevTools Protocol & High-DPI Re-Rasterization (Chromium):** For scaled captures (1× to 4×), the extension communicates locally with the Chrome DevTools Protocol (`Page.captureScreenshot` and `Emulation.setDeviceMetricsOverride`) to re-rasterize vectors and text at true hardware resolution. The debugging session is immediately detached once the screenshot is acquired.
- **Local OffscreenCanvas Stitching & Sticky Suppression:** Full-page captures temporarily suppress fixed and sticky elements to prevent repeating headers across scroll slices, stitching tiles together purely inside an in-memory `OffscreenCanvas`.
- **Pure Client-Side PDF Generation:** When exporting to PDF, the extension constructs a standard one-page PDF-1.4 binary entirely in local JavaScript code, embedding the captured JPEG with CSS-point calibration without using third-party remote compilers or libraries.
- **Local Preferences Storage:** User choices (such as preferred resolution scale and file format) are saved strictly on your device via `chrome.storage.local`. No settings or history are synced to remote databases or cloud servers.
- **Immediate Garbage Collection:** All modal elements, canvas bitmaps, and temporary object URLs are automatically released from memory when dismissed or closed.
- **No Browsing Tracking:** The extension never monitors, records, logs, or profiles your browsing activity, visited URLs, or interaction habits.


### 3. Permissions Used & Their Purposes:

Screenshot Ex adheres to the principle of least privilege and requests only the minimal permissions required for operation:

**A. Active Tab (`activeTab`)**
- **Purpose:** Grants temporary permission to access the current active tab when you explicitly activate the extension (via click or `Alt+Shift+S`) to measure document dimensions and capture the screen.

**B. Scripting (`scripting`)**
- **Purpose:** Injects the draggable toolbar (`toolbar.js`) and self-contained helper functions (area selection overlay, scroll coordination, and preview card) into the page strictly upon user invocation.

**C. Storage (`storage`)**
- **Purpose:** Saves your preferred resolution scale (Native, 1×, 2×, 3×, 4×) and export format (PNG, JPEG, PDF) locally on your device.

**D. Debugger (`debugger` - Chromium only)**
- **Purpose:** Connects to the local Chrome DevTools Protocol to enable authentic 1×–4× high-resolution rendering without canvas blurring. It is never used to monitor network requests or inspect user credentials.

**E. Host Permissions (`<all_urls>` - Firefox only)**
- **Purpose:** Required by Mozilla Firefox Manifest V3 to execute `browser.tabs.captureTab` across arbitrary website origins.

**F. Browser Specific Settings (Firefox Gecko ID: `screenshot@tkno`)**
- **Purpose:** Required by Mozilla Firefox for extension identification, Manifest V3 compliance, and temporary/signed add-on installation.


### 4. Safety & Content Handling Policy:

Screenshot Ex complies strictly with modern browser extension security standards:

- **Strict Local Isolation:** The extension executes exclusively within the local browser runtime. No remote scripts (`eval`, remote script injection, or external CDN dependencies) are ever loaded or executed.
- **Isolated Shadow DOM Architecture:** Both the floating pill toolbar (`screenshot-ex-toolbar-host`) and the preview card (`hires-shot-host`) are encapsulated within closed-boundary Shadow DOM trees, completely shielding them from host webpage styles and preventing style leakage into the host site.
- **CSP-Resilient Design:** Icons and preview thumbnails are drawn directly onto HTML5 `<canvas>` elements via `createImageBitmap`, ensuring consistent rendering even on websites with strict `img-src` Content Security Policies.
- **Zero Data Exfiltration:** The extension possesses no background API endpoints, telemetry servers, or outbound network channels.


### 5. Data Sharing, Analytics & Advertising:

- **No Data Sharing:** Zero user data, screenshots, or browsing information leaves your browser.
- **No Third-Party Analytics / Telemetry:** Screenshot Ex contains no tracking SDKs, Google Analytics, telemetry beacons, or behavioral monitoring tools.
- **No Advertisements:** Screenshot Ex does not inject, display, or monetize advertisements of any kind.


### 6. Data Retention & Lifecycle:

- **Zero Data Retention:** Because Screenshot Ex does not collect or log personal data or browsing activity, there is no user data retained on any external server or database.
- **Immediate In-Memory Cleanup:** Image buffers, canvas contexts, and DOM nodes are immediately destroyed and garbage collected when the preview card or toolbar is closed.
- **Complete Removal:** Uninstalling or disabling Screenshot Ex instantly ceases all script execution and removes all extension files and local settings.


### 7. Managing Permissions & User Rights:

You maintain full control over Screenshot Ex. You may clear local data, disable, or remove the extension at any time via your browser settings:

- **Chromium Browsers (Chrome, Edge, Brave, Opera, Vivaldi):** Navigate to `chrome://extensions/` (or `edge://extensions/`), locate **Screenshot Ex**, and toggle it off or click **Remove**.
- **Mozilla Firefox:** Navigate to `about:addons` > **Extensions**, locate **Screenshot Ex**, and choose **Disable** or **Remove**.


### 8. Contact & Support:

If you have any questions, suggestions, or concerns regarding this Privacy Policy or the security of Screenshot Ex, please contact:  
**Email:** hamzabellouchcontact@gmail.com  
**GitHub:** [https://github.com/hamzabellouch/screenshot-ex](https://github.com/hamzabellouch/screenshot-ex)


-------------------------------------------



# سياسة الخصوصية - Screenshot Ex

آخر تحديث: ٠٤ نوفمبر ٢٠٢٦


### ٠. القاعدة رقم ٠: إخلاء المسؤولية عن الإضافات المعدلة والحزم الخارجية والمشاريع المشتقة:

* **سلامة المصدر الأصلي:** تنطبق سياسة الخصوصية، وضمانات الأمان، والميزات المذكورة في هذه الوثيقة حصرياً وصراحةً على الإصدارات الرسمية غير المعدلة من الإضافة والشفرة المصدرية المنشورة مباشرة عبر هذا المستودع الأصلي المعتمد ([hamzabellouch/screenshot-ex](https://github.com/hamzabellouch/screenshot-ex)) وصفحة إصداراته الرسمية فقط.
* **عدم تحمل المسؤولية عن النسخ المعدلة أو الخارجية:** نحن (الناشر والمطور) **لا نتحمل أي مسؤولية قانونية أو أمنية أو تقنية** عن تثبيت أو استخدام أي إضافات معدلة، أو حزم خارجية (`.crx` / `.xpi` / `.zip`)، أو نسخ مُعاد تجميعها، أو مشاريع مشتقة ومعدلة لا تنتمي لهذا المستودع الأصلي. كل ما ينتج عن استخدام أو تثبيت نسخ خارجية أو معدلة (من فقدان بيانات، أو ثغرات أمنية، أو برمجيات خبيثة، أو أي أضرار ناجمة) يقع بالكامل على عاتق المستخدم وحده دون أدنى مسؤولية على الناشر.


### ١. الملخص التنفيذي والنظرة العامة:

إضافة Screenshot Ex هي إضافة متصفح حديثة وعالية الأداء، صُممت لالتقاط لقطات شاشة فائقة الدقة لمنطقة محددة، أو الجزء المرئي من الصفحة، أو كامل الصفحة الطويلة القابلة للتمرير بدقة تصل إلى 4×—مع شريط أدوات عائم وقابل للسحب مستوحى من نظام تصميم Figma، واختصار سريع للوحة المفاتيح (`Alt+Shift+S`)، وتصيير حقيقي عالي الدقة عبر بروتوكول DevTools دون تشويش التكبير الاصطناعي، وتصدير مباشر لملفات PDF محلياً، وإخفاء ذكي للعناصر الثابتة أثناء التمرير، وبطاقة معاينة عائمة تتيح التنزيل الفوري والنسخ إلى الحافظة.

#### الالتزام الأساسي بالخصوصية:
تعمل إضافة Screenshot Ex **بنسبة ١٠٠٪ محلياً داخل متصفحك**. نحن **لا نجمع**، ولا نخزن، ولا ننقل، ولا نشارك، ولا نبيع أي بيانات شخصية، أو لقطات شاشة، أو روابط صفحات، أو سجل تصفح، أو معرفات أجهزة، أو عناوين IP إلى أي خوادم تحليلات خارجية أو أطراف ثالثة.


### ٢. المعلومات والعمليات التي تتم معالجتها محلياً:

لأداء وظائفها الأساسية في التقاط الشاشة بدقة فائقة وتصديرها، تقوم إضافة Screenshot Ex بالعمليات التالية **محلياً وحصرياً داخل متصفحك**:

* **التقاط لقطات الشاشة عند الطلب:** عند تفعيل الالتقاط عبر شريط الأدوات أو قائمة الإضافة، تتم معالجة الإطار المرئي، أو المنطقة المحددة، أو كامل الصفحة داخل الذاكرة المحلية للجهاز فقط، دون رفع أو إرسال أي صورة إلى خوادم خارجية.
* **إعادة تصيير الصفحة بدقة عالية عبر DevTools (كروميوم):** عند اختيار دقة مضاعفة (من 1× إلى 4×)، تتواصل الإضافة محلياً مع بروتوكول Chrome DevTools لإعادة تصيير المتجهات والنصوص بدقة شاشة حقيقية، ثم يتم فصل جلسة الفحص فور اكتمال اللقطة.
* **دمج أجزاء الصفحة وإخفاء العناصر الثابتة محلياً:** في لقطة الصفحة الكاملة، يتم إخفاء الترويسات الثابتة مؤقتاً لضمان عدم تكرارها بين الشرائح، ويتم تجميع ولصق الشرائح داخل عنصر `OffscreenCanvas` في الذاكرة المحلية.
* **توليد ملفات PDF بالكامل من جانب العميل:** عند اختيار صيغة PDF، تقوم الإضافة بإنشاء ملف PDF-1.4 قياسي ذي صفحة واحدة عبر كود جافاسكريبت محلي بالكامل يدمج الصورة بدقة النقاط المطابقة لقياسات CSS دون أي استعانة بمكتبات أو خوادم طرف ثالث.
* **تخزين التفضيلات محلياً فقط:** يتم حفظ خيارات المستخدم (مثل الدقة المختارة وصيغة الملف) محلياً في `chrome.storage.local`. لا يتم إرسال أي إعدادات لخوادم سحابية.
* **تفريغ الذاكرة فورياً:** يتم إفراغ وتدمير عناصر المعاينة ومصفوفات الصور وروابط الكائنات المؤقتة من الذاكرة فور إغلاق بطاقة المعاينة أو شريط الأدوات.
* **عدم تتبع نشاط التصفح:** الإضافة لا ترصد، ولا تسجل، ولا تحلل المواقع التي تزورها أو سلوك تصفحك.


### ٣. الأذونات المستخدمة وأغراضها:

تلتزم Screenshot Ex بمبدأ الحد الأدنى من الصلاحيات ولا تطلب إلا الأذونات الضرورية لعملها:

**أ. التبويب النشط (`activeTab`)**
* **الغرض:** الحصول على إذن مؤقت للوصول إلى التبويب الحالي النشط عند تفعيل الإضافة صراحةً (بالنقر أو بالاختصار `Alt+Shift+S`) لقياس أبعاد الصفحة والتقاط الشاشة.

**ب. السكربتات البرمجية (`scripting`)**
* **الغرض:** حقن شريط الأدوات (`toolbar.js`) والوظائف المساعدة (تحديد المنطقة، تمرير الصفحة وتجميعها، وعرض بطاقة المعاينة) عند طلب المستخدم فقط.

**ج. التخزين المحلي (`storage`)**
* **الغرض:** حفظ تفضيلات الدقة (Native، 1×، 2×، 3×، 4×) وصيغة التصدير (PNG، JPEG، PDF) محلياً على جهازك.

**د. مصحح الأخطاء (`debugger` - كروميوم فقط)**
* **الغرض:** الاتصال ببروتوكول Chrome DevTools المحلي لتفعيل التصيير الحقيقي بدقة 1× إلى 4× دون تشويش. لا يُستخدم إطلاقاً لمراقبة الشبكة أو فحص بيانات المستخدم.

**هـ. أذونات النطاقات المضيفة (`<all_urls>` - فايرفوكس فقط)**
* **الغرض:** مطلوب في فايرفوكس لتنفيذ واجهة `browser.tabs.captureTab` عبر مواقع الويب المختلفة.

**و. إعدادات فايرفوكس الخاصة (Gecko ID: `screenshot@tkno`)**
* **الغرض:** مطلوب من قبل متصفح Mozilla Firefox لتعريف الإضافة وضمان توافقيتها مع مواصفات Manifest V3.


### ٤. سياسة الأمان والتعامل مع المحتوى:

تلتزم إضافة Screenshot Ex بالمعايير الصارمة لأمان المتصفحات:

* **العزل المحلي التام:** تعمل الإضافة حصرياً داخل بيئة المتصفح المحلية. لا يتم تنزيل أو تنفيذ أي سكربتات أو أكواد برمجية خارجية (`eval` أو روابط CDN خارجية).
* **عزل كامل عبر Shadow DOM:** شريط الأدوات العائم (`screenshot-ex-toolbar-host`) وبطاقة المعاينة (`hires-shot-host`) محاطان بأشجار Shadow DOM مغلقة، مما يمنع تعارض أنماط CSS أو سكربتات صفحة الويب الأصلية مع الإضافة والعكس.
* **تصميم متوافق مع سياسات أمان المحتوى الصارمة (CSP):** يتم رسم الأيقونات ومعاينة اللقطات مباشرة على عناصر `<canvas>` عبر `createImageBitmap`، مما يضمن عملها حتى على المواقع التي تفرض قيوداً مشددة على `img-src`.
* **انعدام تسريب البيانات:** لا تحتوي الإضافة على أي خوادم أو قنوات اتصال خارجية، ولا تقوم بأي طلبات HTTP/HTTPS لخوادم طرف ثالث.


### ٥. مشاركة البيانات والتحليلات والإعلانات:

* **عدم مشاركة البيانات:** لا تغادر أي صور، أو لقطات شاشة، أو بيانات تصفح جهازك على الإطلاق.
* **عدم وجود تحليلات أو تتبع من جهات خارجية:** لا تحتوي إضافة Screenshot Ex على أي مكتبات تتبع، أو Google Analytics، أو خدمات Telemetry، أو أدوات تقارير خارجية.
* **خالية تماماً من الإعلانات:** لا تعرض الإضافة أو تحقن أو تروّج لأي نوع من الإعلانات التجارية أو السلوكية.


### ٦. الاحتفاظ بالبيانات ودورة حياتها:

* **عدم الاحتفاظ بالبيانات:** نظراً لأن إضافة Screenshot Ex لا تجمع ولا تسجل أي بيانات شخصية أو سجلات تصفح، فإنه لا توجد أي بيانات للمستخدم يتم الاحتفاظ بها على أي خوادم أو مساحات تخزين دائمة.
* **مسح فوري من الذاكرة:** يتم إفراغ وتدمير مصفوفات الصور ومكونات الواجهة من الذاكرة المؤقتة (RAM) فور إغلاق بطاقة المعاينة أو شريط الأدوات.
* **الحذف الكامل:** يؤدي تعطيل أو إلغاء تثبيت إضافة Screenshot Ex إلى إزالة كافة ملفات الإضافة وتفضيلاتها فوراً وبشكل دائم.


### ٧. إدارة الأذونات وحقوق المستخدم:

تحتفظ بالتحكم الكامل في إضافة Screenshot Ex، ويمكنك تعطيلها أو إزالتها في أي وقت من خلال إعدادات المتصفح:

* **متصفحات كروميوم (Chrome، Edge، Brave، Opera، Vivaldi):** توجه إلى `chrome://extensions/` (أو `edge://extensions/`)، ثم ابحث عن **Screenshot Ex** وقم بإيقاف تفعيلها أو الضغط على **إزالة (Remove)**.
* **متصفح موزيلا فايرفوكس (Firefox):** توجه إلى `about:addons` ثم قسم **الملحقات (Extensions)**، وابحث عن **Screenshot Ex** واختر **تعطيل (Disable)** أو **إزالة (Remove)**.


### ٨. التواصل والدعم:

إذا كانت لديك أي أسئلة أو استفسارات أو ملاحظات بخصوص سياسة الخصوصية هذه أو أمان إضافة Screenshot Ex، يُرجى التواصل معنا عبر:  
**البريد الإلكتروني:** hamzabellouchcontact@gmail.com  
**مستودع GitHub:** [https://github.com/hamzabellouch/screenshot-ex](https://github.com/hamzabellouch/screenshot-ex)
