/* HS AUTO — consentement cookies et Google Ads
 * Mode de consentement basique : aucun tag publicitaire n'est chargé avant accord.
 */
(function () {
  'use strict';
  var STORAGE_KEY = 'hsauto_cookie_consent_v1';
  var ADS_ID = 'AW-8928564999';
  var choice = null;
  var tagLoaded = false;

  function readChoice() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var saved = JSON.parse(raw);
      if (!saved || !saved.choice || !saved.date) return null;
      if (Date.now() - saved.date > 183 * 24 * 60 * 60 * 1000) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return saved.choice === 'accepted' ? 'accepted' : (saved.choice === 'rejected' ? 'rejected' : null);
    } catch (e) { return null; }
  }

  function saveChoice(value) {
    choice = value;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: value, date: Date.now() })); }
    catch (e) { /* Sans stockage disponible, le choix vaut pour cette page seulement. */ }
    if (value === 'accepted') enableAds();
    else disableAds();
    updateManageButton();
    var banner = document.getElementById('hs-cookie-banner');
    if (banner) banner.remove();
    updateManageButton();
  }

  function enableAds() {
    if (typeof window.gtag !== 'function') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
    }
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
    if (!tagLoaded) {
      window.gtag('js', new Date());
      window.gtag('config', ADS_ID);
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ADS_ID);
      document.head.appendChild(script);
      tagLoaded = true;
    }
  }

  function disableAds() {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  }

  function updateManageButton() {
    var button = document.getElementById('hs-cookie-manage');
    if (button) button.hidden = !choice || !!document.getElementById('hs-cookie-banner');
  }

  function showBanner() {
    if (document.getElementById('hs-cookie-banner')) return;
    var banner = document.createElement('section');
    banner.id = 'hs-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Choix des cookies');
    banner.setAttribute('aria-modal', 'false');
    banner.innerHTML =
      '<div class="hs-cookie-inner">' +
        '<div class="hs-cookie-copy"><strong>Votre vie privée compte</strong>' +
        '<p>HS AUTO utilise uniquement les cookies nécessaires au fonctionnement du site. Avec votre accord, Google Ads peut également utiliser des cookies publicitaires pour mesurer les campagnes et améliorer leur pertinence. Vous pouvez refuser sans conséquence sur votre navigation. ' +
        '<a href="./politique-confidentialite.html">En savoir plus</a>.</p></div>' +
        '<div class="hs-cookie-actions">' +
          '<button type="button" class="hs-cookie-btn hs-cookie-accept" id="hs-cookie-accept">Accepter</button>' +
          '<button type="button" class="hs-cookie-btn hs-cookie-reject" id="hs-cookie-reject">Tout refuser</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(banner);
    updateManageButton();
    document.getElementById('hs-cookie-accept').addEventListener('click', function () { saveChoice('accepted'); });
    document.getElementById('hs-cookie-reject').addEventListener('click', function () { saveChoice('rejected'); });
  }

  function addStyles() {
    if (document.getElementById('hs-cookie-styles')) return;
    var style = document.createElement('style');
    style.id = 'hs-cookie-styles';
    style.textContent =
      '#hs-cookie-banner{position:fixed;z-index:99999;left:16px;right:16px;bottom:16px;background:#fff;color:#202536;border:1px solid #d8dce6;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.24);padding:18px;font:14px/1.5 system-ui,Arial,sans-serif}' +
      '.hs-cookie-inner{max-width:1120px;margin:auto;display:flex;align-items:center;gap:22px;justify-content:space-between}' +
      '.hs-cookie-copy{max-width:760px}.hs-cookie-copy strong{font-size:16px}.hs-cookie-copy p{margin:5px 0 0}.hs-cookie-copy a{color:#5c3a9d;text-decoration:underline}' +
      '.hs-cookie-actions{display:flex;gap:9px;flex-shrink:0;flex-wrap:wrap}.hs-cookie-btn{border:1px solid #52368b;border-radius:8px;padding:11px 15px;font-weight:700;cursor:pointer;font:inherit}' +
      '.hs-cookie-accept{background:#52368b;color:#fff}.hs-cookie-reject{background:#fff;color:#33264d}' +
      '#hs-cookie-manage{position:fixed;z-index:99998;left:12px;bottom:12px;border:1px solid #52368b;border-radius:999px;background:#fff;color:#33264d;padding:8px 12px;font:12px system-ui,Arial,sans-serif;box-shadow:0 2px 10px #0002;cursor:pointer}' +
      '#hs-cookie-manage[hidden]{display:none}' +
      '@media(max-width:700px){#hs-cookie-banner{left:8px;right:8px;bottom:8px;padding:14px}.hs-cookie-inner{display:block}.hs-cookie-actions{margin-top:12px}.hs-cookie-btn{flex:1}.hs-cookie-copy p{font-size:13px}}';
    document.head.appendChild(style);
  }

  function init() {
    addStyles();
    var manage = document.createElement('button');
    manage.type = 'button';
    manage.id = 'hs-cookie-manage';
    manage.textContent = 'Gérer les cookies';
    manage.hidden = true;
    manage.addEventListener('click', showBanner);
    document.body.appendChild(manage);

    choice = readChoice();
    if (choice === 'accepted') enableAds();
    else if (choice === 'rejected') disableAds();
    else showBanner();
    updateManageButton();
  }

  // Les formulaires appellent cette fonction uniquement après confirmation du succès serveur.
  window.hsautoTrackLead = function () {
    window.dispatchEvent(new CustomEvent('hsauto:lead-success'));
    if (choice === 'accepted' && typeof window.gtag === 'function') {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'hsauto_form_success' });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
