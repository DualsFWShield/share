/**
 * dfws-bridge.js — DFWS-Core Integration Bridge for DFWShare
 */

const CDN_BASE = (typeof window !== 'undefined' && window.__DFWS_CDN_BASE__)
  ? String(window.__DFWS_CDN_BASE__).replace(/\/+$/, '')
  : 'https://ui.dualsfwshield.be/DFWS-Core';

const [{ DFWSEngine }, { DFWSShell }] = await Promise.all([
  import(`${CDN_BASE}/js/dfws-engine.js`),
  import(`${CDN_BASE}/js/dfws-shell.js`)
]);

// Migrate legacy aethershare theme key seamlessly
try {
  if (!localStorage.getItem('dfws_theme_v1_dfwshare')) {
    const legacyRaw = localStorage.getItem('dfws_theme_v1_aethershare');
    if (legacyRaw) localStorage.setItem('dfws_theme_v1_dfwshare', legacyRaw);
  }
} catch (_) {}

DFWSEngine.init({
  appId: 'dfwshare',
  defaultStyle: 'liquid-glass',
  defaultPreset: 'deep-ocean',
  accentColor: '#00e5ff',
  syncHubUrl: `${CDN_BASE}/sync-hub.html`
});

DFWSShell.init({
  appId: 'dfwshare',
  registryUrl: `${CDN_BASE}/apps-registry.json`
});

DFWSEngine.registerGlassTargets([
  { selector: '.app-container.glass', kind: 'header', depth: 12, strength: 48, chromaticAberration: 2, blur: 3, saturate: 1.76, brightness: 1.05 },
  { selector: '#tab-bar', kind: 'bar', depth: 10, strength: 54, chromaticAberration: 3, blur: 2.5, saturate: 1.78, brightness: 1.06 }
]);

const tabBar = document.getElementById('tab-bar');
if (tabBar) {
  DFWSShell.attachSlidingPill(tabBar, { itemSelector: '.tab-btn', activeClass: 'active', pillClass: 'dfws-nav-pill' });
}
document.querySelectorAll('.mode-selector').forEach((sel) => {
  DFWSShell.attachSlidingPill(sel, { itemSelector: '.mode-btn', activeClass: 'active', pillClass: 'dfws-sliding-pill' });
});

document.getElementById('btn-aether-switcher')?.addEventListener('click', () => {
  DFWSShell.openAppSwitcher();
});

document.getElementById('btn-aether-appearance')?.addEventListener('click', () => {
  const overlay = DFWSShell.openModal({
    title: 'Apparence & Thème DFWShare',
    content: '<div id="aether-dfws-panel"></div>',
    footer: '<button type="button" class="dfws-btn dfws-btn--primary dfws-btn--sm" data-dfws-modal-close>Fermer</button>',
    size: 'lg'
  });
  const mount = overlay?.querySelector('#aether-dfws-panel');
  if (mount) {
    DFWSEngine.renderSettingsPanel(mount, {
      onToast: (msg, type) => DFWSShell.toast(msg, { type })
    });
  }
});
