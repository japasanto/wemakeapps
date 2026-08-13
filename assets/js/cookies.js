(() => {
  const storageKey = 'wemakeapps_cookie_consent_v2';
  const measurementId = 'G-6P7QBNS8LY';

  const disableAnalytics = () => {
    window[`ga-disable-${measurementId}`] = true;
    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
    const cookieDomain = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.startsWith('_ga_')) {
        document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=.${cookieDomain}; SameSite=Lax`;
      }
    });
  };

  const enableAnalytics = () => {
    window[`ga-disable-${measurementId}`] = false;
    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  };

  const getConsent = () => {
    try { return localStorage.getItem(storageKey); } catch (_) { return null; }
  };

  const saveConsent = (value) => {
    try { localStorage.setItem(storageKey, value); } catch (_) {}
  };

  const currentConsent = getConsent();
  if (currentConsent === 'analytics') enableAnalytics();
  else disableAnalytics();

  const settings = document.querySelector('[data-cookie-settings]');
  if (settings) {
    settings.querySelector('[data-consent="analytics"]').addEventListener('click', () => {
      saveConsent('analytics');
      enableAnalytics();
      settings.querySelector('[data-cookie-status]').textContent = 'Preferência guardada: analytics autorizados.';
    });
    settings.querySelector('[data-consent="essential"]').addEventListener('click', () => {
      saveConsent('essential');
      disableAnalytics();
      settings.querySelector('[data-cookie-status]').textContent = 'Preferência guardada: apenas essenciais.';
    });
  }

  if (currentConsent === 'analytics' || currentConsent === 'essential') return;

  const notice = document.createElement('aside');
  notice.className = 'cookie-notice';
  notice.setAttribute('aria-labelledby', 'cookie-title');
  notice.innerHTML = `
    <h2 id="cookie-title">Privacidade e cookies</h2>
    <p>A WeMakeApps utiliza cookies essenciais e, com a sua autorização, Google Analytics para compreender a utilização do site. <a href="politica-cookies.html">Saber mais</a>.</p>
    <div class="cookie-actions">
      <button type="button" class="secondary" data-consent="essential">Apenas essenciais</button>
      <button type="button" data-consent="analytics">Aceitar analytics</button>
    </div>
  `;

  notice.querySelectorAll('[data-consent]').forEach((button) => {
    button.addEventListener('click', () => {
      const consent = button.dataset.consent;
      saveConsent(consent);
      if (consent === 'analytics') enableAnalytics();
      else disableAnalytics();
      notice.hidden = true;
    });
  });

  document.body.appendChild(notice);
})();
