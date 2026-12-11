document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* =========================================================================
     1. STATE & CONSTANTS
     ========================================================================= */
  const HISTORY_KEY = 'corelume-qr-history';
  const THEME_KEY = 'corelume-theme';
  const SFX_KEY = 'corelume-sfx';

  const ICON_PRESETS = {
    link: [
      'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71',
      'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'
    ],
    wifi: [
      'M5 12.55a11 11 0 0 1 14.08 0',
      'M1.42 9a16 16 0 0 1 21.16 0',
      'M8.53 16.11a6 6 0 0 1 6.95 0',
      'M12 20h.01'
    ],
    mail: [
      'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z',
      'M22 6l-10 7L2 6'
    ],
    phone: [
      'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z'
    ],
    chat: [
      'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'
    ],
    star: [
      'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
    ],
    shop: [
      'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z',
      'M3 6h18',
      'M16 10a4 4 0 0 1-8 0'
    ],
    map: [
      'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z',
      'M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
    ]
  };

  const state = {
    workspace: 'designer',
    payloadType: 'url',
    pattern: 'square',
    eyeStyle: 'classic',
    fillMode: 'solid',
    colorDark: '#161614',
    colorDark2: '#0055FF',
    colorLight: '#FFFFFF',
    eyeCustom: false,
    eyeColor: '#0055FF',
    gradientAngle: 135,
    frame: 'none',
    frameText: 'SCAN ME',
    iconPreset: 'none',
    logoImage: null,
    logoDataUrl: '',
    logoSize: 22,
    logoBadgeBg: true,
    ecc: 'M',
    exportSize: 1024,
    currentMatrix: null,
    currentPayload: '',
    currentEccUsed: 'M',
    sfxEnabled: false,
    batchItems: []
  };

  let audioCtx = null;
  let renderTimer = null;
  let toastTimer = null;

  /* =========================================================================
     2. DOM REFERENCES
     ========================================================================= */
  const el = {
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    btnSfxToggle: document.getElementById('btn-sfx-toggle'),
    btnShortcuts: document.getElementById('btn-shortcuts'),
    shortcutsModal: document.getElementById('shortcuts-modal'),
    shortcutsModalClose: document.getElementById('shortcuts-modal-close'),
    legalModal: document.getElementById('legal-modal'),
    legalModalClose: document.getElementById('legal-modal-close'),
    toast: document.getElementById('toast'),
    printSheet: document.getElementById('print-sheet'),

    workspaceTabs: document.querySelectorAll('.workspace-tab'),
    workspacePanels: document.querySelectorAll('.workspace-panel'),
    payloadPills: document.querySelectorAll('#payload-pills .pill-btn'),
    typeInputs: document.querySelectorAll('.type-inputs'),

    qrText: document.getElementById('qr-text'),
    urlCharCount: document.getElementById('url-char-count'),
    btnClearUrl: document.getElementById('btn-clear-url'),
    wifiSsid: document.getElementById('wifi-ssid'),
    wifiPassword: document.getElementById('wifi-password'),
    wifiEncryption: document.getElementById('wifi-encryption'),
    wifiHidden: document.getElementById('wifi-hidden'),
    btnToggleWifiPass: document.getElementById('btn-toggle-wifi-pass'),
    vcardFname: document.getElementById('vcard-fname'),
    vcardLname: document.getElementById('vcard-lname'),
    vcardPhone: document.getElementById('vcard-phone'),
    vcardEmail: document.getElementById('vcard-email'),
    vcardCompany: document.getElementById('vcard-company'),
    vcardTitle: document.getElementById('vcard-title'),
    vcardWebsite: document.getElementById('vcard-website'),
    emailTo: document.getElementById('email-to'),
    emailSub: document.getElementById('email-sub'),
    emailMsg: document.getElementById('email-msg'),
    smsPhone: document.getElementById('sms-phone'),
    smsMsg: document.getElementById('sms-msg'),
    waPhone: document.getElementById('wa-phone'),
    waMsg: document.getElementById('wa-msg'),
    eventTitle: document.getElementById('event-title'),
    eventLocation: document.getElementById('event-location'),
    eventStart: document.getElementById('event-start'),
    eventEnd: document.getElementById('event-end'),
    geoLat: document.getElementById('geo-lat'),
    geoLng: document.getElementById('geo-lng'),
    btnGeoSample: document.getElementById('btn-geo-sample'),
    upiId: document.getElementById('upi-id'),
    upiName: document.getElementById('upi-name'),
    upiAmount: document.getElementById('upi-amount'),
    upiNote: document.getElementById('upi-note'),

    patternGrid: document.getElementById('pattern-grid'),
    patternLabel: document.getElementById('pattern-label'),
    eyeGrid: document.getElementById('eye-grid'),
    eyeLabel: document.getElementById('eye-label'),
    fillSolidBtn: document.getElementById('fill-solid-btn'),
    fillGradBtn: document.getElementById('fill-grad-btn'),
    colorDark: document.getElementById('color-dark'),
    colorDarkHex: document.getElementById('color-dark-hex'),
    colorDark2: document.getElementById('color-dark-2'),
    colorDark2Hex: document.getElementById('color-dark-2-hex'),
    gradColor2Wrap: document.getElementById('gradient-color-2-wrap'),
    gradAngleWrap: document.getElementById('gradient-angle-wrap'),
    gradAngle: document.getElementById('gradient-angle'),
    colorLight: document.getElementById('color-light'),
    colorLightHex: document.getElementById('color-light-hex'),
    eyeCustomToggle: document.getElementById('eye-custom-toggle'),
    eyeColor: document.getElementById('eye-color'),
    eyeColorHex: document.getElementById('eye-color-hex'),
    frameGrid: document.getElementById('frame-grid'),
    frameLabel: document.getElementById('frame-label'),
    frameTextWrap: document.getElementById('frame-text-wrap'),
    frameText: document.getElementById('frame-text'),
    iconPresetGrid: document.getElementById('icon-preset-grid'),
    qrLogo: document.getElementById('qr-logo'),
    btnClearLogo: document.getElementById('btn-clear-logo'),
    eccSelect: document.getElementById('ecc-select'),
    eccLockNote: document.getElementById('ecc-lock-note'),
    logoSize: document.getElementById('logo-size'),
    logoSizeVal: document.getElementById('logo-size-val'),
    logoBadgeBg: document.getElementById('logo-badge-bg'),
    btnResetStyle: document.getElementById('btn-reset-style'),

    previewCanvas: document.getElementById('qr-canvas-preview'),
    previewEmpty: document.getElementById('preview-empty'),
    liveStatusTag: document.getElementById('live-status-tag'),
    payloadPreviewText: document.getElementById('payload-preview-text'),
    btnCopyPayload: document.getElementById('btn-copy-payload'),
    scanStatusBadge: document.getElementById('scan-status-badge'),
    scanBarFill: document.getElementById('scan-bar-fill'),
    scanContrastVal: document.getElementById('scan-contrast-val'),
    scanMatrixVal: document.getElementById('scan-matrix-val'),
    scanEccVal: document.getElementById('scan-ecc-val'),
    exportSize: document.getElementById('export-size'),
    btnDownloadPng: document.getElementById('btn-download-png'),
    btnDownloadSvg: document.getElementById('btn-download-svg'),
    btnCopyImage: document.getElementById('btn-copy-image'),
    btnPrintSheet: document.getElementById('btn-print-sheet'),
    btnSaveHistory: document.getElementById('btn-save-history'),

    batchText: document.getElementById('batch-text'),
    batchLineCount: document.getElementById('batch-line-count'),
    btnBatchGenerate: document.getElementById('btn-batch-generate'),
    btnBatchSample: document.getElementById('btn-batch-sample'),
    btnBatchSheet: document.getElementById('btn-batch-sheet'),
    batchResults: document.getElementById('batch-results'),

    verifierDropzone: document.getElementById('verifier-dropzone'),
    verifierFile: document.getElementById('verifier-file'),
    verifierCompatNote: document.getElementById('verifier-compat-note'),
    verifierResult: document.getElementById('verifier-result'),
    verifierPreviewImg: document.getElementById('verifier-preview-img'),
    verifierDetectedType: document.getElementById('verifier-detected-type'),
    verifierDecodedText: document.getElementById('verifier-decoded-text'),
    btnVerifierCopy: document.getElementById('btn-verifier-copy'),
    btnVerifierLoad: document.getElementById('btn-verifier-load'),
    historyList: document.getElementById('history-list'),
    historyCountBadge: document.getElementById('history-count-badge'),
    btnClearHistory: document.getElementById('btn-clear-history')
  };

  /* =========================================================================
     3. UTILITIES: TOAST, AUDIO SFX, THEME, MODALS
     ========================================================================= */
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2500);
  }

  function triggerClickSynth(ctx, freq) {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    master.connect(ctx.destination);

    // Layer 1: Tactile mechanical body thock (pitch sweep)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq * 1.35, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(Math.max(110, freq * 0.45), now + 0.042);
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.45, now + 0.002);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(master);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.052);

    // Layer 2: Crisp high-frequency switch snap transient
    const snapOsc = ctx.createOscillator();
    const snapFilter = ctx.createBiquadFilter();
    const snapGain = ctx.createGain();
    snapOsc.type = 'square';
    snapOsc.frequency.setValueAtTime(freq * 3.0, now);
    snapOsc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.018);
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(2200, now);
    snapFilter.Q.setValueAtTime(1.2, now);
    snapGain.gain.setValueAtTime(0.001, now);
    snapGain.gain.linearRampToValueAtTime(0.28, now + 0.0015);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    snapOsc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(master);
    snapOsc.start(now);
    snapOsc.stop(now + 0.025);
  }

  function playClick(freq = 540) {
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => triggerClickSynth(audioCtx, freq)).catch(() => {});
      } else {
        triggerClickSynth(audioCtx, freq);
      }
    } catch (_) {
      // Ignore Web Audio errors on restricted devices
    }
  }

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {}
    if (el.btnThemeToggle) {
      el.btnThemeToggle.innerHTML = resolved === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    }
  }

  function initStudioChrome() {
    const savedTheme = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(savedTheme);

    el.btnThemeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      playClick(620);
      showToast(next === 'dark' ? 'Studio Dark mode enabled' : 'Paper Light mode enabled');
    });

    try {
      state.sfxEnabled = localStorage.getItem(SFX_KEY) === 'true';
    } catch (_) {
      state.sfxEnabled = false;
    }
    updateSfxButton();

    el.btnSfxToggle.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      try {
        localStorage.setItem(SFX_KEY, String(state.sfxEnabled));
      } catch (_) {}
      updateSfxButton();
      if (state.sfxEnabled) {
        playClick(600);
        setTimeout(() => playClick(840), 55);
      }
      showToast(state.sfxEnabled ? 'Tactile SFX enabled' : 'Tactile SFX muted');
    });

    // Global click SFX on tactile controls
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-tactile, .pill-btn, .opt-card, .icon-preset-btn, .workspace-tab, .seg-btn, .palette-swatch')) {
        playClick(540);
      }
    });

    // Shortcuts modal
    el.btnShortcuts.addEventListener('click', () => openModal(el.shortcutsModal));
    el.shortcutsModalClose.addEventListener('click', () => closeModal(el.shortcutsModal));
    el.shortcutsModal.addEventListener('click', (e) => {
      if (e.target === el.shortcutsModal) closeModal(el.shortcutsModal);
    });

    // Legal modal
    const legalTabs = ['about', 'privacy', 'terms', 'contact'];
    function showLegalTab(tab) {
      legalTabs.forEach((t) => {
        const btn = document.getElementById('tab-' + t);
        const content = document.getElementById('content-' + t);
        if (btn && content) {
          btn.classList.toggle('active', t === tab);
          content.style.display = t === tab ? 'block' : 'none';
        }
      });
      openModal(el.legalModal);
    }
    legalTabs.forEach((t) => {
      const btn = document.getElementById('tab-' + t);
      if (btn) btn.addEventListener('click', () => showLegalTab(t));
    });
    document.querySelectorAll('.open-legal-modal').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showLegalTab(link.getAttribute('data-tab') || 'about');
      });
    });
    el.legalModalClose.addEventListener('click', () => closeModal(el.legalModal));
    el.legalModal.addEventListener('click', (e) => {
      if (e.target === el.legalModal) closeModal(el.legalModal);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(el.shortcutsModal);
        closeModal(el.legalModal);
        return;
      }
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        openModal(el.shortcutsModal);
      } else if (e.key.toLowerCase() === 't') {
        el.btnThemeToggle.click();
      } else if (e.key.toLowerCase() === 's') {
        el.btnSfxToggle.click();
      } else if (e.key === '1') {
        switchWorkspace('designer');
      } else if (e.key === '2') {
        switchWorkspace('batch');
      } else if (e.key === '3') {
        switchWorkspace('verifier');
      }
    });
  }

  function updateSfxButton() {
    el.btnSfxToggle.classList.toggle('is-on', state.sfxEnabled);
    el.btnSfxToggle.innerHTML = state.sfxEnabled
      ? '<i class="fa-solid fa-volume-high"></i><span>SFX</span>'
      : '<i class="fa-solid fa-volume-xmark"></i><span>SFX</span>';
  }

  function openModal(modal) {
    if (modal) modal.classList.add('open');
  }

  function closeModal(modal) {
    if (modal) modal.classList.remove('open');
  }

  /* =========================================================================
     4. WORKSPACE TABS & PAYLOAD BUILDERS
     ========================================================================= */
  function switchWorkspace(name) {
    state.workspace = name;
    el.workspaceTabs.forEach((btn) => {
      const active = btn.getAttribute('data-workspace') === name;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    el.workspacePanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'panel-' + name);
    });
  }

  function switchPayloadType(type) {
    state.payloadType = type;
    el.payloadPills.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-type') === type);
    });
    el.typeInputs.forEach((box) => {
      box.classList.toggle('active', box.id === 'inputs-' + type);
    });
    scheduleRender();
  }

  function escapeWifi(val) {
    return String(val || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function formatIcsDate(dtLocal) {
    if (!dtLocal) return '';
    return dtLocal.replace(/[-:]/g, '') + (dtLocal.length === 16 ? '00' : '');
  }

  function getPayloadString() {
    const t = state.payloadType;
    if (t === 'url') {
      return el.qrText.value.trim();
    }
    if (t === 'wifi') {
      const ssid = el.wifiSsid.value.trim();
      if (!ssid) return '';
      const pass = el.wifiPassword.value;
      const enc = el.wifiEncryption.value;
      const hidden = el.wifiHidden.checked ? 'true' : 'false';
      return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${enc === 'nopass' ? '' : escapeWifi(pass)};H:${hidden};;`;
    }
    if (t === 'vcard') {
      const fn = el.vcardFname.value.trim();
      const ln = el.vcardLname.value.trim();
      const phone = el.vcardPhone.value.trim();
      const email = el.vcardEmail.value.trim();
      const org = el.vcardCompany.value.trim();
      const title = el.vcardTitle.value.trim();
      const url = el.vcardWebsite.value.trim();
      if (!fn && !ln && !phone && !email) return '';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${ln};${fn};;;`,
        `FN:${[fn, ln].filter(Boolean).join(' ')}`
      ];
      if (org) lines.push(`ORG:${org}`);
      if (title) lines.push(`TITLE:${title}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (url) lines.push(`URL:${url}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    if (t === 'email') {
      const to = el.emailTo.value.trim();
      if (!to) return '';
      const sub = el.emailSub.value.trim();
      const msg = el.emailMsg.value.trim();
      const params = [];
      if (sub) params.push('subject=' + encodeURIComponent(sub));
      if (msg) params.push('body=' + encodeURIComponent(msg));
      return `mailto:${to}${params.length ? '?' + params.join('&') : ''}`;
    }
    if (t === 'sms') {
      const phone = el.smsPhone.value.trim();
      if (!phone) return '';
      const msg = el.smsMsg.value.trim();
      return `SMSTO:${phone}:${msg}`;
    }
    if (t === 'whatsapp') {
      const digits = el.waPhone.value.replace(/[^\d]/g, '');
      if (!digits) return '';
      const msg = el.waMsg.value.trim();
      return `https://wa.me/${digits}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
    }
    if (t === 'event') {
      const title = el.eventTitle.value.trim();
      if (!title) return '';
      const start = formatIcsDate(el.eventStart.value);
      const end = formatIcsDate(el.eventEnd.value);
      const loc = el.eventLocation.value.trim();
      const lines = ['BEGIN:VEVENT', `SUMMARY:${title}`];
      if (start) lines.push(`DTSTART:${start}`);
      if (end) lines.push(`DTEND:${end}`);
      if (loc) lines.push(`LOCATION:${loc}`);
      lines.push('END:VEVENT');
      return lines.join('\n');
    }
    if (t === 'geo') {
      const lat = el.geoLat.value.trim();
      const lng = el.geoLng.value.trim();
      if (!lat || !lng) return '';
      return `geo:${lat},${lng}`;
    }
    if (t === 'upi') {
      const pa = el.upiId.value.trim();
      if (!pa) return '';
      const pn = el.upiName.value.trim();
      const am = el.upiAmount.value.trim();
      const tn = el.upiNote.value.trim();
      const params = [`pa=${encodeURIComponent(pa)}`];
      if (pn) params.push(`pn=${encodeURIComponent(pn)}`);
      if (am && Number(am) > 0) params.push(`am=${encodeURIComponent(am)}`);
      params.push('cu=INR');
      if (tn) params.push(`tn=${encodeURIComponent(tn)}`);
      return `upi://pay?${params.join('&')}`;
    }
    return '';
  }

  /* =========================================================================
     5. QR MATRIX COMPUTATION (OFFSCREEN + FALLBACK)
     ========================================================================= */
  function hasActiveLogo() {
    return Boolean(state.logoImage || (state.iconPreset && state.iconPreset !== 'none'));
  }

  function getEffectiveEcc() {
    return hasActiveLogo() ? 'H' : state.ecc;
  }

  function computeQRMatrix(text, preferredEcc) {
    if (typeof QRCode === 'undefined') {
      throw new Error('QRCode library failed to load.');
    }

    const levels = ['H', 'Q', 'M', 'L'];
    const startIdx = Math.max(0, levels.indexOf(preferredEcc));
    const tryOrder = [preferredEcc, ...levels.slice(startIdx + 1)];

    for (const lvl of tryOrder) {
      const helper = document.createElement('div');
      helper.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:256px;height:256px;visibility:hidden;pointer-events:none;';
      document.body.appendChild(helper);

      try {
        const eccMap = QRCode.CorrectLevel || { L: 1, M: 0, Q: 3, H: 2 };
        const qr = new QRCode(helper, {
          text: text,
          width: 256,
          height: 256,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: eccMap[lvl] ?? eccMap.M
        });

        if (qr && qr._oQRCode && typeof qr._oQRCode.getModuleCount === 'function') {
          const count = qr._oQRCode.getModuleCount();
          const matrix = [];
          for (let r = 0; r < count; r++) {
            const row = [];
            for (let c = 0; c < count; c++) {
              row.push(Boolean(qr._oQRCode.isDark(r, c)));
            }
            matrix.push(row);
          }
          return { matrix, count, eccUsed: lvl };
        }

        // Fallback: sample generated canvas pixels if _oQRCode is unavailable
        const fbCanvas = helper.querySelector('canvas');
        if (fbCanvas) {
          const sampled = sampleCanvasToMatrix(fbCanvas);
          if (sampled) return { matrix: sampled, count: sampled.length, eccUsed: lvl };
        }
      } catch (_) {
        // Try lower ECC if data length overflows higher level
      } finally {
        helper.remove();
      }
    }
    throw new Error('Payload is too large to encode in a QR code.');
  }

  function sampleCanvasToMatrix(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const data = ctx.getImageData(0, 0, w, w).data;
    // Detect module pixel width from top-left finder pattern (7 modules wide)
    let firstDark = -1;
    for (let x = 0; x < w; x++) {
      if (data[(x * 4)] < 128) {
        firstDark = x;
        break;
      }
    }
    if (firstDark < 0) return null;
    let run = 0;
    for (let x = firstDark; x < w; x++) {
      if (data[(x * 4)] < 128) run++;
      else break;
    }
    const modPx = run / 7;
    if (modPx < 1) return null;
    const count = Math.round((w - firstDark * 2) / modPx);
    const matrix = [];
    for (let r = 0; r < count; r++) {
      const row = [];
      const py = Math.min(w - 1, Math.floor(firstDark + (r + 0.5) * modPx));
      for (let c = 0; c < count; c++) {
        const px = Math.min(w - 1, Math.floor(firstDark + (c + 0.5) * modPx));
        const idx = (py * w + px) * 4;
        row.push(data[idx] < 128);
      }
      matrix.push(row);
    }
    return matrix;
  }

  /* =========================================================================
     6. UNIFIED CANVAS + TRUE VECTOR SVG RENDERING ENGINE
     ========================================================================= */
  function isFinderModule(r, c, count) {
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= count - 7) return true;
    if (r >= count - 7 && c < 7) return true;
    return false;
  }

  function getLayoutMetrics(targetSize, frameStyle) {
    const width = targetSize;
    const hasFrame = frameStyle && frameStyle !== 'none';
    const outerPad = hasFrame ? Math.round(width * 0.065) : 0;
    const ctaHeight = hasFrame ? Math.round(width * 0.16) : 0;
    const qrBoxSize = width - outerPad * 2;
    const height = outerPad + qrBoxSize + (hasFrame ? ctaHeight + Math.round(outerPad * 0.65) : 0);
    return { width, height, outerPad, qrBoxSize, ctaHeight, hasFrame };
  }

  function getGradientVector(x, y, size, angleDeg) {
    if (angleDeg === 0) return [x, y, x + size, y];
    if (angleDeg === 45) return [x, y + size, x + size, y];
    if (angleDeg === 90) return [x, y, x, y + size];
    return [x, y, x + size, y + size]; // 135 deg default
  }

  function isModuleUnderLogo(r, c, count, logoEnabled, logoPct) {
    if (!logoEnabled) return false;
    const clearModules = (count * (logoPct / 100)) / 2 + 0.55;
    const mid = (count - 1) / 2;
    return Math.abs(r - mid) <= clearModules && Math.abs(c - mid) <= clearModules;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawLeafRectPath(ctx, x, y, w, h, rad) {
    const r = Math.min(rad, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawFinderEyeCanvas(ctx, fx, fy, mod, style, fillStyle, bgColor) {
    const outerSize = mod * 7;
    const innerHole = mod * 5;
    const pupilSize = mod * 3;
    ctx.save();
    ctx.fillStyle = fillStyle;

    if (style === 'circle') {
      const cx = fx + outerSize / 2;
      const cy = fy + outerSize / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerSize / 2, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerHole / 2, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.beginPath();
      ctx.arc(cx, cy, pupilSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'rounded') {
      drawRoundedRectPath(ctx, fx, fy, outerSize, outerSize, mod * 1.6);
      ctx.fill();
      ctx.fillStyle = bgColor;
      drawRoundedRectPath(ctx, fx + mod, fy + mod, innerHole, innerHole, mod * 1.1);
      ctx.fill();
      ctx.fillStyle = fillStyle;
      drawRoundedRectPath(ctx, fx + mod * 2, fy + mod * 2, pupilSize, pupilSize, mod * 0.75);
      ctx.fill();
    } else if (style === 'leaf') {
      drawLeafRectPath(ctx, fx, fy, outerSize, outerSize, mod * 2.3);
      ctx.fill();
      ctx.fillStyle = bgColor;
      drawLeafRectPath(ctx, fx + mod, fy + mod, innerHole, innerHole, mod * 1.6);
      ctx.fill();
      ctx.fillStyle = fillStyle;
      drawLeafRectPath(ctx, fx + mod * 2, fy + mod * 2, pupilSize, pupilSize, mod * 1.1);
      ctx.fill();
    } else {
      // Classic
      ctx.fillRect(fx, fy, outerSize, outerSize);
      ctx.fillStyle = bgColor;
      ctx.fillRect(fx + mod, fy + mod, innerHole, innerHole);
      ctx.fillStyle = fillStyle;
      ctx.fillRect(fx + mod * 2, fy + mod * 2, pupilSize, pupilSize);
    }
    ctx.restore();
  }

  function renderQRToCanvas(canvas, matrixObj, cfg, targetSize) {
    const { matrix, count } = matrixObj;
    const metrics = getLayoutMetrics(targetSize, cfg.frame);
    canvas.width = metrics.width;
    canvas.height = metrics.height;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, metrics.width, metrics.height);

    // Base background
    ctx.fillStyle = cfg.colorLight;
    ctx.fillRect(0, 0, metrics.width, metrics.height);

    // Optional frame outer styling
    const ctaText = (cfg.frameText || 'SCAN ME').trim().toUpperCase();
    const accentFg = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;

    if (cfg.frame === 'minimal-border') {
      ctx.strokeStyle = accentFg;
      ctx.lineWidth = Math.max(3, Math.round(metrics.width * 0.008));
      drawRoundedRectPath(ctx, metrics.outerPad * 0.45, metrics.outerPad * 0.45, metrics.width - metrics.outerPad * 0.9, metrics.height - metrics.outerPad * 0.9, metrics.width * 0.035);
      ctx.stroke();
    } else if (cfg.frame === 'bottom-pill') {
      ctx.strokeStyle = cfg.colorDark;
      ctx.lineWidth = Math.max(3, Math.round(metrics.width * 0.009));
      drawRoundedRectPath(ctx, metrics.outerPad * 0.45, metrics.outerPad * 0.45, metrics.width - metrics.outerPad * 0.9, metrics.height - metrics.outerPad * 0.9, metrics.width * 0.05);
      ctx.stroke();
    } else if (cfg.frame === 'retro-ticket') {
      ctx.strokeStyle = cfg.colorDark;
      ctx.lineWidth = Math.max(3, Math.round(metrics.width * 0.008));
      drawRoundedRectPath(ctx, metrics.outerPad * 0.45, metrics.outerPad * 0.45, metrics.width - metrics.outerPad * 0.9, metrics.height - metrics.outerPad * 0.9, metrics.width * 0.03);
      ctx.stroke();
      // Dashed tear line above CTA
      const tearY = metrics.outerPad + metrics.qrBoxSize + metrics.outerPad * 0.1;
      ctx.save();
      ctx.setLineDash([metrics.width * 0.018, metrics.width * 0.014]);
      ctx.beginPath();
      ctx.moveTo(metrics.outerPad * 0.65, tearY);
      ctx.lineTo(metrics.width - metrics.outerPad * 0.65, tearY);
      ctx.stroke();
      ctx.restore();
    }

    // QR box coordinates with quiet zone (2.5 modules)
    const quietModules = 2.5;
    const totalModules = count + quietModules * 2;
    const mod = metrics.qrBoxSize / totalModules;
    const startX = metrics.outerPad + quietModules * mod;
    const startY = metrics.outerPad + quietModules * mod;

    // Foreground fill (Solid or Gradient)
    let fgFill = cfg.colorDark;
    if (cfg.fillMode === 'gradient') {
      const [x1, y1, x2, y2] = getGradientVector(startX, startY, count * mod, Number(cfg.gradientAngle));
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, cfg.colorDark);
      grad.addColorStop(1, cfg.colorDark2);
      fgFill = grad;
    }

    const logoActive = Boolean(cfg.logoImage || (cfg.iconPreset && cfg.iconPreset !== 'none'));
    ctx.fillStyle = fgFill;

    // Draw data modules
    if (cfg.pattern === 'bars') {
      const barW = mod * 0.72;
      const offsetX = (mod - barW) / 2;
      for (let c = 0; c < count; c++) {
        let r = 0;
        while (r < count) {
          const skip = !matrix[r][c] || isFinderModule(r, c, count) || isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize);
          if (skip) {
            r++;
            continue;
          }
          const runStart = r;
          while (
            r < count &&
            matrix[r][c] &&
            !isFinderModule(r, c, count) &&
            !isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize)
          ) {
            r++;
          }
          const runLen = r - runStart;
          drawRoundedRectPath(
            ctx,
            startX + c * mod + offsetX,
            startY + runStart * mod + mod * 0.04,
            barW,
            runLen * mod - mod * 0.08,
            barW * 0.45
          );
          ctx.fill();
        }
      }
    } else {
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (!matrix[r][c]) continue;
          if (isFinderModule(r, c, count)) continue;
          if (isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize)) continue;

          const x = startX + c * mod;
          const y = startY + r * mod;

          if (cfg.pattern === 'dots') {
            ctx.beginPath();
            ctx.arc(x + mod / 2, y + mod / 2, mod * 0.43, 0, Math.PI * 2);
            ctx.fill();
          } else if (cfg.pattern === 'rounded') {
            drawRoundedRectPath(ctx, x + mod * 0.06, y + mod * 0.06, mod * 0.88, mod * 0.88, mod * 0.3);
            ctx.fill();
          } else if (cfg.pattern === 'diamond') {
            const cx = x + mod / 2;
            const cy = y + mod / 2;
            const h = mod * 0.48;
            ctx.beginPath();
            ctx.moveTo(cx, cy - h);
            ctx.lineTo(cx + h, cy);
            ctx.lineTo(cx, cy + h);
            ctx.lineTo(cx - h, cy);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(x, y, mod + 0.35, mod + 0.35);
          }
        }
      }
    }

    // Draw 3 Corner Finder Eyes
    const eyeFill = cfg.eyeCustom ? cfg.eyeColor : fgFill;
    const eyeCoords = [
      [0, 0],
      [count - 7, 0],
      [0, count - 7]
    ];
    for (const [ec, er] of eyeCoords) {
      drawFinderEyeCanvas(ctx, startX + ec * mod, startY + er * mod, mod, cfg.eyeStyle, eyeFill, cfg.colorLight);
    }

    // Draw Center Logo / Icon Preset
    if (logoActive) {
      const qrPx = count * mod;
      const logoPx = qrPx * (cfg.logoSize / 100);
      const lx = startX + (qrPx - logoPx) / 2;
      const ly = startY + (qrPx - logoPx) / 2;
      const pad = logoPx * 0.18;

      if (cfg.logoBadgeBg) {
        ctx.save();
        ctx.fillStyle = cfg.colorLight;
        drawRoundedRectPath(ctx, lx - pad, ly - pad, logoPx + pad * 2, logoPx + pad * 2, logoPx * 0.24);
        ctx.fill();
        ctx.strokeStyle = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;
        ctx.lineWidth = Math.max(2, logoPx * 0.045);
        ctx.stroke();
        ctx.restore();
      }

      if (cfg.logoImage) {
        ctx.save();
        drawRoundedRectPath(ctx, lx, ly, logoPx, logoPx, logoPx * 0.16);
        ctx.clip();
        ctx.drawImage(cfg.logoImage, lx, ly, logoPx, logoPx);
        ctx.restore();
      } else if (cfg.iconPreset && ICON_PRESETS[cfg.iconPreset]) {
        ctx.save();
        const scale = (logoPx * 0.78) / 24;
        const ox = lx + logoPx * 0.11;
        const oy = ly + logoPx * 0.11;
        ctx.translate(ox, oy);
        ctx.scale(scale, scale);
        ctx.strokeStyle = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const d of ICON_PRESETS[cfg.iconPreset]) {
          if (typeof Path2D !== 'undefined') {
            ctx.stroke(new Path2D(d));
          }
        }
        ctx.restore();
      }
    }

    // Draw CTA Frame Footer
    if (metrics.hasFrame) {
      const footerY = metrics.outerPad + metrics.qrBoxSize + metrics.outerPad * 0.25;
      const pillW = metrics.qrBoxSize * 0.72;
      const pillH = metrics.ctaHeight * 0.72;
      const pillX = (metrics.width - pillW) / 2;
      const pillY = footerY + (metrics.ctaHeight - pillH) / 2 - metrics.outerPad * 0.08;

      ctx.save();
      ctx.font = `700 ${Math.round(pillH * 0.5)}px "Space Grotesk", "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (cfg.frame === 'bottom-pill') {
        ctx.fillStyle = accentFg;
        drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.fillStyle = cfg.colorLight;
        ctx.fillText(ctaText, metrics.width / 2, pillY + pillH / 2 + 1);
      } else if (cfg.frame === 'retro-ticket') {
        ctx.fillStyle = cfg.colorDark;
        drawRoundedRectPath(ctx, metrics.outerPad, pillY, metrics.qrBoxSize, pillH, pillH * 0.2);
        ctx.fill();
        ctx.fillStyle = cfg.colorLight;
        ctx.fillText(ctaText, metrics.width / 2, pillY + pillH / 2 + 1);
      } else if (cfg.frame === 'minimal-border') {
        ctx.fillStyle = cfg.colorDark;
        ctx.fillText(ctaText, metrics.width / 2, pillY + pillH / 2);
      }
      ctx.restore();
    }
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function roundedRectSvgPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    return `M${(x + rad).toFixed(2)},${y.toFixed(2)} H${(x + w - rad).toFixed(2)} Q${(x + w).toFixed(2)},${y.toFixed(2)} ${(x + w).toFixed(2)},${(y + rad).toFixed(2)} V${(y + h - rad).toFixed(2)} Q${(x + w).toFixed(2)},${(y + h).toFixed(2)} ${(x + w - rad).toFixed(2)},${(y + h).toFixed(2)} H${(x + rad).toFixed(2)} Q${x.toFixed(2)},${(y + h).toFixed(2)} ${x.toFixed(2)},${(y + h - rad).toFixed(2)} V${(y + rad).toFixed(2)} Q${x.toFixed(2)},${y.toFixed(2)} ${(x + rad).toFixed(2)},${y.toFixed(2)} Z`;
  }

  function leafRectSvgPath(x, y, w, h, rad) {
    const r = Math.min(rad, w / 2, h / 2);
    return `M${(x + r).toFixed(2)},${y.toFixed(2)} H${(x + w).toFixed(2)} V${(y + h - r).toFixed(2)} Q${(x + w).toFixed(2)},${(y + h).toFixed(2)} ${(x + w - r).toFixed(2)},${(y + h).toFixed(2)} H${x.toFixed(2)} V${(y + r).toFixed(2)} Q${x.toFixed(2)},${y.toFixed(2)} ${(x + r).toFixed(2)},${y.toFixed(2)} Z`;
  }

  function finderEyeSvg(fx, fy, mod, style, fillAttr, bgColor) {
    const o = mod * 7;
    const i = mod * 5;
    const p = mod * 3;
    if (style === 'circle') {
      const cx = fx + o / 2;
      const cy = fy + o / 2;
      const rOuter = o / 2;
      const rInner = i / 2;
      const rPupil = p / 2;
      const ringPath = `M${(cx - rOuter).toFixed(2)},${cy.toFixed(2)} A${rOuter.toFixed(2)},${rOuter.toFixed(2)} 0 1,0 ${(cx + rOuter).toFixed(2)},${cy.toFixed(2)} A${rOuter.toFixed(2)},${rOuter.toFixed(2)} 0 1,0 ${(cx - rOuter).toFixed(2)},${cy.toFixed(2)} Z M${(cx - rInner).toFixed(2)},${cy.toFixed(2)} A${rInner.toFixed(2)},${rInner.toFixed(2)} 0 1,1 ${(cx + rInner).toFixed(2)},${cy.toFixed(2)} A${rInner.toFixed(2)},${rInner.toFixed(2)} 0 1,1 ${(cx - rInner).toFixed(2)},${cy.toFixed(2)} Z`;
      return `<path d="${ringPath}" fill="${fillAttr}" fill-rule="evenodd"/><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rPupil.toFixed(2)}" fill="${fillAttr}"/>`;
    }
    if (style === 'rounded') {
      return `<path d="${roundedRectSvgPath(fx, fy, o, o, mod * 1.6)}" fill="${fillAttr}"/><path d="${roundedRectSvgPath(fx + mod, fy + mod, i, i, mod * 1.1)}" fill="${bgColor}"/><path d="${roundedRectSvgPath(fx + mod * 2, fy + mod * 2, p, p, mod * 0.75)}" fill="${fillAttr}"/>`;
    }
    if (style === 'leaf') {
      return `<path d="${leafRectSvgPath(fx, fy, o, o, mod * 2.3)}" fill="${fillAttr}"/><path d="${leafRectSvgPath(fx + mod, fy + mod, i, i, mod * 1.6)}" fill="${bgColor}"/><path d="${leafRectSvgPath(fx + mod * 2, fy + mod * 2, p, p, mod * 1.1)}" fill="${fillAttr}"/>`;
    }
    return `<rect x="${fx.toFixed(2)}" y="${fy.toFixed(2)}" width="${o.toFixed(2)}" height="${o.toFixed(2)}" fill="${fillAttr}"/><rect x="${(fx + mod).toFixed(2)}" y="${(fy + mod).toFixed(2)}" width="${i.toFixed(2)}" height="${i.toFixed(2)}" fill="${bgColor}"/><rect x="${(fx + mod * 2).toFixed(2)}" y="${(fy + mod * 2).toFixed(2)}" width="${p.toFixed(2)}" height="${p.toFixed(2)}" fill="${fillAttr}"/>`;
  }

  function generateVectorSVG(matrixObj, cfg, targetSize = 1000) {
    const { matrix, count } = matrixObj;
    const metrics = getLayoutMetrics(targetSize, cfg.frame);
    const quietModules = 2.5;
    const totalModules = count + quietModules * 2;
    const mod = metrics.qrBoxSize / totalModules;
    const startX = metrics.outerPad + quietModules * mod;
    const startY = metrics.outerPad + quietModules * mod;
    const logoActive = Boolean(cfg.logoImage || (cfg.iconPreset && cfg.iconPreset !== 'none'));
    const accentFg = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;
    const ctaText = escapeXml((cfg.frameText || 'SCAN ME').trim().toUpperCase());

    let defs = '';
    let fgAttr = cfg.colorDark;
    if (cfg.fillMode === 'gradient') {
      const [gx1, gy1, gx2, gy2] = getGradientVector(startX, startY, count * mod, Number(cfg.gradientAngle));
      defs += `<linearGradient id="qr-fg-grad" gradientUnits="userSpaceOnUse" x1="${gx1.toFixed(2)}" y1="${gy1.toFixed(2)}" x2="${gx2.toFixed(2)}" y2="${gy2.toFixed(2)}"><stop offset="0%" stop-color="${cfg.colorDark}"/><stop offset="100%" stop-color="${cfg.colorDark2}"/></linearGradient>`;
      fgAttr = 'url(#qr-fg-grad)';
    }

    const parts = [];
    parts.push(`<rect width="${metrics.width}" height="${metrics.height}" fill="${cfg.colorLight}"/>`);

    // Frame border
    if (cfg.frame === 'minimal-border') {
      const sw = Math.max(3, Math.round(metrics.width * 0.008));
      parts.push(`<rect x="${(metrics.outerPad * 0.45).toFixed(2)}" y="${(metrics.outerPad * 0.45).toFixed(2)}" width="${(metrics.width - metrics.outerPad * 0.9).toFixed(2)}" height="${(metrics.height - metrics.outerPad * 0.9).toFixed(2)}" rx="${(metrics.width * 0.035).toFixed(2)}" fill="none" stroke="${accentFg}" stroke-width="${sw}"/>`);
    } else if (cfg.frame === 'bottom-pill') {
      const sw = Math.max(3, Math.round(metrics.width * 0.009));
      parts.push(`<rect x="${(metrics.outerPad * 0.45).toFixed(2)}" y="${(metrics.outerPad * 0.45).toFixed(2)}" width="${(metrics.width - metrics.outerPad * 0.9).toFixed(2)}" height="${(metrics.height - metrics.outerPad * 0.9).toFixed(2)}" rx="${(metrics.width * 0.05).toFixed(2)}" fill="none" stroke="${cfg.colorDark}" stroke-width="${sw}"/>`);
    } else if (cfg.frame === 'retro-ticket') {
      const sw = Math.max(3, Math.round(metrics.width * 0.008));
      const tearY = (metrics.outerPad + metrics.qrBoxSize + metrics.outerPad * 0.1).toFixed(2);
      parts.push(`<rect x="${(metrics.outerPad * 0.45).toFixed(2)}" y="${(metrics.outerPad * 0.45).toFixed(2)}" width="${(metrics.width - metrics.outerPad * 0.9).toFixed(2)}" height="${(metrics.height - metrics.outerPad * 0.9).toFixed(2)}" rx="${(metrics.width * 0.03).toFixed(2)}" fill="none" stroke="${cfg.colorDark}" stroke-width="${sw}"/>`);
      parts.push(`<line x1="${(metrics.outerPad * 0.65).toFixed(2)}" y1="${tearY}" x2="${(metrics.width - metrics.outerPad * 0.65).toFixed(2)}" y2="${tearY}" stroke="${cfg.colorDark}" stroke-width="${sw}" stroke-dasharray="${(metrics.width * 0.018).toFixed(1)} ${(metrics.width * 0.014).toFixed(1)}"/>`);
    }

    // Modules path
    let pathData = '';
    if (cfg.pattern === 'bars') {
      const barW = mod * 0.72;
      const offsetX = (mod - barW) / 2;
      for (let c = 0; c < count; c++) {
        let r = 0;
        while (r < count) {
          if (!matrix[r][c] || isFinderModule(r, c, count) || isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize)) {
            r++;
            continue;
          }
          const runStart = r;
          while (r < count && matrix[r][c] && !isFinderModule(r, c, count) && !isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize)) {
            r++;
          }
          const runLen = r - runStart;
          pathData += roundedRectSvgPath(startX + c * mod + offsetX, startY + runStart * mod + mod * 0.04, barW, runLen * mod - mod * 0.08, barW * 0.45);
        }
      }
    } else {
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (!matrix[r][c] || isFinderModule(r, c, count) || isModuleUnderLogo(r, c, count, logoActive, cfg.logoSize)) continue;
          const x = startX + c * mod;
          const y = startY + r * mod;
          if (cfg.pattern === 'dots') {
            const cx = x + mod / 2;
            const cy = y + mod / 2;
            const rad = mod * 0.43;
            pathData += `M${(cx - rad).toFixed(2)},${cy.toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 1,0 ${(cx + rad).toFixed(2)},${cy.toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 1,0 ${(cx - rad).toFixed(2)},${cy.toFixed(2)} Z`;
          } else if (cfg.pattern === 'rounded') {
            pathData += roundedRectSvgPath(x + mod * 0.06, y + mod * 0.06, mod * 0.88, mod * 0.88, mod * 0.3);
          } else if (cfg.pattern === 'diamond') {
            const cx = x + mod / 2;
            const cy = y + mod / 2;
            const h = mod * 0.48;
            pathData += `M${cx.toFixed(2)},${(cy - h).toFixed(2)} L${(cx + h).toFixed(2)},${cy.toFixed(2)} L${cx.toFixed(2)},${(cy + h).toFixed(2)} L${(cx - h).toFixed(2)},${cy.toFixed(2)} Z`;
          } else {
            pathData += `M${x.toFixed(2)},${y.toFixed(2)} h${mod.toFixed(2)} v${mod.toFixed(2)} h-${mod.toFixed(2)} Z`;
          }
        }
      }
    }
    if (pathData) {
      parts.push(`<path d="${pathData}" fill="${fgAttr}"/>`);
    }

    // Finder eyes
    const eyeAttr = cfg.eyeCustom ? cfg.eyeColor : fgAttr;
    for (const [ec, er] of [[0, 0], [count - 7, 0], [0, count - 7]]) {
      parts.push(finderEyeSvg(startX + ec * mod, startY + er * mod, mod, cfg.eyeStyle, eyeAttr, cfg.colorLight));
    }

    // Center logo / vector icon
    if (logoActive) {
      const qrPx = count * mod;
      const logoPx = qrPx * (cfg.logoSize / 100);
      const lx = startX + (qrPx - logoPx) / 2;
      const ly = startY + (qrPx - logoPx) / 2;
      const pad = logoPx * 0.18;

      if (cfg.logoBadgeBg) {
        const strokeColor = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;
        const sw = Math.max(2, logoPx * 0.045).toFixed(2);
        parts.push(`<path d="${roundedRectSvgPath(lx - pad, ly - pad, logoPx + pad * 2, logoPx + pad * 2, logoPx * 0.24)}" fill="${cfg.colorLight}" stroke="${strokeColor}" stroke-width="${sw}"/>`);
      }

      if (cfg.logoDataUrl) {
        const clipId = 'qr-logo-clip';
        defs += `<clipPath id="${clipId}"><rect x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoPx.toFixed(2)}" height="${logoPx.toFixed(2)}" rx="${(logoPx * 0.16).toFixed(2)}"/></clipPath>`;
        parts.push(`<image href="${cfg.logoDataUrl}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoPx.toFixed(2)}" height="${logoPx.toFixed(2)}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid slice"/>`);
      } else if (cfg.iconPreset && ICON_PRESETS[cfg.iconPreset]) {
        const scale = (logoPx * 0.78) / 24;
        const ox = lx + logoPx * 0.11;
        const oy = ly + logoPx * 0.11;
        const strokeColor = cfg.eyeCustom ? cfg.eyeColor : cfg.colorDark;
        const iconPaths = ICON_PRESETS[cfg.iconPreset].map((d) => `<path d="${d}"/>`).join('');
        parts.push(`<g transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${scale.toFixed(4)})" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPaths}</g>`);
      }
    }

    // CTA Footer
    if (metrics.hasFrame) {
      const footerY = metrics.outerPad + metrics.qrBoxSize + metrics.outerPad * 0.25;
      const pillW = metrics.qrBoxSize * 0.72;
      const pillH = metrics.ctaHeight * 0.72;
      const pillX = (metrics.width - pillW) / 2;
      const pillY = footerY + (metrics.ctaHeight - pillH) / 2 - metrics.outerPad * 0.08;
      const fontSize = Math.round(pillH * 0.5);

      if (cfg.frame === 'bottom-pill') {
        parts.push(`<rect x="${pillX.toFixed(2)}" y="${pillY.toFixed(2)}" width="${pillW.toFixed(2)}" height="${pillH.toFixed(2)}" rx="${(pillH / 2).toFixed(2)}" fill="${accentFg}"/>`);
        parts.push(`<text x="${(metrics.width / 2).toFixed(2)}" y="${(pillY + pillH / 2 + fontSize * 0.34).toFixed(2)}" text-anchor="middle" font-family="Space Grotesk, DM Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${cfg.colorLight}">${ctaText}</text>`);
      } else if (cfg.frame === 'retro-ticket') {
        parts.push(`<rect x="${metrics.outerPad.toFixed(2)}" y="${pillY.toFixed(2)}" width="${metrics.qrBoxSize.toFixed(2)}" height="${pillH.toFixed(2)}" rx="${(pillH * 0.2).toFixed(2)}" fill="${cfg.colorDark}"/>`);
        parts.push(`<text x="${(metrics.width / 2).toFixed(2)}" y="${(pillY + pillH / 2 + fontSize * 0.34).toFixed(2)}" text-anchor="middle" font-family="Space Grotesk, DM Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${cfg.colorLight}">${ctaText}</text>`);
      } else if (cfg.frame === 'minimal-border') {
        parts.push(`<text x="${(metrics.width / 2).toFixed(2)}" y="${(pillY + pillH / 2 + fontSize * 0.32).toFixed(2)}" text-anchor="middle" font-family="Space Grotesk, DM Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${cfg.colorDark}">${ctaText}</text>`);
      }
    }

    const defsBlock = defs ? `<defs>${defs}</defs>` : '';
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${metrics.width} ${metrics.height}" width="${metrics.width}" height="${metrics.height}">${defsBlock}${parts.join('')}</svg>`;
  }

  /* =========================================================================
     7. LIVE SCANNABILITY & WCAG CONTRAST METER
     ========================================================================= */
  function hexToRgb(hex) {
    const clean = (hex || '#000000').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function relativeLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const bright = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (bright + 0.05) / (dark + 0.05);
  }

  function updateScannabilityMeter(matrixCount, eccUsed) {
    let minContrast = contrastRatio(state.colorDark, state.colorLight);
    if (state.fillMode === 'gradient') {
      minContrast = Math.min(minContrast, contrastRatio(state.colorDark2, state.colorLight));
    }
    if (state.eyeCustom) {
      minContrast = Math.min(minContrast, contrastRatio(state.eyeColor, state.colorLight));
    }

    const logoActive = hasActiveLogo();
    let score = 100;
    if (minContrast < 3) score -= 55;
    else if (minContrast < 4.5) score -= 28;
    else if (minContrast < 7) score -= 8;

    if (logoActive && state.logoSize > 25) score -= 12;
    if (matrixCount >= 49) score -= 8;
    if (state.pattern === 'dots' && minContrast < 5) score -= 8;
    score = Math.max(12, Math.min(100, score));

    let label = 'OPTIMAL';
    let cls = 'optimal';
    let barColor = 'var(--good)';
    if (minContrast < 3.0 || score < 55) {
      label = 'LOW CONTRAST RISK';
      cls = 'risk';
      barColor = 'var(--bad)';
    } else if (minContrast < 4.5 || score < 80) {
      label = 'CAUTION';
      cls = 'caution';
      barColor = 'var(--warn)';
    }

    el.scanStatusBadge.textContent = label;
    el.scanStatusBadge.className = 'scan-badge ' + cls;
    el.scanBarFill.style.width = score + '%';
    el.scanBarFill.style.background = barColor;
    el.scanContrastVal.textContent = `Contrast: ${minContrast.toFixed(1)}:1`;
    el.scanMatrixVal.textContent = matrixCount ? `Grid: ${matrixCount}×${matrixCount}` : 'Grid: --';
    el.scanEccVal.textContent = `ECC: ${eccUsed}${logoActive ? ' (Locked)' : ''}`;
  }

  /* =========================================================================
     8. LIVE PREVIEW PIPELINE (100ms DEBOUNCE)
     ========================================================================= */
  function syncEccUI() {
    const logoOn = hasActiveLogo();
    if (logoOn) {
      el.eccSelect.value = 'H';
      el.eccSelect.disabled = true;
      el.eccLockNote.textContent = 'Level H (Auto-Locked for Logo)';
    } else {
      el.eccSelect.disabled = false;
      el.eccSelect.value = state.ecc;
      const pct = { L: '7%', M: '15%', Q: '25%', H: '30%' }[state.ecc] || '15%';
      el.eccLockNote.textContent = `Level ${state.ecc} (${pct})`;
    }
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderLivePreview, 100);
  }

  function setExportButtonsEnabled(enabled) {
    el.btnDownloadPng.disabled = !enabled;
    el.btnDownloadSvg.disabled = !enabled;
    el.btnCopyImage.disabled = !enabled;
    el.btnPrintSheet.disabled = !enabled;
    el.btnSaveHistory.disabled = !enabled;
    el.btnCopyPayload.disabled = !enabled;
  }

  function renderLivePreview() {
    syncEccUI();
    if (el.urlCharCount) {
      el.urlCharCount.textContent = `${el.qrText.value.length} chars`;
    }

    const payload = getPayloadString();
    state.currentPayload = payload;
    el.payloadPreviewText.textContent = payload || 'Waiting for payload input...';

    if (!payload) {
      state.currentMatrix = null;
      el.previewCanvas.style.display = 'none';
      el.previewEmpty.style.display = 'block';
      el.liveStatusTag.textContent = 'IDLE';
      setExportButtonsEnabled(false);
      updateScannabilityMeter(0, getEffectiveEcc());
      return;
    }

    try {
      const result = computeQRMatrix(payload, getEffectiveEcc());
      state.currentMatrix = result;
      state.currentEccUsed = result.eccUsed;
      renderQRToCanvas(el.previewCanvas, result, state, 512);
      el.previewCanvas.style.display = 'block';
      el.previewEmpty.style.display = 'none';
      el.liveStatusTag.textContent = `${result.count}×${result.count} LIVE`;
      setExportButtonsEnabled(true);
      updateScannabilityMeter(result.count, result.eccUsed);
    } catch (err) {
      state.currentMatrix = null;
      el.previewCanvas.style.display = 'none';
      el.previewEmpty.style.display = 'block';
      el.liveStatusTag.textContent = 'OVERFLOW';
      setExportButtonsEnabled(false);
      showToast(err.message || 'Unable to encode payload');
    }
  }

  /* =========================================================================
     9. PRO EXPORT SUITE & PRINT STICKER SHEET
     ========================================================================= */
  function buildOffscreenExportCanvas(resolution) {
    const c = document.createElement('canvas');
    renderQRToCanvas(c, state.currentMatrix, state, resolution);
    return c;
  }

  function downloadDataUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function handleDownloadPng() {
    if (!state.currentMatrix) return;
    const res = Number(el.exportSize.value) || 1024;
    const exportCanvas = buildOffscreenExportCanvas(res);
    downloadDataUrl(exportCanvas.toDataURL('image/png'), `corelume-qr-${state.payloadType}-${res}px.png`);
    saveCurrentToHistory(true);
    showToast(`Downloaded ${res}×${res} PNG`);
  }

  function handleDownloadSvg() {
    if (!state.currentMatrix) return;
    const svgString = generateVectorSVG(state.currentMatrix, state, 1000);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `corelume-qr-${state.payloadType}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    saveCurrentToHistory(true);
    showToast('Downloaded True Vector SVG');
  }

  async function handleCopyImage() {
    if (!state.currentMatrix) return;
    try {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        showToast('Clipboard image copy not supported in this browser — use Download PNG');
        return;
      }
      const res = Number(el.exportSize.value) || 1024;
      const exportCanvas = buildOffscreenExportCanvas(res);
      const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('QR image copied to clipboard');
    } catch (_) {
      showToast('Clipboard permission denied — use Download PNG');
    }
  }

  function handlePrintSheet() {
    if (!state.currentMatrix) return;
    const exportCanvas = buildOffscreenExportCanvas(512);
    const dataUrl = exportCanvas.toDataURL('image/png');
    const shortPayload = state.currentPayload.length > 48
      ? state.currentPayload.slice(0, 48) + '...'
      : state.currentPayload;

    let stickersHtml = '';
    for (let i = 0; i < 6; i++) {
      stickersHtml += `<div class="print-sticker"><img src="${dataUrl}" alt="QR Sticker ${i + 1}"><div class="print-sticker-label">${escapeXml(shortPayload)}</div></div>`;
    }
    el.printSheet.innerHTML = `<div class="print-header"><span>CORELUME QR STUDIO // STICKER SHEET</span><span>TYPE: ${escapeXml(state.payloadType.toUpperCase())} &bull; ECC: ${state.currentEccUsed}</span></div><div class="print-grid">${stickersHtml}</div>`;
    window.print();
  }

  /* =========================================================================
     10. BATCH QR STUDIO + CONTACT SHEET PNG
     ========================================================================= */
  function updateBatchLineCount() {
    const lines = el.batchText.value.split('\n').map((l) => l.trim()).filter(Boolean);
    el.batchLineCount.textContent = `${lines.length} line${lines.length === 1 ? '' : 's'}`;
  }

  function generateBatch() {
    const lines = el.batchText.value.split('\n').map((l) => l.trim()).filter(Boolean);
    el.batchResults.innerHTML = '';
    state.batchItems = [];

    if (!lines.length) {
      el.btnBatchSheet.disabled = true;
      showToast('Enter at least one line in Batch QR Studio');
      return;
    }

    const batchCfg = { ...state };
    lines.forEach((line, idx) => {
      try {
        const matrixObj = computeQRMatrix(line, getEffectiveEcc());
        const card = document.createElement('div');
        card.className = 'batch-card-item';

        const c = document.createElement('canvas');
        renderQRToCanvas(c, matrixObj, batchCfg, 512);
        c.style.width = '156px';
        c.style.height = 'auto';

        const lbl = document.createElement('div');
        lbl.className = 'batch-label';
        lbl.textContent = line.length > 34 ? line.slice(0, 34) + '…' : line;

        const btnRow = document.createElement('div');
        btnRow.className = 'batch-item-btns';

        const pngBtn = document.createElement('button');
        pngBtn.type = 'button';
        pngBtn.className = 'btn-tactile btn-sm';
        pngBtn.innerHTML = '<i class="fa-solid fa-download"></i> PNG';
        pngBtn.addEventListener('click', () => {
          downloadDataUrl(c.toDataURL('image/png'), `corelume-batch-${idx + 1}.png`);
          showToast(`Downloaded Batch #${idx + 1} PNG`);
        });

        const svgBtn = document.createElement('button');
        svgBtn.type = 'button';
        svgBtn.className = 'btn-tactile btn-sm';
        svgBtn.innerHTML = '<i class="fa-solid fa-bezier-curve"></i> SVG';
        svgBtn.addEventListener('click', () => {
          const svg = generateVectorSVG(matrixObj, batchCfg, 800);
          const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          downloadDataUrl(url, `corelume-batch-${idx + 1}.svg`);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast(`Downloaded Batch #${idx + 1} SVG`);
        });

        btnRow.appendChild(pngBtn);
        btnRow.appendChild(svgBtn);
        card.appendChild(c);
        card.appendChild(lbl);
        card.appendChild(btnRow);
        el.batchResults.appendChild(card);

        state.batchItems.push({ line, matrixObj, canvas: c });
      } catch (_) {
        const errCard = document.createElement('div');
        errCard.className = 'batch-card-item';
        errCard.innerHTML = `<div class="batch-label" style="color:var(--bad);">Failed to encode line ${idx + 1}</div>`;
        el.batchResults.appendChild(errCard);
      }
    });

    el.btnBatchSheet.disabled = state.batchItems.length === 0;
    if (state.batchItems.length) {
      showToast(`Generated ${state.batchItems.length} styled QR codes`);
    }
  }

  function downloadBatchContactSheet() {
    if (!state.batchItems.length) return;
    const cols = Math.min(4, state.batchItems.length);
    const rows = Math.ceil(state.batchItems.length / cols);
    const cellW = 340;
    const cellH = 400;
    const pad = 40;
    const headerH = 74;

    const sheet = document.createElement('canvas');
    sheet.width = pad * 2 + cols * cellW;
    sheet.height = headerH + pad + rows * cellH + pad;

    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    // Header bar
    ctx.fillStyle = '#161614';
    ctx.fillRect(0, 0, sheet.width, headerH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px "Space Grotesk", "DM Sans", sans-serif';
    ctx.fillText('CORELUME // BATCH QR CONTACT SHEET', pad, 45);
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${state.batchItems.length} ITEMS`, sheet.width - pad, 45);
    ctx.textAlign = 'left';

    state.batchItems.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * cellW;
      const y = headerH + pad + row * cellH;

      // Cell box
      ctx.strokeStyle = '#DDD8CE';
      ctx.lineWidth = 2;
      drawRoundedRectPath(ctx, x + 8, y + 8, cellW - 16, cellH - 16, 12);
      ctx.stroke();

      // Draw QR image preserving aspect ratio
      const qrCanvas = item.canvas;
      const maxQrW = cellW - 56;
      const maxQrH = cellH - 110;
      const scale = Math.min(maxQrW / qrCanvas.width, maxQrH / qrCanvas.height);
      const drawW = qrCanvas.width * scale;
      const drawH = qrCanvas.height * scale;
      ctx.drawImage(qrCanvas, x + (cellW - drawW) / 2, y + 22, drawW, drawH);

      // Label
      ctx.fillStyle = '#161614';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const label = item.line.length > 28 ? item.line.slice(0, 28) + '…' : item.line;
      ctx.fillText(`#${i + 1} ${label}`, x + cellW / 2, y + cellH - 32);
      ctx.textAlign = 'left';
    });

    downloadDataUrl(sheet.toDataURL('image/png'), 'corelume-qr-contact-sheet.png');
    showToast('Downloaded Batch Contact Sheet PNG');
  }

  /* =========================================================================
     11. OFFLINE QR VERIFIER & LOCAL HISTORY
     ========================================================================= */
  function detectDecodedType(raw) {
    if (/^https?:\/\//i.test(raw)) return raw.includes('wa.me/') ? 'WHATSAPP' : 'URL';
    if (/^WIFI:/i.test(raw)) return 'WI-FI';
    if (/^BEGIN:VCARD/i.test(raw)) return 'VCARD';
    if (/^BEGIN:VEVENT/i.test(raw)) return 'CALENDAR EVENT';
    if (/^upi:\/\/pay/i.test(raw)) return 'UPI PAYMENT';
    if (/^geo:/i.test(raw)) return 'GEO LOCATION';
    if (/^mailto:/i.test(raw) || /^MATMSG:/i.test(raw)) return 'EMAIL';
    if (/^SMSTO:/i.test(raw) || /^sms:/i.test(raw)) return 'SMS';
    return 'PLAIN TEXT';
  }

  async function verifyImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please provide a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      el.verifierPreviewImg.src = dataUrl;
      el.verifierResult.style.display = 'block';

      if (!('BarcodeDetector' in window)) {
        el.verifierDetectedType.textContent = 'UNSUPPORTED BROWSER';
        el.verifierDecodedText.textContent = 'BarcodeDetector API is not available in this browser. Try Chrome, Edge, or Android WebView to decode QR images offline.';
        el.btnVerifierCopy.disabled = true;
        el.btnVerifierLoad.disabled = true;
        return;
      }

      try {
        const img = new Image();
        img.src = dataUrl;
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
        });
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const codes = await detector.detect(img);
        if (!codes || !codes.length) {
          el.verifierDetectedType.textContent = 'NO QR FOUND';
          el.verifierDecodedText.textContent = 'No readable QR code was detected in this image. Ensure sharp contrast and clear quiet zones.';
          el.btnVerifierCopy.disabled = true;
          el.btnVerifierLoad.disabled = true;
          showToast('No QR code detected in image');
          return;
        }
        const raw = codes[0].rawValue || '';
        el.verifierDetectedType.textContent = detectDecodedType(raw);
        el.verifierDecodedText.textContent = raw;
        el.btnVerifierCopy.disabled = false;
        el.btnVerifierLoad.disabled = false;
        showToast('QR code verified & decoded!');
      } catch (err) {
        el.verifierDetectedType.textContent = 'DECODE ERROR';
        el.verifierDecodedText.textContent = 'Unable to decode this image: ' + (err.message || 'Unknown error');
        el.btnVerifierCopy.disabled = true;
        el.btnVerifierLoad.disabled = true;
      }
    };
    reader.readAsDataURL(file);
  }

  function initVerifier() {
    if ('BarcodeDetector' in window) {
      el.verifierCompatNote.innerHTML = '<i class="fa-solid fa-circle-check" style="color:var(--good);"></i> Browser <code>BarcodeDetector</code> API ready for offline QR decoding.';
    } else {
      el.verifierCompatNote.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color:var(--warn);"></i> Notice: This browser does not support the native <code>BarcodeDetector</code> API. Image decoding requires Chromium/Edge/Android, while local QR History works in all browsers.';
    }

    el.verifierDropzone.addEventListener('click', () => el.verifierFile.click());
    el.verifierDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.verifierFile.click();
      }
    });
    el.verifierFile.addEventListener('change', (e) => {
      if (e.target.files[0]) verifyImageFile(e.target.files[0]);
    });

    el.verifierDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.verifierDropzone.classList.add('dragover');
    });
    el.verifierDropzone.addEventListener('dragleave', () => el.verifierDropzone.classList.remove('dragover'));
    el.verifierDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      el.verifierDropzone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) verifyImageFile(e.dataTransfer.files[0]);
    });

    document.addEventListener('paste', (e) => {
      if (state.workspace !== 'verifier') return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) verifyImageFile(blob);
          break;
        }
      }
    });

    el.btnVerifierCopy.addEventListener('click', () => {
      const txt = el.verifierDecodedText.textContent;
      if (txt && navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => showToast('Decoded text copied'));
      }
    });

    el.btnVerifierLoad.addEventListener('click', () => {
      const txt = el.verifierDecodedText.textContent;
      if (!txt) return;
      switchPayloadType('url');
      el.qrText.value = txt;
      switchWorkspace('designer');
      scheduleRender();
      showToast('Decoded payload loaded into Studio Designer');
    });
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistoryArray(arr) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(arr.slice(0, 12)));
    } catch (_) {}
  }

  function snapshotPayloadFields() {
    return {
      qrText: el.qrText.value,
      wifiSsid: el.wifiSsid.value,
      wifiPassword: el.wifiPassword.value,
      wifiEncryption: el.wifiEncryption.value,
      wifiHidden: el.wifiHidden.checked,
      vcardFname: el.vcardFname.value,
      vcardLname: el.vcardLname.value,
      vcardPhone: el.vcardPhone.value,
      vcardEmail: el.vcardEmail.value,
      vcardCompany: el.vcardCompany.value,
      vcardTitle: el.vcardTitle.value,
      vcardWebsite: el.vcardWebsite.value,
      emailTo: el.emailTo.value,
      emailSub: el.emailSub.value,
      emailMsg: el.emailMsg.value,
      smsPhone: el.smsPhone.value,
      smsMsg: el.smsMsg.value,
      waPhone: el.waPhone.value,
      waMsg: el.waMsg.value,
      eventTitle: el.eventTitle.value,
      eventLocation: el.eventLocation.value,
      eventStart: el.eventStart.value,
      eventEnd: el.eventEnd.value,
      geoLat: el.geoLat.value,
      geoLng: el.geoLng.value,
      upiId: el.upiId.value,
      upiName: el.upiName.value,
      upiAmount: el.upiAmount.value,
      upiNote: el.upiNote.value
    };
  }

  function saveCurrentToHistory(silent = false) {
    if (!state.currentPayload) return;
    const history = loadHistory();
    const entry = {
      id: Date.now(),
      payload: state.currentPayload,
      payloadType: state.payloadType,
      fields: snapshotPayloadFields(),
      style: {
        pattern: state.pattern,
        eyeStyle: state.eyeStyle,
        fillMode: state.fillMode,
        colorDark: state.colorDark,
        colorDark2: state.colorDark2,
        colorLight: state.colorLight,
        eyeCustom: state.eyeCustom,
        eyeColor: state.eyeColor,
        gradientAngle: state.gradientAngle,
        frame: state.frame,
        frameText: state.frameText,
        iconPreset: state.iconPreset,
        logoSize: state.logoSize,
        logoBadgeBg: state.logoBadgeBg,
        ecc: state.ecc
      },
      createdAt: new Date().toLocaleString()
    };

    if (
      silent &&
      history.length &&
      history[0].payload === entry.payload &&
      JSON.stringify(history[0].style) === JSON.stringify(entry.style)
    ) {
      return;
    }

    const deduped = history.filter((item) => item.payload !== entry.payload || item.payloadType !== entry.payloadType);
    deduped.unshift(entry);
    saveHistoryArray(deduped.slice(0, 12));
    renderHistoryList();
    if (!silent) showToast('Saved snapshot to local history');
  }

  function restoreHistoryEntry(entry) {
    if (!entry) return;
    const f = entry.fields || {};
    el.qrText.value = f.qrText ?? entry.payload ?? '';
    el.wifiSsid.value = f.wifiSsid || '';
    el.wifiPassword.value = f.wifiPassword || '';
    el.wifiEncryption.value = f.wifiEncryption || 'WPA';
    el.wifiHidden.checked = Boolean(f.wifiHidden);
    el.vcardFname.value = f.vcardFname || '';
    el.vcardLname.value = f.vcardLname || '';
    el.vcardPhone.value = f.vcardPhone || '';
    el.vcardEmail.value = f.vcardEmail || '';
    el.vcardCompany.value = f.vcardCompany || '';
    el.vcardTitle.value = f.vcardTitle || '';
    el.vcardWebsite.value = f.vcardWebsite || '';
    el.emailTo.value = f.emailTo || '';
    el.emailSub.value = f.emailSub || '';
    el.emailMsg.value = f.emailMsg || '';
    el.smsPhone.value = f.smsPhone || '';
    el.smsMsg.value = f.smsMsg || '';
    el.waPhone.value = f.waPhone || '';
    el.waMsg.value = f.waMsg || '';
    el.eventTitle.value = f.eventTitle || '';
    el.eventLocation.value = f.eventLocation || '';
    el.eventStart.value = f.eventStart || '';
    el.eventEnd.value = f.eventEnd || '';
    el.geoLat.value = f.geoLat || '';
    el.geoLng.value = f.geoLng || '';
    el.upiId.value = f.upiId || '';
    el.upiName.value = f.upiName || '';
    el.upiAmount.value = f.upiAmount || '';
    el.upiNote.value = f.upiNote || '';

    const s = entry.style || {};
    applyStyleState({
      pattern: s.pattern || 'square',
      eyeStyle: s.eyeStyle || 'classic',
      fillMode: s.fillMode || 'solid',
      colorDark: s.colorDark || '#161614',
      colorDark2: s.colorDark2 || '#0055FF',
      colorLight: s.colorLight || '#FFFFFF',
      eyeCustom: Boolean(s.eyeCustom),
      eyeColor: s.eyeColor || '#0055FF',
      gradientAngle: s.gradientAngle || 135,
      frame: s.frame || 'none',
      frameText: s.frameText || 'SCAN ME',
      iconPreset: s.iconPreset || 'none',
      logoSize: s.logoSize || 22,
      logoBadgeBg: s.logoBadgeBg !== undefined ? Boolean(s.logoBadgeBg) : true,
      ecc: s.ecc || 'M'
    });

    switchPayloadType(entry.payloadType || 'url');
    switchWorkspace('designer');
    renderLivePreview();
    showToast('Loaded QR snapshot from history');
  }

  function renderHistoryList() {
    const history = loadHistory();
    el.historyCountBadge.textContent = String(history.length);
    el.historyList.innerHTML = '';

    if (!history.length) {
      el.historyList.innerHTML = '<div style="padding:20px; text-align:center; color:var(--ink-muted); font-size:0.86rem;">No saved QR snapshots yet. Export or click "Save Snapshot" to store up to 12 items locally.</div>';
      return;
    }

    history.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'history-item';

      const swatch = document.createElement('div');
      swatch.className = 'history-swatch';
      swatch.style.background = entry.style?.colorLight || '#FFFFFF';
      swatch.style.color = entry.style?.colorDark || '#161614';
      swatch.innerHTML = '<i class="fa-solid fa-qrcode"></i>';

      const meta = document.createElement('div');
      meta.className = 'history-meta';
      const title = document.createElement('div');
      title.className = 'history-title';
      title.textContent = entry.payload;
      const sub = document.createElement('div');
      sub.className = 'history-sub';
      sub.textContent = `${(entry.payloadType || 'url').toUpperCase()} • ${entry.style?.pattern || 'square'} • ${entry.createdAt || ''}`;
      meta.appendChild(title);
      meta.appendChild(sub);

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-tactile btn-sm';
      loadBtn.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i> Load';
      loadBtn.addEventListener('click', () => restoreHistoryEntry(entry));

      row.appendChild(swatch);
      row.appendChild(meta);
      row.appendChild(loadBtn);
      el.historyList.appendChild(row);
    });
  }

  /* =========================================================================
     12. STYLE STATE SYNC & EVENT BINDINGS
     ========================================================================= */
  function setFillMode(mode) {
    state.fillMode = mode;
    el.fillSolidBtn.classList.toggle('active', mode === 'solid');
    el.fillGradBtn.classList.toggle('active', mode === 'gradient');
    el.gradColor2Wrap.style.display = mode === 'gradient' ? 'flex' : 'none';
    el.gradAngleWrap.style.display = mode === 'gradient' ? 'flex' : 'none';
  }

  function applyStyleState(next) {
    Object.assign(state, next);

    el.patternGrid.querySelectorAll('.opt-card').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-pattern') === state.pattern);
    });
    el.patternLabel.textContent = state.pattern.toUpperCase();

    el.eyeGrid.querySelectorAll('.opt-card').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-eye') === state.eyeStyle);
    });
    el.eyeLabel.textContent = state.eyeStyle.toUpperCase();

    setFillMode(state.fillMode);
    el.colorDark.value = state.colorDark;
    el.colorDarkHex.value = state.colorDark.toUpperCase();
    el.colorDark2.value = state.colorDark2;
    el.colorDark2Hex.value = state.colorDark2.toUpperCase();
    el.colorLight.value = state.colorLight;
    el.colorLightHex.value = state.colorLight.toUpperCase();
    el.eyeCustomToggle.checked = state.eyeCustom;
    el.eyeColor.disabled = !state.eyeCustom;
    el.eyeColorHex.disabled = !state.eyeCustom;
    el.eyeColor.value = state.eyeColor;
    el.eyeColorHex.value = state.eyeColor.toUpperCase();
    el.gradAngle.value = String(state.gradientAngle);

    el.frameGrid.querySelectorAll('.opt-card').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-frame') === state.frame);
    });
    el.frameLabel.textContent = state.frame.toUpperCase().replace('-', ' ');
    el.frameTextWrap.style.display = state.frame === 'none' ? 'none' : 'flex';
    el.frameText.value = state.frameText;

    el.iconPresetGrid.querySelectorAll('.icon-preset-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-icon') === state.iconPreset);
    });

    el.logoSize.value = String(state.logoSize);
    el.logoSizeVal.textContent = state.logoSize + '%';
    el.logoBadgeBg.checked = state.logoBadgeBg;
    el.eccSelect.value = state.ecc;
  }

  function bindColorPair(pickerEl, hexEl, stateKey) {
    pickerEl.addEventListener('input', () => {
      state[stateKey] = pickerEl.value;
      hexEl.value = pickerEl.value.toUpperCase();
      scheduleRender();
    });
    hexEl.addEventListener('input', () => {
      const val = hexEl.value.trim();
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        state[stateKey] = val;
        pickerEl.value = val;
        scheduleRender();
      }
    });
  }

  function initEventListeners() {
    // Workspace tabs
    el.workspaceTabs.forEach((btn) => {
      btn.addEventListener('click', () => switchWorkspace(btn.getAttribute('data-workspace')));
    });

    // Payload pills
    el.payloadPills.forEach((btn) => {
      btn.addEventListener('click', () => switchPayloadType(btn.getAttribute('data-type')));
    });

    // Live input listeners across all payload fields
    document.querySelectorAll('#panel-designer .type-inputs input, #panel-designer .type-inputs textarea, #panel-designer .type-inputs select').forEach((inp) => {
      inp.addEventListener('input', scheduleRender);
      inp.addEventListener('change', scheduleRender);
    });

    // Sample chips & toggles
    document.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        el.qrText.value = btn.getAttribute('data-sample');
        scheduleRender();
      });
    });
    el.btnClearUrl.addEventListener('click', () => {
      el.qrText.value = '';
      scheduleRender();
    });
    el.btnToggleWifiPass.addEventListener('click', () => {
      const isPass = el.wifiPassword.type === 'password';
      el.wifiPassword.type = isPass ? 'text' : 'password';
      el.btnToggleWifiPass.innerHTML = isPass
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });
    el.btnGeoSample.addEventListener('click', () => {
      el.geoLat.value = '37.7749';
      el.geoLng.value = '-122.4194';
      scheduleRender();
    });

    // Module pattern & Eye style
    el.patternGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.opt-card');
      if (!card) return;
      applyStyleState({ pattern: card.getAttribute('data-pattern') });
      scheduleRender();
    });
    el.eyeGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.opt-card');
      if (!card) return;
      applyStyleState({ eyeStyle: card.getAttribute('data-eye') });
      scheduleRender();
    });

    // Fill mode & colors
    el.fillSolidBtn.addEventListener('click', () => {
      setFillMode('solid');
      scheduleRender();
    });
    el.fillGradBtn.addEventListener('click', () => {
      setFillMode('gradient');
      scheduleRender();
    });
    bindColorPair(el.colorDark, el.colorDarkHex, 'colorDark');
    bindColorPair(el.colorDark2, el.colorDark2Hex, 'colorDark2');
    bindColorPair(el.colorLight, el.colorLightHex, 'colorLight');
    bindColorPair(el.eyeColor, el.eyeColorHex, 'eyeColor');

    el.eyeCustomToggle.addEventListener('change', () => {
      state.eyeCustom = el.eyeCustomToggle.checked;
      el.eyeColor.disabled = !state.eyeCustom;
      el.eyeColorHex.disabled = !state.eyeCustom;
      scheduleRender();
    });
    el.gradAngle.addEventListener('change', () => {
      state.gradientAngle = Number(el.gradAngle.value);
      scheduleRender();
    });

    document.querySelectorAll('.palette-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        applyStyleState({
          colorDark: sw.getAttribute('data-fg'),
          colorDark2: sw.getAttribute('data-fg2'),
          colorLight: sw.getAttribute('data-bg'),
          eyeColor: sw.getAttribute('data-eye'),
          eyeCustom: sw.getAttribute('data-eyecustom') === '1',
          fillMode: sw.getAttribute('data-mode') || 'solid'
        });
        scheduleRender();
      });
    });

    // Frame controls
    el.frameGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.opt-card');
      if (!card) return;
      applyStyleState({ frame: card.getAttribute('data-frame') });
      scheduleRender();
    });
    el.frameText.addEventListener('input', () => {
      state.frameText = el.frameText.value;
      scheduleRender();
    });

    // Logo & ECC controls
    el.iconPresetGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.icon-preset-btn');
      if (!btn) return;
      const preset = btn.getAttribute('data-icon');
      state.logoImage = null;
      state.logoDataUrl = '';
      el.qrLogo.value = '';
      el.btnClearLogo.style.display = 'none';
      applyStyleState({ iconPreset: preset });
      scheduleRender();
    });

    el.qrLogo.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          state.logoImage = img;
          state.logoDataUrl = ev.target.result;
          el.btnClearLogo.style.display = 'inline-flex';
          applyStyleState({ iconPreset: 'none' });
          scheduleRender();
          showToast('Custom logo applied (Level H locked)');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    el.btnClearLogo.addEventListener('click', () => {
      state.logoImage = null;
      state.logoDataUrl = '';
      el.qrLogo.value = '';
      el.btnClearLogo.style.display = 'none';
      scheduleRender();
    });

    el.logoSize.addEventListener('input', () => {
      state.logoSize = Number(el.logoSize.value);
      el.logoSizeVal.textContent = state.logoSize + '%';
      scheduleRender();
    });
    el.logoBadgeBg.addEventListener('change', () => {
      state.logoBadgeBg = el.logoBadgeBg.checked;
      scheduleRender();
    });
    el.eccSelect.addEventListener('change', () => {
      state.ecc = el.eccSelect.value;
      scheduleRender();
    });

    el.btnResetStyle.addEventListener('click', () => {
      state.logoImage = null;
      state.logoDataUrl = '';
      el.qrLogo.value = '';
      el.btnClearLogo.style.display = 'none';
      applyStyleState({
        pattern: 'square',
        eyeStyle: 'classic',
        fillMode: 'solid',
        colorDark: '#161614',
        colorDark2: '#0055FF',
        colorLight: '#FFFFFF',
        eyeCustom: false,
        eyeColor: '#0055FF',
        gradientAngle: 135,
        frame: 'none',
        frameText: 'SCAN ME',
        iconPreset: 'none',
        logoSize: 22,
        logoBadgeBg: true,
        ecc: 'M'
      });
      scheduleRender();
      showToast('Studio styling reset to defaults');
    });

    // Export & Copy controls
    el.btnCopyPayload.addEventListener('click', () => {
      if (!state.currentPayload || !navigator.clipboard) return;
      navigator.clipboard.writeText(state.currentPayload).then(() => showToast('Encoded payload copied'));
    });
    el.btnDownloadPng.addEventListener('click', handleDownloadPng);
    el.btnDownloadSvg.addEventListener('click', handleDownloadSvg);
    el.btnCopyImage.addEventListener('click', handleCopyImage);
    el.btnPrintSheet.addEventListener('click', handlePrintSheet);
    el.btnSaveHistory.addEventListener('click', () => saveCurrentToHistory(false));

    // Batch Studio
    el.batchText.addEventListener('input', updateBatchLineCount);
    el.btnBatchGenerate.addEventListener('click', generateBatch);
    el.btnBatchSample.addEventListener('click', () => {
      el.batchText.value = [
        'https://corelumetech.in',
        'https://qr-generator.corelumetech.in/',
        'WIFI:T:WPA;S:Corelume_Guest;P:Studio2026;H:false;;',
        'https://github.com/corelumetech'
      ].join('\n');
      updateBatchLineCount();
      generateBatch();
    });
    el.btnBatchSheet.addEventListener('click', downloadBatchContactSheet);

    // History clear
    el.btnClearHistory.addEventListener('click', () => {
      saveHistoryArray([]);
      renderHistoryList();
      showToast('Local QR history cleared');
    });
  }

  /* =========================================================================
     13. BOOTSTRAP
     ========================================================================= */
  initStudioChrome();
  initEventListeners();
  initVerifier();
  applyStyleState({});
  updateBatchLineCount();
  renderHistoryList();
  renderLivePreview();
});
